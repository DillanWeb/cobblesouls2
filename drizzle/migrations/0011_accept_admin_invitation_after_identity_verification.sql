CREATE FUNCTION public.server_accept_admin_invitation(p_user_id uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ BEGIN
IF EXISTS(SELECT 1 FROM auth.users u JOIN public.admin_account_invites invite ON invite.email=lower(u.email) WHERE u.id=p_user_id AND EXISTS(SELECT 1 FROM auth.identities i WHERE i.user_id=u.id AND public.trusted_admin_identity(i.provider,i.identity_data,u.email,u.email_confirmed_at IS NOT NULL))) THEN
INSERT INTO public.user_roles(user_id,role) VALUES(p_user_id,'admin') ON CONFLICT(user_id,role) DO NOTHING; RETURN true;
END IF; RETURN false; END $$;
REVOKE ALL ON FUNCTION public.server_accept_admin_invitation(uuid) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.server_accept_admin_invitation(uuid) TO service_role;