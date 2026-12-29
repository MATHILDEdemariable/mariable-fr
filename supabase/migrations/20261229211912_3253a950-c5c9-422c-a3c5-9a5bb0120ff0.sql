CREATE OR REPLACE FUNCTION public.delete_account_data(_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _owned uuid[];
  _rec record;
  _files jsonb := '[]'::jsonb;
  _is_guest_collaborator boolean;
  _failed boolean := false;
BEGIN
  IF _user_id IS NULL THEN RAISE EXCEPTION 'USER_REQUIRED'; END IF;
  IF EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = _user_id) THEN
    RAISE EXCEPTION 'ADMIN_ACCOUNT';
  END IF;

  SELECT COALESCE(array_agg(id), '{}') INTO _owned FROM public.weddings WHERE owner_id = _user_id;

  -- Un invité sur le mariage d'un autre : ses fichiers restent avec ce mariage partagé
  SELECT EXISTS (
    SELECT 1 FROM public.wedding_collaborators wc
    WHERE wc.user_id = _user_id AND NOT (wc.wedding_id = ANY(_owned))
  ) INTO _is_guest_collaborator;

  IF NOT _is_guest_collaborator THEN
    SELECT COALESCE(jsonb_agg(jsonb_build_object('bucket', bucket_id, 'name', name)), '[]'::jsonb)
    INTO _files FROM storage.objects WHERE owner_id = _user_id::text;
  END IF;

  -- 1. Contenu des mariages dont le compte est propriétaire
  FOR _pass IN 1..3 LOOP
    _failed := false;
    FOR _rec IN
      SELECT c.table_name FROM information_schema.columns c
      JOIN pg_tables t ON t.schemaname = 'public' AND t.tablename = c.table_name
      WHERE c.table_schema = 'public' AND c.column_name = 'wedding_id' AND c.data_type = 'uuid'
    LOOP
      BEGIN
        EXECUTE format('DELETE FROM public.%I WHERE wedding_id = ANY($1)', _rec.table_name) USING _owned;
      EXCEPTION WHEN foreign_key_violation THEN _failed := true;
      END;
    END LOOP;
    EXIT WHEN NOT _failed;
  END LOOP;
  IF _failed THEN RAISE EXCEPTION 'DELETE_BLOCKED'; END IF;

  -- 2. Ce que le compte a ajouté dans le mariage d'un autre reste à ce mariage
  FOR _rec IN
    SELECT c.table_name, c.column_name FROM information_schema.columns c
    JOIN pg_tables t ON t.schemaname = 'public' AND t.tablename = c.table_name
    WHERE c.table_schema = 'public' AND c.data_type = 'uuid'
      AND c.column_name IN ('user_id', 'created_by')
      AND c.table_name NOT IN ('wedding_collaborators', 'wedding_activity_reads', 'push_subscriptions', 'admin_users')
      AND EXISTS (SELECT 1 FROM information_schema.columns w WHERE w.table_schema = 'public'
                  AND w.table_name = c.table_name AND w.column_name = 'wedding_id' AND w.data_type = 'uuid')
  LOOP
    BEGIN
      EXECUTE format(
        'UPDATE public.%I x SET %I = w.owner_id FROM public.weddings w WHERE x.%I = $1 AND x.wedding_id = w.id AND w.owner_id <> $1',
        _rec.table_name, _rec.column_name, _rec.column_name) USING _user_id;
    EXCEPTION WHEN OTHERS THEN NULL; -- en cas de conflit, la ligne est supprimée à l'étape 3
    END;
  END LOOP;

  -- 3. Données personnelles restantes du compte
  FOR _pass IN 1..3 LOOP
    _failed := false;
    FOR _rec IN
      SELECT c.table_name, c.column_name FROM information_schema.columns c
      JOIN pg_tables t ON t.schemaname = 'public' AND t.tablename = c.table_name
      WHERE c.table_schema = 'public' AND c.data_type = 'uuid'
        AND c.column_name IN ('user_id', 'owner_id', 'created_by', 'client_id')
        AND c.table_name NOT IN ('weddings', 'profiles', 'admin_users')
    LOOP
      BEGIN
        EXECUTE format('DELETE FROM public.%I WHERE %I = $1', _rec.table_name, _rec.column_name) USING _user_id;
      EXCEPTION WHEN foreign_key_violation THEN _failed := true;
      END;
    END LOOP;
    EXIT WHEN NOT _failed;
  END LOOP;
  IF _failed THEN RAISE EXCEPTION 'DELETE_BLOCKED'; END IF;

  -- 4. Les mariages eux-mêmes (les invitations suivent)
  DELETE FROM public.weddings WHERE owner_id = _user_id;

  RETURN _files;
END;
$function$;

REVOKE ALL ON FUNCTION public.delete_account_data(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_account_data(uuid) TO service_role;