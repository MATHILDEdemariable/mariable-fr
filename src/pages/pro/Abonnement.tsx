import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Crown, MessageCircle, Mail, Loader2, ExternalLink } from 'lucide-react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import ProPricingPlans from '@/components/pro/ProPricingPlans';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import DeleteAccountSection from '@/components/account/DeleteAccountSection';
import { getProTrialDaysLeft } from '@/lib/proTrial';
import { useServerFn } from '@tanstack/react-start';
import { useQuery } from '@tanstack/react-query';
import { getMyProSubscription } from '@/lib/proSubscription.functions';

const Abonnement: React.FC = () => {
  const { i18n } = useTranslation('pro');
  const isEnglish = !!i18n.language?.startsWith('en');
  const tr = (frText: string, enText: string) => (isEnglish ? enText : frText);
  const { user } = useAuth();
  const [profile, setProfile] = useState<{ created_at: string | null; subscription_type: string | null; stripe_subscription_id: string | null; subscription_status: string | null; subscription_expires_at: string | null } | null>(null);
  const [isPortalLoading, setIsPortalLoading] = useState(false);
  const [portalError, setPortalError] = useState('');

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('created_at, subscription_type, stripe_subscription_id, subscription_status, subscription_expires_at').eq('id', user.id).maybeSingle()
      .then(({ data, error }) => {
        if (error) console.error('❌ Abonnement: profile load failed', error);
        setProfile((data as any) ?? null);
      });
  }, [user]);

  const subscriptionType = profile?.subscription_type ?? '';
  const isSubscribed = subscriptionType === 'pro_premium' || subscriptionType === 'pro_jour_j';
  const daysLeft = profile?.created_at ? getProTrialDaysLeft(profile.created_at) : null;
  const canManageSubscription = isSubscribed && profile?.subscription_status !== 'canceled';
  const fetchSubscription = useServerFn(getMyProSubscription);
  const subscriptionQuery = useQuery({
    queryKey: ['my-pro-subscription', user?.id, profile?.stripe_subscription_id],
    queryFn: () => fetchSubscription(),
    enabled: !!user && !!profile?.stripe_subscription_id,
    staleTime: 0,
    retry: false,
  });
  const subscriptionDetails = subscriptionQuery.data?.details;
  const formatDate = (value: string | null | undefined) => {
    if (!value || Number.isNaN(new Date(value).getTime())) return null;
    return new Date(value).toLocaleDateString(isEnglish ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  const signupDate = formatDate(user?.created_at ?? profile?.created_at);
  const endDate = formatDate(profile?.stripe_subscription_id ? subscriptionDetails?.periodEnd : profile?.subscription_expires_at);
  const subscriptionStart = formatDate(subscriptionDetails?.startedAt);
  const contactEmail = `mailto:mathilde@mariable.fr?subject=${encodeURIComponent(tr('Mon abonnement Mariable Pro', 'My Mariable Pro subscription'))}`;

  const handleOpenStripePortal = async () => {
    setIsPortalLoading(true);
    setPortalError('');
    try {
      const { data, error } = await supabase.functions.invoke('create-pro-portal', {
        body: { language: isEnglish ? 'en' : 'fr' },
      });
      if (error || !data?.url) throw error || new Error('Portal URL missing');
      const portalUrl = new URL(data.url);
      if (portalUrl.protocol !== 'https:' || portalUrl.hostname !== 'billing.stripe.com') throw new Error('Invalid portal URL');
      window.location.assign(portalUrl.href);
    } catch (error) {
      console.error('❌ Abonnement: Stripe portal failed');
      setPortalError(tr("Impossible d’ouvrir Stripe pour le moment. Réessayez ou contactez Mathilde.", 'Unable to open Stripe right now. Try again or contact Mathilde.'));
    } finally {
      setIsPortalLoading(false);
    }
  };

  let statusText = '';
  if (isSubscribed) statusText = subscriptionType === 'pro_premium' ? tr('Formule active : Organisation complète', 'Active plan: Full organisation') : tr('Formule active : Coordination Jour J', 'Active plan: Wedding-day coordination');
  else if (daysLeft !== null && daysLeft > 0) statusText = tr(`Période d'essai active — encore ${daysLeft} jour(s)`, `Trial active — ${daysLeft} day(s) left`);
  else if (daysLeft !== null) statusText = tr("Votre période d'essai est terminée", 'Your trial has ended');

  const mailSubject = encodeURIComponent(tr('Abonnement Mariable Pro sur facture', 'Mariable Pro subscription by invoice'));
  const mailBody = encodeURIComponent(tr(`Bonjour Mathilde,\n\nJe souhaite souscrire à l'abonnement Mariable Pro avec règlement sur facture / virement.\nCompte : ${user?.email ?? ''}\nFormule souhaitée : \n\nMerci !`, `Hello Mathilde,\n\nI'd like to subscribe to Mariable Pro and pay by invoice / bank transfer.\nAccount: ${user?.email ?? ''}\nPlan: \n\nThanks!`));

  return (
    <DashboardLayout>
      <Helmet><title>{tr('Mon abonnement Pro | Mariable', 'My Pro subscription | Mariable')}</title><meta name="robots" content="noindex" /></Helmet>
      <section className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="font-serif text-3xl flex items-center gap-2"><Crown className="h-6 w-6 text-wedding-olive" />{tr('Mon abonnement', 'My subscription')}</h1>
          {statusText && <p className="mt-3 inline-block border border-wedding-olive bg-wedding-olive/10 px-3 py-1 text-sm">{statusText}</p>}
          <div className="mt-4 space-y-2 text-sm" data-testid="subscription-dates">
            {signupDate && <p>{tr('Compte créé le : ', 'Account created on: ')}{signupDate}</p>}
            {subscriptionStart && <p>{tr('Abonnement commencé le : ', 'Subscription started on: ')}{subscriptionStart}</p>}
            {subscriptionDetails?.interval && <p>{tr('Facturation : ', 'Billing: ')}{subscriptionDetails.interval === 'year' ? tr('annuelle', 'annual') : subscriptionDetails.interval === 'month' ? tr('mensuelle', 'monthly') : subscriptionDetails.interval}</p>}
            {isSubscribed && endDate && <p className="font-medium">{profile?.stripe_subscription_id
              ? subscriptionDetails?.cancellationScheduled ? tr('Fin de votre abonnement : ', 'Your subscription ends on: ') : tr('Prochain renouvellement : ', 'Next renewal: ')
              : tr('Échéance de votre accès : ', 'Your access expires on: ')}{endDate}</p>}
            {subscriptionQuery.isFetching && <p role="status">{tr('Chargement des informations Stripe…', 'Loading Stripe information…')}</p>}
            {(subscriptionQuery.isError || subscriptionQuery.data?.error) && <p role="alert">{tr('Les dates Stripe sont indisponibles pour le moment. Réessayez ou contactez Mathilde.', 'Stripe dates are currently unavailable. Try again or contact Mathilde.')}</p>}
          </div>
        </div>

        {canManageSubscription && (
          <div className="border border-border bg-card p-6 space-y-3">
            <h2 className="font-serif text-xl">{tr('Résilier mon abonnement', 'Cancel my subscription')}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {profile?.stripe_subscription_id
                ? tr('La résiliation se confirme directement dans Stripe. Vous conservez votre accès jusqu’à la fin de la période déjà payée.', 'Confirm cancellation directly in Stripe. You keep access until the end of your paid period.')
                : tr('Votre abonnement a été activé hors Stripe. Contactez Mathilde pour demander sa résiliation.', 'Your subscription was activated outside Stripe. Contact Mathilde to request cancellation.')}
            </p>
            {profile?.stripe_subscription_id ? (
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" className="rounded-none min-h-11 w-full sm:w-auto" disabled={isPortalLoading} onClick={handleOpenStripePortal}>
                  {isPortalLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ExternalLink className="h-4 w-4 mr-2" />}
                  {tr('Résilier mon abonnement', 'Cancel my subscription')}
                </Button>
                <Button asChild variant="outline" className="rounded-none min-h-11 w-full sm:w-auto"><a href={contactEmail}><Mail className="h-4 w-4 mr-2" />{tr('Contacter Mathilde par e-mail', 'Email Mathilde')}</a></Button>
              </div>
            ) : (
              <Button asChild variant="outline" className="rounded-none min-h-11 w-full sm:w-auto">
                <a href={`mailto:mathilde@mariable.fr?subject=${encodeURIComponent(tr('Résiliation de mon abonnement Mariable Pro', 'Cancel my Mariable Pro subscription'))}`}>
                  <Mail className="h-4 w-4 mr-2" />{tr('Contacter Mathilde pour résilier', 'Email Mathilde to cancel')}
                </a>
              </Button>
            )}
            {portalError && <p role="alert" className="text-sm text-destructive">{portalError}</p>}
          </div>
        )}

        <ProPricingPlans isEnglish={isEnglish} />

        <div className="border border-border bg-card p-6 space-y-3">
          <h2 className="font-serif text-xl">{tr('Vous préférez régler sur facture ou par virement ?', 'Prefer to pay by invoice or bank transfer?')}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {tr("Pour l'abonnement annuel avec facture d'entreprise et règlement par virement, contactez directement Mathilde. Nous générons votre facture et activons votre compte rapidement.", 'For an annual plan with a company invoice and bank-transfer payment, contact Mathilde directly. We issue your invoice and activate your account quickly.')}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="rounded-none"><a href={`mailto:mathilde@mariable.fr?subject=${mailSubject}&body=${mailBody}`}><Mail className="h-4 w-4 mr-2" />{tr('Demander une facture', 'Request an invoice')}</a></Button>
            <Button asChild variant="outline" className="rounded-none"><a href="https://wa.me/33760108189" target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4 mr-2" />WhatsApp · 07 60 10 81 89</a></Button>
          </div>
        </div>

        <DeleteAccountSection isProAccount />
      </section>
    </DashboardLayout>
  );
};

export default Abonnement;
