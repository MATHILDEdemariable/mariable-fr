import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { Resend } from 'npm:resend@2.0.0';
import { isInternalCall, internalOnlyResponse } from '../_shared/internalCall.ts';

// Séquence d'emails d'accompagnement couples (FR puis EN dans chaque mail), lancée chaque jour par pg_cron.
// Chaque étape part une seule fois, suivie dans profiles.couple_onboarding_sequence.
// Seuls les comptes créés à partir du lancement reçoivent la séquence (pas d'envoi rétroactif).
const SITE = 'https://mariable.fr';
const LAUNCH_DATE = '2026-12-02T00:00:00Z';
type Email = { day: number; key: string; subjectFr: string; subjectEn: string; fr: string; en: string; tipFr?: string; tipEn?: string; ctaFr: string; ctaEn: string; url: string; skipIfPaid?: boolean };

const GUIDES_FR = `<ol style="padding-left:20px;margin:8px 0;"><li>La Checklist Témoins</li><li>Le Guide des Discours</li><li>Le Guide Cérémonie Laïque</li><li>La Checklist de la Mariée</li><li>La Checklist Questions Prestataires</li><li>Le Catalogue Prix Mariage 2026</li><li>Le Guide Débutants Mariage</li><li>Le Guide Complet du Jour J</li></ol>`;
const GUIDES_EN = `<ol style="padding-left:20px;margin:8px 0;"><li>The Best Man &amp; Maid of Honour Checklist</li><li>The Wedding Speech Guide</li><li>The Symbolic Ceremony Guide</li><li>The Bride's Checklist</li><li>The Vendor Questions Checklist</li><li>The 2026 Wedding Price Catalogue</li><li>The Wedding Beginner's Guide</li><li>The Complete Wedding Day Guide</li></ol>`;
const PROMO = (label: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px auto;width:100%;max-width:320px;"><tr><td style="background:#F8F5EF;border:2px dashed #63745A;padding:16px;text-align:center;"><span style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#63745A;display:block;margin-bottom:4px;">${label}</span><strong style="font-size:24px;letter-spacing:3px;color:#1a1a1a;font-family:monospace;">mariable10</strong></td></tr></table>`;

export const SEQUENCE: Email[] = [
  { day: 3, key: 'c1', subjectFr: '3 priorités pour démarrer sereinement vos préparatifs', subjectEn: '3 priorities to start your wedding planning calmly',
    fr: "<p>Au début des préparatifs, on a tendance à vouloir tout faire en même temps : faire-part, fleurs, playlist… et c'est le meilleur moyen de saturer dès le premier mois.</p><p>Votre rétroplanning Mariable a déjà calculé vos priorités selon votre date. À ce stade, seules trois choses comptent :</p><ol><li>Définir votre enveloppe budgétaire globale.</li><li>Estimer votre nombre d'invités (même à la louche).</li><li>Trouver votre lieu de réception (qui fixera la date définitive).</li></ol>",
    en: "<p>At the start, it's tempting to do everything at once: invitations, flowers, playlist… and that's the fastest way to feel overwhelmed in the first month.</p><p>Your Mariable timeline has already worked out your priorities from your date. Right now, only three things matter:</p><ol><li>Set your overall budget.</li><li>Estimate your guest count (even roughly).</li><li>Find your venue (it will set your final date).</li></ol>",
    tipFr: "Ne lancez aucun autre devis avant d'avoir réservé votre lieu : c'est lui qui fixe vos contraintes d'horaires, de traiteur et de logistique.",
    tipEn: "Don't request other quotes until your venue is booked: it sets your timing, catering and logistics constraints.",
    ctaFr: 'Voir mes priorités du moment', ctaEn: 'See my current priorities', url: `${SITE}/dashboard` },
  { day: 7, key: 'c2', subjectFr: 'Comment maîtriser son budget mariage (et éviter les surprises)', subjectEn: 'How to keep your wedding budget under control',
    fr: "<p>La plupart des mariages dépassent leur budget initial. La raison ? Les dépenses invisibles : droit de bouchon, hébergement des prestataires, heures supplémentaires du DJ, brunch du lendemain…</p><p>Dans votre onglet <strong>Budget</strong>, retrouvez la répartition par poste de dépense et suivez vos acomptes versés et soldes restants.</p>",
    en: "<p>Most weddings go over their initial budget. Why? Hidden costs: corkage fees, vendor accommodation, DJ overtime, the next-day brunch…</p><p>In your <strong>Budget</strong> tab, see the split by spending category and track deposits paid and balances left.</p>",
    tipFr: "Gardez toujours une marge de 10 % pour les coups de cœur et les imprévus de dernière minute.",
    tipEn: "Always keep a 10% buffer for last-minute crushes and surprises.",
    ctaFr: 'Équilibrer mon budget', ctaEn: 'Balance my budget', url: `${SITE}/dashboard/budget` },
  { day: 14, key: 'c3', subjectFr: "Lieu d'exception & wedding planner : notre sélection", subjectEn: 'Exceptional venues & wedding planners: our selection',
    fr: "<p>Le secret d'un mariage réussi, c'est l'équipe que vous réunissez autour de vous.</p><p>Sur Mariable, pas d'annuaire infini : nous avons sélectionné pour vous <strong>de beaux lieux de réception partout en France</strong> et <strong>des wedding planners</strong> capables de concevoir votre mariage de A à Z ou de coordonner votre jour J.</p>",
    en: "<p>The secret of a great wedding is the team you gather around you.</p><p>No endless directory on Mariable: we have selected <strong>beautiful venues across France</strong> and <strong>wedding planners</strong> who can design your wedding from A to Z or coordinate your wedding day.</p>",
    tipFr: "Vous travaillez avec une wedding planner ? Invitez-la sur votre espace Mariable pour organiser votre mariage à quatre mains.",
    tipEn: "Working with a wedding planner? Invite them to your Mariable space and plan your wedding together.",
    ctaFr: 'Explorer la sélection Mariable', ctaEn: 'Explore the Mariable selection', url: `${SITE}/professionnelsmariable` },
  { day: 21, key: 'c4', subjectFr: 'Fini les post-it : votre plan de table en quelques clics', subjectEn: 'No more sticky notes: your seating plan in a few clicks',
    fr: "<p>Placer ses invités est souvent l'étape la plus redoutée : régimes végétariens, allergies, enfants, affinités familiales…</p><p>Sur Mariable, votre <strong>plan de table se fait par glisser-déposer</strong>. Les régimes alimentaires s'affichent en pastilles de couleur sur chaque table, et un clic suffit pour exporter la liste alphabétique et le récapitulatif pour votre traiteur.</p>",
    en: "<p>Seating guests is often the most dreaded step: vegetarian meals, allergies, children, family dynamics…</p><p>On Mariable, your <strong>seating plan works by drag and drop</strong>. Dietary needs show as colour badges on each table, and one click exports the alphabetical list and your caterer's summary.</p>",
    ctaFr: 'Essayer le plan de table', ctaEn: 'Try the seating plan', url: `${SITE}/dashboard/seating-plan` },
  { day: 30, key: 'c5', subjectFr: 'Votre déroulé du jour J, partagé comme une mini-appli', subjectEn: 'Your wedding day schedule, shared like a mini app',
    fr: "<p>Cela fait un mois que vous avancez sur vos préparatifs sur Mariable : vos choix se précisent !</p><p>Pour un grand jour serein, une seule idée : <strong>créer votre déroulé du jour J, facilement partageable avec votre équipe de pros et de proches.</strong></p><p>C'est le rôle du <strong>Cockpit Jour J</strong> :</p><ul><li><strong>Comme une mini-application de votre planning :</strong> un simple lien sur smartphone, sans téléchargement ni compte à créer pour vos proches.</li><li><strong>Chacun son créneau :</strong> vos témoins savent quand lancer les surprises, votre traiteur connaît les horaires de service, votre photographe sait où vous trouver.</li><li><strong>Toujours à jour :</strong> un changement de dernière minute ? Le planning se met à jour pour tout le monde.</li></ul>",
    en: "<p>You've been planning on Mariable for a month: things are taking shape!</p><p>For a calm wedding day, one idea: <strong>create your wedding day schedule, easy to share with your team of vendors and loved ones.</strong></p><p>That's what the <strong>Day-of Cockpit</strong> does:</p><ul><li><strong>Like a mini app of your schedule:</strong> a simple link on any phone, with nothing to download and no account for your loved ones.</li><li><strong>Everyone knows their moment:</strong> your best man and maid of honour know when to launch surprises, your caterer knows service times, your photographer knows where to find you.</li><li><strong>Always up to date:</strong> a last-minute change? The schedule updates for everyone.</li></ul>",
    tipFr: "Prévoyez 15 minutes de battement entre la fin du cocktail et le passage à table : c'est le moment qui glisse le plus souvent.",
    tipEn: "Plan a 15-minute buffer between the end of drinks and dinner: it's the moment that slips most often.",
    ctaFr: 'Découvrir mon Cockpit Jour J', ctaEn: 'Discover my Day-of Cockpit', url: `${SITE}/dashboard` },
  { day: 37, key: 'c6', skipIfPaid: true, subjectFr: 'Mariable Premium : fonctions & IA illimitées + 8 guides PDF (29 € à vie)', subjectEn: 'Mariable Premium: unlimited features & AI + 8 PDF guides (€29 for life)',
    fr: `<p>Vous utilisez les outils gratuits de Mariable depuis plus de cinq semaines. Pour aborder la dernière ligne droite sereinement, découvrez <strong>Mariable Premium</strong> : un paiement unique de <strong>29 € à vie</strong>, sans abonnement ni renouvellement caché.</p><p><strong>Sur votre application en ligne :</strong></p><ul><li><strong>Toutes les fonctionnalités sans limite :</strong> invités, plan de table, budget et acomptes, sans restriction de volume.</li><li><strong>L'IA en illimité :</strong> idées de textes et de vœux, estimation des boissons, relecture de votre planning.</li><li><strong>Le Cockpit Jour J :</strong> votre déroulé comme une mini-application, partagé en un clic à vos témoins, DJ et traiteur.</li><li><strong>Exports PDF & stockage :</strong> récapitulatif traiteur avec régimes, exports imprimables, devis et contrats au même endroit.</li></ul><p><strong>Inclus : nos 8 guides PDF</strong>, pour vous ou à partager avec vos proches :</p>${GUIDES_FR}`,
    en: `<p>You've been using Mariable's free tools for over five weeks. To approach the final stretch calmly, discover <strong>Mariable Premium</strong>: a one-time payment of <strong>€29 for life</strong>, with no subscription or hidden renewal.</p><p><strong>In your online app:</strong></p><ul><li><strong>Every feature, unlimited:</strong> guests, seating plan, budget and deposits, with no volume limits.</li><li><strong>Unlimited AI:</strong> speech and vow ideas, drinks estimates, schedule review.</li><li><strong>The Day-of Cockpit:</strong> your schedule as a mini app, shared in one click with your best man, maid of honour, DJ and caterer.</li><li><strong>PDF exports & storage:</strong> caterer summary with dietary needs, printable exports, quotes and contracts in one place.</li></ul><p><strong>Included: our 8 PDF guides</strong>, for you or to share with your loved ones:</p>${GUIDES_EN}`,
    ctaFr: 'Débloquer mon accès complet (29 €)', ctaEn: 'Unlock full access (€29)', url: `${SITE}/paiement` },
  { day: 44, key: 'c7', skipIfPaid: true, subjectFr: '🎁 10 € offerts : votre code promo mariable10', subjectEn: '🎁 €10 off: your promo code mariable10',
    fr: `<p>Vos préparatifs entrent dans leur phase décisive ! Parce qu'un budget mariage demande des arbitrages permanents, voici un coup de pouce : <strong>10 € de réduction</strong> sur votre accès Mariable Premium avec votre code :</p>${PROMO('Votre code promo')}<p>Votre accès complet passe de 29 € à <strong>19 € à vie</strong> :</p><ul><li>Toutes les fonctionnalités sans limite et l'IA en illimité.</li><li>Nos 8 guides PDF (témoins, discours, cérémonie, checklists…).</li><li>Votre Cockpit Jour J, comme une mini-application de votre planning.</li><li>Tous les exports PDF (plan de table, traiteur, budget).</li></ul><p>Saisissez simplement <strong>mariable10</strong> au moment du règlement.</p>`,
    en: `<p>Your planning is entering its final stretch! Because a wedding budget means constant trade-offs, here's a little boost: <strong>€10 off</strong> Mariable Premium with your code:</p>${PROMO('Your promo code')}<p>Full access drops from €29 to <strong>€19 for life</strong>:</p><ul><li>Every feature unlimited and unlimited AI.</li><li>Our 8 PDF guides (best man & maid of honour, speeches, ceremony, checklists…).</li><li>Your Day-of Cockpit, like a mini app of your schedule.</li><li>All PDF exports (seating plan, caterer, budget).</li></ul><p>Simply enter <strong>mariable10</strong> at checkout.</p>`,
    ctaFr: 'Activer mon code (19 €)', ctaEn: 'Use my code (€19)', url: `${SITE}/paiement` },
];

const button = (url: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0;"><tr><td bgcolor="#63745A"><a href="${url}" style="display:inline-block;background:#63745A;color:#ffffff !important;padding:14px 28px;text-decoration:none;font-family:'Playfair Display',Georgia,serif;font-size:15px;"><span style="color:#ffffff;">${label}</span></a></td></tr></table>`;
const tipBlock = (label: string, tip?: string) => tip
  ? `<div style="background:#F8F5EF;border-left:3px solid #63745A;padding:14px 16px;margin:20px 0;font-size:14px;">💡 <strong>${label}</strong> ${tip}</div>` : '';
const escapeHtml = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export const buildCoupleEmail = (email: Email, firstName: string) => {
  const name = escapeHtml(firstName);
  const html = `<div style="background:#F8F5EF;padding:32px 12px;font-family:'Playfair Display',Georgia,serif;color:#1a1a1a;">
<div style="max-width:580px;margin:0 auto;background:#ffffff;border:1px solid #e8e2d5;padding:36px 28px;line-height:1.7;font-size:15px;">
<div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#63745A;margin-bottom:8px;">Mariable</div>
<div style="font-size:12px;color:#888;font-style:italic;margin-bottom:20px;">🇬🇧 English version below</div>
<h1 style="font-size:22px;font-weight:normal;margin:0 0 16px;">${email.subjectFr}</h1>
<p>Bonjour${name ? ' ' + name : ''},</p>${email.fr}${tipBlock('Le conseil du jour :', email.tipFr)}${button(email.url, email.ctaFr)}
<p>Une question ? Répondez simplement à cet email, je vous réponds personnellement.<br/><strong>Mathilde de Mariable</strong></p>
<hr style="border:none;border-top:1px solid #d8d2c4;margin:32px 0;"/>
<div style="color:#444;font-size:14px;"><h2 style="font-size:18px;font-weight:normal;margin:0 0 12px;">${email.subjectEn}</h2>
<p>Hello${name ? ' ' + name : ''},</p>${email.en}${tipBlock('Tip of the day:', email.tipEn)}${button(email.url, email.ctaEn)}
<p>Any question? Just reply to this email, I'll answer personally.<br/><strong>Mathilde from Mariable</strong></p></div>
</div></div>`;
  return { subject: `${email.subjectFr} · ${email.subjectEn}`, html };
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  // Déclenché uniquement par la tâche planifiée de la base de données
  if (!(await isInternalCall(req, 'couple-onboarding-sequence'))) return internalOnlyResponse();
  console.log('🚀 couple-onboarding-sequence started');
  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const resend = new Resend(Deno.env.get('RESEND')!);
    const since = new Date(Math.max(Date.now() - 50 * 86400000, new Date(LAUNCH_DATE).getTime())).toISOString();
    const { data: profiles, error } = await supabase.from('profiles')
      .select('id, first_name, created_at, subscription_type, couple_onboarding_sequence')
      .eq('account_type', 'b2c').gte('created_at', since);
    if (error) throw error;

    let sent = 0;
    for (const profile of profiles || []) {
      const days = Math.floor((Date.now() - new Date(profile.created_at).getTime()) / 86400000);
      const history = (profile.couple_onboarding_sequence || {}) as Record<string, string>;
      // Dernière étape due et pas encore envoyée (les étapes plus anciennes sont sautées, pas de rafale)
      const due = [...SEQUENCE].reverse().find((e) => days >= e.day);
      if (!due || history[due.key]) continue;
      const isPaid = !!profile.subscription_type && profile.subscription_type !== 'free';
      const now = new Date().toISOString();
      const updated = { ...history };
      for (const e of SEQUENCE) if (e.day <= due.day) updated[e.key] = updated[e.key] || now;
      if (!(due.skipIfPaid && isPaid)) {
        const { data: userData } = await supabase.auth.admin.getUserById(profile.id);
        const to = userData?.user?.email;
        if (!to) continue;
        const { subject, html } = buildCoupleEmail(due, (profile.first_name || '').slice(0, 80));
        const { error: sendError } = await resend.emails.send({ from: 'Mathilde de Mariable <noreply@mariable.fr>', reply_to: 'mathilde@mariable.fr', to: [to], bcc: ['mathilde@mariable.fr'], subject, html });
        if (sendError) { console.error('❌ send failed', profile.id, sendError); continue; }
        sent++;
      }
      await supabase.from('profiles').update({ couple_onboarding_sequence: updated }).eq('id', profile.id);
    }
    console.log('✅ couple-onboarding-sequence done', { sent });
    return new Response(JSON.stringify({ sent }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('❌ couple-onboarding-sequence failed', error);
    return new Response(JSON.stringify({ error: 'Échec de la séquence' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
