import { useWedding } from '@/contexts/WeddingContext';
import { parseRetroplanningNotes } from '@/lib/parseRetroplanningNotes.functions';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, addMonths, isSameMonth, isToday } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { Plus, Pencil, Trash2, Loader2, List as ListIcon, CalendarDays, Sparkles, GitCommitVertical, ChevronLeft, ChevronRight, BookOpen, Printer, LayoutGrid, Wand2, Upload } from 'lucide-react';
import ExcelImportDialog from '@/components/import/ExcelImportDialog';
import { retroplanningImport } from '@/lib/importModules';
import { parseImportDate } from '@/lib/excelImport';
import { RETROPLANNING_TASK_CATALOG } from '@/data/retroplanningTaskCatalog';
import { computeStepDate, periodLabel } from './ImportTaskCatalogDialog';
import { fetchProTaskTemplates } from '@/pages/pro/Referentiels';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useWeddingScope } from '@/hooks/useWeddingScope';
import RetroplanningShareButton from './RetroplanningShareButton';
import CoupleShareButton from './CoupleShareButton';
import ImportTaskCatalogDialog, { type CatalogStepDraft } from './ImportTaskCatalogDialog';
import RetroplanningFrise, { RetroplanningSummary } from './RetroplanningFrise';
import { exportRetroplanningPdf } from '@/services/retroplanningPdfExport';

export type ManualStepStatus = 'pending' | 'in_progress' | 'completed';

export interface ManualStep {
  id: string;
  title: string;
  date: string; // yyyy-MM-dd, optionnel
  period: string; // ex. "J-6 mois"
  category: string;
  status: ManualStepStatus;
  note: string;
  stakeholder?: string;
}

export const STAKEHOLDER_LABELS: Record<string, { fr: string; en: string }> = {
  planner: { fr: 'Wedding planner', en: 'Wedding planner' },
  couple: { fr: 'Les mariés', en: 'The couple' },
  bride: { fr: 'La mariée', en: 'The bride' },
  groom: { fr: 'Le marié', en: 'The groom' },
  parents: { fr: 'Les parents', en: 'Parents' },
  witnesses: { fr: 'Les témoins', en: 'Witnesses' },
  vendor: { fr: 'Prestataire', en: 'Vendor' },
};

export const MANUAL_STATUS_LABELS: Record<ManualStepStatus, { fr: string; en: string; className: string }> = {
  pending: { fr: 'À faire', en: 'To do', className: 'bg-muted text-foreground' },
  in_progress: { fr: 'En cours', en: 'In progress', className: 'bg-secondary text-secondary-foreground' },
  completed: { fr: 'Terminé', en: 'Done', className: 'bg-primary text-primary-foreground' },
};

const EMPTY_STEP: ManualStep = { id: '', title: '', date: '', period: '', category: '', status: 'pending', note: '', stakeholder: '' };

export const sortManualSteps = (steps: ManualStep[]) =>
  [...steps].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));

