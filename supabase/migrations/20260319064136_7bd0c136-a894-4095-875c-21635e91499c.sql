
-- Allow authenticated users to update any profile's plan (admin use)
CREATE POLICY "Authenticated can update profiles plan" ON public.profiles
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
