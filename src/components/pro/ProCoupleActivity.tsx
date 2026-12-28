import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, ArrowRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Wedding } from '@/contexts/WeddingContext';
import { ACTIVITY_START } from '@/lib/weddingActivity';

/** Exact per-wedding counts: no 1,000-row cap, only accessible weddings and couple edits. */
export default function ProCoupleActivity({ weddings, onOpenWedding }: { weddings: Wedding[]; onOpenWedding: (id: string, path?: string) => void }) {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const english = i18n.language.startsWith('en');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    setCounts({});
    if (!user || !weddings.length) { setLoading(false); return; }
    setLoading(true); setFailed(false);
    const load = async () => {
      try {
        const { data: reads, error } = await supabase.from('wedding_activity_reads').select('wedding_id, last_seen_at').eq('user_id', user.id).in('wedding_id', weddings.map(w => w.id));
        if (error) throw error;
        const lastSeen = new Map((reads ?? []).map(r => [r.wedding_id, r.last_seen_at]));
        const pairs = await Promise.all(weddings.map(async w => {
          const { count, error: countError } = await supabase.from('wedding_activity_logs').select('id', { count: 'exact', head: true })
            .eq('wedding_id', w.id).eq('actor_role', 'couple').neq('actor_id', user.id).gt('created_at', lastSeen.get(w.id) ?? ACTIVITY_START);
          if (countError) throw countError;
          return [w.id, count ?? 0] as const;
        }));
        if (active) setCounts(Object.fromEntries(pairs));
      } catch (error) {
        console.error('Failed to load couple activity', error);
        if (active) setFailed(true);
      } finally { if (active) setLoading(false); }
    };
    void load();
    const onFocus = () => setRefresh(r => r + 1);
    window.addEventListener('focus', onFocus);
    return () => { active = false; window.removeEventListener('focus', onFocus); };
  }, [user, weddings, refresh]);
  if (!weddings.length) return null;
  const changes = weddings.filter(w => (counts[w.id] ?? 0) > 0).sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0));
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <section data-testid="couple-activity-summary" className="border border-border bg-background p-4 sm:p-5" aria-labelledby="couple-activity-title">
      <div className="flex items-center gap-2"><Bell className="h-5 w-5 text-wedding-olive shrink-0" /><h2 id="couple-activity-title" className="font-serif text-xl">{english ? 'Couple activity' : 'Activité des mariés'}</h2>{!loading && !failed && total > 0 && <span className="ml-auto bg-wedding-olive text-white px-2 py-1 text-sm">{total}</span>}</div>
      <p className="mt-2 text-sm text-muted-foreground">{english ? 'Unread changes by wedding. Open a wedding to see the details.' : 'Modifications non lues par mariage. Ouvrez un mariage pour voir le détail.'}</p>
      {loading ? <p role="status" className="mt-3 text-sm">{english ? 'Loading activity…' : 'Chargement de l’activité…'}</p> : failed ? <div role="alert" className="mt-3 text-sm">{english ? 'Activity could not be loaded.' : 'Impossible de charger l’activité.'} <button className="underline min-h-[44px]" onClick={() => setRefresh(r => r + 1)}>{english ? 'Retry' : 'Réessayer'}</button></div> : changes.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{english ? 'No unread changes by your couples.' : 'Aucune modification non lue de vos mariés.'}</p> : <ul className="mt-3 divide-y divide-border">
        {changes.map(w => <li key={w.id}><button onClick={() => onOpenWedding(w.id, '/dashboard#activity')} className="w-full min-h-[52px] py-3 grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-left items-center">
          <span className="min-w-0"><span className="block font-medium truncate">{w.title}</span><span className="block text-sm text-muted-foreground">{counts[w.id]} {english ? 'unread change(s)' : 'modification(s) non lue(s)'}</span></span><span className="inline-flex gap-1 items-center text-sm text-wedding-olive">{english ? 'View' : 'Voir'}<ArrowRight className="h-4 w-4" /></span>
        </button></li>)}
      </ul>}
    </section>
  );
}
