import React, { useEffect, useState } from 'react';
import { Check, Play, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import EditorialCarousels from '@/components/home/editorial/EditorialCarousels';
import BlogCarouselEditorial from '@/components/home/editorial/BlogCarouselEditorial';
import { SelectionLockProvider } from '@/components/home/editorial/SelectionLockModal';
import coupleVideo from '@/assets/mariable-couple-9x16-voix.mp4.asset.json';
import { Link } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import SEO from '@/components/SEO';
import EditorialHeader from '@/components/home/editorial/EditorialHeader';
import Footer from '@/components/Footer';
import coupleJardinAsset from '@/assets/home/couple-jardin.png.asset.json';

// Page dédiée aux couples : même ton éditorial que /pro-solutions, sans jargon.
const COPY = {
  fr: {
    seoTitle: 'Organiser son mariage simplement — Espace couples Mariable',
    seoDescription: 'Budget, invités, plan de table et déroulé du jour J partagé avec vos proches : tout votre mariage au même endroit, gratuitement.',
    eyebrow: 'Pour les couples',
    title: 'Tout votre mariage au même endroit.',
    subtitle: 'Du premier tableau de budget au jour J, organisez-vous comme des pros, à deux.',
    cta: 'Créer mon espace gratuit',
    demoCta: 'Voir la vidéo démo (FR)',
    closeVideo: 'Fermer la vidéo',
    imageAlt: 'Couple préparant son mariage dans un jardin',
    stepsTitle: 'Ce que vous allez vivre',
    steps: [
      ['Le budget sans mauvaise surprise', 'Estimez, répartissez et suivez les acomptes de chaque prestataire.'],
      ['Les invités sans casse-tête', 'Réponses en ligne, régimes alimentaires et adresses réunis au même endroit.'],
      ['Le plan de table visuel', 'Placez vos invités en glissant leur nom, puis envoyez le plan au traiteur.'],
      ['Le déroulé du jour J dans la poche', 'Votre planning sur le téléphone de vos témoins et proches, sans compte à créer.'],
    ],
    plannerTitle: 'Vous avez un ou une wedding planner ?',
    plannerText: "Invitez votre wedding planner dans votre espace pour lui transmettre vos informations sans rien perdre. Son abonnement professionnel permet de collaborer sur un espace partagé, pour toute l'organisation ou seulement le jour J. Cette collaboration est prise en charge par le professionnel, sans supplément pour vous ; elle n'est pas incluse dans l'offre gratuite seule.",
    pricingTitle: 'Gratuit pour démarrer, Premium à vie',
    plans: [
      { name: 'Gratuit', price: '0 €', note: 'pour toujours', items: ['Toutes les fonctionnalités de base : budget, invités, plan de table…', 'Rétroplanning et checklist', 'Déroulé du jour J partageable avec vos proches', 'Nombre d’entrées et stockage limités', 'Utilisation IA limitée'], cta: 'Créer mon espace gratuit' },
      { name: 'Premium', price: '29 € TTC', note: 'paiement unique, à vie', items: ['Toutes les fonctionnalités sans limite', 'IA illimitée', 'Exports PDF et CSV', 'Cockpit jour J complet', 'Guides PDF inclus pour vous et vos proches'], cta: 'Commencer gratuitement' },
    ],
    offerTitle: 'Gratuit pour démarrer, Premium à vie',
    offerText: "Commencez gratuitement avec toutes les fonctionnalités de base, dans la limite des entrées, du stockage et de l'utilisation IA inclus. Pour 29 € TTC en paiement unique, Premium débloque les fonctionnalités sans limite, l'IA illimitée, les exports, le cockpit jour J complet et les guides PDF inclus, à vie.",
  },
  en: {
    seoTitle: 'Plan your wedding simply — Mariable couples space',
    seoDescription: 'Budget, guests, seating plan and a day-of run of show shared with your loved ones: your whole wedding in one place, for free.',
    eyebrow: 'For couples',
    title: 'Your whole wedding in one place.',
    subtitle: 'From the first budget sheet to the big day, plan like pros, together.',
    cta: 'Create my free space',
    demoCta: 'Watch the demo video (FR)',
    closeVideo: 'Close video',
    imageAlt: 'Couple planning their wedding in a garden',
    stepsTitle: 'What you will experience',
    steps: [
      ['A budget with no bad surprises', 'Estimate, split and track every vendor deposit.'],
      ['Guests without the headache', 'Online RSVP, dietary needs and addresses gathered in one place.'],
      ['A visual seating plan', 'Drag guests to their tables, then send the plan to your caterer.'],
      ['The day-of run of show in your pocket', 'Your schedule on your witnesses’ and family’s phones, no account needed.'],
    ],
    plannerTitle: 'Working with a wedding planner?',
    plannerText: 'Invite your wedding planner into your space to share your information without losing anything. Their professional subscription enables collaboration in a shared space, for full planning or day-of coordination. This collaboration is covered by the professional, at no extra cost to you; it is not included in the standalone free plan.',
    pricingTitle: 'Free to start, Premium for life',
    plans: [
      { name: 'Free', price: '€0', note: 'forever', items: ['All core features: budget, guests, seating plan…', 'Timeline and checklist', 'Day-of schedule shared with your loved ones', 'Limited entries and storage', 'Limited AI usage'], cta: 'Create my free space' },
      { name: 'Premium', price: '€29 incl. VAT', note: 'one-time payment, for life', items: ['All features, no limits', 'Unlimited AI', 'PDF and CSV exports', 'Full day-of cockpit', 'PDF guides included for you and your loved ones'], cta: 'Start for free' },
    ],
    offerTitle: 'Free to start, Premium for life',
    offerText: 'Start for free with all core features, within the included entry, storage and AI usage limits. A one-time €29 incl. VAT unlocks unlimited features, unlimited AI, exports, the full day-of cockpit and included PDF guides, for life.',
  },
};

const OrganiserMonMariage: React.FC = () => {
  const { i18n } = useTranslation();
  const copy = i18n.language?.startsWith('en') ? COPY.en : COPY.fr;

  const [isDemoOpen, setIsDemoOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const ctaLink = (
    <Link to="/register-gratuit" className="inline-flex min-h-12 items-center justify-center bg-editorial-olive px-7 text-sm uppercase tracking-[0.15em] text-primary-foreground hover:opacity-90">{copy.cta}</Link>
  );

  return (
    <SelectionLockProvider>
    <div className="min-h-screen bg-editorial-beige text-editorial-noir">
      <SEO title={copy.seoTitle} description={copy.seoDescription} canonical="/organiser-mon-mariage" />
      <EditorialHeader />
      <main>
        <section className="container mx-auto grid items-center gap-10 px-4 pb-16 pt-10 md:grid-cols-2 md:px-8 md:pt-16">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-editorial-olive">{copy.eyebrow}</p>
            <h1 className="mt-4 font-serif text-4xl leading-tight md:text-6xl">{copy.title}</h1>
            <p className="mt-6 text-base text-editorial-noir/75 md:text-lg">{copy.subtitle}</p>
            <p className="mt-5 font-serif text-xl text-editorial-olive">{copy.offerTitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {ctaLink}
              <button type="button" onClick={() => setIsDemoOpen(true)} className="inline-flex min-h-12 items-center justify-center gap-2 border border-editorial-noir px-7 text-sm uppercase tracking-[0.15em] hover:bg-editorial-noir/5">
                <Play className="h-4 w-4" aria-hidden="true" />{copy.demoCta}
              </button>
            </div>
          </div>
          <img src={coupleJardinAsset.url} alt={copy.imageAlt} className="aspect-[4/5] w-full object-cover" />
        </section>

        <section className="bg-background py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-8">
            <h2 className="font-serif text-3xl md:text-5xl">{copy.stepsTitle}</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-2">
              {copy.steps.map(([title, text], index) => (
                <li key={title} className="border-l border-editorial-olive pl-5">
                  <p className="text-xs tracking-widest text-editorial-olive">0{index + 1}</p>
                  <h3 className="mt-1 font-serif text-xl">{title}</h3>
                  <p className="mt-2 text-editorial-noir/75">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="pricing-title" className="bg-background py-16 md:py-24">
          <div className="container mx-auto max-w-5xl px-4 md:px-8">
            <h2 id="pricing-title" className="text-center font-serif text-3xl md:text-5xl">{copy.pricingTitle}</h2>
            <p className="mx-auto mt-5 max-w-3xl text-center text-editorial-noir/75">{copy.offerText}</p>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {copy.plans.map((plan, index) => (
                <article key={plan.name} className={index === 1 ? 'border-2 border-editorial-olive bg-editorial-beige p-8' : 'border border-editorial-noir/15 p-8'}>
                  <h3 className="font-serif text-2xl">{plan.name}</h3>
                  <p className="mt-4 font-serif text-4xl">{plan.price}</p>
                  <p className="mt-1 text-sm text-editorial-noir/60">{plan.note}</p>
                  <ul className="mt-6 space-y-3">
                    {plan.items.map((item) => (
                      <li key={item} className="flex gap-3 text-sm"><Check className="mt-0.5 h-4 w-4 flex-none text-editorial-olive" aria-hidden="true" />{item}</li>
                    ))}
                  </ul>
                  <Link to="/register-gratuit" className="mt-8 inline-flex min-h-12 w-full items-center justify-center bg-editorial-olive px-6 text-sm uppercase tracking-[0.15em] text-primary-foreground hover:opacity-90">{plan.cta}</Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto max-w-5xl px-4 py-12 md:px-8 md:py-16">
          <h2 className="font-serif text-2xl md:text-3xl">{copy.plannerTitle}</h2>
          <p className="mt-4 max-w-3xl text-editorial-noir/75">{copy.plannerText}</p>
        </section>

        {/* Sélection Mariable + Conseils & contenus (mêmes blocs que la page d'accueil) */}
        <EditorialCarousels />
        <BlogCarouselEditorial />
      </main>
      <Footer />

      <Dialog open={isDemoOpen} onOpenChange={setIsDemoOpen}>
        <DialogContent className="max-w-[min(90vw,420px)] border-0 bg-transparent p-0 shadow-none [&>button]:hidden">
          <DialogTitle className="sr-only">{copy.demoCta}</DialogTitle>
          <button type="button" aria-label={copy.closeVideo} onClick={() => setIsDemoOpen(false)} className="absolute -top-10 right-0 text-primary-foreground">
            <X className="h-7 w-7" />
          </button>
          {isDemoOpen && <video src={coupleVideo.url} controls autoPlay playsInline className="aspect-[9/16] max-h-[85vh] w-full bg-foreground object-contain" />}
        </DialogContent>
      </Dialog>
    </div>
    </SelectionLockProvider>
  );
};

export default OrganiserMonMariage;
