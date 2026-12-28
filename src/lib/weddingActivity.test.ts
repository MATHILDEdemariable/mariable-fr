import { describe, it, expect } from 'vitest';
import { ACTIVITY_START, isUnreadWeddingActivity } from './weddingActivity';
const log = { actor_id: 'couple', actor_role: 'couple', created_at: '2026-12-27T10:00:00.000Z' };
describe('Activité des mariés', () => {
  it('counts couple changes after the last read in every module', () => {
    expect(isUnreadWeddingActivity(log, 'planner', '2026-12-26T10:00:00.000Z', true)).toBe(true);
  });
  it('does not count the planner or other professionals in the consolidated couple count', () => {
    expect(isUnreadWeddingActivity({ ...log, actor_id: 'planner', actor_role: 'pro' }, 'planner', ACTIVITY_START, true)).toBe(false);
    expect(isUnreadWeddingActivity({ ...log, actor_role: 'pro' }, 'planner', ACTIVITY_START, true)).toBe(false);
  });
  it('does not count changes that were already read', () => {
    expect(isUnreadWeddingActivity(log, 'planner', log.created_at, true)).toBe(false);
  });
  it('counts the full history when the planner has never opened activity', () => {
    expect(isUnreadWeddingActivity({ ...log, created_at: '2026-01-01T10:00:00.000Z' }, 'planner', ACTIVITY_START, true)).toBe(true);
  });
});
