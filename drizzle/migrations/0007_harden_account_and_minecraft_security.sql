CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND (
        _user_id = (SELECT auth.uid())
        OR coalesce(auth.role(), '') = 'service_role'
      )
  );
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.request_minecraft_link(text) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.cancel_minecraft_link(uuid) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_disconnect_minecraft(uuid) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.server_request_minecraft_link(p_user_id uuid, p_nickname text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code text;
  v_rid uuid;
  v_exp timestamptz;
BEGIN
  IF p_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM auth.users WHERE id = p_user_id AND email_confirmed_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'confirmed_account_required';
  END IF;
  IF p_nickname !~ '^[A-Za-z0-9_]{3,16}$' THEN
    RAISE EXCEPTION 'invalid_nickname';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  IF EXISTS (SELECT 1 FROM public.minecraft_connections WHERE user_id = p_user_id) THEN
    RETURN jsonb_build_object('error', 'already_linked');
  END IF;
  IF (
    SELECT count(*)
    FROM public.minecraft_link_requests
    WHERE user_id = p_user_id AND created_at > now() - interval '15 minutes'
  ) >= 3 THEN
    RETURN jsonb_build_object('error', 'rate_limited');
  END IF;
  UPDATE public.minecraft_link_requests
    SET cancelled_at = now()
    WHERE user_id = p_user_id AND used_at IS NULL AND cancelled_at IS NULL;
  v_code := 'CS-' || upper(encode(extensions.gen_random_bytes(10), 'hex'));
  INSERT INTO public.minecraft_link_requests (user_id, requested_nickname, code_hash)
    VALUES (p_user_id, p_nickname, encode(extensions.digest(v_code, 'sha256'), 'hex'))
    RETURNING id, expires_at INTO v_rid, v_exp;
  INSERT INTO public.minecraft_link_audit (user_id, request_id, action)
    VALUES (p_user_id, v_rid, 'requested');
  RETURN jsonb_build_object('id', v_rid, 'code', v_code, 'expires_at', v_exp);
END;
$$;

REVOKE ALL ON FUNCTION public.server_request_minecraft_link(uuid, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_request_minecraft_link(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.server_cancel_minecraft_link(p_user_id uuid, p_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.minecraft_link_requests
    SET cancelled_at = now()
    WHERE id = p_id AND user_id = p_user_id AND used_at IS NULL AND cancelled_at IS NULL;
  IF FOUND THEN
    INSERT INTO public.minecraft_link_audit (user_id, request_id, action)
      VALUES (p_user_id, p_id, 'cancelled');
    RETURN true;
  END IF;
  RETURN false;
END;
$$;

REVOKE ALL ON FUNCTION public.server_cancel_minecraft_link(uuid, uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_cancel_minecraft_link(uuid, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.server_admin_disconnect_minecraft(p_admin_id uuid, p_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid;
BEGIN
  IF p_admin_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = p_admin_id AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  DELETE FROM public.minecraft_connections WHERE id = p_id RETURNING user_id INTO v_uid;
  IF FOUND THEN
    INSERT INTO public.minecraft_link_audit (user_id, action)
      VALUES (v_uid, 'admin_disconnected');
    RETURN true;
  END IF;
  RETURN false;
END;
$$;

REVOKE ALL ON FUNCTION public.server_admin_disconnect_minecraft(uuid, uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_admin_disconnect_minecraft(uuid, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.consume_minecraft_rate_limit(p_bucket text, p_limit integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_key text;
  v_hits integer;
BEGIN
  IF p_limit <= 0 OR char_length(p_bucket) = 0 OR char_length(p_bucket) > 64 THEN
    RETURN false;
  END IF;
  v_key := p_bucket || ':' || to_char(now(), 'YYYYMMDDHH24MI');
  INSERT INTO public.minecraft_api_limits (bucket, hits)
    VALUES (v_key, 1)
    ON CONFLICT (bucket) DO UPDATE
      SET hits = public.minecraft_api_limits.hits + 1
    RETURNING minecraft_api_limits.hits INTO v_hits;
  DELETE FROM public.minecraft_api_limits
    WHERE bucket LIKE p_bucket || ':%'
      AND bucket < p_bucket || ':' || to_char(now() - interval '1 day', 'YYYYMMDDHH24MI');
  RETURN v_hits <= p_limit;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_minecraft_rate_limit(text, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_minecraft_rate_limit(text, integer) TO service_role;

DROP POLICY IF EXISTS admin_link_audit ON public.minecraft_link_audit;
CREATE POLICY link_audit_read
  ON public.minecraft_link_audit
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'))
  );

DROP POLICY IF EXISTS deny_client_access ON public.admin_account_invites;
CREATE POLICY deny_client_access
  ON public.admin_account_invites
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS deny_client_access ON public.minecraft_api_limits;
CREATE POLICY deny_client_access
  ON public.minecraft_api_limits
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS deny_client_access ON public.minecraft_link_receipts;
CREATE POLICY deny_client_access
  ON public.minecraft_link_receipts
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS deny_client_access ON public.minecraft_server_heartbeat;
CREATE POLICY deny_client_access
  ON public.minecraft_server_heartbeat
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);