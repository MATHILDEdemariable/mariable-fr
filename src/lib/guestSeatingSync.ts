// Passerelle liste d'invités <-> plan de table : un invité ajouté d'un côté existe aussi de l'autre, sans doublon.
export interface SyncedGuest {
  name: string;
  guestType?: string | null;
  dietary?: string | null;
}

// Clé de comparaison : insensible aux accents, à la casse, aux espaces et à l'ordre prénom / nom
export const guestSyncKey = (name: string) =>
  (name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/\s+/)
    .filter((part) => part && part !== '-')
    .sort()
    .join(' ');

export const selectGuestsMissingFrom = (guests: SyncedGuest[], existingNames: string[]): SyncedGuest[] => {
  const knownKeys = new Set(existingNames.map(guestSyncKey));
  return guests.filter((guest) => {
    const key = guestSyncKey(guest.name);
    if (!key || knownKeys.has(key)) return false;
    knownKeys.add(key);
    return true;
  });
};

/** Ajoute à la liste d'invités ceux qui n'y sont pas encore. Retourne le nombre ajouté (0 en cas d'échec, non bloquant). */
export const syncGuestsToGuestList = async (
  db: any,
  guests: SyncedGuest[],
  weddingId: string | null | undefined,
  source: 'manual' | 'excel' | 'rsvp' = 'excel'
): Promise<number> => {
  try {
    if (guests.length === 0) return 0;
    const { data: { user } } = await db.auth.getUser();
    if (!user) return 0;
    let listQuery = db.from('wedding_guest_list').select('guest_first_name, guest_last_name');
    listQuery = weddingId ? listQuery.eq('wedding_id', weddingId) : listQuery.eq('user_id', user.id);
    const { data: existingGuests, error: listError } = await listQuery;
    if (listError) throw listError;
    const missingGuests = selectGuestsMissingFrom(
      guests,
      (existingGuests || []).map((row: any) => `${row.guest_first_name ?? ''} ${row.guest_last_name ?? ''}`)
    );
    if (missingGuests.length === 0) return 0;
    const { error } = await db.from('wedding_guest_list').insert(
      missingGuests.map((guest) => {
        const [firstName, ...lastNameParts] = guest.name.trim().split(/\s+/);
        return {
          user_id: user.id,
          ...(weddingId ? { wedding_id: weddingId } : {}),
          guest_first_name: firstName,
          guest_last_name: lastNameParts.join(' ') || '-',
          guest_type: guest.guestType === 'child' ? 'child' : 'adult',
          notes: guest.dietary || null,
          source,
        };
      })
    );
    if (error) throw error;
    return missingGuests.length;
  } catch (error) {
    console.error('❌ syncGuestsToGuestList failed:', error);
    return 0;
  }
};

/** Ajoute en « non placés » au plan de table ceux qui n'y sont pas encore. Retourne le nombre ajouté (0 en cas d'échec, non bloquant). */
export const syncGuestsToSeatingPlan = async (
  db: any,
  guests: SyncedGuest[],
  weddingId: string | null | undefined
): Promise<number> => {
  try {
    if (guests.length === 0) return 0;
    const { data: { user } } = await db.auth.getUser();
    if (!user) return 0;
    let plansQuery = db.from('seating_plans').select('id');
    plansQuery = weddingId ? plansQuery.eq('wedding_id', weddingId) : plansQuery.eq('user_id', user.id);
    const { data: plans, error: plansError } = await plansQuery.order('created_at', { ascending: false }).limit(1);
    if (plansError) throw plansError;
    let planId: string | undefined = plans?.[0]?.id;
    if (!planId) {
      const { data: newPlan, error: createError } = await db
        .from('seating_plans')
        .insert({ user_id: user.id, name: 'Plan de table', ...(weddingId ? { wedding_id: weddingId } : {}) })
        .select('id')
        .single();
      if (createError) throw createError;
      planId = newPlan?.id;
    }
    if (!planId) return 0;
    const { data: seatedGuests, error: seatedError } = await db.from('seating_assignments').select('guest_name').eq('seating_plan_id', planId);
    if (seatedError) throw seatedError;
    const missingGuests = selectGuestsMissingFrom(guests, (seatedGuests || []).map((row: any) => row.guest_name ?? ''));
    if (missingGuests.length === 0) return 0;
    const { error } = await db.from('seating_assignments').insert(
      missingGuests.map((guest) => ({
        seating_plan_id: planId,
        table_id: null,
        guest_name: guest.name.replace(/\s+/g, ' ').replace(/\s-$/, '').trim().slice(0, 200),
        guest_type: guest.guestType === 'child' ? 'child' : 'adult',
        dietary_restrictions: guest.dietary || null,
      }))
    );
    if (error) throw error;
    return missingGuests.length;
  } catch (error) {
    console.error('❌ syncGuestsToSeatingPlan failed:', error);
    return 0;
  }
};

