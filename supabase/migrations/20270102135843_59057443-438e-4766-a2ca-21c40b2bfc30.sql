CREATE TABLE IF NOT EXISTS public.pro_onboarding_progress (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 completed_steps text[] NOT NULL DEFAULT '{}',
 welcome_seen boolean NOT NULL DEFAULT false,
 banner_dismissed boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT pro_onboarding_valid_steps CHECK (completed_steps <@ ARRAY['agency','sample','vendors','guests','timeline','sharing']::text[])
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pro_onboarding_progress TO authenticated;
GRANT ALL ON public.pro_onboarding_progress TO service_role;
ALTER TABLE public.pro_onboarding_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Professionals manage their own onboarding" ON public.pro_onboarding_progress;
CREATE POLICY "Professionals manage their own onboarding" ON public.pro_onboarding_progress FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.account_type = 'b2b')) WITH CHECK ((SELECT auth.uid()) = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.account_type = 'b2b'));
DROP TRIGGER IF EXISTS pro_onboarding_updated_at ON public.pro_onboarding_progress;
CREATE TRIGGER pro_onboarding_updated_at BEFORE UPDATE ON public.pro_onboarding_progress FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();