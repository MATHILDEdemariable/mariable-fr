import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import SEO from '@/components/SEO';
import EditorialHeader from '@/components/home/editorial/EditorialHeader';
import Footer from '@/components/Footer';
import { SelectionLockProvider } from '@/components/home/editorial/SelectionLockModal';
import { JourJProductFocus } from '@/components/home/editorial/JourJHomeSections';
import dinerChateauAsset from '@/assets/home/diner-chateau.png.asset.json';
import coupleJardinAsset from '@/assets/home/couple-jardin.png.asset.json';
import plannerAsset from '@/assets/editorial/wedding-planner-chateau.png.asset.json';

// Nouvelle page d'accueil en préparation (brief de refonte v5) : une entrée, deux portes, pas de prix.
const HERO_VIDEO_URL = 'https://bgidfcqktsttzlwlumtz.supabase.co/storage/v1/object/public/background-videos/freepik__wideangle-shot-a-joyful-couple-dances-at-their-wed__74093%20(1).mp4';

const COPY = {
  fr: {
    seoTitle: "Mariable — L'art d'organiser un mariage, en toute simplicité",
    seoDescription: 'Les outils pros des wedding planners, partagés avec leurs couples : déroulé du jour J, planning, budget, invités et la Sélection Mariable.',
    heroTitle: "L'art d'organiser un mariage, en toute simplicité.",
    heroSubtitle: 'Les outils pros des wedding planners, partagés avec leurs couples.',
    plannerDoor: 'Je suis wedding planner',
    coupleDoor: "J'organise mon mariage",
    venueLink: 'Vous coordonnez des mariages dans votre lieu ?',
    proofs: ['Plus de 2 000 utilisateurs', 'Plus de 6 000 abonnés sur Instagram', 'Gratuit pour les couples', '1 mois offert aux pros'],
    houseTitle: 'Un beau mariage commence par une belle organisation.',
    houseText: "Mariable rend l'organisation plus simple et plus efficace, pour garder votre énergie pour ce qui compte vraiment. Et le jour J, un seul déroulé partagé avec chacun : tout le monde sait quoi faire.",
    houseAlt: 'Dîner de mariage dressé dans un château',
    selectionTitle: 'La Sélection Mariable',
    selectionText: "Besoin d'être accompagnés ? Voici les wedding planners que nous avons choisis. Pour tout votre mariage, une partie seulement ou le jour J : il existe toujours une formule adaptée à votre budget et à vos envies.",
    selectionCta: 'Découvrir la Sélection',
    plannersLabel: 'Pour les wedding planners',
    plannersTitle: 'Sublimez votre organisation.',
    couplesLabel: 'Pour les couples',
    couplesTitle: 'Organisez votre mariage comme un pro.',
    enter: 'Entrer',
    plannerAlt: 'Wedding planner devant un château',
    coupleAlt: 'Couple préparant son mariage dans un jardin',
  },
  en: {
    seoTitle: 'Mariable — The art of wedding planning, made simple',
    seoDescription: "Wedding planners' pro tools, shared with their couples: day-of run of show, planning, budget, guests and the Mariable Selection.",
    heroTitle: 'The art of wedding planning, made simple.',
    heroSubtitle: "Wedding planners' pro tools, shared with their couples.",
    plannerDoor: "I'm a wedding planner",
    coupleDoor: "I'm planning my wedding",
    venueLink: 'Do you coordinate weddings at your venue?',
    proofs: ['Over 2,000 users', 'Over 6,000 Instagram followers', 'Free for couples', '1 month free for pros'],
    houseTitle: 'Beautiful weddings start with great planning.',
    houseText: 'Mariable makes wedding planning simpler and more efficient, so you can focus on what truly matters. And on the day, one shared run of show: everyone knows what to do.',
    houseAlt: 'Wedding dinner set in a château',
    selectionTitle: 'The Mariable Selection',
    selectionText: "Need a hand? Meet the wedding planners we've chosen. For the whole wedding, just one part, or the day itself: there's always an option that fits your budget and your vision.",
    selectionCta: 'Discover the Selection',
    plannersLabel: 'For wedding planners',
    plannersTitle: 'Elevate your planning.',
    couplesLabel: 'For couples',
    couplesTitle: 'Plan your wedding like a pro.',
    enter: 'Enter',
    plannerAlt: 'Wedding planner in front of a château',
    coupleAlt: 'Couple planning their wedding in a garden',
  },
};

