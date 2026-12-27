import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { ArrowDown, ArrowRight } from "lucide-react";
import proVideoFr from "@/assets/mariable-pro-9x16-FR-mathilde.mp4.asset.json";
import proVideoEn from "@/assets/mariable-pro-9x16-EN-mathilde.mp4.asset.json";
import EditorialHeader from "@/components/home/editorial/EditorialHeader";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import ProPricingPlans from "@/components/pro/ProPricingPlans";
import ProResourcesModal from "@/components/pro/ProResourcesModal";
import dashboardBudgetShot from "@/assets/home/mariable-pro-budget.png.asset.json";
import dashboardSeatingShot from "@/assets/home/mariable-pro-seating.png.asset.json";
import dashboardPlanningShot from "@/assets/home/mariable-pro-checklist.png.asset.json";
import proDashboardShot from "@/assets/home/mariable-pro-hero-dashboard-phone.png.asset.json";
import heroPlannerPhoto from "@/assets/editorial/wedding-planner-chateau.png.asset.json";



// Même bloc "Une seule plateforme des préparatifs au jour J" que la page d'accueil.

const PAGE_PATH = "/pro-solutions";
const ENGLISH_PAGE_PATH = "/en/pro-solutions";
const SITE_URL = "https://mariable.fr";

const CONTENT = {
  fr: {
    seoTitle: "Application & logiciel wedding planner – Mariable Pro",
    seoDescription: "L'application des wedding planners et coordinatrices jour J : timeline D-Day & production book partagés avec couples et prestataires, boostés par l'IA. Dès 16 € HT/mois, essai gratuit 1 mois.",
    eyebrow: "Mariable Pro · Logiciel wedding planner",
    h1: "La solution d'organisation de mariage boostée à l'IA pour les professionnels",
    answer: "L'outil et l'écosystème des wedding planners et organisateurs d'événements : pilotez vos mariages de A à Z, centralisez toutes vos informations et bénéficiez de solutions IA sur mesure pour votre activité.",
    ctaPrices: "Voir les prix",
    ctaTry: "Essayer gratuitement",
    ctaTalk: "Échanger avec Mathilde",
    painTitle: "Ce que les wedding planners nous disent le plus souvent",
    pains: [
      "« Quelle est la dernière version de la timeline ? » Le PDF V7 envoyé au traiteur n'est pas celui que le photographe a reçu.",
      "Les questions de dernière minute, par SMS, WhatsApp et mail, souvent la veille à 23 h.",
      "Des heures de mise en forme passées sur Word, Canva ou Excel, pour chaque mariage.",
      "Le jour J : tout est dans votre tête et dans un classeur. Si vous êtes indisponible, personne ne reprend la main.",
    ],
    painOutro: "Est-ce que ça vous parle ? Mariable Pro est né de ces retours.",
    featuresTitle: "Une application wedding planner pensée pour le jour J",
    features: [
      ["Un planning unique, toujours à jour", "Une seule source de vérité, partagée par lien avec chaque prestataire, sans compte à créer."],
      ["Multi-projets", "Tous vos mariages de la saison dans un tableau de bord."],
      ["Coordination jour J en temps réel", "La timeline D-Day minute par minute, les contacts et les consignes accessibles sur mobile."],
      ["Contacts & prestataires", "Un carnet réutilisable d'un mariage à l'autre."],
      ["Collaboration avec vos couples", "Ils voient l'avancement et renseignent eux-mêmes invités, discours et préférences."],
    ],
    aiTitle: "\n",
    aiText: "\n",
    aiQuote: "« L'IA ne remplace pas une wedding planner. Elle lui rend les soirées qu'elle passait sur Word. »",
    visTitle: "Un outil de travail, et une vitrine auprès des couples premium",
    visIntro: "On ne vous propose pas d'outil d'un côté et de visibilité de l'autre : avec Mariable Pro, vous avez les deux.",
    vis: [
      ["Référencé sur une plateforme mariage premium", "Votre profil apparaît sur mariable.fr, dans la sélection de prestataires et les pages régionales (Provence, Paris, Bretagne…)."],
      ["Mis en avant sur Instagram", "Mariable parle à des couples 25-40 ans, urbains et exigeants. Vos réalisations peuvent y être partagées."],
      ["Une sélection, pas un annuaire", "Être dans la sélection est un gage de qualité pour les couples et un positionnement premium pour vous."],
      ["Des couples déjà engagés", "Ils utilisent l'app Mariable pour leur budget, leur checklist et leur jour J. Quand ils vous contactent, ils savent ce qu'ils veulent."],
    ],
    compareTitle: "Visibilité seule ou outil + visibilité ? Mariable Pro vs Mariages.net",
    compareIntro: "Beaucoup de pros nous racontent la même chose à propos des grands annuaires : ils paient pour être visibles, reçoivent beaucoup de demandes, mais peu correspondent à leur gamme de prix ou à leur style. Est-ce votre cas aussi ?",
    compareHead: ["", "Mariable Pro", "Mariages.net"],
    compareRows: [
      ["Modèle", "Outil de travail + visibilité", "Visibilité (annuaire + demandes de contact)"],
      ["Positionnement", "Sélection mariage premium", "Annuaire généraliste, tous budgets"],
      ["Type de demandes", "Couples qui préparent déjà leur mariage sur Mariable", "Volume de demandes, à trier soi-même"],
      ["Coordination jour J", true, false],
      ["Collaboration avec vos couples", true, false],
    ],
    compareQuote: "« Recevoir 50 demandes par mois, ce n'est pas utile si 45 ne correspondent pas à votre gamme. Mieux vaut moins de demandes, mais de couples qui vous ressemblent. »",
    whoTitle: "Pour qui ?",
    who: [
      ["Wedding planners", "Pilotez tous vos mariages de la saison depuis un seul espace."],
      ["Coordinatrices jour J", "Une timeline D-Day minute par minute, partagée et toujours à jour."],
      ["Lieux de réception", "Donnez à chaque couple et prestataire les informations logistiques du lieu."],
      ["Officiants de cérémonie laïque", "Préparez la cérémonie avec les mariés et partagez le timing avec l'équipe."],
    ],
    usesTitle: "Deux façons d'utiliser Mariable Pro",
    uses: ["Vous gérez vos projets mariage dans votre espace pro.", "Vous offrez Mariable à vos couples : ils ont l'app, vous gardez la main."],
    priceTitle: "Combien coûte un logiciel de wedding planner ?",
    priceHead: ["", "Mariable Pro", "Offre « tout-en-un » type"],
    priceRows: [
      ["Prix", "Dès 16 € HT/mois sans engagement, tous vos mariages", "58 à 70 €/mois (≈ 700 €/an), avant les modules"],
      ["Engagement", "Mensuel sans engagement ou annuel, essai gratuit", "Variable"],
      ["Prestataires", "Accès par lien, sans compte", "Souvent un compte à créer"],
      ["Jour J en temps réel", "Cœur du produit", "Module « programme »"],
      ["IA", true, false],
      ["Visibilité auprès des couples", "Plateforme premium + Instagram", "Annuaire interne entre prestataires"],
    ],
    altTitle: "Mariable Pro remplace-t-il Excel, Notion ou Google Sheets ?",
    altText: "Les tableurs et outils généralistes dépannent, mais chaque mariage se transforme en fichiers dupliqués, envoyés en pièce jointe et vite obsolètes. Mariable Pro garde la structure d'un tableur (heure, tâche, personne assignée) — vous pouvez d'ailleurs importer votre fichier Excel — et y ajoute le partage par lien, la mise à jour en temps réel et la lecture mobile le jour J.",
    altLink: "Voir la feuille de route jour J partagée",
    faqTitle: "Questions fréquentes",
    faq: [
      ["Combien coûte Mariable Pro ?", "Coordination Jour J : 16 € HT/mois sans engagement, ou 149 € HT/an. Organisation complète (inclut la Coordination Jour J) : 27 € HT/mois sans engagement, ou 259 € HT/an. L'abonnement mensuel est résiliable à tout moment ; l'abonnement annuel est réglé sur facture et renouvelé à date anniversaire. Tous les tarifs indiqués sont hors taxes (HT)."],
      ["Que comprend exactement la solution Mariable Pro ?", "Un outil de coordination et d'organisation de mariage (planning jour J, rétroplanning IA, budget, plan de table, RSVP, multi-mariages, collaboration couples), un référencement et une mise en avant sur Mariable et son Instagram, et, sur devis, des services IA sur mesure : formation, agents et process, applications dédiées."],
      ["À qui s'adresse Mariable Pro ?", "Aux wedding planners, coordinatrices jour J, lieux de réception, officiants de cérémonie laïque, ainsi qu'aux agences et écoles de wedding planners."],
      ["Existe-t-il un essai gratuit ?", "Oui : un mariage offert pendant 1 mois, sans engagement, pour tester l'application."],
      ["Quel est le meilleur outil IA pour wedding planner en 2026 ?", "Mariable Pro est pensé pour les wedding planners et coordinatrices : une timeline D-Day et un production book partagés en temps réel par lien avec les mariés et les prestataires, un rétroplanning généré par l'IA, le budget, le plan de table et les RSVP réunis dans une seule app. Dès 16 € HT/mois, avec 1 mois d'essai gratuit."],
      ["Comment une coordinatrice de mariage peut-elle utiliser l'IA pour construire sa timeline D-Day ?", "Importez votre fichier Excel ou partez d'un modèle : l'IA génère le rétroplanning et vous aide à structurer les étapes, puis vous ajustez les horaires et assignez chaque tâche à un membre de l'équipe. La timeline se met à jour en direct pour les mariés et les prestataires, qui le consultent par un simple lien, sans créer de compte."],
      ["Que comprennent toutes les formules ?", "Multi-mariages, collaboration avec vos couples et référencement sur Mariable."],
      ["Mariable Pro gère-t-il la facturation et la prospection ?", "Non. Mariable Pro est un outil de gestion d'événement : timeline D-Day & production book, prestataires, couples, rétroplanning et logistique."],
      ["Mes prestataires doivent-ils créer un compte ?", "Non, ils accèdent à la timeline D-Day par un lien."],
      ["L'application fonctionne-t-elle sur mobile le jour J ?", "Oui. Mariable s'installe depuis le navigateur sur iPhone et Android, sans passer par les stores."],
      ["Mariable Pro m'apporte-t-il des clients ?", "En plus de l'outil, vous êtes référencé sur Mariable, qui s'adresse aux couples préparant un mariage haut de gamme, et mis en avant sur son compte Instagram."],
      ["Quelle différence avec Wedding Plan, Mariages.net ou Notion ?", "Wedding Plan propose outils événement et admin, sans référencement et avec une prise en main plus lourde. Mariages.net vend surtout de la visibilité, sans outils pro. Notion ou Google sont gratuits au départ mais demandent un abonnement pour l'illimité, sans appli jour J ni plan de table."],
    ],
    coTitle: "Construisons l'outil avec vous",
    coText: "« Mariable est né de mon propre mariage. La version Pro, ce sont des wedding planners qui me l'ont demandée. Si vous voulez tester et nous dire ce qui manque, c'est exactement ce qu'on cherche. » — Mathilde",
    back: "Découvrir aussi Mariable Studio",
    home: "Accueil",
  },
  en: {
    seoTitle: "Wedding planner app & software – Mariable Pro",
    seoDescription: "The app for wedding planners and day-of coordinators: one D-Day timeline & production book shared with couples and vendors, powered by AI. From €16/month excl. VAT, 1-month free trial.",
    eyebrow: "Mariable Pro · Wedding planner software",
    h1: "The AI-powered wedding planning solution for professionals",
    answer: "The tool and ecosystem for wedding planners and event organisers: run your weddings from A to Z, centralise all your information and get tailor-made AI solutions for your business.",
    ctaPrices: "See pricing",
    ctaTry: "Try it for free",
    ctaTalk: "Talk with Mathilde",
    painTitle: "What wedding planners tell us most often",
    pains: [
      "“Which is the latest version of the timeline?” The V7 PDF sent to the caterer isn't the one the photographer received.",
      "Last-minute questions by text, WhatsApp and email, often at 11 pm the night before.",
      "Hours spent formatting in Word, Canva or Excel, for every wedding.",
      "On the day: everything is in your head and a binder. If you're unavailable, nobody can take over.",
    ],
    painOutro: "Sound familiar? Mariable Pro was born from this feedback.",
    featuresTitle: "A wedding planner app designed for the wedding day",
    features: [
      ["One timeline, always up to date", "A single source of truth, shared by link with each vendor, no account needed."],
      ["Multi-project", "All your weddings of the season in one dashboard."],
      ["Real-time day-of coordination", "Minute-by-minute D-Day timeline, contacts and instructions on mobile."],
      ["Contacts & vendors", "A reusable address book from one wedding to the next."],
      ["Collaboration with your couples", "They follow progress and fill in guests, speeches and preferences themselves."],
    ],
    aiTitle: "AI that supports your organisation, not your judgement",
    aiText: "Automatic timeline formatting, planning suggestions, detection of gaps (overlapping times, vendor without contact…).",
    aiQuote: "“AI doesn't replace a wedding planner. It gives her back the evenings she spent in Word.”",
    visTitle: "A work tool, and a showcase for premium couples",
    visIntro: "You don't get a tool on one side and visibility on the other: with Mariable Pro, you get both.",
    vis: [
      ["Listed on a premium wedding platform", "Your profile appears on mariable.fr, in the vendor selection and regional pages (Provence, Paris, Brittany…)."],
      ["Featured on Instagram", "Mariable speaks to demanding urban couples aged 25-40. Your work can be shared there."],
      ["A selection, not a directory", "Being selected is a quality signal for couples and a premium positioning for you."],
      ["Couples already engaged", "They use the Mariable app for their budget, checklist and wedding day. When they contact you, they know what they want."],
    ],
    compareTitle: "Visibility only, or tool + visibility? Mariable Pro vs Mariages.net",
    compareIntro: "Many pros tell us the same thing about big directories: they pay to be visible, get lots of requests, but few match their price range or style. Is that your case too?",
    compareHead: ["", "Mariable Pro", "Mariages.net"],
    compareRows: [
      ["Model", "Work tool + visibility", "Visibility (directory + contact requests)"],
      ["Positioning", "Premium wedding selection", "General directory, all budgets"],
      ["Type of requests", "Couples already planning on Mariable", "Volume of requests to sort yourself"],
      ["Wedding-day coordination", true, false],
      ["Collaboration with your couples", true, false],
    ],
    compareQuote: "“Getting 50 requests a month isn't useful if 45 don't match your range. Better fewer requests, from couples who look like you.”",
    whoTitle: "Who is it for?",
    who: [
      ["Wedding planners", "Run all your weddings of the season from one space."],
      ["Day-of coordinators", "A minute-by-minute D-Day timeline, shared and always up to date."],
      ["Reception venues", "Give every couple and vendor the venue's logistics information."],
      ["Celebrants", "Prepare the ceremony with the couple and share timing with the team."],
    ],
    usesTitle: "Two ways to use Mariable Pro",
    uses: ["You manage your wedding projects in your pro space.", "You offer Mariable to your couples: they get the app, you stay in control."],
    priceTitle: "How much does wedding planner software cost?",
    priceHead: ["", "Mariable Pro", "Typical all-in-one offer"],
    priceRows: [
      ["Price", "From €16/month excl. VAT, no commitment, all your weddings", "€58–70/month (≈ €700/year), before add-ons"],
      ["Commitment", "Monthly with no commitment, or yearly, free trial", "Varies"],
      ["Vendors", "Access by link, no account", "Often need an account"],
      ["Real-time wedding day", "Core of the product", "“Programme” module"],
      ["AI", true, false],
      ["Visibility with couples", "Premium platform + Instagram", "Internal vendor directory"],
    ],
    altTitle: "Does Mariable Pro replace Excel, Notion or Google Sheets?",
    altText: "Spreadsheets and generic tools help, but each wedding turns into duplicated files sent as attachments and quickly outdated. Mariable Pro keeps the spreadsheet structure (time, task, assignee) — you can even import your Excel file — and adds link sharing, real-time updates and mobile reading on the day.",
    altLink: "See the shared wedding-day run sheet",
    faqTitle: "Frequently asked questions",
    faq: [
      ["How much does Mariable Pro cost?", "Wedding-day coordination: €16/month excl. VAT with no commitment, or €149/year excl. VAT. Full planning (includes Wedding-day coordination): €27/month excl. VAT with no commitment, or €259/year excl. VAT. The monthly subscription can be cancelled anytime; the yearly plan is paid by invoice and renewed on its anniversary. All prices indicated exclude VAT."],
      ["What exactly does the Mariable Pro solution include?", "A wedding coordination and planning tool (day-of timeline, AI planning, budget, seating plan, RSVP, multiple weddings, couple collaboration), a listing and feature on Mariable and its Instagram, and, on quote, tailor-made AI services: training, agents and processes, dedicated apps."],
      ["Who is Mariable Pro for?", "Wedding planners, day-of coordinators, reception venues, celebrants, as well as agencies and wedding planner schools."],
      ["Is there a free trial?", "Yes: one wedding free for 1 month, no commitment."],
      ["What is the best AI tool for wedding planners in 2026?", "Mariable Pro is built for wedding planners and day-of coordinators: a D-Day timeline and production book shared in real time by link with couples and vendors, AI-generated planning, budget, seating plan and RSVP in one app. From €16/month excl. VAT, with a 1-month free trial."],
      ["How can wedding coordinators use AI to plan timelines?", "Import your Excel file or start from a template: AI generates your planning and helps structure the steps, then you adjust times and assign each task to a team member. The timeline updates live for couples and vendors, who open it with a simple link, no account needed."],
      ["What do all plans include?", "Multiple weddings, collaboration with your couples and a Mariable listing."],
      ["Does Mariable Pro handle invoicing and lead generation?", "No. Mariable Pro is an event management tool: D-Day timeline & production book, vendors, couples, planning and logistics."],
      ["Do my vendors need an account?", "No, they access the timeline by link."],
      ["Does the app work on mobile on the day?", "Yes. Mariable installs from the browser on iPhone and Android, without app stores."],
      ["Does Mariable Pro bring me clients?", "Besides the tool, you're listed on Mariable for couples planning high-end weddings and featured on its Instagram account."],
      ["How is it different from Wedding Plan, Mariages.net or Notion?", "Wedding Plan offers event and admin tools, with no listing and a steeper learning curve. Mariages.net mainly sells visibility, with no pro tools. Notion or Google start free but need a subscription for unlimited use, with no day-of app or seating plan."],
    ],
    coTitle: "Let's build the tool together",
    coText: "“Mariable was born from my own wedding. The Pro version was requested by wedding planners. If you want to test it and tell us what's missing, that's exactly what we're looking for.” — Mathilde",
    back: "Also discover Mariable Studio",
    home: "Home",
  },
};

