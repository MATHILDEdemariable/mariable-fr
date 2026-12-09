// Passerelle import des invités -> module Hébergement : la colonne « Hébergement » contient le nom du logement.
import { guestSyncKey } from './guestSeatingSync';

const accommodationKey = (label: string) =>
  (label ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

/** Vrai si la valeur désigne un logement (et pas « non », « aucun », « oui »…). */
export const isAccommodationName = (value: string | null | undefined) => {
  const key = accommodationKey(value ?? '');
  return key.length > 0 && !/^(non|no|aucun|aucune|none|rien|oui|yes|x|na|nc)$/.test(key);
};

/**
 * Loge les invités dans le logement indiqué à l'import (logement retrouvé par son nom ou créé), sans doublon.
 * Non bloquant : en cas d'échec, la demande reste lisible dans les notes de l'invité.
 */
export const assignGuestsToAccommodations = async (
  db: any,
  guests: { name: string; accommodationLabel?: string | null }[],
  weddingId: string | null | undefined
): Promise<{ assigned: number; accommodationsCreated: number }> => {
  const nothingDone = { assigned: 0, accommodationsCreated: 0 };
  try {
    const guestsToHouse = guests.filter((guest) => isAccommodationName(guest.accommodationLabel));
    if (guestsToHouse.length === 0) return nothingDone;
    const { data: { user } } = await db.auth.getUser();
    if (!user) return nothingDone;

    const loadAccommodations = async () => {
      let query = db.from('wedding_accommodations').select('id, nom_logement, capacite_totale');
      query = weddingId ? query.eq('wedding_id', weddingId) : query.eq('user_id', user.id);
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as { id: string; nom_logement: string; capacite_totale: number }[];
    };
    let accommodations = await loadAccommodations();
    const knownKeys = new Set(accommodations.map((accommodation) => accommodationKey(accommodation.nom_logement)));
    const missing = new Map<string, { label: string; count: number }>();
    guestsToHouse.forEach((guest) => {
      const key = accommodationKey(guest.accommodationLabel!);
      if (knownKeys.has(key)) return;
      const entry = missing.get(key) || { label: guest.accommodationLabel!.trim().slice(0, 150), count: 0 };
      entry.count++;
      missing.set(key, entry);
    });
    if (missing.size > 0) {
      const { error: createError } = await db.from('wedding_accommodations').insert(
        [...missing.values()].map(({ label, count }) => ({
          user_id: user.id,
          ...(weddingId ? { wedding_id: weddingId } : {}),
          nom_logement: label,
          type_logement: 'autre',
          nombre_chambres: 1,
          capacite_totale: Math.max(2, count),
          statut: 'non_reserve',
        }))
      );
      if (createError) throw createError;
      accommodations = await loadAccommodations();
    }
    const accommodationByKey = new Map(accommodations.map((accommodation) => [accommodationKey(accommodation.nom_logement), accommodation]));

    const { data: existingAssignments, error: assignmentsError } = await db
      .from('accommodation_assignments').select('accommodation_id, guest_name').in('accommodation_id', accommodations.map((accommodation) => accommodation.id));
    if (assignmentsError) throw assignmentsError;
    // Un invité déjà logé (ici ou ailleurs) n'est pas logé une deuxième fois
    const housedKeys = new Set((existingAssignments || []).map((row: any) => guestSyncKey(row.guest_name ?? '')));
    const guestCountByAccommodation = new Map<string, number>();
    (existingAssignments || []).forEach((row: any) => guestCountByAccommodation.set(row.accommodation_id, (guestCountByAccommodation.get(row.accommodation_id) || 0) + 1));

    const newAssignments: { accommodation_id: string; guest_name: string }[] = [];
    guestsToHouse.forEach((guest) => {
      const accommodation = accommodationByKey.get(accommodationKey(guest.accommodationLabel!));
      const key = guestSyncKey(guest.name);
      if (!accommodation || !key || housedKeys.has(key)) return;
      housedKeys.add(key);
      newAssignments.push({ accommodation_id: accommodation.id, guest_name: guest.name.replace(/\s+/g, ' ').replace(/\s-$/, '').trim().slice(0, 200) });
      guestCountByAccommodation.set(accommodation.id, (guestCountByAccommodation.get(accommodation.id) || 0) + 1);
    });
    if (newAssignments.length === 0) return { assigned: 0, accommodationsCreated: missing.size };
    const { error: insertError } = await db.from('accommodation_assignments').insert(newAssignments);
    if (insertError) throw insertError;

    // La capacité suit le nombre d'invités logés, pour ne pas afficher un logement « en surnombre »
    for (const accommodation of accommodations) {
      const guestCount = guestCountByAccommodation.get(accommodation.id) || 0;
      if (guestCount > accommodation.capacite_totale) {
        const { error: capacityError } = await db.from('wedding_accommodations').update({ capacite_totale: guestCount }).eq('id', accommodation.id);
        if (capacityError) console.error('❌ assignGuestsToAccommodations: capacity update failed:', capacityError);
      }
    }
    return { assigned: newAssignments.length, accommodationsCreated: missing.size };
  } catch (error) {
    console.error('❌ assignGuestsToAccommodations failed:', error);
    return nothingDone;
  }
};
