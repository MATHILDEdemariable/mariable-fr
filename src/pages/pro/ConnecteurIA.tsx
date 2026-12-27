import React, { useState } from 'react';
import { Link } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { AlertTriangle, Check, Copy, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { buildProSupportWhatsAppUrl } from '@/lib/proSupportContact';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useUserProfile } from '@/hooks/useUserProfile';

const MCP_SERVER_URL = `https://${import.meta.env["VITE_SUPABASE_PROJECT_ID"]}.supabase.co/functions/v1/mcp`;

const CONTENT = {
  fr: {
    title: 'Connecteur IA',
    beta: 'Bêta',
    intro:
      'Reliez votre assistant (ChatGPT, Claude…) à Mariable et pilotez votre espace pro et vos mariages en langage naturel : il lit et complète vos données à votre place, avec vos droits.',
    urlLabel: 'Adresse du connecteur Mariable',
    copy: 'Copier',
    copied: 'Copié',
    copyError: 'Copie impossible, sélectionnez le texte manuellement.',
    stepsTitle: 'Comment le connecter',
    steps: [
      'Dans ChatGPT ou Claude, ouvrez les réglages puis la rubrique « Connecteurs » (ou « Apps »).',
      'Ajoutez un connecteur personnalisé et collez l’adresse ci-dessus.',
      'Connectez-vous avec votre compte Mariable et autorisez l’accès.',
      'Dans une conversation, demandez par exemple : « Liste mes mariages Mariable ».',
    ],
    stepsNote: 'Selon votre offre ChatGPT ou Claude, l’ajout d’un connecteur personnalisé peut demander d’activer le mode développeur.',
    canDoTitle: 'Ce que votre assistant peut faire',
    canDo: [
      'Carnet d’adresses : rechercher, ajouter et modifier vos partenaires, avec leur Instagram.',
      'Mariages : créer un mariage client, modifier ses informations, obtenir une synthèse.',
      'Invités et plan de table : ajouter des invités, suivre les RSVP, créer des tables et placer les invités.',
      'Budget : ajouter une dépense depuis un devis, enregistrer un acompte.',
      'Prestataires et checklist : suivre les statuts, ajouter et cocher des tâches.',
      'Jour J : compléter le déroulé et l’équipe, récupérer tous les comptes Instagram en une fois.',
    ],
    promptsTitle: 'Exemples à copier',
    prompts: [
      'Voici la signature d’e-mail de ma fleuriste : [coller]. Ajoute-la à mon carnet d’adresses Mariable avec son Instagram.',
      'Ajoute ce contact du carnet à l’équipe Jour J du mariage de Léa & Hugo.',
      'Donne-moi tous les comptes Instagram du mariage de Léa & Hugo, prêts à coller.',
      'Enregistre ce devis traiteur de 8 500 € dans le budget, avec un acompte de 2 550 € déjà payé.',
      'Ajoute ces invités à la liste, avec leur régime alimentaire : [coller].',
      'Avance la pièce montée à 23:30 dans le déroulé du jour J.',
    ],
    securityTitle: 'Vos données restent protégées',
    security:
      'L’assistant agit uniquement avec votre compte : il ne voit que vos mariages et ceux partagés avec vous. Il ne supprime rien sans demande explicite, et vous pouvez retirer le connecteur à tout moment depuis votre assistant.',
    warningTitle: 'Bêta : ne vous lancez pas sans le guide',
    warning:
      'Bientôt, ChatGPT, Claude ou Gemini, votre IA préférée, pourra utiliser Mariable à votre place. La mise en place reste technique pour l’instant : si vous n’êtes pas à l’aise avec ces réglages, n’essayez pas seul(e). Demandez le guide pas à pas à Mathilde, elle vous accompagne.',
    warningCta: 'Demander le guide à Mathilde',
    warningMessage: 'Bonjour Mathilde, je souhaite recevoir le guide pour installer le Connecteur IA Mariable.',
    lockedTitle: 'Réservé aux formules Pro',
    locked: 'Le connecteur IA est proposé en bêta aux abonnés et aux essais Pro.',
    lockedCta: 'Voir Mon abonnement',
  },
  en: {
    title: 'AI connector',
    beta: 'Beta',
    intro:
      'Link your assistant (ChatGPT, Claude…) to Mariable and run your pro space and weddings in plain language: it reads and fills in your data for you, with your own rights.',
    urlLabel: 'Mariable connector address',
    copy: 'Copy',
    copied: 'Copied',
    copyError: 'Could not copy, please select the text manually.',
    stepsTitle: 'How to connect it',
    steps: [
      'In ChatGPT or Claude, open the settings, then the “Connectors” (or “Apps”) section.',
      'Add a custom connector and paste the address above.',
      'Sign in with your Mariable account and allow access.',
      'In a conversation, ask for example: “List my Mariable weddings”.',
    ],
    stepsNote: 'Depending on your ChatGPT or Claude plan, adding a custom connector may require turning on developer mode.',
    canDoTitle: 'What your assistant can do',
    canDo: [
      'Address book: search, add and edit your partners, with their Instagram.',
      'Weddings: create a client wedding, edit its details, get a summary.',
      'Guests and seating plan: add guests, follow RSVPs, create tables and seat guests.',
      'Budget: add an expense from a quote, record a deposit.',
      'Vendors and checklist: follow statuses, add and tick off tasks.',
      'Wedding day: complete the run of show and the team, get every Instagram account at once.',
    ],
    promptsTitle: 'Examples to copy',
    prompts: [
      'Here is my florist’s email signature: [paste]. Add her to my Mariable address book with her Instagram.',
      'Add this address book contact to the wedding-day team of Léa & Hugo’s wedding.',
      'Give me every Instagram account for Léa & Hugo’s wedding, ready to paste.',
      'Record this €8,500 catering quote in the budget, with a €2,550 deposit already paid.',
      'Add these guests to the list, with their dietary requirements: [paste].',
      'Move the wedding cake to 23:30 in the wedding-day run of show.',
    ],
    securityTitle: 'Your data stays protected',
    security:
      'The assistant only acts with your account: it sees your weddings and those shared with you, nothing else. It deletes nothing without an explicit request, and you can remove the connector at any time from your assistant.',
    warningTitle: 'Beta: do not start without the guide',
    warning:
      'Soon ChatGPT, Claude or Gemini, your favourite AI, will be able to use Mariable for you. Setting it up is still technical for now: if you are not comfortable with these settings, do not try on your own. Ask Mathilde for the step-by-step guide, she will help you.',
    warningCta: 'Ask Mathilde for the guide',
    warningMessage: 'Hello Mathilde, I would like the guide to set up the Mariable AI connector.',
    lockedTitle: 'Reserved for Pro plans',
    locked: 'The AI connector is available in beta to Pro subscribers and trials.',
    lockedCta: 'See My subscription',
  },
};

