import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import React, { useState, useRef, useEffect } from 'react';
import { SeatingTable, SeatingAssignment } from '@/types/seating';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { classifyDietaryRestriction, DIETARY_FAMILIES, type DietaryFamily } from '@/lib/dietaryFamilies';
import { cn } from '@/lib/utils';
import { normalizeGuestName } from '@/lib/guestTags';
import { getStandardTableMeters, getRoomCapacity } from '@/lib/seatingStandards';
import { fileToFloorPlanImage, isFloorPlanFileAccepted } from '@/lib/floorPlanImage';

type RoomShape = 'rectangle' | 'square' | 'L' | 'U';
type FixedElementKind = 'dancefloor' | 'stage' | 'buffet' | 'door';
interface RoomConfig {
  enabled: boolean;
  shape: RoomShape;
  widthM: number;
  lengthM: number;
  pxPerMeter: number;
  showComfort: boolean;
  fixedElements: Array<{ id: string; kind: FixedElementKind; x: number; y: number; w?: number; h?: number }>;
  // Dimensions physiques par table (mètres) : w = diamètre ou longueur, h = largeur
  tableSizes?: Record<string, { w: number; h: number }>;
  showTableNames?: boolean;
  // Plan officiel de la salle affiché en fond : largeur réelle représentée (m), ratio hauteur/largeur, opacité 0-1
  floorPlan?: { url: string; ratio: number; widthM: number; opacity: number } | null;
}
const ROOM_MARGIN = 50;
const DEFAULT_ROOM: RoomConfig = { enabled: false, shape: 'rectangle', widthM: 16, lengthM: 10, pxPerMeter: 35, showComfort: true, fixedElements: [] };
// Dimensions indicatives en mètres
const FIXED_ELEMENTS: Record<FixedElementKind, { fr: string; en: string; w: number; h: number }> = {
  dancefloor: { fr: 'Piste de danse', en: 'Dance floor', w: 5, h: 5 },
  stage: { fr: 'Scène / DJ', en: 'Stage / DJ', w: 3, h: 2 },
  buffet: { fr: 'Buffet / Bar', en: 'Buffet / Bar', w: 4, h: 1 },
  door: { fr: 'Accès traiteur', en: 'Catering door', w: 1.5, h: 0.6 },
};

interface SeatingPlanVisualProps {
  tables: SeatingTable[];
  guests: SeatingAssignment[];
  unassignedContainer?: HTMLElement | null;
  onTablePositionUpdate: () => void;
  onEditTable?: (table: SeatingTable) => void;
}

