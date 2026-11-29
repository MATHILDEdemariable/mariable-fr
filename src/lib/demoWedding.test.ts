import { describe, expect, it } from 'vitest';
import { DEMO_WEDDING_TITLE, getClientWeddings, isDemoWedding } from './demoWedding';

describe('mariage exemple Pro', () => {
  it('reconnaît uniquement le mariage exemple fixe', () => {
    expect(isDemoWedding({ title: DEMO_WEDDING_TITLE })).toBe(true);
    expect(isDemoWedding({ title: 'Chloé & Antoine' })).toBe(false);
  });

  it('ne consomme pas le quota du seul mariage client autorisé', () => {
    const demo = { id: 'demo', title: DEMO_WEDDING_TITLE };
    expect(getClientWeddings([demo])).toHaveLength(0);
  });

  it('conserve les vrais mariages dans les compteurs et le quota', () => {
    const demo = { id: 'demo', title: DEMO_WEDDING_TITLE };
    const client = { id: 'client', title: 'Sophie & Marc' };
    expect(getClientWeddings([demo, client])).toEqual([client]);
  });
});
