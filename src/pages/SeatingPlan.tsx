import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import GuestWorkflowTip, { GuestImportHint } from '@/components/rsvp/GuestWorkflowTip';
import { useTranslation } from 'react-i18next';
import { DragDropContext, DropResult } from 'react-beautiful-dnd';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Download, Users, UserPlus, FileSpreadsheet, Play, List, LayoutGrid, HelpCircle } from 'lucide-react';
import { TutorialVideoModal } from '@/components/tutorials/TutorialVideoModal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import TablesList from '@/components/seating-plan/TablesList';
import GuestList from '@/components/seating-plan/GuestList';
import TableEditor from '@/components/seating-plan/TableEditor';
import ImportRSVPDialog from '@/components/seating-plan/ImportRSVPDialog';
import ImportGuestListDialog from '@/components/seating-plan/ImportGuestListDialog';
import ManualGuestDialog from '@/components/seating-plan/ManualGuestDialog';
import { ImportExcelDialog } from '@/components/seating-plan/ImportExcelDialog';
import ExportPDFButton from '@/components/seating-plan/ExportPDFButton';
import SeatingPlanVisual from '@/components/seating-plan/SeatingPlanVisual';
import { SeatingTable, SeatingAssignment, SeatingPlan as SeatingPlanType } from '@/types/seating';
import { usePremiumAction } from '@/hooks/usePremiumAction';
import PremiumModal from '@/components/premium/PremiumModal';
import { useWeddingScope } from '@/hooks/useWeddingScope';
import JourJHandoffButton from '@/components/jour-j/JourJHandoffButton';
import { normalizeGuestName } from '@/lib/seatingGuestNames';