const RetroplanningManuel = () => {
  const { i18n } = useTranslation();
  const isEnglish = i18n.language.startsWith('en');
  const dateLocale = isEnglish ? enUS : fr;
  const { toast } = useToast();
  const { weddingId, scopeQuery, withWedding } = useWeddingScope();
  const { currentWedding, accountType } = useWedding();
  const [steps, setSteps] = useState<ManualStep[]>([]);
  const [retroplanningId, setRetroplanningId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<'frise' | 'list' | 'kanban' | 'calendar' | 'overview'>('list');
  const [editingStep, setEditingStep] = useState<ManualStep | null>(null);
  const [weddingDate, setWeddingDate] = useState('');
  const [inputMode, setInputMode] = useState<'quick' | 'notes'>('quick');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDate, setQuickDate] = useState('');
  const [quickStakeholder, setQuickStakeholder] = useState('');
  const [stakeholderFilter, setStakeholderFilter] = useState('all');
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [noteText, setNoteText] = useState('');
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedStepIds, setSelectedStepIds] = useState<Set<string>>(new Set());
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportView, setExportView] = useState<'list' | 'kanban' | 'calendar' | 'frise'>('list');
  const [exportRole, setExportRole] = useState('all');
  const db = supabase as any;

  useEffect(() => {
    const loadManualRetroplanning = async () => {
      setIsLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data, error } = await scopeQuery(
          db.from('wedding_retroplanning').select('id, timeline_data, wedding_date').eq('user_id', user.id).eq('mode', 'manual')
        ).order('created_at', { ascending: false }).limit(1).maybeSingle();
        if (error) throw error;
        setRetroplanningId(data?.id ?? null);
        setWeddingDate(data?.wedding_date || currentWedding?.wedding_date || '');
        setSteps(Array.isArray(data?.timeline_data) ? data.timeline_data : []);
      } catch (error) {
        console.error('❌ loadManualRetroplanning failed:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadManualRetroplanning();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  const persistSteps = async (nextSteps: ManualStep[], nextWeddingDate: string = weddingDate) => {
    setSteps(nextSteps);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');
      if (retroplanningId) {
        const { error } = await db.from('wedding_retroplanning')
          .update({ timeline_data: nextSteps, ...(nextWeddingDate ? { wedding_date: nextWeddingDate } : {}), updated_at: new Date().toISOString() })
          .eq('id', retroplanningId);
        if (error) throw error;
      } else {
        const firstDate = nextWeddingDate || nextSteps.find((step) => step.date)?.date || new Date().toISOString().slice(0, 10);
        const { data, error } = await db.from('wedding_retroplanning')
          .insert([withWedding({
            user_id: user.id,
            mode: 'manual',
            title: isEnglish ? 'Wedding timeline' : 'Rétroplanning',
            wedding_date: firstDate,
            timeline_data: nextSteps,
            categories: [],
            milestones: [],
            progress: {},
            language: isEnglish ? 'en' : 'fr',
          })])
          .select('id')
          .single();
        if (error) throw error;
        setRetroplanningId(data.id);
      }
    } catch (error) {
      console.error('❌ persistSteps failed:', error);
      toast({ title: isEnglish ? 'Error' : 'Erreur', description: isEnglish ? 'Unable to save' : 'Impossible d\'enregistrer', variant: 'destructive' });
    }
  };

  const handleSaveStep = () => {
    if (!editingStep?.title.trim()) return;
    const stepToSave = { ...editingStep, title: editingStep.title.trim(), id: editingStep.id || crypto.randomUUID() };
    const exists = steps.some((step) => step.id === stepToSave.id);
    persistSteps(exists ? steps.map((step) => (step.id === stepToSave.id ? stepToSave : step)) : [...steps, stepToSave]);
    setEditingStep(null);
  };

  const handleDeleteStep = (stepId: string) => {
    if (!confirm(isEnglish ? 'Delete this step?' : 'Supprimer cette étape ?')) return;
    persistSteps(steps.filter((step) => step.id !== stepId));
  };

  const handleDeleteSelected = () => {
    if (!confirm(isEnglish ? `Delete ${selectedStepIds.size} selected steps?` : `Supprimer les ${selectedStepIds.size} étapes sélectionnées ?`)) return;
    persistSteps(steps.filter((step) => !selectedStepIds.has(step.id)));
    setSelectedStepIds(new Set());
  };

  const handleDeleteAll = () => {
    if (!confirm(isEnglish ? 'Delete ALL steps and start over? This cannot be undone.' : 'Supprimer TOUTES les étapes pour recommencer ? Action irréversible.')) return;
    persistSteps([]);
    setSelectedStepIds(new Set());
  };

  const handleGenerateFromNote = async () => {
    if (noteText.trim().length < 3) return;
    setIsGenerating(true);
    try {
      const data = await parseRetroplanningNotes({
        data: { noteText: noteText.trim(), weddingDate, language: isEnglish ? 'en' : 'fr' },
      });
      if (data?.error) throw new Error(data.error);
      const newSteps: ManualStep[] = (data.steps || []).map((step: Omit<ManualStep, 'id' | 'status'>) => ({ ...step, id: crypto.randomUUID(), status: 'pending' }));
      if (!newSteps.length) throw new Error(isEnglish ? 'No steps found' : 'Aucune étape trouvée');
      await persistSteps([...steps, ...newSteps]);
      toast({ title: isEnglish ? `${newSteps.length} steps added` : `${newSteps.length} étapes ajoutées` });
      setNoteText('');
      setView('frise');
    } catch (error) {
      console.error('❌ handleGenerateFromNote failed:', error);
      toast({ title: isEnglish ? 'Error' : 'Erreur', description: (error as Error).message, variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  const sortedSteps = useMemo(() => sortManualSteps(steps), [steps]);
  const counts = useMemo(() => ({
    pending: steps.filter((step) => step.status === 'pending').length,
    in_progress: steps.filter((step) => step.status === 'in_progress').length,
    completed: steps.filter((step) => step.status === 'completed').length,
  }), [steps]);

  // Ajout rapide : Entrée ajoute, un collage multi-lignes ajoute une étape par ligne
  const handleQuickAdd = () => {
    const titles = quickTitle.split('\n').map((line) => line.replace(/^[-•*\d.)\s]+/, '').trim()).filter(Boolean);
    if (!titles.length) return;
    const newSteps = titles.map((title) => ({ ...EMPTY_STEP, id: crypto.randomUUID(), title: title.slice(0, 200), date: quickDate, stakeholder: quickStakeholder }));
    persistSteps([...steps, ...newSteps]);
    setQuickTitle('');
  };

  const [isExcelImportOpen, setIsExcelImportOpen] = useState(false);
  const handleExcelStepImport = async (rows: Record<string, string>[]) => {
    const newSteps = rows.map((r) => ({ ...EMPTY_STEP, id: crypto.randomUUID(), title: (r["title"] ?? '').slice(0, 200), period: r["period"] || '', date: parseImportDate(r["date"]), category: r["category"] || '', note: r["note"] || '' }));
    await persistSteps([...steps, ...newSteps]);
    return newSteps.length;
  };

  const handleImportFromCatalog = (drafts: CatalogStepDraft[]) => {
    const newSteps = drafts.map((draft) => ({ ...EMPTY_STEP, ...draft, id: crypto.randomUUID() }));
    persistSteps([...steps, ...newSteps]);
    toast({ title: isEnglish ? `${newSteps.length} tasks added` : `${newSteps.length} tâches ajoutées` });
  };

  // Trame standard : charge tout le catalogue en 1 clic (sans doublons de titre), dates calculées depuis la date du mariage
  const handleLoadStandardTemplate = async () => {
    const existingTitles = new Set(steps.map((step) => step.title.toLowerCase()));
    // Catalogue de tâches du pro (/pro/referentiels) ajouté à la trame Mariable
    const proTemplates = await fetchProTaskTemplates();
    const templateTasks = [
      ...RETROPLANNING_TASK_CATALOG.map((catalogTask) => ({ title: isEnglish ? catalogTask.en : catalogTask.fr, monthsBefore: catalogTask.monthsBefore, category: catalogTask.category, stakeholder: catalogTask.stakeholder })),
      ...proTemplates.map((proTask) => ({ title: proTask.title, monthsBefore: proTask.months_before, category: proTask.category, stakeholder: proTask.stakeholder })),
    ];
    const newSteps = templateTasks
      .map((catalogTask) => ({
        ...EMPTY_STEP,
        id: crypto.randomUUID(),
        title: catalogTask.title,
        date: computeStepDate(weddingDate, catalogTask.monthsBefore),
        period: periodLabel(catalogTask.monthsBefore, isEnglish),
        category: catalogTask.category,
        stakeholder: catalogTask.stakeholder,
      }))
      .filter((step) => !existingTitles.has(step.title.toLowerCase()) && existingTitles.add(step.title.toLowerCase()));
    if (!newSteps.length) {
      toast({ title: isEnglish ? 'Standard template already loaded' : 'Trame standard déjà chargée' });
      return;
    }
    persistSteps([...steps, ...newSteps]);
    toast({ title: isEnglish ? `${newSteps.length} tasks added — edit them freely` : `${newSteps.length} tâches ajoutées — modifiez-les librement` });
  };

  // Mes tâches habituelles : injecte uniquement le catalogue de tâches du pro
  const handleLoadMyTasks = async () => {
    const proTemplates = await fetchProTaskTemplates();
    if (!proTemplates.length) {
      toast({ title: isEnglish ? 'Your task catalog is empty' : 'Votre catalogue de tâches est vide', description: isEnglish ? 'Add your usual tasks in Pro space → Templates & catalogs.' : 'Ajoutez vos tâches habituelles dans Espace pro → Modèles & catalogues.' });
      return;
    }
    const existingTitles = new Set(steps.map((step) => step.title.toLowerCase()));
    const newSteps = proTemplates
      .map((proTask) => ({ ...EMPTY_STEP, id: crypto.randomUUID(), title: proTask.title, date: computeStepDate(weddingDate, proTask.months_before), period: periodLabel(proTask.months_before, isEnglish), category: proTask.category, stakeholder: proTask.stakeholder }))
      .filter((step) => !existingTitles.has(step.title.toLowerCase()) && existingTitles.add(step.title.toLowerCase()));
    if (!newSteps.length) { toast({ title: isEnglish ? 'Already added' : 'Déjà ajoutées' }); return; }
    persistSteps([...steps, ...newSteps]);
    toast({ title: isEnglish ? `${newSteps.length} tasks added` : `${newSteps.length} tâches ajoutées` });
  };

  // Export PDF : génère un vrai fichier selon la vue et le rôle choisis, téléchargé directement
  const handleExportPdf = () => {
    try {
      const exportSteps = exportRole === 'all' ? sortedSteps : sortedSteps.filter((step) => step.stakeholder === exportRole);
      exportRetroplanningPdf({
        steps: exportSteps, view: exportView, weddingDate, calendarMonth, isEnglish,
        roleLabel: exportRole === 'all' ? '' : stakeholderLabel(exportRole),
        stakeholderLabel,
      });
      setIsExportOpen(false);
    } catch (error) {
      console.error('❌ handleExportPdf failed:', error);
      toast({ title: isEnglish ? 'PDF export failed' : 'Échec de l\'export PDF', variant: 'destructive' });
    }
  };

  const updateStep = (stepId: string, patch: Partial<ManualStep>) =>
    persistSteps(steps.map((item) => (item.id === stepId ? { ...item, ...patch } : item)));

  const visibleSteps = useMemo(
    () => (stakeholderFilter === 'all' ? sortedSteps : sortedSteps.filter((step) => step.stakeholder === stakeholderFilter)),
    [sortedSteps, stakeholderFilter]
  );

  const calendarDays = useMemo(() => eachDayOfInterval({
    start: startOfWeek(startOfMonth(calendarMonth), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(calendarMonth), { weekStartsOn: 1 }),
  }), [calendarMonth]);

  const stakeholderLabel = (key?: string) => (key && STAKEHOLDER_LABELS[key] ? STAKEHOLDER_LABELS[key][isEnglish ? 'en' : 'fr'] : '');
  const weekDayLabels = isEnglish ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  if (isLoading) return <Loader2 className="h-8 w-8 animate-spin mx-auto my-12" />;

  const renderStepRow = (step: ManualStep) => (
    <div key={step.id} className="grid grid-cols-[auto_1fr_auto] sm:grid-cols-[auto_1fr_150px_160px_auto] items-center gap-2 border-b border-border py-2">
      <div className="flex items-center gap-2">
      <input type="checkbox" className="h-4 w-4 accent-primary" aria-label={isEnglish ? 'Select' : 'Sélectionner'}
        checked={selectedStepIds.has(step.id)}
        onChange={(e) => setSelectedStepIds((prev) => { const next = new Set(prev); if (e.target.checked) next.add(step.id); else next.delete(step.id); return next; })} />
      <Checkbox checked={step.status === 'completed'} aria-label={isEnglish ? 'Done' : 'Terminé'}
        onCheckedChange={(checked) => updateStep(step.id, { status: checked ? 'completed' : 'pending' })} />
      </div>
      <Input defaultValue={step.title} maxLength={200} aria-label={isEnglish ? 'Title' : 'Titre'}
        className={`border-0 shadow-none px-1 h-9 focus-visible:ring-1 ${step.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}
        onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== step.title && updateStep(step.id, { title: e.target.value.trim() })}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
      <div className="flex gap-1 sm:hidden row-span-1">
        <Button variant="ghost" size="icon" aria-label={isEnglish ? 'Edit' : 'Modifier'} onClick={() => setEditingStep(step)}><Pencil className="h-4 w-4" /></Button>
      </div>
      <Input type="date" value={step.date} aria-label="Date" className="h-9 col-span-3 sm:col-span-1" onChange={(e) => updateStep(step.id, { date: e.target.value })} />
      <Select value={step.stakeholder || 'none'} onValueChange={(value) => updateStep(step.id, { stakeholder: value === 'none' ? '' : value })}>
        <SelectTrigger className="h-9 col-span-2 sm:col-span-1" aria-label={isEnglish ? 'Stakeholder' : 'Partie prenante'}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="none">{isEnglish ? 'Nobody' : 'Personne'}</SelectItem>
          {Object.keys(STAKEHOLDER_LABELS).map((key) => <SelectItem key={key} value={key}>{stakeholderLabel(key)}</SelectItem>)}
        </SelectContent>
      </Select>
      <div className="flex gap-1 justify-end">
        <Button variant="ghost" size="icon" className="hidden sm:inline-flex" aria-label={isEnglish ? 'Edit' : 'Modifier'} onClick={() => setEditingStep(step)}><Pencil className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" aria-label={isEnglish ? 'Delete' : 'Supprimer'} onClick={() => handleDeleteStep(step.id)}><Trash2 className="h-4 w-4" /></Button>
      </div>
    </div>
  );

  return (
    <Card>
      <CardContent className="p-4 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-2xl font-serif">{isEnglish ? 'Overall wedding planning' : 'Planning global du mariage'}{stakeholderFilter !== 'all' && <span className="hidden print:inline"> — {stakeholderLabel(stakeholderFilter)}</span>}</h2>
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button variant="outline" onClick={() => { setExportView(view === 'overview' ? 'list' : view); setExportRole(stakeholderFilter); setIsExportOpen(true); }}><Printer className="h-4 w-4 mr-2" />{isEnglish ? 'Export PDF' : 'Exporter en PDF'}</Button>
            <RetroplanningShareButton retroplanningId={retroplanningId} />
            {accountType === 'b2b' && <CoupleShareButton steps={steps} weddingDate={weddingDate} isEnglish={isEnglish} />}
          </div>
        </div>

        <div className="sm:w-56 print:hidden">
          <Label htmlFor="retro-wedding-date">{isEnglish ? 'Wedding date' : 'Date du mariage'}</Label>
          <Input id="retro-wedding-date" type="date" value={weddingDate} onChange={(e) => { setWeddingDate(e.target.value); if (e.target.value) persistSteps(steps, e.target.value); }} />
        </div>

        {/* Espace de création unique */}
        <div className="border border-editorial-olive/30 bg-editorial-beige p-4 space-y-3 print:hidden">
          <div className="flex flex-wrap gap-1 bg-background p-1 w-fit">
            <Button variant={inputMode === 'quick' ? 'default' : 'ghost'} size="sm" onClick={() => setInputMode('quick')}><Plus className="h-4 w-4 mr-1" />{isEnglish ? 'Quick add' : 'Saisie rapide'}</Button>
            <Button variant={inputMode === 'notes' ? 'default' : 'ghost'} size="sm" onClick={() => setInputMode('notes')}><Sparkles className="h-4 w-4 mr-1" />{isEnglish ? 'Notes → AI' : 'Notes en vrac (IA)'}</Button>
            <Button variant="ghost" size="sm" onClick={() => setIsCatalogOpen(true)}><BookOpen className="h-4 w-4 mr-1" />{isEnglish ? 'Catalogue' : 'Catalogue'}</Button>
            <Button variant="ghost" size="sm" onClick={handleLoadStandardTemplate}><Wand2 className="h-4 w-4 mr-1" />{isEnglish ? 'Standard template' : 'Trame standard'}</Button>
            <Button variant="ghost" size="sm" onClick={handleLoadMyTasks}><BookOpen className="h-4 w-4 mr-1" />{isEnglish ? 'My usual tasks' : 'Mes tâches habituelles'}</Button>
            <Button variant="ghost" size="sm" onClick={() => setIsExcelImportOpen(true)}><Upload className="h-4 w-4 mr-1" />{isEnglish ? 'Import Excel' : 'Importer Excel'}</Button>
            <ExcelImportDialog open={isExcelImportOpen} onOpenChange={setIsExcelImportOpen} config={retroplanningImport} existingKeys={new Set(steps.map((s) => retroplanningImport.duplicateKey({ title: s.title })))} onImport={handleExcelStepImport} />
          </div>
          {inputMode === 'quick' ? (
            <>
              <div className="flex flex-col sm:flex-row gap-2">
                <Textarea rows={1} value={quickTitle} maxLength={4000}
                  placeholder={isEnglish ? 'Type a step and press Enter (or paste several lines)' : 'Tapez une étape puis Entrée (ou collez plusieurs lignes)'}
                  aria-label={isEnglish ? 'New step' : 'Nouvelle étape'} className="flex-1 min-h-10 resize-none bg-background"
                  onChange={(e) => setQuickTitle(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleQuickAdd(); } }} />
                <Input type="date" value={quickDate} onChange={(e) => setQuickDate(e.target.value)} aria-label="Date" className="sm:w-40 bg-background" />
                <Select value={quickStakeholder || 'none'} onValueChange={(value) => setQuickStakeholder(value === 'none' ? '' : value)}>
                  <SelectTrigger className="sm:w-44 bg-background" aria-label={isEnglish ? 'Stakeholder' : 'Partie prenante'}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{isEnglish ? 'Who?' : 'Qui ?'}</SelectItem>
                    {Object.keys(STAKEHOLDER_LABELS).map((key) => <SelectItem key={key} value={key}>{stakeholderLabel(key)}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button onClick={handleQuickAdd} disabled={!quickTitle.trim()}>{isEnglish ? 'Add' : 'Ajouter'}</Button>
              </div>
              <p className="text-xs text-muted-foreground">{isEnglish ? 'Date and stakeholder stay selected so you can chain entries.' : 'La date et la partie prenante restent sélectionnées pour enchaîner les saisies.'}</p>
            </>
          ) : (
            <>
              <Textarea rows={6} value={noteText} maxLength={8000} onChange={(e) => setNoteText(e.target.value)} className="bg-background"
                placeholder={isEnglish ? 'Paste your meeting notes: "venue in Jan, caterer tasting in March, invites end of May, witnesses organise the bachelor party"…' : 'Collez vos notes : « lieu en janvier, dégustation traiteur en mars, faire-part fin mai, les témoins organisent l\'EVJF »…'}
                aria-label="Notes" />
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                {!weddingDate && <p className="text-xs text-muted-foreground">{isEnglish ? 'Tip: set the wedding date first for accurate dates.' : 'Astuce : renseignez la date du mariage pour des dates précises.'}</p>}
                <Button className="sm:ml-auto" onClick={handleGenerateFromNote} disabled={isGenerating || noteText.trim().length < 3}>
                  {isGenerating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                  {isEnglish ? 'Turn into steps' : 'Transformer en étapes'}
                </Button>
              </div>
            </>
          )}
        </div>

        <ImportTaskCatalogDialog open={isCatalogOpen} onOpenChange={setIsCatalogOpen} weddingDate={weddingDate} isEnglish={isEnglish} onImport={handleImportFromCatalog} />

        <div className="flex flex-col sm:flex-row justify-between gap-3 print:hidden">
          <div className="flex gap-1 bg-muted p-1 w-fit">
            <Button variant={view === 'overview' ? 'outline' : 'ghost'} size="sm" onClick={() => setView('overview')}><Sparkles className="h-4 w-4 mr-1" />{isEnglish ? 'Overview' : "Vue d'ensemble"}</Button>
            <Button variant={view === 'list' ? 'outline' : 'ghost'} size="sm" onClick={() => setView('list')}><ListIcon className="h-4 w-4 mr-1" />{isEnglish ? 'List' : 'Liste'}</Button>
            <Button variant={view === 'kanban' ? 'outline' : 'ghost'} size="sm" onClick={() => setView('kanban')}><LayoutGrid className="h-4 w-4 mr-1" />Kanban</Button>
            <Button variant={view === 'calendar' ? 'outline' : 'ghost'} size="sm" onClick={() => setView('calendar')}><CalendarDays className="h-4 w-4 mr-1" />{isEnglish ? 'Calendar' : 'Calendrier'}</Button>
            <Button variant={view === 'frise' ? 'outline' : 'ghost'} size="sm" onClick={() => setView('frise')}><GitCommitVertical className="h-4 w-4 mr-1" />{isEnglish ? 'Timeline' : 'Frise'}</Button>
          </div>
          <Select value={stakeholderFilter} onValueChange={setStakeholderFilter}>
            <SelectTrigger className="sm:w-52" aria-label={isEnglish ? 'Filter by stakeholder' : 'Filtrer par partie prenante'}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isEnglish ? 'Everyone' : 'Tout le monde'}</SelectItem>
              {Object.keys(STAKEHOLDER_LABELS).map((key) => <SelectItem key={key} value={key}>{stakeholderLabel(key)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {steps.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">{isEnglish ? 'No steps yet. Type a step above, or paste your notes and let AI build your timeline.' : 'Aucune étape pour le moment. Tapez une étape ci-dessus, ou collez vos notes et laissez l\'IA créer votre rétroplanning.'}</p>
        ) : view === 'overview' ? (
          <div className="space-y-4">
        <RetroplanningSummary steps={steps} weddingDate={weddingDate || null} isEnglish={isEnglish} />

        <div className="grid grid-cols-3 gap-3 print:hidden">
          {(Object.keys(MANUAL_STATUS_LABELS) as ManualStepStatus[]).map((status) => (
            <div key={status} className="border border-border p-3 sm:p-4">
              <p className="text-sm text-muted-foreground">{MANUAL_STATUS_LABELS[status][isEnglish ? 'en' : 'fr']}</p>
              <p className="text-2xl font-semibold">{counts[status]}</p>
            </div>
          ))}
        </div>

          </div>
        ) : view === 'frise' ? (
          <RetroplanningFrise steps={visibleSteps} weddingDate={weddingDate || null} isEnglish={isEnglish} />
        ) : view === 'list' ? (
          <div>
            <div className="flex flex-wrap items-center gap-3 border-b border-border pb-2 text-sm print:hidden">
              <label className="flex items-center gap-2 min-h-11 cursor-pointer">
                <input type="checkbox" className="h-4 w-4 accent-primary"
                  checked={visibleSteps.length > 0 && visibleSteps.every((step) => selectedStepIds.has(step.id))}
                  onChange={(e) => setSelectedStepIds(e.target.checked ? new Set(visibleSteps.map((step) => step.id)) : new Set())} />
                {isEnglish ? 'Select all' : 'Tout sélectionner'}
              </label>
              {selectedStepIds.size > 0 && (
                <Button variant="destructive" size="sm" onClick={handleDeleteSelected}>
                  <Trash2 className="h-4 w-4 mr-1" />{isEnglish ? `Delete selection (${selectedStepIds.size})` : `Supprimer la sélection (${selectedStepIds.size})`}
                </Button>
              )}
              <Button variant="ghost" size="sm" className="ml-auto text-destructive" onClick={handleDeleteAll}>
                {isEnglish ? 'Delete everything' : 'Tout supprimer'}
              </Button>
            </div>
            {visibleSteps.map(renderStepRow)}
          </div>
        ) : view === 'kanban' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(Object.keys(MANUAL_STATUS_LABELS) as ManualStepStatus[]).map((status) => (
              <div key={status} className="bg-muted/40 border border-border p-3 space-y-2 min-h-[120px]">
                <p className="font-serif text-lg">{MANUAL_STATUS_LABELS[status][isEnglish ? 'en' : 'fr']} <span className="text-sm text-muted-foreground">({visibleSteps.filter((step) => step.status === status).length})</span></p>
                {visibleSteps.filter((step) => step.status === status).map((step) => (
                  <div key={step.id} className="bg-card border border-border p-3 space-y-2">
                    <button type="button" className="text-left text-sm font-medium w-full" onClick={() => setEditingStep(step)}>{step.title}</button>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                      {step.date && <span>{format(new Date(`${step.date}T12:00:00`), 'd MMM yyyy', { locale: dateLocale })}</span>}
                      {step.stakeholder && <span>· {stakeholderLabel(step.stakeholder)}</span>}
                    </div>
                    <Select value={step.status} onValueChange={(value) => updateStep(step.id, { status: value as ManualStepStatus })}>
                      <SelectTrigger className="h-8 text-xs" aria-label={isEnglish ? 'Status' : 'Statut'}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {(Object.keys(MANUAL_STATUS_LABELS) as ManualStepStatus[]).map((key) => <SelectItem key={key} value={key}>{MANUAL_STATUS_LABELS[key][isEnglish ? 'en' : 'fr']}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Button variant="ghost" size="icon" aria-label={isEnglish ? 'Previous month' : 'Mois précédent'} onClick={() => setCalendarMonth(addMonths(calendarMonth, -1))}><ChevronLeft className="h-4 w-4" /></Button>
              <h3 className="font-serif text-lg capitalize">{format(calendarMonth, 'MMMM yyyy', { locale: dateLocale })}</h3>
              <Button variant="ghost" size="icon" aria-label={isEnglish ? 'Next month' : 'Mois suivant'} onClick={() => setCalendarMonth(addMonths(calendarMonth, 1))}><ChevronRight className="h-4 w-4" /></Button>
            </div>
            <div className="grid grid-cols-7 border-l border-t border-border text-xs">
              {weekDayLabels.map((label) => <div key={label} className="border-r border-b border-border p-1 text-center text-muted-foreground bg-muted">{label}</div>)}
              {calendarDays.map((day) => {
                const dayKey = format(day, 'yyyy-MM-dd');
                const daySteps = visibleSteps.filter((step) => step.date === dayKey);
                const isWeddingDay = weddingDate === dayKey;
                return (
                  <div key={dayKey} className={`border-r border-b border-border min-h-16 sm:min-h-24 p-1 ${isSameMonth(day, calendarMonth) ? '' : 'bg-muted/40 text-muted-foreground'} ${isWeddingDay ? 'bg-editorial-olive/10' : ''}`}>
                    <p className={`text-right ${isToday(day) ? 'font-bold text-editorial-olive' : ''}`}>{format(day, 'd')}</p>
                    {isWeddingDay && <p className="font-serif text-editorial-olive truncate">{isEnglish ? 'Wedding' : 'Jour J'}</p>}
                    {daySteps.map((step) => (
                      <button key={step.id} type="button" onClick={() => setEditingStep(step)}
                        className={`block w-full text-left truncate px-1 mt-0.5 bg-editorial-olive/15 hover:bg-editorial-olive/25 ${step.status === 'completed' ? 'line-through opacity-60' : ''}`}>{step.title}</button>
                    ))}
                  </div>
                );
              })}
            </div>
            {visibleSteps.some((step) => !step.date) && (
              <p className="text-xs text-muted-foreground">{isEnglish ? 'Undated steps are visible in the List view.' : 'Les étapes sans date sont visibles dans la vue Liste.'}</p>
            )}
          </div>
        )}
      </CardContent>

      <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{isEnglish ? 'Export as PDF' : 'Exporter en PDF'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>{isEnglish ? 'View to export' : 'Vue à exporter'}</Label>
              <Select value={exportView} onValueChange={(value) => setExportView(value as typeof exportView)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="list">{isEnglish ? 'List' : 'Liste'}</SelectItem>
                  <SelectItem value="kanban">Kanban</SelectItem>
                  <SelectItem value="calendar">{isEnglish ? 'Calendar (current month)' : 'Calendrier (mois affiché)'}</SelectItem>
                  <SelectItem value="frise">{isEnglish ? 'Timeline' : 'Frise'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>{isEnglish ? 'Tasks of' : 'Tâches de'}</Label>
              <Select value={exportRole} onValueChange={setExportRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isEnglish ? 'Everyone' : 'Tout le monde'}</SelectItem>
                  {Object.keys(STAKEHOLDER_LABELS).map((key) => <SelectItem key={key} value={key}>{stakeholderLabel(key)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground">{isEnglish ? 'The PDF downloads directly to your computer.' : 'Le PDF se télécharge directement sur votre ordinateur.'}</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExportOpen(false)}>{isEnglish ? 'Cancel' : 'Annuler'}</Button>
            <Button onClick={handleExportPdf}><Printer className="h-4 w-4 mr-2" />{isEnglish ? 'Generate PDF' : 'Générer le PDF'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingStep} onOpenChange={(isOpen) => !isOpen && setEditingStep(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingStep?.id ? (isEnglish ? 'Edit step' : 'Modifier l\'étape') : (isEnglish ? 'New step' : 'Nouvelle étape')}</DialogTitle></DialogHeader>
          {editingStep && (
            <div className="space-y-3">
              <div><Label htmlFor="step-title">{isEnglish ? 'Title' : 'Titre'} *</Label><Input id="step-title" value={editingStep.title} maxLength={200} onChange={(e) => setEditingStep({ ...editingStep, title: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label htmlFor="step-date">Date</Label><Input id="step-date" type="date" value={editingStep.date} onChange={(e) => setEditingStep({ ...editingStep, date: e.target.value })} /></div>
                <div><Label htmlFor="step-period">{isEnglish ? 'Period' : 'Période'}</Label><Input id="step-period" placeholder={isEnglish ? 'e.g. 6 months before' : 'ex. J-6 mois'} value={editingStep.period} maxLength={50} onChange={(e) => setEditingStep({ ...editingStep, period: e.target.value })} /></div>
              </div>
              <div><Label htmlFor="step-category">{isEnglish ? 'Category' : 'Catégorie'}</Label><Input id="step-category" placeholder={isEnglish ? 'e.g. Venue, Caterer' : 'ex. Lieu, Traiteur'} value={editingStep.category} maxLength={80} onChange={(e) => setEditingStep({ ...editingStep, category: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{isEnglish ? 'Stakeholder' : 'Partie prenante'}</Label>
                  <Select value={editingStep.stakeholder || 'none'} onValueChange={(value) => setEditingStep({ ...editingStep, stakeholder: value === 'none' ? '' : value })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{isEnglish ? 'Nobody' : 'Personne'}</SelectItem>
                      {Object.keys(STAKEHOLDER_LABELS).map((key) => <SelectItem key={key} value={key}>{stakeholderLabel(key)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>{isEnglish ? 'Status' : 'Statut'}</Label>
                  <Select value={editingStep.status} onValueChange={(value) => setEditingStep({ ...editingStep, status: value as ManualStepStatus })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(Object.keys(MANUAL_STATUS_LABELS) as ManualStepStatus[]).map((status) => <SelectItem key={status} value={status}>{MANUAL_STATUS_LABELS[status][isEnglish ? 'en' : 'fr']}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label htmlFor="step-note">Note</Label><Textarea id="step-note" value={editingStep.note} maxLength={1000} onChange={(e) => setEditingStep({ ...editingStep, note: e.target.value })} /></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingStep(null)}>{isEnglish ? 'Cancel' : 'Annuler'}</Button>
            <Button onClick={handleSaveStep} disabled={!editingStep?.title.trim()}>{isEnglish ? 'Save' : 'Enregistrer'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </Card>
  );
};

export default RetroplanningManuel;
