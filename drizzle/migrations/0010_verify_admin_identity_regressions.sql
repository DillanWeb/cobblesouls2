-- Read-only assertions. Run through a privileged migration session, never grant test helpers to visitors.
DO $$
BEGIN
  IF public.trusted_admin_identity('custom:lovable', '{"email":"owner@example.com","email_verified":false}'::jsonb, 'owner@example.com', true) THEN
    RAISE EXCEPTION 'Unverified provider must not grant administrator access';
  END IF;
  IF public.trusted_admin_identity('google', '{"email":"owner@example.com","email_verified":false}'::jsonb, 'owner@example.com', true) THEN
    RAISE EXCEPTION 'Unverified Google email must not grant administrator access';
  END IF;
  IF NOT public.trusted_admin_identity('google', '{"email":"owner@example.com","email_verified":true}'::jsonb, 'owner@example.com', true) THEN
    RAISE EXCEPTION 'Verified matching Google email must qualify';
  END IF;
  IF public.trusted_admin_identity('google', '{"email":"other@example.com","email_verified":true}'::jsonb, 'owner@example.com', true) THEN
    RAISE EXCEPTION 'Non-matching email must not qualify';
  END IF;
  IF public.trusted_admin_identity('email', '{"email":"owner@example.com"}'::jsonb, 'owner@example.com', false) THEN
    RAISE EXCEPTION 'Unconfirmed email account must not qualify';
  END IF;
  IF NOT public.trusted_admin_identity('email', '{"email":"owner@example.com"}'::jsonb, 'owner@example.com', true) THEN
    RAISE EXCEPTION 'Confirmed email identity must qualify';
  END IF;
  IF has_function_privilege('authenticated', 'public.trusted_admin_identity(text,jsonb,text,boolean)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Visitors must not execute the internal eligibility helper';
  END IF;
END;
$$;