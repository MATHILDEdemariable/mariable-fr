import { describe, expect, it } from 'vitest';
import { buildGuestNotes, extractAccommodationFromGuestNotes, extractDietaryFromGuestNotes } from './dietaryFamilies';
import { guestImport } from './importModules';
import { buildInstagramCredits } from './instagramCredits';

describe('Guest import keeps dietary, notes and accommodation apart', () => {
  it('offers three separate columns in the guest template', () => {
    const labels = guestImport.columns.map((column) => column.label);
    expect(labels).toEqual(expect.arrayContaining(['Régime alimentaire', 'Notes / Commentaire', 'Hébergement']));
  });

  it('sends only the dietary requirement to the seating plan', () => {
    const notes = buildGuestNotes({ diet: 'Végétarien', group: 'Famille mariée', comment: 'Arrive après la cérémonie', accommodation: 'Chambre sur place' });
    expect(extractDietaryFromGuestNotes(notes)).toBe('Végétarien');
  });

  it('keeps the accommodation comment for the accommodation module', () => {
    const notes = buildGuestNotes({ diet: 'Sans gluten', comment: 'Témoin', accommodation: 'Gîte 1, 2 nuits' });
    expect(extractAccommodationFromGuestNotes(notes)).toBe('Gîte 1, 2 nuits');
  });

  it('gives no dietary requirement and no accommodation when the columns are empty', () => {
    const notes = buildGuestNotes({ comment: 'Arrive tard' });
    expect(extractDietaryFromGuestNotes(notes)).toBeNull();
    expect(extractAccommodationFromGuestNotes(notes)).toBeNull();
    expect(buildGuestNotes({})).toBeNull();
  });
});

describe('Instagram accounts of the Jour J team', () => {
  it('lists the accounts one after another, ready to paste', () => {
    expect(buildInstagramCredits(['fleursdelune', '@studiolumiere', null, 'https://instagram.com/traiteur_etoile/'])).toEqual({
      text: '@fleursdelune @studiolumiere @traiteur_etoile',
      count: 3,
    });
  });

  it('ignores members without an account and duplicates', () => {
    expect(buildInstagramCredits(['', undefined, 'Mariable.fr', '@mariable.fr'])).toEqual({ text: '@Mariable.fr', count: 1 });
  });
});
