-- 1. Appels internes (base de données -> fonctions) : jeton à usage unique, illisible depuis l'application
CREATE TABLE public.internal_call_nonces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  function_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.internal_call_nonces TO service_role;
ALTER TABLE public.internal_call_nonces ENABLE ROW LEVEL SECURITY;
CREATE INDEX internal_call_nonces_created_at_idx ON public.internal_call_nonces (created_at);

CREATE OR REPLACE FUNCTION public.invoke_internal_function(_function_name text, _payload jsonb DEFAULT '{}'::jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE _nonce uuid;
BEGIN
  DELETE FROM public.internal_call_nonces WHERE created_at < now() - interval '1 day';
  INSERT INTO public.internal_call_nonces (function_name) VALUES (_function_name) RETURNING id INTO _nonce;
  PERFORM net.http_post(
    url := 'https://bgidfcqktsttzlwlumtz.supabase.co/functions/v1/' || _function_name,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-internal-nonce', _nonce::text),
    body := COALESCE(_payload, '{}'::jsonb)
  );
END;
$function$;
REVOKE ALL ON FUNCTION public.invoke_internal_function(text, jsonb) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.notify_new_user_registration()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  PERFORM public.invoke_internal_function('notify-new-registration', jsonb_build_object('user_id', NEW.id));
  RETURN NEW;
EXCEPTION WHEN others THEN
  RAISE WARNING 'notify_new_user_registration failed: %', SQLERRM;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.notify_new_vendor_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  PERFORM public.invoke_internal_function('notify-vendor-message', jsonb_build_object('record', jsonb_build_object('id', NEW.id)));
  RETURN NEW;
EXCEPTION WHEN others THEN
  RAISE WARNING 'notify_new_vendor_message failed: %', SQLERRM;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public."notifyUpdateDate"()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  PERFORM public.invoke_internal_function('notifyValidate', jsonb_build_object('record', jsonb_build_object('id', NEW.id)));
  RETURN NEW;
EXCEPTION WHEN others THEN
  RAISE WARNING 'notifyUpdateDate failed: %', SQLERRM;
  RETURN NEW;
END;
$function$;

SELECT cron.schedule('daily-user-report', '0 9 * * *', $$SELECT public.invoke_internal_function('daily-user-report');$$);
SELECT cron.schedule('pro-onboarding-sequence-daily', '0 8 * * *', $$SELECT public.invoke_internal_function('pro-onboarding-sequence');$$);
SELECT cron.schedule('couple-onboarding-sequence-daily', '0 8 * * *', $$SELECT public.invoke_internal_function('couple-onboarding-sequence');$$);

-- 2. Compteur de documents : réservé aux administrateurs
CREATE OR REPLACE FUNCTION public.count_users_with_documents()
RETURNS bigint
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT CASE WHEN public.is_admin() THEN (
    SELECT COUNT(DISTINCT coordination_id)::bigint
    FROM coordination_documents
    WHERE coordination_id IN (SELECT id FROM wedding_coordination)
  ) ELSE 0 END;
$function$;
REVOKE EXECUTE ON FUNCTION public.count_users_with_documents() FROM PUBLIC, anon;

-- 3. Droits Premium de l'utilisateur connecté (même règle que getPremiumAccess : abonnement actif ou essai Pro de 30 jours)
CREATE OR REPLACE FUNCTION public.has_premium_access()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
      AND (
        (p.subscription_type IN ('premium', 'pro_premium', 'pro_jour_j')
          AND (p.subscription_expires_at IS NULL OR p.subscription_expires_at > now()))
        OR (p.account_type = 'b2b' AND p.created_at > now() - interval '30 days')
      )
  );
$function$;
REVOKE EXECUTE ON FUNCTION public.has_premium_access() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_premium_access() TO authenticated, service_role;

CREATE POLICY "Premium required to create QR codes" ON public.qr_codes
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (public.has_premium_access());

-- 4. Guides achetés : un lien n'ouvre que les achats faits avec ce lien
CREATE OR REPLACE FUNCTION public.get_purchases_by_token(token_value text)
RETURNS TABLE(guide_slug text, email text, created_at timestamp with time zone)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT ep.guide_slug, ep.email, ep.created_at
  FROM public.ebook_purchases ep
  WHERE token_value IS NOT NULL AND ep.access_token = token_value;
$function$;

-- 5. Tableau de bord Immersion : accès par compte administrateur uniquement (plus de code PIN)
CREATE OR REPLACE FUNCTION public.get_immersion_feedback(pin_value text DEFAULT NULL)
RETURNS SETOF immersion_feedback
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$ BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'access_denied'; END IF;
  RETURN QUERY SELECT * FROM public.immersion_feedback ORDER BY created_at DESC;
END; $function$;

CREATE OR REPLACE FUNCTION public.get_immersion_leads(pin_value text DEFAULT NULL)
RETURNS SETOF immersion_leads
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$ BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'access_denied'; END IF;
  RETURN QUERY SELECT * FROM public.immersion_leads ORDER BY created_at DESC;
END; $function$;

CREATE OR REPLACE FUNCTION public.get_immersion_qr_stats(pin_value text DEFAULT NULL)
RETURNS TABLE(slug text, label text, target_url text, scan_count integer, last_scanned_at timestamp with time zone)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$ BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'access_denied'; END IF;
  RETURN QUERY SELECT q.slug, q.label, q.target_url, q.scan_count, q.last_scanned_at FROM public.immersion_qr_codes q ORDER BY q.created_at;
END; $function$;

CREATE OR REPLACE FUNCTION public.update_immersion_qr_target(pin_value text DEFAULT NULL, slug_value text DEFAULT NULL, target_value text DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$ BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'access_denied'; END IF;
  IF target_value IS NULL OR length(trim(target_value)) = 0 OR trim(target_value) !~* '^https?://' THEN RAISE EXCEPTION 'invalid_target'; END IF;
  UPDATE public.immersion_qr_codes SET target_url = trim(target_value), updated_at = now() WHERE slug = slug_value;
  RETURN FOUND;
END; $function$;