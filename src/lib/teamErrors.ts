// Explique le refus au lieu d'un message générique : droits insuffisants ou détail renvoyé par la base
export const describeTeamError = (error: any, fallback: string, isEnglish: boolean): string => {
  if (error?.code === '42501' || /row-level security|permission denied/i.test(error?.message ?? '')) {
    return isEnglish
      ? "You don't have edit rights on this wedding's team (read-only access). Ask the wedding owner to add the member."
      : "Vous n'avez pas les droits de modification sur l'équipe de ce mariage (accès en lecture seule). Demandez au propriétaire du mariage d'ajouter ce membre.";
  }
  return error?.message ? `${fallback} — ${error.message}` : fallback;
};