const SeatingPlan = () => {
  const { t, i18n } = useTranslation('seating');
  const [plan, setPlan] = useState<SeatingPlanType | null>(null);
  const [tables, setTables] = useState<SeatingTable[]>([]);
  const [guests, setGuests] = useState<SeatingAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [unassignedSlot, setUnassignedSlot] = useState<HTMLDivElement | null>(null);
  const [showTableEditor, setShowTableEditor] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showImportGuestList, setShowImportGuestList] = useState(false);
  const [showGuestDialog, setShowGuestDialog] = useState(false);
  const [showImportExcel, setShowImportExcel] = useState(false);
  const [editingTable, setEditingTable] = useState<SeatingTable | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [activeView, setActiveView] = useState<'list' | 'visual'>('list');
  
  const { 
    executeAction, 
    showPremiumModal, 
    closePremiumModal 
  } = usePremiumAction({
    alwaysAllow: true,
    feature: t('premium.feature'),
    description: t('premium.description')
  });

  const { weddingId } = useWeddingScope();

  useEffect(() => {
    loadSeatingPlan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  // silent = rafraîchissement en arrière-plan (vue visuelle) sans démonter l'écran
  const loadSeatingPlan = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Charger ou créer le plan de table
      let plansQuery: any = supabase
        .from('seating_plans')
        .select('id, user_id, name, event_date, venue_name, notes, created_at, updated_at');

      
// Mariage partagé (mariés invités) : on filtre sur le mariage, pas sur l'auteur
if (weddingId) plansQuery = plansQuery.eq('wedding_id', weddingId);
else plansQuery = plansQuery.eq('user_id', user.id);

      let { data: plans } = await plansQuery
        .order('created_at', { ascending: false })
        .limit(1);

      if (!plans || plans.length === 0) {
        const { data: newPlan } = await supabase
          .from('seating_plans')
          .insert({ user_id: user.id, name: t('toast.defaultPlanName'), ...(weddingId ? { wedding_id: weddingId } : {}) } as any)
          .select()
          .single();
        setPlan(newPlan);
      } else {
        setPlan(plans[0]);
      }

      const planId = (plans && plans[0]?.id) || plan?.id;
      if (!planId) return;

      // Charger les tables
      const { data: tablesData } = await supabase
        .from('seating_tables')
        .select('id, seating_plan_id, table_name, table_number, capacity, shape, position_x, position_y, color, created_at')
        .eq('seating_plan_id', planId)
        .order('table_number');
      setTables((tablesData || []) as SeatingTable[]);

      // Charger tous les invités filtrés par seating_plan_id
      const { data: guestsData } = await supabase
        .from('seating_assignments')
        .select('id, seating_plan_id, table_id, guest_name, rsvp_response_id, guest_type, dietary_restrictions, seat_number, notes, created_at')
        .eq('seating_plan_id', planId);
      // Régimes saisis dans la liste d'invités (/dashboard/rsvp) : affichés sur le plan quand le siège n'en a pas
      let guestListQuery: any = supabase.from('wedding_guest_list').select('guest_first_name, guest_last_name, notes').not('notes', 'is', null);
      guestListQuery = weddingId ? guestListQuery.eq('wedding_id', weddingId) : guestListQuery.eq('user_id', user.id);
      const { data: guestListRows, error: guestListError } = await guestListQuery;
      if (guestListError) console.error('❌ load guest list diets failed:', guestListError);
      const dietByName = new Map<string, string>();
      (guestListRows || []).forEach((row: any) => {
        const note = (row.notes || '').trim();
        if (note) dietByName.set(normalizeGuestName(`${row.guest_first_name || ''} ${row.guest_last_name || ''}`), note);
      });
      setGuests(((guestsData || []) as SeatingAssignment[]).map((guest) => (
        guest.dietary_restrictions ? guest : { ...guest, dietary_restrictions: dietByName.get(normalizeGuestName(guest.guest_name)) ?? null }
      )));
    } catch (error) {
      console.error('Erreur chargement plan de table:', error);
      toast({
        title: t('toast.errorTitle'),
        description: t('toast.loadError'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  // Doublons déjà présents : on garde la copie placée à une table (sinon la première)
  const duplicateGuestIds = (() => {
    const keptByName = new Map<string, SeatingAssignment>();
    const duplicates: string[] = [];
    [...guests].sort((a, b) => Number(!!b.table_id) - Number(!!a.table_id)).forEach((guest) => {
      const key = normalizeGuestName(guest.guest_name);
      if (!key) return;
      if (keptByName.has(key)) duplicates.push(guest.id);
      else keptByName.set(key, guest);
    });
    return duplicates;
  })();

  const handleRemoveDuplicates = async () => {
    const { error } = await supabase.from('seating_assignments').delete().in('id', duplicateGuestIds);
    if (error) {
      console.error('❌ handleRemoveDuplicates failed:', error);
      toast({ title: i18n.language?.startsWith('en') ? 'Error' : 'Erreur', variant: 'destructive' });
      return;
    }
    toast({ title: i18n.language?.startsWith('en') ? 'Duplicates removed' : 'Doublons supprimés' });
    loadSeatingPlan(true);
  };

  const handleDragEnd = (result: DropResult) => {
    (async () => {
      const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const guestId = draggableId.replace('guest-', '');
    const guest = guests.find(g => g.id === guestId);
    if (!guest) return;

    // Si déplacé vers liste non assignés
    if (destination.droppableId === 'unassigned') {
      const { error } = await supabase
        .from('seating_assignments')
        .update({ table_id: null })
        .eq('id', guestId);

      if (error) {
        toast({ title: t('toast.errorTitle'), description: error.message, variant: 'destructive' });
        return;
      }

      setGuests(guests.map(g => g.id === guestId ? { ...g, table_id: null } : g));
      toast({ title: 'Invité retiré de la table' });
      return;
    }

    // Déplacé vers une table
    const targetTableId = destination.droppableId.replace('table-', '');
    const targetTable = tables.find(t => t.id === targetTableId);
    if (!targetTable) return;

    // Vérifier capacité
    const currentGuests = guests.filter(g => g.table_id === targetTableId);
    if (currentGuests.length >= targetTable.capacity) {
      toast({
        title: 'Table pleine',
        description: `Cette table ne peut accueillir que ${targetTable.capacity} personnes`,
        variant: 'destructive'
      });
      return;
    }

    // Mettre à jour l'assignation
    const { error } = await supabase
      .from('seating_assignments')
      .update({ table_id: targetTableId })
      .eq('id', guestId);

    if (error) {
      toast({ title: t('toast.errorTitle'), description: error.message, variant: 'destructive' });
      return;
    }

      setGuests(guests.map(g => g.id === guestId ? { ...g, table_id: targetTableId } : g));
      toast({ title: 'Invité déplacé avec succès' });
    })();
  };

  // Gestion des tables accessible à tous (seuls IA et guides sont premium)
  const handleAddTable = () => {
    setEditingTable(null);
    setShowTableEditor(true);
  };

  const handleEditTable = (table: SeatingTable) => {
    setEditingTable(table);
    setShowTableEditor(true);
  };

  const handleDeleteTable = (tableId: string) => {
    const runDelete = async () => {
    const tableGuests = guests.filter(g => g.table_id === tableId);
    if (tableGuests.length > 0) {
      if (!confirm(`Cette table contient ${tableGuests.length} invité(s). Voulez-vous vraiment la supprimer ?`)) {
        return;
      }
    }

    const { error } = await supabase
      .from('seating_tables')
      .delete()
      .eq('id', tableId);

    if (error) {
      toast({ title: t('toast.errorTitle'), description: error.message, variant: 'destructive' });
      return;
    }

      setTables(tables.filter(t => t.id !== tableId));
      setGuests(guests.filter(g => g.table_id !== tableId));
      toast({ title: t('toast.tableDeleted') });
    };
    runDelete();
  };

  const handleDeleteGuest = async (guestId: string) => {
    const { error } = await supabase
      .from('seating_assignments')
      .delete()
      .eq('id', guestId);

    if (error) {
      toast({ title: t('toast.errorTitle'), description: error.message, variant: 'destructive' });
      return;
    }

    setGuests(guests.filter(g => g.id !== guestId));
    toast({ title: t('toast.guestDeleted') });
  };

  const handleDeleteAllUnassignedGuests = async () => {
    const unassigned = guests.filter(g => !g.table_id);
    if (unassigned.length === 0) return;

    const { error } = await supabase
      .from('seating_assignments')
      .delete()
      .in('id', unassigned.map(g => g.id));

    if (error) {
      toast({ title: t('toast.errorTitle'), description: error.message, variant: 'destructive' });
      return;
    }

    setGuests(guests.filter(g => g.table_id));
    toast({ title: t('toast.guestsDeleted', { count: unassigned.length }) });
  };

  const unassignedGuests = guests.filter(g => !g.table_id);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">{t('page.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t('meta.title')}</title>
        <meta name="description" content={t('meta.description')} />
      </Helmet>

      <div className="container mx-auto py-8 px-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-serif text-foreground">{t('page.title')}</h1>
            <p className="text-muted-foreground mt-1">{t('page.subtitle')}</p>
            <JourJHandoffButton module="seating" className="mt-3" />
          </div>
          <div className="hidden md:flex items-center gap-2">
            <Button onClick={() => setShowTutorial(true)} variant="outline">
              <Play className="h-4 w-4 mr-2" />{t('actions.tutorial')}
            </Button>
            <ExportPDFButton plan={plan} tables={tables} guests={guests} />
          </div>
        </div>

        <GuestWorkflowTip currentModule="seating" className="mb-6" />

        {duplicateGuestIds.length > 0 && (
          <div role="alert" className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-4 border-destructive bg-destructive/5 p-3 text-sm">
            <span>
              {i18n.language?.startsWith('en')
                ? `${duplicateGuestIds.length} duplicate guest(s) detected in the plan.`
                : `${duplicateGuestIds.length} invité(s) en double détecté(s) dans le plan.`}
            </span>
            <Button size="sm" variant="outline" className="rounded-none" onClick={handleRemoveDuplicates}>
              {i18n.language?.startsWith('en') ? 'Remove duplicates' : 'Supprimer les doublons'}
            </Button>
          </div>
        )}

        {/* View toggle tabs */}
        <Tabs value={activeView} onValueChange={(v) => setActiveView(v as 'list' | 'visual')} className="mb-6">
          <TabsList className="bg-gray-100 border border-gray-300">
            <TabsTrigger value="list" className="data-[state=active]:bg-black data-[state=active]:text-white font-medium">
              <List className="h-4 w-4 mr-2" />{t('tabs.list')}
            </TabsTrigger>
            <TabsTrigger value="visual" className="data-[state=active]:bg-black data-[state=active]:text-white font-medium">
              <LayoutGrid className="h-4 w-4 mr-2" />{t('tabs.visual')}
            </TabsTrigger>
          </TabsList>

          {/* List View */}
          <TabsContent value="list">
            <DragDropContext onDragEnd={handleDragEnd}>
              <div className="grid grid-cols-12 gap-6">
                {/* Colonne 1: Outils et Stats (20%) */}
                <div className="col-span-12 lg:col-span-3 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-center">
                      <Button onClick={handleAddTable} className="w-full max-w-xs">
                        <Plus className="h-4 w-4 mr-2" />{t('actions.newTable')}
                      </Button>
                    </div>
                    <Button onClick={() => setShowGuestDialog(true)} variant="outline" className="w-full">
                      <UserPlus className="h-4 w-4 mr-2" />{t('actions.addGuestManually')}
                    </Button>
                    <Button onClick={() => executeAction(() => setShowImportDialog(true))} variant="outline" className="w-full">
                      <Users className="h-4 w-4 mr-2" />{t('actions.importRsvp')}
                    </Button>
                    <Button onClick={() => executeAction(() => setShowImportGuestList(true))} variant="outline" className="w-full">
                      <Users className="h-4 w-4 mr-2" />{t('actions.importManual')}
                    </Button>
                    <GuestImportHint currentModule="seating">
                      <Button onClick={() => executeAction(() => setShowImportExcel(true))} variant="outline" className="w-full">
                        <FileSpreadsheet className="h-4 w-4 mr-2" />{t('actions.importCsv')}
                      </Button>
                    </GuestImportHint>
                    <div className="md:hidden space-y-2">
                      <Button onClick={() => setShowTutorial(true)} variant="outline" className="w-full">
                        <Play className="h-4 w-4 mr-2" />{t('actions.tutorial')}
                      </Button>
                      <ExportPDFButton plan={plan} tables={tables} guests={guests} />
                    </div>
                  </div>
                </div>

                {/* Colonne 2: Zone des tables (55%) */}
                <div className="col-span-12 lg:col-span-6">
                  <TablesList
                    tables={tables}
                    guests={guests}
                    onEditTable={handleEditTable}
                    onDeleteTable={handleDeleteTable}
                  />
                </div>

                {/* Colonne 3: Invités non assignés (25%) */}
                <div className="col-span-12 lg:col-span-3">
                  <GuestList 
                    guests={unassignedGuests} 
                    onDeleteGuest={handleDeleteGuest}
                    onDeleteAllGuests={handleDeleteAllUnassignedGuests}
                  />
                </div>
              </div>
            </DragDropContext>
          </TabsContent>

          {/* Visual View */}
          <TabsContent value="visual">
            <div className="grid grid-cols-12 gap-6">
              {/* Sidebar with tools */}
              <div className="col-span-12 lg:col-span-3 space-y-4">
                <div className="space-y-2">
                  <Button onClick={handleAddTable} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />{t('actions.newTable')}
                  </Button>
                  <ExportPDFButton plan={plan} tables={tables} guests={guests} />
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full"><HelpCircle className="h-4 w-4 mr-2" />{i18n.language?.startsWith('en') ? 'How it works' : 'Mode d’emploi'}</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>{i18n.language?.startsWith('en') ? 'How it works' : 'Mode d’emploi'}</DialogTitle></DialogHeader>
                <div className="text-sm space-y-2">
                  <p className="font-semibold">{i18n.language?.startsWith('en') ? 'How it works' : 'Mode d’emploi'}</p>
                  {(i18n.language?.startsWith('en') ? [
                    '🔄 Swap guests: click one guest, then another — even across tables.',
                    '➡️ Move a guest: click a guest, then a table with free seats.',
                    '✋ Move: click and hold a table or element, then drag it.',
                    '✎ Edit: a single click selects a table or element to change it.',
                    '↩️ Unseat: drag a guest from a table back to the unseated list.',
                    '🔍 Zoom: + / − buttons, or Ctrl + mouse wheel / trackpad pinch.',
                  ] : [
                    '🔄 Échanger : cliquez sur un invité puis sur un autre, même entre deux tables.',
                    '➡️ Déplacer un invité : cliquez sur l’invité puis sur une table avec des places libres.',
                    '✋ Déplacer : maintenez le clic sur une table ou un élément et faites-le glisser.',
                    '✎ Modifier : un simple clic sélectionne la table ou l’élément.',
                    '↩️ Retirer un invité : glissez-le d’une table vers la liste des invités non placés.',
                    '🔍 Zoomer : boutons + / −, ou Ctrl + molette / pincement du trackpad.',
                  ]).map((tip) => <p key={tip} className="text-muted-foreground">{tip}</p>)}
                </div>
                  </DialogContent>
                </Dialog>
                <div ref={setUnassignedSlot} />
              </div>

              {/* Visual canvas */}
              <div className="col-span-12 lg:col-span-9">
                <SeatingPlanVisual
                  tables={tables}
                  guests={guests}
                  unassignedContainer={unassignedSlot}
                  onTablePositionUpdate={() => loadSeatingPlan(true)}
                  onEditTable={handleEditTable}
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Dialogs */}
        <TableEditor
          open={showTableEditor}
          onOpenChange={setShowTableEditor}
          table={editingTable}
          planId={plan?.id || ''}
          onSaved={loadSeatingPlan}
        />

        <ImportRSVPDialog
          open={showImportDialog}
          onOpenChange={setShowImportDialog}
          planId={plan?.id || ''}
          onImported={loadSeatingPlan}
          existingGuestNames={guests.map((guest) => guest.guest_name)}
        />

        <ManualGuestDialog
          open={showGuestDialog}
          onOpenChange={setShowGuestDialog}
          planId={plan?.id || ''}
          tables={tables}
          onAdded={loadSeatingPlan}
          existingGuestNames={guests.map((guest) => guest.guest_name)}
        />

        <ImportExcelDialog
          open={showImportExcel}
          onOpenChange={setShowImportExcel}
          planId={plan?.id || ''}
          onImported={loadSeatingPlan}
        />

        <ImportGuestListDialog
          open={showImportGuestList}
          onOpenChange={setShowImportGuestList}
          planId={plan?.id || ''}
          onImported={loadSeatingPlan}
          existingGuestNames={guests.map((guest) => guest.guest_name)}
        />

        <TutorialVideoModal 
          isOpen={showTutorial} 
          onClose={() => setShowTutorial(false)} 
          videoId="seating-plan" 
        />
      </div>
      
      <PremiumModal
        isOpen={showPremiumModal}
        onClose={closePremiumModal}
        feature={t('premium.feature')}
        description={t('premium.description')}
      />
    </>
  );
};

export default SeatingPlan;