const HomepageRefonte: React.FC = () => {
  const { i18n } = useTranslation();
  const copy = i18n.language?.startsWith('en') ? COPY.en : COPY.fr;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const universes = [
    { label: copy.plannersLabel, title: copy.plannersTitle, image: plannerAsset.url, alt: copy.plannerAlt, to: '/pro-solutions' },
    { label: copy.couplesLabel, title: copy.couplesTitle, image: coupleJardinAsset.url, alt: copy.coupleAlt, to: '/register-gratuit' },
  ];

  return (
    <SelectionLockProvider>
      <SEO title={copy.seoTitle} description={copy.seoDescription} canonical="/homepage" />
      <div className="min-h-screen bg-editorial-beige text-editorial-noir">
        <EditorialHeader transparent />
        <main>
          {/* 1. L'entrée */}
          <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
            <video src={HERO_VIDEO_URL} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
            <div className="absolute inset-0 bg-editorial-noir/45" aria-hidden="true" />
            <div className="relative z-10 mx-auto max-w-3xl px-6 text-center text-primary-foreground">
              <h1 className="font-serif text-4xl leading-tight md:text-6xl">{copy.heroTitle}</h1>
              <p className="mx-auto mt-5 max-w-xl text-base md:text-lg">{copy.heroSubtitle}</p>
              <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <Link to="/pro-solutions" className="inline-flex min-h-12 items-center justify-center bg-editorial-olive px-7 text-sm uppercase tracking-[0.15em] text-primary-foreground hover:opacity-90">{copy.plannerDoor}</Link>
                <Link to="/register-gratuit" className="inline-flex min-h-12 items-center justify-center border border-primary-foreground px-7 text-sm uppercase tracking-[0.15em] hover:bg-primary-foreground/10">{copy.coupleDoor}</Link>
              </div>
              <Link to="/contact" className="mt-6 inline-block text-sm underline underline-offset-4 opacity-90 hover:opacity-100">{copy.venueLink}</Link>
            </div>
          </section>

          {/* 2. Barre de preuves */}
          <section aria-label="Mariable" className="border-b border-editorial-noir/10 bg-background">
            <ul className="container mx-auto grid grid-cols-2 gap-px px-4 py-6 text-center md:grid-cols-4 md:px-8">
              {copy.proofs.map((proof) => (
                <li key={proof} className="px-2 py-2 text-xs uppercase tracking-[0.14em] text-editorial-noir/80 md:text-sm">{proof}</li>
              ))}
            </ul>
          </section>

          {/* 3. La maison */}
          <section className="container mx-auto grid items-center gap-10 px-4 py-20 md:grid-cols-2 md:px-8 md:py-28">
            <img src={dinerChateauAsset.url} alt={copy.houseAlt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
            <div>
              <h2 className="font-serif text-3xl leading-tight md:text-5xl">{copy.houseTitle}</h2>
              <p className="mt-6 text-base leading-relaxed text-editorial-noir/75 md:text-lg">{copy.houseText}</p>
            </div>
          </section>

          {/* 4. Le jour J */}
          <JourJProductFocus />

          {/* 5. La Sélection Mariable */}
          <section className="bg-background py-20 md:py-28">
            <div className="container mx-auto max-w-3xl px-4 text-center md:px-8">
              <h2 className="font-serif text-3xl md:text-5xl">{copy.selectionTitle}</h2>
              <p className="mt-6 text-base leading-relaxed text-editorial-noir/75 md:text-lg">{copy.selectionText}</p>
              <Link to="/professionnelsmariable" className="mt-8 inline-flex min-h-11 items-center gap-2 border-b border-editorial-noir py-2 text-sm uppercase tracking-[0.15em] hover:text-editorial-olive">
                {copy.selectionCta}<ArrowRight className="h-4 w-4" strokeWidth={1.25} aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* 6. Les deux univers */}
          <section className="grid md:grid-cols-2">
            {universes.map((universe) => (
              <Link key={universe.to} to={universe.to} className="group relative block aspect-[4/5] overflow-hidden md:aspect-[3/4]">
                <img src={universe.image} alt={universe.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-editorial-noir/35" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 p-8 text-primary-foreground md:p-12">
                  <p className="text-xs uppercase tracking-[0.2em]">{universe.label}</p>
                  <h2 className="mt-3 font-serif text-3xl md:text-4xl">{universe.title}</h2>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm uppercase tracking-[0.15em]">{copy.enter}<ArrowRight className="h-4 w-4" strokeWidth={1.25} aria-hidden="true" /></span>
                </div>
              </Link>
            ))}
          </section>
        </main>
        <Footer />
      </div>
    </SelectionLockProvider>
  );
};

export default HomepageRefonte;
