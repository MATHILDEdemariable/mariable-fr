import { describe, it, expect } from 'vitest';
import { extractDietaryFromGuestNotes } from './dietaryFamilies';

describe('extractDietaryFromGuestNotes', () => {
  it('garde le régime et retire groupe et commentaire', () => {
    expect(extractDietaryFromGuestNotes('Végétarien · Groupe : Famille · Commentaire : Arrive tard')).toBe('Végétarien');
  });
  it('renvoie null sans régime', () => {
    expect(extractDietaryFromGuestNotes('Commentaire : Arrive tard')).toBeNull();
  });
});
