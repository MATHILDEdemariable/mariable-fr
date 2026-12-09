/** Liste des comptes Instagram d'une équipe, à la suite et sans doublon, prête à coller dans une publication. */
export const buildInstagramCredits = (accounts: (string | null | undefined)[]): { text: string; count: number } => {
  const handles: string[] = [];
  accounts.forEach((account) => {
    const handle = (account ?? '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@+/, '').replace(/[/?].*$/, '');
    if (handle && !handles.some((known) => known.toLowerCase() === handle.toLowerCase())) handles.push(handle);
  });
  return { text: handles.map((handle) => `@${handle}`).join(' '), count: handles.length };
};
