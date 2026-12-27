import { describe, expect, it } from 'vitest';
import { guestSyncKey, selectGuestsMissingFrom, syncGuestsToGuestList, syncGuestsToSeatingPlan } from './guestSeatingSync';

// Base en mémoire minimale : select filtré par eq, insert, order/limit/single
function createDatabase(tables: Record<string, Record<string, any>[]>) {
  const from = (tableName: string) => {
    tables[tableName] ??= [];
    const filters: [string, unknown][] = [];
    const read = () => ({ data: tables[tableName].filter((row) => filters.every(([column, value]) => row[column] === value)), error: null });
    const query: any = {
      select: () => query,
      eq: (column: string, value: unknown) => { filters.push([column, value]); return query; },
      order: () => query,
      limit: () => query,
      then: (resolve: (value: unknown) => void) => resolve(read()),
      insert: (input: Record<string, any> | Record<string, any>[]) => {
        const records = (Array.isArray(input) ? input : [input]).map((record, index) => ({ id: `${tableName}-${tables[tableName].length + index}`, ...record }));
        tables[tableName].push(...records);
        const result = { data: records, error: null };
        return { select: () => ({ single: async () => ({ data: records[0], error: null }) }), then: (resolve: (value: unknown) => void) => resolve(result) };
      },
    };
    return query;
  };
  return { auth: { getUser: async () => ({ data: { user: { id: 'owner' } } }) }, from };
}

describe('Guest list and seating plan stay in sync without duplicates', () => {
  it('treats accents, case, spacing, the "-" placeholder and name order as the same guest', () => {
    expect(guestSyncKey('  Élodie   DUPONT ')).toBe(guestSyncKey('dupont elodie'));
    expect(guestSyncKey('Marie -')).toBe(guestSyncKey('marie'));
    expect(selectGuestsMissingFrom([{ name: 'Elodie Dupont' }, { name: 'Paul Martin' }, { name: 'paul martin' }], ['Élodie Dupont']).map((g) => g.name)).toEqual(['Paul Martin']);
  });

  it('adds guests imported in the guest list to the seating plan as unassigned, once', async () => {
    const tables = {
      seating_plans: [{ id: 'plan-1', wedding_id: 'wedding-1' }],
      seating_assignments: [{ id: 'a1', seating_plan_id: 'plan-1', guest_name: 'Élodie Dupont', table_id: 'table-1' }],
    };
    const db = createDatabase(tables);
    const guests = [{ name: 'Elodie Dupont' }, { name: 'Paul Martin', dietary: 'Végétarien' }];
    expect(await syncGuestsToSeatingPlan(db, guests, 'wedding-1')).toBe(1);
    expect(await syncGuestsToSeatingPlan(db, guests, 'wedding-1')).toBe(0);
    expect(tables.seating_assignments).toHaveLength(2);
    expect(tables.seating_assignments[1]).toMatchObject({ seating_plan_id: 'plan-1', guest_name: 'Paul Martin', table_id: null, dietary_restrictions: 'Végétarien' });
  });

  it('creates the seating plan of the wedding when none exists yet', async () => {
    const tables: Record<string, Record<string, any>[]> = {};
    expect(await syncGuestsToSeatingPlan(createDatabase(tables), [{ name: 'Paul Martin' }], 'wedding-1')).toBe(1);
    expect(tables["seating_plans"][0]).toMatchObject({ wedding_id: 'wedding-1', user_id: 'owner' });
    expect(tables["seating_assignments"][0]["seating_plan_id"]).toBe(tables["seating_plans"][0]["id"]);
  });

  it('adds guests imported in the seating plan to the guest list of the same wedding, once', async () => {
    const tables = { wedding_guest_list: [{ wedding_id: 'wedding-1', guest_first_name: 'Élodie', guest_last_name: 'Dupont' }] };
    const db = createDatabase(tables);
    const guests = [{ name: 'Elodie Dupont' }, { name: 'Paul Martin', guestType: 'child', dietary: 'Sans gluten' }];
    expect(await syncGuestsToGuestList(db, guests, 'wedding-1', 'excel')).toBe(1);
    expect(await syncGuestsToGuestList(db, guests, 'wedding-1', 'excel')).toBe(0);
    expect(tables.wedding_guest_list[1]).toMatchObject({ wedding_id: 'wedding-1', guest_first_name: 'Paul', guest_last_name: 'Martin', guest_type: 'child', notes: 'Sans gluten', source: 'excel' });
  });
});
