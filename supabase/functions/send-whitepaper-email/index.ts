import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';

const NOTION_URL = 'https://wary-grease-34e.notion.site/Livre-blanc-l-IA-pour-les-Wedding-Planners-3eb894d36ac481e3a65dde6c3659a78a';
const PDF_URL = 'https://mariable.fr/__l5e/assets-v1/03788ddd-359f-45ef-89cc-34196952ad81/playbook-ia-wedding-planner.pdf';
const NOTION_ENGLISH_URL = 'https://wary-grease-34e.notion.site/White-paper-AI-for-Wedding-Planners-3f1894d36ac4815b83eeca7b1b307215';
const PDF_ENGLISH_URL = 'https://mariable.fr/__l5e/assets-v1/b2ce1330-ac07-4f5e-9790-b56ee348fd50/ai-playbook-wedding-planner-en.pdf';

const BodySchema = z.object({
  fullName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  language: z.enum(['fr', 'en']).default('fr'),
});

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const parsed = BodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: parsed.error.flatten().fieldErrors }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const { fullName, email, language } = parsed.data;
    const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: leads } = await admin.from('whitepaper_leads').select('id, created_at').eq('email', email).limit(2);
    // Réponse identique dans tous les cas : impossible de savoir si une adresse a demandé le livre blanc
    const accepted = () => new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    // L'adresse doit venir d'une demande enregistrée à l'instant, et ne reçoit le livre blanc qu'une fois
    if (!leads || leads.length !== 1 || leads[0].created_at < since) return accepted();
    const { error: claimError } = await admin.from('system_settings').insert({
      setting_key: `whitepaper_sent_${leads[0].id}`, setting_value: true, description: 'Livre blanc envoyé',
    });
    if (claimError) return accepted();
    const isEnglish = language === 'en';
    const name = escapeHtml(fullName);
    const button = (href: string, label: string, dark: boolean) =>
      `<a href="${href}" style="display:inline-block;padding:14px 24px;margin:6px 6px 6px 0;text-decoration:none;letter-spacing:1px;font-size:13px;${dark ? 'background:#111;color:#fff' : 'border:1px solid #111;color:#111'}">${label}</a>`;

    const versionBlock = (title: string, onlineUrl: string, onlineLabel: string, pdfUrl: string, pdfLabel: string) =>
      `<p style="letter-spacing:2px;font-size:11px;color:#63745A;margin:24px 0 4px">${title}</p><p style="margin:0 0 8px">${button(onlineUrl, onlineLabel, true)}${button(pdfUrl, pdfLabel, false)}</p>`;
    const frenchBlock = versionBlock('VERSION FRANÇAISE', NOTION_URL, 'LIRE EN LIGNE', PDF_URL, 'TÉLÉCHARGER LE PDF');
    const englishBlock = versionBlock('ENGLISH VERSION', NOTION_ENGLISH_URL, 'READ ONLINE', PDF_ENGLISH_URL, 'DOWNLOAD PDF');

    const html = `
<div style="background:#F8F5EF;padding:40px 16px;font-family:Arial,sans-serif;color:#111">
  <div style="max-width:560px;margin:0 auto;background:#fff;padding:40px">
    <p style="letter-spacing:3px;font-size:11px;color:#63745A;margin:0 0 12px">${isEnglish ? 'WHITE PAPER' : 'LIVRE BLANC'}</p>
    <h1 style="font-family:Georgia,serif;font-weight:400;font-size:28px;margin:0 0 20px">${isEnglish ? `Here is your AI Playbook, ${name}` : `Voici votre Playbook IA, ${name}`}</h1>
    <p style="line-height:1.6">${isEnglish ? 'The AI Playbook for Wedding Planners: a 4-step method, 6 real use cases and 11 ready-to-use prompts. Available in English and French.' : "Le Playbook IA du Wedding Planner : une méthode en 4 étapes, 6 cas d'usage réels et 11 prompts prêts à copier-coller. Disponible en français et en anglais."}</p>
    ${isEnglish ? `${englishBlock}${frenchBlock}` : `${frenchBlock}${englishBlock}`}
    <p style="line-height:1.6">${isEnglish ? 'For the AI-Powered wedding planning, try it for free &amp; more info here:' : "Pour l'organisation de mariage assistée par l'IA, essayez gratuitement &amp; plus d'infos ici :"} <a href="https://mariable.fr/pro-solutions" style="color:#63745A">mariable.fr/pro-solutions</a></p>
    <p style="line-height:1.6">${isEnglish ? 'Enjoy,' : 'Bonne lecture,'}<br/><span style="color:#63745A">Mathilde de Mariable</span></p>
  </div>
</div>`;

    const resendApiKey = Deno.env.get('RESEND');
    if (!resendApiKey) throw new Error('RESEND secret missing');

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resendApiKey}` },
      body: JSON.stringify({
        from: 'Mariable <mathilde@mariable.fr>',
        to: [email],
        bcc: ['mathilde@mariable.fr'],
        subject: isEnglish ? 'Your AI Playbook for Wedding Planners' : 'Votre Playbook IA du Wedding Planner',
        html,
      }),
    });
    const responseText = await response.text();
    if (!response.ok) {
      console.error(`❌ Resend failed [${response.status}]: ${responseText}`);
      return new Response(JSON.stringify({ error: 'Email failed' }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    console.log('✅ whitepaper email sent');
    return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('❌ send-whitepaper-email failed:', error);
    return new Response(JSON.stringify({ error: 'Erreur serveur' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
