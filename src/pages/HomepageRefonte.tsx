import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CalendarDays, Users, Wallet, Handshake, LayoutGrid, Wrench } from 'lucide-react';
import SEO from '@/components/SEO';
import EditorialHeader from '@/components/home/editorial/EditorialHeader';
import Footer from '@/components/Footer';
import { SelectionLockProvider } from '@/components/home/editorial/SelectionLockModal';
import EditorialCarousels from '@/components/home/editorial/EditorialCarousels';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import coupleParcAsset from '@/assets/home/couple-parc.jpg.asset.json';
import dashboardMockupAsset from '@/assets/dashboard-mockup.jpg.asset.json';

// Nouvelle page d'accueil (brief "qui dit quoi") : hub de marque, une langue par version, pas de prix chiffré.
const HERO_VIDEO_URL = 'https://bgidfcqktsttzlwlumtz.supabase.co/storage/v1/object/public/background-videos/freepik__wideangle-shot-a-joyful-couple-dances-at-their-wed__74093%20(1).mp4';

const PREP_TOOLS = [['planning', CalendarDays], ['budget', Wallet], ['guests', Users], ['seating', LayoutGrid], ['vendors', Handshake], ['practical', Wrench]] as const;

const COPY = {
  fr: {
    seoTitle: "Mariable — L'art d'organiser un mariage, en toute simplicité",
    seoDescription: "L'espace de gestion du projet mariage : budget, planning, invités, collaboration et cockpit du jour J, pour les wedding planners et les couples.",
    heroTitle: "L'art d'organiser un mariage, en toute simplicité.",
    heroTagline: '\n',
    heroSubtitle: 'La solution pensée pour les exigences des professionnels, ouvert aux couples bien organisés.',
    proDoor: 'Je suis professionnel',
    coupleDoor: "J'organise mon mariage",
    venueLink: 'Vous coordonnez des mariages dans un lieu ou une agence ?',
    solutionEyebrow: "Bien plus qu'une plateforme",
    solutionTitle: 'Un beau mariage commence par une belle organisation.',
    solutionText: "Mariable est l'espace de gestion du projet mariage, avec les outils essentiels réunis au même endroit, de la première idée à la coordination finale.",
    solutionAlt: 'Couple de mariés marchant main dans la main dans un parc',
    features: [
      ['Budgéter', 'Budget, échéancier des acomptes, rappels automatiques et calculateur de boissons.'],
      ['Planifier', "Rétroplanning et checklist assistés par l'IA, suivi des prestataires."],
      ['Gérer les invités', 'Liste d\'invités, réponses en ligne, régimes alimentaires et plan de table.'],
      ['Collaborer', 'Un même mariage partagé en direct entre le couple et son équipe de pros.'],
    ],
    solutionHeading: 'La solution pensée pour les exigences des professionnels, ouverte aux couples bien organisés.',
    dashboardAlt: "Aperçu du tableau de bord Mariable",
    highlights: [
      ['Coédition avec les mariés', 'Le couple et son wedding planner travaillent sur le même mariage, en direct.'],
      ['Acomptes gérés automatiquement', 'Échéancier du budget et rappels d’acomptes envoyés tout seuls.'],
      ['Collaboration facile le jour J', 'Chaque pro reçoit son déroulé par lien, sans compte à créer.'],
    ],
    highlightsCta: 'Voir toutes les fonctionnalités',
    dayEyebrow: 'Le jour J',
    dayTitle: 'Un déroulé, partagé en un lien.',
    dayText: 'Le planning minute par minute sur le téléphone de chaque prestataire et de vos proches, toujours à jour.',
    dayCta: 'Découvrir le cockpit jour J',
    whyTitle: 'Pourquoi Mariable ?',
    why: [
      ['Intuitif', 'Une prise en main immédiate, sur téléphone, tablette et ordinateur. Rien à installer pour vos prestataires.'],
      ["Efficace grâce à l'IA", "Une information saisie une fois, à jour partout. L'IA prépare le brouillon, vous gardez la main."],
      ['Accessible', 'Des tarifs qui défient le marché : gratuit pour les couples, une formule pro amortie dès le premier mariage.'],
    ],
    whyProCta: 'Découvrir les offres pros',
    whyCoupleCta: "Découvrir l'espace couples",
    guideEyebrow: 'Le Guide Mariable',
    guideTitle: 'Retrouvez les meilleurs wedding planners de Mariable.',
    guideText: "Mariable, ce n'est pas que des outils : c'est aussi une sélection d'agences pour orchestrer votre mariage, en entier, en partie ou seulement le jour J.",
    guideCta: 'Voir tout le Guide',
    guideJoin: 'Référencer mon agence',
    testimonialsTitle: 'Ils organisent avec Mariable',
    testimonials: [
      ['« Le prix d’un forfait de téléphone pour un outil qui a changé ma saison. Mes prestataires reçoivent juste un lien. »', 'Sol, wedding planner à Tours'],
      ['« On a fait notre budget et notre plan de table ensemble, puis le déroulé partagé avec nos témoins. Le jour J, personne ne nous a appelés. »', 'Un couple marié en 2026'],
      ['« Le plan de table et les régimes alimentaires envoyés au traiteur en un seul PDF. »', 'Amélie, wedding planner à Tours'],
    ],
    proof: 'Plus de 2 000 utilisateurs · Mathilde vous répond',
    faqTitle: 'Questions fréquentes',
    faq: [
      ['C’est pour les couples ou pour les wedding planners ?', "Mariable a été conçu pour les wedding planners, mais il est assez simple et intuitif pour être ouvert aux couples, en particulier pour collaborer avec votre wedding planner, par exemple pour coordonner le jour J si vous n'avez pas pris une formule complète."],
      ['Les prestataires invités doivent-ils créer un compte ?', 'Non. Chaque prestataire reçoit un simple lien vers le déroulé du jour J, toujours à jour.'],
      ['Je suis wedding planner : comment transférer mes données ?', "Un guide pas à pas et des imports rapides depuis Excel vous permettent de reprendre vos invités, budgets, prestataires et rétroplannings en quelques minutes."],
      ['Puis-je arrêter quand je veux ?', "Oui, c'est sans engagement. Les pros profitent d'un mois offert sans carte bancaire, puis choisissent librement de continuer."],
    ],
  },
  en: {
    seoTitle: 'Mariable — The art of wedding planning, made simple',
    seoDescription: 'The wedding project workspace: budget, planning, guests, collaboration and a day-of cockpit, for wedding planners and couples.',
    heroTitle: 'The art of wedding planning, made simple.',
    heroTagline: 'Elevate your planning.',
    heroSubtitle: 'The collaborative workspace built for professional standards, open to well-organised couples.',
    proDoor: "I'm a wedding professional",
    coupleDoor: "I'm planning my wedding",
    venueLink: 'Do you coordinate weddings at a venue or agency?',
    solutionEyebrow: 'Much more than a platform',
    solutionTitle: 'Beautiful weddings start with great planning.',
    solutionText: 'Mariable is the wedding project workspace, with every essential tool in one place, from the first idea to the final coordination.',
    solutionAlt: 'Bride and groom walking hand in hand in a park',
    features: [
      ['Budget', 'Budget, deposit schedule, automatic reminders and drinks calculator.'],
      ['Plan', 'AI-assisted retro-planning and checklist, vendor tracking.'],
      ['Manage guests', 'Guest list, online RSVP, dietary needs and seating plan.'],
      ['Collaborate', 'One wedding shared live between the couple and their team of pros.'],
    ],
    solutionHeading: 'Built for professional standards, open to well-organised couples.',
    dashboardAlt: 'Preview of the Mariable dashboard',
    highlights: [
      ['Co-editing with the couple', 'The couple and their wedding planner work on the same wedding, live.'],
      ['Deposits handled automatically', 'Budget installment schedule and deposit reminders sent on their own.'],
      ['Easy teamwork on the day', 'Every vendor gets the run of show by link, no account needed.'],
    ],
    highlightsCta: 'See all features',
    dayEyebrow: 'The wedding day',
    dayTitle: 'One run of show, shared in one link.',
    dayText: 'The minute-by-minute schedule on every vendor’s and loved one’s phone, always up to date.',
    dayCta: 'Discover the day-of cockpit',
    whyTitle: 'Why Mariable?',
    why: [
      ['Intuitive', 'Ready to use straight away, on phone, tablet and computer. Nothing for your vendors to install.'],
      ['Efficient with AI', 'Enter information once, up to date everywhere. AI drafts, you stay in control.'],
      ['Affordable', 'Pricing that beats the market: free for couples, a pro plan that pays for itself from the first wedding.'],
    ],
    whyProCta: 'See pro plans',
    whyCoupleCta: 'See the couples space',
    guideEyebrow: 'The Mariable Guide',
    guideTitle: "Meet Mariable's finest wedding planners.",
    guideText: 'Mariable is not just tools: it is also a selection of agencies to orchestrate your wedding, in full, in part or just on the day.',
    guideCta: 'See the full Guide',
    guideJoin: 'List my agency',
    testimonialsTitle: 'They plan with Mariable',
    testimonials: [
      ['“The price of a phone plan for a tool that changed my season. My vendors just get a link.”', 'Sol, wedding planner in Tours'],
      ['“We built our budget and seating plan together, then shared the run of show with our witnesses. On the day, nobody called us.”', 'A couple married in 2026'],
      ['“The seating plan and dietary needs sent to the caterer in a single PDF.”', 'Amélie, wedding planner in Tours'],
    ],
    proof: 'Over 2,000 users · Mathilde answers you',
    faqTitle: 'Frequently asked questions',
    faq: [
      ['Is it for couples or for wedding planners?', 'Mariable was built for wedding planners, but it is simple and intuitive enough to be open to couples, especially to collaborate with your wedding planner, for instance to coordinate the day itself if you did not book full planning.'],
      ['Do invited vendors need an account?', 'No. Each vendor simply receives a link to the always up-to-date run of show.'],
      ["I'm a wedding planner: how do I move my data?", 'A step-by-step guide and quick Excel imports bring in your guests, budgets, vendors and timelines in minutes.'],
      ['Can I stop whenever I want?', 'Yes, there is no commitment. Pros get one month free with no credit card, then choose freely whether to continue.'],
    ],
  },
};

