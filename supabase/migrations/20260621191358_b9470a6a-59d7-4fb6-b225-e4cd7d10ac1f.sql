
CREATE TABLE public.site_state (
  id text PRIMARY KEY DEFAULT 'singleton',
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.site_state TO anon, authenticated;
GRANT ALL ON public.site_state TO service_role;

ALTER TABLE public.site_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read site_state"
  ON public.site_state FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert site_state"
  ON public.site_state FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update site_state"
  ON public.site_state FOR UPDATE
  USING (true) WITH CHECK (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.site_state;
ALTER TABLE public.site_state REPLICA IDENTITY FULL;

INSERT INTO public.site_state (id, data) VALUES ('singleton', '{}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