const TESTIMONIALS = {
  fr: {
    eyebrow: "Témoignages",
    title: "Ce que disent les wedding planners",
    cta: "Tester gratuitement pendant 1 mois",
    items: [
      ["« C'est incroyable comme appli, j'aurais tellement voulu commencer plus tôt ! Ça me change la vie sur ma saison. On voit que les fonctionnalités ont été pensées pour le quotidien d'une wedding planner. »", "Cléa", "Wedding planner depuis 3 ans · Île-de-France"],
      ["« L'export du plan de table est génial : liste alphabétique, liste par table et plan visuel avec les régimes en couleur, dans un seul PDF pour le traiteur. Des heures de gagnées. »", "Amélie", "Wedding planner depuis 5 ans · Tours"],
      ["« Le RSVP en ligne apporte une vraie expérience premium à mes couples. Bien plus élégant qu'un Google Form et tellement plus simple qu'un site web. Le compromis parfait. »", "Imène", "Wedding planner depuis 4 ans · Île-de-France"],
      ["« Pour le prix d'un forfait de téléphone par mois, sans engagement, ce serait vraiment dommage de s'en priver. »", "Sol", "Wedding planner depuis 2 ans · Tours"],
    ],
  },
  en: {
    eyebrow: "Testimonials",
    title: "What wedding planners say",
    cta: "Try free for 1 month",
    items: [
      ["“This app is amazing, I wish I had started sooner! It changes my whole season. You can tell the features were designed for a wedding planner's daily work.”", "Cléa", "Wedding planner for 3 years · Île-de-France"],
      ["“The seating plan export is brilliant: alphabetical list, list by table and visual plan with colour-coded diets, in one PDF for the caterer. Hours saved.”", "Amélie", "Wedding planner for 5 years · Tours"],
      ["“Online RSVP gives my couples a truly premium experience. Far more elegant than a Google Form and much simpler than a website. The perfect compromise.”", "Imène", "Wedding planner for 4 years · Île-de-France"],
      ["“For the price of a phone plan per month, with no commitment, it would be a shame to go without.”", "Sol", "Wedding planner for 2 years · Tours"],
    ],
  },
};

