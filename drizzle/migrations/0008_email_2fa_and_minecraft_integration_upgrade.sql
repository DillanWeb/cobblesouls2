-- 1. Account security & Email 2FA tables
CREATE TABLE public.account_security (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email_2fa_enabled boolean NOT NULL DEFAULT false,
  email_2fa_enabled_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.account_security TO authenticated;
GRANT ALL ON public.account_security TO service_role;
ALTER TABLE public.account_security ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_account_security_read
  ON public.account_security
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE TABLE public.email_2fa_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  purpose text NOT NULL CHECK (purpose IN ('login', 'enable', 'disable', 'regenerate_recovery')),
  code_salt text NOT NULL,
  code_hash text NOT NULL,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '5 minutes',
  used_at timestamptz,
  invalidated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.email_2fa_challenges TO service_role;
ALTER TABLE public.email_2fa_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY deny_client_access
  ON public.email_2fa_challenges
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);
CREATE INDEX email_2fa_challenges_user_created_idx
  ON public.email_2fa_challenges (user_id, created_at DESC);
CREATE INDEX email_2fa_challenges_lookup_idx
  ON public.email_2fa_challenges (user_id, session_id, purpose, created_at DESC);

CREATE TABLE public.email_2fa_verified_sessions (
  session_id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  method text NOT NULL CHECK (method IN ('email_otp', 'recovery_code')),
  verified_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.email_2fa_verified_sessions TO service_role;
ALTER TABLE public.email_2fa_verified_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY deny_client_access
  ON public.email_2fa_verified_sessions
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);
CREATE INDEX email_2fa_verified_sessions_user_idx
  ON public.email_2fa_verified_sessions (user_id, verified_at DESC);

CREATE TABLE public.account_recovery_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code_salt text NOT NULL,
  code_hash text NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.account_recovery_codes TO service_role;
ALTER TABLE public.account_recovery_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY deny_client_access
  ON public.account_recovery_codes
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);
CREATE INDEX account_recovery_codes_user_idx
  ON public.account_recovery_codes (user_id, used_at);

CREATE TABLE public.account_auth_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  event_type text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.account_auth_audit TO authenticated;
GRANT ALL ON public.account_auth_audit TO service_role;
ALTER TABLE public.account_auth_audit ENABLE ROW LEVEL SECURITY;
CREATE INDEX account_auth_audit_user_created_idx
  ON public.account_auth_audit (user_id, created_at DESC);

-- 2. Database-level Email 2FA enforcement helper (blocks direct PostgREST bypass)
CREATE OR REPLACE FUNCTION public.session_2fa_satisfied()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    coalesce(auth.role(), '') = 'service_role'
    OR (
      (SELECT auth.uid()) IS NOT NULL
      AND (
        NOT EXISTS (
          SELECT 1
          FROM public.account_security s
          WHERE s.user_id = (SELECT auth.uid())
            AND s.email_2fa_enabled = true
        )
        OR EXISTS (
          SELECT 1
          FROM public.email_2fa_verified_sessions v
          WHERE v.user_id = (SELECT auth.uid())
            AND v.session_id = coalesce(nullif((SELECT auth.jwt())->>'session_id', ''), '')
        )
      )
    );
$$;
REVOKE ALL ON FUNCTION public.session_2fa_satisfied() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.session_2fa_satisfied() TO authenticated, service_role;

CREATE POLICY own_auth_audit_read
  ON public.account_auth_audit
  FOR SELECT
  TO authenticated
  USING (
    (SELECT public.session_2fa_satisfied())
    AND (
      user_id = (SELECT auth.uid())
      OR (SELECT public.has_role((SELECT auth.uid()), 'admin'))
    )
  );

-- Enforce session_2fa_satisfied() on private and admin RLS policies
DROP POLICY IF EXISTS own_profile_read ON public.profiles;
CREATE POLICY own_profile_read
  ON public.profiles FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) AND (SELECT public.session_2fa_satisfied()));

DROP POLICY IF EXISTS own_profile_edit ON public.profiles;
CREATE POLICY own_profile_edit
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()) AND (SELECT public.session_2fa_satisfied()))
  WITH CHECK (id = (SELECT auth.uid()) AND (SELECT public.session_2fa_satisfied()));

DROP POLICY IF EXISTS connection_read ON public.minecraft_connections;
CREATE POLICY connection_read
  ON public.minecraft_connections FOR SELECT TO authenticated
  USING (
    (SELECT public.session_2fa_satisfied())
    AND (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')))
  );

DROP POLICY IF EXISTS own_link_request ON public.minecraft_link_requests;
CREATE POLICY own_link_request
  ON public.minecraft_link_requests FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) AND (SELECT public.session_2fa_satisfied()));

