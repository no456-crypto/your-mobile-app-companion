
-- Subjects table
CREATE TABLE public.subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  icon text NOT NULL DEFAULT '📚',
  color text NOT NULL DEFAULT 'bg-blue-500/10 text-blue-600',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view subjects" ON public.subjects
  FOR SELECT TO authenticated USING (true);

-- Chapters table
CREATE TABLE public.chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  chapter_number int NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view chapters" ON public.chapters
  FOR SELECT TO authenticated USING (true);

-- Notes table
CREATE TABLE public.notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid REFERENCES public.chapters(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  content text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view notes" ON public.notes
  FOR SELECT TO authenticated USING (true);

-- Seed Maths subject with chapters
INSERT INTO public.subjects (name, icon, color, sort_order) VALUES
  ('Mathematics', '📐', 'bg-blue-500/10 text-blue-600', 1),
  ('Science', '🔬', 'bg-green-500/10 text-green-600', 2),
  ('English', '📖', 'bg-purple-500/10 text-purple-600', 3),
  ('Social Science', '🌍', 'bg-orange-500/10 text-orange-600', 4),
  ('Hindi', '📝', 'bg-red-500/10 text-red-600', 5),
  ('Computer Science', '💻', 'bg-cyan-500/10 text-cyan-600', 6);

-- Seed Maths chapters
INSERT INTO public.chapters (subject_id, name, chapter_number)
SELECT s.id, ch.name, ch.num
FROM public.subjects s,
(VALUES
  ('Real Numbers', 1),
  ('Polynomials', 2),
  ('Pair of Linear Equations', 3),
  ('Quadratic Equations', 4),
  ('Arithmetic Progressions', 5),
  ('Triangles', 6),
  ('Coordinate Geometry', 7),
  ('Trigonometry', 8),
  ('Applications of Trigonometry', 9),
  ('Circles', 10),
  ('Areas Related to Circles', 11),
  ('Surface Areas and Volumes', 12),
  ('Statistics', 13),
  ('Probability', 14)
) AS ch(name, num)
WHERE s.name = 'Mathematics';

-- Seed a sample note for Chapter 1
INSERT INTO public.notes (chapter_id, title, content)
SELECT c.id, 'Introduction to Real Numbers',
'# Real Numbers

## Key Concepts

**Euclid''s Division Lemma:** For any two positive integers a and b, there exist unique integers q and r such that a = bq + r, where 0 ≤ r < b.

**Fundamental Theorem of Arithmetic:** Every composite number can be expressed as a product of primes, and this factorisation is unique (apart from the order).

## Important Formulas

- HCF × LCM = Product of two numbers
- If HCF(a, b) = 1, then a and b are **coprime**

## Tips for Exams
- Practice finding HCF using Euclid''s division algorithm
- Remember: √2, √3, √5 are irrational numbers
- Decimal expansions: terminating ↔ denominator has only 2s and 5s'
FROM public.chapters c
JOIN public.subjects s ON s.id = c.subject_id
WHERE s.name = 'Mathematics' AND c.chapter_number = 1;
