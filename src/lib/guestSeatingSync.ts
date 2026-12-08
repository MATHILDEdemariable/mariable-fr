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