DROP POLICY IF EXISTS link_audit_read ON public.minecraft_link_audit;
CREATE POLICY link_audit_read
  ON public.minecraft_link_audit FOR SELECT TO authenticated
  USING (
    (SELECT public.session_2fa_satisfied())
    AND (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')))
  );

DROP POLICY IF EXISTS edit_content ON public.site_content;
CREATE POLICY edit_content
  ON public.site_content FOR UPDATE TO authenticated
  USING ((SELECT public.session_2fa_satisfied()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK (id = 'singleton' AND (SELECT public.session_2fa_satisfied()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

DROP POLICY IF EXISTS admin_installation ON public.server_installations;
CREATE POLICY admin_installation
  ON public.server_installations FOR SELECT TO authenticated
  USING ((SELECT public.session_2fa_satisfied()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

DROP POLICY IF EXISTS admin_receipts ON public.sync_receipts;
CREATE POLICY admin_receipts
  ON public.sync_receipts FOR SELECT TO authenticated
  USING ((SELECT public.session_2fa_satisfied()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

DROP POLICY IF EXISTS admin_create_achievement ON public.achievements;
CREATE POLICY admin_create_achievement
  ON public.achievements FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.session_2fa_satisfied()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

DROP POLICY IF EXISTS admin_edit_achievement ON public.achievements;
CREATE POLICY admin_edit_achievement
  ON public.achievements FOR UPDATE TO authenticated
  USING ((SELECT public.session_2fa_satisfied()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.session_2fa_satisfied()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

DROP POLICY IF EXISTS member_achievements ON public.achievements;
CREATE POLICY member_achievements
  ON public.achievements FOR SELECT TO authenticated
  USING (
    (active AND deleted_at IS NULL)
    OR ((SELECT public.session_2fa_satisfied()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')))
  );

-- Update account deletion trigger to anonymize account_auth_audit too
CREATE OR REPLACE FUNCTION public.anonymize_account_link_audit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = OLD.id AND role = 'admin') THEN
    RAISE EXCEPTION 'administrator_deletion_requires_role_transfer';
  END IF;
  UPDATE public.minecraft_link_audit
    SET user_id = NULL, request_id = NULL
    WHERE user_id = OLD.id;
  UPDATE public.account_auth_audit
    SET user_id = NULL
    WHERE user_id = OLD.id;
  RETURN OLD;
END;
$$;
REVOKE ALL ON FUNCTION public.anonymize_account_link_audit() FROM PUBLIC, anon, authenticated;

-- 3. Server-only Email 2FA RPCs
CREATE OR REPLACE FUNCTION public.server_get_email_2fa_status(p_user_id uuid, p_session_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_enabled boolean := false;
  v_enabled_at timestamptz := null;
  v_verified boolean := true;
  v_recovery_remaining integer := 0;
  v_latest_created timestamptz;
  v_resend_at timestamptz := null;
  v_pending_exp timestamptz := null;
BEGIN
  SELECT email_2fa_enabled, email_2fa_enabled_at
    INTO v_enabled, v_enabled_at
    FROM public.account_security
    WHERE user_id = p_user_id;
  v_enabled := coalesce(v_enabled, false);

  IF v_enabled THEN
    v_verified := EXISTS (
      SELECT 1 FROM public.email_2fa_verified_sessions
      WHERE user_id = p_user_id
        AND session_id = coalesce(nullif(trim(p_session_id), ''), '__missing__')
    );
  ELSE
    v_verified := true;
  END IF;

  SELECT count(*)::integer INTO v_recovery_remaining
    FROM public.account_recovery_codes
    WHERE user_id = p_user_id AND used_at IS NULL;

  SELECT created_at INTO v_latest_created
    FROM public.email_2fa_challenges
    WHERE user_id = p_user_id
    ORDER BY created_at DESC
    LIMIT 1;
  IF v_latest_created IS NOT NULL AND v_latest_created + interval '60 seconds' > now() THEN
    v_resend_at := v_latest_created + interval '60 seconds';
  END IF;

  SELECT expires_at INTO v_pending_exp
    FROM public.email_2fa_challenges
    WHERE user_id = p_user_id
      AND session_id = coalesce(nullif(trim(p_session_id), ''), '__missing__')
      AND used_at IS NULL
      AND invalidated_at IS NULL
      AND expires_at > now()
      AND attempts < 5
    ORDER BY created_at DESC
    LIMIT 1;

  RETURN jsonb_build_object(
    'enabled', v_enabled,
    'session_verified', v_verified,
    'enabled_at', v_enabled_at,
    'recovery_codes_remaining', v_recovery_remaining,
    'resend_available_at', v_resend_at,
    'pending_challenge_expires_at', v_pending_exp
  );
END;
$$;
REVOKE ALL ON FUNCTION public.server_get_email_2fa_status(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_get_email_2fa_status(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.server_create_email_2fa_challenge(
  p_user_id uuid,
  p_session_id text,
  p_purpose text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_latest timestamptz;
  v_recent_count integer;
  v_raw bytea;
  v_num bigint;
  v_code text;
  v_salt text;
  v_hash text;
  v_id uuid;
  v_exp timestamptz;
  v_retry integer;
BEGIN
  IF p_user_id IS NULL OR p_session_id IS NULL OR length(trim(p_session_id)) = 0 THEN
    RETURN jsonb_build_object('error', 'invalid_session');
  END IF;
  IF p_purpose NOT IN ('login', 'enable', 'disable', 'regenerate_recovery') THEN
    RETURN jsonb_build_object('error', 'invalid_purpose');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('email2fa:' || p_user_id::text, 0));

  SELECT created_at INTO v_latest
    FROM public.email_2fa_challenges
    WHERE user_id = p_user_id
    ORDER BY created_at DESC
    LIMIT 1;
  IF v_latest IS NOT NULL AND v_latest + interval '60 seconds' > now() THEN
    v_retry := greatest(1, ceil(extract(epoch FROM (v_latest + interval '60 seconds' - now())))::integer);
    RETURN jsonb_build_object('error', 'cooldown', 'retry_after_seconds', v_retry);
  END IF;

  SELECT count(*)::integer INTO v_recent_count
    FROM public.email_2fa_challenges
    WHERE user_id = p_user_id
      AND created_at > now() - interval '15 minutes';
  IF v_recent_count >= 5 THEN
    INSERT INTO public.account_auth_audit(user_id, event_type, metadata)
      VALUES (p_user_id, '2fa_rate_limited', jsonb_build_object('purpose', p_purpose));
    RETURN jsonb_build_object('error', 'rate_limited', 'retry_after_seconds', 300);
  END IF;

  -- Invalidate all prior unused challenges for this user/purpose
  UPDATE public.email_2fa_challenges
    SET invalidated_at = now()
    WHERE user_id = p_user_id
      AND purpose = p_purpose
      AND used_at IS NULL
      AND invalidated_at IS NULL;

  -- Uniform 6-digit code via rejection sampling (< 4294000000 is exact multiple of 1,000,000)
  LOOP
    v_raw := extensions.gen_random_bytes(4);
    v_num := (get_byte(v_raw, 0)::bigint * 16777216)
           + (get_byte(v_raw, 1)::bigint * 65536)
           + (get_byte(v_raw, 2)::bigint * 256)
           + get_byte(v_raw, 3)::bigint;
    EXIT WHEN v_num < 4294000000;
  END LOOP;
  v_code := lpad((v_num % 1000000)::text, 6, '0');
  v_salt := encode(extensions.gen_random_bytes(16), 'hex');
  v_hash := encode(extensions.digest(v_salt || ':' || v_code, 'sha256'), 'hex');

  INSERT INTO public.email_2fa_challenges (user_id, session_id, purpose, code_salt, code_hash, expires_at)
    VALUES (p_user_id, trim(p_session_id), p_purpose, v_salt, v_hash, now() + interval '5 minutes')
    RETURNING id, expires_at INTO v_id, v_exp;

  INSERT INTO public.account_auth_audit(user_id, event_type, metadata)
    VALUES (p_user_id, '2fa_code_requested', jsonb_build_object('purpose', p_purpose));

  RETURN jsonb_build_object(
    'id', v_id,
    'code', v_code,
    'expires_at', v_exp,
    'resend_available_at', now() + interval '60 seconds'
  );
END;
$$;
REVOKE ALL ON FUNCTION public.server_create_email_2fa_challenge(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_create_email_2fa_challenge(uuid, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.server_cancel_email_2fa_challenge(
  p_challenge_id uuid,
  p_user_id uuid,
  p_reason text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.email_2fa_challenges
    SET invalidated_at = now()
    WHERE id = p_challenge_id AND user_id = p_user_id AND used_at IS NULL AND invalidated_at IS NULL;
  INSERT INTO public.account_auth_audit(user_id, event_type, metadata)
    VALUES (p_user_id, '2fa_email_send_failed', jsonb_build_object('reason', left(coalesce(p_reason, 'unknown'), 80)));
END;
$$;
REVOKE ALL ON FUNCTION public.server_cancel_email_2fa_challenge(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_cancel_email_2fa_challenge(uuid, uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.server_verify_email_2fa_challenge(
  p_user_id uuid,
  p_session_id text,
  p_purpose text,
  p_code text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.email_2fa_challenges;
  v_clean text := regexp_replace(coalesce(p_code, ''), '\D', '', 'g');
  v_expected text;
  v_next_attempts integer;
BEGIN
  IF p_user_id IS NULL OR p_session_id IS NULL OR length(trim(p_session_id)) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_session');
  END IF;
  IF length(v_clean) <> 6 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_code');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('email2fa:' || p_user_id::text, 0));

  SELECT * INTO v_row
    FROM public.email_2fa_challenges
    WHERE user_id = p_user_id
      AND session_id = trim(p_session_id)
      AND purpose = p_purpose
      AND used_at IS NULL
      AND invalidated_at IS NULL
    ORDER BY created_at DESC
    LIMIT 1
    FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO public.account_auth_audit(user_id, event_type, metadata)
      VALUES (p_user_id, '2fa_failed', jsonb_build_object('purpose', p_purpose, 'reason', 'no_active_challenge'));
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_or_expired');
  END IF;

  IF v_row.expires_at <= now() THEN
    UPDATE public.email_2fa_challenges SET invalidated_at = now() WHERE id = v_row.id;
    INSERT INTO public.account_auth_audit(user_id, event_type, metadata)
      VALUES (p_user_id, '2fa_failed', jsonb_build_object('purpose', p_purpose, 'reason', 'expired'));
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;

  IF v_row.attempts >= 5 THEN
    UPDATE public.email_2fa_challenges SET invalidated_at = now() WHERE id = v_row.id;
    INSERT INTO public.account_auth_audit(user_id, event_type, metadata)
      VALUES (p_user_id, '2fa_locked', jsonb_build_object('purpose', p_purpose));
    RETURN jsonb_build_object('ok', false, 'error', 'locked', 'attempts_remaining', 0);
  END IF;

  v_next_attempts := v_row.attempts + 1;
  v_expected := encode(extensions.digest(v_row.code_salt || ':' || v_clean, 'sha256'), 'hex');

  IF v_expected <> v_row.code_hash THEN
    UPDATE public.email_2fa_challenges
      SET attempts = v_next_attempts,
          invalidated_at = CASE WHEN v_next_attempts >= 5 THEN now() ELSE invalidated_at END
      WHERE id = v_row.id;

    INSERT INTO public.account_auth_audit(user_id, event_type, metadata)
      VALUES (
        p_user_id,
        CASE WHEN v_next_attempts >= 5 THEN '2fa_locked' ELSE '2fa_failed' END,
        jsonb_build_object('purpose', p_purpose, 'reason', 'wrong_code')
      );

    RETURN jsonb_build_object(
      'ok', false,
      'error', CASE WHEN v_next_attempts >= 5 THEN 'locked' ELSE 'invalid_code' END,
      'attempts_remaining', greatest(0, 5 - v_next_attempts)
    );
  END IF;

  -- Valid code: single-use
  UPDATE public.email_2fa_challenges
    SET attempts = v_next_attempts, used_at = now()
    WHERE id = v_row.id;

  UPDATE public.email_2fa_challenges
    SET invalidated_at = now()
    WHERE user_id = p_user_id
      AND purpose = p_purpose
      AND id <> v_row.id
      AND used_at IS NULL
      AND invalidated_at IS NULL;

  IF p_purpose = 'login' THEN
    INSERT INTO public.email_2fa_verified_sessions (session_id, user_id, method, verified_at)
      VALUES (trim(p_session_id), p_user_id, 'email_otp', now())
      ON CONFLICT (session_id) DO UPDATE SET verified_at = now(), method = 'email_otp';
  ELSIF p_purpose = 'enable' THEN
    INSERT INTO public.account_security (user_id, email_2fa_enabled, email_2fa_enabled_at, updated_at)
      VALUES (p_user_id, true, now(), now())
      ON CONFLICT (user_id) DO UPDATE
        SET email_2fa_enabled = true,
            email_2fa_enabled_at = now(),
            updated_at = now();
    INSERT INTO public.email_2fa_verified_sessions (session_id, user_id, method, verified_at)
      VALUES (trim(p_session_id), p_user_id, 'email_otp', now())
      ON CONFLICT (session_id) DO UPDATE SET verified_at = now(), method = 'email_otp';
    INSERT INTO public.account_auth_audit(user_id, event_type) VALUES (p_user_id, '2fa_enabled');
  ELSIF p_purpose = 'disable' THEN
    INSERT INTO public.account_security (user_id, email_2fa_enabled, updated_at)
      VALUES (p_user_id, false, now())
      ON CONFLICT (user_id) DO UPDATE
        SET email_2fa_enabled = false,
            updated_at = now();
    DELETE FROM public.account_recovery_codes WHERE user_id = p_user_id;
    DELETE FROM public.email_2fa_verified_sessions WHERE user_id = p_user_id;
    INSERT INTO public.account_auth_audit(user_id, event_type) VALUES (p_user_id, '2fa_disabled');
  END IF;

  INSERT INTO public.account_auth_audit(user_id, event_type, metadata)
    VALUES (p_user_id, '2fa_verified', jsonb_build_object('purpose', p_purpose));

  RETURN jsonb_build_object('ok', true);
END;
$$;
REVOKE ALL ON FUNCTION public.server_verify_email_2fa_challenge(uuid, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_verify_email_2fa_challenge(uuid, text, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.server_generate_recovery_codes(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_codes text[] := ARRAY[]::text[];
  v_raw bytea;
  v_code text;
  v_clean text;
  v_salt text;
  v_hash text;
  i integer;
  j integer;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('email2fa:' || p_user_id::text, 0));

  DELETE FROM public.account_recovery_codes WHERE user_id = p_user_id;

  FOR i IN 1..8 LOOP
    v_raw := extensions.gen_random_bytes(8);
    v_clean := '';
    FOR j IN 0..7 LOOP
      v_clean := v_clean || substr(v_alphabet, (get_byte(v_raw, j) % 32) + 1, 1);
    END LOOP;
    v_code := substr(v_clean, 1, 4) || '-' || substr(v_clean, 5, 4);
    v_salt := encode(extensions.gen_random_bytes(16), 'hex');
    v_hash := encode(extensions.digest(v_salt || ':' || v_clean, 'sha256'), 'hex');
    INSERT INTO public.account_recovery_codes(user_id, code_salt, code_hash)
      VALUES (p_user_id, v_salt, v_hash);
    v_codes := array_append(v_codes, v_code);
  END LOOP;

  INSERT INTO public.account_auth_audit(user_id, event_type)
    VALUES (p_user_id, 'recovery_codes_generated');

  RETURN jsonb_build_object('codes', to_jsonb(v_codes));
END;
$$;
REVOKE ALL ON FUNCTION public.server_generate_recovery_codes(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_generate_recovery_codes(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.server_verify_recovery_code(
  p_user_id uuid,
  p_session_id text,
  p_code text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_failures integer;
  v_match uuid;
  v_remaining integer;
BEGIN
  IF p_user_id IS NULL OR p_session_id IS NULL OR length(trim(p_session_id)) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_session');
  END IF;
  IF length(v_clean) <> 8 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_recovery_code');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('email2fa:' || p_user_id::text, 0));

  SELECT count(*)::integer INTO v_failures
    FROM public.account_auth_audit
    WHERE user_id = p_user_id
      AND event_type = 'recovery_code_failed'
      AND created_at > now() - interval '15 minutes';
  IF v_failures >= 5 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'rate_limited');
  END IF;

  SELECT id INTO v_match
    FROM public.account_recovery_codes
    WHERE user_id = p_user_id
      AND used_at IS NULL
      AND encode(extensions.digest(code_salt || ':' || v_clean, 'sha256'), 'hex') = code_hash
    LIMIT 1
    FOR UPDATE;

  IF v_match IS NULL THEN
    INSERT INTO public.account_auth_audit(user_id, event_type)
      VALUES (p_user_id, 'recovery_code_failed');
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_recovery_code');
  END IF;

  UPDATE public.account_recovery_codes SET used_at = now() WHERE id = v_match;
  UPDATE public.email_2fa_challenges
    SET invalidated_at = now()
    WHERE user_id = p_user_id AND purpose = 'login' AND used_at IS NULL AND invalidated_at IS NULL;

  INSERT INTO public.email_2fa_verified_sessions (session_id, user_id, method, verified_at)
    VALUES (trim(p_session_id), p_user_id, 'recovery_code', now())
    ON CONFLICT (session_id) DO UPDATE SET verified_at = now(), method = 'recovery_code';

  SELECT count(*)::integer INTO v_remaining
    FROM public.account_recovery_codes
    WHERE user_id = p_user_id AND used_at IS NULL;

  INSERT INTO public.account_auth_audit(user_id, event_type, metadata)
    VALUES (p_user_id, 'recovery_code_used', jsonb_build_object('remaining', v_remaining));

  RETURN jsonb_build_object('ok', true, 'remaining', v_remaining);
END;
$$;
REVOKE ALL ON FUNCTION public.server_verify_recovery_code(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_verify_recovery_code(uuid, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.server_revoke_other_2fa_sessions(
  p_user_id uuid,
  p_keep_session_id text
) RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted integer;
BEGIN
  DELETE FROM public.email_2fa_verified_sessions
    WHERE user_id = p_user_id
      AND session_id <> coalesce(trim(p_keep_session_id), '');
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  INSERT INTO public.account_auth_audit(user_id, event_type)
    VALUES (p_user_id, 'other_sessions_revoked');
  RETURN v_deleted;
END;
$$;
REVOKE ALL ON FUNCTION public.server_revoke_other_2fa_sessions(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_revoke_other_2fa_sessions(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.server_record_auth_audit(
  p_user_id uuid,
  p_event_type text,
  p_metadata jsonb DEFAULT '{}'::jsonb
) RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  INSERT INTO public.account_auth_audit(user_id, event_type, metadata)
  VALUES (p_user_id, left(p_event_type, 64), coalesce(p_metadata, '{}'::jsonb));
$$;
REVOKE ALL ON FUNCTION public.server_record_auth_audit(uuid, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_record_auth_audit(uuid, text, jsonb) TO service_role;

-- 4. Minecraft Integration upgrades: in-game link initiation, self-unlink, max_players, skin_url, last_seen_at
CREATE TABLE public.minecraft_ingame_link_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id text NOT NULL DEFAULT 'cobblesouls' CHECK (server_id = 'cobblesouls'),
  player_uuid uuid NOT NULL,
  nickname text NOT NULL CHECK (nickname ~ '^[A-Za-z0-9_]{3,16}$'),
  identity_mode text NOT NULL CHECK (identity_mode IN ('online', 'offline')),
  code_hash text NOT NULL UNIQUE,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '10 minutes',
  used_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.minecraft_ingame_link_codes TO service_role;
ALTER TABLE public.minecraft_ingame_link_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY deny_client_access
  ON public.minecraft_ingame_link_codes
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);
CREATE INDEX minecraft_ingame_link_codes_uuid_idx
  ON public.minecraft_ingame_link_codes (player_uuid, created_at DESC);

CREATE OR REPLACE FUNCTION public.initiate_minecraft_link(
  p_event_id uuid,
  p_body_hash text,
  p_uuid uuid,
  p_nickname text,
  p_mode text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prior public.minecraft_link_receipts;
  v_hits integer;
  v_code text;
  v_exp timestamptz;
BEGIN
  IF p_nickname !~ '^[A-Za-z0-9_]{3,16}$' OR p_mode NOT IN ('online', 'offline') THEN
    RETURN jsonb_build_object('status', 'invalid_request');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('cobblesouls-link-confirm'));

  SELECT * INTO v_prior FROM public.minecraft_link_receipts WHERE event_id = p_event_id;
  IF FOUND THEN
    IF v_prior.body_hash <> p_body_hash THEN
      RETURN jsonb_build_object('status', 'event_conflict');
    END IF;
    RETURN jsonb_build_object('status', 'duplicate');
  END IF;

  INSERT INTO public.minecraft_api_limits(bucket, hits)
    VALUES ('link_init:' || to_char(now(), 'YYYYMMDDHH24MI'), 1)
    ON CONFLICT (bucket) DO UPDATE SET hits = public.minecraft_api_limits.hits + 1
    RETURNING minecraft_api_limits.hits INTO v_hits;
  IF v_hits > 60 THEN
    RETURN jsonb_build_object('status', 'rate_limited');
  END IF;

  IF EXISTS (SELECT 1 FROM public.minecraft_connections WHERE server_id = 'cobblesouls' AND player_uuid = p_uuid) THEN
    INSERT INTO public.minecraft_link_receipts(event_id, body_hash, result) VALUES (p_event_id, p_body_hash, 'already_linked');
    RETURN jsonb_build_object('status', 'already_linked');
  END IF;

  IF (
    SELECT count(*) FROM public.minecraft_ingame_link_codes
    WHERE player_uuid = p_uuid AND created_at > now() - interval '15 minutes'
  ) >= 3 THEN
    RETURN jsonb_build_object('status', 'rate_limited');
  END IF;

  UPDATE public.minecraft_ingame_link_codes
    SET cancelled_at = now()
    WHERE player_uuid = p_uuid AND used_at IS NULL AND cancelled_at IS NULL;

  v_code := 'CS-' || upper(encode(extensions.gen_random_bytes(10), 'hex'));
  INSERT INTO public.minecraft_ingame_link_codes (player_uuid, nickname, identity_mode, code_hash)
    VALUES (p_uuid, p_nickname, p_mode, encode(extensions.digest(v_code, 'sha256'), 'hex'))
    RETURNING expires_at INTO v_exp;

  INSERT INTO public.minecraft_link_receipts(event_id, body_hash, result)
    VALUES (p_event_id, p_body_hash, 'created');
  INSERT INTO public.minecraft_link_audit(user_id, action)
    VALUES (NULL, 'ingame_requested');

  RETURN jsonb_build_object('status', 'created', 'code', v_code, 'expires_at', v_exp);
END;
$$;
REVOKE ALL ON FUNCTION public.initiate_minecraft_link(uuid, text, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.initiate_minecraft_link(uuid, text, uuid, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.server_claim_minecraft_link_code(
  p_user_id uuid,
  p_code_hash text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.minecraft_ingame_link_codes;
  v_failures integer;
BEGIN
  IF p_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM auth.users WHERE id = p_user_id AND email_confirmed_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'confirmed_account_required';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('cobblesouls-link-confirm'));

  SELECT count(*)::integer INTO v_failures
    FROM public.account_auth_audit
    WHERE user_id = p_user_id
      AND event_type = 'minecraft_claim_failed'
      AND created_at > now() - interval '15 minutes';
  IF v_failures >= 10 THEN
    RETURN jsonb_build_object('status', 'rate_limited');
  END IF;

  IF EXISTS (SELECT 1 FROM public.minecraft_connections WHERE user_id = p_user_id AND server_id = 'cobblesouls') THEN
    RETURN jsonb_build_object('status', 'already_linked');
  END IF;

  SELECT * INTO v_row
    FROM public.minecraft_ingame_link_codes
    WHERE code_hash = p_code_hash
    FOR UPDATE;

  IF NOT FOUND OR v_row.used_at IS NOT NULL OR v_row.cancelled_at IS NOT NULL OR v_row.expires_at <= now() OR v_row.attempts >= 5 THEN
    INSERT INTO public.account_auth_audit(user_id, event_type) VALUES (p_user_id, 'minecraft_claim_failed');
    RETURN jsonb_build_object('status', 'invalid_code');
  END IF;

  UPDATE public.minecraft_ingame_link_codes SET attempts = attempts + 1 WHERE id = v_row.id;

  IF EXISTS (SELECT 1 FROM public.minecraft_connections WHERE server_id = 'cobblesouls' AND player_uuid = v_row.player_uuid) THEN
    UPDATE public.minecraft_ingame_link_codes SET cancelled_at = now() WHERE id = v_row.id;
    INSERT INTO public.minecraft_link_audit(user_id, action) VALUES (p_user_id, 'already_linked');
    RETURN jsonb_build_object('status', 'already_linked');
  END IF;

  INSERT INTO public.minecraft_connections(user_id, server_id, player_uuid, nickname, identity_mode)
    VALUES (p_user_id, 'cobblesouls', v_row.player_uuid, v_row.nickname, v_row.identity_mode);

  UPDATE public.minecraft_ingame_link_codes SET used_at = now() WHERE id = v_row.id;
  UPDATE public.minecraft_link_requests
    SET cancelled_at = now()
    WHERE user_id = p_user_id AND used_at IS NULL AND cancelled_at IS NULL;

  INSERT INTO public.minecraft_link_audit(user_id, action) VALUES (p_user_id, 'confirmed');
  INSERT INTO public.account_auth_audit(user_id, event_type) VALUES (p_user_id, 'minecraft_linked');

  RETURN jsonb_build_object(
    'status', 'confirmed',
    'nickname', v_row.nickname,
    'player_uuid', v_row.player_uuid,
    'identity_mode', v_row.identity_mode
  );
END;
$$;
REVOKE ALL ON FUNCTION public.server_claim_minecraft_link_code(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_claim_minecraft_link_code(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.server_user_disconnect_minecraft(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.minecraft_connections WHERE user_id = p_user_id AND server_id = 'cobblesouls';
  IF FOUND THEN
    INSERT INTO public.minecraft_link_audit(user_id, action) VALUES (p_user_id, 'user_disconnected');
    INSERT INTO public.account_auth_audit(user_id, event_type) VALUES (p_user_id, 'minecraft_unlinked');
    RETURN true;
  END IF;
  RETURN false;
END;
$$;
REVOKE ALL ON FUNCTION public.server_user_disconnect_minecraft(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.server_user_disconnect_minecraft(uuid) TO service_role;

-- 5. Additive columns on minecraft_server_heartbeat and minecraft_players
ALTER TABLE public.minecraft_server_heartbeat
  ADD COLUMN IF NOT EXISTS max_players integer CHECK (max_players BETWEEN 0 AND 100000);

CREATE OR REPLACE FUNCTION public.record_minecraft_heartbeat(
  p_observed_at timestamptz,
  p_online boolean,
  p_online_players integer,
  p_minecraft_version text,
  p_mod_version text,
  p_max_players integer DEFAULT NULL
) RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH saved AS (
    INSERT INTO public.minecraft_server_heartbeat AS current_status
      (observed_at, online, online_players, max_players, minecraft_version, mod_version)
    SELECT p_observed_at, p_online, p_online_players, p_max_players, p_minecraft_version, p_mod_version
    WHERE p_observed_at BETWEEN now() - interval '120 seconds' AND now() + interval '30 seconds'
    ON CONFLICT (id) DO UPDATE SET
      observed_at = EXCLUDED.observed_at,
      online = EXCLUDED.online,
      online_players = EXCLUDED.online_players,
      max_players = COALESCE(EXCLUDED.max_players, current_status.max_players),
      minecraft_version = EXCLUDED.minecraft_version,
      mod_version = EXCLUDED.mod_version
    WHERE current_status.observed_at < EXCLUDED.observed_at
    RETURNING id
  )
  SELECT EXISTS (SELECT 1 FROM saved);
$$;
REVOKE ALL ON FUNCTION public.record_minecraft_heartbeat(timestamptz, boolean, integer, text, text, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_minecraft_heartbeat(timestamptz, boolean, integer, text, text, integer)
  TO service_role;

ALTER TABLE public.minecraft_players
  ADD COLUMN IF NOT EXISTS skin_url text CHECK (skin_url IS NULL OR (skin_url LIKE 'https://%' AND char_length(skin_url) <= 2048));
ALTER TABLE public.minecraft_players
  ADD COLUMN IF NOT EXISTS last_seen_at timestamptz;

CREATE OR REPLACE FUNCTION public.apply_minecraft_snapshot(p_event_id uuid, p_hash text, p_payload jsonb)
RETURNS text
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  existing_hash text;
  row_item jsonb;
  pid uuid;
  old_version bigint;
  version bigint := (p_payload->>'version')::bigint;
  metrics jsonb;
  v_online boolean;
  v_last_seen timestamptz;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('cobblesouls-sync'));
  SELECT body_hash INTO existing_hash FROM public.sync_receipts WHERE id = p_event_id;
  IF FOUND THEN
    IF existing_hash <> p_hash THEN RAISE EXCEPTION 'event_id_conflict'; END IF;
    RETURN 'duplicate';
  END IF;
  IF p_payload->>'kind' = 'catalog' THEN
    SELECT source_version INTO old_version FROM public.server_installations WHERE id = 'cobblesouls';
    IF old_version IS NOT NULL AND version <= old_version THEN
      INSERT INTO public.sync_receipts(id, kind, body_hash, status) VALUES (p_event_id, 'catalog', p_hash, 'stale');
      RETURN 'stale';
    END IF;
    INSERT INTO public.server_installations(id, minecraft_version, fabric_version, cobblemon_version, cobbleverse_version, mods, datapacks, source_version)
    VALUES('cobblesouls', p_payload#>>'{installation,minecraft}', p_payload#>>'{installation,fabric}', p_payload#>>'{installation,cobblemon}', p_payload#>>'{installation,cobbleverse}', p_payload#>'{installation,mods}', p_payload#>'{installation,datapacks}', version)
    ON CONFLICT(id) DO UPDATE SET minecraft_version = excluded.minecraft_version, fabric_version = excluded.fabric_version, cobblemon_version = excluded.cobblemon_version, cobbleverse_version = excluded.cobbleverse_version, mods = excluded.mods, datapacks = excluded.datapacks, source_version = excluded.source_version, synced_at = now();
    UPDATE public.pokemon_catalog SET availability = 'unavailable', updated_at = now() WHERE installation_id = 'cobblesouls';
    FOR row_item IN SELECT value FROM jsonb_array_elements(p_payload->'pokemon') LOOP
      INSERT INTO public.pokemon_catalog(id, dex_number, name, image_url, primary_type, secondary_type, generation, rarity, legendary, mythical, regional, has_forms, availability, source_mod, details)
      VALUES(row_item->>'id', (row_item->>'dex_number')::integer, row_item->>'name', row_item->>'image_url', row_item->>'primary_type', row_item->>'secondary_type', (row_item->>'generation')::integer, row_item->>'rarity', (row_item->>'legendary')::boolean, (row_item->>'mythical')::boolean, (row_item->>'regional')::boolean, (row_item->>'has_forms')::boolean, row_item->>'availability', row_item->>'source_mod', row_item->'details')
      ON CONFLICT(id) DO UPDATE SET dex_number = excluded.dex_number, name = excluded.name, image_url = excluded.image_url, primary_type = excluded.primary_type, secondary_type = excluded.secondary_type, generation = excluded.generation, rarity = excluded.rarity, legendary = excluded.legendary, mythical = excluded.mythical, regional = excluded.regional, has_forms = excluded.has_forms, availability = excluded.availability, source_mod = excluded.source_mod, details = excluded.details, updated_at = now();
    END LOOP;
  ELSIF p_payload->>'kind' = 'player' THEN
    pid := (p_payload#>>'{player,id}')::uuid;
    SELECT source_version INTO old_version FROM public.minecraft_players WHERE id = pid;
    IF old_version IS NOT NULL AND version <= old_version THEN
      INSERT INTO public.sync_receipts(id, kind, body_hash, status) VALUES (p_event_id, 'player', p_hash, 'stale');
      RETURN 'stale';
    END IF;
    v_online := (p_payload#>>'{player,online}')::boolean;
    v_last_seen := COALESCE((p_payload#>>'{player,last_seen_at}')::timestamptz, CASE WHEN v_online IS TRUE THEN now() ELSE NULL END);
    INSERT INTO public.minecraft_players(id, nickname, joined_at, last_seen_at, skin_url, online, presence_expires_at, favorite_pokemon_id, profile_public, stats_public, collection_public, history_public, achievements_public, source_version)
    VALUES(pid, p_payload#>>'{player,nickname}', (p_payload#>>'{player,joined_at}')::timestamptz, v_last_seen, p_payload#>>'{player,skin_url}', v_online, CASE WHEN v_online IS NOT NULL THEN now() + interval '120 seconds' ELSE NULL END, p_payload#>>'{player,favorite_pokemon_id}', (p_payload#>>'{player,privacy,profile}')::boolean, (p_payload#>>'{player,privacy,stats}')::boolean, (p_payload#>>'{player,privacy,collection}')::boolean, (p_payload#>>'{player,privacy,history}')::boolean, (p_payload#>>'{player,privacy,achievements}')::boolean, version)
    ON CONFLICT(id) DO UPDATE SET nickname = excluded.nickname, joined_at = COALESCE(public.minecraft_players.joined_at, excluded.joined_at), last_seen_at = COALESCE(excluded.last_seen_at, public.minecraft_players.last_seen_at), skin_url = COALESCE(excluded.skin_url, public.minecraft_players.skin_url), online = excluded.online, presence_expires_at = excluded.presence_expires_at, favorite_pokemon_id = excluded.favorite_pokemon_id, profile_public = excluded.profile_public, stats_public = excluded.stats_public, collection_public = excluded.collection_public, history_public = excluded.history_public, achievements_public = excluded.achievements_public, source_version = excluded.source_version, synced_at = now();
    metrics := p_payload->'metrics';
    IF metrics IS NOT NULL THEN
      SELECT COALESCE(jsonb_object_agg(key, value), '{}'::jsonb) INTO metrics FROM (SELECT key, max(value::text::bigint) AS value FROM (SELECT key, value FROM jsonb_each(metrics) UNION ALL SELECT key, value FROM public.player_stats s, jsonb_each(s.metrics) WHERE s.player_id = pid) m GROUP BY key) merged;
      INSERT INTO public.player_stats(player_id, metrics) VALUES (pid, metrics) ON CONFLICT(player_id) DO UPDATE SET metrics = excluded.metrics;
      INSERT INTO public.player_achievements(player_id, achievement_id, progress, unlocked_at)
      SELECT pid, id, least((metrics->>metric)::bigint, target), CASE WHEN (metrics->>metric)::bigint >= target THEN now() ELSE NULL END FROM public.achievements WHERE active AND deleted_at IS NULL AND metrics ? metric
      ON CONFLICT(player_id, achievement_id) DO UPDATE SET progress = greatest(public.player_achievements.progress, excluded.progress), unlocked_at = COALESCE(public.player_achievements.unlocked_at, excluded.unlocked_at);
    END IF;
    IF p_payload ? 'collection' THEN
      DELETE FROM public.player_collection WHERE player_id = pid;
      FOR row_item IN SELECT value FROM jsonb_array_elements(p_payload->'collection') LOOP
        INSERT INTO public.player_collection(id, player_id, pokemon_id, level, form, captured_at, favorite, shared) VALUES ((row_item->>'id')::uuid, pid, row_item->>'pokemon_id', (row_item->>'level')::integer, row_item->>'form', (row_item->>'captured_at')::timestamptz, (row_item->>'favorite')::boolean, (row_item->>'shared')::boolean);
      END LOOP;
    END IF;
    FOR row_item IN SELECT value FROM jsonb_array_elements(COALESCE(p_payload->'activities', '[]'::jsonb)) LOOP
      INSERT INTO public.player_activities(id, player_id, kind, title, occurred_at, shared) VALUES ((row_item->>'id')::uuid, pid, row_item->>'kind', row_item->>'title', (row_item->>'occurred_at')::timestamptz, (row_item->>'shared')::boolean)
      ON CONFLICT(id) DO UPDATE SET shared = excluded.shared WHERE public.player_activities.player_id = pid;
    END LOOP;
  ELSE
    RAISE EXCEPTION 'invalid_snapshot_kind';
  END IF;
  INSERT INTO public.sync_receipts(id, kind, body_hash) VALUES (p_event_id, p_payload->>'kind', p_hash);
  RETURN 'applied';
END;
$$;
REVOKE EXECUTE ON FUNCTION public.apply_minecraft_snapshot(uuid, text, jsonb) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_minecraft_snapshot(uuid, text, jsonb) TO service_role;