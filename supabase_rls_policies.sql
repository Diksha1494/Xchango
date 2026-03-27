-- Enable RLS on tables
ALTER TABLE public.skill_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_posts ENABLE ROW LEVEL SECURITY;

-- Policies for skill_posts
-- Allow select for all users
CREATE POLICY "Allow select for all on skill_posts" 
ON public.skill_posts 
FOR SELECT 
USING (true);

-- Allow insert only if auth.uid() matches user_id
CREATE POLICY "Allow insert for auth users on skill_posts" 
ON public.skill_posts 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Policies for emergency_posts
-- Allow select for all users
CREATE POLICY "Allow select for all on emergency_posts" 
ON public.emergency_posts 
FOR SELECT 
USING (true);

-- Allow insert only if auth.uid() matches user_id
CREATE POLICY "Allow insert for auth users on emergency_posts" 
ON public.emergency_posts 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);
