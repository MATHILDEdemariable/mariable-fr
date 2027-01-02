import { useTranslation } from 'react-i18next';
import { GraduationCap, X } from 'lucide-react';
import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { useProOnboarding } from '@/hooks/useProOnboarding';
export default function ProOnboardingBanner() {
  const { i18n } = useTranslation('pro');
  const en = i18n.language.startsWith('en');
  const onboarding = useProOnboarding();
  if (!onboarding.isSuccess || onboarding.data?.banner_dismissed || onboarding.completed.length === 6) return null;
  return <aside className="border border-primary/30 bg-background p-4" aria-label={en ? 'Getting started' : 'Prise en main'}>
    <div className="flex items-center gap-3"><GraduationCap className="text-primary shrink-0"/><div className="min-w-0 flex-1"><p className="font-medium">{en ? 'Getting started' : 'Prise en main'} : {onboarding.completed.length}/6</p><Link to="/pro/tutoriels" className="text-primary text-sm underline inline-flex min-h-11 items-center">{en ? 'Continue the guided tour' : 'Reprendre la visite guidée'} →</Link></div><Button variant="ghost" size="icon" disabled={onboarding.saving} aria-label={en ? 'Hide getting started' : 'Masquer la prise en main'} onClick={() => void onboarding.save({ banner_dismissed: true }).catch(() => {})}><X className="h-4 w-4"/></Button></div>
    {onboarding.saveError && <p role="alert" className="text-destructive text-sm">{en ? 'Could not save. Please try again.' : 'Sauvegarde impossible. Veuillez réessayer.'}</p>}
  </aside>;
}
