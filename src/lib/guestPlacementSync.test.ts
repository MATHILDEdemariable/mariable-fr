import { describe, expect, it } from 'vitest';
import { placeGuestsAtTables, syncGuestsToSeatingPlan } from './guestSeatingSync';
import { assignGuestsToAccommodations } from './guestAccommodationSync';

// Base en mémoire minimale : mêmes appels que le client Supabase utilisés par les passerelles
function createMemoryDatabase(initial: Record<string, any[]> = {}) {
  const tables: Record<string, any[]> = { seating_plans: [], seating_tables: [], seating_assignments: [], wedding_accommodations: [], accommodation_assignments: [], ...initial };
  let nextId = 1;
  const from = (tableName: string) => {
    const filters: ((row: any) => boolean)[] = [];
    let action: 'select' | 'insert' | 'update' = 'select';
    let payload: any;
    let single = false;
    const run = () => {
      if (action === 'insert') {
        const inserted = (Array.isArray(payload) ? payload : [payload]).map((row) => ({ id: `${tableName}-${nextId++}`, ...row }));
        tables[tableName]?.push(...inserted);
        return { data: single ? inserted[0] : inserted, error: null };
      }
      const matching = (tables[tableName] ?? []).filter((row) => filters.every((filter) => filter(row)));
      if (action === 'update') matching.forEach((row) => Object.assign(row, payload));
      return { data: single ? matching[0] : matching, error: null };
    };
    const builder: any = {
      select: () => builder,
      insert: (rows: any) => { action = 'insert'; payload = rows; return builder; },
      update: (values: any) => { action = 'update'; payload = values; return builder; },
      eq: (column: string, value: any) => { filters.push((row) => row[column] === value); return builder; },
      in: (column: string, values: any[]) => { filters.push((row) => values.includes(row[column])); return builder; },
      order: () => builder,
      limit: () => builder,
      single: () => { single = true; return builder; },
      then: (resolve: (value: any) => void) => resolve(run()),
    };
    return builder;
  };
  return { db: { auth: { getUser: async () => ({ data: { user: { id: 'planner' } } }) }, from }, tables };
}

const WEDDING = 'wedding-1';

describe('Guest import places guests in the seating plan', () => {
  it('creates the missing table and seats each guest at the table named in the file', async () => {
    const { db, tables } = createMemoryDatabase({
      seating_plans: [{ id: 'plan-1', wedding_id: WEDDING, user_id: 'couple' }],
      seating_tables: [{ id: 'table-1', seating_plan_id: 'plan-1', table_name: 'Table 1', table_number: 1 }],
    });
    const guests = [
      { name: 'Julie Durand', tableLabel: '1' },
      { name: 'Marc Petit', tableLabel: 'Table 2' },
      { name: 'Léa Petit', tableLabel: 'table 2' },
      { name: 'Paul Sanstable', tableLabel: '' },
    ];
    await syncGuestsToSeatingPlan(db, guests, WEDDING);
    const result = await placeGuestsAtTables(db, guests, WEDDING);

    expect(result).toEqual({ placed: 3, tablesCreated: 1 });
    expect(tables["seating_tables"]?.map((table) => table.table_name)).toEqual(['Table 1', 'Table 2']);
    const tableOf = (name: string) => tables["seating_assignments"]?.find((row) => row.guest_name === name)?.table_id;
    expect(tableOf('Julie Durand')).toBe('table-1');
    expect(tableOf('Marc Petit')).toBe(tableOf('Léa Petit'));
    expect(tableOf('Marc Petit')).not.toBe('table-1');
    expect(tableOf('Paul Sanstable')).toBeNull();
  });

  it('moves a guest already in the plan instead of creating a duplicate', async () => {
    const { db, tables } = createMemoryDatabase({
      seating_plans: [{ id: 'plan-1', wedding_id: WEDDING, user_id: 'planner' }],
      seating_tables: [{ id: 'table-1', seating_plan_id: 'plan-1', table_name: 'Table 1', table_number: 1 }],
      seating_assignments: [{ id: 'seat-1', seating_plan_id: 'plan-1', guest_name: 'DURAND Julie', table_id: null }],
    });
    const guests = [{ name: 'Julie Durand', tableLabel: 'Table 1' }];
    await syncGuestsToSeatingPlan(db, guests, WEDDING);
    const result = await placeGuestsAtTables(db, guests, WEDDING);

    expect(result.placed).toBe(1);
    expect(tables["seating_assignments"]).toHaveLength(1);
    expect(tables["seating_assignments"]?.[0].table_id).toBe('table-1');
  });
});

describe('Guest import places guests in their accommodation', () => {
  it('creates the accommodation named in the file and houses each guest once', async () => {
    const { db, tables } = createMemoryDatabase({
      wedding_accommodations: [{ id: 'gite', wedding_id: WEDDING, user_id: 'planner', nom_logement: 'Gîte du Domaine', capacite_totale: 2 }],
      accommodation_assignments: [{ id: 'a-1', accommodation_id: 'gite', guest_name: 'Julie Durand' }],
    });
    const guests = [
      { name: 'Julie Durand', accommodationLabel: 'gite du domaine' },
      { name: 'Marc Petit', accommodationLabel: 'Gîte du Domaine' },
      { name: 'Léa Petit', accommodationLabel: 'Gîte du Domaine' },
      { name: 'Anna Roux', accommodationLabel: 'Hôtel de la Gare' },
      { name: 'Paul Martin', accommodationLabel: 'Non' },
    ];
    const result = await assignGuestsToAccommodations(db, guests, WEDDING);

    expect(result).toEqual({ assigned: 3, accommodationsCreated: 1 });
    expect(tables["wedding_accommodations"]?.map((accommodation) => accommodation.nom_logement)).toEqual(['Gîte du Domaine', 'Hôtel de la Gare']);
    expect(tables["accommodation_assignments"]?.filter((row) => row.accommodation_id === 'gite').map((row) => row.guest_name)).toEqual(['Julie Durand', 'Marc Petit', 'Léa Petit']);
    // La capacité suit le nombre d'invités logés
    expect(tables["wedding_accommodations"]?.[0].capacite_totale).toBe(3);
    expect(tables["accommodation_assignments"]?.some((row) => row.guest_name === 'Paul Martin')).toBe(false);
  });
});
