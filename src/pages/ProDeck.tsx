import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Languages, Lock, Mail, Maximize, MessageCircle, Minimize, PenLine } from 'lucide-react';
import heroPlannerPhoto from '@/assets/editorial/wedding-planner-chateau.png.asset.json';
import collaborationPhoto from '@/assets/home/why-mariable-escalier.png.asset.json';
import seatingPlanShot from '@/assets/home/mariable-pro-seating.png.asset.json';
import mathildePortrait from '@/assets/salon/mathilde_portrait_contact.png.asset.json';
import { buildProSupportWhatsAppUrl } from '@/lib/proSupportContact';

// Présentation commerciale Mariable Pro (EN/FR), même moteur de slides que /kitmedia et /salondumariageparis.
const CONTACT_EMAIL = 'mathilde@mariable.fr';
const TRIAL_PATH = '/register-gratuit?type=pro';

const SLIDE_TITLES = ['mariablePro', 'theReality', 'oneCompleteWorkspace', 'dDayTimelineProductionBook', 'collaboration', 'exampleTheSeatingPlan', 'whatPlannersSay', 'pricing', 'getStarted'];
const TOTAL_SLIDES = SLIDE_TITLES.length;

const SOLUTIONS: [string, string][] = [
  ['automaticDepositReminders', 'trackYourPaymentScheduleAndEnableAutomaticEMailRemindersOnEachDueDate'],
  ['liveCoupleCollaboration', 'coEditTheBudgetGuestsAndSeatingPlanWithYourCouplesYourWeddingDayCockpitStays'],
  ['oneSharedUpToDateTimeline', 'centraliseTheWeddingDayInstructionsAndShareALiveConsultationLinkWithYourVendors'],
  ['zeroDoubleEntry', 'importGuestsOnceToFillTheSeatingPlanAssignAccommodationAndKeepDietaryRequirementsTogether'],
];

const WORKSPACE_MODULES: [string, string][] = [
  ['planningRetroplanning', 'overallPlanningAndAnAiAssistedRetroplanningForEachWedding'],
  ['budgetDeposits', 'paymentScheduleDepositsAndEMailRemindersBeforeEachDueDate'],
  ['guestsRsvpMiniSite', 'digitalRsvpDietaryRequirementsAndAGuestPageInYourCoupleSColours'],
  ['seatingAccommodation', 'tablesAndRoomsFilledFromTheSameGuestList'],
  ['vendorsAddressBook', 'vendorTrackingForEachWeddingAndOneAddressBookForYourAgency'],
  ['clientFormsDocuments', 'unlimitedQuestionnairesSummariesAndSharedDocuments'],
];

// Libellés réels de l'app dans les deux langues, pour illustrer le bouton EN/FR.
const BILINGUAL_SAMPLE: Record<'en' | 'fr', string[]> = {
  en: ['Budget', 'Guests', 'Seating plan', 'Accommodation', 'Wedding day'],
  fr: ['Budget', 'Invités', 'Plan de table', 'Hébergements', 'Jour J'],
};

const DDAY_POINTS: [string, string][] = [
  ['oneSourceOfTruth', 'aSingleTimelineSharedByLinkVendorsOpenItOnTheirPhoneNoAccountNoApp'],
  ['aLinkForEachTeamMember', 'theCatererTheDjAndThePhotographerEachSeeTheirOwnCuesAndInstructions'],
  ['liveOnTheDay', 'stepsAndGroupPhotosAreTickedAsTheDayUnfoldsAndEveryoneSeesTheUpdate'],
  ['productionBookInPdf', 'timelineTeamContactsAndDocumentsExportedInACleanBrandedFile'],
];

const DDAY_SAMPLE_TIMELINE: [string, string][] = [
  ['15:30', 'outdoorCeremony'],
  ['16:30', 'cocktailHour'],
  ['19:30', 'grandEntrance'],
  ['20:00', 'dinnerService'],
  ['22:30', 'firstDance'],
  ['23:30', 'cakeFireworks'],
  ['01:00', 'shuttleBackToHotels'],
];

const COUPLE_SHARED = ['budgetPaymentSchedule', 'guestsRsvpMiniSite', 'seatingPlan', 'accommodationDrinks', 'cateringDjMusic', 'ceremonyDocuments'];
const PLANNER_ONLY = ['weddingDayAppDDayTimelineTeamLiveProductionBook', 'addressBookTemplatesCatalogues', 'aiConnector', 'yourOtherWeddings'];

