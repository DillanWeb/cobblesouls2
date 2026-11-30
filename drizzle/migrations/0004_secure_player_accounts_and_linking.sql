CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 display_name text NOT NULL DEFAULT '' CHECK (char_length(display_name)<=60),
 avatar_url text CHECK (avatar_url IS NULL OR (avatar_url LIKE 'https://%' AND char_length(avatar_url)<=500)),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE(display_name,avatar_url) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_profile_read ON public.profiles FOR SELECT TO authenticated USING (id=(select auth.uid()));
CREATE POLICY own_profile_edit ON public.profiles FOR UPDATE TO authenticated USING (id=(select auth.uid())) WITH CHECK (id=(select auth.uid()));
CREATE FUNCTION public.create_account_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN INSERT INTO public.profiles(id) VALUES(NEW.id) ON CONFLICT DO NOTHING; RETURN NEW; END $$;
REVOKE EXECUTE ON FUNCTION public.create_account_profile() FROM public,anon,authenticated;
CREATE TRIGGER cobblesouls_account_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_account_profile();
INSERT INTO public.profiles(id) SELECT id FROM auth.users ON CONFLICT DO NOTHING;

CREATE TABLE public.minecraft_connections (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL,
 server_id text NOT NULL DEFAULT 'cobblesouls' CHECK(server_id='cobblesouls'),
 player_uuid uuid NOT NULL, nickname text NOT NULL CHECK(nickname ~ '^[A-Za-z0-9_]{3,16}$'),
 identity_mode text NOT NULL CHECK(identity_mode IN ('online','offline')), linked_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id,server_id), UNIQUE(server_id,player_uuid)
);
GRANT SELECT ON public.minecraft_connections TO authenticated;
GRANT ALL ON public.minecraft_connections TO service_role;
ALTER TABLE public.minecraft_connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY connection_read ON public.minecraft_connections FOR SELECT TO authenticated USING(user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));

CREATE TABLE public.minecraft_link_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,
 requested_nickname text NOT NULL CHECK(requested_nickname ~ '^[A-Za-z0-9_]{3,16}$'),
 code_hash text NOT NULL UNIQUE, created_at timestamptz NOT NULL DEFAULT now(),expires_at timestamptz NOT NULL DEFAULT now()+interval '10 minutes',
 used_at timestamptz, cancelled_at timestamptz, attempts integer NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 5)
);
GRANT SELECT(id,user_id,requested_nickname,created_at,expires_at,used_at,cancelled_at,attempts) ON public.minecraft_link_requests TO authenticated;
GRANT ALL ON public.minecraft_link_requests TO service_role;
ALTER TABLE public.minecraft_link_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_link_request ON public.minecraft_link_requests FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE INDEX link_requests_user_created ON public.minecraft_link_requests(user_id,created_at desc);

