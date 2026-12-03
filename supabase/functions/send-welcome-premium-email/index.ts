import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { escapeEmailHtml } from '../_shared/emailSecurity.ts';

const resend = new Resend(Deno.env.get("RESEND") as string);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const BCC_EMAIL = "mathilde@mariable.fr";
const SITE_URL = "https://mariable.fr";

interface WelcomeEmailRequest {
  userEmail: string;
  firstName?: string;
  lastName?: string;
  kind?: "couple" | "pro";
  proPlan?: "pro_premium" | "pro_jour_j";
}

const renderList = (items: string[]) =>
  `<ul style="padding-left:20px;margin:16px 0;">${items
    .map((item) => `<li style="margin:0 0 10px;line-height:1.6;">${item}</li>`)
    .join("")}</ul>`;

const renderButton = (label: string, href: string) =>
  `<p style="text-align:center;margin:28px 0;"><a href="${href}" style="display:inline-block;background:#63745A;color:#ffffff;text-decoration:none;padding:14px 28px;font-family:Arial,sans-serif;font-size:15px;">${label}</a></p>`;

const renderLayout = (frBody: string, enBody: string) => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#F5F0E8;">
<div style="max-width:600px;margin:0 auto;padding:32px 16px;">
  <p style="font-family:Arial,sans-serif;font-size:13px;color:#6b6b6b;text-align:center;margin:0 0 16px;">🇬🇧 English version below</p>
  <div style="background:#ffffff;padding:36px 32px;color:#1a1a1a;font-family:Arial,sans-serif;font-size:15px;">
    <p style="font-family:'Playfair Display',Georgia,serif;font-size:26px;text-align:center;margin:0 0 28px;">Mariable</p>
    ${frBody}
    <hr style="border:none;border-top:1px solid #e5ded2;margin:36px 0;">
    ${enBody}
  </div>
  <p style="font-family:Arial,sans-serif;font-size:12px;color:#8a8a8a;text-align:center;margin-top:20px;">Mariable · <a href="${SITE_URL}" style="color:#63745A;">mariable.fr</a></p>
</div></body></html>`;

const heading = (text: string) =>
  `<h1 style="font-family:'Playfair Display',Georgia,serif;font-size:22px;font-weight:normal;margin:0 0 16px;">${text}</h1>`;

function buildCoupleEmail(name: string) {
  const fr = `${heading(`Bonjour ${name},`)}
<p style="line-height:1.6;">Un immense merci pour votre confiance ! Votre accès <strong>Mariable Premium</strong> est désormais actif, à vie.</p>
<p style="line-height:1.6;">Voici tout ce qui est maintenant débloqué pour vous :</p>
${renderList([
  "<strong>Toutes les fonctions sans limite</strong> dans l'application en ligne : budget, invités, plan de table, rétroplanning.",
  "<strong>IA illimitée</strong> pour vous aider à chaque étape de l'organisation.",
  "<strong>Cockpit Jour J</strong> : votre déroulé du jour J facilement partageable avec votre équipe de pros et vos proches, qui fonctionne comme une mini appli de votre planning.",
  "<strong>Exports PDF et stockage</strong> pour garder et imprimer tous vos documents.",
  "<strong>Les 8 guides PDF inclus</strong>, à garder pour vous et à partager avec vos proches.",
])}
${renderButton("Ouvrir mon espace mariage", `${SITE_URL}/dashboard`)}
<p style="line-height:1.6;"><em>Je reste disponible si vous avez la moindre question : il suffit de répondre à cet email.</em></p>
<p style="line-height:1.6;">Belle organisation à vous deux,<br><strong>Mathilde de Mariable</strong></p>`;

  const en = `${heading(`Hello ${name},`)}
<p style="line-height:1.6;">Thank you so much for your trust! Your <strong>Mariable Premium</strong> access is now active, for life.</p>
<p style="line-height:1.6;">Here is everything that is now unlocked for you:</p>
${renderList([
  "<strong>Every feature with no limits</strong> in the online app: budget, guests, seating plan, wedding timeline.",
  "<strong>Unlimited AI</strong> to help you at every step of your planning.",
  "<strong>D-Day Cockpit</strong>: your wedding day schedule, easy to share with your team of vendors and loved ones, working like a mini app of your planning.",
  "<strong>PDF exports and storage</strong> to keep and print all your documents.",
  "<strong>All 8 PDF guides included</strong>, to keep for yourselves and share with your loved ones.",
])}
${renderButton("Open my wedding space", `${SITE_URL}/dashboard`)}
<p style="line-height:1.6;"><em>I am always here if you have any question: simply reply to this email.</em></p>
<p style="line-height:1.6;">Happy planning to you both,<br><strong>Mathilde from Mariable</strong></p>`;

  return {
    subject: "🎉 Bienvenue dans Mariable Premium · Welcome to Mariable Premium!",
    html: renderLayout(fr, en),
  };
}

function buildProEmail(name: string, proPlan: "pro_premium" | "pro_jour_j") {
  const planFr = proPlan === "pro_jour_j" ? "Coordination Jour J" : "Organisation complète";
  const planEn = proPlan === "pro_jour_j" ? "Day-Of Coordination" : "Full Planning";

  const fr = `${heading(`Bonjour ${name},`)}
