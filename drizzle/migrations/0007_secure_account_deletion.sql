
ALTER TABLE public.minecraft_connections
  ADD CONSTRAINT minecraft_connections_account_fk FOREIGN KEY (user_id)
  REFERENCES auth.users (id) ON DELETE CASCADE NOT VALID;

ALTER TABLE public.minecraft_link_requests
  ADD CONSTRAINT minecraft_link_requests_account_fk FOREIGN KEY (user_id)
  REFERENCES auth.users (id) ON DELETE CASCADE NOT VALID;

CREATE FUNCTION public.anonymize_account_link_audit() RETURNS trigger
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
  RETURN OLD;
END;
$$;

REVOKE ALL ON FUNCTION public.anonymize_account_link_audit() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER cobblesouls_remove_account_data
  BEFORE DELETE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.anonymize_account_link_audit();

CREATE FUNCTION public.account_deletion_ready() RETURNS boolean
LANGUAGE sql STABLE SET search_path = ''
AS $$ SELECT true $$;

REVOKE ALL ON FUNCTION public.account_deletion_ready() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_deletion_ready() TO service_role;
