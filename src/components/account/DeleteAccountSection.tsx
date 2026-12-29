import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useServerFn } from '@tanstack/react-start';
import { Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Link } from '@/lib/router-compat';
import { supabase } from '@/integrations/supabase/client';
import { deleteMyAccount } from '@/lib/deleteAccount.functions';

type DeleteAccountSectionProps = { isProAccount: boolean };

const DeleteAccountSection: React.FC<DeleteAccountSectionProps> = ({ isProAccount }) => {
  const { i18n } = useTranslation();
  const isEnglish = !!i18n.language?.startsWith('en');
  const tr = (frText: string, enText: string) => (isEnglish ? enText : frText);
  const deleteAccount = useServerFn(deleteMyAccount);
  const confirmationWord = tr('SUPPRIMER', 'DELETE');
  const [isOpen, setIsOpen] = useState(false);
  const [typedConfirmation, setTypedConfirmation] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorReason, setErrorReason] = useState<'subscription_active' | 'admin_account' | 'failed' | null>(null);

  const handleDeleteAccount = async () => {
    if (typedConfirmation.trim().toUpperCase() !== confirmationWord) return;
    setIsDeleting(true);
    setErrorReason(null);
    try {
      const result = await deleteAccount();
      if (!result.ok) {
        setErrorReason(result.reason);
        return;
      }
      await supabase.auth.signOut().catch(() => undefined);
      window.location.assign('/?compte=supprime');
    } catch (error) {
      console.error('❌ DeleteAccountSection: deletion failed');
      setErrorReason('failed');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="border border-destructive/40 bg-card p-6 space-y-3" data-testid="delete-account-section">
      <h2 className="font-serif text-xl">{tr('Supprimer mon compte', 'Delete my account')}</h2>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {isProAccount
          ? tr('Votre compte, vos mariages et tout leur contenu sont effacés définitivement, y compris pour les mariés que vous avez invités. Un abonnement en cours doit d’abord être résilié.', 'Your account, your weddings and all their content are permanently erased, including for the couples you invited. An active subscription must be cancelled first.')
          : tr('Votre compte et toutes vos données (invités, budget, plan de table, documents…) sont effacés définitivement. Cette action est irréversible.', 'Your account and all your data (guests, budget, seating plan, documents…) are permanently erased. This cannot be undone.')}
      </p>
      <AlertDialog open={isOpen} onOpenChange={(open) => { if (!isDeleting) { setIsOpen(open); setTypedConfirmation(''); setErrorReason(null); } }}>
        <AlertDialogTrigger asChild>
          <Button variant="outline" className="rounded-none min-h-11 w-full sm:w-auto border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground">
            <Trash2 className="h-4 w-4 mr-2" />{tr('Supprimer mon compte', 'Delete my account')}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="rounded-none">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif">{tr('Supprimer définitivement votre compte ?', 'Permanently delete your account?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {tr('Toutes vos données seront effacées et ne pourront pas être récupérées. Pensez à exporter ce que vous souhaitez garder avant de continuer.', 'All your data will be erased and cannot be recovered. Export anything you want to keep before continuing.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Label htmlFor="deleteAccountConfirmation">
              {tr(`Pour confirmer, saisissez ${confirmationWord}`, `To confirm, type ${confirmationWord}`)}
            </Label>
            <Input
              id="deleteAccountConfirmation"
              className="rounded-none text-base"
              autoComplete="off"
              value={typedConfirmation}
              onChange={(event) => setTypedConfirmation(event.target.value)}
              disabled={isDeleting}
            />
          </div>
          {errorReason && (
            <p role="alert" className="text-sm text-destructive">
              {errorReason === 'subscription_active' && (
                <>
                  {tr('Votre abonnement Pro est encore actif. Résiliez-le d’abord, puis revenez supprimer votre compte. ', 'Your Pro subscription is still active. Cancel it first, then come back to delete your account. ')}
                  <Link to="/pro/abonnement" className="underline font-medium" onClick={() => setIsOpen(false)}>{tr('Résilier mon abonnement', 'Cancel my subscription')}</Link>
                </>
              )}
              {errorReason === 'admin_account' && tr('Un compte administrateur ne peut pas être supprimé depuis cette page.', 'An administrator account cannot be deleted from this page.')}
              {errorReason === 'failed' && tr('La suppression n’a pas pu aboutir. Réessayez ou écrivez à mathilde@mariable.fr.', 'The deletion could not be completed. Try again or write to mathilde@mariable.fr.')}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-none min-h-11" disabled={isDeleting}>{tr('Annuler', 'Cancel')}</AlertDialogCancel>
            <Button
              variant="destructive"
              className="rounded-none min-h-11"
              disabled={isDeleting || typedConfirmation.trim().toUpperCase() !== confirmationWord}
              onClick={handleDeleteAccount}
            >
              {isDeleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {tr('Supprimer définitivement', 'Delete permanently')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DeleteAccountSection;
