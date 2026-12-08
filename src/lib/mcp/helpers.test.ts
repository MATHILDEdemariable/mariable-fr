import { describe, expect, it } from 'vitest';
import { buildGuestNotes, computeRemaining, normalizeInstagram, pickWedding } from './helpers';
import { buildInstagramTags } from './tools/jour-j';

const wedding = (id: string, owner_id: string, is_default = false) => ({ id, title: id, owner_id, is_default });

describe('connecteur IA — choix du mariage', () => {
  it('refuse un mariage auquel le compte n’a pas accès', () => {
    expect(() => pickWedding([wedding('a', 'me')], 'me', true, 'autre')).toThrow(/introuvable/);
  });
  it('un pro avec plusieurs mariages doit préciser lequel', () => {
    expect(() => pickWedding([wedding('a', 'me'), wedding('b', 'me')], 'me', true)).toThrow(/précisez wedding_id/);
  });
  it('un couple invité travaille sur le mariage partagé par son wedding planner', () => {
    expect(pickWedding([wedding('mine', 'me', true), wedding('shared', 'pro')], 'me', false).id).toBe('shared');
  });
  it('un seul mariage est choisi sans identifiant', () => {
    expect(pickWedding([wedding('a', 'me')], 'me', true).id).toBe('a');
  });
});

describe('connecteur IA — cohérence des données', () => {
  it('sépare régime, groupe et commentaire comme les imports', () => {
    expect(buildGuestNotes('Végétarien', 'Famille', 'Arrive tard')).toBe('Végétarien · Groupe : Famille · Commentaire : Arrive tard');
    expect(buildGuestNotes()).toBeNull();
  });
  it('calcule le reste à payer sur le montant réel sinon prévu', () => {
    expect(computeRemaining(8500, 0, 2550)).toBe(5950);
    expect(computeRemaining(8500, 9000, 2550)).toBe(6450);
    expect(computeRemaining(100, 0, 300)).toBe(0);
  });
  it('normalise les comptes Instagram et dédoublonne les mentions', () => {
    expect(normalizeInstagram('https://www.instagram.com/atelier.fleur/?hl=fr')).toBe('atelier.fleur');
    expect(normalizeInstagram(' @Studio_Photo ')).toBe('Studio_Photo');
    expect(buildInstagramTags(['@studio_photo', 'Studio_Photo', null, 'https://instagram.com/dj.max'])).toEqual(['@studio_photo', '@dj.max']);
  });
});
