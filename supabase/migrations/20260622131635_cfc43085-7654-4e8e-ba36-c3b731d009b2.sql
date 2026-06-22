DROP POLICY IF EXISTS "Anyone can insert site_state" ON public.site_state;
DROP POLICY IF EXISTS "Anyone can update site_state" ON public.site_state;

CREATE POLICY "Anyone can insert singleton site_state"
  ON public.site_state
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (id = 'singleton');

CREATE POLICY "Anyone can update singleton site_state"
  ON public.site_state
  FOR UPDATE
  TO anon, authenticated
  USING (id = 'singleton')
  WITH CHECK (id = 'singleton');