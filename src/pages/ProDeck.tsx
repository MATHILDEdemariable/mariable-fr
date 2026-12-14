import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Languages, Lock, Mail, Maximize, MessageCircle, Minimize, PenLine } from 'lucide-react';
import heroPlannerPhoto from '@/assets/editorial/wedding-planner-chateau.png.asset.json';
import collaborationPhoto from '@/assets/home/why-mariable-escalier.png.asset.json';
import seatingPlanShot from '@/assets/home/mariable-pro-seating.png.asset.json';
import mathildePortrait from '@/assets/salon/mathilde_portrait_contact.png.asset.json';
import { buildProSupportWhatsAppUrl } from '@/lib/proSupportContact';

// Présentation commerciale Mariable Pro (anglais), même moteur de slides que /kitmedia et /salondumariageparis.
const CONTACT_EMAIL = 'mathilde@mariable.fr';
const TRIAL_PATH = '/register-gratuit?type=pro';
const WHATSAPP_URL = buildProSupportWhatsAppUrl('Hello Mathilde, I have just seen the Mariable Pro presentation and would love to talk.');

const SLIDE_TITLES = ['Mariable Pro', 'The reality', 'One complete workspace', 'D-Day timeline & Production book', 'Collaboration', 'Example: the seating plan', 'What planners say', 'Pricing', 'Get started'];
const TOTAL_SLIDES = SLIDE_TITLES.length;

const PAINS = [
  'Budget in Excel, guests in Google Sheets, the timeline in Word, moodboards in Canva, answers lost in WhatsApp. Nothing lives in one place.',
  'No standard: every wedding starts from a different template, and every couple and vendor sends information in their own format.',
  'The same guest list typed again for the seating plan, the caterer and the accommodation.',
  '“Which is the latest version?” The file sent to the caterer isn’t the one the photographer received.',
];

const WORKSPACE_MODULES: [string, string][] = [
  ['Planning & retroplanning', 'Overall planning and an AI-assisted retroplanning for each wedding.'],
  ['Budget & deposits', 'Payment schedule, deposits and e-mail reminders before each due date.'],
  ['Guests, RSVP & mini-site', 'Digital RSVP, dietary requirements and a guest page in your couple’s colours.'],
  ['Seating & accommodation', 'Tables and rooms filled from the same guest list.'],
  ['Vendors & address book', 'Vendor tracking for each wedding, and one address book for your agency.'],
  ['Client forms & documents', 'Unlimited questionnaires, summaries and shared documents.'],
];

// Libellés réels de l'app dans les deux langues, pour illustrer le bouton EN/FR.
const BILINGUAL_SAMPLE: Record<'en' | 'fr', string[]> = {
  en: ['Budget', 'Guests', 'Seating plan', 'Accommodation', 'Wedding day'],
  fr: ['Budget', 'Invités', 'Plan de table', 'Hébergements', 'Jour J'],
};

const DDAY_POINTS: [string, string][] = [
  ['One source of truth', 'A single timeline shared by link. Vendors open it on their phone: no account, no app to download.'],
  ['A link for each team member', 'The caterer, the DJ and the photographer each see their own cues and instructions.'],
  ['Live on the day', 'Steps and group photos are ticked as the day unfolds, and everyone sees the update.'],
  ['Production book in PDF', 'Timeline, team, contacts and documents exported in a clean, branded file.'],
];

const DDAY_SAMPLE_TIMELINE: [string, string][] = [
  ['15:30', 'Outdoor ceremony'],
  ['16:30', 'Cocktail hour'],
  ['19:30', 'Grand entrance'],
  ['20:00', 'Dinner service'],
  ['22:30', 'First dance'],
  ['23:30', 'Cake & fireworks'],
  ['01:00', 'Shuttle back to hotels'],
];

const COUPLE_SHARED = ['Budget & payment schedule', 'Guests, RSVP & mini-site', 'Seating plan', 'Accommodation & drinks', 'Catering, DJ & music', 'Ceremony & documents'];
const PLANNER_ONLY = ['Wedding-day app: D-Day timeline, team, live production book', 'Address book, templates & catalogues', 'AI connector', 'Your other weddings'];

