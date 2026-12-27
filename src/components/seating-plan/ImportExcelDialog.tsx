import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { readImportFile, normalizeHeader } from '@/lib/excelImport';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { FileSpreadsheet, Upload } from 'lucide-react';
import { useWeddingScope } from '@/hooks/useWeddingScope';
import { guestSyncKey, syncGuestsToGuestList } from '@/lib/guestSeatingSync';

interface ImportExcelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planId: string;
  onImported: () => void;
}

export const ImportExcelDialog = ({ open, onOpenChange, planId, onImported }: ImportExcelDialogProps) => {
  const [loading, setLoading] = useState(false);
  const { weddingId } = useWeddingScope();
  const { i18n } = useTranslation();
  const tr = (fr: string, en: string) => (i18n.language?.startsWith('en') ? en : fr);
  const [preview, setPreview] = useState<any[]>([]);
  const [fullData, setFullData] = useState<any[]>([]);

  // Lit une valeur de ligne en tolérant casse/accents des en-têtes (Nom, Prénom, Tables...)
  const readCell = (row: any, names: string[]) => {
    const accepted = names.map(normalizeHeader);
    const header = Object.keys(row).find((h) => accepted.includes(normalizeHeader(h.replace(/\s*\*\s*$/, ''))));
    return header ? String(row[header] ?? '').trim() : '';
  };
  const getGuestName = (row: any) =>
    [readCell(row, ['Prénom', 'prenom', 'firstname', 'first_name']), readCell(row, ['Nom', 'name', 'lastname', 'last_name', 'nomdefamille'])]
      .filter(Boolean).join(' ').trim();
  // Colonne table : tout en-tête contenant table / placement (Table n°, N° Table, Nom de la table…)
  const getTableName = (row: any) => {
    const header = Object.keys(row).find((h) => /table|placement/.test(normalizeHeader(h)));
    return header ? String(row[header] ?? '').trim() : '';
  };
  const getDiet = (row: any) => readCell(row, ['Régime alimentaire', 'Régime', 'Restrictions', 'Restrictions alimentaires', 'allergies', 'allergie', 'diet', 'dietary requirements']);
  const getComment = (row: any) => readCell(row, ['Commentaire', 'Commentaires', 'Notes', 'note', 'comment', 'comments']);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const rows = await readImportFile(file);
      console.log('✅ Fichier lu:', rows.length);
      setFullData(rows);
      setPreview(rows.slice(0, 5));
    } catch (error: any) {
      console.error('❌ Lecture fichier impossible:', error);
      toast({ title: tr('Fichier illisible', 'Unreadable file'), description: '.xlsx, .xls, .csv', variant: 'destructive' });
    }
  };

  const handleImport = async () => {
    if (fullData.length === 0 || !planId) return;
    setLoading(true);
    try {
      const validRows = fullData.filter((row) => getGuestName(row));
      if (validRows.length === 0) {
        toast({ title: tr('Aucun invité valide', 'No valid guest'), description: tr('Votre fichier doit contenir une colonne "Nom" ou "Prénom"', 'Your file needs a "Name" or "First name" column'), variant: 'destructive' });
        return;
      }

      // Tables : réutilise celles du plan, crée les manquantes
      const { data: existingTables, error: tablesError } = await supabase
        .from('seating_tables').select('id, table_name, table_number').eq('seating_plan_id', planId);
      if (tablesError) throw tablesError;
      const tableIdByName = new Map<string, string>();
      (existingTables || []).forEach((t) => tableIdByName.set(normalizeHeader(t.table_name), t.id));
      const countByTable = new Map<string, { label: string; count: number }>();
      validRows.forEach((row) => {
        const label = getTableName(row);
        if (!label) return;
        const key = normalizeHeader(label);
        const entry = countByTable.get(key) || { label, count: 0 };
        entry.count++;
        countByTable.set(key, entry);
      });
      let nextNumber = Math.max(0, ...(existingTables || []).map((t) => t.table_number || 0)) + 1;
      const tablesToCreate = [...countByTable.entries()].filter(([key]) => !tableIdByName.has(key)).map(([, { label, count }], index) => ({
        seating_plan_id: planId,
        table_name: label,
        table_number: nextNumber++,
        capacity: Math.min(30, Math.max(8, count)),
        shape: 'round',
        color: '#8B7355',
        position_x: 120 + (index % 4) * 220,
        position_y: 100 + Math.floor(index / 4) * 220,
      }));
      if (tablesToCreate.length > 0) {
        const { data: createdTables, error: createError } = await supabase.from('seating_tables').insert(tablesToCreate).select('id, table_name');
        if (createError) throw createError;
        (createdTables || []).forEach((t) => tableIdByName.set(normalizeHeader(t.table_name), t.id));
        // Relecture : garantit le vrai id même si l'insert ne renvoie rien
        const { data: allTables, error: reloadError } = await supabase.from('seating_tables').select('id, table_name').eq('seating_plan_id', planId);
        if (reloadError) throw reloadError;
        (allTables || []).forEach((t) => tableIdByName.set(normalizeHeader(t.table_name), t.id));
      }

      const guestsToImport = validRows.map((row) => {
        const guestType = readCell(row, ['Type']).toLowerCase();
        const tableLabel = getTableName(row);
        return {
          seating_plan_id: planId,
          table_id: tableLabel ? tableIdByName.get(normalizeHeader(tableLabel)) ?? null : null,
          guest_name: getGuestName(row).slice(0, 200),
          guest_type: ['adult', 'child', 'vip'].includes(guestType) ? guestType : 'adult',
          dietary_restrictions: getDiet(row) || null,
          notes: getComment(row) || null,
        };
      });

      // Anti-doublon : un invité déjà présent dans le plan est seulement placé à sa table, jamais recréé
      const { data: seatedGuests, error: seatedError } = await supabase
        .from('seating_assignments').select('id, guest_name, table_id').eq('seating_plan_id', planId);
      if (seatedError) throw seatedError;
      const seatedByKey = new Map((seatedGuests || []).map((g) => [guestSyncKey(g.guest_name), g]));
      const newGuests: typeof guestsToImport = [];
      const idsToMoveByTable = new Map<string, string[]>();
      guestsToImport.forEach((guest) => {
        const key = guestSyncKey(guest.guest_name);
        const seated = seatedByKey.get(key);
        if (!seated) {
          seatedByKey.set(key, { id: '', guest_name: guest.guest_name, table_id: guest.table_id });
          newGuests.push(guest);
        } else if (seated.id && guest.table_id && seated.table_id !== guest.table_id) {
          idsToMoveByTable.set(guest.table_id, [...(idsToMoveByTable.get(guest.table_id) || []), seated.id]);
        }
      });
      if (newGuests.length > 0) {
        const { error } = await supabase.from('seating_assignments').insert(newGuests);
        if (error) throw error;
      }
      for (const [tableId, guestIds] of idsToMoveByTable) {
        const { error: moveError } = await supabase.from('seating_assignments').update({ table_id: tableId, seat_number: null }).in('id', guestIds);
        if (moveError) throw moveError;
      }
      const movedCount = [...idsToMoveByTable.values()].reduce((sum, ids) => sum + ids.length, 0);

      // Les invités importés ici rejoignent aussi la liste d'invités (sans doublon)
      const addedToGuestList = await syncGuestsToGuestList(
        supabase,
        guestsToImport.map((g) => ({ name: g.guest_name, guestType: g.guest_type, dietary: g.dietary_restrictions })),
        weddingId,
        'excel'
      );

      const placedCount = newGuests.filter((g) => g.table_id).length + movedCount;
      toast({
        title: tr('Import réussi', 'Import successful'),
        description: tr(
          `${newGuests.length} nouvel(s) invité(s), ${placedCount} placé(s) · ${tablesToCreate.length} table(s) créée(s) · ${addedToGuestList} ajouté(s) à la liste d'invités`,
          `${newGuests.length} new guest(s), ${placedCount} seated · ${tablesToCreate.length} table(s) created · ${addedToGuestList} added to the guest list`
        ),
      });
      onImported();
      onOpenChange(false);
      setPreview([]);
      setFullData([]);
    } catch (error: any) {
      console.error('❌ Erreur import Excel:', error);
      toast({ title: tr('Erreur', 'Error'), description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            {tr('Importer depuis Excel/CSV', 'Import from Excel/CSV')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="border-2 border-dashed rounded-lg p-6 text-center">
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <Button variant="outline" asChild>
                <span>{tr('Choisir un fichier tableur', 'Choose a spreadsheet file')}</span>
              </Button>
            </label>
            <p className="text-sm text-muted-foreground mt-2">
              {tr('Excel ou CSV avec colonnes :', 'Excel or CSV with columns:')} {i18n.language?.startsWith('en') ? <><strong>First name</strong>, <strong>Last name</strong>, Table, Dietary requirements, Notes</> : <><strong>Prénom</strong>, <strong>Nom</strong>, Table, Régime alimentaire, Commentaire</>}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {tr('Les tables indiquées sont créées automatiquement', 'Listed tables are created automatically')}
            </p>
          </div>

          {preview.length > 0 && (
            <div>
              <p className="font-medium mb-2">
                {tr(`Prévisualisation (${fullData.length} ligne(s) au total) :`, `Preview (${fullData.length} row(s) in total):`)}
              </p>
              <div className="border rounded-sm p-3 max-h-48 overflow-y-auto bg-muted/30">
                {preview.map((row, i) => (
                  <div key={i} className="text-sm py-1 border-b last:border-0">
                    <span className="font-medium">
                      {getGuestName(row)}
                    </span>
                    {getTableName(row) && ` · ${tr('Table', 'Table')} : ${getTableName(row)}`}
                    {getDiet(row) && ` · ${tr('Régime', 'Diet')} : ${getDiet(row)}`}
                  </div>
                ))}
                {fullData.length > 5 && (
                  <p className="text-xs text-muted-foreground mt-2 italic">
                    {tr(`... et ${fullData.length - 5} autre(s) ligne(s)`, `... and ${fullData.length - 5} more row(s)`)}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {tr('Annuler', 'Cancel')}
          </Button>
          <Button onClick={handleImport} disabled={loading || fullData.length === 0}>
            {loading ? 'Import...' : tr(`Importer ${fullData.length} invité(s)`, `Import ${fullData.length} guest(s)`)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
