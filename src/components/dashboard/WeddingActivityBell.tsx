import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell } from 'lucide-react';
import { useLocation } from '@/lib/router-compat';
import { supabase } from '@/integrations/supabase/client';
import { useWedding } from '@/contexts/WeddingContext';
import { useAuth } from '@/contexts/AuthContext';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ACTIVITY_START, isUnreadWeddingActivity, weddingActivityDayGroup, weddingActivityModuleLabel, type WeddingActivityLog } from '@/lib/weddingActivity';

/** Per-wedding activity; /pro's consolidated list opens this same detail. */
const WeddingActivityBell = () => {
  const { currentWeddingId, accountType } = useWedding();
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const english = i18n.language.startsWith('en');
  const location = useLocation();
  const userId = user?.id;
  const couplesOnly = accountType === 'b2b';
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [logs, setLogs] = useState<WeddingActivityLog[]>([]);
  const [lastSeenAt, setLastSeenAt] = useState(ACTIVITY_START);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [readUntil, setReadUntil] = useState('');
  const automaticOpen = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    setUnreadCount(0);
    if (!userId || !currentWeddingId) return;
    const loadCount = async () => {
      try {
        const { data: readRow, error: readError } = await supabase.from('wedding_activity_reads').select('last_seen_at').eq('user_id', userId).eq('wedding_id', currentWeddingId).maybeSingle();
        if (readError) throw readError;
        const since = readRow?.last_seen_at ?? ACTIVITY_START;
        let query = supabase.from('wedding_activity_logs').select('id', { count: 'exact', head: true }).eq('wedding_id', currentWeddingId).neq('actor_id', userId).gt('created_at', since);
        if (couplesOnly) query = query.eq('actor_role', 'couple');
        const { count, error } = await query;
        if (error) throw error;
        if (active) { setLastSeenAt(since); setUnreadCount(count ?? 0); }
      } catch (error) { console.error('Failed to load unread activity count', error); }
    };
    void loadCount();
    return () => { active = false; };
  }, [userId, currentWeddingId, couplesOnly, location.pathname]);

  const handleOpen = useCallback(async () => {
    setIsOpen(true); setLoading(true); setFailed(false); setLogs([]);
    if (!userId || !currentWeddingId) { setLoading(false); return; }
    try {
      const readAt = new Date().toISOString();
      setReadUntil(readAt);
      const { data: readRow, error: readError } = await supabase.from('wedding_activity_reads').select('last_seen_at').eq('user_id', userId).eq('wedding_id', currentWeddingId).maybeSingle();
      if (readError) throw readError;
      setLastSeenAt(readRow?.last_seen_at ?? ACTIVITY_START);
      const { data, error } = await supabase.from('wedding_activity_logs').select('id, actor_id, actor_name, actor_role, module, summary, created_at')
        .eq('wedding_id', currentWeddingId).lte('created_at', readAt).order('created_at', { ascending: false }).order('id', { ascending: false }).range(0, 49);
      if (error) throw error;
      setLogs(data ?? []); setHasMore(data?.length === 50);
      // Mark only once loading succeeded; later changes remain unread.
      const { error: markError } = await supabase.from('wedding_activity_reads').upsert({ user_id: userId, wedding_id: currentWeddingId, last_seen_at: readAt });
      if (markError) throw markError;
      setUnreadCount(0);
    } catch (error) { console.error('Failed to load wedding activity', error); setFailed(true); }
    finally { setLoading(false); }
  }, [userId, currentWeddingId]);

  useEffect(() => {
    if (location.hash !== '#activity') { automaticOpen.current = null; return; }
    if (!currentWeddingId || !userId || automaticOpen.current === currentWeddingId) return;
    automaticOpen.current = currentWeddingId;
    void handleOpen();
  }, [location.hash, currentWeddingId, userId, handleOpen]);

  const loadMore = async () => {
    if (!currentWeddingId) return;
    setLoading(true); setFailed(false);
    try {
      const { data, error } = await supabase.from('wedding_activity_logs').select('id, actor_id, actor_name, actor_role, module, summary, created_at')
        .eq('wedding_id', currentWeddingId).lte('created_at', readUntil).order('created_at', { ascending: false }).order('id', { ascending: false }).range(logs.length, logs.length + 49);
      if (error) throw error;
      setLogs(previous => [...previous, ...(data ?? [])]); setHasMore(data?.length === 50);
    } catch (error) { console.error('Failed to load more activity', error); setFailed(true); }
    finally { setLoading(false); }
  };

  if (!currentWeddingId || !userId) return null;
  return <>
    <button type="button" onClick={handleOpen} aria-label={`${english ? 'Recent activity' : 'Activité récente'}${unreadCount ? ` (${unreadCount})` : ''}`} className="relative inline-flex items-center gap-1.5 border border-border bg-background px-3 min-h-[44px] text-sm hover:border-wedding-olive">
      <Bell className="h-4 w-4 text-wedding-olive" /><span>{english ? 'Activity' : 'Activité'}</span>
      {unreadCount > 0 && <span className="ml-1 bg-wedding-olive text-white text-[11px] px-1.5 min-w-[20px] text-center">{unreadCount}</span>}
    </button>
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader><SheetTitle className="font-serif">{english ? 'Recent activity' : 'Activité récente'}</SheetTitle></SheetHeader>
        {loading && <p role="status" className="mt-6 text-sm">{english ? 'Loading activity…' : 'Chargement de l’activité…'}</p>}
        {failed && <p role="alert" className="mt-6 text-sm">{english ? 'Activity could not be loaded.' : 'Impossible de charger l’activité.'} <button className="underline min-h-[44px]" onClick={handleOpen}>{english ? 'Retry' : 'Réessayer'}</button></p>}
        {!loading && !failed && logs.length === 0 && <p className="text-sm text-muted-foreground mt-6">{english ? 'No changes yet.' : 'Aucune modification pour le moment.'}</p>}
        <ul className="mt-4 space-y-3">{logs.map((log, index) => {
          const group = weddingActivityDayGroup(log.created_at, english);
          const prior = logs[index - 1];
          const showGroup = !prior || weddingActivityDayGroup(prior.created_at, english) !== group;
          const isNew = isUnreadWeddingActivity(log, userId, lastSeenAt);
          const who = log.actor_id === userId ? (english ? 'You' : 'Vous') : (log.actor_name || (log.actor_role === 'pro' ? (english ? 'Your wedding planner' : 'Votre wedding planner') : (english ? 'The couple' : 'Les mariés')));
          const roleLabel = log.actor_id === userId ? '' : log.actor_role === 'pro' ? ' (Wedding planner)' : (english ? ' (Couple)' : ' (Mariés)');
          return <li key={log.id}>{showGroup && <p className="text-[11px] uppercase tracking-wider text-muted-foreground mt-4 mb-2">{group}</p>}<div className={`border-l-2 pl-3 py-1 ${isNew ? 'border-wedding-olive' : 'border-border'}`}>
            <p className="text-sm"><strong>{who}</strong>{roleLabel} {log.summary}</p>
            <p className="text-xs text-muted-foreground">{weddingActivityModuleLabel(log.module, english)} • {new Date(log.created_at).toLocaleString(english ? 'en-GB' : 'fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
          </div></li>;
        })}</ul>
        {hasMore && <button className="mt-4 min-h-[44px] underline text-sm" disabled={loading} onClick={loadMore}>{english ? 'Show older changes' : 'Afficher les modifications plus anciennes'}</button>}
      </SheetContent>
    </Sheet>
  </>;
};
export default WeddingActivityBell;
