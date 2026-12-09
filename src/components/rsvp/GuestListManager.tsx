import { escapeCsvCell } from '@/lib/csvSecurity';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Upload, Plus, Search, Download, Loader2, Pencil, Trash2, Users, Sparkles, Inbox } from 'lucide-react';
import { GUEST_TAG_LABELS, detectGuestTags, normalizeGuestName } from '@/lib/guestTags';
import ExcelImportDialog from '@/components/import/ExcelImportDialog';
import { guestImport } from '@/lib/importModules';
import { buildGuestNotes, extractAccommodationFromGuestNotes, extractDietaryFromGuestNotes, extractOtherGuestNotes } from '@/lib/dietaryFamilies';
import GuestWorkflowTip from './GuestWorkflowTip';
import { guestSyncKey, placeGuestsAtTables, syncGuestsToSeatingPlan } from '@/lib/guestSeatingSync';
import { assignGuestsToAccommodations, isAccommodationName } from '@/lib/guestAccommodationSync';
import { useQueryClient } from '@tanstack/react-query';
import GuestManualAdd from './GuestManualAdd';
import GuestBulkNotesDialog from './GuestBulkNotesDialog';
import GuestEditDialog from './GuestEditDialog';
import { useWeddingScope } from '@/hooks/useWeddingScope';
import { useTranslation } from 'react-i18next';

interface Guest {
  id: string;
  guest_first_name: string;
  guest_last_name: string;
  guest_email: string | null;
  guest_phone: string | null;
  guest_address: string | null;
  guest_type: 'adult' | 'child';
  notes: string | null;
  rsvp_status: 'pending' | 'confirmed' | 'declined';
  source: string;
  created_at: string;
  guest_color?: string | null;
}

