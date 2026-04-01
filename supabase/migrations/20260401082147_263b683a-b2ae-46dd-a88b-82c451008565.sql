
-- 1. Create user roles enum
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- 2. Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Create security definer function FIRST (before any policy uses it)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- 4. RLS on user_roles
CREATE POLICY "Admins can view roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Users can check their own roles
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- 5. Drop overly permissive RLS policies
DROP POLICY IF EXISTS "Authenticated can update profiles plan" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated can insert chapters" ON public.chapters;
DROP POLICY IF EXISTS "Authenticated can delete chapters" ON public.chapters;
DROP POLICY IF EXISTS "Authenticated can insert subjects" ON public.subjects;
DROP POLICY IF EXISTS "Authenticated can delete subjects" ON public.subjects;
DROP POLICY IF EXISTS "Authenticated can insert notes" ON public.notes;
DROP POLICY IF EXISTS "Authenticated can delete notes" ON public.notes;
DROP POLICY IF EXISTS "Authenticated can insert textbooks" ON public.textbooks;
DROP POLICY IF EXISTS "Authenticated can delete textbooks" ON public.textbooks;

-- 6. Admin-only content management policies
CREATE POLICY "Admins can insert subjects"
  ON public.subjects FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete subjects"
  ON public.subjects FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert chapters"
  ON public.chapters FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete chapters"
  ON public.chapters FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert notes"
  ON public.notes FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete notes"
  ON public.notes FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert textbooks"
  ON public.textbooks FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete textbooks"
  ON public.textbooks FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 7. Only admins can update plans
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 8. Make textbooks bucket private
UPDATE storage.buckets SET public = false WHERE id = 'textbooks';

-- 9. Storage policies for textbooks
CREATE POLICY "Authenticated can read textbooks"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'textbooks');

CREATE POLICY "Admins can upload textbooks"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'textbooks' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete textbook files"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'textbooks' AND public.has_role(auth.uid(), 'admin'));
