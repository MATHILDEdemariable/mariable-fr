import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CalendarDays, Users, Wallet, Handshake, LayoutGrid, Wrench, MessageCircle, Smartphone } from 'lucide-react';
import SEO from '@/components/SEO';
import EditorialHeader from '@/components/home/editorial/EditorialHeader';
import Footer from '@/components/Footer';
import { SelectionLockProvider } from '@/components/home/editorial/SelectionLockModal';
import EditorialCarousels from '@/components/home/editorial/EditorialCarousels';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import coupleParcAsset from '@/assets/home/couple-parc.jpg.asset.json';
import dashboardBudgetAsset from '@/assets/dashboard-budget.jpg.asset.json';
import dashboardSeatingAsset from '@/assets/dashboard-plan-de-table.jpg.asset.json';
import dashboardPlanningAsset from '@/assets/dashboard-planning.jpg.asset.json';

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
    solutionEyebrowShort: 'Une seule plateforme, des préparatifs au jour J',
    solutionHeading: "Bien plus qu'un Google Drive : l'application métier du mariage.",
    solutionIntro: "Conçue avec des wedding planners, pour les wedding planners et les couples bien organisés. Tout le mariage se gère de A à Z au même endroit : rétroplanning, budget, invités, plan de table, prestataires.",
    dashboardAlt: "Aperçu de l'espace Mariable",
    screens: ['Budget & acomptes', 'Plan de table', 'Déroulé du jour J'],
    phoneTitle: 'Jour J · en direct',
    phoneItems: [['14:30', 'Cérémonie'], ['16:00', "Vin d'honneur"], ['19:30', 'Dîner']],
    highlights: [
      ['Coédition avec les mariés', 'Le couple et son wedding planner travaillent sur le même mariage, en direct. Acomptes et rappels gérés tout seuls.'],
      ["Une appli dédiée au jour J, boostée à l'IA", "Le déroulé se synchronise sur le téléphone de chaque pro et de chaque proche, par simple lien. Pensé pour le terrain, pas seulement pour le bureau."],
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
    testimonialsEyebrow: 'Ils en parlent',
    testimonialsTitle: 'Plus de 2 000 utilisateurs',
    testimonials: [
      ['« Je collabore avec mes mariés en français comme en anglais, sur le même espace. Fini les fichiers en double, c’est génial. »', 'Wedding planner, mariages internationaux'],
      ['« Nos 140 invités ont répondu en ligne et on a fait le plan de table en une soirée. Hyper simple, vraiment cool. »', 'Un couple marié en 2026'],
      ['« Le jour J, chaque prestataire a le déroulé sur son téléphone. Je gagne un temps fou sur le terrain, zéro appel de panique. »', 'Coordinatrice jour J'],
    ],
    supportTitle: 'Un support humain et réactif',
    supportText: 'Une question ? Mathilde vous répond directement sur WhatsApp, rapidement et avec le sourire.',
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
    solutionEyebrowShort: 'One platform, from planning to the big day',
    solutionHeading: 'Much more than a Google Drive: the professional wedding app.',
    solutionIntro: 'Built with wedding planners, for wedding planners and well-organised couples. Manage the whole wedding from A to Z in one place: timeline, budget, guests, seating plan, vendors.',
    dashboardAlt: 'Preview of the Mariable workspace',
    screens: ['Budget & deposits', 'Seating plan', 'Day-of run of show'],
    phoneTitle: 'Wedding day · live',
    phoneItems: [['14:30', 'Ceremony'], ['16:00', 'Cocktail hour'], ['19:30', 'Dinner']],
    highlights: [
      ['Co-editing with the couple', 'The couple and their wedding planner work on the same wedding, live. Deposits and reminders handled on their own.'],
      ['A dedicated, AI-boosted wedding-day app', 'The run of show syncs to every vendor’s and loved one’s phone by simple link. Built for the field, not just the office.'],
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
    testimonialsEyebrow: 'What they say',
    testimonialsTitle: 'Over 2,000 users',
    testimonials: [
      ['“I work with my couples in French and in English, in the same space. No more duplicate files, it’s brilliant.”', 'Wedding planner, international weddings'],
      ['“Our 140 guests replied online and we did the seating plan in one evening. Super simple, really cool.”', 'A couple married in 2026'],
      ['“On the day, every vendor has the run of show on their phone. I save so much time on site, zero panic calls.”', 'Day-of coordinator'],
    ],
    supportTitle: 'Human, responsive support',
    supportText: 'A question? Mathilde answers you directly on WhatsApp, quickly and with a smile.',
    faqTitle: 'Frequently asked questions',
    faq: [
      ['Is it for couples or for wedding planners?', 'Mariable was built for wedding planners, but it is simple and intuitive enough to be open to couples, especially to collaborate with your wedding planner, for instance to coordinate the day itself if you did not book full planning.'],
      ['Do invited vendors need an account?', 'No. Each vendor simply receives a link to the always up-to-date run of show.'],
      ["I'm a wedding planner: how do I move my data?", 'A step-by-step guide and quick Excel imports bring in your guests, budgets, vendors and timelines in minutes.'],
      ['Can I stop whenever I want?', 'Yes, there is no commitment. Pros get one month free with no credit card, then choose freely whether to continue.'],
    ],
  },
};

