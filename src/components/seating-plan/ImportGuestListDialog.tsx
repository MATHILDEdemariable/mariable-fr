import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { Link } from '@/lib/router-compat';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Loader2, Users } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useWeddingScope } from '@/hooks/useWeddingScope';
import { normalizeGuestName } from '@/lib/seatingGuestNames';
import { extractDietaryFromGuestNotes } from '@/lib/dietaryFamilies';

interface Guest {
  id: string;
  guest_first_name: string | null;
  guest_last_name: string | null;
  rsvp_status: string | null;
  notes: string | null;
}

interface ImportGuestListDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planId: string;
  onImported: () => void;
  existingGuestNames?: string[];
}

const ImportGuestListDialog = ({ open, onOpenChange, planId, onImported, existingGuestNames = [] }: ImportGuestListDialogProps) => {
  const existingNameSet = new Set(existingGuestNames.map(normalizeGuestName));
  const fullName = (g: Guest) => `${g.guest_first_name || ''} ${g.guest_last_name || ''}`.trim();
  const isAlreadyInPlan = (g: Guest) => existingNameSet.has(normalizeGuestName(fullName(g)));
  const { weddingId } = useWeddingScope();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [selectedGuests, setSelectedGuests] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const { i18n } = useTranslation();
  const tr = (fr: string, en: string) => (i18n.language?.startsWith('en') ? en : fr);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (open) {
      loadGuests();
    }
  }, [open]);

  const loadGuests = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let importQuery: any = supabase
        .from('wedding_guest_list')
        .select('id, guest_first_name, guest_last_name, rsvp_status, notes');

      
// Mariage partagé (mariés invités) : on filtre sur le mariage, pas sur l'auteur
if (weddingId) importQuery = importQuery.eq('wedding_id', weddingId);
else importQuery = importQuery.eq('user_id', user.id);

      const { data, error } = await importQuery;

      if (error) throw error;
      setGuests(data || []);
      
      const confirmed = new Set<string>(
        (data as any[] || [])
          .filter(g => (g.rsvp_status === 'confirmed' || g.rsvp_status === 'oui') && !isAlreadyInPlan(g))
          .map(g => g.id)
      );
      setSelectedGuests(confirmed);
    } catch (error) {
      console.error('Erreur chargement liste invités:', error);
      toast({ title: 'Erreur', description: 'Impossible de charger la liste des invités', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const toggleGuest = (id: string) => {
    const target = guests.find(g => g.id === id);
    if (target && isAlreadyInPlan(target)) return;
    const newSelected = new Set(selectedGuests);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedGuests(newSelected);
  };

  const toggleAll = () => {
    const selectable = guests.filter(g => !isAlreadyInPlan(g));
    if (selectedGuests.size === selectable.length) setSelectedGuests(new Set());
    else setSelectedGuests(new Set(selectable.map(g => g.id)));
  };

  const handleImport = async () => {
    if (selectedGuests.size === 0) {
      toast({ title: 'Aucun invité sélectionné', description: 'Veuillez sélectionner au moins un invité', variant: 'destructive' });
      return;
    }
    setImporting(true);
    try {
      const selectedGuestsList = guests.filter(g => selectedGuests.has(g.id) && !isAlreadyInPlan(g));
      const { error } = await supabase.from('seating_assignments').insert(
        selectedGuestsList.map(guest => ({
          seating_plan_id: planId,
          guest_name: fullName(guest),
          guest_type: 'adult',
          dietary_restrictions: extractDietaryFromGuestNotes(guest.notes),
          table_id: null
        }))
      );
      if (error) throw error;
      toast({ title: 'Import réussi', description: `${selectedGuestsList.length} invité(s) importé(s)` });
      onImported();
      onOpenChange(false);
    } catch (error) {
      console.error('Erreur import:', error);
      toast({ title: 'Erreur', description: 'Impossible d\'importer les invités', variant: 'destructive' });
    } finally {
      setImporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Users className="h-5 w-5" />{tr('Importer liste manuelle', 'Import manual list')}</DialogTitle>
        </DialogHeader>
        {loading ? (
          <div className="flex items-center justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
        ) : guests.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground"><Users className="h-12 w-12 mx-auto mb-3 opacity-50" /><p>{tr('Aucun invité dans votre liste', 'No guests in your list')}</p><Button asChild variant="outline" className="mt-4"><Link to="/dashboard/rsvp">{tr("Créer ma liste d'invités", 'Create my guest list')}</Link></Button><p className="text-xs mt-3">{tr('Ou fermez cette fenêtre et utilisez « Ajouter un invité ».', 'Or close this window and use “Add a guest”.')}</p></div>
        ) : (
          <>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">{selectedGuests.size} sur {guests.length}</span>
              <Button variant="ghost" size="sm" onClick={toggleAll}>{selectedGuests.size === guests.length ? tr('Tout désélectionner', 'Deselect all') : tr('Tout sélectionner', 'Select all')}</Button>
            </div>
            <ScrollArea className="h-64">
              <div className="space-y-1">
                {guests.map(guest => {
                  const alreadyInPlan = isAlreadyInPlan(guest);
                  return (
                    <div key={guest.id} className={`flex items-center gap-3 p-2 ${alreadyInPlan ? 'opacity-50 cursor-not-allowed' : 'hover:bg-muted/50 cursor-pointer'}`} onClick={() => toggleGuest(guest.id)}>
                      <Checkbox checked={selectedGuests.has(guest.id)} disabled={alreadyInPlan} onCheckedChange={() => toggleGuest(guest.id)} />
                      <p className="font-medium text-sm flex-1">{guest.guest_first_name} {guest.guest_last_name}</p>
                      {alreadyInPlan && <span className="text-xs border border-border px-1.5 py-0.5">{tr('Déjà dans le plan', 'Already in plan')}</span>}
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{tr('Annuler', 'Cancel')}</Button>
          <Button onClick={handleImport} disabled={importing || selectedGuests.size === 0} className="bg-editorial-noir hover:bg-editorial-noir/80">
            {importing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}{tr('Importer', 'Import')} ({selectedGuests.size})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImportGuestListDialog;
