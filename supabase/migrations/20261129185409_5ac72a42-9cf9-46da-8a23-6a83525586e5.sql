DROP POLICY IF EXISTS "Public read access for wedding synonyms" ON public.wedding_synonyms;
GRANT ALL ON public.wedding_synonyms TO service_role;