import { describe, expect, it } from 'vitest';
import { FLOOR_PLAN_MAX_FILE_SIZE, fitFloorPlanSize, isFloorPlanFileAccepted } from './floorPlanImage';

describe('fond de plan du plan de table', () => {
  it('accepte un PDF ou une image, refuse les autres fichiers', () => {
    expect(isFloorPlanFileAccepted({ type: 'application/pdf', size: 1000, name: 'plan.pdf' })).toBe(true);
    expect(isFloorPlanFileAccepted({ type: '', size: 1000, name: 'PLAN SALLE.PDF' })).toBe(true);
    expect(isFloorPlanFileAccepted({ type: 'image/png', size: 1000, name: 'plan.png' })).toBe(true);
    expect(isFloorPlanFileAccepted({ type: 'application/vnd.ms-excel', size: 1000, name: 'plan.xls' })).toBe(false);
  });

  it('refuse un fichier vide ou de plus de 15 Mo', () => {
    expect(FLOOR_PLAN_MAX_FILE_SIZE).toBe(15 * 1024 * 1024);
    expect(isFloorPlanFileAccepted({ type: 'image/jpeg', size: 0, name: 'plan.jpg' })).toBe(false);
    expect(isFloorPlanFileAccepted({ type: 'image/jpeg', size: FLOOR_PLAN_MAX_FILE_SIZE + 1, name: 'plan.jpg' })).toBe(false);
  });

  it('réduit un grand plan en gardant ses proportions, sans agrandir un petit', () => {
    expect(fitFloorPlanSize(4400, 2200, 2200)).toEqual({ width: 2200, height: 1100 });
    expect(fitFloorPlanSize(800, 600, 2200)).toEqual({ width: 800, height: 600 });
  });
});
