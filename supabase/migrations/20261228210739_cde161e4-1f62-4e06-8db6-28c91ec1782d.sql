DO $$
DECLARE definition text;
BEGIN
  SELECT pg_get_functiondef('public.log_wedding_activity'::regproc) INTO definition;
  definition := replace(definition,
    E'  ELSE\n    RETURN COALESCE(NEW, OLD);\n  END IF;',
    E'  ELSIF TG_TABLE_NAME = ''wedding_tool_states'' THEN\n    v_wedding := (j->>''wedding_id'')::uuid;\n    IF coalesce(j->>''tool_key'','''') LIKE ''seating-room-%'' THEN\n      v_module := ''seating''; v_summary := ''a modifié le plan de salle'';\n    ELSE v_module := ''settings''; v_summary := ''a modifié les réglages du mariage : '' || coalesce(j->>''tool_key'',''''); END IF;\n  ELSIF TG_TABLE_NAME = ''todos_planification'' THEN\n    v_wedding := (j->>''wedding_id'')::uuid; v_module := ''checklist'';\n    v_summary := CASE TG_OP WHEN ''INSERT'' THEN ''a ajouté la tâche '' WHEN ''DELETE'' THEN ''a supprimé la tâche '' ELSE ''a modifié la tâche '' END || coalesce(j->>''label'','''');\n  ELSIF TG_TABLE_NAME = ''wedding_meeting_logs'' THEN\n    v_wedding := (j->>''wedding_id'')::uuid; v_module := ''meetings'';\n    v_summary := CASE TG_OP WHEN ''INSERT'' THEN ''a ajouté le compte rendu '' WHEN ''DELETE'' THEN ''a supprimé le compte rendu '' ELSE ''a modifié le compte rendu '' END || coalesce(j->>''title'','''');\n  ELSIF TG_TABLE_NAME = ''wedding_rsvp_sub_events'' THEN\n    SELECT wedding_id INTO v_wedding FROM wedding_rsvp_events WHERE id = (j->>''parent_event_id'')::uuid;\n    v_module := ''guest_page'';\n    v_summary := CASE TG_OP WHEN ''INSERT'' THEN ''a ajouté l’événement RSVP '' WHEN ''DELETE'' THEN ''a supprimé l’événement RSVP '' ELSE ''a modifié l’événement RSVP '' END || coalesce(j->>''sub_event_name'','''');\n  ELSE\n    RETURN COALESCE(NEW, OLD);\n  END IF;');
  EXECUTE definition;
END $$;
DROP TRIGGER IF EXISTS trg_activity_room_settings ON public.wedding_tool_states;
CREATE TRIGGER trg_activity_room_settings AFTER INSERT OR UPDATE OR DELETE ON public.wedding_tool_states FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_todos ON public.todos_planification;
CREATE TRIGGER trg_activity_todos AFTER INSERT OR UPDATE OR DELETE ON public.todos_planification FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_meetings ON public.wedding_meeting_logs;
CREATE TRIGGER trg_activity_meetings AFTER INSERT OR UPDATE OR DELETE ON public.wedding_meeting_logs FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
DROP TRIGGER IF EXISTS trg_activity_rsvp_sub_events ON public.wedding_rsvp_sub_events;
CREATE TRIGGER trg_activity_rsvp_sub_events AFTER INSERT OR UPDATE OR DELETE ON public.wedding_rsvp_sub_events FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
REVOKE EXECUTE ON FUNCTION public.log_wedding_activity() FROM PUBLIC, anon, authenticated;