const SMART_POINTS: [string, string][] = [
  ['Guests → seating → rooms', 'One Excel import fills the guest list, seats guests at their table and assigns their accommodation, diets included. Duplicates are detected for you.'],
  ['AI-assisted planning', 'A retroplanning generated in seconds, timeline formatting and detection of gaps: overlapping times, vendor without contact…'],
  ['AI connector · private beta', 'Plug ChatGPT or Claude into your Mariable weddings, so your assistant works on your real files.'],
];

const TESTIMONIALS: [string, string][] = [
  ['“I spent a long time looking for an intuitive, fairly priced tool and never found one. What a pleasure to discover Mariable: I can now run all my weddings with ease.”', 'Wedding planner'],
  ['“It’s brilliant to be assisted by AI inside a tool built for our trade: an incredible time-saver, so I can focus on what really matters!”', 'Wedding planner & day-of coordinator'],
];

const PLANS = [
  {
    name: 'Wedding-day coordination',
    monthly: 16,
    annual: 149,
    features: ['Wedding-day mobile app: D-Day timeline, production book, team & documents', 'Guests, digital RSVP & mini-site', 'Seating plan & ceremony planning', 'Share links & PDF exports'],
  },
  {
    name: 'Full planning',
    monthly: 27,
    annual: 259,
    features: ['Everything in Wedding-day coordination', 'Overall planning & AI-assisted retroplanning', 'Budget, deposits & vendor tracking', 'Live co-editing with your couples'],
  },
];

type SlideTone = 'light' | 'dark' | 'olive';
const TONE_CLASSES: Record<SlideTone, string> = {
  light: 'bg-editorial-beige text-editorial-noir',
  dark: 'bg-editorial-noir text-editorial-cream',
  olive: 'bg-editorial-olive text-editorial-cream',
};

function Slide({ children, tone = 'light', id }: { children: React.ReactNode; tone?: SlideTone; id: string }) {
  return (
    <section id={id} className={`w-full md:w-screen md:flex-shrink-0 min-h-screen md:h-screen md:overflow-y-auto flex items-center relative ${TONE_CLASSES[tone]}`}>
      <div className="w-full container mx-auto px-6 py-20 md:py-14">{children}</div>
    </section>
  );
}

function Kicker({ children, tone = 'light' }: { children: React.ReactNode; tone?: SlideTone }) {
  return <p className={`uppercase tracking-[0.3em] text-xs mb-5 ${tone === 'light' ? 'text-editorial-olive' : 'text-editorial-cream/75'}`}>{children}</p>;
}

