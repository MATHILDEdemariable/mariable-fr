import React, { useEffect, useState } from 'react';
import { useNavigate } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Plus, CalendarDays, MapPin, Users, ArrowRight, Building2, Crown, Save, Pencil, Archive, RotateCcw, GraduationCap, BookUser, Settings, Sparkles, Smartphone, Eye, EyeOff, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { useWedding, type Wedding } from '@/contexts/WeddingContext';
import NouveauMariageDialog from '@/components/pro/NouveauMariageDialog';
import ModifierMariageDialog from '@/components/pro/ModifierMariageDialog';
import { openProTutorial } from '@/components/pro/ProSupportHost';
import { buildProSupportWhatsAppUrl } from '@/lib/proSupportContact';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ProSeasonOverview from '@/components/pro/ProSeasonOverview';
import ProFeuilleDeRoute from '@/components/pro/ProFeuilleDeRoute';
import ProOnboardingBanner from '@/components/pro/ProOnboardingBanner';
import { useProOnboarding } from '@/hooks/useProOnboarding';
import ProCoupleActivity from '@/components/pro/ProCoupleActivity';
import proHeroPhoto from '@/assets/editorial/couple-rires-chateau.png.asset.json';
import ProTrialGate from '@/components/pro/ProTrialGate';
import FicheGuidePrompt from '@/components/pro/FicheGuidePrompt';
import { createDemoWedding, getClientWeddings, isDemoWedding } from '@/lib/demoWedding';
import { useAuth } from '@/contexts/AuthContext';

interface ProProfileForm {
  first_name: string;
  last_name: string;
  company_name: string;
  company_logo_url: string;
  phone: string;
  city: string;
}

const emptyForm: ProProfileForm = {
  first_name: '',
  last_name: '',
  company_name: '',
  company_logo_url: '',
  phone: '',
  city: '',
};