/** Clé de table : « Table 1 », « table n°1 » et « 1 » désignent la même table. */
export const tableSyncKey = (label: string) => {
  const normalized = (label ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const withoutPrefix = normalized.replace(/^tables?/, '').replace(/^(numero|num|no|n)(?=\d)/, '');
  return withoutPrefix || normalized;
};

/** Nom donné à une table créée par l'import : « 3 » devient « Table 3 ». */
export const tableDisplayName = (label: string) => (/^\d+$/.test(label.trim()) ? `Table ${label.trim()}` : label.trim().slice(0, 100));

/**
 * Place à leur table les invités dont la colonne « Table » est renseignée (table retrouvée ou créée).
 * À appeler après syncGuestsToSeatingPlan : les invités existent déjà dans le plan. Non bloquant.
 */
export const placeGuestsAtTables = async (
  db: any,
  guests: { name: string; tableLabel?: string | null }[],
  weddingId: string | null | undefined
): Promise<{ placed: number; tablesCreated: number }> => {
  const nothingDone = { placed: 0, tablesCreated: 0 };
  try {
    const guestsWithTable = guests.filter((guest) => guest.tableLabel?.trim() && tableSyncKey(guest.tableLabel));
    if (guestsWithTable.length === 0) return nothingDone;
    const { data: { user } } = await db.auth.getUser();
    if (!user) return nothingDone;
    let plansQuery = db.from('seating_plans').select('id');
    plansQuery = weddingId ? plansQuery.eq('wedding_id', weddingId) : plansQuery.eq('user_id', user.id);
    const { data: plans, error: plansError } = await plansQuery.order('created_at', { ascending: false }).limit(1);
    if (plansError) throw plansError;
    const planId: string | undefined = plans?.[0]?.id;
    if (!planId) return nothingDone;

    const { data: existingTables, error: tablesError } = await db.from('seating_tables').select('id, table_name, table_number').eq('seating_plan_id', planId);
    if (tablesError) throw tablesError;
    const tableIdByKey = new Map<string, string>();
    (existingTables || []).forEach((table: any) => tableIdByKey.set(tableSyncKey(table.table_name), table.id));

    const missingTables = new Map<string, { label: string; count: number }>();
    guestsWithTable.forEach((guest) => {
      const key = tableSyncKey(guest.tableLabel!);
      if (tableIdByKey.has(key)) return;
      const entry = missingTables.get(key) || { label: guest.tableLabel!, count: 0 };
      entry.count++;
      missingTables.set(key, entry);
    });
    if (missingTables.size > 0) {
      let nextNumber = Math.max(0, ...(existingTables || []).map((table: any) => table.table_number || 0)) + 1;
      const tableOffset = (existingTables || []).length;
      const { error: createError } = await db.from('seating_tables').insert(
        [...missingTables.values()].map(({ label, count }, index) => ({
          seating_plan_id: planId,
          table_name: tableDisplayName(label),
          table_number: nextNumber++,
          capacity: Math.min(30, Math.max(8, count)),
          shape: 'round',
          color: '#8B7355',
          position_x: 120 + ((tableOffset + index) % 4) * 220,
          position_y: 100 + Math.floor((tableOffset + index) / 4) * 220,
        }))
      );
      if (createError) throw createError;
      // Relecture : garantit le vrai identifiant de chaque table créée
      const { data: allTables, error: reloadError } = await db.from('seating_tables').select('id, table_name').eq('seating_plan_id', planId);
      if (reloadError) throw reloadError;
      (allTables || []).forEach((table: any) => tableIdByKey.set(tableSyncKey(table.table_name), table.id));
    }

    const { data: seatedGuests, error: seatedError } = await db.from('seating_assignments').select('id, guest_name, table_id').eq('seating_plan_id', planId);
    if (seatedError) throw seatedError;
    const seatedByKey = new Map<string, any>((seatedGuests || []).map((row: any) => [guestSyncKey(row.guest_name ?? ''), row]));
    const idsToMoveByTable = new Map<string, string[]>();
    guestsWithTable.forEach((guest) => {
      const tableId = tableIdByKey.get(tableSyncKey(guest.tableLabel!));
      const seated = seatedByKey.get(guestSyncKey(guest.name));
      if (!tableId || !seated || seated.table_id === tableId) return;
      idsToMoveByTable.set(tableId, [...(idsToMoveByTable.get(tableId) || []), seated.id]);
    });
    let placed = 0;
    for (const [tableId, guestIds] of idsToMoveByTable) {
      const { error: moveError } = await db.from('seating_assignments').update({ table_id: tableId, seat_number: null }).in('id', guestIds);
      if (moveError) throw moveError;
      placed += guestIds.length;
    }
    return { placed, tablesCreated: missingTables.size };
  } catch (error) {
    console.error('❌ placeGuestsAtTables failed:', error);
    return nothingDone;
  }
};