export default function ProDeck() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isDesktop, setIsDesktop] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [sampleLanguage, setSampleLanguage] = useState<'en' | 'fr'>('en');

  // L'URL (?slide=N) porte la slide affichée : un lien partagé ou un rechargement reste au même endroit.
  const requestedSlide = Number.parseInt(searchParams.get('slide') ?? '1', 10);
  const slide = Number.isFinite(requestedSlide) ? Math.min(TOTAL_SLIDES - 1, Math.max(0, requestedSlide - 1)) : 0;

  const goToSlide = useCallback((index: number) => {
    const target = Math.min(TOTAL_SLIDES - 1, Math.max(0, index));
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set('slide', String(target + 1));
      return next;
    }, { replace: true });
  }, [setSearchParams]);
  const goToNextSlide = useCallback(() => goToSlide(slide + 1), [goToSlide, slide]);
  const goToPreviousSlide = useCallback(() => goToSlide(slide - 1), [goToSlide, slide]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    const syncIsDesktop = () => setIsDesktop(mediaQuery.matches);
    syncIsDesktop();
    mediaQuery.addEventListener('change', syncIsDesktop);
    return () => mediaQuery.removeEventListener('change', syncIsDesktop);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) await (rootRef.current ?? document.documentElement).requestFullscreen();
      else await document.exitFullscreen();
    } catch (error) {
      console.error('ProDeck fullscreen toggle failed:', error);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isDesktop) return;
      if (['ArrowRight', ' ', 'PageDown'].includes(event.key)) { event.preventDefault(); goToNextSlide(); }
      if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); goToPreviousSlide(); }
      if (event.key === 'f' || event.key === 'F') toggleFullscreen();
    };
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isDesktop, goToNextSlide, goToPreviousSlide, toggleFullscreen]);

  const handleTouchStart = (event: React.TouchEvent) => { touchStartX.current = event.touches[0].clientX; };
  const handleTouchEnd = (event: React.TouchEvent) => {
    if (!isDesktop || touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    if (delta < -50) goToNextSlide();
    if (delta > 50) goToPreviousSlide();
    touchStartX.current = null;
  };

  const primaryButtonClass = 'inline-flex items-center justify-center gap-2 px-8 py-4 min-h-[44px] uppercase tracking-[0.2em] text-xs hover:opacity-90';

  return (
    <>
      <Helmet>
        <html lang="en" />
        <title>{isDesktop ? `${slide + 1}/${TOTAL_SLIDES} — ${SLIDE_TITLES[slide]} · Mariable Pro` : 'Mariable Pro — The private cockpit for wedding planners'}</title>
        <meta name="description" content="Mariable Pro: the complete business app for wedding planners, boosted by AI. Planning, budget, guests, seating, D-Day timeline & production book, in English and French. 30-day free trial." />
        <meta name="robots" content="noindex, nofollow" />
        <meta property="og:title" content="Mariable Pro — The private cockpit for wedding planners" />
        <meta property="og:description" content="The complete business app for wedding planners, boosted by AI. 30-day free trial, no card needed." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main ref={rootRef} lang="en" className="bg-editorial-beige text-editorial-noir font-sans" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <div className="md:overflow-hidden md:h-screen md:w-screen">
          <div
            className="flex flex-col md:flex-row md:h-screen transition-transform duration-700 ease-out"
            style={isDesktop ? { transform: `translateX(-${slide * 100}vw)` } : undefined}
          >
            {/* 1 — Cover */}
            <section id="cover" className="w-full md:w-screen md:flex-shrink-0 min-h-screen md:h-screen grid md:grid-cols-2 bg-editorial-noir text-editorial-cream">
              <div className="flex flex-col justify-center px-6 md:px-16 py-20 md:py-14 order-2 md:order-1">
                <Kicker tone="dark">Mariable Pro · For wedding planners & day-of coordinators</Kicker>
                <h1 className="font-serif text-5xl md:text-7xl leading-[1.05] mb-8">The private cockpit behind beautifully run weddings.</h1>
                <p className="text-lg md:text-xl leading-relaxed text-editorial-cream/85 max-w-xl">
                  The complete business app for wedding planners, boosted by AI: from the first planning steps to the wedding day.
                </p>
                <p className="mt-10 uppercase tracking-[0.3em] text-xs text-editorial-olive-light">30-day free trial · No card needed</p>
              </div>
              <img src={heroPlannerPhoto.url} alt="Wedding planner checking her phone in front of a château before the ceremony" className="order-1 md:order-2 w-full h-[60vh] md:h-screen object-cover object-top" />
            </section>

            {/* 2 — The reality */}
            <Slide id="reality">
              <div className="max-w-5xl">
                <Kicker>What wedding planners tell us most often</Kicker>
                <h2 className="font-serif text-4xl md:text-6xl leading-tight mb-10">When nothing is centralised, everything rests on you.</h2>
                <ul className="grid md:grid-cols-2 gap-x-12 gap-y-6">
                  {PAINS.map((pain, index) => (
                    <li key={pain} className="border-t border-editorial-noir/20 pt-4 flex gap-4">
                      <span className="font-serif text-2xl text-editorial-olive tabular-nums" aria-hidden="true">0{index + 1}</span>
                      <span className="text-base md:text-lg leading-relaxed">{pain}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-10 font-serif italic text-xl md:text-2xl">One place, one standard for every wedding: that’s why Mariable Pro exists.</p>
              </div>
            </Slide>

            {/* 3 — One complete workspace, in English and French */}
            <Slide id="workspace" tone="dark">
              <div className="grid md:grid-cols-5 gap-10 md:gap-16 items-center">
                <div className="md:col-span-3">
                  <Kicker tone="dark">One complete workspace · Not only the wedding day</Kicker>
                  <h2 className="font-serif text-4xl md:text-5xl leading-tight mb-8">Every wedding, from the first brief to the last dance, in one place.</h2>
                  <div className="grid sm:grid-cols-2 gap-x-8 gap-y-5">
                    {WORKSPACE_MODULES.map(([title, text]) => (
                      <div key={title} className="border-t border-editorial-cream/30 pt-3">
                        <h3 className="uppercase tracking-[0.2em] text-xs mb-2 text-editorial-olive-light">{title}</h3>
                        <p className="text-sm md:text-base leading-relaxed text-editorial-cream/90">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2 bg-editorial-beige text-editorial-noir p-6 md:p-8">
                  <p className="flex items-center gap-2 uppercase tracking-[0.2em] text-xs text-editorial-olive mb-3"><Languages className="h-4 w-4" aria-hidden="true" /> Bilingual · English & French</p>
                  <h3 className="font-serif text-2xl md:text-3xl leading-snug mb-3">One button switches the app between English and French.</h3>
                  <p className="text-sm md:text-base leading-relaxed mb-5">Made for destination weddings: work in your language, whatever the language of your couples and vendors.</p>
                  <div className="inline-flex border border-editorial-noir" role="group" aria-label="Preview language">
                    {(['en', 'fr'] as const).map((language) => (
                      <button
                        key={language}
                        type="button"
                        onClick={() => setSampleLanguage(language)}
                        aria-pressed={sampleLanguage === language}
                        className={`min-h-[44px] px-5 uppercase tracking-[0.2em] text-xs ${sampleLanguage === language ? 'bg-editorial-noir text-editorial-cream' : 'bg-transparent'}`}
                      >
                        {language}
                      </button>
                    ))}
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-2" data-testid="bilingual-sample">
                    {BILINGUAL_SAMPLE[sampleLanguage].map((label) => (
                      <li key={label} className="bg-white border border-editorial-noir/15 px-3 py-2 text-sm">{label}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Slide>

            {/* 4 — D-Day timeline & Production book */}
            <Slide id="d-day" tone="olive">
              <div className="grid md:grid-cols-5 gap-10 md:gap-16 items-center">
                <div className="md:col-span-3">
                  <Kicker tone="olive">D-Day timeline & Production book</Kicker>
                  <h2 className="font-serif text-4xl md:text-5xl leading-tight mb-8">Your production book in 3 clicks. A live timeline in every pocket.</h2>
                  <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
                    {DDAY_POINTS.map(([title, text]) => (
                      <div key={title} className="border-t border-editorial-cream/30 pt-3">
                        <h3 className="uppercase tracking-[0.2em] text-xs mb-2">{title}</h3>
                        <p className="text-sm md:text-base leading-relaxed text-editorial-cream/90">{text}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-8 text-sm text-editorial-cream/80">Installs from the browser on iPhone and Android, without going through the app stores.</p>
                </div>
                <div className="md:col-span-2 mx-auto w-full max-w-xs bg-editorial-beige text-editorial-noir border-8 border-editorial-noir p-5 shadow-2xl" aria-label="Example of a shared D-Day timeline on mobile">
                  <p className="uppercase tracking-[0.2em] text-[10px] text-editorial-noir/60">Shared D-Day timeline · No app</p>
                  <p className="font-serif text-2xl mt-1">Jeanne & Jean</p>
                  <p className="inline-block bg-editorial-olive text-editorial-cream text-[10px] uppercase tracking-[0.15em] px-2 py-1 mt-2 mb-3">Saturday 17 October</p>
                  <ul className="space-y-1.5">
                    {DDAY_SAMPLE_TIMELINE.map(([time, label], index) => (
                      <li key={time} className={`flex items-center gap-3 px-3 py-2 text-sm border ${index === 1 ? 'border-editorial-olive bg-editorial-olive/10' : 'border-editorial-noir/10 bg-white'}`}>
                        <span className="font-serif tabular-nums">{time}</span>
                        <span className="flex-1">{label}</span>
                        {index === 0 && <Check className="h-4 w-4 text-editorial-olive" aria-label="Done" />}
                        {index === 1 && <span className="bg-editorial-olive text-editorial-cream text-[10px] px-1.5 py-0.5 tracking-widest">NOW</span>}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 uppercase tracking-[0.2em] text-[10px] text-editorial-noir/60">● Updated live</p>
                </div>
              </div>
            </Slide>

            {/* 5 — Collaboration */}
            <Slide id="collaboration">
              <div className="grid md:grid-cols-5 gap-10 md:gap-16 items-center">
                <div className="md:col-span-3">
                  <Kicker>Collaboration with your couples</Kicker>
                  <h2 className="font-serif text-4xl md:text-6xl leading-tight mb-4">You lead. Your couples enjoy.</h2>
                  <p className="text-base md:text-lg leading-relaxed mb-8 max-w-2xl">Invite your couple onto their wedding: it’s free for them, included in your plan. They fill in what belongs to them; your backstage stays yours.</p>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="bg-white/70 border border-editorial-noir/15 p-5">
                      <h3 className="flex items-center gap-2 uppercase tracking-[0.2em] text-xs text-editorial-olive mb-3"><PenLine className="h-4 w-4" aria-hidden="true" /> Shared editing</h3>
                      <ul className="space-y-1.5 text-sm md:text-base">{COUPLE_SHARED.map((item) => <li key={item}>· {item}</li>)}</ul>
                    </div>
                    <div className="bg-editorial-noir text-editorial-cream p-5">
                      <h3 className="flex items-center gap-2 uppercase tracking-[0.2em] text-xs text-editorial-olive-light mb-3"><Lock className="h-4 w-4" aria-hidden="true" /> Strictly in your hands</h3>
                      <ul className="space-y-1.5 text-sm md:text-base">{PLANNER_ONLY.map((item) => <li key={item}>· {item}</li>)}</ul>
                    </div>
                  </div>
                  <p className="mt-6 text-sm text-editorial-noir/70">To show the day to your couple without opening the app, share the view-only link or the PDF.</p>
                </div>
                <img src={collaborationPhoto.url} alt="Newlyweds walking down stone steps between cypress trees by the sea" className="md:col-span-2 w-full h-[26rem] md:h-[36rem] object-cover" loading="lazy" />
              </div>
            </Slide>

            {/* 6 — Example: the seating plan */}
            <Slide id="smart">
              <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
                <img src={seatingPlanShot.url} alt="Mariable Pro seating plan with tables, guests to place and dietary requirements" className="w-full border border-editorial-noir/15 shadow-xl" loading="lazy" />
                <div>
                  <Kicker>One example · The seating plan</Kicker>
                  <h2 className="font-serif text-4xl md:text-5xl leading-tight mb-8">Enter it once. It flows everywhere.</h2>
                  <div className="space-y-5">
                    {SMART_POINTS.map(([title, text]) => (
                      <div key={title} className="border-t border-editorial-noir/20 pt-3">
                        <h3 className="uppercase tracking-[0.2em] text-xs mb-2 text-editorial-olive">{title}</h3>
                        <p className="text-sm md:text-base leading-relaxed">{text}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-8 font-serif italic text-lg md:text-xl">“AI doesn’t replace a wedding planner. It gives her back the evenings she spent in Word.”</p>
                </div>
              </div>
            </Slide>

            {/* 7 — What planners say */}
            <Slide id="voices" tone="dark">
              <Kicker tone="dark">What they say · Over 2,000 users</Kicker>
              <div className="grid md:grid-cols-2 gap-10 md:gap-16">
                {TESTIMONIALS.map(([quote, author]) => (
                  <figure key={author} className="border-t border-editorial-cream/30 pt-6">
                    <blockquote className="font-serif text-2xl md:text-4xl leading-snug">{quote}</blockquote>
                    <figcaption className="mt-6 uppercase tracking-[0.3em] text-xs text-editorial-olive-light">{author}</figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-12 text-base md:text-lg text-editorial-cream/80 max-w-3xl">A work tool, and a showcase: your agency is also listed in the Mariable selection, in front of couples planning a premium wedding.</p>
            </Slide>

            {/* 8 — Pricing */}
            <Slide id="pricing">
              <Kicker>Pricing</Kicker>
              <h2 className="font-serif text-4xl md:text-6xl leading-tight mb-3">One flat subscription. All your weddings.</h2>
              <p className="text-base md:text-lg mb-8 text-editorial-noir/75">Monthly with no commitment, or yearly. Your couples are invited for free.</p>
              <div className="grid md:grid-cols-2 gap-6 max-w-5xl">
                {PLANS.map((plan, index) => (
                  <article key={plan.name} className={`p-7 ${index === 1 ? 'bg-editorial-olive text-editorial-cream' : 'bg-white/70 border border-editorial-noir/15'}`}>
                    <h3 className="font-serif text-2xl mb-3">{plan.name}</h3>
                    <p className="font-serif text-5xl">€{plan.monthly}*<span className="text-base opacity-75"> / month</span></p>
                    <p className="mt-1 text-sm opacity-80">or €{plan.annual}* / year</p>
                    <ul className="mt-5 space-y-2 text-sm md:text-base">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex gap-2"><Check className="h-4 w-4 mt-1 shrink-0" aria-hidden="true" /><span>{feature}</span></li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-2 max-w-5xl">
                <p className="uppercase tracking-[0.2em] text-xs text-editorial-olive">30-day free trial · No card needed</p>
                <p className="text-sm text-editorial-noir/70">Agencies, schools & custom AI projects: on quote.</p>
                <p className="text-sm text-editorial-noir/70">* Prices indicated excluding VAT.</p>
              </div>
            </Slide>

            {/* 9 — Get started */}
            <Slide id="contact" tone="dark">
              <div className="grid md:grid-cols-5 gap-10 md:gap-16 items-center">
                <img src={mathildePortrait.url} alt="Portrait of Mathilde, founder of Mariable" className="md:col-span-2 w-56 h-56 md:w-full md:h-auto md:aspect-square object-cover object-top mx-auto" loading="lazy" />
                <div className="md:col-span-3">
                  <Kicker tone="dark">Next step</Kicker>
                  <h2 className="font-serif text-4xl md:text-6xl leading-tight mb-6">Ready to run your next wedding from one place?</h2>
                  <p className="font-serif italic text-lg md:text-xl leading-relaxed text-editorial-cream/90 mb-2">“Mariable was born from my own wedding. The Pro version was requested by wedding planners. If you want to test it and tell us what’s missing, that’s exactly what we’re looking for.”</p>
                  <p className="uppercase tracking-[0.3em] text-xs text-editorial-olive-light mb-8">Mathilde · Founder of Mariable</p>
                  <div className="flex flex-col sm:flex-row flex-wrap gap-4">
                    <Link to={TRIAL_PATH} className={`${primaryButtonClass} bg-editorial-cream text-editorial-noir`}>
                      Start my 30-day free trial <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={`${primaryButtonClass} border border-editorial-cream`}>
                      <MessageCircle className="h-4 w-4" aria-hidden="true" /> Talk with Mathilde
                    </a>
                    <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Mariable Pro')}`} className={`${primaryButtonClass} border border-editorial-cream/40`}>
                      <Mail className="h-4 w-4" aria-hidden="true" /> E-mail
                    </a>
                  </div>
                  <p className="mt-6 text-sm text-editorial-cream/70">mariableapp.com · {CONTACT_EMAIL}</p>
                </div>
              </div>
            </Slide>
          </div>
        </div>

        {isDesktop && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-editorial-noir/80 text-editorial-cream px-4 py-2 backdrop-blur">
            <button onClick={goToPreviousSlide} disabled={slide === 0} aria-label="Previous slide" className="p-1 disabled:opacity-30"><ChevronLeft className="h-5 w-5" /></button>
            <span className="text-xs tracking-widest tabular-nums">{slide + 1} / {TOTAL_SLIDES}</span>
            <button onClick={goToNextSlide} disabled={slide === TOTAL_SLIDES - 1} aria-label="Next slide" className="p-1 disabled:opacity-30"><ChevronRight className="h-5 w-5" /></button>
            <button onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'} className="p-1 ml-2 border-l border-editorial-cream/30 pl-3">
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </button>
          </div>
        )}
      </main>
    </>
  );
}
