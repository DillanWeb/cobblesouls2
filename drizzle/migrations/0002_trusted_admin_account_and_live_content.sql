CREATE TABLE public.admin_account_invites(email text PRIMARY KEY);
GRANT ALL ON public.admin_account_invites TO service_role;
ALTER TABLE public.admin_account_invites ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_account_invites(email) VALUES('dizinweb@gmail.com');
CREATE FUNCTION public.assign_invited_admin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
IF NEW.email_confirmed_at IS NOT NULL AND EXISTS(SELECT 1 FROM public.admin_account_invites WHERE email=lower(NEW.email)) THEN
INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'admin') ON CONFLICT(user_id,role) DO NOTHING;
END IF; RETURN NEW; END; $$;
REVOKE ALL ON FUNCTION public.assign_invited_admin() FROM public,anon,authenticated;
CREATE TRIGGER cobblesouls_admin_invite AFTER INSERT OR UPDATE OF email,email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.assign_invited_admin();
INSERT INTO public.user_roles(user_id,role) SELECT id,'admin'::public.app_role FROM auth.users WHERE lower(email)='dizinweb@gmail.com' AND email_confirmed_at IS NOT NULL ON CONFLICT(user_id,role) DO NOTHING;
CREATE FUNCTION public.notify_site_content() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ BEGIN
PERFORM realtime.send('{}'::jsonb,'changed','site-content',true);RETURN NEW; END; $$;
REVOKE ALL ON FUNCTION public.notify_site_content() FROM public,anon,authenticated;
CREATE TRIGGER site_content_changed AFTER UPDATE ON public.site_content FOR EACH ROW WHEN (OLD.data IS DISTINCT FROM NEW.data) EXECUTE FUNCTION public.notify_site_content();
CREATE POLICY read_public_content_notifications ON realtime.messages FOR SELECT TO anon,authenticated USING((select realtime.topic())='site-content');
UPDATE public.site_content SET data=jsonb_set(jsonb_set(jsonb_set(jsonb_set(data,'{settings,texts,comoFuncionaIntroBody}',to_jsonb('O CobbleSouls reúne Pokémon, Minecraft e uma comunidade brasileira de treinadores. Explore o mundo, capture Pokémon e compartilhe sua jornada.'::text)),'{settings,texts,comoFuncionaSubtitle}',to_jsonb('Uma comunidade de treinadores no universo Cobblemon.'::text)),'{settings,texts,homeCardComoFuncionaDesc}',to_jsonb('Conheça o servidor e prepare sua aventura.'::text)),'{settings,texts,sobreCreatorDescription}',to_jsonb('O CobbleSouls foi feito por DiZin para reunir aventuras, eventos e a comunidade em um universo de Pokémon e Minecraft.'::text)) WHERE id='singleton';