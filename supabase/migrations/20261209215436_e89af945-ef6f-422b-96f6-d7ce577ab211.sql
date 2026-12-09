CREATE POLICY "Couple collaborators edit ceremony plans" ON public.wedding_ceremony_plans
FOR ALL TO authenticated
USING (public.is_wedding_collaborator(auth.uid(), wedding_id))
WITH CHECK (public.is_wedding_collaborator(auth.uid(), wedding_id));

CREATE POLICY "Couple collaborators edit wedding_documents" ON public.wedding_documents
FOR ALL TO authenticated
USING (wedding_id IS NOT NULL AND public.is_wedding_collaborator(auth.uid(), wedding_id))
WITH CHECK (wedding_id IS NOT NULL AND public.is_wedding_collaborator(auth.uid(), wedding_id));