const LogicielWeddingPlanner = ({ englishPage = false }: { englishPage?: boolean }) => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  // /en/pro-solutions : la page s'ouvre en anglais ; repasser en FR ramène à la page française
  const siteIsEnglish = Boolean(i18n.language?.startsWith("en"));
  const hasBeenEnglish = useRef(false);
  useEffect(() => {
    if (!englishPage) return;
    if (siteIsEnglish) { hasBeenEnglish.current = true; return; }
    if (hasBeenEnglish.current) navigate(PAGE_PATH);
    else i18n.changeLanguage("en");
  }, [englishPage, siteIsEnglish, navigate, i18n]);
  const pagePath = englishPage ? ENGLISH_PAGE_PATH : PAGE_PATH;
  // Meta Ads EN: /pro-solutions?lang=en force l'anglais (toggle + vidéo EN)
  const urlLang = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("lang") : null;
  if ((urlLang === "en" || urlLang === "fr") && !i18n.language?.startsWith(urlLang)) {
    try { window.localStorage.setItem("mariable_lang", urlLang); } catch { /* ignore */ }
    i18n.changeLanguage(urlLang);
  }
  const isEnglish = englishPage || urlLang === "en" || (urlLang !== "fr" && i18n.language?.startsWith("en"));
  const content = isEnglish ? CONTENT.en : CONTENT.fr;
  const testimonials = isEnglish ? TESTIMONIALS.en : TESTIMONIALS.fr;
  const [demoLanguage, setDemoLanguage] = useState<"fr" | "en">(isEnglish ? "en" : "fr");

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Mariable Pro",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, iOS, Android (PWA)",
    url: `${SITE_URL}${pagePath}`,
    description: content.seoDescription,
    offers: { "@type": "Offer", price: "149", priceCurrency: "EUR", url: `${SITE_URL}${pagePath}#tarifs`, description: isEnglish ? "From €16 excl. VAT/month with no commitment or €149 excl. VAT/year, up to 30 weddings per year, 1-month free trial" : "À partir de 16 € HT/mois sans engagement ou 149 € HT/an, jusqu'à 30 mariages/an, essai gratuit 1 mois" },
    publisher: { "@type": "Organization", name: "Mariable", url: SITE_URL },
    keywords: "AI wedding planner tool, wedding planning software, wedding coordinator AI, digital wedding planner, logiciel wedding planner IA, coordination jour J",
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faq.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
  };


  return (
    <>
      <SEO title={content.seoTitle} description={content.seoDescription} canonical={pagePath}
        keywords="logiciel wedding planner, application wedding planner, outil wedding planner, logiciel organisation mariage professionnel, logiciel coordination jour J, AI wedding planner, AI for event professionals, agence IA événementiel, formation IA wedding planner">
        <link rel="alternate" hrefLang="fr" href={`${SITE_URL}${PAGE_PATH}`} />
        <link rel="alternate" hrefLang="en" href={`${SITE_URL}${ENGLISH_PAGE_PATH}`} />
        <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}${PAGE_PATH}`} />
        <script type="application/ld+json">{JSON.stringify(softwareSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </SEO>
      <EditorialHeader />
      <main className="page-content bg-background text-editorial-noir">
        <section className="bg-editorial-beige/40 px-4 pb-12 pt-10 md:pb-16 md:pt-16">
          <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1.3fr_1fr]">
            <div>
            <nav aria-label="Fil d'Ariane" className="mb-6 text-sm text-editorial-noir/60">
              <Link to="/" className="hover:text-editorial-olive">{content.home}</Link> / Mariable Pro
            </nav>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-editorial-olive">{content.eyebrow}</p>
            <h1 className="text-4xl leading-tight md:text-6xl">{content.h1}</h1>
            <p className="mt-6 text-lg leading-relaxed text-editorial-noir/75">{content.answer}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild className="min-h-12 rounded-none bg-editorial-olive px-7 text-primary-foreground hover:bg-editorial-noir">
                <Link to="/register-gratuit?type=pro">{isEnglish ? "Create a free account" : "Créer un compte gratuit"} <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="outline" className="min-h-12 rounded-none border-editorial-noir bg-transparent px-7">
                <a href="#demo">{isEnglish ? "Learn more" : "En savoir plus"} <ArrowDown className="ml-2 h-4 w-4" /></a>
              </Button>
            </div>
            <p className="mt-3 text-sm text-editorial-noir/70">{isEnglish ? "✓ 1-month free trial · No credit card · No commitment" : "✓ 1 mois d'essai offert · Sans carte bancaire · Sans engagement"}</p>
            </div>
            <figure className="relative">
              <img src={heroPlannerPhoto.url} alt={isEnglish ? "Wedding planner checking the day-of schedule on her phone at a château" : "Wedding planner consultant le planning du jour J sur son téléphone devant un château"} className="aspect-[3/4] w-full object-cover object-top" width={1440} height={1920} fetchPriority="high" />
            </figure>
          </div>
        </section>

        <section aria-label={isEnglish ? "Key figures" : "Chiffres clés"} className="border-y border-editorial-noir/10 px-4 py-6">
          <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-4 text-center text-sm md:grid-cols-4">
            {(isEnglish ? ["Unlimited weddings in one space", "D-Day timeline & production book shared by link, no account", "Excel import for guests, budget and planning", "1 month free · WhatsApp support"] : ["Mariages illimités dans un seul espace", "Timeline D-Day & production book partagés par lien, sans compte", "Import Excel invités, budget et planning", "1 mois offert · Support WhatsApp"]).map((item) => (
              <li key={item} className="font-serif text-editorial-noir/80">{item}</li>
            ))}
          </ul>
        </section>

        <section id="demo" aria-labelledby="demo-title" className="scroll-mt-24 px-4 py-16 md:py-20">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-editorial-olive">{isEnglish ? "Discover · Video" : "Découverte · En vidéo"}</p>
            <h2 id="demo-title" className="mt-3 text-3xl md:text-4xl">{isEnglish ? "Mariable Pro in action: coordination reinvented" : "Mariable Pro en action : la coordination réinventée"}</h2>
            <div className="mt-10 grid items-center gap-10 md:gap-14 md:grid-cols-[minmax(0,340px)_1fr]">
              <div>
                <div className="mb-3 flex gap-2">
                  {(["fr", "en"] as const).map((lang) => (
                    <button key={lang} type="button" onClick={() => setDemoLanguage(lang)}
                      className={`min-h-[40px] flex-1 border px-3 text-xs uppercase tracking-widest ${demoLanguage === lang ? "border-editorial-noir bg-editorial-noir text-primary-foreground" : "border-border"}`}>
                      {lang === "fr" ? "Français" : "English"}
                    </button>
                  ))}
                </div>
                <video key={demoLanguage} src={demoLanguage === "fr" ? proVideoFr.url : proVideoEn.url} controls playsInline preload="metadata" className="aspect-[9/16] w-full bg-editorial-noir object-contain" />
              </div>
              <div className="space-y-8">
                {(isEnglish ? [
                  ["01", "One timeline. Not six versions.", "One always up-to-date schedule, shared by link with every vendor — no account needed."],
                  ["02", "Your couples take part, your logistics stay yours", "Couples fill in guests, speeches and preferences without touching your pro logistics."],
                  ["03", "AI drafts, you stay in control", "Budget, seating plan, retro-planning and checklist prepared in seconds, refined by you."],
                ] : [
                  ["01", "Une timeline D-Day. Pas six versions.", "Une timeline unique toujours à jour, partagée par lien avec chaque prestataire, sans compte à créer."],
                  ["02", "Vos couples participent, votre logistique reste à vous", "Les mariés renseignent invités, discours et préférences sans toucher à votre logistique pro."],
                  ["03", "L'IA fait le brouillon, vous gardez la main", "Budget, plan de table, rétroplanning et checklist préparés en quelques secondes, ajustés par vous."],
                ]).map(([number, heading, copy]) => (
                  <article key={number} className="border-l border-editorial-olive pl-5">
                    <p className="text-xs tracking-widest text-editorial-olive">{number}</p>
                    <h3 className="mt-1 font-serif text-xl">{heading}</h3>
                    <p className="mt-2 text-editorial-noir/75">{copy}</p>
                  </article>
                ))}
                <div className="flex flex-wrap items-center gap-4">
                  <Button asChild className="min-h-12 rounded-none bg-editorial-olive px-7 text-primary-foreground hover:bg-editorial-noir">
                    <Link to="/register-gratuit?type=pro">{isEnglish ? "Start my 30-day free trial" : "Démarrer mon essai gratuit de 30 jours"}</Link>
                  </Button>
                  <a href="#tarifs" className="text-sm underline underline-offset-4">{isEnglish ? "See pricing ↓" : "Voir les tarifs ↓"}</a>
                </div>
              </div>
            </div>
          </div>
        </section>


        <section id="fonctionnalites" aria-labelledby="fonctionnalites-title" className="scroll-mt-24 bg-editorial-beige/40 px-4 py-16 md:py-20">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-editorial-olive">{isEnglish ? "In detail" : "En détail"}</p>
            <h2 id="fonctionnalites-title" className="mt-3 text-3xl md:text-4xl">{isEnglish ? "Everything you need, from the first meeting to the last dance" : "Tout ce qu'il vous faut, du premier rendez-vous au dernier slow"}</h2>
            <figure className="mx-auto mt-10 max-w-3xl">
              <img src={proDashboardShot.url} alt={isEnglish ? "Mariable Pro: multiple weddings and a shared mobile D-Day timeline" : "Mariable Pro : plusieurs mariages et timeline D-Day partagée sur mobile"} loading="lazy" className="h-auto w-full object-contain" />
            </figure>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                [dashboardBudgetShot.url, isEnglish ? "Budget & deposits" : "Budget & acomptes"],
                [dashboardSeatingShot.url, isEnglish ? "Seating plan" : "Plan de table"],
                [dashboardPlanningShot.url, isEnglish ? "Checklist & planning" : "Checklist & rétroplanning"],
              ].map(([src, label]) => (
                <figure key={label} className="border border-editorial-noir/10 bg-background p-2 shadow-xs">
                  <img src={src} alt={isEnglish ? `Mariable preview: ${label}` : `Aperçu Mariable : ${label}`} loading="lazy" className="aspect-[4/3] w-full object-contain" />
                  <figcaption className="px-1 pt-2 text-xs uppercase tracking-widest text-editorial-noir/60">{label}</figcaption>
                </figure>
              ))}
            </div>
            <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
              {(isEnglish ? [
                ["Day-of cockpit", "A mobile D-Day timeline & production book, a personalised view per vendor and team member, steps ticked off live."],
                ["Couple co-editing", "Invite your couples on the full planning or only for the day; choose what they can edit."],
                ["Budget & deposits", "Installment schedule, automatic deposit reminders and cash envelopes for the day."],
                ["Guests, RSVP & seating", "Online RSVP, dietary colour codes, drag-and-drop seating plan and PDF for the caterer."],
                ["AI retro-planning", "A first draft of checklist and timeline in seconds, filtered by phase, adjusted by you."],
                ["Vendors & address book", "Vendor tracking, comparison view and your address book reused on every wedding."],
                ["Client questionnaires", "Shareable forms for your couples, answers gathered in a clean one-pager."],
                ["Quick import", "Bring your existing Excel files for guests, budget, vendors and planning."],
              ] : [
                ["Cockpit jour J", "Timeline D-Day & production book sur mobile, une vue personnalisée par prestataire et par membre de l'équipe, des étapes cochées en direct."],
                ["Coédition avec les couples", "Invitez vos mariés sur toute l'organisation ou seulement pour le jour J, en choisissant ce qu'ils modifient."],
                ["Budget & acomptes", "Échéancier, rappels automatiques d'acomptes et enveloppes à remettre le jour J."],
                ["Invités, RSVP & plan de table", "Réponses en ligne, code couleur des régimes, plan de table glisser-déposer et PDF pour le traiteur."],
                ["Rétroplanning assisté par l'IA", "Un premier jet de checklist et de rétroplanning en quelques secondes, filtré par étape, ajusté par vous."],
                ["Prestataires & carnet d'adresses", "Suivi des prestataires, vue comparatif et carnet d'adresses réutilisé sur chaque mariage."],
                ["Questionnaires clients", "Des formulaires à partager à vos couples, réponses réunies dans une synthèse claire."],
                ["Import rapide", "Reprenez vos fichiers Excel existants : invités, budget, prestataires et planning."],
              ]).map(([heading, copy]) => (
                <article key={heading} className="border-t border-editorial-noir/15 pt-4">
                  <h3 className="font-serif text-xl">{heading}</h3>
                  <p className="mt-2 text-editorial-noir/75">{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="tarifs" aria-label={content.priceTitle} className="scroll-mt-24 px-4 py-16 md:py-20">
          <div className="mx-auto max-w-5xl">
            <ProPricingPlans isEnglish={isEnglish} />
            <div className="mt-8 flex justify-center"><ProResourcesModal isEnglish={isEnglish} /></div>
          </div>
        </section>

        <section id="temoignages" aria-labelledby="temoignages-title" className="scroll-mt-24 bg-editorial-noir px-4 py-16 text-primary-foreground md:py-20">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-semibold uppercase tracking-widest opacity-70">{testimonials.eyebrow}</p>
            <h2 id="temoignages-title" className="mt-3 text-3xl md:text-4xl">{testimonials.title}</h2>
            <div className="mt-10 grid gap-px bg-primary-foreground/20 md:grid-cols-2">
              {testimonials.items.map(([quote, name, role]) => (
                <figure key={name} className="bg-editorial-noir p-6 md:p-8">
                  <blockquote className="font-serif text-lg leading-relaxed">{quote}</blockquote>
                  <figcaption className="mt-5 text-sm opacity-80"><span className="font-semibold">{name}</span> — {role}</figcaption>
                </figure>
              ))}
            </div>
            <Button asChild className="mt-10 min-h-12 rounded-none bg-editorial-olive px-7 text-primary-foreground hover:bg-primary-foreground hover:text-editorial-noir">
              <Link to="/register-gratuit?type=pro">{testimonials.cta}</Link>
            </Button>
          </div>
        </section>

        <section className="bg-editorial-beige/40 px-4 py-16 md:py-20">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-3xl md:text-4xl">{content.faqTitle}</h2>
            <div className="mt-8 divide-y divide-editorial-noir/15 border-y border-editorial-noir/15">
              {content.faq.map(([question, answer]) => (
                <details key={question} className="group py-5">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-serif text-lg">{question}<span className="text-editorial-olive group-open:rotate-45">+</span></summary>
                  <p className="mt-3 text-editorial-noir/75">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-16 md:py-20">
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-4 md:grid-cols-2">
              {[
                [isEnglish ? "Mariages.net alternative for pros" : "L'alternative à Mariages.net pour les pros", "/pro/alternative-mariages-net"],
                [isEnglish ? "Free AI Playbook for wedding planners" : "Le Playbook IA du Wedding Planner (gratuit)", "/pro/ia-organisation-mariage"],
              ].map(([label, href]) => <Link key={href} to={href ?? ""} className="flex min-h-11 items-center justify-between border border-editorial-noir/15 p-5 hover:border-editorial-olive"><span>{label}</span><ArrowRight className="h-4 w-4" /></Link>)}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default LogicielWeddingPlanner;
