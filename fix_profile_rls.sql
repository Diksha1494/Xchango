-- 1. Enable RLS on profiles table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. Allow select for all users (public profiles)
CREATE POLICY "Allow select for all on profiles" 
ON public.profiles 
FOR SELECT 
USING (true);

-- 3. Allow insert where auth.uid() matches id
CREATE POLICY "Allow insert where auth.uid equals id" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);

-- 4. Allow update where auth.uid() matches id
CREATE POLICY "Allow update where auth.uid equals id" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = id);
