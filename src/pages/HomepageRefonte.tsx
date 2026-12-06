import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import SEO from '@/components/SEO';
import EditorialHeader from '@/components/home/editorial/EditorialHeader';
import Footer from '@/components/Footer';
import { SelectionLockProvider } from '@/components/home/editorial/SelectionLockModal';
import EditorialCarousels from '@/components/home/editorial/EditorialCarousels';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { getHomepageLanguage } from '@/lib/homepageLanguage';
import demoVideoAsset from '@/assets/home/mariable-EN-demo-9x16.mp4.asset.json';
import phoneShareAsset from '@/assets/home/mariable-pro-phone-share.png.asset.json';
import whyPhotoAsset from '@/assets/home/why-mariable-escalier.png.asset.json';
import heroVideoAsset from '@/assets/home/mariable-hero-couple.mp4.asset.json';

// Nouvelle page d'accueil (brief "qui dit quoi") : hub de marque, une langue par version, pas de prix chiffré.
const HERO_VIDEO_URL = heroVideoAsset.url;


const COPY = {
  fr: {
    seoTitle: "Mariable — L'art d'organiser un mariage, en toute simplicité",
    seoDescription: "L'espace de gestion du projet mariage : budget, planning, invités, collaboration et cockpit du jour J, pour les wedding planners et les couples.",
    heroTitle: "L'art d'organiser un mariage, en toute simplicité.",
    heroTagline: '\n',
    heroSubtitle: 'La solution pensée pour les exigences des professionnels, ouvert aux couples bien organisés.',
    discover: 'Découvrir',
    proDoor: 'Je suis un wedding planner',
    coupleDoor: 'Je suis un couple',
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
    solutionEyebrowShort: "L'APPLICATION MÉTIER DU MARIAGE.",
    solutionHeading: 'Une seule plateforme, des préparatifs au jour J',
    solutionIntro: "Conçue avec des wedding planners, pour les wedding planners et les couples bien organisés. Tout le mariage se gère de A à Z au même endroit : rétroplanning, budget, invités, plan de table, prestataires.",
    dashboardAlt: "Aperçu de l'espace Mariable",
    screens: ['Budget & acomptes', 'Plan de table', 'Checklist & rétroplanning'],
    phoneTitle: 'Jour J · en direct',
    phoneItems: [['14:30', 'Cérémonie'], ['16:00', "Vin d'honneur"], ['19:30', 'Dîner']],
    highlights: [
      ['Coédition avec les mariés', 'Le couple et son wedding planner travaillent sur le même mariage, en direct. Acomptes et rappels gérés tout seuls.'],
      ["Une appli dédiée au jour J, boostée à l'IA", "Le déroulé se synchronise sur le téléphone de chaque pro et de chaque proche, par simple lien. Pensé pour le terrain, pas seulement pour le bureau."],
    ],
    highlightsCta: 'Voir toutes les fonctionnalités',
    dayEyebrow: 'Le jour J',
    dayTitle: 'Un déroulé, partagé en un lien.',
    dayText: 'Le planning minute par minute sur son téléphone et celui des prestataires, les documents importants et coordonnées de tous centralisés.',
    dayCta: 'Découvrir le cockpit jour J',
    whyTitle: 'Pourquoi Mariable ?',
    why: [
      ['Intuitif', 'Une prise en main immédiate, sur téléphone, tablette et ordinateur sans téléchargement.'],
      ["Efficace grâce à l'IA", 'Une information saisie une fois, à jour partout. '],
      ['Accessible', 'Des tarifs qui défient le marché.'],
    ],
    whyProCta: 'Découvrir les offres pros',
    whyCoupleCta: "Découvrir l'espace couples",
    guideEyebrow: 'RETROUVEZ LES MEILLEURS WEDDING PLANNERS SELECTIONNES PAR MARIABLE',
    guideTitle: 'Le guide de wedding planners ',
    guideText: '',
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
    faqCategories: ['Invités & plan de table', 'Collaboration & professionnels', 'Tarifs & accès'],
    faqLinks: ['Offres professionnels', 'Offres couples', 'Contacter Mathilde'],
    faq: [
      ["Comment importer ma liste d’invités dans Mariable ?", "Vous pouvez importer une liste existante depuis un fichier Excel ou CSV : choisissez le fichier, associez les colonnes si nécessaire, vérifiez l’aperçu et les doublons, puis confirmez l’import. Vous pouvez aussi partager votre RSVP digital pour collecter les réponses de vos invités dans Mariable."],
      ["Puis-je créer mon plan de table à partir de ma liste d’invités ?", "Oui. Votre liste d’invités Mariable est disponible dans le plan de table : vous n’avez pas à ressaisir les noms. Créez vos tables, puis placez vos invités par glisser-déposer. Les réponses RSVP et les régimes alimentaires vous aident à préparer la répartition et le repas."],
      ['Mariable est-il destiné aux couples ou aux wedding planners ? Comment collaborer ?', "Mariable réunit les outils d’organisation de mariage pour les wedding planners et les couples. Les couples peuvent démarrer seuls. Pour travailler ensemble sur un espace partagé, le ou la wedding planner doit disposer d’un abonnement professionnel payant : la collaboration est prise en charge par cet abonnement, sans supplément pour les mariés. Les droits de modification dépendent des modules partagés."],
      ['Je suis wedding planner : comment transférer mes données ?', "Un guide pas à pas et des modèles de fichiers vous accompagnent. Depuis chaque module, importez vos listes d’invités, budgets, prestataires ou rétroplannings depuis Excel ou CSV. Associez les colonnes, vérifiez les lignes et les doublons dans l’aperçu, puis validez. Si vos données sont dans un autre outil, exportez-les d’abord au format tableur compatible."],
      ['Les prestataires invités doivent-ils créer un compte ?', 'Non. Chaque prestataire reçoit un simple lien vers le déroulé du jour J, toujours à jour.'],
      ['Quels sont les tarifs de Mariable ?', "Plusieurs options existent : gratuit pour démarrer avec des limites d’entrées, de stockage et d’utilisation IA, puis Premium à vie pour les couples ; abonnements Coordination Jour J ou Organisation complète pour les professionnels, avec un essai de 30 jours sans carte bancaire. Les tarifs professionnels sont affichés hors taxes. Consultez la rubrique dédiée à votre profil ou contactez Mathilde pour une demande spécifique."],
    ],
  },
  en: {
    seoTitle: 'Mariable — The art of wedding planning, made simple',
    seoDescription: 'The wedding project workspace: budget, planning, guests, collaboration and a day-of cockpit, for wedding planners and couples.',
    heroTitle: 'The art of wedding planning, made simple.',
    heroTagline: 'Elevate your planning.',
    heroSubtitle: 'The collaborative workspace built for professional standards, open to well-organised couples.',
    discover: 'Discover',
    proDoor: "I'm a wedding planner",
    coupleDoor: "I'm a couple",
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
    solutionEyebrowShort: 'THE PROFESSIONAL WEDDING APP.',
    solutionHeading: 'One platform, from planning to the big day',
    solutionIntro: 'Built with wedding planners, for wedding planners and well-organised couples. Manage the whole wedding from A to Z in one place: timeline, budget, guests, seating plan, vendors.',
    dashboardAlt: 'Preview of the Mariable workspace',
    screens: ['Budget & deposits', 'Seating plan', 'Checklist & planning'],
    phoneTitle: 'Wedding day · live',
    phoneItems: [['14:30', 'Ceremony'], ['16:00', 'Cocktail hour'], ['19:30', 'Dinner']],
    highlights: [
      ['Co-editing with the couple', 'The couple and their wedding planner work on the same wedding, live. Deposits and reminders handled on their own.'],
      ['A dedicated, AI-boosted wedding-day app', 'The run of show syncs to every vendor’s and loved one’s phone by simple link. Built for the field, not just the office.'],
    ],
    highlightsCta: 'See all features',
    dayEyebrow: 'The wedding day',
    dayTitle: 'One run of show, shared in one link.',
    dayText: 'The minute-by-minute schedule on your phone and your vendors’ phones, with important documents and everyone’s contact details in one place.',
    dayCta: 'Discover the day-of cockpit',
    whyTitle: 'Why Mariable?',
    why: [
      ['Intuitive', 'Ready to use straight away, on phone, tablet and computer, with no download.'],
      ['Efficient with AI', 'Enter information once, up to date everywhere.'],
      ['Affordable', 'Pricing that beats the market.'],
    ],
    whyProCta: 'See pro plans',
    whyCoupleCta: 'See the couples space',
    guideEyebrow: 'MEET THE FINEST WEDDING PLANNERS SELECTED BY MARIABLE',
    guideTitle: 'The wedding planner guide',
    guideText: '',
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
    faqCategories: ['Guests & seating plan', 'Collaboration & professionals', 'Pricing & access'],
    faqLinks: ['Professional plans', 'Couple plans', 'Contact Mathilde'],
    faq: [
      ['How can I import my guest list into Mariable?', 'Import an existing Excel or CSV file: choose your file, match the columns if needed, review the preview and duplicates, then confirm the import. You can also share your digital RSVP to collect guest responses directly in Mariable.'],
      ['Can I create my seating plan from my guest list?', 'Yes. Your Mariable guest list is available in the seating plan, so you do not need to enter names again. Create your tables, then drag and drop guests into place. RSVP responses and dietary needs help you organise seating and meals.'],
      ['Is Mariable for couples or wedding planners? How does collaboration work?', 'Mariable brings wedding planning tools together for both wedding planners and couples. Couples can start independently. To work together in a shared space, the wedding planner needs a paid professional subscription: collaboration is covered by that subscription, at no extra cost to the couple. Editing permissions depend on the shared modules.'],
      ["I'm a wedding planner: how do I transfer my existing data?", 'A step-by-step guide and file templates help you get started. Import guest lists, budgets, vendors or planning timelines from Excel or CSV in each module. Match columns, review rows and duplicates in the preview, then confirm. If your data is in another tool, first export it to a compatible spreadsheet format.'],
      ['Do invited vendors need an account?', 'No. Each vendor simply receives a link to the always up-to-date run of show.'],
      ['What are Mariable’s pricing options?', 'Couples can start free with limits on entries, storage and AI usage, then choose lifetime Premium. Professionals can choose Wedding-day Coordination or Full Planning, with a 30-day trial and no credit card required. Professional prices exclude VAT. See the section for your profile or contact Mathilde for a specific request.'],
    ],
  },
};