const SeatingPlanVisual: React.FC<SeatingPlanVisualProps> = ({
  tables,
  guests,
  unassignedContainer,
  onTablePositionUpdate,
  onEditTable
}) => {
  const { i18n } = useTranslation();
  const tr = (fr: string, en: string) => (i18n.language?.startsWith('en') ? en : fr);
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingTable, setDraggingTable] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [tablePositions, setTablePositions] = useState<Record<string, { x: number; y: number }>>({});
  const [unassignedDragOver, setUnassignedDragOver] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [unassignedSearch, setUnassignedSearch] = useState('');
  const [zoom, setZoom] = useState(1);
  const zoomRef = useRef(1);
  zoomRef.current = zoom;
  const viewportRef = useRef<HTMLDivElement>(null);
  const movedRef = useRef(false);
  const downPointRef = useRef({ x: 0, y: 0 });
  const clampZoom = (z: number) => Math.min(2, Math.max(0.3, z));
  // Ctrl + molette / pincement trackpad : zoom sans faire défiler la page
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      setZoom((z) => clampZoom(z * Math.exp(-dy * 0.002)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);
  const [guestColors, setGuestColors] = useState<Record<string, string>>({});

  // Configuration de salle partagée en ligne (wedding_tool_states, accès par mariage : pro + couple)
  const seatingPlanId = tables[0]?.seating_plan_id;
  const roomToolKey = `seating-room-${seatingPlanId ?? 'default'}`;
  const [showGuestNames, setShowGuestNames] = useState(true);
  const [roomConfig, setRoomConfig] = useState<RoomConfig>(DEFAULT_ROOM);
  const [areaInput, setAreaInput] = useState('');
  const [showFloorPlanPanel, setShowFloorPlanPanel] = useState(false);
  const [uploadingFloorPlan, setUploadingFloorPlan] = useState(false);
  const roomStateRef = useRef<{ id: string | null; weddingId: string | null }>({ id: null, weddingId: null });
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!seatingPlanId) return;
    const loadRoomConfig = async () => {
      try {
        const { data: plan } = await supabase.from('seating_plans').select('wedding_id').eq('id', seatingPlanId).maybeSingle();
        const weddingId = plan?.wedding_id ?? null;
        let query = supabase.from('wedding_tool_states').select('id, state').eq('tool_key', roomToolKey);
        query = weddingId ? query.eq('wedding_id', weddingId) : query.is('wedding_id', null);
        const { data, error } = await query.order('updated_at', { ascending: false }).limit(1);
        if (error) throw error;
        roomStateRef.current = { id: data?.[0]?.id ?? null, weddingId };
        // Couleurs choisies dans la gestion des invités (rapprochement par nom)
        if (weddingId) {
          const { data: colored } = await supabase.from('wedding_guest_list').select('guest_first_name, guest_last_name, guest_color').eq('wedding_id', weddingId).not('guest_color', 'is', null);
          const map: Record<string, string> = {};
          (colored as any[] | null)?.forEach((g) => { if (g.guest_color) map[normalizeGuestName(`${g.guest_first_name} ${g.guest_last_name}`)] = g.guest_color; });
          setGuestColors(map);
        }
        if (data?.[0]) {
          setRoomConfig({ ...DEFAULT_ROOM, ...(data[0].state as Partial<RoomConfig>) });
        } else {
          // Reprise d'une ancienne configuration enregistrée sur cet appareil
          const legacy = localStorage.getItem(`seating-room-${seatingPlanId}`);
          if (legacy) setRoomConfig({ ...DEFAULT_ROOM, ...JSON.parse(legacy) });
        }
      } catch (error) { console.error('Erreur lecture configuration salle:', error); }
    };
    loadRoomConfig();
  }, [seatingPlanId, roomToolKey]);
  const saveRoomConfig = (config: RoomConfig) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        const { id, weddingId } = roomStateRef.current;
        if (id) {
          const { error } = await supabase.from('wedding_tool_states').update({ state: config as any }).eq('id', id);
          if (error) throw error;
        } else {
          const { data: auth } = await supabase.auth.getUser();
          if (!auth.user) return;
          const { data, error } = await supabase.from('wedding_tool_states')
            .insert({ user_id: auth.user.id, wedding_id: weddingId, tool_key: roomToolKey, state: config as any })
            .select('id').single();
          if (error) throw error;
          roomStateRef.current.id = data.id;
        }
      } catch (error) {
        console.error('Erreur sauvegarde salle:', error);
        toast({ title: tr('Configuration de salle non enregistrée', 'Room setup not saved'), variant: 'destructive' });
      }
    }, 600);
  };
  const updateRoom = (patch: Partial<RoomConfig>) => {
    setRoomConfig((prev) => {
      const next = { ...prev, ...patch };
      saveRoomConfig(next);
      return next;
    });
  };
  const applyArea = (value: string) => {
    setAreaInput(value);
    const area = parseFloat(value.replace(',', '.'));
    if (!area || area <= 0) return;
    const width = roomConfig.shape === 'square' ? Math.sqrt(area) : Math.sqrt(area * 1.6);
    updateRoom({ widthM: Math.round(width * 10) / 10, lengthM: Math.round((area / width) * 10) / 10 });
  };
  const ppm = roomConfig.pxPerMeter;
  const roomW = roomConfig.widthM * ppm;
  const roomL = (roomConfig.shape === 'square' ? roomConfig.widthM : roomConfig.lengthM) * ppm;

  // Initialize positions from database or default grid
  useEffect(() => {
    const positions: Record<string, { x: number; y: number }> = {};
    tables.forEach((table, index) => {
      positions[table.id] = {
        x: table.position_x ?? (100 + (index % 4) * 180),
        y: table.position_y ?? (100 + Math.floor(index / 4) * 180)
      };
    });
    setTablePositions(positions);
  }, [tables]);

  const getTableGuests = (tableId: string) => {
    return guests.filter(g => g.table_id === tableId).sort((a, b) => (a.seat_number ?? 0) - (b.seat_number ?? 0));
  };

  // Extract first name from full name

  // Échange de places entre deux invités, y compris entre deux tables différentes
  const swapGuests = async (firstGuestId: string, secondGuestId: string) => {
    const guest1 = guests.find(g => g.id === firstGuestId);
    const guest2 = guests.find(g => g.id === secondGuestId);
    if (!guest1 || !guest2 || guest1.id === guest2.id) return;
    try {
      const results = await Promise.all([
        supabase.from('seating_assignments').update({ table_id: guest2.table_id, seat_number: guest2.seat_number }).eq('id', guest1.id),
        supabase.from('seating_assignments').update({ table_id: guest1.table_id, seat_number: guest1.seat_number }).eq('id', guest2.id)
      ]);
      const failed = results.find((r) => r.error);
      if (failed?.error) throw failed.error;
      toast({ title: tr('Places échangées', 'Seats swapped'), description: `${guest1.guest_name} ⇄ ${guest2.guest_name}` });
      onTablePositionUpdate();
    } catch (error) {
      console.error('❌ Échange de places échoué:', error);
      toast({ title: tr('Erreur', 'Error'), description: tr("Impossible d'échanger les places", 'Unable to swap seats'), variant: 'destructive' });
    }
  };

  // Clic (ou appui sur mobile) : premier invité sélectionné, second invité = échange
  const handleGuestClick = async (guestId: string, _tableId: string) => {
    if (selectedGuest === null) {
      setSelectedGuest(guestId);
    } else if (selectedGuest === guestId) {
      setSelectedGuest(null);
    } else {
      const firstGuestId = selectedGuest;
      setSelectedGuest(null);
      await swapGuests(firstGuestId, guestId);
    }
  };

  // Invité sélectionné puis clic sur une autre table : déplacement si place libre
  const moveSelectedGuestToTable = async (tableId: string, guestId: string | null = selectedGuest) => {
    const guest = guests.find(g => g.id === guestId);
    const table = tables.find(t => t.id === tableId);
    if (!guest || !table) return;
    setSelectedGuest(null);
    if (guest.table_id === tableId) return;
    const seated = guests.filter(g => g.table_id === tableId);
    if (seated.length >= table.capacity) {
      toast({ title: tr('Table complète', 'Table full'), description: tr('Cliquez sur un invité de cette table pour échanger.', 'Click a guest at this table to swap instead.'), variant: 'destructive' });
      return;
    }
    const usedSeats = new Set(seated.map(g => g.seat_number));
    let seat = 1;
    while (usedSeats.has(seat)) seat++;
    const { error } = await supabase.from('seating_assignments').update({ table_id: tableId, seat_number: seat }).eq('id', guest.id);
    if (error) {
      console.error('❌ Déplacement invité échoué:', error);
      toast({ title: tr('Erreur', 'Error'), description: tr("Impossible de déplacer l'invité", 'Unable to move guest'), variant: 'destructive' });
      return;
    }
    toast({ title: tr('Invité déplacé', 'Guest moved'), description: `${guest.guest_name} → ${table.table_name}` });
    onTablePositionUpdate();
  };

  const handleMouseDown = (e: React.PointerEvent, tableId: string) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    movedRef.current = false;
    downPointRef.current = { x: e.clientX, y: e.clientY };
    const rect = (e.target as HTMLElement).closest('.table-shape')?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: (e.clientX - rect.left - rect.width / 2) / zoom,
        y: (e.clientY - rect.top - rect.height / 2) / zoom
      });
    }
    setDraggingTable(tableId);
  };

  const handleMouseMove = (e: React.PointerEvent) => {
    if (!draggingTable || !containerRef.current) return;

    // Simple clic = moins de 4 px de mouvement : pas de déplacement
    if (!movedRef.current && Math.hypot(e.clientX - downPointRef.current.x, e.clientY - downPointRef.current.y) < 4) return;
    movedRef.current = true;
    const containerRect = containerRef.current.getBoundingClientRect();
    const newX = (e.clientX - containerRect.left) / zoom - dragOffset.x;
    const newY = (e.clientY - containerRect.top) / zoom - dragOffset.y;

    // Keep within bounds (coordonnées non zoomées)
    const boundedX = Math.max(20, Math.min(containerRef.current.offsetWidth - 20, newX));
    const boundedY = Math.max(20, Math.min(containerRef.current.offsetHeight - 20, newY));

    setTablePositions(prev => ({
      ...prev,
      [draggingTable]: { x: boundedX, y: boundedY }
    }));
  };

  const handleMouseUp = async () => {
    if (!draggingTable) return;
    // Simple clic : on garde la sélection, sans sauvegarde ni rechargement
    if (!movedRef.current) { setDraggingTable(null); return; }
    if (draggingTable.startsWith('fixed:')) {
      const elementId = draggingTable.slice(6);
      const position = tablePositions[draggingTable];
      if (position) updateRoom({ fixedElements: roomConfig.fixedElements.map((el) => el.id === elementId ? { ...el, x: Math.round(position.x), y: Math.round(position.y) } : el) });
      setDraggingTable(null);
      return;
    }

    const position = tablePositions[draggingTable];
    if (position) {
      // Save position to database
      const { error } = await supabase
        .from('seating_tables')
        .update({ 
          position_x: Math.round(position.x), 
          position_y: Math.round(position.y) 
        })
        .eq('id', draggingTable);

      if (error) {
        toast({
          title: tr('Erreur','Error'),
          description: tr('Impossible de sauvegarder la position','Unable to save position'),
          variant: 'destructive'
        });
      }
    }

    setDraggingTable(null);
    onTablePositionUpdate();
  };

  const getTableShape = (shape: string) => {
    switch (shape) {
      case 'rectangle':
        return 'rounded-lg';
      case 'oval':
        return 'rounded-[50%]';
      case 'round':
      default:
        return 'rounded-full';
    }
  };

  // Taille proportionnelle à la capacité (standards traiteurs), à l'échelle de la salle ou à 55 px/m
  const getTableSize = (shape: string, capacity: number, _tableId?: string) => {
    const meters = getStandardTableMeters(shape, capacity);
    const scale = roomConfig.enabled ? ppm : 55;
    return { width: Math.max(36, meters.w * scale), height: Math.max(36, meters.h * scale) };
  };

  // Sauvegarde explicite : positions de toutes les tables + configuration de salle
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const saveAllPositions = async () => {
    setSaveStatus('saving');
    try {
      const results = await Promise.all(tables.map((table) => {
        const position = tablePositions[table.id];
        if (!position) return Promise.resolve({ error: null });
        return supabase.from('seating_tables').update({ position_x: Math.round(position.x), position_y: Math.round(position.y) }).eq('id', table.id);
      }));
      const failed = results.find((r) => r.error);
      if (failed?.error) throw failed.error;
      saveRoomConfig(roomConfig);
      setSaveStatus('saved');
      toast({ title: tr('Plan enregistré', 'Plan saved') });
      setTimeout(() => setSaveStatus('idle'), 2500);
    } catch (error) {
      console.error('❌ Sauvegarde du plan échouée:', error);
      setSaveStatus('idle');
      toast({ title: tr('Erreur', 'Error'), description: tr('Impossible d’enregistrer le plan', 'Unable to save the plan'), variant: 'destructive' });
    }
  };

  const roomPolygon = () => {
    const x0 = ROOM_MARGIN, y0 = ROOM_MARGIN, w = roomW, l = roomL;
    if (roomConfig.shape === 'L') return [[0,0],[w,0],[w,l*0.5],[w*0.5,l*0.5],[w*0.5,l],[0,l]].map(([x = 0, y = 0]) => `${x0+x},${y0+y}`).join(' ');
    if (roomConfig.shape === 'U') return [[0,0],[w*0.33,0],[w*0.33,l*0.5],[w*0.67,l*0.5],[w*0.67,0],[w,0],[w,l],[0,l]].map(([x = 0, y = 0]) => `${x0+x},${y0+y}`).join(' ');
    return [[0,0],[w,0],[w,l],[0,l]].map(([x = 0, y = 0]) => `${x0+x},${y0+y}`).join(' ');
  };
  const showTableNames = roomConfig.showTableNames !== false;
  const selectedTable = selectedItem && !selectedItem.startsWith('fixed:') ? tables.find((t) => t.id === selectedItem) : undefined;
  const selectedFixed = selectedItem?.startsWith('fixed:') ? roomConfig.fixedElements.find((el) => el.id === selectedItem.slice(6)) : undefined;
  const updateFixedElement = (elementId: string, patch: { w?: number; h?: number }) => {
    updateRoom({ fixedElements: roomConfig.fixedElements.map((el) => el.id === elementId ? { ...el, ...patch } : el) });
  };
  const removeFixedElement = (elementId: string) => {
    updateRoom({ fixedElements: roomConfig.fixedElements.filter((el) => el.id !== elementId) });
    setSelectedItem(null);
  };
  const surfaceM2 = Math.round(roomConfig.widthM * (roomConfig.shape === 'square' ? roomConfig.widthM : roomConfig.lengthM) * (roomConfig.shape === 'L' ? 0.75 : roomConfig.shape === 'U' ? 0.83 : 1));
  const addFixedElement = (kind: FixedElementKind) => {
    const id = `${kind}-${Date.now()}`;
    updateRoom({ fixedElements: [...roomConfig.fixedElements, { id, kind, x: ROOM_MARGIN + roomW / 2, y: ROOM_MARGIN + roomL / 2 }] });
  };

  // Fond de plan : image posée sous les tables, à l'échelle via la largeur réelle qu'elle représente
  const floorPlan = roomConfig.floorPlan ?? null;
  const floorPlanW = floorPlan ? floorPlan.widthM * ppm : 0;
  const floorPlanH = floorPlan ? floorPlanW * floorPlan.ratio : 0;
  const handleFloorPlanUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!isFloorPlanFileAccepted(file)) {
      toast({ title: tr('PDF ou image requis (15 Mo max)', 'PDF or image required (15 MB max)'), variant: 'destructive' });
      return;
    }
    setUploadingFloorPlan(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error('Utilisateur non authentifié');
      const image = await fileToFloorPlanImage(file);
      const filePath = `${auth.user.id}/seating-floor-plans/${seatingPlanId ?? 'default'}-${Date.now()}.jpg`;
      const { error } = await supabase.storage.from('wedding-documents').upload(filePath, image.blob, { contentType: 'image/jpeg' });
      if (error) throw error;
      const url = supabase.storage.from('wedding-documents').getPublicUrl(filePath).data.publicUrl;
      updateRoom({ floorPlan: { url, ratio: image.ratio, widthM: floorPlan?.widthM ?? (roomConfig.enabled ? roomConfig.widthM : 25), opacity: floorPlan?.opacity ?? 0.5 } });
      toast({ title: tr('Fond de plan ajouté', 'Floor plan added') });
    } catch (error) {
      console.error('❌ handleFloorPlanUpload failed:', error);
      toast({ title: tr('Import du plan impossible', 'Floor plan import failed'), description: tr('Essayez avec un autre PDF ou une image (JPG, PNG).', 'Try another PDF or an image (JPG, PNG).'), variant: 'destructive' });
    } finally {
      setUploadingFloorPlan(false);
    }
  };

  const baseCanvasW = roomConfig.enabled ? Math.max(roomW + ROOM_MARGIN * 2, 600) : 1000;
  const baseCanvasH = roomConfig.enabled ? Math.max(roomL + ROOM_MARGIN * 2, 600) : 600;
  const canvasW = Math.max(baseCanvasW, floorPlan ? floorPlanW + ROOM_MARGIN * 2 : 0);
  const canvasH = Math.max(baseCanvasH, floorPlan ? floorPlanH + ROOM_MARGIN * 2 : 0);

  return (
    <div className="space-y-3">
      {/* Barre d'outils : lisibilité & salle à l'échelle */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button type="button" onClick={() => setShowGuestNames((v) => !v)} className="min-h-[44px] px-3 border border-wedding-olive/40 bg-white hover:bg-editorial-cream" aria-pressed={!showGuestNames}>
          {showGuestNames ? tr('Vue épurée (tables et compteurs)', 'Clean view (tables & counts)') : tr('Afficher les noms des invités', 'Show guest names')}
        </button>
        <button type="button" onClick={() => updateRoom({ enabled: !roomConfig.enabled })} className={cn('min-h-[44px] px-3 border border-wedding-olive/40', roomConfig.enabled ? 'bg-wedding-olive text-white' : 'bg-white hover:bg-editorial-cream')} aria-pressed={roomConfig.enabled}>
          📐 {tr('Configuration de la salle à l’échelle', 'Room setup to scale')}
        </button>
        <button type="button" onClick={() => updateRoom({ showTableNames: !showTableNames })} className="min-h-[44px] px-3 border border-wedding-olive/40 bg-white hover:bg-editorial-cream" aria-pressed={!showTableNames}>
          {showTableNames ? tr('Masquer les noms des tables', 'Hide table names') : tr('Afficher les noms des tables', 'Show table names')}
        </button>
        <button type="button" onClick={() => setShowFloorPlanPanel((v) => !v)} className={cn('min-h-[44px] px-3 border border-wedding-olive/40', showFloorPlanPanel || floorPlan ? 'bg-wedding-olive text-white' : 'bg-white hover:bg-editorial-cream')} aria-pressed={showFloorPlanPanel}>
          🗺️ {tr('Fond de plan (PDF / image)', 'Floor plan (PDF / image)')}
        </button>
        <div className="flex items-center border border-wedding-olive/40 bg-white" role="group" aria-label={tr('Zoom', 'Zoom')}>
          <button type="button" onClick={() => setZoom((z) => clampZoom(z / 1.2))} className="min-h-[44px] min-w-[44px] hover:bg-editorial-cream" aria-label={tr('Dézoomer', 'Zoom out')}>−</button>
          <button type="button" onClick={() => setZoom(1)} className="min-h-[44px] px-2 text-xs hover:bg-editorial-cream" aria-label={tr('Zoom 100 %', 'Zoom 100%')}>{Math.round(zoom * 100)}%</button>
          <button type="button" onClick={() => setZoom((z) => clampZoom(z * 1.2))} className="min-h-[44px] min-w-[44px] hover:bg-editorial-cream" aria-label={tr('Zoomer', 'Zoom in')}>+</button>
          <button type="button" onClick={() => { const vw = viewportRef.current?.clientWidth ?? canvasW; setZoom(clampZoom((vw - 8) / canvasW)); }} className="min-h-[44px] px-3 text-xs border-l border-wedding-olive/40 hover:bg-editorial-cream">{tr('Adapter', 'Fit')}</button>
        </div>
        <button type="button" onClick={saveAllPositions} disabled={saveStatus === 'saving'} className="min-h-[44px] px-4 bg-wedding-olive text-white font-medium ml-auto disabled:opacity-60">
          {saveStatus === 'saving' ? tr('Enregistrement…', 'Saving…') : saveStatus === 'saved' ? `✓ ${tr('Enregistré', 'Saved')}` : tr('Enregistrer le plan', 'Save plan')}
        </button>
      </div>

      {/* Fond de plan : plan officiel de la salle sous les tables */}
      {showFloorPlanPanel && (
        <div className="flex flex-wrap items-end gap-3 p-3 bg-white border border-wedding-olive/30 text-sm">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{floorPlan ? tr('Remplacer le plan', 'Replace the plan') : tr('Plan de la salle (PDF, JPG, PNG)', 'Venue plan (PDF, JPG, PNG)')}</span>
            <input type="file" accept="application/pdf,image/*" disabled={uploadingFloorPlan} onChange={(e) => { handleFloorPlanUpload(e.target.files?.[0]); e.target.value = ''; }} className="min-h-[44px] max-w-[260px] text-sm" aria-label={tr('Importer le plan de la salle', 'Import the venue plan')} />
          </label>
          {uploadingFloorPlan && <p className="min-h-[44px] flex items-center text-muted-foreground" role="status">{tr('Import en cours…', 'Importing…')}</p>}
          {floorPlan && (
            <>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">{tr('Largeur réelle du plan (m)', 'Real width of the plan (m)')}</span>
                <input type="number" min={2} max={200} step={0.5} className="min-h-[44px] w-28 border px-2" value={floorPlan.widthM} onChange={(e) => updateRoom({ floorPlan: { ...floorPlan, widthM: Math.min(200, Math.max(2, Number(e.target.value) || 2)) } })} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">{tr('Opacité', 'Opacity')} : {Math.round(floorPlan.opacity * 100)} %</span>
                <input type="range" min={10} max={100} step={5} value={Math.round(floorPlan.opacity * 100)} onChange={(e) => updateRoom({ floorPlan: { ...floorPlan, opacity: Number(e.target.value) / 100 } })} className="min-h-[44px]" aria-label={tr('Opacité du fond de plan', 'Floor plan opacity')} />
              </label>
              <button type="button" onClick={() => updateRoom({ floorPlan: null })} className="min-h-[44px] px-4 border border-destructive text-destructive font-medium">
                ✕ {tr('Retirer le fond', 'Remove the plan')}
              </button>
            </>
          )}
          <p className="basis-full text-xs text-muted-foreground">
            {tr('Le plan s’affiche sous vos tables. Indiquez la largeur réelle qu’il représente pour le mettre à l’échelle ; pour des tables aux dimensions réelles, activez aussi la configuration de la salle.', 'The plan is shown under your tables. Enter the real width it covers to set its scale; for true-to-size tables, also turn on the room setup.')}
          </p>
        </div>
      )}

      {/* Panneau de l'élément sélectionné */}
      {selectedTable && (() => {
        const meters = getStandardTableMeters(selectedTable.shape, selectedTable.capacity);
        const dims = selectedTable.shape === 'round' || selectedTable.shape === 'standing' ? `Ø ${meters.w.toFixed(2)} m` : `${meters.w.toFixed(1)} × ${meters.h.toFixed(1)} m`;
        return (
          <div className="flex flex-wrap items-end gap-3 p-3 bg-white border-2 border-wedding-olive text-sm">
            <div className="min-w-[140px]">
              <p className="text-xs text-muted-foreground">{tr('Table sélectionnée', 'Selected table')}</p>
              <p className="font-semibold">{selectedTable.table_name}</p>
            </div>
            <div className="min-w-[160px]">
              <p className="text-xs text-muted-foreground">{tr('Capacité · encombrement standard', 'Capacity · standard footprint')}</p>
              <p className="font-semibold">{selectedTable.capacity} {tr('pers.', 'seats')} · {dims}</p>
            </div>
            {onEditTable && (
              <button type="button" onClick={() => onEditTable(selectedTable)} className="min-h-[44px] px-4 bg-wedding-olive text-white font-medium">
                ✎ {tr('Modifier la table', 'Edit table')}
              </button>
            )}
            <button type="button" onClick={() => setSelectedItem(null)} className="min-h-[44px] px-3 border">{tr('Fermer', 'Close')}</button>
          </div>
        );
      })()}
      {selectedFixed && (
        <div className="flex flex-wrap items-end gap-3 p-3 bg-white border-2 border-wedding-olive text-sm">
          <div className="min-w-[140px]">
            <p className="text-xs text-muted-foreground">{tr('Élément sélectionné', 'Selected element')}</p>
            <p className="font-semibold">{tr(FIXED_ELEMENTS[selectedFixed.kind].fr, FIXED_ELEMENTS[selectedFixed.kind].en)}</p>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{tr('Longueur (m)', 'Length (m)')}</span>
            <input type="number" min={0.5} max={30} step={0.5} className="min-h-[44px] w-24 border px-2" value={selectedFixed.w ?? FIXED_ELEMENTS[selectedFixed.kind].w} onChange={(e) => updateFixedElement(selectedFixed.id, { w: Math.max(0.5, Number(e.target.value) || 0.5) })} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{tr('Largeur (m)', 'Width (m)')}</span>
            <input type="number" min={0.5} max={30} step={0.5} className="min-h-[44px] w-24 border px-2" value={selectedFixed.h ?? FIXED_ELEMENTS[selectedFixed.kind].h} onChange={(e) => updateFixedElement(selectedFixed.id, { h: Math.max(0.5, Number(e.target.value) || 0.5) })} />
          </label>
          <button type="button" onClick={() => removeFixedElement(selectedFixed.id)} className="min-h-[44px] px-4 border border-destructive text-destructive font-medium">
            ✕ {tr('Supprimer', 'Delete')}
          </button>
          <button type="button" onClick={() => setSelectedItem(null)} className="min-h-[44px] px-3 border">{tr('Fermer', 'Close')}</button>
        </div>
      )}

      {roomConfig.enabled && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 p-3 bg-white border border-wedding-olive/30 text-sm">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{tr('Forme', 'Shape')}</span>
            <select className="min-h-[44px] border px-2 bg-white" value={roomConfig.shape} onChange={(e) => updateRoom({ shape: e.target.value as RoomShape })}>
              <option value="rectangle">{tr('Rectangulaire', 'Rectangular')}</option>
              <option value="square">{tr('Carrée', 'Square')}</option>
              <option value="L">{tr('En L', 'L-shaped')}</option>
              <option value="U">{tr('En U', 'U-shaped')}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{tr('Surface (m²)', 'Area (m²)')}</span>
            <input type="number" min={10} inputMode="decimal" className="min-h-[44px] border px-2" placeholder="160" value={areaInput} onChange={(e) => applyArea(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{tr('Largeur (m)', 'Width (m)')}</span>
            <input type="number" min={3} step={0.5} className="min-h-[44px] border px-2" value={roomConfig.widthM} onChange={(e) => updateRoom({ widthM: Math.max(3, Number(e.target.value) || 3) })} />
          </label>
          {roomConfig.shape !== 'square' && (
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{tr('Longueur (m)', 'Length (m)')}</span>
              <input type="number" min={3} step={0.5} className="min-h-[44px] border px-2" value={roomConfig.lengthM} onChange={(e) => updateRoom({ lengthM: Math.max(3, Number(e.target.value) || 3) })} />
            </label>
          )}
          <label className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{tr('Échelle : 1 m =', 'Scale: 1 m =')} {ppm} px</span>
            <input type="range" min={15} max={60} value={ppm} onChange={(e) => updateRoom({ pxPerMeter: Number(e.target.value) })} className="min-h-[44px]" aria-label={tr('Pixels par mètre', 'Pixels per metre')} />
          </label>
          <label className="flex items-center gap-2 min-h-[44px]">
            <input type="checkbox" checked={roomConfig.showComfort} onChange={(e) => updateRoom({ showComfort: e.target.checked })} />
            <span>{tr('Distance de confort 1,50 m', '1.50 m clearance')}</span>
          </label>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{tr('Ajouter un élément', 'Add an element')}</span>
            <select className="min-h-[44px] border px-2 bg-white" value="" onChange={(e) => { if (e.target.value) addFixedElement(e.target.value as FixedElementKind); }}>
              <option value="">+</option>
              {(Object.keys(FIXED_ELEMENTS) as FixedElementKind[]).map((kind) => (
                <option key={kind} value={kind}>{tr(FIXED_ELEMENTS[kind].fr, FIXED_ELEMENTS[kind].en)}</option>
              ))}
            </select>
          </div>
          {(() => {
            const elementsM2 = roomConfig.fixedElements.reduce((sum, el) => sum + (el.w ?? FIXED_ELEMENTS[el.kind].w) * (el.h ?? FIXED_ELEMENTS[el.kind].h), 0);
            const usable = Math.max(0, surfaceM2 - elementsM2);
            const cap = getRoomCapacity(usable);
            const seatsPlaced = tables.reduce((sum, t) => sum + t.capacity, 0);
            return (
              <div className="col-span-full text-xs text-muted-foreground space-y-1">
                <p>
                  <strong className="text-foreground">{tr('Pour', 'For')} {surfaceM2} m²</strong>
                  {elementsM2 > 0 && <> ({tr('dont', 'incl.')} {Math.round(elementsM2)} m² {tr('d’éléments', 'of elements')})</>}
                  {' · '}{tr('on recommande', 'we recommend')} : <strong className="text-foreground">~{cap.seatedRound}</strong> {tr('assis en tables rondes', 'seated at round tables')} · <strong className="text-foreground">~{cap.seatedBanquet}</strong> {tr('assis en banquets', 'seated at banquet tables')} · <strong className="text-foreground">~{cap.standing}</strong> {tr('debout (cocktail)', 'standing (cocktail)')}
                </p>
                <p className={seatsPlaced > cap.seatedRound ? 'text-destructive' : ''}>
                  {tr('Places prévues sur le plan', 'Seats on the plan')} : {seatsPlaced}{seatsPlaced > cap.seatedRound ? ` — ${tr('salle un peu juste pour un dîner confortable', 'room is tight for a comfortable dinner')}` : ''}
                </p>
              </div>
            );
          })()}
        </div>
      )}

    {/* Invités non placés : glisser sur une table, ou cliquer puis cliquer sur la table */}
    {(() => {
      const unassignGuest = async (guestId: string) => {
        const guest = guests.find(g => g.id === guestId);
        if (!guest || !guest.table_id) return;
        setSelectedGuest(null);
        const { error } = await supabase.from('seating_assignments').update({ table_id: null, seat_number: null }).eq('id', guestId);
        if (error) {
          console.error('❌ Retrait invité échoué:', error);
          toast({ title: tr('Erreur', 'Error'), description: tr("Impossible de retirer l'invité", 'Unable to unseat guest'), variant: 'destructive' });
          return;
        }
        toast({ title: tr('Invité remis dans la liste', 'Guest back in the list'), description: guest.guest_name });
        onTablePositionUpdate();
      };
      const unassignedGuests = guests.filter(g => !g.table_id && normalizeGuestName(g.guest_name).includes(normalizeGuestName(unassignedSearch)));
      const unassignedTotal = guests.filter(g => !g.table_id).length;
      const panel = (
        <div
          className={cn('border border-wedding-olive/40 bg-white p-3 space-y-2 transition-colors', unassignedDragOver && 'bg-editorial-cream ring-2 ring-wedding-olive')}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setUnassignedDragOver(true); }}
          onDragLeave={() => setUnassignedDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setUnassignedDragOver(false); const id = e.dataTransfer.getData('text/plain'); if (id) unassignGuest(id); }}
          onClick={() => { const g = guests.find(x => x.id === selectedGuest); if (g?.table_id) unassignGuest(g.id); }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-sm">{tr('Invités non placés', 'Unseated guests')} ({unassignedTotal})</p>
            <p className="text-xs text-muted-foreground">{tr('Glissez un invité sur une table. Pour le retirer, glissez-le d’une table vers cette liste.', 'Drag a guest onto a table. To unseat, drag them from a table back here.')}</p>
            <input type="search" value={unassignedSearch} onChange={(e) => setUnassignedSearch(e.target.value)} placeholder={tr('Rechercher…', 'Search…')} aria-label={tr('Rechercher un invité non placé', 'Search unseated guest')} onClick={(e) => e.stopPropagation()} className="min-h-[44px] border px-2 text-base sm:text-sm w-full" />
          </div>
          {unassignedTotal === 0 ? (
            <p className="text-sm text-muted-foreground">{tr('Tous les invités sont placés ✓', 'All guests are seated ✓')}</p>
          ) : (
            <div className={cn('flex flex-wrap gap-2 overflow-y-auto', unassignedContainer ? 'max-h-[60vh]' : 'max-h-40')}>
              {unassignedGuests.map((guest) => (
                <button
                  key={guest.id}
                  type="button"
                  draggable
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', guest.id); e.dataTransfer.effectAllowed = 'move'; }}
                  onClick={(e) => { e.stopPropagation(); setSelectedGuest(selectedGuest === guest.id ? null : guest.id); }}
                  aria-pressed={selectedGuest === guest.id}
                  className={cn('min-h-[36px] px-3 border text-sm cursor-grab', selectedGuest === guest.id ? 'bg-wedding-olive text-white border-wedding-olive' : 'bg-editorial-cream border-wedding-olive/40 hover:border-wedding-olive')}
                >
                  {guest.guest_name}
                </button>
              ))}
            </div>
          )}
        </div>
      );
      return unassignedContainer ? createPortal(panel, unassignedContainer) : panel;
    })()}

    <div ref={viewportRef} className="w-full overflow-auto rounded-xl border-2 border-dashed border-wedding-olive/30">
    <div style={{ width: canvasW * zoom, height: canvasH * zoom }}>
    <div
      ref={containerRef}
      className="relative bg-gradient-to-br from-editorial-cream to-white cursor-crosshair"
      style={{ width: canvasW, height: canvasH, transform: `scale(${zoom})`, transformOrigin: '0 0' }}
      onPointerMove={handleMouseMove}
      onPointerUp={handleMouseUp}
      onPointerCancel={handleMouseUp}
    >
      {roomConfig.enabled && (
        <svg className="absolute inset-0 pointer-events-none" width="100%" height="100%" aria-hidden="true">
          <polygon points={roomPolygon()} fill="hsl(var(--background))" stroke="#63745A" strokeWidth={3} />
          <text x={ROOM_MARGIN} y={ROOM_MARGIN - 10} fontSize={12} fill="#63745A">{roomConfig.widthM} m</text>
          <text x={ROOM_MARGIN - 34} y={ROOM_MARGIN + roomL / 2} fontSize={12} fill="#63745A">{roomConfig.shape === 'square' ? roomConfig.widthM : roomConfig.lengthM} m</text>
          <line x1={ROOM_MARGIN} y1={ROOM_MARGIN + roomL + 20} x2={ROOM_MARGIN + ppm} y2={ROOM_MARGIN + roomL + 20} stroke="#333" strokeWidth={2} />
          <text x={ROOM_MARGIN + ppm + 6} y={ROOM_MARGIN + roomL + 24} fontSize={11} fill="#333">1 m</text>
        </svg>
      )}

      {floorPlan && (
        <img
          src={floorPlan.url}
          alt={tr('Plan de la salle', 'Venue floor plan')}
          crossOrigin="anonymous"
          draggable={false}
          data-testid="seating-floor-plan"
          className="absolute pointer-events-none select-none max-w-none"
          style={{ left: ROOM_MARGIN, top: ROOM_MARGIN, width: floorPlanW, height: floorPlanH, opacity: floorPlan.opacity }}
        />
      )}

      {roomConfig.enabled && roomConfig.fixedElements.map((element) => {
        const config = FIXED_ELEMENTS[element.kind];
        const key = `fixed:${element.id}`;
        const position = tablePositions[key] || { x: element.x, y: element.y };
        const elW = element.w ?? config.w;
        const elH = element.h ?? config.h;
        const isSelected = selectedItem === key;
        return (
          <div
            key={element.id}
            className={cn("table-shape absolute flex flex-col items-center justify-center text-[11px] font-medium text-center border-2 border-dashed border-wedding-olive bg-editorial-olive-light/70 cursor-grab select-none touch-none", isSelected ? "z-40 ring-2 ring-wedding-olive ring-offset-2 border-solid" : "z-[5]")}
            style={{ left: position.x - (elW * ppm) / 2, top: position.y - (elH * ppm) / 2, width: elW * ppm, height: elH * ppm }}
            onPointerDown={(e) => { setSelectedItem(key); handleMouseDown(e, key); }}
            title={tr('Cliquez pour modifier', 'Click to edit')}
          >
            <span>{tr(config.fr, config.en)}</span>
            <span className="text-[10px] opacity-70">{elW} × {elH} m</span>
          </div>
        );
      })}
      {/* Grid background */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #4a5568 1px, transparent 1px)',
          backgroundSize: '30px 30px'
        }}
      />

      {/* Legend */}
      {!roomConfig.enabled && <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-xs rounded-lg p-3 shadow-xs text-xs space-y-1">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-wedding-olive" />
          <span>{tr('Table ronde','Round table')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-3 rounded-lg bg-wedding-olive" />
          <span>{tr('Table rectangle','Rectangular table')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-3 rounded-[50%] bg-wedding-olive" />
          <span>{tr('Table ovale','Oval table')}</span>
        </div>
      </div>}

      {/* Instructions */}
      {!roomConfig.enabled && <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-xs rounded-lg p-3 shadow-xs text-xs text-muted-foreground max-w-[220px]">
        <p className="font-medium text-foreground mb-2">{tr('Mode Vue Visuelle','Visual view mode')}</p>
        <p className="mb-1">• {tr('Clic maintenu : déplacer une table','Click and hold: move a table')}</p>
        <p className="mb-1">• {tr('Clic simple : modifier la table','Single click: edit the table')}</p>
        <p className="mb-1">• {tr('Cliquez sur 2 invités pour échanger leurs places, même entre deux tables','Click 2 guests to swap seats, even across tables')}</p>
        <p className="mb-1">• {tr('Cliquez sur un invité puis sur une table pour l’y déplacer','Click a guest then a table to move them there')}</p>
      </div>}

      {/* Selected guest indicator */}
      {selectedGuest && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-wedding-olive text-white px-4 py-2 rounded-full text-sm shadow-lg z-50 flex items-center gap-3">
          {tr('Cliquez sur un invité pour échanger, ou sur une table pour le déplacer', 'Click a guest to swap, or a table to move them')}
          <button type="button" className="underline" onClick={() => setSelectedGuest(null)}>{tr('Annuler', 'Cancel')}</button>
        </div>
      )}

      {/* Tables */}
      {tables.map(table => {
        const position = tablePositions[table.id] || { x: 100, y: 100 };
        const tableGuests = getTableGuests(table.id);
        const size = getTableSize(table.shape, table.capacity, table.id);
        const comfortDiameter = Math.max(size.width, size.height) + 3 * ppm;
        const isFull = tableGuests.length >= table.capacity;
        const isDragging = draggingTable === table.id;

        return (
          <div
            key={table.id}
            className={cn(
              "absolute transition-shadow duration-200",
              isDragging && "z-50"
            )}
            style={{
              left: position.x - size.width / 2,
              top: position.y - size.height / 2,
              transform: isDragging ? 'scale(1.05)' : 'scale(1)',
              transition: isDragging ? 'none' : 'transform 0.2s'
            }}
          >
            {roomConfig.enabled && roomConfig.showComfort && (
              <div className="absolute rounded-full border border-dashed border-wedding-olive/60 bg-wedding-olive/5 pointer-events-none" style={{ width: comfortDiameter, height: comfortDiameter, left: size.width / 2 - comfortDiameter / 2, top: size.height / 2 - comfortDiameter / 2 }} aria-hidden="true" />
            )}
            {/* Table shape */}
            <div
              className={cn(
                "table-shape relative flex flex-col items-center justify-center cursor-grab active:cursor-grabbing touch-none",
                table.shape === 'serpentine' ? "" : cn("shadow-lg border-2", getTableShape(table.shape)),
                table.shape !== 'serpentine' && (isFull
                  ? "bg-wedding-olive text-white border-premium-olive-dark"
                  : "bg-white text-foreground border-wedding-olive/50 hover:border-wedding-olive"),
                selectedGuest && "ring-2 ring-dashed ring-wedding-olive/60",
                (isDragging || selectedItem === table.id) && "ring-2 ring-wedding-olive ring-offset-2"
              )}
              style={{
                width: size.width,
                height: size.height,
                ...(table.shape === 'serpentine' ? {} : { backgroundColor: table.color || (isFull ? undefined : '#fff') })
              }}
              onPointerDown={(e) => {
                if (selectedGuest) { e.preventDefault(); moveSelectedGuestToTable(table.id); return; }
                setSelectedItem(table.id); handleMouseDown(e, table.id);
              }}
              onDoubleClick={() => onEditTable?.(table)}
              onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
              onDrop={(e) => { e.preventDefault(); const droppedGuestId = e.dataTransfer.getData('text/plain'); if (droppedGuestId) moveSelectedGuestToTable(table.id, droppedGuestId); }}
              title={`${table.table_name} · ${tableGuests.length}/${table.capacity}`}
            >
              {table.shape === 'serpentine' && (
                <svg className="absolute inset-0 pointer-events-none" width={size.width} height={size.height} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2,20 C18,2 32,2 50,20 C68,38 82,38 98,20" fill="none" stroke={table.color || '#63745A'} strokeWidth={14} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: Math.max(10, size.height * 0.35) }} />
                </svg>
              )}
              {showTableNames && (
                <span className="relative font-semibold text-xs leading-tight text-center line-clamp-2 max-w-[90%] break-words">
                  {table.table_name}
                </span>
              )}
              <span className="relative text-xs opacity-80">
                {tableGuests.length}/{table.capacity}
              </span>
            </div>

            {/* Guest indicators around the table */}
            {showGuestNames && tableGuests.slice(0, 30).map((guest, index) => {
              const totalGuests = Math.min(tableGuests.length, 30);
              const angle = (index / totalGuests) * 2 * Math.PI - Math.PI / 2;
              const radius = Math.max(size.width, size.height) / 2 + 22 + Math.max(0, totalGuests - 6) * 4;
              const guestX = Math.cos(angle) * radius;
              const guestY = Math.sin(angle) * radius;
              const isSelected = selectedGuest === guest.id;
              const dietaryFamily = classifyDietaryRestriction(guest.dietary_restrictions);

              return (
                <div
                  key={guest.id}
                  draggable
                  onDragStart={(e) => { e.stopPropagation(); e.dataTransfer.setData('text/plain', guest.id); e.dataTransfer.effectAllowed = 'move'; }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'move'; }}
                  onDrop={(e) => {
                    // Invité glissé sur un autre invité : échange direct des deux places
                    e.preventDefault(); e.stopPropagation();
                    const droppedGuestId = e.dataTransfer.getData('text/plain');
                    setSelectedGuest(null);
                    if (droppedGuestId && droppedGuestId !== guest.id) swapGuests(droppedGuestId, guest.id);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGuestClick(guest.id, table.id);
                  }}
                  className={cn(
                    "absolute rounded-full border-2 shadow-xs flex items-center justify-center font-medium cursor-pointer transition-all duration-200 hover:scale-110",
                    isSelected 
                      ? "bg-wedding-olive text-white border-white ring-2 ring-wedding-olive ring-offset-1 scale-110 z-20 px-2 py-1 min-w-max text-[10px]" 
                      : "bg-white text-premium-olive-dark border-wedding-olive/40 hover:bg-wedding-olive hover:text-white px-2 py-0.5 max-w-[110px] truncate text-[10px] z-10"
                  )}
                  style={{
                    left: size.width / 2 + guestX,
                    top: size.height / 2 + guestY - 10,
                    transform: 'translateX(-50%)',
                    ...(guestColors[normalizeGuestName(guest.guest_name)] && !isSelected ? { borderColor: guestColors[normalizeGuestName(guest.guest_name)], borderWidth: 3 } : {})
                  }}
                  title={`${guest.guest_name}${guest.seat_number ? ` (${tr('Place','Seat')} ${guest.seat_number})` : ''}${dietaryFamily ? ` · ${tr(DIETARY_FAMILIES[dietaryFamily].fr, DIETARY_FAMILIES[dietaryFamily].en)} : ${guest.dietary_restrictions}` : ''} - ${tr('Cliquez pour échanger','Click to swap')}`}
                >
                  {dietaryFamily && <span aria-hidden="true" className={cn('mr-1 inline-block h-2 w-2 shrink-0 rounded-full', DIETARY_FAMILIES[dietaryFamily].dotClass)} />}
                  {guest.guest_name}
                </div>
              );
            })}
          </div>
        );
      })}

      {/* Légende des régimes alimentaires */}
      {guests.some((guest) => classifyDietaryRestriction(guest.dietary_restrictions)) && (
        <div className="absolute bottom-2 left-2 z-30 flex flex-wrap gap-x-3 gap-y-1 border border-border bg-background/95 px-2 py-1 text-[10px]">
          {(Object.keys(DIETARY_FAMILIES) as DietaryFamily[]).map((family) => (
            <span key={family} className="inline-flex items-center gap-1">
              <span className={cn('h-2 w-2 rounded-full', DIETARY_FAMILIES[family].dotClass)} />
              {tr(DIETARY_FAMILIES[family].fr, DIETARY_FAMILIES[family].en)}
            </span>
          ))}
        </div>
      )}

      {/* Empty state */}
      {tables.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <p className="text-lg font-medium mb-2">{tr('Aucune table créée','No tables yet')}</p>
            <p className="text-sm">{tr('Créez des tables pour les voir ici','Create tables to see them here')}</p>
          </div>
        </div>
      )}
    </div>
    </div>
    </div>
    </div>
  );
};

export default SeatingPlanVisual;
