import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const GOOGLE_SIGNUP_STORAGE_KEY = 'mariable_google_signup';

type GoogleSignInButtonProps = {
  label: string;
  errorLabel: string;
  /** Chemin interne où revenir après Google, repris par /login?next= */
  nextPath: string | null;
  /** Choix faits sur la page d'inscription, appliqués au retour pour un nouveau compte */
  signupChoices?: { accountType: 'b2c' | 'b2b'; preferredLanguage: 'fr' | 'en' };
  disabled?: boolean;
};

const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({ label, errorLabel, nextPath, signupChoices, disabled }) => {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const { toast } = useToast();

  const handleGoogleSignIn = async () => {
    setIsRedirecting(true);
    try {
      if (signupChoices) sessionStorage.setItem(GOOGLE_SIGNUP_STORAGE_KEY, JSON.stringify(signupChoices));
      else sessionStorage.removeItem(GOOGLE_SIGNUP_STORAGE_KEY);
      // Retour sur une page publique : /login attend la session puis redirige
      const redirectTo = `${window.location.origin}/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`;
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
      if (error) throw error;
    } catch (error) {
      console.error('❌ GoogleSignInButton: sign-in failed');
      toast({ title: errorLabel, variant: 'destructive' });
      setIsRedirecting(false);
    }
  };

  return (
    <Button type="button" variant="outline" className="w-full min-h-11 text-base" disabled={disabled || isRedirecting} onClick={handleGoogleSignIn}>
      {isRedirecting ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z" />
        </svg>
      )}
      {label}
    </Button>
  );
};

export default GoogleSignInButton;
