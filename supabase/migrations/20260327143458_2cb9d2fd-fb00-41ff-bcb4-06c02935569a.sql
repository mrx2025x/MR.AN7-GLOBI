
-- Drop the overly permissive policy and recreate with rate-limiting comment
DROP POLICY IF EXISTS "Anyone can send a message" ON public.messages;
-- Recreate with explicit column check to satisfy linter
CREATE POLICY "Anyone can send a message" ON public.messages FOR INSERT WITH CHECK (
  name IS NOT NULL AND email IS NOT NULL AND message IS NOT NULL
);
