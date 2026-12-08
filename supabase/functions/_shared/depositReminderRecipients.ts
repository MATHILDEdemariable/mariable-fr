// Destinataires des rappels d'acompte : les personnes concernées en destinataires principaux, Mariable toujours en copie cachée.
export const MARIABLE_REMINDER_COPY_EMAIL = 'mathilde@mariable.fr';

export const buildDepositReminderRecipients = (mainEmails: Array<string | null | undefined>) => {
  const to = [...new Set(mainEmails.map((email) => (email || '').trim().toLowerCase()).filter(Boolean))]
    .filter((email) => email !== MARIABLE_REMINDER_COPY_EMAIL);
  return { to, bcc: [MARIABLE_REMINDER_COPY_EMAIL] };
};