const SMART_POINTS: [string, string][] = [
  ['guestsSeatingRooms', 'oneExcelImportFillsTheGuestListSeatsGuestsAtTheirTableAndAssignsTheirAccommodation'],
  ['aiAssistedPlanning', 'aRetroplanningGeneratedInSecondsTimelineFormattingAndDetectionOfGapsOverlappingTimesVendorWithoutContact'],
  ['aiConnectorPrivateBeta', 'plugChatgptOrClaudeIntoYourMariableWeddingsSoYourAssistantWorksOnYourRealFiles'],
];

const TESTIMONIALS: [string, string][] = [
  ['iSpentALongTimeLookingForAnIntuitiveFairlyPricedToolAndNeverFoundOne', 'weddingPlanner'],
  ['itSBrilliantToBeAssistedByAiInsideAToolBuiltForOurTradeAn', 'weddingPlannerDayOfCoordinator'],
];

const PLANS = [
  {
    name: 'weddingDayCoordination',
    monthly: 16,
    annual: 149,
    features: ['weddingDayMobileAppDDayTimelineProductionBookTeamDocuments', 'guestsDigitalRsvpMiniSite', 'seatingPlanCeremonyPlanning', 'shareLinksPdfExports'],
  },
  {
    name: 'fullPlanning',
    monthly: 27,
    annual: 259,
    features: ['everythingInWeddingDayCoordination', 'overallPlanningAiAssistedRetroplanning', 'budgetDepositsVendorTracking', 'liveCoEditingWithYourCouples'],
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
    <section id={id} className={`w-full md:w-screen md:shrink-0 min-h-screen md:h-screen md:overflow-y-auto flex items-center relative ${TONE_CLASSES[tone]}`}>
      <div className="w-full container mx-auto px-6 py-20 md:py-14">{children}</div>
    </section>
  );
}

function Kicker({ children, tone = 'light' }: { children: React.ReactNode; tone?: SlideTone }) {
  return <p className={`uppercase tracking-[0.3em] text-xs mb-5 ${tone === 'light' ? 'text-editorial-olive' : 'text-editorial-cream/75'}`}>{children}</p>;
}