type HomeCopy = typeof COPY.fr;

// Aperçu produit animé : 3 écrans en fondu + téléphone « jour J » flottant (inspiré de la vidéo démo)
const ProductShowcase: React.FC<{ copy: HomeCopy }> = ({ copy }) => {
  const screens = [dashboardBudgetAsset.url, dashboardSeatingAsset.url, dashboardPlanningAsset.url];
  const [activeScreen, setActiveScreen] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setActiveScreen((index) => (index + 1) % screens.length), 3500);
    return () => window.clearInterval(timer);
  }, [screens.length]);

  return (
    <div className="relative pb-10 pr-6 md:pr-12">
      <div className="overflow-hidden border border-editorial-noir/10 bg-background shadow-2xl">
        <div className="flex items-center gap-1.5 border-b border-editorial-noir/10 px-4 py-2.5">
          {[0, 1, 2].map((dot) => <span key={dot} className="h-2 w-2 rounded-full bg-editorial-noir/15" />)}
          <span className="ml-3 text-[11px] uppercase tracking-[0.2em] text-editorial-noir/50">{copy.screens[activeScreen]}</span>
        </div>
        <div className="relative aspect-[4/3]">
          {screens.map((src, index) => (
            <img key={src} src={src} alt={`${copy.dashboardAlt} : ${copy.screens[index]}`} loading="lazy" className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-1000 ${index === activeScreen ? 'opacity-100' : 'opacity-0'}`} />
          ))}
        </div>
      </div>
      <div className="absolute bottom-0 right-0 w-36 border-[6px] border-editorial-noir bg-background p-3 shadow-2xl md:w-44" aria-hidden="true">
        <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-editorial-olive"><Smartphone className="h-3 w-3" />{copy.phoneTitle}</p>
        <ul className="mt-2 space-y-2">
          {copy.phoneItems.map(([time, label], index) => (
            <li key={time} className="flex items-center gap-2 border-b border-editorial-noir/10 pb-1.5 text-[11px]">
              <span className={`h-2 w-2 rounded-full ${index === 0 ? 'bg-editorial-olive' : 'border border-editorial-olive'}`} />
              <span className="font-medium text-editorial-olive">{time}</span>
              <span className="truncate">{label}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {screens.map((src, index) => (
          <button key={src} type="button" onClick={() => setActiveScreen(index)} aria-label={copy.screens[index]} className={`h-1.5 transition-all ${index === activeScreen ? 'w-8 bg-editorial-olive' : 'w-4 bg-editorial-noir/20'}`} />
        ))}
      </div>
    </div>
  );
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

          {/* 2. Vue d'ensemble produit : écrans animés + appli jour J */}
          <section className="container mx-auto grid items-center gap-12 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            <ProductShowcase copy={copy} />
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-editorial-noir/60">{copy.solutionEyebrowShort}</p>
              <h2 className="mt-3 font-serif text-3xl leading-tight md:text-4xl">{copy.solutionHeading}</h2>
              <p className="mt-4 leading-relaxed text-editorial-noir/75">{copy.solutionIntro}</p>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-editorial-olive">
                {PREP_TOOLS.map(([tool, Icon]) => (
                  <span key={tool} className="inline-flex items-center gap-2 text-sm"><Icon className="h-4 w-4" strokeWidth={1.4} aria-hidden="true" />{t(`preparation.tools.${tool}.title`)}</span>
                ))}
              </div>
              <div className="mt-8 space-y-6">
                {copy.highlights.map(([title, text]) => (
                  <article key={title} className="border-t border-editorial-noir/20 pt-4">
                    <h3 className="font-serif text-xl">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-editorial-noir/70">{text}</p>
                  </article>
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

          {/* 6. Témoignages + support humain */}
          <section className="bg-background py-20 md:py-28">
            <div className="container mx-auto px-4 md:px-8">
              <p className="text-center text-xs uppercase tracking-[0.3em] text-editorial-noir/60">{copy.testimonialsEyebrow}</p>
              <h2 className="mt-3 text-center font-serif text-3xl md:text-5xl">{copy.testimonialsTitle}</h2>
              <div className="mt-12 grid gap-6 md:grid-cols-3">
                {copy.testimonials.map(([quote, author]) => (
                  <figure key={author} className="border border-editorial-noir/10 bg-editorial-beige p-6">
                    <blockquote className="font-serif text-lg leading-relaxed">{quote}</blockquote>
                    <figcaption className="mt-4 text-xs uppercase tracking-[0.15em] text-editorial-olive">{author}</figcaption>
                  </figure>
                ))}
              </div>
              <a href="https://wa.me/33760108189" target="_blank" rel="noopener noreferrer" className="mx-auto mt-10 flex max-w-2xl items-center gap-4 border border-editorial-olive/40 bg-editorial-beige p-5 hover:border-editorial-olive">
                <span className="flex h-12 w-12 flex-none items-center justify-center bg-editorial-olive text-primary-foreground"><MessageCircle className="h-5 w-5" aria-hidden="true" /></span>
                <span>
                  <span className="block font-serif text-lg">{copy.supportTitle}</span>
                  <span className="block text-sm text-editorial-noir/70">{copy.supportText}</span>
                </span>
              </a>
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
