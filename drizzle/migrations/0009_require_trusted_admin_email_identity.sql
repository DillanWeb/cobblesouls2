CREATE FUNCTION public.trusted_admin_identity(p_provider text, p_identity jsonb, p_email text, p_email_confirmed boolean) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = '' AS $$ SELECT coalesce(p_email_confirmed AND lower(p_identity->>'email') = lower(p_email) AND ((p_provider = 'google' AND p_identity->>'email_verified' = 'true') OR p_provider = 'email'), false) $$;
REVOKE ALL ON FUNCTION public.trusted_admin_identity(text,jsonb,text,boolean) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.trusted_admin_identity(text,jsonb,text,boolean) TO service_role;
CREATE OR REPLACE FUNCTION public.assign_invited_admin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ BEGIN
IF NEW.email_confirmed_at IS NOT NULL AND EXISTS(SELECT 1 FROM public.admin_account_invites WHERE email=lower(NEW.email)) AND EXISTS(SELECT 1 FROM auth.identities i WHERE i.user_id=NEW.id AND public.trusted_admin_identity(i.provider,i.identity_data,NEW.email,NEW.email_confirmed_at IS NOT NULL)) THEN
INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'admin') ON CONFLICT(user_id,role) DO NOTHING;
END IF; RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.assign_invited_admin() FROM public,anon,authenticated;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
SELECT EXISTS(SELECT 1 FROM public.user_roles r JOIN auth.users u ON u.id=r.user_id WHERE r.user_id=_user_id AND r.role=_role AND (_user_id=(SELECT auth.uid()) OR coalesce(auth.role(),'')='service_role') AND EXISTS(SELECT 1 FROM auth.identities i WHERE i.user_id=u.id AND public.trusted_admin_identity(i.provider,i.identity_data,u.email,u.email_confirmed_at IS NOT NULL))) $$;
REVOKE ALL ON FUNCTION public.has_role(uuid,public.app_role) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated,service_role;