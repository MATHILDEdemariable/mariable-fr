import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useUserProfile } from '@/hooks/useUserProfile';
import { completedOnboardingSteps, type ProOnboardingStep } from '@/lib/proOnboarding';

export function useProOnboarding() {
  const { user } = useAuth();
  const { isProAccount } = useUserProfile();
  const queryClient = useQueryClient();
  const queryKey = ['pro-onboarding', user?.id];
  const query = useQuery({
    queryKey, enabled: !!user && isProAccount, staleTime: 30_000,
    queryFn: async () => {
      if (!user) throw new Error('Authentication required');
      const [progress, agency, vendors] = await Promise.all([
        supabase.from('pro_onboarding_progress').select('completed_steps,welcome_seen,banner_dismissed').eq('user_id', user.id).maybeSingle(),
        supabase.from('profiles').select('company_name,company_logo_url').eq('id', user.id).maybeSingle(),
        supabase.from('pro_address_book').select('id').eq('owner_id', user.id).limit(1),
      ]);
      if (progress.error) throw progress.error;
      if (agency.error || vendors.error) console.error('Pro onboarding detection unavailable', agency.error?.code, vendors.error?.code);
      return {
        completed_steps: progress.data?.completed_steps ?? [],
        welcome_seen: progress.data?.welcome_seen ?? false,
        banner_dismissed: progress.data?.banner_dismissed ?? false,
        agencyReady: !!agency.data?.company_name?.trim() && !!agency.data?.company_logo_url,
        hasVendors: !!vendors.data?.length,
      };
    },
  });
  const mutation = useMutation({
    mutationFn: async (change: { step?: ProOnboardingStep; checked?: boolean; welcome_seen?: boolean; banner_dismissed?: boolean }) => {
      if (!user || !isProAccount) throw new Error('Authentication required');
      const { data, error } = await supabase.from('pro_onboarding_progress').select('completed_steps,welcome_seen,banner_dismissed').eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      let steps = data?.completed_steps ?? [];
      if (change.step) steps = change.checked ? [...new Set([...steps, change.step])] : steps.filter(step => step !== change.step);
      const { error: saveError } = await supabase.from('pro_onboarding_progress').upsert({
        user_id: user.id, completed_steps: steps,
        welcome_seen: change.welcome_seen ?? data?.welcome_seen ?? false,
        banner_dismissed: change.banner_dismissed ?? data?.banner_dismissed ?? false,
      });
      if (saveError) throw saveError;
    },
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey }); },
    onError: (error) => console.error('Pro onboarding save failed', error),
  });
  const completed = completedOnboardingSteps(query.data?.completed_steps ?? [], query.data?.agencyReady ?? false, query.data?.hasVendors ?? false);
  return { ...query, completed, isProAccount, save: mutation.mutateAsync, saving: mutation.isPending, saveError: mutation.isError };
}