const MesMariages: React.FC = () => {
  const navigate = useNavigate();
  const onboarding = useProOnboarding();
  const { toast } = useToast();
  const { t, i18n } = useTranslation('pro');
  const {
    weddings,
    archivedWeddings,
    loading,
    selectWedding,
    canCreateMoreWeddings,
    accountType,
    setWeddingArchived,
    refreshWeddings,
  } = useWedding();
  const { user } = useAuth();
  const [creatingDemo, setCreatingDemo] = useState(false);
  const [demoVisible, setDemoVisible] = useState(true);
  const demoVisibilityKey = user ? `mariable_demo_visible_${user.id}` : null;

  useEffect(() => {
    if (!demoVisibilityKey) return;
    setDemoVisible(localStorage.getItem(demoVisibilityKey) !== 'hidden');
  }, [demoVisibilityKey]);

  const handleToggleDemoVisibility = () => {
    setDemoVisible((current) => {
      const next = !current;
      if (demoVisibilityKey) localStorage.setItem(demoVisibilityKey, next ? 'visible' : 'hidden');
      return next;
    });
  };

  const handleCreateDemo = async () => {
    if (!user || creatingDemo) return;
    setCreatingDemo(true);
    try {
      const existingDemo = [...weddings, ...archivedWeddings].find(isDemoWedding);
      const demoId = existingDemo?.id ?? await createDemoWedding(user.id);
      if (existingDemo?.archived_at) await setWeddingArchived(existingDemo.id, false);
      await refreshWeddings?.();
      selectWedding(demoId);
      setDemoVisible(true);
      if (demoVisibilityKey) localStorage.setItem(demoVisibilityKey, 'visible');
      toast({ title: i18n.language?.startsWith('en') ? 'Sample wedding ready' : 'Mariage exemple prêt', description: i18n.language?.startsWith('en') ? 'Explore the day-of timeline, vendors, seating and budget.' : 'Découvrez le déroulé Jour J, les prestataires, le plan de table et le budget.' });
    } catch (error) {
      console.error('❌ handleCreateDemo failed:', error);
      toast({ title: 'Erreur', description: 'Impossible de créer le mariage exemple.', variant: 'destructive' });
    } finally {
      setCreatingDemo(false);
    }
  };
  // Chaque compte Pro reçoit une seule démo, y compris s'il a déjà de vrais mariages.
  useEffect(() => {
    if (loading || !user || accountType !== 'b2b') return;
    if ([...weddings, ...archivedWeddings].some(isDemoWedding)) return;
    const flagKey = `mariable_demo_wedding_${user.id}`;
    if (localStorage.getItem(flagKey)) return;
    localStorage.setItem(flagKey, '1');
    handleCreateDemo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user, accountType, weddings.length, archivedWeddings.length]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWedding, setEditingWedding] = useState<Wedding | null>(null);
  const [form, setForm] = useState<ProProfileForm>(emptyForm);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isProPremium, setIsProPremium] = useState(false);

  // Retour de Stripe après souscription Pro
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') !== 'success') return;
    toast({
      title: isEnglish ? 'Subscription confirmed' : 'Abonnement confirmé',
      description: isEnglish ? 'Your Mariable Pro plan is now active.' : 'Votre formule Mariable Pro est désormais active.',
    });
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  }, []);

  useEffect(() => {
    const openSettingsFromHash = () => {
      if (window.location.hash === '#mon-offre') {
        navigate('/pro/abonnement', { replace: true });
        return;
      }
      if (['#parametres', '#mes-informations'].includes(window.location.hash)) setSettingsOpen(true);
    };
    openSettingsFromHash();
    window.addEventListener('hashchange', openSettingsFromHash);
    return () => window.removeEventListener('hashchange', openSettingsFromHash);
  }, []);

  // À la fermeture, on retire le hash pour qu'un nouveau clic rouvre la fenêtre
  useEffect(() => {
    if (!settingsOpen && ['#parametres', '#mes-informations'].includes(window.location.hash)) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, [settingsOpen]);

  useEffect(() => {
    const loadPremiumStatus = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data, error } = await supabase.rpc('is_user_premium', { user_uuid: user.id });
        if (error) throw error;
        setIsProPremium(!!data);
      } catch (error) {
        console.error('❌ EspacePro: statut premium illisible', error);
      }
    };
    loadPremiumStatus();
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await (supabase as any)
          .from('profiles')
          .select('first_name, last_name, company_name, company_logo_url, phone, city')
          .eq('id', user.id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setForm({
            first_name: data.first_name ?? '',
            last_name: data.last_name ?? '',
            company_name: data.company_name ?? '',
            company_logo_url: data.company_logo_url ?? '',
            phone: data.phone ?? '',
            city: data.city ?? '',
          });
        }
      } catch (error) {
        console.error('❌ EspacePro: profil illisible', error);
      } finally {
        setProfileLoaded(true);
      }
    };

    loadProfile();
  }, []);

  const handleOpenWedding = (weddingId: string, targetPath = '/dashboard') => {
    selectWedding(weddingId);
    navigate(targetPath);
  };

  const handleArchive = async (weddingId: string, archived: boolean) => {
    if (archived && !window.confirm(t('weddings.archiveConfirm'))) return;
    try {
      await setWeddingArchived(weddingId, archived);
      toast({ title: archived ? t('weddings.archiveDone') : t('weddings.restoreDone') });
    } catch (error) {
      console.error('❌ EspacePro: archivage impossible', error);
      toast({ title: t('weddings.archiveError'), variant: 'destructive' });
    }
  };

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setSavingProfile(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Utilisateur non authentifié');

      const { error } = await (supabase as any)
        .from('profiles')
        .update({
          first_name: form.first_name.trim() || null,
          last_name: form.last_name.trim() || null,
          company_name: form.company_name.trim() || null,
          company_logo_url: form.company_logo_url || null,
          phone: form.phone.trim() || null,
          city: form.city.trim() || null,
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({ title: t('profile.saved') });
    } catch (error) {
      console.error('❌ EspacePro: enregistrement impossible', error);
      toast({
        title: t('profile.saveErrorTitle'),
        description: t('profile.saveErrorDesc'),
        variant: 'destructive',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // Logo de l'agence : signe les feuilles Jour J partagées (distinct de la photo portrait de la fiche)
  const saveCompanyLogo = async (logoUrl: string | null) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Utilisateur non authentifié');
    const { error } = await (supabase as any).from('profiles').update({ company_logo_url: logoUrl }).eq('id', user.id);
    if (error) throw error;
    setForm((previous) => ({ ...previous, company_logo_url: logoUrl ?? '' }));
  };

  const handleCompanyLogoUpload = async (file: File | undefined) => {
    if (!file) return;
    const english = i18n.language?.startsWith('en');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5_000_000) {
      toast({ title: english ? 'PNG, JPG or WebP image required (5 MB max)' : 'Image PNG, JPG ou WebP requise (5 Mo max)', variant: 'destructive' });
      return;
    }
    setUploadingLogo(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Utilisateur non authentifié');
      const logoPath = `guide/${user.id}/logo-${Date.now()}.${file.name.split('.').pop() || 'png'}`;
      const { error } = await supabase.storage.from('prestataires-photos').upload(logoPath, file, { upsert: false });
      if (error) throw error;
      await saveCompanyLogo(supabase.storage.from('prestataires-photos').getPublicUrl(logoPath).data.publicUrl);
      toast({ title: english ? 'Logo saved' : 'Logo enregistré' });
    } catch (error) {
      console.error('❌ EspacePro: envoi du logo impossible', error);
      toast({ title: english ? 'Logo upload failed' : 'Envoi du logo impossible', variant: 'destructive' });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCompanyLogoRemove = async () => {
    try {
      await saveCompanyLogo(null);
    } catch (error) {
      console.error('❌ EspacePro: suppression du logo impossible', error);
      toast({ title: i18n.language?.startsWith('en') ? 'Logo could not be removed' : 'Suppression du logo impossible', variant: 'destructive' });
    }
  };

  const isProfileIncomplete =
    profileLoaded && (!form.first_name.trim() || !form.last_name.trim() || !form.company_name.trim());

  const isEnglish = i18n.language?.startsWith('en');
  const dateLocale = isEnglish ? 'en-GB' : 'fr-FR';
  const demoWedding = weddings.find(isDemoWedding) ?? null;
  const clientWeddings = getClientWeddings(weddings);
  const clientArchivedWeddings = getClientWeddings(archivedWeddings);
  const visibleWeddings = demoVisible && demoWedding ? [demoWedding, ...clientWeddings] : clientWeddings;
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);
  const getDaysUntil = (date: string | null | undefined) =>
    date ? Math.ceil((new Date(date).getTime() - todayDate.getTime()) / 86400000) : null;


  const toolboxItems = [
    {
      icon: MessageCircle,
      title: isEnglish ? 'WhatsApp support' : 'Support WhatsApp',
      text: isEnglish ? 'Write to Mathilde directly' : 'Écrire directement à Mathilde',
      onClick: () => window.open(buildProSupportWhatsAppUrl(isEnglish ? 'Hello Mathilde, I have a question about my Mariable pro space.' : 'Bonjour Mathilde, j’ai une question sur mon espace pro Mariable.'), '_blank', 'noopener,noreferrer'),
    },
    {
      icon: Crown,
      title: isEnglish ? 'My subscription' : 'Mon abonnement',
      text: isEnglish ? 'Plans, payment & invoices' : 'Formules, paiement & facture',
      onClick: () => navigate('/pro/abonnement'),
    },
    {
      icon: GraduationCap,
      title: isEnglish ? 'Getting started' : 'Bien démarrer',
      text: isEnglish ? 'Six short guided missions' : 'Six petites missions guidées',
      onClick: openProTutorial,
    },
    {
      icon: BookUser,
      title: t('nav.addressBook'),
      text: isEnglish ? 'Your trusted vendors' : 'Vos prestataires de confiance',
      onClick: () => navigate('/pro/carnet-adresses'),
    },
    {
      icon: Settings,
      title: isEnglish ? 'Account settings' : 'Paramètres du compte',
      text: isEnglish ? 'Agency details' : 'Coordonnées de votre agence',
      onClick: () => setSettingsOpen(true),
    },
    {
      icon: Sparkles,
      title: isEnglish ? 'AI white paper' : 'Livre blanc IA',
      text: isEnglish ? 'Save 2 to 4 hours a week with AI' : 'Gagner 2 à 4 h par semaine avec l’IA',
      onClick: () => navigate('/pro/ia-organisation-mariage'),
    },
  ];
  const installSteps = {
    ios: isEnglish
      ? ['Open mariable.fr in Safari', 'Tap the Share icon', 'Choose “Add to Home Screen”', 'Tap “Add”']
      : ['Ouvrez mariable.fr dans Safari', 'Touchez l’icône Partager', 'Choisissez « Sur l’écran d’accueil »', 'Touchez « Ajouter »'],
    android: isEnglish
      ? ['Open mariable.fr in Chrome', 'Tap the 3-dot menu', 'Choose “Add to Home screen” or “Install app”', 'Confirm']
      : ['Ouvrez mariable.fr dans Chrome', 'Touchez le menu 3 points', 'Choisissez « Ajouter à l’écran d’accueil » ou « Installer »', 'Confirmez'],
  };

  return (
    <DashboardLayout variant="pro">
      {(onboarding.data?.banner_dismissed || onboarding.completed.length === 6) && <FicheGuidePrompt />}
      <Helmet>
        <title>{t('meta.title')}</title>
        <meta name="description" content={t('meta.description')} />
      </Helmet>

      <ProTrialGate>
      <div className="max-w-5xl mx-auto space-y-8">
        <ProOnboardingBanner />
        {/* En-tête éditorial */}
        <header id="aujourdhui" className="relative overflow-hidden min-h-[300px] flex items-end scroll-mt-32">
          <img src={proHeroPhoto.url} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-[center_40%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-editorial-noir/85 via-editorial-noir/50 to-editorial-noir/5" aria-hidden="true" />
          <div className="relative p-6 md:p-10 text-editorial-beige">
            <div className="flex flex-wrap items-center gap-3">
              <Badge className="rounded-none bg-wedding-olive text-background hover:bg-wedding-olive/90">
                <Building2 className="h-3 w-3 mr-1" />
                {t('header.badge')}
              </Badge>
              <a href="/pro/abonnement" className="text-xs font-semibold uppercase tracking-wider border border-editorial-beige/50 px-2 py-0.5 hover:bg-editorial-beige/10">
                <Crown className="inline h-3 w-3 mr-1" />
                {isEnglish ? 'My subscription' : 'Mon abonnement'}
              </a>
              <span className="text-xs uppercase tracking-widest opacity-80">
                {todayDate.toLocaleDateString(dateLocale, { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
            </div>
            <h1 className="mt-4 font-serif text-4xl md:text-5xl">
              {form.first_name
                ? (isEnglish ? `Hello ${form.first_name}` : `Bonjour ${form.first_name}`)
                : t('header.title')}
            </h1>
            <p className="mt-2 opacity-90 max-w-xl">
              {form.company_name ? `${form.company_name} · ` : ''}
              {isEnglish
                ? `${clientWeddings.length} wedding${clientWeddings.length > 1 ? 's' : ''} under your coordination. Here is your day.`
                : `${clientWeddings.length} mariage${clientWeddings.length > 1 ? 's' : ''} en cours. Voici votre feuille de route du jour.`}
            </p>
          </div>
        </header>

        {isProfileIncomplete && (
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="w-full text-left border border-l-4 border-l-wedding-olive border-border bg-background p-4 text-sm text-muted-foreground hover:text-foreground"
          >
            {t('header.incompleteProfile')} →
          </button>
        )}

        {!loading && <ProCoupleActivity weddings={clientWeddings} onOpenWedding={handleOpenWedding} />}
        {!loading && <ProFeuilleDeRoute weddings={clientWeddings} onOpenWedding={handleOpenWedding} />}

        {/* Mes mariages */}
        <section id="mes-mariages" className="scroll-mt-32">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h2 className="font-serif text-2xl text-foreground">{t('weddings.title')}</h2>
            <Button
              onClick={() => setDialogOpen(true)}
              disabled={!canCreateMoreWeddings && clientWeddings.length > 0}
              className="rounded-none"
            >
              <Plus className="h-4 w-4 mr-2" />
              {t('weddings.create')}
            </Button>
          </div>

          {accountType === 'b2b' && !canCreateMoreWeddings && clientWeddings.length > 0 && (
            <div className="mb-4 border border-border bg-background p-4 text-sm text-muted-foreground">
              {t('weddings.limit')}{' '}
              <button className="underline" onClick={() => navigate('/pro/abonnement')}>
                {t('weddings.limitCta')}
              </button>
            </div>
          )}

          {accountType === 'b2b' && (
            <div className="mb-5 flex flex-col gap-3 border border-wedding-olive/40 bg-wedding-olive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-wedding-olive">
                  {isEnglish ? 'SAMPLE WEDDING · DEMO' : 'MARIAGE EXEMPLE · DÉMO'}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isEnglish
                    ? 'Available on every Pro account, without using your wedding allowance.'
                    : 'Disponible pour tous les comptes Pro, sans utiliser votre quota de mariages.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {demoVisible && !demoWedding && (
                  <Button onClick={handleCreateDemo} disabled={creatingDemo} className="rounded-none min-h-[44px]">
                    <Sparkles className="h-4 w-4 mr-2" />
                    {creatingDemo ? '…' : isEnglish ? 'Create the demo' : 'Créer la démo'}
                  </Button>
                )}
                <Button variant="outline" onClick={handleToggleDemoVisibility} aria-pressed={demoVisible} className="rounded-none min-h-[44px]">
                  {demoVisible ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  {demoVisible
                    ? (isEnglish ? 'Hide the demo' : "Masquer l'exemple")
                    : (isEnglish ? 'Show the demo' : "Afficher l'exemple")}
                </Button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="py-16 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : visibleWeddings.length === 0 ? (
            <Card className="rounded-none border-border">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">{t('weddings.empty')}</p>
                <Button onClick={() => setDialogOpen(true)} className="rounded-none">
                  <Plus className="h-4 w-4 mr-2" />
                  {t('weddings.createFirst')}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {visibleWeddings.map((wedding) => {
                const isDemo = isDemoWedding(wedding);
                const daysUntil = getDaysUntil(wedding.wedding_date);
                const isSoon = daysUntil !== null && daysUntil >= 0 && daysUntil <= 30;
                return (
                <Card key={wedding.id} className={`rounded-none border-border border-t-4 ${isDemo ? 'border-t-foreground' : 'border-t-wedding-olive'} bg-background transition-shadow hover:shadow-lg overflow-hidden`}>
                  {wedding.cover_url && <img src={wedding.cover_url} alt={wedding.title} loading="lazy" className="h-36 w-full object-cover" />}
                  <CardContent className="p-5">
                    <span className={`inline-block mb-2 mr-2 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider border ${isDemo ? 'border-foreground bg-foreground text-background' : 'border-wedding-olive/40 text-wedding-olive'}`}>
                      {isDemo
                        ? (isEnglish ? 'SAMPLE WEDDING · DEMO' : 'MARIAGE EXEMPLE · DÉMO')
                        : wedding.prestation_type === 'jourJ' ? (isEnglish ? 'Wedding day' : 'Coordination Jour J') : (isEnglish ? 'Full planning' : 'Organisation complète')}
                    </span>
                    {!isDemo && daysUntil !== null && daysUntil >= 0 && (
                      <span className={`inline-block mb-2 px-2 py-0.5 text-xs font-bold uppercase tracking-wider ${isSoon ? 'bg-foreground text-background' : 'bg-wedding-olive/15 text-wedding-olive'}`}>
                        {daysUntil === 0 ? (isEnglish ? "Today's the day" : "C'est le Jour J") : `J-${daysUntil}`}
                      </span>
                    )}
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif text-2xl font-bold text-foreground flex-1">{wedding.title}</h3>
                      {!isDemo && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-none h-8 w-8 shrink-0"
                            aria-label={t('weddings.edit')}
                            onClick={() => setEditingWedding(wedding)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          {isProPremium && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="rounded-none h-8 w-8 shrink-0"
                              aria-label={t('weddings.archive')}
                              onClick={() => handleArchive(wedding.id, true)}
                            >
                              <Archive className="h-4 w-4" />
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4" />
                        {wedding.wedding_date ? (
                          new Date(wedding.wedding_date).toLocaleDateString(dateLocale)
                        ) : isDemo ? '—' : (
                          <button
                            type="button"
                            className="underline hover:text-foreground"
                            onClick={() => setEditingWedding(wedding)}
                          >
                            {t('weddings.dateToDefine')}
                          </button>
                        )}
                      </p>
                      {wedding.wedding_location && (
                        <p className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {wedding.wedding_location}
                        </p>
                      )}
                      {wedding.guest_count ? (
                        <p className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          {t('weddings.guests', { count: wedding.guest_count })}
                        </p>
                      ) : null}
                    </div>
                    <Button
                      className="mt-5 w-full rounded-none min-h-[44px]"
                      onClick={() => handleOpenWedding(wedding.id)}
                    >
                      {isDemo
                        ? (isEnglish ? 'Explore the demo' : 'Explorer la démo')
                        : (isEnglish ? 'Open the wedding' : 'Ouvrir le mariage')}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
                );
              })}
            </div>
          )}

          {isProPremium && clientArchivedWeddings.length > 0 && (
            <div className="mt-8">
              <h3 className="font-serif text-lg text-foreground mb-3">{t('weddings.archivedTitle')}</h3>
              <div className="space-y-2">
                {clientArchivedWeddings.map((wedding) => (
                  <div
                    key={wedding.id}
                    className="flex flex-wrap items-center justify-between gap-3 border border-border bg-background p-4"
                  >
                    <div className="text-sm">
                      <p className="text-foreground">{wedding.title}</p>
                      <p className="text-muted-foreground">{t('weddings.archived')}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-none"
                      onClick={() => handleArchive(wedding.id, false)}
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      {t('weddings.restore')}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Ma saison */}
        {!loading && (
          <section id="ma-saison" className="scroll-mt-32">
            <ProSeasonOverview weddings={clientWeddings} />
          </section>
        )}

        {/* Boîte à outils transverse */}
        <section aria-labelledby="pro-toolbox-title">
          <h2 id="pro-toolbox-title" className="font-serif text-2xl text-foreground mb-4">
            {isEnglish ? 'Toolbox' : 'Boîte à outils'}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {toolboxItems.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={item.onClick}
                className="group flex items-center gap-4 border border-border bg-background p-4 text-left min-h-[72px] transition-all hover:border-wedding-olive hover:shadow-md"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-wedding-olive/10 text-wedding-olive group-hover:bg-wedding-olive group-hover:text-background transition-colors">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold text-foreground">{item.title}</span>
                  <span className="block text-xs text-muted-foreground">{item.text}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Installation mobile */}
        <section id="installer-app" aria-labelledby="pro-install-title" className="scroll-mt-24">
          <h2 id="pro-install-title" className="font-serif text-2xl text-foreground mb-2 flex items-center gap-2">
            <Smartphone className="h-6 w-6 text-wedding-olive" aria-hidden="true" />
            {isEnglish ? 'How to install the app on your phone (no download)' : 'Comment installer l’application sur son téléphone (sans téléchargement)'}
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            {isEnglish
              ? 'No App Store or Google Play download: the app installs directly from your browser.'
              : 'Aucun téléchargement sur les stores : l’application s’installe directement depuis le navigateur.'}
          </p>
          <Tabs defaultValue="ios">
            <TabsList className="rounded-none">
              <TabsTrigger value="ios" className="rounded-none">🍏 iPhone / iPad (Safari)</TabsTrigger>
              <TabsTrigger value="android" className="rounded-none">🤖 Android (Chrome)</TabsTrigger>
            </TabsList>
            {(['ios', 'android'] as const).map((platform) => (
              <TabsContent key={platform} value={platform}>
                <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {installSteps[platform].map((step, index) => (
                    <li key={step} className="flex items-start gap-3 border border-border bg-background p-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-wedding-olive text-background font-bold">{index + 1}</span>
                      <span className="text-sm text-foreground">{step}</span>
                    </li>
                  ))}
                </ol>
              </TabsContent>
            ))}
          </Tabs>
        </section>
      </div>
      </ProTrialGate>

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="rounded-none max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">{isEnglish ? 'Account settings' : 'Paramètres du compte'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
        <section id="mes-informations">
          <h3 className="font-serif text-lg text-foreground mb-3">{t('profile.title')}</h3>
          <Card className="rounded-none border-border bg-background">
            <CardContent className="p-5">
              <form onSubmit={handleSaveProfile} className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="pro-first-name">{t('profile.firstName')}</Label>
                  <Input
                    id="pro-first-name"
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    className="rounded-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pro-last-name">{t('profile.lastName')}</Label>
                  <Input
                    id="pro-last-name"
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    className="rounded-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pro-company">{t('profile.company')}</Label>
                  <Input
                    id="pro-company"
                    value={form.company_name}
                    onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                    className="rounded-none"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="pro-company-logo">{isEnglish ? 'Your agency logo' : 'Logo de votre agence'}</Label>
                  <div className="flex flex-wrap items-center gap-3">
                    {form.company_logo_url && (
                      <img
                        src={form.company_logo_url}
                        alt={isEnglish ? 'Your agency logo' : 'Logo de votre agence'}
                        className="h-14 w-auto max-w-[160px] object-contain border border-border bg-white p-1"
                      />
                    )}
                    <Input
                      id="pro-company-logo"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={uploadingLogo}
                      onChange={(e) => { handleCompanyLogoUpload(e.target.files?.[0]); e.target.value = ''; }}
                      className="rounded-none max-w-xs"
                    />
                    {form.company_logo_url && (
                      <Button type="button" variant="outline" className="rounded-none" onClick={handleCompanyLogoRemove}>
                        {isEnglish ? 'Remove' : 'Retirer'}
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {uploadingLogo
                      ? (isEnglish ? 'Uploading…' : 'Envoi en cours…')
                      : (isEnglish
                        ? 'Shown with your company name at the top of the wedding day sheets you share with your team (link and PDF). Your portrait stays on your public profile.'
                        : 'Affiché avec le nom de votre société en tête des feuilles Jour J que vous partagez à votre équipe (lien et PDF). Votre photo portrait reste sur votre fiche.')}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pro-phone">{t('profile.phone')}</Label>
                  <Input
                    id="pro-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="rounded-none"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="pro-city">{t('profile.city')}</Label>
                  <Input
                    id="pro-city"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="rounded-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={savingProfile} className="rounded-none w-full sm:w-auto">
                    <Save className="h-4 w-4 mr-2" />
                    {savingProfile ? t('profile.saving') : t('profile.save')}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>

        <section>
          <h3 className="font-serif text-lg text-foreground mb-3">{isEnglish ? 'My subscription' : 'Mon abonnement'}</h3>
          <Button className="rounded-none" onClick={() => navigate('/pro/abonnement')}>
            <Crown className="h-4 w-4 mr-2" />
            {isEnglish ? 'Manage my subscription' : 'Gérer mon abonnement'}
          </Button>
        </section>
          </div>
        </DialogContent>
      </Dialog>

      <NouveauMariageDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      <ModifierMariageDialog wedding={editingWedding} onOpenChange={(open) => !open && setEditingWedding(null)} />
    </DashboardLayout>
  );
};

export default MesMariages;
