
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation, Link } from '@/lib/router-compat';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2, Mail, Lock } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import PremiumHeader from '@/components/home/PremiumHeader';
import { supabase } from '@/integrations/supabase/client';
import SEO from '@/components/SEO';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/contexts/AuthContext';
import GoogleSignInButton, { GOOGLE_SIGNUP_STORAGE_KEY } from '@/components/auth/GoogleSignInButton';
import { trackUserRegistration, trackMetaRegistration } from '@/utils/analytics';
import loginPhotoAsset from '@/assets/home/diner-chateau.png.asset.json';

// Survit au démontage de la page : bloque une boucle /login ↔ page protégée
const lastLoginRedirect = { userId: null as string | null, at: 0 };

const Login = () => {
  const { t, i18n } = useTranslation('auth');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResetLoading, setIsResetLoading] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // Support ?next=/some/path (used by OAuth MCP consent flow) — must be a
  // same-origin relative path.
  const nextParam = new URLSearchParams(location.search).get('next');
  const safeNext = nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')
    ? nextParam
    : null;
  const locationState = location.state;
  const stateRedirect = typeof locationState === 'object' && locationState !== null && 'redirectAfterLogin' in locationState && typeof locationState.redirectAfterLogin === 'string'
    ? locationState.redirectAfterLogin
    : undefined;
  const redirectPath = safeNext || stateRedirect || '/professionnelsmariable';


  const hasExplicitRedirect = Boolean(safeNext || stateRedirect);

  // Une seule redirection par utilisateur : évite une boucle /login ↔ /dashboard
  // quand une session expirée apparaît puis disparaît (réseau instable).
  useEffect(() => {
    if (!user) return;
    const now = Date.now();
    if (lastLoginRedirect.userId === user.id && now - lastLoginRedirect.at < 5000) return;
    lastLoginRedirect.userId = user.id;
    lastLoginRedirect.at = now;

    // Un compte professionnel arrive sur son espace pro, pas sur un mariage
    const resolveDestination = async () => {
      let isProfessionalAccount = user.user_metadata?.["account_type"] === 'b2b';

      // Nouveau compte créé avec Google : Google ne transmet ni type de compte ni prénom/nom séparés
      const isNewGoogleAccount = user.app_metadata?.["provider"] === 'google'
        && Date.now() - new Date(user.created_at).getTime() < 10 * 60 * 1000;
      let signupChoices: { accountType?: string; preferredLanguage?: string } | null = null;
      try {
        const storedChoices = sessionStorage.getItem(GOOGLE_SIGNUP_STORAGE_KEY);
        sessionStorage.removeItem(GOOGLE_SIGNUP_STORAGE_KEY);
        signupChoices = storedChoices ? JSON.parse(storedChoices) : null;
      } catch {
        signupChoices = null;
      }
      if (isNewGoogleAccount) {
        try {
          const fullName = String(user.user_metadata?.["full_name"] ?? user.user_metadata?.["name"] ?? '').trim();
          const firstName = String(user.user_metadata?.["given_name"] ?? fullName.split(' ')[0] ?? '').trim();
          const lastName = String(user.user_metadata?.["family_name"] ?? fullName.split(' ').slice(1).join(' ')).trim();
          const wantsProAccount = signupChoices?.accountType === 'b2b';
          const { error: profileError } = await (supabase as any).from('profiles').update({
            ...(firstName ? { first_name: firstName } : {}),
            ...(lastName ? { last_name: lastName } : {}),
            ...(signupChoices ? { account_type: wantsProAccount ? 'b2b' : 'b2c', preferred_language: signupChoices.preferredLanguage === 'en' ? 'en' : 'fr' } : {}),
          }).eq('id', user.id);
          if (profileError) throw profileError;
          // Un pro crée lui-même ses mariages : on retire le mariage par défaut d'un compte couple
          if (wantsProAccount) await (supabase as any).from('weddings').delete().eq('id', user.id).eq('is_default', true);
          if (signupChoices) {
            trackMetaRegistration(wantsProAccount ? 'b2b' : 'b2c');
            trackUserRegistration('google');
          }
        } catch (error) {
          console.error('❌ Login: finalisation du compte Google impossible', error);
        }
      }
      try {
        const { data } = await (supabase as any)
          .from('profiles')
          .select('account_type')
          .eq('id', user.id)
          .maybeSingle();
        if (data?.account_type) isProfessionalAccount = data.account_type === 'b2b';
      } catch (error) {
        console.error('❌ Login: type de compte illisible', error);
      }

      // Un pro arrive toujours sur /pro, sauf lien explicite vers son espace pro
      if (isProfessionalAccount) {
        navigate(hasExplicitRedirect && redirectPath.startsWith('/pro') ? redirectPath : '/pro');
        return;
      }
      navigate(redirectPath);
    };

    resolveDestination();
  }, [user?.id, navigate, redirectPath, hasExplicitRedirect]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast({
        title: t('login.errors.genericError'),
        description: t('login.errors.missingFields'),
        variant: "destructive",
      });
      return;
    }

    try {
      setIsLoading(true);
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (error: any) {
      console.error('Login error:', error);
      toast({
        title: t('login.errors.loginFailed'),
        description: error.message || t('login.errors.invalidCredentials'),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!resetEmail) {
      toast({
        title: t('login.errors.genericError'),
        description: t('login.errors.missingEmail'),
        variant: "destructive",
      });
      return;
    }

    try {
      setIsResetLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (error) throw error;
      setResetSent(true);
      toast({
        title: t('login.toasts.emailSentTitle'),
        description: t('login.toasts.emailSentDescription'),
      });
    } catch (error: any) {
      console.error('Password reset error:', error);
      toast({
        title: t('login.errors.genericError'),
        description: error.message || t('login.errors.resetFailed'),
        variant: "destructive",
      });
    } finally {
      setIsResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-wedding-cream/10">
      <SEO title={t('login.seoTitle')} description={t('login.seoDescription')} />
      <PremiumHeader />

      <main className="container max-w-6xl mx-auto px-4 py-12 page-content">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2">
        <Card className="w-full self-center">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-serif text-center">
              {showResetForm ? t('login.resetTitle') : t('login.title')}
            </CardTitle>
            <CardDescription className="text-center">
              {showResetForm ? t('login.resetSubtitle') : t('login.subtitle')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {showResetForm ? (
              <>
                {resetSent && (
                  <Alert className="border-wedding-olive bg-wedding-olive/10">
                    <Mail className="h-4 w-4" />
                    <AlertDescription>{t('login.resetSentAlert')}</AlertDescription>
                  </Alert>
                )}
                <form onSubmit={handlePasswordReset} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="resetEmail">{t('login.emailLabel')}</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="resetEmail"
                        type="email"
                        placeholder={t('login.emailPlaceholder')}
                        className="pl-10"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        disabled={isResetLoading}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-wedding-olive hover:bg-wedding-olive/90"
                    disabled={isResetLoading}
                  >
                    {isResetLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {t('login.sendResetLink')}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowResetForm(false)}
                  >
                    {t('login.backToLogin')}
                  </Button>
                </form>
              </>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{t('login.emailLabel')}</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder={t('login.emailPlaceholder')}
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">{t('login.passwordLabel')}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder={t('login.passwordPlaceholder')}
                      className="pl-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setShowResetForm(true)}
                    className="text-sm text-wedding-olive hover:underline"
                  >
                    {t('login.forgotPassword')}
                  </button>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-wedding-olive hover:bg-wedding-olive/90"
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t('login.submit')}
                </Button>

                <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground">
                  <span className="h-px flex-1 bg-border" aria-hidden="true" />
                  {t('login.orDivider')}
                  <span className="h-px flex-1 bg-border" aria-hidden="true" />
                </div>
                <GoogleSignInButton
                  label={t('login.continueWithGoogle')}
                  errorLabel={t('login.googleError')}
                  nextPath={hasExplicitRedirect ? redirectPath : null}
                  disabled={isLoading}
                />
              </form>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <div className="text-center text-sm">
              {t('login.noAccount')}{" "}
              <Link to="/register" className="text-wedding-olive hover:underline font-medium">
                {t('login.signUp')}
              </Link>
            </div>
          </CardFooter>
        </Card>
        <figure className="relative hidden min-h-[640px] overflow-hidden lg:block">
          <img src={loginPhotoAsset.url} alt={t('login.title')} className="absolute inset-0 h-full w-full object-cover" loading="eager" />
          <div className="absolute inset-0 bg-gradient-to-t from-editorial-noir/80 via-editorial-noir/20 to-transparent" aria-hidden="true" />
          <figcaption className="absolute bottom-0 left-0 right-0 p-10 font-serif text-4xl leading-tight text-editorial-beige">
            {i18n.language?.startsWith('en') ? 'Welcome back to Mariable.' : 'Retrouvez votre espace Mariable.'}
          </figcaption>
        </figure>
        </div>
      </main>
    </div>
  );
};

export default Login;
