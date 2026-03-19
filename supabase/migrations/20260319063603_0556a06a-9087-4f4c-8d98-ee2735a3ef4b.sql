
-- Allow authenticated users to insert subjects (for admin panel)
CREATE POLICY "Authenticated can insert subjects" ON public.subjects
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can delete subjects" ON public.subjects
  FOR DELETE TO authenticated USING (true);

-- Allow authenticated users to insert/delete chapters
CREATE POLICY "Authenticated can insert chapters" ON public.chapters
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can delete chapters" ON public.chapters
  FOR DELETE TO authenticated USING (true);

-- Allow authenticated users to insert/delete notes
CREATE POLICY "Authenticated can insert notes" ON public.notes
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can delete notes" ON public.notes
  FOR DELETE TO authenticated USING (true);

-- Allow authenticated users to delete textbooks
CREATE POLICY "Authenticated can delete textbooks" ON public.textbooks
  FOR DELETE TO authenticated USING (true);
