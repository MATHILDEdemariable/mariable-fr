CREATE OR REPLACE FUNCTION public.log_wedding_activity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  rec record; j jsonb; v_wedding uuid; v_module text; v_summary text; v_action text;
  v_name text; v_role text; v_uid uuid := auth.uid(); v_label text;
BEGIN
  IF v_uid IS NULL THEN RETURN COALESCE(NEW, OLD); END IF;
  v_action := lower(TG_OP);
  IF TG_OP = 'DELETE' THEN rec := OLD; ELSE rec := NEW; END IF;
  j := to_jsonb(rec);

  -- Rien de visible n'a changé (horodatage, position à l'écran, ordre) : pas de ligne d'activité
  IF TG_OP = 'UPDATE' AND (to_jsonb(NEW) - 'updated_at' - 'position' - 'position_x' - 'position_y')
                        = (to_jsonb(OLD) - 'updated_at' - 'position' - 'position_x' - 'position_y') THEN
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'vendors_tracking_preprod' THEN
    v_module := 'vendors'; v_wedding := rec.wedding_id;
    IF TG_OP = 'INSERT' THEN v_summary := 'a ajouté le prestataire ' || coalesce(rec.vendor_name,'');
    ELSIF TG_OP = 'DELETE' THEN v_summary := 'a retiré le prestataire ' || coalesce(rec.vendor_name,'');
    ELSIF NEW.status IS DISTINCT FROM OLD.status THEN v_summary := 'a passé ' || coalesce(rec.vendor_name,'') || ' en « ' || NEW.status::text || ' »';
    ELSE v_summary := 'a modifié le prestataire ' || coalesce(rec.vendor_name,''); END IF;
  ELSIF TG_TABLE_NAME = 'wedding_guest_list' THEN
    v_module := 'guests'; v_wedding := rec.wedding_id;
    v_label := trim(coalesce(rec.guest_first_name,'') || ' ' || coalesce(rec.guest_last_name,''));
    IF TG_OP = 'INSERT' THEN v_summary := 'a ajouté l''invité ' || v_label;
    ELSIF TG_OP = 'DELETE' THEN v_summary := 'a retiré l''invité ' || v_label;
    ELSIF NEW.rsvp_status IS DISTINCT FROM OLD.rsvp_status THEN v_summary := 'a mis à jour la réponse de ' || v_label || ' (' || coalesce(NEW.rsvp_status,'') || ')';
    ELSIF NEW.notes IS DISTINCT FROM OLD.notes THEN v_summary := 'a modifié les notes / régime de ' || v_label;
    ELSE v_summary := 'a modifié l''invité ' || v_label; END IF;
  ELSIF TG_TABLE_NAME = 'seating_assignments' THEN
    v_module := 'seating';
    SELECT wedding_id INTO v_wedding FROM seating_plans WHERE id = rec.seating_plan_id;
    IF TG_OP = 'INSERT' THEN v_summary := 'a placé ' || coalesce(rec.guest_name,'') || ' au plan de table';
    ELSIF TG_OP = 'DELETE' THEN v_summary := 'a retiré ' || coalesce(rec.guest_name,'') || ' du plan de table';
    ELSIF NEW.table_id IS DISTINCT FROM OLD.table_id THEN v_summary := 'a changé ' || coalesce(rec.guest_name,'') || ' de table';
    ELSE v_summary := 'a modifié la place de ' || coalesce(rec.guest_name,''); END IF;
  ELSIF TG_TABLE_NAME = 'budgets_detail' THEN
    v_module := 'budget'; v_wedding := rec.wedding_id;
    v_label := coalesce(rec.item_name, rec.category_name, '');
    IF TG_OP = 'INSERT' THEN v_summary := 'a ajouté la dépense ' || v_label;
    ELSIF TG_OP = 'DELETE' THEN v_summary := 'a supprimé la dépense ' || v_label;
    ELSIF NEW.deposit IS DISTINCT FROM OLD.deposit OR NEW.payment_schedule IS DISTINCT FROM OLD.payment_schedule THEN v_summary := 'a mis à jour les acomptes de ' || v_label;
    ELSIF NEW.actual IS DISTINCT FROM OLD.actual THEN v_summary := 'a modifié le montant de ' || v_label;
    ELSE v_summary := 'a modifié la dépense ' || v_label; END IF;

  ELSIF TG_TABLE_NAME = 'seating_tables' THEN
    v_module := 'seating';
    SELECT wedding_id INTO v_wedding FROM seating_plans WHERE id = (j->>'seating_plan_id')::uuid;
    v_label := coalesce(j->>'table_name','');
    v_summary := CASE TG_OP WHEN 'INSERT' THEN 'a ajouté la table ' WHEN 'DELETE' THEN 'a supprimé la table ' ELSE 'a modifié la table ' END || v_label;
  ELSIF TG_TABLE_NAME = 'wedding_ceremony_plans' THEN
    v_module := 'ceremony'; v_wedding := (j->>'wedding_id')::uuid;
    v_summary := 'a mis à jour la cérémonie' || CASE WHEN nullif(j->>'ceremony_type','') IS NULL THEN '' ELSE ' (' || (j->>'ceremony_type') || ')' END;
  ELSIF TG_TABLE_NAME = 'wedding_documents' THEN
    v_module := 'documents'; v_wedding := (j->>'wedding_id')::uuid;
    v_summary := CASE TG_OP WHEN 'INSERT' THEN 'a ajouté le document ' WHEN 'DELETE' THEN 'a supprimé le document ' ELSE 'a modifié le document ' END || coalesce(j->>'file_name','');
  ELSIF TG_TABLE_NAME = 'wedding_drinks_plan' THEN
    v_module := 'drinks'; v_wedding := (j->>'wedding_id')::uuid;
    v_summary := CASE TG_OP WHEN 'DELETE' THEN 'a supprimé le plan boissons' ELSE 'a mis à jour le plan boissons' END;
  ELSIF TG_TABLE_NAME = 'wedding_accommodations' THEN
    v_module := 'accommodations'; v_wedding := (j->>'wedding_id')::uuid;
    v_summary := CASE TG_OP WHEN 'INSERT' THEN 'a ajouté l''hébergement ' WHEN 'DELETE' THEN 'a supprimé l''hébergement ' ELSE 'a modifié l''hébergement ' END || coalesce(j->>'nom_logement','');
  ELSIF TG_TABLE_NAME = 'accommodation_assignments' THEN
    v_module := 'accommodations';
    SELECT wedding_id, nom_logement INTO v_wedding, v_label FROM wedding_accommodations WHERE id = (j->>'accommodation_id')::uuid;
    v_summary := CASE TG_OP WHEN 'DELETE' THEN 'a retiré ' || coalesce(j->>'guest_name','') || ' de l''hébergement ' ELSE 'a logé ' || coalesce(j->>'guest_name','') || ' dans l''hébergement ' END || coalesce(v_label,'');
  ELSIF TG_TABLE_NAME = 'wedding_module_plans' THEN
    v_wedding := (j->>'wedding_id')::uuid;
    v_module := CASE j->>'module' WHEN 'decor_zones' THEN 'decor' ELSE coalesce(j->>'module','module') END;
    v_summary := CASE j->>'module' WHEN 'music' THEN 'a mis à jour la fiche musique / DJ' WHEN 'catering' THEN 'a mis à jour le traiteur et le matériel' WHEN 'decor_zones' THEN 'a mis à jour les zones de décoration' ELSE 'a mis à jour le module ' || coalesce(j->>'module','') END;
  ELSIF TG_TABLE_NAME = 'wedding_decor_items' THEN
    v_module := 'decor'; v_wedding := (j->>'wedding_id')::uuid;
    v_summary := CASE TG_OP WHEN 'INSERT' THEN 'a ajouté l''élément de décoration ' WHEN 'DELETE' THEN 'a supprimé l''élément de décoration ' ELSE 'a modifié l''élément de décoration ' END || coalesce(j->>'name','');
  ELSIF TG_TABLE_NAME = 'wedding_key_people' THEN
    v_module := 'key_people'; v_wedding := (j->>'wedding_id')::uuid;
    v_summary := CASE TG_OP WHEN 'INSERT' THEN 'a ajouté au trombinoscope ' WHEN 'DELETE' THEN 'a retiré du trombinoscope ' ELSE 'a modifié dans le trombinoscope ' END || coalesce(j->>'full_name','');
  ELSIF TG_TABLE_NAME = 'wedding_jour_j_handoffs' THEN
    v_module := 'handoff'; v_wedding := (j->>'wedding_id')::uuid;
    v_summary := CASE TG_OP WHEN 'DELETE' THEN 'a retiré la validation Jour J : ' ELSE 'a validé pour le Jour J : ' END
      || CASE j->>'module' WHEN 'seating' THEN 'plan de table' WHEN 'drinks' THEN 'boissons' WHEN 'decor' THEN 'décoration' WHEN 'key_people' THEN 'trombinoscope' WHEN 'ceremony' THEN 'cérémonie' WHEN 'music' THEN 'musique' WHEN 'catering' THEN 'traiteur' WHEN 'photos' THEN 'liste de photos' ELSE coalesce(j->>'module','') END;
  ELSIF TG_TABLE_NAME = 'coordination_documents' THEN
    -- Seule la liste de photos préparée dans le dashboard est suivie ici
    IF coalesce(j->>'category','') <> 'photo_list' THEN RETURN COALESCE(NEW, OLD); END IF;
    v_module := 'photos';
    SELECT wedding_id INTO v_wedding FROM wedding_coordination WHERE id = (j->>'coordination_id')::uuid;
    v_summary := 'a mis à jour la liste de photos';
  ELSIF TG_TABLE_NAME = 'coordination_pinterest' THEN
    v_module := 'photos';
    SELECT wedding_id INTO v_wedding FROM wedding_coordination WHERE id = (j->>'coordination_id')::uuid;
    v_summary := CASE TG_OP WHEN 'INSERT' THEN 'a ajouté le lien d''inspiration ' WHEN 'DELETE' THEN 'a retiré le lien d''inspiration ' ELSE 'a modifié le lien d''inspiration ' END || coalesce(j->>'title','');
  ELSIF TG_TABLE_NAME = 'checklist_mariage_manuel' THEN
    v_module := 'checklist'; v_wedding := (j->>'wedding_id')::uuid;
    IF TG_OP = 'INSERT' THEN v_summary := 'a ajouté la tâche ' || coalesce(j->>'title','');
    ELSIF TG_OP = 'DELETE' THEN v_summary := 'a supprimé la tâche ' || coalesce(j->>'title','');
    ELSIF (to_jsonb(NEW)->>'completed') IS DISTINCT FROM (to_jsonb(OLD)->>'completed') AND (j->>'completed') = 'true' THEN v_summary := 'a terminé la tâche ' || coalesce(j->>'title','');
    ELSE v_summary := 'a modifié la tâche ' || coalesce(j->>'title',''); END IF;
  ELSIF TG_TABLE_NAME = 'wedding_retroplanning' THEN
    v_module := 'retroplanning'; v_wedding := (j->>'wedding_id')::uuid;
    v_summary := CASE TG_OP WHEN 'DELETE' THEN 'a supprimé le rétroplanning' ELSE 'a mis à jour le rétroplanning' END;
  ELSIF TG_TABLE_NAME = 'wedding_rsvp_events' THEN
    v_module := 'guest_page'; v_wedding := (j->>'wedding_id')::uuid;
    v_summary := CASE TG_OP WHEN 'INSERT' THEN 'a créé la page invités ' WHEN 'DELETE' THEN 'a supprimé la page invités ' ELSE 'a mis à jour la page invités ' END || coalesce(j->>'event_name','');
  ELSE
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF v_wedding IS NULL OR v_summary IS NULL THEN RETURN COALESCE(NEW, OLD); END IF;
  -- Mariage en cours de suppression : pas de trace
  IF NOT EXISTS (SELECT 1 FROM weddings WHERE id = v_wedding) THEN RETURN COALESCE(NEW, OLD); END IF;
  v_summary := left(trim(v_summary), 300);
  -- Même modification répétée par la même personne (sauvegarde automatique) : une seule ligne par tranche de 10 minutes
  IF EXISTS (SELECT 1 FROM wedding_activity_logs
             WHERE wedding_id = v_wedding AND actor_id = v_uid AND module = v_module AND summary = v_summary
               AND created_at > now() - interval '10 minutes') THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  SELECT nullif(trim(coalesce(first_name,'') || ' ' || coalesce(last_name,'')), ''),
         CASE WHEN account_type = 'b2b' THEN 'pro' ELSE 'couple' END
    INTO v_name, v_role FROM profiles WHERE id = v_uid;
  INSERT INTO wedding_activity_logs (wedding_id, actor_id, actor_name, actor_role, module, action, summary)
  VALUES (v_wedding, v_uid, v_name, coalesce(v_role,'couple'), v_module, v_action, v_summary);
  RETURN COALESCE(NEW, OLD);
