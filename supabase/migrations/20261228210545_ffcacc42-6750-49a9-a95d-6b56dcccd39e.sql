DO $$
DECLARE definition text;
BEGIN
  SELECT pg_get_functiondef('public.log_wedding_activity'::regproc) INTO definition;
  definition := replace(definition, ' - ''position'' - ''position_x'' - ''position_y''', '');
  definition := regexp_replace(definition, '  -- Même modification répétée[\s\S]*?  SELECT nullif', '  SELECT nullif');
  EXECUTE definition;
END $$;
DROP TRIGGER IF EXISTS trg_activity_accommodation_assignments ON public.accommodation_assignments;
CREATE TRIGGER trg_activity_accommodation_assignments AFTER INSERT OR UPDATE OR DELETE ON public.accommodation_assignments FOR EACH ROW EXECUTE FUNCTION public.log_wedding_activity();
REVOKE EXECUTE ON FUNCTION public.log_wedding_activity() FROM PUBLIC, anon, authenticated;