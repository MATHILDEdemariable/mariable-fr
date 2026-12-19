export interface JourJWeddingDetails {
  title?: string | null;
  wedding_date?: string | null;
  wedding_location?: string | null;
  guest_count?: number | null;
}

// Le dossier mariage est la référence ; les anciennes coordinations restent lisibles.
export const getJourJWeddingDetails = (
  wedding: JourJWeddingDetails | null | undefined,
  coordination: JourJWeddingDetails,
) => ({
  title: wedding?.title?.trim() || coordination.title?.trim() || '',
  wedding_date: wedding?.wedding_date || coordination.wedding_date || null,
  wedding_location: wedding?.wedding_location?.trim() || coordination.wedding_location?.trim() || null,
  guest_count: wedding?.guest_count ?? coordination.guest_count ?? null,
});