
-- Create storage bucket for textbook PDFs
INSERT INTO storage.buckets (id, name, public) VALUES ('textbooks', 'textbooks', true);

-- Allow authenticated users to read PDFs
CREATE POLICY "Authenticated users can view textbooks"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'textbooks');

-- Allow admins (service role) to upload - for now allow authenticated uploads too (admin panel later)
CREATE POLICY "Authenticated users can upload textbooks"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'textbooks');

CREATE POLICY "Authenticated users can delete textbooks"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'textbooks');

-- Textbooks table to track uploaded PDFs
CREATE TABLE public.textbooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid REFERENCES public.subjects(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  file_path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.textbooks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view textbooks" ON public.textbooks
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can insert textbooks" ON public.textbooks
  FOR INSERT TO authenticated WITH CHECK (true);