export default function ProDeck() {
  const [searchParams, setSearchParams] = useSearchParams();
  const presentationLanguage = searchParams.get('lang') === 'fr' ? 'fr' : 'en';
  const { t } = useTranslation('proDeck', { lng: presentationLanguage });
  const setPresentationLanguage = (language: 'en' | 'fr') => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set('lang', language);
      return next;
    }, { replace: true });
  };
  const websiteUrl = presentationLanguage === 'fr' ? 'https://mariable.fr' : 'https://mariableapp.com';
  const whatsappUrl = buildProSupportWhatsAppUrl(presentationLanguage === 'fr'
    ? 'Bonjour Mathilde, je viens de découvrir la présentation Mariable Pro et j’aimerais échanger.'
    : 'Hello Mathilde, I have just seen the Mariable Pro presentation and would love to talk.');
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

  const handleTouchStart = (event: React.TouchEvent) => { touchStartX.current = event.touches[0]?.clientX ?? null; };
  const handleTouchEnd = (event: React.TouchEvent) => {
    if (!isDesktop || touchStartX.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    if (delta < -50) goToNextSlide();
    if (delta > 50) goToPreviousSlide();
    touchStartX.current = null;
  };

  const primaryButtonClass = 'inline-flex items-center justify-center gap-2 px-8 py-4 min-h-[44px] uppercase tracking-[0.2em] text-xs hover:opacity-90';

  return (
    <>
      <Helmet>
        <html lang={presentationLanguage} />
        <title>{isDesktop ? `${slide + 1}/${TOTAL_SLIDES} — ${t(SLIDE_TITLES[slide] ?? '')} · Mariable Pro` : t('mariableProThePrivateCockpitForWeddingPlanners')}</title>
        <meta name="description" content={t('mariableProTheCompleteBusinessAppForWeddingPlannersBoostedByAiPlanningBudgetGuestsSeating')} />
        <meta name="robots" content="noindex, nofollow" />
        <meta property="og:title" content={t('mariableProThePrivateCockpitForWeddingPlanners')} />
        <meta property="og:description" content={t('theCompleteBusinessAppForWeddingPlannersBoostedByAi30DayFreeTrialNoCard')} />
        <meta property="og:type" content="website" />
      </Helmet>

      <main ref={rootRef} lang={presentationLanguage} className="bg-editorial-beige text-editorial-noir font-sans" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <div className="fixed top-4 left-4 right-4 md:top-6 md:left-6 md:right-6 z-50 flex justify-between items-start gap-4 pointer-events-none">
          <a href={`${websiteUrl}/?lang=${presentationLanguage}`} className="pointer-events-auto bg-editorial-noir text-editorial-cream px-4 py-3 min-h-[44px] text-xs uppercase tracking-widest" aria-label={t('visitMariable')}>Mariable <ArrowRight className="inline h-3 w-3 ml-1" aria-hidden="true" /></a>
          <div role="group" aria-label={t('presentationLanguage')} className="pointer-events-auto flex border border-editorial-cream/40 bg-editorial-noir text-editorial-cream">
            {(['en', 'fr'] as const).map((language) => (
              <button key={language} type="button" aria-pressed={presentationLanguage === language} onClick={() => setPresentationLanguage(language)} className={`min-h-[44px] px-4 text-xs uppercase tracking-widest ${presentationLanguage === language ? 'bg-editorial-cream text-editorial-noir' : ''}`}>{language}</button>
            ))}
          </div>
        </div>
        <div className="md:overflow-hidden md:h-screen md:w-screen">
          <div
            className="flex flex-col md:flex-row md:h-screen transition-transform duration-700 ease-out"
            style={isDesktop ? { transform: `translateX(-${slide * 100}vw)` } : undefined}
          >
            {/* 1 — Cover */}
            <section id="cover" className="w-full md:w-screen md:shrink-0 min-h-screen md:h-screen grid md:grid-cols-2 bg-editorial-noir text-editorial-cream">
              <div className="flex flex-col justify-center px-6 md:px-16 py-20 md:py-14 order-2 md:order-1">
                <Kicker tone="dark">{t('mariableProForWeddingPlannersDayOfCoordinators')}</Kicker>
                <h1 className="font-serif text-5xl md:text-7xl leading-[1.05] mb-8">{t('thePrivateCockpitBehindBeautifullyRunWeddings')}</h1>
                <p className="text-lg md:text-xl leading-relaxed text-editorial-cream/85 max-w-xl">
                  {t('theCompleteBusinessAppForWeddingPlannersBoostedByAiFromTheFirstPlanningStepsTo')}
                </p>
                <p className="mt-10 uppercase tracking-[0.3em] text-xs text-editorial-olive-light">{t('30DayFreeTrialNoCardNeeded')}</p>
              </div>
              <img src={heroPlannerPhoto.url} alt={t('weddingPlannerCheckingHerPhoneInFrontOfAChTeauBeforeTheCeremony')} className="order-1 md:order-2 w-full h-[60vh] md:h-screen object-cover object-top" />
            </section>

            {/* 2 — The reality */}
            <Slide id="reality">
              <div className="max-w-5xl">
                <Kicker>{t('lessLogisticsMorePresence')}</Kicker>
                <h2 className="font-serif text-4xl md:text-6xl leading-tight mb-10">{t('everyPerfectWeddingHidesHoursOfInvisibleWork')}</h2>
                <ul className="grid md:grid-cols-2 gap-x-12 gap-y-6">
                  {SOLUTIONS.map(([title, description], index) => (
                    <li key={t(title)} className="border-t border-editorial-noir/20 pt-4 flex gap-4">
                      <span className="font-serif text-2xl text-editorial-olive tabular-nums" aria-hidden="true">0{index + 1}</span>
                      <div><h3 className="font-serif text-xl md:text-2xl mb-2">{t(title)}</h3><p className="text-base md:text-lg leading-relaxed">{t(description)}</p></div>
                    </li>
                  ))}
                </ul>
                <p className="mt-10 font-serif italic text-xl md:text-2xl">{t('spendLessTimeOnLogisticsAndMoreOnTheMomentsThatMatter')}</p>
              </div>
            </Slide>

            {/* 3 — One complete workspace, in English and French */}
            <Slide id="workspace" tone="dark">
              <div className="grid md:grid-cols-5 gap-10 md:gap-16 items-center">
                <div className="md:col-span-3">
                  <Kicker tone="dark">{t('oneCompleteWorkspaceNotOnlyTheWeddingDay')}</Kicker>
                  <h2 className="font-serif text-4xl md:text-5xl leading-tight mb-8">{t('everyWeddingFromTheFirstBriefToTheLastDanceInOnePlace')}</h2>
                  <div className="grid sm:grid-cols-2 gap-x-8 gap-y-5">
                    {WORKSPACE_MODULES.map(([title, text]) => (
                      <div key={t(title)} className="border-t border-editorial-cream/30 pt-3">
                        <h3 className="uppercase tracking-[0.2em] text-xs mb-2 text-editorial-olive-light">{t(title)}</h3>
                        <p className="text-sm md:text-base leading-relaxed text-editorial-cream/90">{t(text)}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2 bg-editorial-beige text-editorial-noir p-6 md:p-8">
                  <p className="flex items-center gap-2 uppercase tracking-[0.2em] text-xs text-editorial-olive mb-3"><Languages className="h-4 w-4" aria-hidden="true" /> {t('bilingualEnglishFrench')}</p>
                  <h3 className="font-serif text-2xl md:text-3xl leading-snug mb-3">{t('oneButtonSwitchesTheAppBetweenEnglishAndFrench')}</h3>
                  <p className="text-sm md:text-base leading-relaxed mb-5">{t('madeForDestinationWeddingsWorkInYourLanguageWhateverTheLanguageOfYourCouplesAndVendors')}</p>
                  <div className="inline-flex border border-editorial-noir" role="group" aria-label={t('previewLanguage')}>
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
                  <Kicker tone="olive">{t('dDayTimelineProductionBook')}</Kicker>
                  <h2 className="font-serif text-4xl md:text-5xl leading-tight mb-8">{t('yourProductionBookIn3ClicksALiveTimelineInEveryPocket')}</h2>
                  <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
                    {DDAY_POINTS.map(([title, text]) => (
                      <div key={t(title)} className="border-t border-editorial-cream/30 pt-3">
                        <h3 className="uppercase tracking-[0.2em] text-xs mb-2">{t(title)}</h3>
                        <p className="text-sm md:text-base leading-relaxed text-editorial-cream/90">{t(text)}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-8 text-sm text-editorial-cream/80">{t('installsFromTheBrowserOnIphoneAndAndroidWithoutGoingThroughTheAppStores')}</p>
                </div>
                <div className="md:col-span-2 mx-auto w-full max-w-xs bg-editorial-beige text-editorial-noir border-8 border-editorial-noir p-5 shadow-2xl" aria-label={t('exampleOfASharedDDayTimelineOnMobile')}>
                  <p className="uppercase tracking-[0.2em] text-[10px] text-editorial-noir/60">{t('sharedDDayTimelineNoApp')}</p>
                  <p className="font-serif text-2xl mt-1">Jeanne & Jean</p>
                  <p className="inline-block bg-editorial-olive text-editorial-cream text-[10px] uppercase tracking-[0.15em] px-2 py-1 mt-2 mb-3">{t('saturday17October')}</p>
                  <ul className="space-y-1.5">
                    {DDAY_SAMPLE_TIMELINE.map(([time, label], index) => (
                      <li key={time} className={`flex items-center gap-3 px-3 py-2 text-sm border ${index === 1 ? 'border-editorial-olive bg-editorial-olive/10' : 'border-editorial-noir/10 bg-white'}`}>
                        <span className="font-serif tabular-nums">{time}</span>
                        <span className="flex-1">{t(label)}</span>
                        {index === 0 && <Check className="h-4 w-4 text-editorial-olive" aria-label={t('done')} />}
                        {index === 1 && <span className="bg-editorial-olive text-editorial-cream text-[10px] px-1.5 py-0.5 tracking-widest">{t('now')}</span>}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 uppercase tracking-[0.2em] text-[10px] text-editorial-noir/60">{t('updatedLive')}</p>
                </div>
              </div>
            </Slide>

            {/* 5 — Collaboration */}
            <Slide id="collaboration">
              <div className="grid md:grid-cols-5 gap-10 md:gap-16 items-center">
                <div className="md:col-span-3">
                  <Kicker>{t('collaborationWithYourCouples')}</Kicker>
                  <h2 className="font-serif text-4xl md:text-6xl leading-tight mb-4">{t('youLeadYourCouplesEnjoy')}</h2>
                  <p className="text-base md:text-lg leading-relaxed mb-8 max-w-2xl">{t('inviteYourCoupleOntoTheirWeddingItSFreeForThemIncludedInYourPlanThey')}</p>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="bg-white/70 border border-editorial-noir/15 p-5">
                      <h3 className="flex items-center gap-2 uppercase tracking-[0.2em] text-xs text-editorial-olive mb-3"><PenLine className="h-4 w-4" aria-hidden="true" /> {t('sharedEditing')}</h3>
                      <ul className="space-y-1.5 text-sm md:text-base">{COUPLE_SHARED.map((item) => <li key={t(item)}>· {t(item)}</li>)}</ul>
                    </div>
                    <div className="bg-editorial-noir text-editorial-cream p-5">
                      <h3 className="flex items-center gap-2 uppercase tracking-[0.2em] text-xs text-editorial-olive-light mb-3"><Lock className="h-4 w-4" aria-hidden="true" /> {t('strictlyInYourHands')}</h3>
                      <ul className="space-y-1.5 text-sm md:text-base">{PLANNER_ONLY.map((item) => <li key={t(item)}>· {t(item)}</li>)}</ul>
                    </div>
                  </div>
                  <p className="mt-6 text-sm text-editorial-noir/70">{t('toShowTheDayToYourCoupleWithoutOpeningTheAppShareTheViewOnlyLink')}</p>
                </div>
                <img src={collaborationPhoto.url} alt={t('newlywedsWalkingDownStoneStepsBetweenCypressTreesByTheSea')} className="md:col-span-2 w-full h-[26rem] md:h-[36rem] object-cover" loading="lazy" />
              </div>
            </Slide>

            {/* 6 — Example: the seating plan */}
            <Slide id="smart">
              <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
                <img src={seatingPlanShot.url} alt={t('mariableProSeatingPlanWithTablesGuestsToPlaceAndDietaryRequirements')} className="w-full border border-editorial-noir/15 shadow-xl" loading="lazy" />
                <div>
                  <Kicker>{t('oneExampleTheSeatingPlan')}</Kicker>
                  <h2 className="font-serif text-4xl md:text-5xl leading-tight mb-8">{t('enterItOnceItFlowsEverywhere')}</h2>
                  <div className="space-y-5">
                    {SMART_POINTS.map(([title, text]) => (
                      <div key={t(title)} className="border-t border-editorial-noir/20 pt-3">
                        <h3 className="uppercase tracking-[0.2em] text-xs mb-2 text-editorial-olive">{t(title)}</h3>
                        <p className="text-sm md:text-base leading-relaxed">{t(text)}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-8 font-serif italic text-lg md:text-xl">{t('aiDoesnTReplaceAWeddingPlannerItGivesHerBackTheEveningsSheSpentIn')}</p>
                </div>
              </div>
            </Slide>

            {/* 7 — What planners say */}
            <Slide id="voices" tone="dark">
              <Kicker tone="dark">{t('whatTheySayOver2000Users')}</Kicker>
              <div className="grid md:grid-cols-2 gap-10 md:gap-16">
                {TESTIMONIALS.map(([quote, author]) => (
                  <figure key={t(author)} className="border-t border-editorial-cream/30 pt-6">
                    <blockquote className="font-serif text-2xl md:text-4xl leading-snug">{t(quote)}</blockquote>
                    <figcaption className="mt-6 uppercase tracking-[0.3em] text-xs text-editorial-olive-light">{t(author)}</figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-12 text-base md:text-lg text-editorial-cream/80 max-w-3xl">{t('aWorkToolAndAShowcaseYourAgencyIsAlsoListedInTheMariableSelectionIn')}</p>
            </Slide>

            {/* 8 — Pricing */}
            <Slide id="pricing">
              <Kicker>{t('pricing')}</Kicker>
              <h2 className="font-serif text-4xl md:text-6xl leading-tight mb-3">{t('oneFlatSubscriptionAllYourWeddings')}</h2>
              <p className="text-base md:text-lg mb-8 text-editorial-noir/75">{t('monthlyWithNoCommitmentOrYearlyYourCouplesAreInvitedForFree')}</p>
              <div className="grid md:grid-cols-2 gap-6 max-w-5xl">
                {PLANS.map((plan, index) => (
                  <article key={t(plan.name)} className={`p-7 ${index === 1 ? 'bg-editorial-olive text-editorial-cream' : 'bg-white/70 border border-editorial-noir/15'}`}>
                    <h3 className="font-serif text-2xl mb-3">{t(plan.name)}</h3>
                    <p className="font-serif text-5xl">€{plan.monthly}*<span className="text-base opacity-75">{t('perMonth')}</span></p>
                    <p className="mt-1 text-sm opacity-80">{t('annualPrice', { amount: plan.annual })}</p>
                    <ul className="mt-5 space-y-2 text-sm md:text-base">
                      {plan.features.map((feature) => (
                        <li key={t(feature)} className="flex gap-2"><Check className="h-4 w-4 mt-1 shrink-0" aria-hidden="true" /><span>{t(feature)}</span></li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-2 max-w-5xl">
                <p className="uppercase tracking-[0.2em] text-xs text-editorial-olive">{t('30DayFreeTrialNoCardNeeded')}</p>
                <p className="text-sm text-editorial-noir/70">{t('agenciesSchoolsCustomAiProjectsOnQuote')}</p>
                <p className="text-sm text-editorial-noir/70">{t('pricesIndicatedExcludingVat')}</p>
              </div>
            </Slide>

            {/* 9 — Get started */}
            <Slide id="contact" tone="dark">
              <div className="grid md:grid-cols-5 gap-10 md:gap-16 items-center">
                <img src={mathildePortrait.url} alt={t('portraitOfMathildeFounderOfMariable')} className="md:col-span-2 w-56 h-56 md:w-full md:h-auto md:aspect-square object-cover object-top mx-auto" loading="lazy" />
                <div className="md:col-span-3">
                  <Kicker tone="dark">{t('nextStep')}</Kicker>
                  <h2 className="font-serif text-4xl md:text-6xl leading-tight mb-6">{t('readyToRunYourNextWeddingFromOnePlace')}</h2>
                  <p className="font-serif italic text-lg md:text-xl leading-relaxed text-editorial-cream/90 mb-2">{t('mariableWasBornFromMyOwnWeddingTheProVersionWasRequestedByWeddingPlannersIf')}</p>
                  <p className="uppercase tracking-[0.3em] text-xs text-editorial-olive-light mb-8">{t('mathildeFounderOfMariable')}</p>
                  <div className="flex flex-col sm:flex-row flex-wrap gap-4">
                    <a href={`${websiteUrl}/pro-solutions?lang=${presentationLanguage}`} className={`${primaryButtonClass} bg-editorial-olive text-editorial-cream`}>
                      {t('discoverProSolutions')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <Link to={`${TRIAL_PATH}&lang=${presentationLanguage}`} className={`${primaryButtonClass} bg-editorial-cream text-editorial-noir`}>
                      {t('startMy30DayFreeTrial')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`${primaryButtonClass} border border-editorial-cream`}>
                      <MessageCircle className="h-4 w-4" aria-hidden="true" /> {t('talkWithMathilde')}
                    </a>
                    <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Mariable Pro')}`} className={`${primaryButtonClass} border border-editorial-cream/40`}>
                      <Mail className="h-4 w-4" aria-hidden="true" /> {t('eMail')}
                    </a>
                  </div>
                  <p className="mt-6 text-sm text-editorial-cream/70">{presentationLanguage === 'fr' ? 'mariable.fr' : 'mariableapp.com'} · {CONTACT_EMAIL}</p>
                </div>
              </div>
            </Slide>
          </div>
        </div>

        {isDesktop && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-editorial-noir/80 text-editorial-cream px-4 py-2 backdrop-blur-sm">
            <button onClick={goToPreviousSlide} disabled={slide === 0} aria-label={t('previousSlide')} className="p-1 disabled:opacity-30"><ChevronLeft className="h-5 w-5" /></button>
            <span className="text-xs tracking-widest tabular-nums">{slide + 1} / {TOTAL_SLIDES}</span>
            <button onClick={goToNextSlide} disabled={slide === TOTAL_SLIDES - 1} aria-label={t('nextSlide')} className="p-1 disabled:opacity-30"><ChevronRight className="h-5 w-5" /></button>
            <button onClick={toggleFullscreen} aria-label={isFullscreen ? t('exitFullScreen') : t('fullScreen')} className="p-1 ml-2 border-l border-editorial-cream/30 pl-3">
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </button>
          </div>
        )}
      </main>
    </>
  );
}