EXCEPTION WHEN others THEN
  RAISE WARNING 'log_wedding_activity failed: %', SQLERRM;
  RETURN COALESCE(NEW, OLD);
END $$;

REVOKE EXECUTE ON FUNCTION public.log_wedding_activity() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_activity_seating_tables ON public.seating_tables;
CREATE TRIGGER trg_activity_seating_tables AFTER INSERT OR UPDATE OR DELETE ON public.seating_tables FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_ceremony ON public.wedding_ceremony_plans;
CREATE TRIGGER trg_activity_ceremony AFTER INSERT OR UPDATE OR DELETE ON public.wedding_ceremony_plans FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_documents ON public.wedding_documents;
CREATE TRIGGER trg_activity_documents AFTER INSERT OR UPDATE OR DELETE ON public.wedding_documents FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_drinks ON public.wedding_drinks_plan;
CREATE TRIGGER trg_activity_drinks AFTER INSERT OR UPDATE OR DELETE ON public.wedding_drinks_plan FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_accommodations ON public.wedding_accommodations;
CREATE TRIGGER trg_activity_accommodations AFTER INSERT OR UPDATE OR DELETE ON public.wedding_accommodations FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_accommodation_assignments ON public.accommodation_assignments;
CREATE TRIGGER trg_activity_accommodation_assignments AFTER INSERT OR DELETE ON public.accommodation_assignments FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_module_plans ON public.wedding_module_plans;
CREATE TRIGGER trg_activity_module_plans AFTER INSERT OR UPDATE OR DELETE ON public.wedding_module_plans FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_decor_items ON public.wedding_decor_items;
CREATE TRIGGER trg_activity_decor_items AFTER INSERT OR UPDATE OR DELETE ON public.wedding_decor_items FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_key_people ON public.wedding_key_people;
CREATE TRIGGER trg_activity_key_people AFTER INSERT OR UPDATE OR DELETE ON public.wedding_key_people FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_handoffs ON public.wedding_jour_j_handoffs;
CREATE TRIGGER trg_activity_handoffs AFTER INSERT OR UPDATE OR DELETE ON public.wedding_jour_j_handoffs FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_coordination_documents ON public.coordination_documents;
CREATE TRIGGER trg_activity_coordination_documents AFTER INSERT OR UPDATE OR DELETE ON public.coordination_documents FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_inspiration_links ON public.coordination_pinterest;
CREATE TRIGGER trg_activity_inspiration_links AFTER INSERT OR UPDATE OR DELETE ON public.coordination_pinterest FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_checklist ON public.checklist_mariage_manuel;
CREATE TRIGGER trg_activity_checklist AFTER INSERT OR UPDATE OR DELETE ON public.checklist_mariage_manuel FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_retroplanning ON public.wedding_retroplanning;
CREATE TRIGGER trg_activity_retroplanning AFTER INSERT OR UPDATE OR DELETE ON public.wedding_retroplanning FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_guest_page ON public.wedding_rsvp_events;
CREATE TRIGGER trg_activity_guest_page AFTER INSERT OR UPDATE OR DELETE ON public.wedding_rsvp_events FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();