const HomepageRefonte: React.FC = () => {
  const { i18n } = useTranslation();
  const copy = i18n.language?.startsWith('en') ? COPY.en : COPY.fr;

  useEffect(() => {
    let savedLanguage: string | null = null;
    try { savedLanguage = window.localStorage.getItem('mariable_homepage_lang'); } catch { /* private mode */ }
    const language = getHomepageLanguage(savedLanguage, new URLSearchParams(window.location.search).get('lang'));
    void i18n.changeLanguage(language);
    window.scrollTo(0, 0);
  }, [i18n]);

  return (
    <SelectionLockProvider>
      <SEO title={copy.seoTitle} description={copy.seoDescription} canonical="/">
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: copy.faq.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
        }).replace(/</g, '\\u003c')}</script>
      </SEO>
      <div className="min-h-screen bg-editorial-beige text-editorial-noir">
        <EditorialHeader transparent languagePreferenceKey="mariable_homepage_lang" />
        <main>
          {/* 1. Entrée */}
          <section className="relative flex min-h-[92svh] items-end justify-center overflow-hidden pb-14">
            <video src={HERO_VIDEO_URL} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover object-[center_25%]" aria-hidden="true" />
            <div className="absolute inset-0 bg-editorial-noir/45" aria-hidden="true" />
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-editorial-noir/90 via-editorial-noir/45 to-transparent" aria-hidden="true" />
            <div className="relative z-10 mx-auto max-w-3xl px-6 text-center text-primary-foreground">
              <h1 className="font-serif text-4xl leading-tight md:text-6xl">{copy.heroTitle}</h1>
              <p className="mt-5 font-serif text-xl italic md:text-2xl">{copy.heroTagline}</p>
              <Button type="button" className="mt-9 min-h-12 bg-editorial-olive px-8 text-sm uppercase tracking-widest text-primary-foreground hover:bg-editorial-olive/90" onClick={() => document.getElementById('discover')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
                {copy.discover}<ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </section>

          {/* Feature : démonstration fournie, format vertical complet */}
          <section id="discover" className="scroll-mt-20 bg-background py-16 md:py-24">
            <div className="container mx-auto grid items-center gap-12 px-4 md:px-8 lg:grid-cols-[1fr_0.9fr]">
              <div className="max-w-xl">
                <p className="text-xs uppercase tracking-widest text-editorial-olive">{copy.solutionEyebrowShort}</p>
                <h2 className="mt-4 font-serif text-3xl leading-tight md:text-4xl">{copy.solutionTitle}</h2>
                <p className="mt-5 leading-relaxed text-editorial-noir/75">{copy.solutionText}</p>
                <div className="mt-10 grid grid-cols-[100px_1fr] items-center gap-5 sm:grid-cols-[140px_1fr]">
                  <img src={phoneShareAsset.url} alt={copy.phoneTitle} loading="lazy" className="h-auto w-full object-contain" />
                  <div><h3 className="font-serif text-xl">{copy.dayTitle}</h3><p className="mt-3 text-sm leading-relaxed text-editorial-noir/75">{copy.dayText}</p></div>
                </div>
                <Button asChild variant="link" className="mt-6 h-auto min-h-11 whitespace-normal px-0 text-editorial-olive">
                  <Link to="/register-gratuit">{copy.dayCta}<ArrowRight aria-hidden="true" /></Link>
                </Button>
              </div>
              <video src={demoVideoAsset.url} aria-label={i18n.language?.startsWith('en') ? 'Mariable feature demonstration' : 'Démonstration des fonctionnalités Mariable'} autoPlay={!window.matchMedia('(prefers-reduced-motion: reduce)').matches} muted loop controls playsInline preload="metadata" className="mx-auto aspect-[9/16] w-full max-w-[360px] border border-editorial-noir/15 bg-editorial-beige object-contain" />
            </div>
          </section>

          <section aria-label={copy.discover} className="scroll-mt-20 bg-background">
            <div className="container mx-auto grid px-4 py-10 md:grid-cols-2 md:px-8 md:py-14">
              {[[copy.proDoor, '/pro-solutions'], [copy.coupleDoor, '/organiser-mon-mariage']].map(([label, destination], index) => (
                <Button key={destination} asChild variant="ghost" className="group h-auto min-h-24 justify-between gap-6 whitespace-normal border-b border-editorial-noir/15 px-4 py-6 text-left hover:bg-editorial-beige md:border-b-0 md:px-8 md:first:border-r">
                  <Link to={destination}><span className="text-xs text-editorial-olive">0{index + 1}</span><h2 className="flex-1 font-serif text-2xl md:text-3xl">{label}</h2><ArrowRight aria-hidden="true" /></Link>
                </Button>
              ))}
            </div>
          </section>

          {/* 4. Pourquoi Mariable */}
          <section className="bg-editorial-beige py-20 md:py-28">
            <div className="container mx-auto grid items-center gap-10 px-4 md:grid-cols-2 md:gap-16 md:px-8">
              <img src={whyPhotoAsset.url} alt={i18n.language?.startsWith('en') ? 'Newlywed couple descending a stone staircase facing the sea' : 'Jeunes mariés descendant un escalier de pierre face à la mer'} loading="lazy" className="aspect-square w-full object-cover object-bottom" />
              <div>
                <h2 className="font-serif text-3xl md:text-5xl">{copy.whyTitle}</h2>
                <div className="mt-10 space-y-6">
                  {copy.why.map(([title, text]) => (
                    <article key={title} className="border-t border-editorial-olive pt-5">
                      <h3 className="font-serif text-2xl">{title}</h3>
                      <p className="mt-2 text-editorial-noir/75">{text}</p>
                    </article>
                  ))}
                </div>
                <div className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row">
                  <Link to="/pro-solutions" className="inline-flex min-h-12 items-center justify-center bg-editorial-olive px-7 text-sm uppercase tracking-[0.15em] text-primary-foreground hover:opacity-90">{copy.whyProCta}</Link>
                  <Link to="/organiser-mon-mariage" className="inline-flex min-h-12 items-center justify-center border border-editorial-noir px-7 text-sm uppercase tracking-[0.15em] hover:bg-editorial-noir/5">{copy.whyCoupleCta}</Link>
                </div>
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

          {/* 6. Témoignages : mise en page magazine, sans cartes */}
          <section className="bg-editorial-noir py-20 text-editorial-beige md:py-28">
            <div className="container mx-auto px-4 md:px-8">
              <header className="border-b border-editorial-beige/25 pb-8 md:flex md:items-end md:justify-between md:gap-8">
                <div>
                  <p className="text-xs uppercase text-editorial-beige/70">{copy.testimonialsEyebrow}</p>
                  <h2 className="mt-4 font-serif text-3xl md:text-5xl">{copy.testimonialsTitle}</h2>
                </div>
              </header>
              <div className="grid gap-12 py-12 md:grid-cols-2 md:gap-16 md:py-16">
                {copy.testimonials.map(([quote, author], index) => (
                  <figure key={author} className={index === 0 ? 'md:col-span-2 md:max-w-4xl' : 'border-t border-editorial-beige/25 pt-8'}>
                    <blockquote className={`font-serif italic leading-relaxed ${index === 0 ? 'text-2xl md:text-4xl' : 'text-xl md:text-2xl'}`}>{quote}</blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 text-xs uppercase leading-relaxed text-editorial-beige/70">
                      <span aria-hidden="true" className="h-px w-8 flex-none bg-editorial-beige/50" />{author}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          {/* 7. FAQ */}
          <section className="py-20 md:py-28">
            <div className="container mx-auto max-w-3xl px-4 md:px-8">
              <h2 className="text-center font-serif text-3xl md:text-5xl">{copy.faqTitle}</h2>
              {copy.faqCategories.map((category, categoryIndex) => (
                <section key={category} className="mt-10" aria-labelledby={`faq-category-${categoryIndex}`}>
                  <h3 id={`faq-category-${categoryIndex}`} className="font-serif text-xl text-editorial-olive">{category}</h3>
                  <Accordion type="single" collapsible className="mt-3">
                {copy.faq.slice(categoryIndex === 0 ? 0 : categoryIndex === 1 ? 2 : 5, categoryIndex === 0 ? 2 : categoryIndex === 1 ? 5 : 6).map(([question, answer]) => (
                  <AccordionItem key={question} value={question}>
                    <AccordionTrigger className="text-left font-serif text-lg">{question}</AccordionTrigger>
                    <AccordionContent className="text-base text-editorial-noir/75">
                      <p>{answer}</p>
                      {categoryIndex === 2 && <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                        {['/pro-solutions#tarifs', '/organiser-mon-mariage', '/contact'].map((destination, index) => <Button asChild variant="link" key={destination} className="h-auto min-h-11 whitespace-normal px-0 text-editorial-olive"><Link to={destination}>{copy.faqLinks[index]}<ArrowRight aria-hidden="true" /></Link></Button>)}
                      </div>}
                    </AccordionContent>
                  </AccordionItem>
                ))}
                  </Accordion>
                </section>
              ))}
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </SelectionLockProvider>
  );
};

export default HomepageRefonte;
