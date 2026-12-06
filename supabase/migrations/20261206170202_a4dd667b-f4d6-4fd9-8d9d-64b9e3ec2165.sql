DROP POLICY IF EXISTS "Public can view prestataires brochures" ON public.prestataires_brochures;
CREATE POLICY "Public can view brochures of visible vendors" ON public.prestataires_brochures
FOR SELECT TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.prestataires p WHERE p.id = prestataires_brochures.prestataire_id AND p.visible = true) OR public.is_admin());