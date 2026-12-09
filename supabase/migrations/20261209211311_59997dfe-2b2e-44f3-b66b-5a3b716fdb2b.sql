CREATE POLICY "Wedding owners access coordination_team" ON public.coordination_team
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.wedding_coordination wc WHERE wc.id = coordination_team.coordination_id AND wc.wedding_id IS NOT NULL AND public.has_wedding_access(auth.uid(), wc.wedding_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.wedding_coordination wc WHERE wc.id = coordination_team.coordination_id AND wc.wedding_id IS NOT NULL AND public.has_wedding_access(auth.uid(), wc.wedding_id)));

CREATE POLICY "Wedding owners access coordination_planning" ON public.coordination_planning
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.wedding_coordination wc WHERE wc.id = coordination_planning.coordination_id AND wc.wedding_id IS NOT NULL AND public.has_wedding_access(auth.uid(), wc.wedding_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.wedding_coordination wc WHERE wc.id = coordination_planning.coordination_id AND wc.wedding_id IS NOT NULL AND public.has_wedding_access(auth.uid(), wc.wedding_id)));

CREATE POLICY "Wedding owners access seating_tables" ON public.seating_tables
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.seating_plans sp WHERE sp.id = seating_tables.seating_plan_id AND sp.wedding_id IS NOT NULL AND public.has_wedding_access(auth.uid(), sp.wedding_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.seating_plans sp WHERE sp.id = seating_tables.seating_plan_id AND sp.wedding_id IS NOT NULL AND public.has_wedding_access(auth.uid(), sp.wedding_id)));

CREATE POLICY "Wedding owners access seating_assignments" ON public.seating_assignments
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.seating_plans sp WHERE sp.id = seating_assignments.seating_plan_id AND sp.wedding_id IS NOT NULL AND public.has_wedding_access(auth.uid(), sp.wedding_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.seating_plans sp WHERE sp.id = seating_assignments.seating_plan_id AND sp.wedding_id IS NOT NULL AND public.has_wedding_access(auth.uid(), sp.wedding_id)));