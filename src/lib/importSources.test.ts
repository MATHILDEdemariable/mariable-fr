import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { matchVendorStatus } from './importModules';
import { buildGuestNotes, extractDietaryFromGuestNotes } from './dietaryFamilies';
import { guestSyncKey } from './guestSeatingSync';

// Execute the actual inline handlers without refactoring production components.
function getHandler(filePath: string, handlerName: string, bindings: Record<string, unknown>) {
  const sourceText = readFileSync(new URL(filePath, import.meta.url), 'utf8');
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let handlerExpression: ts.Expression | undefined;
  const visit = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node) && node.name.getText(sourceFile) === handlerName) {
      handlerExpression = node.initializer;
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  if (!handlerExpression) throw new Error(`Handler not found: ${handlerName}`);
  const javascript = ts.transpileModule(`const handler = ${handlerExpression.getText(sourceFile)};`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
  }).outputText;
  return new Function(...Object.keys(bindings), `${javascript}\nreturn handler;`)(...Object.values(bindings));
}

function createDatabaseMock(allowedSources: Record<string, string[]>) {
  const recordsByTable: Record<string, Record<string, unknown>[]> = {};
  const supabase = {
    auth: { getUser: async () => ({ data: { user: { id: 'test-owner' } } }) },
    from: (tableName: string) => ({
      insert: async (input: Record<string, unknown> | Record<string, unknown>[]) => {
        const records = Array.isArray(input) ? input : [input];
        const invalidSource = records.some((record) => allowedSources[tableName] && !allowedSources[tableName].includes(String(record["source"])));
        if (invalidSource) return { error: new Error('CHECK constraint violated') };
        recordsByTable[tableName] = records;
        return { error: null };
      },
    }),
  };
  return { supabase, recordsByTable };
}

describe('Sources sent by guest and vendor insertion handlers', () => {
  it('imports Excel guests with the allowed excel source and preserves wedding scope', async () => {
    const { supabase, recordsByTable } = createDatabaseMock({ wedding_guest_list: ['manual', 'excel', 'txt', 'rsvp'] });
    const loadGuests = vi.fn();
    const syncGuestsToSeatingPlan = vi.fn(async (..._syncArguments: unknown[]) => 77);
    const placeGuestsAtTables = vi.fn(async (..._placementArguments: unknown[]) => ({ placed: 10, tablesCreated: 1 }));
    const assignGuestsToAccommodations = vi.fn(async (..._housingArguments: unknown[]) => ({ assigned: 4, accommodationsCreated: 1 }));
    const handler = getHandler('../components/rsvp/GuestListManager.tsx', 'handleExcelGuestImport', {
      supabase, weddingId: 'test-wedding', loadGuests, syncGuestsToSeatingPlan, extractDietaryFromGuestNotes, buildGuestNotes,
      guests: [], guestSyncKey, placeGuestsAtTables, assignGuestsToAccommodations, queryClient: { invalidateQueries: vi.fn() }, toast: vi.fn(), tr: (fr: string) => fr,
    });
    const rows = Array.from({ length: 77 }, (_, index) => ({ first_name: `Guest ${index}`, last_name: 'Example', type: 'Adulte', table: index < 10 ? 'Table 1' : '', accommodation: index < 4 ? 'Gîte du Domaine' : '' }));
    expect(await handler(rows)).toBe(77);
    // Les colonnes Table et Hébergement du fichier sont transmises au plan de table et à l'hébergement
    expect((placeGuestsAtTables.mock.calls[0]?.[1] as { tableLabel: string }[]).filter((guest) => guest.tableLabel === 'Table 1')).toHaveLength(10);
    expect((assignGuestsToAccommodations.mock.calls[0]?.[1] as { accommodationLabel: string }[]).filter((guest) => guest.accommodationLabel === 'Gîte du Domaine')).toHaveLength(4);
    expect(placeGuestsAtTables.mock.calls[0]?.[2]).toBe('test-wedding');
    expect(recordsByTable["wedding_guest_list"]).toHaveLength(77);
    expect(recordsByTable["wedding_guest_list"]?.every((row) => row["source"] === 'excel' && row["wedding_id"] === 'test-wedding')).toBe(true);
    expect(loadGuests).toHaveBeenCalledOnce();
    // Les invités importés sont transmis au plan de table du même mariage
    expect(syncGuestsToSeatingPlan.mock.calls[0]?.[1]).toHaveLength(77);
    expect(syncGuestsToSeatingPlan.mock.calls[0]?.[2]).toBe('test-wedding');
  });

  it('imports external vendors with the allowed personal source', async () => {
    const { supabase, recordsByTable } = createDatabaseMock({ vendors_tracking_preprod: ['mariable', 'personal'] });
    const fetchVendors = vi.fn();
    const handler = getHandler('../components/dashboard/VendorTracking.tsx', 'handleExcelVendorImport', {
      supabase, currentWeddingId: 'test-wedding', matchVendorStatus, fetchVendors,
    });
    expect(await handler([{ vendor_name: 'Example vendor', status: '' }])).toBe(1);
    expect(recordsByTable["vendors_tracking_preprod"]?.[0]).toMatchObject({ source: 'personal', wedding_id: 'test-wedding', status: 'à contacter' });
    expect(fetchVendors).toHaveBeenCalledOnce();
  });

  it('adds a new seating guest to the guest list with the allowed manual source', async () => {
    const { supabase, recordsByTable } = createDatabaseMock({ wedding_guest_list: ['manual', 'excel', 'txt', 'rsvp'] });
    const onAdded = vi.fn();
    const handler = getHandler('../components/seating-plan/ManualGuestDialog.tsx', 'handleAdd', {
      supabase, guestName: 'Example Guest', guestType: 'adult', isAlreadySeated: false, isInGuestList: false,
      dietaryRestrictions: '', notes: '', planId: 'test-plan', tableId: 'unassigned',
      withWedding: (record: Record<string, unknown>) => ({ ...record, wedding_id: 'test-wedding' }),
      tr: (french: string) => french, toast: vi.fn(), onAdded, onOpenChange: vi.fn(),
      setLoading: vi.fn(), setGuestName: vi.fn(), setGuestType: vi.fn(), setDietaryRestrictions: vi.fn(), setNotes: vi.fn(), setTableId: vi.fn(),
    });
    await handler();
    expect(recordsByTable["wedding_guest_list"]?.[0]).toMatchObject({ source: 'manual', wedding_id: 'test-wedding', guest_first_name: 'Example', guest_last_name: 'Guest' });
    expect(recordsByTable["seating_assignments"]?.[0]).toMatchObject({ seating_plan_id: 'test-plan', guest_name: 'Example Guest' });
    expect(onAdded).toHaveBeenCalledOnce();
  });
});