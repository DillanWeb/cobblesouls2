DROP POLICY IF EXISTS "Anyone can read site_state" ON public.site_state;

CREATE POLICY "Anyone can read singleton site_state"
  ON public.site_state
  FOR SELECT
  TO anon, authenticated
  USING (id = 'singleton');