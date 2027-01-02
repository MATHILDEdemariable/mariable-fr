import React, { useState } from 'react';
import { getRouteApi } from '@tanstack/react-router';
import { Link, useNavigate } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Building2, CalendarHeart, Check, ArrowRight, Eye, EyeOff, Gift, GraduationCap, Lock, PenLine, Play, Trophy, ExternalLink } from 'lucide-react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { PRO_VIDEO_TUTORIALS } from '@/data/proVideoTutorials';
import JourJInteractiveDemo from '@/components/pro/JourJInteractiveDemo';
import { useUserProfile } from '@/hooks/useUserProfile';
import { buildProSupportWhatsAppUrl } from '@/lib/proSupportContact';
import { useProOnboarding } from '@/hooks/useProOnboarding';
import { useWedding } from '@/contexts/WeddingContext';
import { useAuth } from '@/contexts/AuthContext';
import { createDemoWedding, isDemoWedding } from '@/lib/demoWedding';
import { type ProOnboardingStep } from '@/lib/proOnboarding';
import { PRO_WELCOME_EVENT } from '@/components/pro/ProOnboardingWelcome';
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
  const { i18n } = useTranslation('pro');
  const isEnglish = i18n.language.startsWith('en');
  const tr = (fr: string, en: string) => isEnglish ? en : fr;
  const onboarding = useProOnboarding();
  const { isProPremium } = useUserProfile();
  const { user } = useAuth();
  const { weddings, archivedWeddings, currentWedding, selectWedding, refreshWeddings, setWeddingArchived, loading } = useWedding();
  const navigate = useNavigate();
  const search = getRouteApi('/pro/tutoriels').useSearch();
  const space = search.space === 'wedding' || search.mission === 'sample' ? 'wedding' : 'pro';
  const [openingSample, setOpeningSample] = useState(false);
  const [actionError, setActionError] = useState(false);
  const selected = currentWedding ?? weddings.find(isDemoWedding);
  const coupleAccessLabels: Record<CoupleAccessLevel, { label: string; icon: React.ReactNode; className: string }> = {
    edit: { label: tr('Modification partagée', 'Shared editing'), icon: <PenLine className="h-4 w-4" aria-hidden="true" />, className: 'text-primary' },
    simplified: { label: tr('Vue simplifiée (ses tâches)', 'Simplified view (their tasks)'), icon: <Eye className="h-4 w-4" aria-hidden="true" />, className: 'text-foreground' },
    locked: { label: tr('Grisé, non consultable', 'Greyed out, not viewable'), icon: <Lock className="h-4 w-4" aria-hidden="true" />, className: 'text-muted-foreground' },
    hidden: { label: tr('Invisible', 'Hidden'), icon: <EyeOff className="h-4 w-4" aria-hidden="true" />, className: 'text-muted-foreground' },
  };
  const missions: { id: ProOnboardingStep; space: string; title: string; text: string; action: string; href?: string; tip: string }[] = [
    { id: 'agency', space: 'pro', title: tr('Votre agence, votre signature', 'Your agency, your signature'), text: tr('Ajoutez le nom et le logo de votre agence dans les paramètres. Votre logo signera aussi le planning partagé du Jour J.', 'Add your agency name and logo in settings. Your logo will also appear on your shared wedding-day timeline.'), action: tr('Configurer mon agence', 'Set up my agency'), href: '/pro#parametres', tip: tr('Validation automatique : nom et logo enregistrés.', 'Automatically completed when your agency name and logo are saved.') },
    { id: 'sample', space: 'wedding', title: tr('Explorez sans partir de zéro', 'Explore without starting from scratch'), text: tr('Ouvrez le mariage exemple : budget, invités, tables et Jour J sont déjà remplis. Essayez librement dans ce dossier de démonstration.', 'Open the sample wedding: its budget, guests, tables and D-Day timeline are already filled in. Experiment freely in this demo workspace.'), action: tr('Ouvrir le mariage exemple', 'Open the sample wedding'), tip: tr('Ce dossier de démonstration est séparé de vos vrais mariages.', 'This demo workspace is separate from your real weddings.') },
    { id: 'vendors', space: 'pro', title: tr('Vos contacts, une seule fois', 'Your contacts, entered once'), text: tr('Enregistrez un prestataire dans votre carnet d’adresses. Ce carnet appartient à votre agence et se réutilise pour vos mariages.', 'Save a vendor in your address book. It belongs to your agency and can be reused across your weddings.'), action: tr('Ouvrir mon carnet', 'Open my address book'), href: '/pro/carnet-adresses', tip: tr('Validation automatique dès votre premier contact enregistré.', 'Automatically completed when your first contact is saved.') },
    { id: 'guests', space: 'wedding', title: tr('Une liste, tout se synchronise', 'One guest list, everything in sync'), text: tr('Dans le dossier choisi, testez l’import Excel ou le RSVP digital, puis placez un invité à une table. Les invités et le plan de table restent synchronisés ; les hébergements se gèrent dans le même dossier.', 'In the selected workspace, try an Excel import or digital RSVP, then place a guest at a table. Guests and seating stay in sync; accommodation is managed in the same workspace.'), action: tr('Découvrir les invités', 'Explore guests'), href: '/dashboard/rsvp', tip: tr('Après votre essai, cochez la mission. Les données du mariage choisi sont bien modifiées.', 'Tick the mission after trying it. Your actions do change the selected wedding’s data.') },
    { id: 'timeline', space: 'wedding', title: tr('Du planning au production book', 'From timeline to production book'), text: tr('Préparez le déroulé, attribuez les étapes à votre équipe et centralisez les documents dans Mon Jour J. Essayez ci-dessous la vue complète puis la vue DJ : chacun consulte les informations qui le concernent.', 'Prepare the timeline, assign steps to your team and centralise documents in the wedding-day app. Try the full view and DJ view below: each person sees the information relevant to them.'), action: tr('Ouvrir Mon Jour J', 'Open my wedding-day workspace'), href: '/mon-jour-m', tip: tr('La mini-démo ci-dessous ne modifie aucun mariage.', 'The mini-demo below does not change any wedding.') },
    { id: 'sharing', space: 'wedding', title: tr('Partagez les bons accès', 'Share the right access'), text: tr('Le lien Jour J permet de consulter sans compte. Pour organiser ensemble, invitez les mariés sur leur propre compte : ils modifient les modules partagés, mais votre cockpit Mon Jour J reste réservé au pro.', 'The D-Day link lets people view without an account. To plan together, invite the couple to use their own account: they edit shared modules, while your wedding-day cockpit stays pro-only.'), action: tr('Voir les droits de partage', 'View sharing permissions'), href: '#vue-maries', tip: tr('Gratuit pour le couple : accès partagé par votre compte Pro Premium.', 'Free for the couple: access is shared through your Pro Premium account.') },
  ];
  const saveStep = async (step: ProOnboardingStep, checked: boolean) => { setActionError(false); try { await onboarding.save({ step, checked }); } catch { setActionError(true); } };
  const openSample = async () => {
    if (!user || loading || openingSample) return;
    setOpeningSample(true); setActionError(false);
    try {
      const demo = [...weddings, ...archivedWeddings].find(isDemoWedding);
      const id = demo?.id ?? await createDemoWedding(user.id);
      if (demo?.archived_at) await setWeddingArchived(id, false);
      await refreshWeddings(); selectWedding(id);
      await onboarding.save({ step: 'sample', checked: true, welcome_seen: true });
      navigate('/dashboard');
    } catch (error) { console.error('Pro guide sample could not open', error); setActionError(true); }
    finally { setOpeningSample(false); }
  };
  return <DashboardLayout variant="pro">
    <Helmet><title>{tr('Bien démarrer', 'Getting started')} | Mariable Pro</title><meta name="robots" content="noindex" /></Helmet>
    <div className="min-w-0 w-full max-w-5xl mx-auto space-y-8 pb-8">
      <section className="border border-border bg-background p-6 sm:p-9 space-y-5">
        <p className="flex items-center gap-2 text-primary text-xs uppercase tracking-widest"><GraduationCap className="h-4 w-4"/>{tr('Votre parcours de prise en main', 'Your getting-started journey')}</p>
        <h1 className="font-serif text-3xl sm:text-4xl">{tr('Vos premiers pas, en toute simplicité.', 'Your first steps, made simple.')}</h1>
        <p className="text-muted-foreground max-w-2xl">{tr('Six petites missions pour comprendre votre Espace Pro et un dossier mariage. Pas besoin de tout regarder : essayez, cochez, reprenez quand vous voulez.', 'Six short missions to understand your pro space and a wedding workspace. No need to watch everything: try, tick and come back whenever you like.')}</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className="rounded-none min-h-11 h-auto py-3 max-w-full whitespace-normal"><Link to={`/pro/tutoriels?space=${space}`} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4 mr-2"/>{tr('Ouvrir dans un nouvel onglet', 'Open in a new tab')}</Link></Button>
          <Button variant="ghost" className="rounded-none min-h-11 h-auto py-3 max-w-full whitespace-normal" onClick={() => window.dispatchEvent(new Event(PRO_WELCOME_EVENT))}>{tr('Revoir la bienvenue', 'Show welcome again')}</Button>
          <div className="flex items-center gap-1" aria-label={tr('Langue du guide', 'Guide language')}>{['fr', 'en'].map(lang => <Button key={lang} variant={i18n.language.startsWith(lang) ? 'default' : 'outline'} className="rounded-none min-h-11 h-auto py-3 max-w-full whitespace-normal" aria-pressed={i18n.language.startsWith(lang)} onClick={() => void i18n.changeLanguage(lang)}>{lang.toUpperCase()}</Button>)}</div>
        </div>
        <div className="space-y-2" aria-live="polite"><div className="flex justify-between gap-3 text-sm"><span>{tr('Votre progression', 'Your progress')}</span><strong>{onboarding.completed.length}/6 {tr('missions', 'missions')}</strong></div><Progress value={onboarding.completed.length / 6 * 100} aria-label={tr('Progression du parcours', 'Journey progress')} className="h-2 rounded-none"/></div>
        {onboarding.isPending && <p role="status" className="text-sm text-muted-foreground">{tr('Chargement de votre progression…', 'Loading your progress…')}</p>}
        {(onboarding.isError || actionError || onboarding.saveError) && <div role="alert" className="text-destructive text-sm">{tr('Impossible de charger ou sauvegarder. Votre progression reste inchangée.', 'Could not load or save. Your progress has not changed.')} <Button variant="outline" onClick={() => { setActionError(false); void onboarding.refetch(); }}>{tr('Réessayer', 'Try again')}</Button></div>}
        {onboarding.completed.length === 6 && <div role="status" className="flex gap-3 border border-primary/30 bg-primary/10 p-4"><Trophy className="text-primary shrink-0"/><div><p className="font-serif text-xl">{tr('Bravo, vous avez vos repères !', 'You’re ready to make it yours!')}</p><p className="text-sm text-muted-foreground">{tr('Votre guide reste disponible à tout moment. Place à votre prochain mariage.', 'Your guide remains available anytime. On to your next wedding.')}</p><Link to="/pro#mes-mariages" className="text-primary underline inline-flex min-h-11 items-center">{tr('Retrouver mes mariages', 'Back to my weddings')} →</Link></div></div>}
      </section>
      <nav className="grid grid-cols-2 gap-2" aria-label={tr('Les deux espaces', 'The two spaces')}>
        <Link to="/pro/tutoriels?space=pro" aria-current={space === 'pro' ? 'page' : undefined} className={`border p-4 min-h-11 ${space === 'pro' ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-foreground'}`}><Building2 className="h-5 w-5 mb-2"/><span className="font-medium">{tr('Mon Espace Pro', 'My pro space')}</span><span className="block text-xs mt-1">{tr('Mon agence et mes outils réutilisables', 'My agency and reusable tools')}</span></Link>
        <Link to="/pro/tutoriels?space=wedding" aria-current={space === 'wedding' ? 'page' : undefined} className={`border p-4 min-h-11 ${space === 'wedding' ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-foreground'}`}><CalendarHeart className="h-5 w-5 mb-2"/><span className="font-medium">{tr('Un dossier mariage', 'A wedding workspace')}</span><span className="block text-xs mt-1">{tr('Un client, de l’organisation au Jour J', 'One client, from planning to D-Day')}</span></Link>
      </nav>
      <section className="space-y-4" aria-label={tr('Les missions', 'Missions')}>
        <h2 className="font-serif text-2xl">{space === 'pro' ? tr('Les outils de votre agence', 'Your agency’s tools') : tr('De la préparation au Jour J', 'From planning to D-Day')}</h2>
        {space === 'wedding' && <p className="text-sm text-muted-foreground">{selected ? `${tr('Dossier choisi : ', 'Selected workspace: ')}${selected.title}` : tr('Commencez par ouvrir le mariage exemple ou choisissez un mariage dans votre Espace Pro.', 'Start by opening the sample wedding or select a wedding in your pro space.')}</p>}
        {missions.filter(mission => mission.space === space).map(mission => {
          const done = onboarding.completed.includes(mission.id);
          const automatic = (mission.id === 'agency' && onboarding.data?.agencyReady) || (mission.id === 'vendors' && onboarding.data?.hasVendors);
          const index = missions.indexOf(mission) + 1;
          return <article key={mission.id} data-testid={`mission-${mission.id}`} className={`border bg-background p-5 sm:p-6 ${done ? 'border-primary/40' : 'border-border'}`}>
            <div className="flex gap-4"><span className={`flex h-9 w-9 shrink-0 items-center justify-center ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>{done ? <Check className="h-5 w-5"/> : `0${index}`}</span><div className="min-w-0 flex-1 space-y-3"><h3 className="font-serif text-xl sm:text-2xl">{mission.title}</h3><p className="text-sm text-muted-foreground leading-relaxed">{mission.text}</p>
              {mission.id === 'sample' ? <Button className="rounded-none min-h-11 h-auto py-3 max-w-full whitespace-normal" disabled={loading || openingSample || onboarding.saving || !onboarding.isSuccess} onClick={() => void openSample()}>{openingSample ? tr('Ouverture…', 'Opening…') : mission.action}<ArrowRight className="ml-2 h-4 w-4"/></Button> : mission.space === 'wedding' && mission.id !== 'sharing' && !selected ? <Button asChild variant="outline" className="rounded-none min-h-11 h-auto py-3 max-w-full whitespace-normal"><Link to="/pro#mes-mariages">{tr('Choisir un mariage', 'Choose a wedding')}</Link></Button> : <Button asChild variant="outline" className="rounded-none min-h-11 h-auto py-3 max-w-full whitespace-normal"><Link to={mission.href ?? '/pro'} onClick={() => { if (mission.space === 'wedding' && selected && mission.id !== 'sharing') selectWedding(selected.id); }}>{mission.action}<ArrowRight className="ml-2 h-4 w-4"/></Link></Button>}
              {mission.id === 'guests' && selected && <Link to="/dashboard/seating-plan" onClick={() => selectWedding(selected.id)} className="block text-primary underline text-sm min-h-11 content-center">{tr('Essayer le plan de table', 'Try the seating plan')}</Link>}
              {mission.id === 'timeline' && <div className="pt-3"><p className="text-xs uppercase tracking-wider text-primary mb-2">{tr('Mini-démo · données fictives', 'Mini-demo · fictional data')}</p><JourJInteractiveDemo isEnglish={isEnglish}/></div>}
              <p className="text-xs text-muted-foreground">{mission.tip}</p>
              <label className="flex items-center gap-3 min-h-11 text-sm cursor-pointer"><Checkbox checked={done} disabled={!onboarding.isSuccess || onboarding.saving || !!automatic} onCheckedChange={checked => void saveStep(mission.id, checked === true)} aria-label={`${tr('Mission terminée', 'Mission completed')} : ${mission.title}`}/>{automatic ? tr('Validée automatiquement', 'Automatically completed') : tr('J’ai compris / essayé cette étape', 'I understood / tried this step')}</label>
            </div></div>
          </article>;
        })}
      </section>
        <section id="vue-maries" className="space-y-4">
          <h2 className="font-serif text-2xl">{tr('Ce que voient et modifient les mariés invités', 'What invited couples can see and edit')}</h2>
          <div className="flex gap-3 bg-primary text-primary-foreground p-4" role="note">
            <Gift className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm">
              <strong>{tr('Gratuit pour le couple.', 'Free for the couple.')}</strong>{' '}
              {tr('Son accès est partagé par vous, wedding planner en Pro Premium : il n’a rien à payer et aucune offre à souscrire.', 'Their access is shared by you, the wedding planner on Pro Premium: they pay nothing and subscribe to nothing.')}
            </p>
          </div>
          <details className="border border-border bg-background p-4">
            <summary className="cursor-pointer min-h-11 font-medium">{tr("Afficher les droits détaillés par module", "Show detailed permissions by module")}</summary>
          <div data-testid="couple-access-grid">
            <div className="hidden md:grid grid-cols-[1.6fr_1fr_1fr] gap-4 px-4 py-3 bg-muted text-xs font-semibold uppercase tracking-wider text-muted-foreground">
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
                      {row.pro === 'edit' ? <PenLine className="h-4 w-4 text-primary" aria-hidden="true" /> : <Lock className="h-4 w-4 text-primary" aria-hidden="true" />}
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
          </details>
          <p className="text-sm text-muted-foreground">
            {tr('Pour montrer le déroulé du Jour J à vos mariés sans leur ouvrir l’appli, partagez le lien de consultation ou le PDF depuis Mon Jour J.', 'To show the wedding day schedule to your couple without opening the app to them, share the view-only link or the PDF from the wedding day app.')}
          </p>
        </section>

      {isProPremium && <div className="border border-border bg-muted p-5"><p className="font-serif text-xl mb-3">{tr("Une question ? Mathilde vous répond.", "A question? Mathilde will answer you.")}</p><Button asChild className="rounded-none min-h-11 h-auto py-3 max-w-full whitespace-normal"><a href={buildProSupportWhatsAppUrl(tr("Bonjour Mathilde, j’ai une question sur le guide Mariable Pro.", "Hello Mathilde, I have a question about the Mariable Pro guide."))} target="_blank" rel="noopener noreferrer">{tr("Support WhatsApp", "WhatsApp support")}</a></Button></div>}
      <details className="border border-border bg-background p-5"><summary className="font-serif text-xl cursor-pointer min-h-11">{tr('Vidéos détaillées — FR uniquement (bonus)', 'Detailed videos — French only (bonus)')}</summary><p className="text-sm text-muted-foreground my-4">{tr('Facultatif : le parcours ci-dessus fonctionne sans vidéo, en français et en anglais.', 'Optional: the journey above works without video, in both French and English.')}</p><div className="grid gap-3 sm:grid-cols-2">{PRO_VIDEO_TUTORIALS.map(video => <a key={video.number} href={video.loomUrl} target="_blank" rel="noopener noreferrer" className="border border-border p-4 flex items-center gap-3 min-h-11 hover:border-primary"><Play className="h-5 w-5 shrink-0 text-primary"/><span className="text-sm">{video.number} · {video.title}</span></a>)}</div></details>
    </div>
  </DashboardLayout>;
};
export default Tutoriels;