const GuestListManager: React.FC = () => {
  const { weddingId } = useWeddingScope();
  const { i18n } = useTranslation();
  const isEn = i18n.language?.startsWith('en');
  const tr = (fr: string, en: string) => (isEn ? en : fr);
  const queryClient = useQueryClient();
  const [guests, setGuests] = useState<Guest[]>([]);
  // Table et logement de chaque invité (clé = nom normalisé), lus dans le plan de table et l'hébergement
  const [tableByGuest, setTableByGuest] = useState<Record<string, string>>({});
  const [accommodationByGuest, setAccommodationByGuest] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isBulkNotesOpen, setIsBulkNotesOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadGuests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  // Import Excel : régime, notes et hébergement regroupés dans les notes avec leur libellé ;
  // les colonnes Table et Hébergement placent aussi l'invité dans le plan de table et dans le logement.
  const handleExcelGuestImport = async (rows: Record<string, string>[], allRows: Record<string, string>[] = rows) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Utilisateur non connecté');
    const records = rows.map((r) => ({
      user_id: user.id,
      wedding_id: weddingId || null,
      guest_first_name: r.first_name,
      guest_last_name: r.last_name || '-',
      guest_email: r.email || null,
      guest_phone: r.phone || null,
      guest_address: r.address || null,
      guest_type: /enfant|child|kid/i.test(r.type) ? 'child' : 'adult',
      notes: buildGuestNotes({ diet: r.diet, group: r.group, comment: r.notes, accommodation: r.accommodation }),
      source: 'excel',
    }));
    if (records.length) {
      const { error } = await supabase.from('wedding_guest_list').insert(records);
      if (error) throw error;
    }
    // Toutes les lignes du fichier (doublons compris) sauf les invités ayant décliné : un invité déjà dans la liste est seulement placé
    const declinedKeys = new Set(guests.filter((g) => g.rsvp_status === 'declined').map((g) => guestSyncKey(`${g.guest_first_name} ${g.guest_last_name}`)));
    const fileGuests = allRows
      .map((r) => ({ name: `${r.first_name} ${r.last_name || ''}`.trim(), guestType: /enfant|child|kid/i.test(r.type) ? 'child' : 'adult', dietary: r.diet?.trim() || null, tableLabel: r.table, accommodationLabel: r.accommodation }))
      .filter((guest) => guest.name && !declinedKeys.has(guestSyncKey(guest.name)));
    // Les invités arrivent dans le plan de table (sans doublon), puis à leur table si la colonne Table est renseignée
    await syncGuestsToSeatingPlan(supabase, fileGuests, weddingId);
    const { placed, tablesCreated } = await placeGuestsAtTables(supabase, fileGuests, weddingId);
    const { assigned, accommodationsCreated } = await assignGuestsToAccommodations(supabase, fileGuests, weddingId);
    if (assigned > 0 || accommodationsCreated > 0) queryClient.invalidateQueries({ queryKey: ['accommodations'] });
    if (placed > 0 || assigned > 0) {
      toast({
        title: tr('Invités placés automatiquement', 'Guests placed automatically'),
        description: tr(
          `${placed} placé(s) à table (${tablesCreated} table(s) créée(s)) · ${assigned} logé(s) (${accommodationsCreated} logement(s) créé(s))`,
          `${placed} seated (${tablesCreated} table(s) created) · ${assigned} housed (${accommodationsCreated} accommodation(s) created)`
        ),
      });
    }
    await loadGuests();
    return records.length;
  };

  // Table et logement de chaque invité, pour le tableau récapitulatif (lecture seule, non bloquant)
  const loadGuestPlacements = async (userId: string) => {
    try {
      let plansQuery: any = supabase.from('seating_plans').select('id');
      plansQuery = weddingId ? plansQuery.eq('wedding_id', weddingId) : plansQuery.eq('user_id', userId);
      const { data: plans } = await plansQuery.order('created_at', { ascending: false }).limit(1);
      const tables: Record<string, string> = {};
      if (plans?.[0]?.id) {
        const [{ data: planTables }, { data: seated }] = await Promise.all([
          supabase.from('seating_tables').select('id, table_name').eq('seating_plan_id', plans[0].id),
          supabase.from('seating_assignments').select('guest_name, table_id').eq('seating_plan_id', plans[0].id).not('table_id', 'is', null),
        ]);
        const tableNameById = new Map((planTables || []).map((table) => [table.id, table.table_name]));
        (seated || []).forEach((row) => { const name = tableNameById.get(row.table_id as string); if (name) tables[guestSyncKey(row.guest_name)] = name; });
      }
      setTableByGuest(tables);

      let accommodationsQuery: any = supabase.from('wedding_accommodations').select('id, nom_logement');
      accommodationsQuery = weddingId ? accommodationsQuery.eq('wedding_id', weddingId) : accommodationsQuery.eq('user_id', userId);
      const { data: accommodations } = await accommodationsQuery;
      const housed: Record<string, string> = {};
      if (accommodations?.length) {
        const { data: assignments } = await supabase.from('accommodation_assignments').select('guest_name, accommodation_id').in('accommodation_id', accommodations.map((a: any) => a.id));
        const accommodationNameById = new Map<string, string>(accommodations.map((a: any) => [a.id, a.nom_logement]));
        (assignments || []).forEach((row) => { const name = accommodationNameById.get(row.accommodation_id); if (name) housed[guestSyncKey(row.guest_name)] = name; });
      }
      setAccommodationByGuest(housed);
    } catch (error) {
      console.error('❌ loadGuestPlacements failed:', error);
    }
  };

  const loadGuests = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let guestsQuery: any = supabase
        .from('wedding_guest_list')
        .select('*');

      