const ConnecteurIA: React.FC = () => {
  const { i18n } = useTranslation('pro');
  const text = CONTENT[i18n.language?.startsWith('en') ? 'en' : 'fr'];
  const { toast } = useToast();
  const { isProPremium, loading } = useUserProfile();
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedValue(value);
      window.setTimeout(() => setCopiedValue(null), 2000);
    } catch (error) {
      console.error('❌ ConnecteurIA: copie impossible', error);
      toast({ title: text.copyError, variant: 'destructive' });
    }
  };

  const copyButton = (value: string, label: string) => (
    <Button
      type="button"
      variant="outline"
      className="rounded-none min-h-[44px] shrink-0"
      onClick={() => handleCopy(value)}
      aria-label={`${text.copy} : ${label}`}
    >
      {copiedValue === value ? <Check className="h-4 w-4 mr-2" aria-hidden="true" /> : <Copy className="h-4 w-4 mr-2" aria-hidden="true" />}
      <span aria-live="polite">{copiedValue === value ? text.copied : text.copy}</span>
    </Button>
  );

  return (
    <DashboardLayout variant="pro">
      <Helmet>
        <title>{text.title} | Mariable Pro</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <section className="space-y-8 max-w-3xl">
        <div>
          <h1 className="font-serif text-3xl font-bold flex flex-wrap items-center gap-3">
            <Sparkles className="h-6 w-6 text-wedding-olive" aria-hidden="true" />
            {text.title}
            <span className="text-xs font-sans font-semibold uppercase tracking-wider border border-wedding-olive text-wedding-olive px-2 py-0.5">{text.beta}</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-2">{text.intro}</p>
        </div>

        {loading ? null : !isProPremium ? (
          <div className="border border-border bg-muted/40 p-5 space-y-3">
            <h2 className="font-serif text-xl">{text.lockedTitle}</h2>
            <p className="text-sm text-muted-foreground">{text.locked}</p>
            <Button asChild className="rounded-none min-h-[44px] bg-wedding-olive hover:bg-wedding-olive/90">
              <Link to="/pro/abonnement">{text.lockedCta}</Link>
            </Button>
          </div>
        ) : (
          <>
            <div role="alert" className="border-2 border-red-600 bg-red-50 p-5 flex gap-3">
              <AlertTriangle className="h-6 w-6 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-3">
                <h2 className="font-serif text-xl font-bold text-red-800">{text.warningTitle}</h2>
                <p className="text-sm text-red-900">{text.warning}</p>
                <Button asChild className="rounded-none min-h-[44px] bg-red-700 text-white hover:bg-red-800">
                  <a href={buildProSupportWhatsAppUrl(text.warningMessage)} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4 mr-2" aria-hidden="true" />
                    {text.warningCta}
                  </a>
                </Button>
              </div>
            </div>

            <div className="border border-border p-5 space-y-3">
              <h2 className="font-serif text-xl">{text.urlLabel}</h2>
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                <code className="flex-1 text-sm bg-muted px-3 py-3 break-all select-all">{MCP_SERVER_URL}</code>
                {copyButton(MCP_SERVER_URL, text.urlLabel)}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-serif text-xl">{text.stepsTitle}</h2>
              <ol className="space-y-2 text-sm list-decimal pl-5">
                {text.steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <p className="text-xs text-muted-foreground">{text.stepsNote}</p>
            </div>

            <div className="space-y-3">
              <h2 className="font-serif text-xl">{text.canDoTitle}</h2>
              <ul className="space-y-2 text-sm list-disc pl-5">
                {text.canDo.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-serif text-xl">{text.promptsTitle}</h2>
              <ul className="space-y-2">
                {text.prompts.map((prompt) => (
                  <li key={prompt} className="flex flex-col sm:flex-row gap-3 sm:items-center border border-border p-3">
                    <p className="flex-1 text-sm">« {prompt} »</p>
                    {copyButton(prompt, prompt)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-wedding-olive/40 bg-wedding-olive/5 p-5 flex gap-3">
              <ShieldCheck className="h-5 w-5 text-wedding-olive shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="font-serif text-lg">{text.securityTitle}</h2>
                <p className="text-sm text-muted-foreground">{text.security}</p>
              </div>
            </div>
          </>
        )}
      </section>
    </DashboardLayout>
  );
};

export default ConnecteurIA;
