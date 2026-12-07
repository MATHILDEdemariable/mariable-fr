import { describe, it, expect } from 'bun:test';
import { extractDietaryFromGuestNotes } from './dietaryFamilies';

describe('extractDietaryFromGuestNotes', () => {
  it('garde le régime et retire groupe et commentaire', () => {
    expect(extractDietaryFromGuestNotes('Végétarien · Groupe : Famille · Commentaire : Arrive tard')).toBe('Végétarien');
  });
  it('renvoie null sans régime', () => {
    expect(extractDietaryFromGuestNotes('Commentaire : Arrive tard')).toBeNull();
  });
});
