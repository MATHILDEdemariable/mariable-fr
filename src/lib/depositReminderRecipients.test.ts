import { describe, it, expect } from 'vitest';
import { buildDepositReminderRecipients } from '../../supabase/functions/_shared/depositReminderRecipients';
import { MAX_INSTALLMENTS } from '@/components/dashboard/budget/PaymentScheduleDialog';

describe('rappels d\'acompte', () => {
  it('met les mariés et le wedding planner en destinataires principaux, Mariable en copie cachée', () => {
    const { to, bcc } = buildDepositReminderRecipients(['Maries@Example.com', 'planner@example.com']);
    expect(to).toEqual(['maries@example.com', 'planner@example.com']);
    expect(bcc).toEqual(['mathilde@mariable.fr']);
  });

  it('n\'envoie qu\'un seul exemplaire par adresse', () => {
    const { to } = buildDepositReminderRecipients(['planner@example.com', 'PLANNER@example.com', null, '']);
    expect(to).toEqual(['planner@example.com']);
  });

  it('autorise jusqu\'à 4 acomptes par prestataire', () => {
    expect(MAX_INSTALLMENTS).toBe(4);
  });
});
