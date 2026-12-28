export type WeddingActivityLog = {
  id: string; actor_id: string | null; actor_name: string | null; actor_role: string | null;
  module: string; summary: string; created_at: string;
};

/** No previous visit means all recorded activity is unread, not only the last week. */
export const ACTIVITY_START = '1970-01-01T00:00:00.000Z';
export function isUnreadWeddingActivity(log: Pick<WeddingActivityLog, 'actor_id' | 'actor_role' | 'created_at'>, userId: string, since: string, couplesOnly = false) {
  return log.actor_id !== null && log.actor_id !== userId && log.created_at > since && (!couplesOnly || log.actor_role === 'couple');
}

const MODULE_LABELS: Record<string, [string, string]> = {
  vendors: ['Prestataires', 'Vendors'], guests: ['Invités & RSVP', 'Guests & RSVP'], seating: ['Plan de table', 'Seating plan'], budget: ['Budget', 'Budget'],
  ceremony: ['Cérémonie & mairie', 'Ceremony & civil wedding'], documents: ['Documents du mariage', 'Wedding documents'], drinks: ['Boissons', 'Drinks'],
  accommodations: ['Hébergements', 'Accommodations'], music: ['Musique / DJ', 'Music / DJ'], catering: ['Traiteur & matériel', 'Catering & equipment'],
  decor: ['Décoration', 'Decor'], key_people: ['Trombinoscope', "Who's who"], handoff: ['Validations Jour J', 'Wedding day approvals'],
  photos: ['Liste de photos', 'Photo list'], checklist: ['Planning & tâches', 'Planning & tasks'], retroplanning: ['Rétroplanning', 'Wedding planning timeline'], guest_page: ['Page invités', 'Guest page'],
};
export function weddingActivityModuleLabel(module: string, english: boolean) {
  return MODULE_LABELS[module]?.[english ? 1 : 0] ?? module;
}
