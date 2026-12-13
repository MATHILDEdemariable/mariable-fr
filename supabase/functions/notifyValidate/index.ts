import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { isInternalCall, internalOnlyResponse } from '../_shared/internalCall.ts';
const RESEND_API_KEY = Deno.env.get('RESEND');
const handler = async (_request)=>{
  // Déclenché uniquement par la base de données (changement de statut du rendez-vous)
  if (!(await isInternalCall(_request, 'notifyValidate'))) return internalOnlyResponse();
  const { record } = await _request.json().catch(()=>({
      record: {
        id: 'inconnu',
        status: 'inconnu',
        email_presta: 'inconnu',
        email_client: 'inconnu'
      }
    }));
  // Statut et destinataires relus en base : les valeurs envoyées par l'appelant sont ignorées
  const admin = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));
  const { data: trackingRow } = await admin.from('vendors_tracking_preprod')
    .select('id, status, email_presta, email_client').eq('id', String(record?.id ?? '')).maybeSingle();
  if (!trackingRow) {
    return new Response(JSON.stringify({ error: 'Rendez-vous introuvable' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  }
  const id = trackingRow.id;
  // Un seul email par rendez-vous et par statut : un appel répété ne peut pas renvoyer d'emails
  const { error: claimError } = await admin.from('system_settings').insert({
    setting_key: `notify_validate_${id}_${trackingRow.status ?? 'inconnu'}`, setting_value: true, description: 'Email rendez-vous envoyé'
  });
  if (claimError) {
    return new Response(JSON.stringify({ skipped: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  const status = trackingRow.status ?? 'inconnu';
  const emailPresta = trackingRow.email_presta ?? 'inconnu';
  const emailClient = trackingRow.email_client ?? 'inconnu';
  let bodyContent = JSON.stringify({
    "from": "contact@mariable.fr",
    "to": "jordan.morand@gmail.com",
    "subject": "Erreur mariable.fr",
    "html": `Une erreur est apparue sur la edge function notifyValidate`
  });
  if (status === 'à valider') {
    bodyContent = JSON.stringify({
      "from": "Mariable <contact@mariable.fr>",
      "to": emailClient,
      "bcc": "jordan.morand@gmail.com",
      "subject": "Proposition de date avec un prestataire",
      "html": `Hello,<br/>
    Le prestataire vient de valider l'une de vos dates pour votre rendez-vous.<br/>
    <a href="https://www.mariable.fr/prestataire/tracking?id=${encodeURIComponent(String(id))}&edit=user">Cliquez-ici</a>
    `
    });
  }
  if (status === 'réponse reçue') {
    bodyContent = JSON.stringify({
      "from": "Mariable <contact@mariable.fr>",
      "to": emailPresta,
      "bcc": "jordan.morand@gmail.com",
      "subject": "Validation du rendez-vous",
      "html": `Bonjour,<br/>
    Votre rendez-vous, vient d'etre validé.<br/>
    <a href="https://www.mariable.fr/prestataire/tracking?id=${encodeURIComponent(String(id))}">Cliquez-ici</a>
    `
    });
  }
  if (status === 'annuler') {
    bodyContent = JSON.stringify({
      "from": "Mariable <contact@mariable.fr>",
      "to": "dev@mariable.fr",
      "bcc": [
        "jordan.morand@gmail.com",
        emailClient,
        emailPresta
      ],
      "subject": "Annulation du rdv",
      "html": `Bonjour,<br/>
    Votre rendez-vous, vient d'etre annulé.
    <a href="https://www.mariable.fr/prestataire/tracking?id=${encodeURIComponent(String(id))}">Cliquez-ici pour plus d'informations</a>
    `
    });
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${RESEND_API_KEY}`
    },
    body: bodyContent
  });
  const data = await res.json();
  bodyContent = JSON.stringify({});
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json'
    }
  });
};
Deno.serve(handler);
