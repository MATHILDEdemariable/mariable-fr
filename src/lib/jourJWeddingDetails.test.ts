import { describe, expect, it } from 'vitest';
import { getJourJWeddingDetails } from './jourJWeddingDetails';

describe('informations du mariage dans le Jour J', () => {
  it('reprend le titre créé par le pro plutôt que le titre générique de coordination', () => {
    expect(getJourJWeddingDetails({ title: 'Mariage de Léa et Paul' }, { title: 'Mon Mariage' }).title)
      .toBe('Mariage de Léa et Paul');
  });
  it('reprend la date, le lieu et les invités du dossier mariage', () => {
    expect(getJourJWeddingDetails({ title: 'Léa & Paul', wedding_date: '2027-06-12', wedding_location: 'Domaine des Fleurs', guest_count: 120 }, { title: 'Mon Mariage', wedding_date: '2026-01-01', wedding_location: 'Ancien lieu' }))
      .toEqual({ title: 'Léa & Paul', wedding_date: '2027-06-12', wedding_location: 'Domaine des Fleurs', guest_count: 120 });
  });
  it('ne confond pas zéro invité avec une information manquante', () => {
    expect(getJourJWeddingDetails({ guest_count: 0 }, { guest_count: 20 }).guest_count).toBe(0);
    expect(getJourJWeddingDetails(null, { title: 'Ancien mariage' }).guest_count).toBeNull();
  });
  it('conserve les anciennes coordinations sans dossier mariage', () => {
    expect(getJourJWeddingDetails(null, { title: 'Camille & Alex', wedding_location: 'Paris' }))
      .toEqual({ title: 'Camille & Alex', wedding_date: null, wedding_location: 'Paris', guest_count: null });
  });
});