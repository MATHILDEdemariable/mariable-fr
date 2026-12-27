import { describe, expect, it } from 'vitest';
import { buildGuestNotes, extractAccommodationFromGuestNotes, extractDietaryFromGuestNotes, extractOtherGuestNotes } from './dietaryFamilies';
import { mapImportRows } from './excelImport';
import { tableDisplayName, tableSyncKey } from './guestSeatingSync';
import { isAccommodationName } from './guestAccommodationSync';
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

describe('Guest import places guests at their table and in their accommodation', () => {
  it('recognises a Table column in the guest file', () => {
    const { rows } = mapImportRows([{ 'Prénom': 'Julie', 'N° table': '3', 'Logement': 'Gîte du Domaine' }], guestImport.columns);
    expect(rows[0]?.["table"]).toBe('3');
    expect(rows[0]?.["accommodation"]).toBe('Gîte du Domaine');
  });

  it('treats "Table 1", "table n°1" and "1" as the same table', () => {
    expect(tableSyncKey('Table 1')).toBe(tableSyncKey('1'));
    expect(tableSyncKey('table n°1')).toBe(tableSyncKey('1'));
    expect(tableSyncKey('Table 1')).not.toBe(tableSyncKey('Table 11'));
    expect(tableSyncKey("Table d'honneur")).not.toBe(tableSyncKey('Table 1'));
    expect(tableDisplayName('3')).toBe('Table 3');
    expect(tableDisplayName("Table d'honneur")).toBe("Table d'honneur");
  });

  it('does not create an accommodation for an empty or negative answer', () => {
    expect(isAccommodationName('Gîte du Domaine')).toBe(true);
    expect(isAccommodationName('')).toBe(false);
    expect(isAccommodationName('Non')).toBe(false);
    expect(isAccommodationName('aucun')).toBe(false);
  });

  it('keeps free notes apart from diet and accommodation', () => {
    const notes = buildGuestNotes({ diet: 'Végétarien', comment: 'Arrive tard', accommodation: 'Gîte du Domaine' });
    expect(extractOtherGuestNotes(notes)).toBe('Arrive tard');
  });
});
