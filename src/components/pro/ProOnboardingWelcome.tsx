import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, CalendarHeart, ArrowRight } from 'lucide-react';
import { useNavigate } from '@/lib/router-compat';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useProOnboarding } from '@/hooks/useProOnboarding';
import { shouldShowProWelcome } from '@/lib/proOnboarding';
export const PRO_WELCOME_EVENT = 'mariable:pro-welcome';
export default function ProOnboardingWelcome({ forced, onClose }: { forced: boolean; onClose: () => void }) {
  const { i18n } = useTranslation('pro');
  const en = i18n.language.startsWith('en');
  const onboarding = useProOnboarding();
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);
  const automatic = shouldShowProWelcome(onboarding.isProAccount, onboarding.isSuccess, onboarding.data?.welcome_seen ?? false, onboarding.completed.length);
  const close = async () => {
    try { await onboarding.save({ welcome_seen: true }); setDismissed(true); onClose(); return true; } catch { return false; }
  };
  return <Dialog open={forced || (automatic && !dismissed)} onOpenChange={open => { if (!open) void close(); }}>
    <DialogContent className="rounded-none max-w-xl max-h-[90dvh] overflow-y-auto">
      <DialogHeader>
        <p className="text-primary text-xs uppercase tracking-widest">Mariable Pro · {en ? 'Start here' : 'Bienvenue'}</p>
        <DialogTitle className="font-serif text-3xl">{en ? 'Two spaces. One clear way to work.' : 'Deux espaces. Une organisation claire.'}</DialogTitle>
        <DialogDescription>{en ? 'Get your bearings with six short missions, at your own pace.' : 'Prenez vos repères avec six missions courtes, à votre rythme.'}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="border border-border bg-muted p-5"><Building2 className="text-primary mb-3"/><h2 className="font-serif text-xl">{en ? 'My pro space' : 'Mon Espace Pro'}</h2><p className="text-sm text-muted-foreground mt-2">{en ? 'Your agency, all your weddings, your address book and templates.' : 'Votre agence, tous vos mariages, votre carnet et vos modèles.'}</p></div>
        <div className="border border-border p-5"><CalendarHeart className="text-primary mb-3"/><h2 className="font-serif text-xl">{en ? 'A wedding workspace' : 'Un dossier mariage'}</h2><p className="text-sm text-muted-foreground mt-2">{en ? 'Select a wedding first: guests, budget, seating and D-Day production book.' : 'Choisissez un mariage : invités, budget, plan de table et production book Jour J.'}</p></div>
      </div>
      {onboarding.saveError && <p role="alert" className="text-destructive text-sm">{en ? 'Could not save. Please try again.' : 'Sauvegarde impossible. Veuillez réessayer.'}</p>}
      <Button disabled={onboarding.saving} className="rounded-none min-h-11" onClick={async () => { if (await close()) navigate('/pro/tutoriels'); }}>{en ? 'Start the guided tour' : 'Lancer la visite guidée'}<ArrowRight className="ml-2 h-4 w-4"/></Button>
      <Button disabled={onboarding.saving} variant="outline" className="rounded-none min-h-11" onClick={async () => { if (await close()) navigate('/pro/tutoriels?mission=sample'); }}>{en ? 'Explore the sample wedding' : 'Explorer le mariage exemple'}</Button>
      <Button variant="ghost" disabled={onboarding.saving} onClick={() => void close()}>{en ? 'Explore on my own' : 'Explorer à mon rythme'}</Button>
    </DialogContent>
  </Dialog>;
}
