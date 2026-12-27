import React from 'react';
import { Link } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { AlertTriangle, CalendarHeart, Eye, EyeOff, Gift, GraduationCap, Library, Lock, MessageCircle, PenLine, Play, Users } from 'lucide-react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { PRO_VIDEO_TUTORIALS } from '@/data/proVideoTutorials';
import { useUserProfile } from '@/hooks/useUserProfile';
import { buildProSupportWhatsAppUrl } from '@/lib/proSupportContact';

type CoupleAccessLevel = 'edit' | 'simplified' | 'locked' | 'hidden';

// Grille des droits : reflète les règles d'accès appliquées en base pour un couple invité par son wedding planner.
const COUPLE_ACCESS_ROWS: { fr: string; en: string; pro: 'edit' | 'private'; couple: CoupleAccessLevel }[] = [
  { fr: 'Budget (dépenses, échéances, paiements)', en: 'Budget (expenses, instalments, payments)', pro: 'edit', couple: 'edit' },
  { fr: 'Invités & RSVP (liste, réponses, régimes)', en: 'Guests & RSVP (list, replies, diets)', pro: 'edit', couple: 'edit' },
  { fr: 'Mini-site des mariés (textes, cagnotte, infos)', en: 'Couple’s mini-site (texts, gift fund, info)', pro: 'edit', couple: 'edit' },
  { fr: 'Plan de table (tables, placement, export)', en: 'Seating plan (tables, placement, export)', pro: 'edit', couple: 'edit' },
  { fr: 'Hébergements & Boissons', en: 'Accommodation & Drinks', pro: 'edit', couple: 'edit' },
  { fr: 'Traiteur & DJ / Musique', en: 'Catering & DJ / Music', pro: 'edit', couple: 'edit' },
  { fr: 'Cérémonie & Mairie', en: 'Ceremony & Town hall', pro: 'edit', couple: 'edit' },
  { fr: 'Documents du mariage', en: 'Wedding documents', pro: 'edit', couple: 'edit' },
  { fr: 'Rétroplanning & Checklist', en: 'Timeline & Checklist', pro: 'edit', couple: 'simplified' },
  { fr: 'Appli Mon Jour J (timeline D-Day, équipe, conducteur)', en: 'Wedding day app (D-Day timeline, team, live run sheet)', pro: 'edit', couple: 'locked' },
  { fr: 'Carnet d’adresses, modèles & catalogues', en: 'Address book, templates & catalogues', pro: 'private', couple: 'hidden' },
  { fr: 'Connecteur IA', en: 'AI connector', pro: 'private', couple: 'hidden' },
  { fr: 'Autres mariages de l’agence', en: 'Your other weddings', pro: 'private', couple: 'hidden' },
];