// Mariage partagé (mariés invités) : on filtre sur le mariage, pas sur l'auteur
if (weddingId) guestsQuery = guestsQuery.eq('wedding_id', weddingId);
else guestsQuery = guestsQuery.eq('user_id', user.id);

      const { data, error } = await guestsQuery.order('created_at', { ascending: false });

      if (error) throw error;
      setGuests((data || []) as Guest[]);
      await loadGuestPlacements(user.id);
    } catch (error) {
      console.error('Erreur lors du chargement des invités:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger la liste des invités',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (guestId: string) => {
    try {
      const { error } = await supabase
        .from('wedding_guest_list')
        .delete()
        .eq('id', guestId);

      if (error) throw error;

      setGuests(guests.filter(g => g.id !== guestId));
      toast({
        title: 'Invité supprimé',
        description: 'L\'invité a été supprimé avec succès',
      });
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de supprimer l\'invité',
        variant: 'destructive',
      });
    }
  };

  // Import des réponses du formulaire RSVP en ligne vers la liste (sans doublon de nom)
  const [importingRsvp, setImportingRsvp] = useState(false);
  const handleImportFromRsvp = async () => {
    console.log('🚀 handleImportFromRsvp started');
    setImportingRsvp(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      let eventsQuery: any = supabase.from('wedding_rsvp_events').select('id');
      eventsQuery = weddingId ? eventsQuery.eq('wedding_id', weddingId) : eventsQuery.eq('user_id', user.id);
      const { data: events, error: eventsError } = await eventsQuery;
      if (eventsError) throw eventsError;
      const eventIds = (events || []).map((e: { id: string }) => e.id);
      if (eventIds.length === 0) {
        toast({ title: tr('Aucun formulaire RSVP', 'No RSVP form'), description: tr("Créez d'abord votre page invités.", 'Create your guest page first.') });
        return;
      }
      const { data: responses, error: responsesError } = await supabase
        .from('wedding_rsvp_responses')
        .select('id, guest_name, guest_email, guest_phone, guest_address, attendance_status, dietary_restrictions, message')
        .in('event_id', eventIds);
      if (responsesError) throw responsesError;
      const responseIds = (responses || []).map((r) => r.id);
      const { data: companions } = responseIds.length
        ? await supabase.from('wedding_rsvp_guests').select('response_id, guest_first_name, guest_last_name, guest_type, dietary_restrictions').in('response_id', responseIds)
        : { data: [] as any[] };

      const existingNames = new Set(guests.map((g) => normalizeGuestName(`${g.guest_first_name} ${g.guest_last_name}`)));
      const rows: any[] = [];
      const pushRow = (first: string, last: string, extra: Record<string, unknown>) => {
        const key = normalizeGuestName(`${first} ${last}`);
        if (!first.trim() || existingNames.has(key)) return;
        existingNames.add(key);
        rows.push({ user_id: user.id, wedding_id: weddingId || null, guest_first_name: first.trim(), guest_last_name: last.trim() || '-', source: 'rsvp', ...extra });
      };
      (responses || []).forEach((response) => {
        const status = response.attendance_status === 'oui' ? 'confirmed' : response.attendance_status === 'non' ? 'declined' : 'pending';
        const [first, ...rest] = (response.guest_name || '').trim().split(/\s+/);
        const notes = [response.dietary_restrictions, response.message].filter(Boolean).join(' · ') || null;
        pushRow(first || '', rest.join(' '), { guest_email: response.guest_email, guest_phone: response.guest_phone, guest_address: response.guest_address, guest_type: 'adult', rsvp_status: status, notes });
        (companions || []).filter((c: any) => c.response_id === response.id).forEach((c: any) => {
          pushRow(c.guest_first_name || '', c.guest_last_name || '', { guest_type: c.guest_type === 'child' ? 'child' : 'adult', rsvp_status: status, notes: c.dietary_restrictions || null });
        });
      });
      if (rows.length === 0) {
        toast({ title: tr('Déjà à jour', 'Already up to date'), description: tr('Toutes les réponses RSVP sont déjà dans la liste.', 'All RSVP answers are already in the list.') });
        return;
      }
      const { error } = await supabase.from('wedding_guest_list').insert(rows);
      if (error) throw error;
      // Invités présents ou en attente : ajoutés aussi en « non placés » au plan de table
      await syncGuestsToSeatingPlan(
        supabase,
        rows.filter((row) => row.rsvp_status !== 'declined').map((row) => ({ name: `${row.guest_first_name} ${row.guest_last_name}`, guestType: row.guest_type, dietary: extractDietaryFromGuestNotes(row.notes) })),
        weddingId
      );
      toast({ title: tr('Import réussi', 'Import complete'), description: tr(`${rows.length} invité(s) ajouté(s) depuis le RSVP`, `${rows.length} guest(s) added from RSVP`) });
      await loadGuests();
    } catch (error) {
      console.error('❌ handleImportFromRsvp failed:', error);
      toast({ title: tr('Erreur', 'Error'), description: tr("Impossible d'importer les réponses RSVP", 'Unable to import RSVP answers'), variant: 'destructive' });
    } finally {
      setImportingRsvp(false);
    }
  };

  const guestKey = (guest: Guest) => guestSyncKey(`${guest.guest_first_name} ${guest.guest_last_name}`);
  const getGuestTable = (guest: Guest) => tableByGuest[guestKey(guest)] || '';
  // Logement attribué dans le module Hébergement, sinon la demande saisie à l'import
  const getGuestAccommodation = (guest: Guest) => accommodationByGuest[guestKey(guest)] || extractAccommodationFromGuestNotes(guest.notes) || '';

  const renderGuestTags = (notes: string | null) => {
    const tags = detectGuestTags(notes);
    if (tags.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-1 mt-1">
        {tags.map((tag) => (
          <span key={tag} className={`text-[10px] border px-1.5 py-0.5 ${GUEST_TAG_LABELS[tag].className}`}>{tr(GUEST_TAG_LABELS[tag].fr, GUEST_TAG_LABELS[tag].en)}</span>
        ))}
      </div>
    );
  };

  const handleEdit = (guest: Guest) => {
    setEditingGuest(guest);
    setIsEditOpen(true);
  };

  const handleStatusChange = async (guestId: string, newStatus: 'pending' | 'confirmed' | 'declined') => {
    try {
      const { error } = await supabase
        .from('wedding_guest_list')
        .update({ rsvp_status: newStatus })
        .eq('id', guestId);

      if (error) throw error;

      setGuests(guests.map(g => g.id === guestId ? { ...g, rsvp_status: newStatus } : g));
      toast({
        title: 'Statut mis à jour',
        description: 'Le statut de l\'invité a été modifié',
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de mettre à jour le statut',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status: 'pending' | 'confirmed' | 'declined') => {
    const config = {
      pending: { label: tr('En attente', 'Pending'), variant: 'secondary' as const, color: 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20' },
      confirmed: { label: tr('Confirmé', 'Confirmed'), variant: 'default' as const, color: 'bg-green-500/10 text-green-700 border-green-500/20' },
      declined: { label: tr('Absent', 'Declined'), variant: 'destructive' as const, color: 'bg-red-500/10 text-red-700 border-red-500/20' },
    };
    return config[status];
  };

  const exportToCSV = () => {
    const headers = isEn ? ['First name', 'Last name', 'Email', 'Phone', 'Address', 'Type', 'Status', 'Dietary requirements', 'Table', 'Accommodation', 'Notes', 'Source', 'Date added'] : ['Prénom', 'Nom', 'Email', 'Téléphone', 'Adresse', 'Type', 'Statut', 'Régime alimentaire', 'Table', 'Hébergement', 'Commentaires', 'Source', 'Date ajout'];
    const rows = guests.map(g => [
      g.guest_first_name,
      g.guest_last_name,
      g.guest_email || '',
      g.guest_phone || '',
      g.guest_address || '',
      g.guest_type === 'adult' ? tr('Adulte', 'Adult') : tr('Enfant', 'Child'),
      getStatusBadge(g.rsvp_status).label,
      extractDietaryFromGuestNotes(g.notes) || '',
      getGuestTable(g),
      getGuestAccommodation(g),
      extractOtherGuestNotes(g.notes) || '',
      g.source,
      new Date(g.created_at).toLocaleDateString('fr-FR'),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(escapeCsvCell).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `liste-invites-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: tr('Export réussi', 'Export complete'),
      description: tr('Le fichier tableur a été téléchargé', 'The spreadsheet has been downloaded'),
    });
  };

  const filteredGuests = guests.filter(g =>
    g.guest_first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.guest_last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.guest_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.guest_phone?.includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <GuestWorkflowTip currentModule="guests" />
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-serif font-bold">{tr("Liste d'invités", 'Guest list')}</h2>
          <div className="mt-3 grid grid-cols-3 gap-2 md:hidden">
            {[
              [guests.length, tr('Invités', 'Guests')],
              [guests.filter(g => g.rsvp_status === 'confirmed').length, tr('Confirmés', 'Confirmed')],
              [guests.filter(g => g.rsvp_status === 'pending').length, tr('En attente', 'Pending')],
            ].map(([value, label]) => (
              <div key={String(label)} className="border border-border p-2 text-center">
                <p className="text-xl font-serif">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
          <p className="hidden md:block text-muted-foreground">
            {guests.length} {tr('invité', 'guest')}{guests.length > 1 ? 's' : ''} • 
            {guests.filter(g => g.guest_type === 'adult').length} {tr('adulte', 'adult')}{guests.filter(g => g.guest_type === 'adult').length > 1 ? 's' : ''} • 
            {guests.filter(g => g.guest_type === 'child').length} {tr('enfant', 'child')}{guests.filter(g => g.guest_type === 'child').length > 1 ? tr('s', 'ren') : ''}
          </p>
          <p className="hidden md:block text-sm text-muted-foreground mt-1">
            ✅ {guests.filter(g => g.rsvp_status === 'confirmed').length} {tr('confirmé', 'confirmed')}{!isEn && guests.filter(g => g.rsvp_status === 'confirmed').length > 1 ? 's' : ''} • 
            ⏳ {guests.filter(g => g.rsvp_status === 'pending').length} {tr('en attente', 'pending')} • 
            ❌ {guests.filter(g => g.rsvp_status === 'declined').length} {tr('absent', 'declined')}{!isEn && guests.filter(g => g.rsvp_status === 'declined').length > 1 ? 's' : ''}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 md:flex md:items-center md:gap-3">
          <Button variant="outline" className="hidden md:inline-flex" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            {tr('Export tableur', 'Export spreadsheet')}
          </Button>
          <Button variant="outline" className="hidden md:inline-flex" onClick={() => setIsImportOpen(true)}>
            <Upload className="h-4 w-4 mr-2" />
            {tr('Importer un fichier', 'Import a file')}
          </Button>
          <Button variant="outline" onClick={handleImportFromRsvp} disabled={importingRsvp}>
            {importingRsvp ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Inbox className="h-4 w-4 mr-2" />}
            {tr('Importer depuis le RSVP', 'Import from RSVP')}
          </Button>
          <Button variant="outline" onClick={() => setIsBulkNotesOpen(true)}>
            <Sparkles className="h-4 w-4 mr-2" />
            {tr('Notes en vrac (IA)', 'Quick notes (AI)')}
          </Button>
          <Button onClick={() => setIsAddOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {tr('Ajouter un invité', 'Add a guest')}
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={tr('Rechercher un invité...', 'Search a guest...')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {filteredGuests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">{tr('Aucun invité', 'No guests yet')}</h3>
            <p className="text-muted-foreground mb-6">
              {tr('Commencez par ajouter des invités manuellement ou en important un fichier', 'Start by adding guests manually or importing a file')}
            </p>
            <div className="flex justify-center gap-3">
              <Button onClick={() => setIsAddOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {tr('Ajouter un invité', 'Add a guest')}
              </Button>
              <Button variant="outline" onClick={() => setIsImportOpen(true)}>
                <Upload className="h-4 w-4 mr-2" />
                {tr('Importer un fichier', 'Import a file')}
              </Button>
              <Button variant="outline" onClick={() => setIsBulkNotesOpen(true)}>
                <Sparkles className="h-4 w-4 mr-2" />
                {tr('Notes en vrac (IA)', 'Quick notes (AI)')}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
        {/* Mobile : cartes tactiles, pas de défilement horizontal */}
        <ul className="md:hidden space-y-2">
          {filteredGuests.map((guest) => (
            <li key={guest.id} className="border border-border bg-background p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium truncate flex items-center gap-2">{guest.guest_color && <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: guest.guest_color }} aria-hidden="true" />}{guest.guest_first_name} {guest.guest_last_name}</p>
                  <p className="text-xs text-muted-foreground truncate">{[guest.guest_email, guest.guest_phone].filter(Boolean).join(' · ') || '-'}</p>
                </div>
                <div className="flex shrink-0">
                  <Button variant="ghost" size="icon" className="h-11 w-11" aria-label={tr('Modifier', 'Edit')} onClick={() => handleEdit(guest)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-11 w-11" aria-label={tr('Supprimer', 'Delete')} onClick={() => handleDelete(guest.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant={guest.guest_type === 'adult' ? 'default' : 'secondary'}>{guest.guest_type === 'adult' ? tr('Adulte', 'Adult') : tr('Enfant', 'Child')}</Badge>
                <select
                  value={guest.rsvp_status}
                  aria-label={tr('Statut', 'Status')}
                  onChange={(e) => handleStatusChange(guest.id, e.target.value as 'pending' | 'confirmed' | 'declined')}
                  className={`min-h-[36px] px-3 rounded-full text-sm font-medium border ${getStatusBadge(guest.rsvp_status).color}`}
                >
                  <option value="pending">{tr('En attente', 'Pending')}</option>
                  <option value="confirmed">{tr('Confirmé', 'Confirmed')}</option>
                  <option value="declined">{tr('Absent', 'Declined')}</option>
                </select>
              </div>
              {(getGuestTable(guest) || getGuestAccommodation(guest)) && (
                <p className="text-xs mt-2">{[getGuestTable(guest) && `🪑 ${getGuestTable(guest)}`, getGuestAccommodation(guest) && `🛏 ${getGuestAccommodation(guest)}`].filter(Boolean).join(' · ')}</p>
              )}
              {guest.notes && <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{[extractDietaryFromGuestNotes(guest.notes), extractOtherGuestNotes(guest.notes)].filter(Boolean).join(' · ')}</p>}
              {renderGuestTags(guest.notes)}
            </li>
          ))}
        </ul>
        <Card className="hidden md:block">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b bg-muted/30">
                  <tr>
                    <th className="text-left p-4 font-medium">{tr('Nom', 'Name')}</th>
                    <th className="text-left p-4 font-medium">Email</th>
                    <th className="text-left p-4 font-medium">{tr('Téléphone', 'Phone')}</th>
                    <th className="text-left p-4 font-medium">Type</th>
                    <th className="text-left p-4 font-medium">{tr('Statut', 'Status')}</th>
                    <th className="text-left p-4 font-medium">{tr('Régime', 'Diet')}</th>
                    <th className="text-left p-4 font-medium">Table</th>
                    <th className="text-left p-4 font-medium">{tr('Hébergement', 'Accommodation')}</th>
                    <th className="text-left p-4 font-medium">Notes</th>
                    <th className="text-left p-4 font-medium">Source</th>
                    <th className="text-right p-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGuests.map((guest) => (
                    <tr key={guest.id} className="border-b hover:bg-muted/20">
                      <td className="p-4">
                        <div className="font-medium flex items-center gap-2">
                          {guest.guest_color && <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: guest.guest_color }} aria-hidden="true" />}
                          {guest.guest_first_name} {guest.guest_last_name}
                        </div>
                        {guest.guest_address && (
                          <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                            {guest.guest_address}
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-sm">{guest.guest_email || '-'}</td>
                      <td className="p-4 text-sm">{guest.guest_phone || '-'}</td>
                      <td className="p-4">
                        <Badge variant={guest.guest_type === 'adult' ? 'default' : 'secondary'}>
                          {guest.guest_type === 'adult' ? tr('Adulte', 'Adult') : tr('Enfant', 'Child')}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <select
                          value={guest.rsvp_status}
                          onChange={(e) => handleStatusChange(guest.id, e.target.value as 'pending' | 'confirmed' | 'declined')}
                          className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${getStatusBadge(guest.rsvp_status).color}`}
                        >
                          <option value="pending">{tr('En attente', 'Pending')}</option>
                          <option value="confirmed">{tr('Confirmé', 'Confirmed')}</option>
                          <option value="declined">{tr('Absent', 'Declined')}</option>
                        </select>
                      </td>
                      <td className="p-4 text-sm max-w-[160px]">
                        <span className="truncate block" title={extractDietaryFromGuestNotes(guest.notes) || undefined}>{extractDietaryFromGuestNotes(guest.notes) || '-'}</span>
                        {renderGuestTags(guest.notes)}
                      </td>
                      <td className="p-4 text-sm whitespace-nowrap">{getGuestTable(guest) || '-'}</td>
                      <td className="p-4 text-sm max-w-[160px]"><span className="truncate block" title={getGuestAccommodation(guest) || undefined}>{getGuestAccommodation(guest) || '-'}</span></td>
                      <td className="p-4 text-sm text-muted-foreground max-w-[180px]"><span className="truncate block" title={extractOtherGuestNotes(guest.notes) || undefined}>{extractOtherGuestNotes(guest.notes) || '-'}</span></td>
                      <td className="p-4">
                        <Badge variant="outline">
                          {guest.source === 'manual' && tr('Manuel', 'Manual')}
                          {guest.source === 'excel' && 'Excel'}
                          {guest.source === 'txt' && tr('Texte', 'Text')}
                          {guest.source === 'rsvp' && 'RSVP'}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(guest)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(guest.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        </>
      )}

      <ExcelImportDialog
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        config={guestImport}
        existingKeys={new Set(guests.map((g: any) => guestImport.duplicateKey({ email: g.guest_email ?? '', first_name: g.guest_first_name, last_name: g.guest_last_name === '-' ? '' : g.guest_last_name })))}
        onImport={handleExcelGuestImport}
        hasWorkWithoutNewRows={(allRows) => allRows.some((row) => row.table?.trim() || isAccommodationName(row.accommodation))}
      />

      <GuestBulkNotesDialog
        isOpen={isBulkNotesOpen}
        onClose={() => setIsBulkNotesOpen(false)}
        onAdded={loadGuests}
      />

      <GuestManualAdd
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdded={loadGuests}
      />

      {editingGuest && (
        <GuestEditDialog
          guest={editingGuest}
          isOpen={isEditOpen}
          onClose={() => {
            setIsEditOpen(false);
            setEditingGuest(null);
          }}
          onUpdated={loadGuests}
        />
      )}
    </div>
  );
};

export default GuestListManager;