<p style="line-height:1.6;">C'est officiel : votre agence passe à la vitesse supérieure avec <strong>Mariable Pro</strong> ! Votre formule <strong>${planFr}</strong> est désormais active.</p>
<p style="line-height:1.6;">L'ensemble de vos fonctionnalités professionnelles est immédiatement débloqué :</p>
${renderList([
  "<strong>Multi-mariages illimité</strong> : pilotez tous les mariages de votre saison depuis un tableau de bord unique.",
  "<strong>Cockpit Jour J mobile</strong> : votre déroulé en direct sur le terrain le jour du mariage, partagé en un clic avec vos prestataires (DJ, traiteur, photographe), sans téléchargement d'application.",
  "<strong>Espaces couples partagés</strong> : invitez vos mariés en coédition complète ou en consultation selon votre organisation.",
  "<strong>Exports PDF et feuilles de route</strong> : générez des documents élégants et prêts à imprimer pour chaque moment clé.",
  "<strong>Carnet d'adresses et Fiche Guide</strong> : référencez votre agence pour être visible et contactée par de futurs couples.",
  "<strong>Support WhatsApp dédié inclus</strong> : un canal direct avec moi pour vos questions rapides et un accompagnement le jour J si besoin.",
])}
${renderButton("Ouvrir mon tableau de bord Pro", `${SITE_URL}/pro`)}
<p style="line-height:1.6;"><em>Je reste à votre entière disposition pour vous accompagner dans la prise en main de vos outils ou écouter vos suggestions.</em></p>
<p style="line-height:1.6;">Excellente saison de mariages à vous,<br><strong>Mathilde de Mariable</strong></p>`;

  const en = `${heading(`Hello ${name},`)}
<p style="line-height:1.6;">It's official: your agency is leveling up with <strong>Mariable Pro</strong>! Your <strong>${planEn}</strong> plan is now active.</p>
<p style="line-height:1.6;">All your professional features are immediately unlocked:</p>
${renderList([
  "<strong>Unlimited weddings</strong>: manage every wedding of your season from a single dashboard.",
  "<strong>Mobile D-Day Cockpit</strong>: your live on-site schedule on the wedding day, shared in one click with your vendors (DJ, caterer, photographer), with no app to download.",
  "<strong>Shared couple spaces</strong>: invite your couples in full co-editing or view-only mode depending on your workflow.",
  "<strong>PDF exports and roadmaps</strong>: generate elegant, print-ready documents for every key moment.",
  "<strong>Address book and Guide listing</strong>: list your agency to be seen and contacted by future couples.",
  "<strong>Dedicated WhatsApp support included</strong>: a direct line to me for quick questions and support on the wedding day if needed.",
])}
${renderButton("Open my Pro dashboard", `${SITE_URL}/pro`)}
<p style="line-height:1.6;"><em>I remain fully available to help you get started with your tools or to hear your suggestions.</em></p>
<p style="line-height:1.6;">Wishing you a wonderful wedding season,<br><strong>Mathilde from Mariable</strong></p>`;

  return {
    subject: "✨ Votre abonnement Mariable Pro est actif · Your Mariable Pro subscription is active",
    html: renderLayout(fr, en),
  };
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const isInternalCall = req.headers.get('Authorization') === `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`;
    if (!isInternalCall) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const { userEmail, firstName, kind, proPlan }: WelcomeEmailRequest = await req.json();
    if (!userEmail || typeof userEmail !== "string" || !userEmail.includes("@")) {
      return new Response(JSON.stringify({ error: "Email requis" }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const emailKind = kind === "pro" ? "pro" : "couple";
    console.log('🚀 send-welcome-premium-email started:', { kind: emailKind });

    const safeName = escapeEmailHtml((firstName || "").trim()) || (emailKind === "pro" ? "et bienvenue" : "à vous deux");
    const { subject, html } = emailKind === "pro"
      ? buildProEmail(safeName, proPlan === "pro_jour_j" ? "pro_jour_j" : "pro_premium")
      : buildCoupleEmail(safeName);

    const emailResponse = await resend.emails.send({
      from: "Mathilde de Mariable <mathilde@mariable.fr>",
      to: [userEmail],
      bcc: [BCC_EMAIL],
      reply_to: BCC_EMAIL,
      subject,
      html,
    });

    console.log('✅ send-welcome-premium-email completed:', { kind: emailKind });
    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("❌ send-welcome-premium-email failed:", error?.message);
    return new Response(JSON.stringify({ error: "Impossible d'envoyer l'email" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