const Tutoriels: React.FC = () => {
  const { t, i18n } = useTranslation('pro');
  const { isProPremium } = useUserProfile();
  const isEnglish = !!i18n.language?.startsWith('en');
  const tr = (frText: string, enText: string) => (isEnglish ? enText : frText);

  const coupleAccessLabels: Record<CoupleAccessLevel, { label: string; icon: React.ReactNode; className: string }> = {
    edit: { label: tr('Modification partagée', 'Shared editing'), icon: <PenLine className="h-4 w-4" aria-hidden="true" />, className: 'text-wedding-olive' },
    simplified: { label: tr('Vue simplifiée (ses tâches)', 'Simplified view (their tasks)'), icon: <Eye className="h-4 w-4" aria-hidden="true" />, className: 'text-foreground' },
    locked: { label: tr('Grisé, non consultable', 'Greyed out, not viewable'), icon: <Lock className="h-4 w-4" aria-hidden="true" />, className: 'text-muted-foreground' },
    hidden: { label: tr('Invisible', 'Hidden'), icon: <EyeOff className="h-4 w-4" aria-hidden="true" />, className: 'text-muted-foreground' },
  };

  const anchors = [
    { href: '#videos', label: tr('Tutoriels vidéo', 'Video tutorials') },
    { href: '#niveaux', label: t('tutorial.levelsTitle') },
    { href: '#clients', label: tr('Travailler avec vos clients', 'Working with your clients') },
    { href: '#vue-maries', label: tr('Ce que voient les mariés', 'What the couple sees') },
    { href: '#routine', label: t('tutorial.routineTitle') },
  ];
  const sectionClass = 'scroll-mt-28 space-y-4';
  const cardClass = 'bg-background border border-border p-5';

  return (
    <DashboardLayout variant="pro">
      <Helmet>
        <title>{tr('Tutoriels', 'Tutorials')} | Mariable Pro</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="space-y-10 max-w-5xl">
        <header className="space-y-3">
          <h1 className="font-serif text-3xl font-bold flex items-center gap-3">
            <GraduationCap className="h-7 w-7 text-wedding-olive" aria-hidden="true" />
            {tr('Tutoriels', 'Tutorials')}
          </h1>
          <p className="text-muted-foreground max-w-2xl">{t('tutorial.intro')}</p>
          <nav aria-label={tr('Sommaire', 'Contents')} className="flex flex-wrap gap-2 pt-1">
            {anchors.map((anchor) => (
              <a key={anchor.href} href={anchor.href} className="inline-flex items-center min-h-[44px] px-3 border border-border bg-background text-sm hover:border-wedding-olive hover:text-wedding-olive">
                {anchor.label}
              </a>
            ))}
          </nav>
        </header>

        <section id="videos" className={sectionClass}>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-2xl">{tr('Tutoriels vidéo', 'Video tutorials')}</h2>
            <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold bg-wedding-olive text-white">
              {tr('Vidéos en français', 'Videos in French — sorry, English coming soon')}
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {PRO_VIDEO_TUTORIALS.map((video) => (
              <a key={video.number} href={video.loomUrl} target="_blank" rel="noopener noreferrer" className={`${cardClass} group flex flex-col gap-3 hover:border-wedding-olive`}>
                <span className="flex items-start justify-between gap-3">
                  <span>
                    <span className="block text-xs tracking-widest text-wedding-olive">{video.number}</span>
                    <span className="block font-serif text-xl text-foreground">{video.title}</span>
                  </span>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-wedding-olive text-white group-hover:bg-wedding-olive/90">
                    <Play className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>
                <span className="text-sm text-muted-foreground">{video.text}</span>
                <span className="flex flex-wrap gap-2">
                  {video.items.map((item) => (
                    <span key={item} className="px-2 py-1 text-xs bg-[#F8F5EF] text-foreground">{item}</span>
                  ))}
                </span>
              </a>
            ))}
          </div>
        </section>

        <section id="niveaux" className={sectionClass}>
          <h2 className="font-serif text-2xl">{t('tutorial.levelsTitle')}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className={cardClass}>
              <CalendarHeart className="h-6 w-6 text-wedding-olive" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-xl">{t('tutorial.level1Title')}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t('tutorial.level1')}</p>
              <Button asChild variant="outline" className="mt-4 rounded-none min-h-[44px]"><Link to="/pro#mes-mariages">{t('nav.weddings')}</Link></Button>
            </div>
            <div className={cardClass}>
              <Library className="h-6 w-6 text-wedding-olive" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-xl">{t('tutorial.level2Title')}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t('tutorial.level2')}</p>
              <Button asChild variant="outline" className="mt-4 rounded-none min-h-[44px]"><Link to="/pro/carnet-adresses">{t('nav.addressBook')}</Link></Button>
            </div>
          </div>
        </section>

        <section id="clients" className={sectionClass}>
          <h2 className="font-serif text-2xl">{t('tutorial.modesTitle')}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className={cardClass}>
              <Eye className="h-6 w-6 text-wedding-olive" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-xl">{t('tutorial.shareTitle')}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t('tutorial.share')}</p>
            </div>
            <div className={cardClass}>
              <Users className="h-6 w-6 text-wedding-olive" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-xl">{t('tutorial.collabTitle')}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t('tutorial.collab')}</p>
            </div>
          </div>
          <div className="flex gap-3 border border-wedding-olive bg-wedding-olive/10 p-4" role="note">
            <AlertTriangle className="h-5 w-5 text-wedding-olive shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-medium text-foreground">{t('tutorial.warningTitle')}</p>
              <p className="text-sm text-muted-foreground">{t('tutorial.warning')}</p>
            </div>
          </div>
        </section>

        <section id="vue-maries" className={sectionClass}>
          <h2 className="font-serif text-2xl">{tr('Ce que voient et modifient les mariés invités', 'What invited couples can see and edit')}</h2>
          <div className="flex gap-3 bg-wedding-olive text-white p-4" role="note">
            <Gift className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm">
              <strong>{tr('Gratuit pour le couple.', 'Free for the couple.')}</strong>{' '}
              {tr('Son accès est partagé par vous, wedding planner en Pro Premium : il n’a rien à payer et aucune offre à souscrire.', 'Their access is shared by you, the wedding planner on Pro Premium: they pay nothing and subscribe to nothing.')}
            </p>
          </div>
          <div className="border border-border bg-background" data-testid="couple-access-grid">
            <div className="hidden md:grid grid-cols-[1.6fr_1fr_1fr] gap-4 px-4 py-3 bg-[#F8F5EF] text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>{tr('Module', 'Module')}</span>
              <span>{tr('Wedding planner', 'Wedding planner')}</span>
              <span>{tr('Couple invité', 'Invited couple')}</span>
            </div>
            <ul>
              {COUPLE_ACCESS_ROWS.map((row) => {
                const coupleAccess = coupleAccessLabels[row.couple];
                return (
                  <li key={row.fr} className="grid gap-2 md:grid-cols-[1.6fr_1fr_1fr] md:gap-4 px-4 py-3 border-t border-border text-sm md:items-center">
                    <span className="font-medium text-foreground">{isEnglish ? row.en : row.fr}</span>
                    <span className="flex items-center gap-2 text-foreground">
                      {row.pro === 'edit' ? <PenLine className="h-4 w-4 text-wedding-olive" aria-hidden="true" /> : <Lock className="h-4 w-4 text-wedding-olive" aria-hidden="true" />}
                      <span><span className="md:hidden text-muted-foreground">{tr('Vous : ', 'You: ')}</span>{row.pro === 'edit' ? tr('Modification complète', 'Full editing') : tr('Privé, réservé au pro', 'Private, pro only')}</span>
                    </span>
                    <span className={`flex items-center gap-2 ${coupleAccess.className}`}>
                      {coupleAccess.icon}
                      <span><span className="md:hidden text-muted-foreground">{tr('Couple : ', 'Couple: ')}</span>{coupleAccess.label}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="text-sm text-muted-foreground">
            {tr('Pour montrer le déroulé du Jour J à vos mariés sans leur ouvrir l’appli, partagez le lien de consultation ou le PDF depuis Mon Jour J.', 'To show the wedding day schedule to your couple without opening the app to them, share the view-only link or the PDF from the wedding day app.')}
          </p>
        </section>

        <section id="routine" className={sectionClass}>
          <h2 className="font-serif text-2xl">{t('tutorial.routineTitle')}</h2>
          <ol className="space-y-2">
            {['routine1', 'routine2', 'routine3', 'routine4', 'routine5'].map((stepKey, index) => (
              <li key={stepKey} className="flex gap-3 bg-background border border-border p-4 text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-wedding-olive text-white text-xs font-semibold">{index + 1}</span>
                <span className="text-foreground">{t(`tutorial.${stepKey}`)}</span>
              </li>
            ))}
          </ol>
        </section>

        {isProPremium && <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-[#F8F5EF] p-5">
          <p className="font-serif text-lg">{tr('Une question ? Mathilde vous répond.', 'A question? Mathilde will answer you.')}</p>
          <Button asChild className="rounded-none min-h-[44px] bg-wedding-olive hover:bg-wedding-olive/90 text-white">
            <a href={buildProSupportWhatsAppUrl(tr('Bonjour Mathilde, j’ai une question sur les tutoriels Mariable Pro.', 'Hello Mathilde, I have a question about the Mariable Pro tutorials.'))} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4 mr-2" aria-hidden="true" />{tr('Support WhatsApp', 'WhatsApp support')}
            </a>
          </Button>
        </div>}
      </div>
    </DashboardLayout>
  );
};

export default Tutoriels;
