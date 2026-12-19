ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS company_logo_url text;

CREATE OR REPLACE FUNCTION public.get_public_coordination(target_coordination_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT CASE WHEN wc.id IS NULL THEN NULL ELSE jsonb_build_object(
    'coordination', to_jsonb(wc),
    'tasks', COALESCE((SELECT jsonb_agg(to_jsonb(cp) ORDER BY cp.position) FROM coordination_planning cp WHERE cp.coordination_id = wc.id), '[]'::jsonb),
    'team', COALESCE((SELECT jsonb_agg(to_jsonb(ct) ORDER BY ct.created_at) FROM coordination_team ct WHERE ct.coordination_id = wc.id), '[]'::jsonb),
    -- Co-signature : uniquement le nom et le logo de l'agence du wedding planner
    'planner', (
      SELECT jsonb_build_object('company_name', p.company_name, 'logo_url', p.company_logo_url)
      FROM profiles p
      WHERE p.account_type = 'b2b'
        AND (NULLIF(btrim(p.company_name), '') IS NOT NULL OR p.company_logo_url IS NOT NULL)
        AND (
          p.id = wc.user_id
          OR p.id IN (SELECT w.owner_id FROM weddings w WHERE w.id = wc.wedding_id)
          OR p.id IN (
            SELECT c.user_id FROM wedding_collaborators c
            WHERE c.wedding_id = wc.wedding_id AND c.role = 'planner' AND c.status = 'accepted'
          )
        )
      ORDER BY (p.id = wc.user_id) DESC
      LIMIT 1
    )
  ) END
  FROM wedding_coordination wc
  WHERE wc.id = target_coordination_id;
$function$;

REVOKE ALL ON FUNCTION public.get_public_coordination(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_coordination(uuid) TO anon, authenticated;