const HomepageRefonte: React.FC = () => {
  const { i18n } = useTranslation();
  const { t } = useTranslation('refonteJuillet');
  const copy = i18n.language?.startsWith('en') ? COPY.en : COPY.fr;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <SelectionLockProvider>
      <SEO title={copy.seoTitle} description={copy.seoDescription} canonical="/homepage" />
      <div className="min-h-screen bg-editorial-beige text-editorial-noir">
        <EditorialHeader transparent />
        <main>
          {/* 1. Entrée */}
          <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
            <video src={HERO_VIDEO_URL} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
            <div className="absolute inset-0 bg-editorial-noir/45" aria-hidden="true" />
            <div className="relative z-10 mx-auto max-w-3xl px-6 text-center text-primary-foreground">
              <h1 className="font-serif text-4xl leading-tight md:text-6xl">{copy.heroTitle}</h1>
              <p className="mt-5 font-serif text-xl italic md:text-2xl">{copy.heroTagline}</p>
              <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <Link to="/pro-solutions" className="inline-flex min-h-12 items-center justify-center bg-editorial-olive px-7 text-sm uppercase tracking-[0.15em] text-primary-foreground hover:opacity-90">{copy.proDoor}</Link>
                <Link to="/organiser-mon-mariage" className="inline-flex min-h-12 items-center justify-center border border-primary-foreground px-7 text-sm uppercase tracking-[0.15em] hover:bg-primary-foreground/10">{copy.coupleDoor}</Link>
              </div>
              <Link to="/pro-solutions" className="mt-6 inline-block text-sm underline underline-offset-4 opacity-90 hover:opacity-100">{copy.venueLink}</Link>
            </div>
          </section>

          {/* 2. La solution : aperçu du dashboard + points forts */}
          <section className="container mx-auto grid items-center gap-10 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            <div className="border border-editorial-noir/15 bg-background p-2 shadow-xl">
              <img src={dashboardMockupAsset.url} alt={copy.dashboardAlt} loading="lazy" className="w-full object-cover" />
            </div>
            <div>
              <h2 className="font-serif text-3xl leading-tight md:text-4xl">{copy.solutionHeading}</h2>
              <div className="mt-8 space-y-6">
                {copy.highlights.map(([title, text]) => (
                  <article key={title} className="border-t border-editorial-noir/20 pt-4">
                    <h3 className="font-serif text-xl">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-editorial-noir/70">{text}</p>
                  </article>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-editorial-olive">
                {PREP_TOOLS.map(([tool, Icon]) => (
                  <span key={tool} className="inline-flex items-center gap-2 text-sm"><Icon className="h-4 w-4" strokeWidth={1.4} aria-hidden="true" />{t(`preparation.tools.${tool}.title`)}</span>
                ))}
              </div>
              <Link to="/pro-solutions#fonctionnalites" className="mt-8 inline-flex min-h-11 items-center gap-2 border-b border-editorial-noir py-2 text-sm uppercase tracking-[0.15em] hover:text-editorial-olive">
                {copy.highlightsCta}<ArrowRight className="h-4 w-4" strokeWidth={1.25} aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* 3. Jour J, version courte (détails sur /pro-solutions) */}
          <section className="relative overflow-hidden">
            <img src={coupleParcAsset.url} alt={copy.solutionAlt} loading="lazy" className="h-[70svh] min-h-[420px] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-editorial-noir/80 via-editorial-noir/20 to-transparent" aria-hidden="true" />
            <div className="absolute inset-x-0 bottom-0 mx-auto max-w-3xl p-6 text-primary-foreground md:p-12">
              <p className="text-xs uppercase tracking-[0.3em] opacity-80">{copy.dayEyebrow}</p>
              <p className="mt-3 font-serif text-3xl leading-tight md:text-5xl">{copy.solutionTitle}</p>
              <h2 className="mt-4 font-serif text-xl italic md:text-2xl">{copy.dayTitle}</h2>
              <p className="mt-2 max-w-xl opacity-90">{copy.dayText}</p>
              <Link to="/pro-solutions#demo" className="mt-6 inline-flex min-h-11 items-center gap-2 border-b border-primary-foreground py-2 text-sm uppercase tracking-[0.15em]">
                {copy.dayCta}<ArrowRight className="h-4 w-4" strokeWidth={1.25} aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* 4. Pourquoi Mariable */}
          <section className="bg-background py-20 md:py-28">
            <div className="container mx-auto px-4 md:px-8">
              <h2 className="text-center font-serif text-3xl md:text-5xl">{copy.whyTitle}</h2>
              <div className="mt-12 grid gap-8 md:grid-cols-3">
                {copy.why.map(([title, text]) => (
                  <article key={title} className="border-t border-editorial-olive pt-6">
                    <h3 className="font-serif text-2xl">{title}</h3>
                    <p className="mt-3 text-editorial-noir/75">{text}</p>
                  </article>
                ))}
              </div>
              <div className="mt-12 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
                <Link to="/pro-solutions" className="inline-flex min-h-12 items-center justify-center bg-editorial-olive px-7 text-sm uppercase tracking-[0.15em] text-primary-foreground hover:opacity-90">{copy.whyProCta}</Link>
                <Link to="/organiser-mon-mariage" className="inline-flex min-h-12 items-center justify-center border border-editorial-noir px-7 text-sm uppercase tracking-[0.15em] hover:bg-editorial-noir/5">{copy.whyCoupleCta}</Link>
              </div>
            </div>
          </section>

          {/* 5. Sélection Mariable : même design que la page d'accueil, pré-filtrée wedding planners */}
          <EditorialCarousels plannersOnly eyebrow={copy.guideEyebrow} title={copy.guideTitle} intro={copy.guideText} label="Wedding planners" />
          <div className="flex flex-col items-center justify-center gap-4 bg-wedding-olive pb-12 text-primary-foreground sm:flex-row sm:gap-8">
            <Link to="/professionnelsmariable" className="inline-flex min-h-11 items-center gap-2 border-b border-primary-foreground py-2 text-sm uppercase tracking-[0.15em]">
              {copy.guideCta}<ArrowRight className="h-4 w-4" strokeWidth={1.25} aria-hidden="true" />
            </Link>
            <Link to="/register-gratuit?type=pro" className="text-sm underline underline-offset-4">{copy.guideJoin}</Link>
          </div>

          {/* 6. Témoignages mixtes */}
          <section className="bg-editorial-noir py-20 text-primary-foreground md:py-28">
            <div className="container mx-auto px-4 md:px-8">
              <h2 className="text-center font-serif text-3xl md:text-5xl">{copy.testimonialsTitle}</h2>
              <div className="mt-12 grid gap-8 md:grid-cols-3">
                {copy.testimonials.map(([quote, author]) => (
                  <figure key={author} className="border-t border-primary-foreground/30 pt-6">
                    <blockquote className="font-serif text-lg leading-relaxed">{quote}</blockquote>
                    <figcaption className="mt-4 text-xs uppercase tracking-[0.15em] opacity-70">{author}</figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-12 text-center text-sm uppercase tracking-[0.15em] opacity-80">{copy.proof}</p>
            </div>
          </section>

          {/* 7. FAQ */}
          <section className="py-20 md:py-28">
            <div className="container mx-auto max-w-3xl px-4 md:px-8">
              <h2 className="text-center font-serif text-3xl md:text-5xl">{copy.faqTitle}</h2>
              <Accordion type="single" collapsible className="mt-10">
                {copy.faq.map(([question, answer]) => (
                  <AccordionItem key={question} value={question}>
                    <AccordionTrigger className="text-left font-serif text-lg">{question}</AccordionTrigger>
                    <AccordionContent className="text-base text-editorial-noir/75">{answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </SelectionLockProvider>
  );
};

export default HomepageRefonte;