CREATE TABLE public.minecraft_link_audit (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid,request_id uuid,action text NOT NULL,created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.minecraft_link_audit TO authenticated;
GRANT ALL ON public.minecraft_link_audit TO service_role;
ALTER TABLE public.minecraft_link_audit ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_link_audit ON public.minecraft_link_audit FOR SELECT TO authenticated USING((select public.has_role((select auth.uid()),'admin')));
CREATE INDEX link_audit_user_created ON public.minecraft_link_audit(user_id,created_at desc);
CREATE INDEX link_audit_request ON public.minecraft_link_audit(request_id);

CREATE TABLE public.minecraft_link_receipts (event_id uuid PRIMARY KEY,body_hash text NOT NULL,result text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.minecraft_link_receipts TO service_role;
ALTER TABLE public.minecraft_link_receipts ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.minecraft_api_limits (bucket text PRIMARY KEY,hits integer NOT NULL DEFAULT 0);
GRANT ALL ON public.minecraft_api_limits TO service_role;
ALTER TABLE public.minecraft_api_limits ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.request_minecraft_link(p_nickname text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=(select auth.uid()); code text; rid uuid; exp timestamptz; BEGIN
 IF uid IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=uid AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'confirmed_account_required'; END IF;
 IF p_nickname !~ '^[A-Za-z0-9_]{3,16}$' THEN RAISE EXCEPTION 'invalid_nickname'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text,0));
 IF EXISTS(SELECT 1 FROM public.minecraft_connections WHERE user_id=uid) THEN RETURN jsonb_build_object('error','already_linked'); END IF;
 IF (SELECT count(*) FROM public.minecraft_link_requests WHERE user_id=uid AND created_at>now()-interval '15 minutes')>=3 THEN RETURN jsonb_build_object('error','rate_limited'); END IF;
 UPDATE public.minecraft_link_requests SET cancelled_at=now() WHERE user_id=uid AND used_at IS NULL AND cancelled_at IS NULL;
 code:='CS-'||upper(encode(extensions.gen_random_bytes(10),'hex'));
 INSERT INTO public.minecraft_link_requests(user_id,requested_nickname,code_hash) VALUES(uid,p_nickname,encode(extensions.digest(code,'sha256'),'hex')) RETURNING id,expires_at INTO rid,exp;
 INSERT INTO public.minecraft_link_audit(user_id,request_id,action) VALUES(uid,rid,'requested');
 RETURN jsonb_build_object('id',rid,'code',code,'expires_at',exp);
END $$;
REVOKE EXECUTE ON FUNCTION public.request_minecraft_link(text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.request_minecraft_link(text) TO authenticated;

CREATE FUNCTION public.cancel_minecraft_link(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 UPDATE public.minecraft_link_requests SET cancelled_at=now() WHERE id=p_id AND user_id=(select auth.uid()) AND used_at IS NULL AND cancelled_at IS NULL;
 IF FOUND THEN INSERT INTO public.minecraft_link_audit(user_id,request_id,action) VALUES((select auth.uid()),p_id,'cancelled'); END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.cancel_minecraft_link(uuid) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.cancel_minecraft_link(uuid) TO authenticated;

CREATE FUNCTION public.confirm_minecraft_link(p_event_id uuid,p_body_hash text,p_code_hash text,p_uuid uuid,p_nickname text,p_mode text) RETURNS text LANGUAGE plpgsql SET search_path=public AS $$
DECLARE r public.minecraft_link_requests; prior public.minecraft_link_receipts; outcome text; hits integer; BEGIN
 PERFORM pg_advisory_xact_lock(hashtext('cobblesouls-link-confirm'));
 SELECT * INTO prior FROM public.minecraft_link_receipts WHERE event_id=p_event_id;
 IF FOUND THEN IF prior.body_hash<>p_body_hash THEN RETURN 'event_conflict'; END IF; RETURN prior.result; END IF;
 INSERT INTO public.minecraft_api_limits(bucket,hits) VALUES('link:'||to_char(now(),'YYYYMMDDHH24MI'),1) ON CONFLICT(bucket) DO UPDATE SET hits=public.minecraft_api_limits.hits+1 RETURNING minecraft_api_limits.hits INTO hits;
 IF hits>60 THEN RETURN 'rate_limited'; END IF;
 SELECT * INTO r FROM public.minecraft_link_requests WHERE code_hash=p_code_hash FOR UPDATE;
 IF NOT FOUND THEN outcome:='invalid_code';
 ELSIF r.used_at IS NOT NULL OR r.cancelled_at IS NOT NULL OR r.expires_at<=now() OR r.attempts>=5 THEN outcome:='invalid_code';
 ELSE
  UPDATE public.minecraft_link_requests SET attempts=attempts+1 WHERE id=r.id;
  IF lower(r.requested_nickname)<>lower(p_nickname) OR p_mode NOT IN ('online','offline') THEN outcome:='identity_mismatch';
  ELSIF EXISTS(SELECT 1 FROM public.minecraft_connections WHERE user_id=r.user_id OR (server_id='cobblesouls' AND player_uuid=p_uuid)) THEN outcome:='already_linked';
  ELSE
   INSERT INTO public.minecraft_connections(user_id,player_uuid,nickname,identity_mode) VALUES(r.user_id,p_uuid,p_nickname,p_mode);
   UPDATE public.minecraft_link_requests SET used_at=now() WHERE id=r.id;
   outcome:='confirmed';
  END IF;
 END IF;
 INSERT INTO public.minecraft_link_receipts(event_id,body_hash,result) VALUES(p_event_id,p_body_hash,outcome);
 INSERT INTO public.minecraft_link_audit(user_id,request_id,action) VALUES(r.user_id,r.id,outcome);
 DELETE FROM public.minecraft_api_limits WHERE bucket<'link:'||to_char(now()-interval '1 day','YYYYMMDDHH24MI');
 RETURN outcome;
END $$;
REVOKE EXECUTE ON FUNCTION public.confirm_minecraft_link(uuid,text,text,uuid,text,text) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_minecraft_link(uuid,text,text,uuid,text,text) TO service_role;

CREATE FUNCTION public.admin_disconnect_minecraft(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE uid uuid; BEGIN
 IF NOT (select public.has_role((select auth.uid()),'admin')) THEN RAISE EXCEPTION 'forbidden'; END IF;
 DELETE FROM public.minecraft_connections WHERE id=p_id RETURNING user_id INTO uid;
 IF FOUND THEN INSERT INTO public.minecraft_link_audit(user_id,action) VALUES(uid,'admin_disconnected'); END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_disconnect_minecraft(uuid) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.admin_disconnect_minecraft(uuid) TO authenticated;
