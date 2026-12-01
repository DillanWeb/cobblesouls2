CREATE TABLE public.minecraft_server_heartbeat (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  observed_at timestamptz NOT NULL,
  online boolean NOT NULL,
  online_players integer CHECK (online_players BETWEEN 0 AND 100000),
  minecraft_version text NOT NULL,
  mod_version text NOT NULL
);

ALTER TABLE public.minecraft_server_heartbeat ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.minecraft_server_heartbeat FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.minecraft_server_heartbeat TO service_role;

CREATE FUNCTION public.record_minecraft_heartbeat(
  p_observed_at timestamptz,
  p_online boolean,
  p_online_players integer,
  p_minecraft_version text,
  p_mod_version text
) RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH saved AS (
    INSERT INTO public.minecraft_server_heartbeat AS current_status
      (observed_at, online, online_players, minecraft_version, mod_version)
    SELECT p_observed_at, p_online, p_online_players, p_minecraft_version, p_mod_version
    WHERE p_observed_at BETWEEN now() - interval '120 seconds' AND now() + interval '30 seconds'
    ON CONFLICT (id) DO UPDATE SET
      observed_at = EXCLUDED.observed_at,
      online = EXCLUDED.online,
      online_players = EXCLUDED.online_players,
      minecraft_version = EXCLUDED.minecraft_version,
      mod_version = EXCLUDED.mod_version
    WHERE current_status.observed_at < EXCLUDED.observed_at
    RETURNING id
  )
  SELECT EXISTS (SELECT 1 FROM saved);
$$;

REVOKE ALL ON FUNCTION public.record_minecraft_heartbeat(timestamptz, boolean, integer, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_minecraft_heartbeat(timestamptz, boolean, integer, text, text)
  TO service_role;
