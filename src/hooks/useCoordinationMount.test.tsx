import { StrictMode, type ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ getUser: vi.fn(), from: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getUser: mocks.getUser }, from: mocks.from } }));
vi.mock('@/lib/router-compat', () => ({ useNavigate: () => vi.fn(), useLocation: () => ({ pathname: '/mon-jour-m/equipe' }) }));
vi.mock('@/components/ui/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@/hooks/useWeddingScope', () => ({ useWeddingScope: () => ({ weddingId: 'wedding-mount-test' }) }));
import { useMonJourMCoordination } from './useMonJourMCoordination';
import { useProjectCoordination } from './useProjectCoordination';
const wrapper = ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>;
beforeEach(() => {
  mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-mount-test' } } });
  mocks.from.mockImplementation(() => {
    const query: any = {};
    for (const method of ['select', 'order', 'limit', 'eq', 'like']) query[method] = () => query;
    query.then = (resolve: (value: unknown) => unknown) => Promise.resolve({ data: [{ id: 'coord-mount-test', title: 'Wedding', user_id: 'user-mount-test' }], error: null }).then(resolve);
    return query;
  });
});
describe('Coordination loading after React remounts effects', () => {
  it('finishes Jour J and photo-list initialization in StrictMode', async () => {
    const { result } = renderHook(useMonJourMCoordination, { wrapper });
    await waitFor(() => expect(result.current.coordination?.id).toBe('coord-mount-test'));
    expect(result.current.isLoading).toBe(false);
  });
  it('finishes project coordination initialization in StrictMode', async () => {
    const { result } = renderHook(useProjectCoordination, { wrapper });
    await act(async () => { await result.current.initializeCoordination(); });
    await waitFor(() => expect(result.current.coordination?.id).toBe('coord-mount-test'));
    expect(result.current.isLoading).toBe(false);
  });
});
