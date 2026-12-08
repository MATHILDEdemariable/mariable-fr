import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { escapeEmailHtml } from '../_shared/emailSecurity.ts';
import { buildDepositReminderRecipients } from '../_shared/depositReminderRecipients.ts';

// Rappel quotidien (9 h Paris) des acomptes arrivant à échéance le jour même : envoyé au propriétaire du mariage, à l'utilisateur
// qui suit la ligne de budget et, si l'option est cochée, aux collaborateurs invités ; Mariable est en copie cachée.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const resendKey = Deno.env.get('RESEND');
    // Cron lancé à 7 h et 8 h UTC : on n'envoie qu'à 9 h heure de Paris (été comme hiver)
    const parisHour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hour12: false }).format(new Date()));
    if (parisHour !== 9) return new Response(JSON.stringify({ skipped: true, parisHour }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    const todayParis = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
    // Une seule exécution par jour, quel que soit le nombre d'appels
    const { error: claimError } = await supabase.from('system_settings').insert({
      setting_key: `budget_deposit_reminders_sent_${todayParis}`, setting_value: true, description: 'Rappels acomptes envoyés',
    });
    if (claimError) return new Response(JSON.stringify({ skipped: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const { data: rows, error } = await supabase
      .from('budgets_detail')
      .select('id, user_id, wedding_id, item_name, category_name, estimated, actual, payment_schedule')
      .not('payment_schedule', 'eq', '{}');
    if (error) throw error;

    const byRecipientGroup = new Map<string, { emails: Set<string>; userIds: Set<string>; lines: string[]; notifyCouple: boolean }>();
    const updates: { id: string; schedule: any }[] = [];

    for (const row of rows || []) {
      const schedule = row.payment_schedule || {};
      const installments: any[] = Array.isArray(schedule.installments) ? schedule.installments : [];
      let changed = false;
      const total = Math.max(Number(row.estimated) || 0, Number(row.actual) || 0);
      const paid = installments.filter((i) => i.paid).reduce((s, i) => s + (Number(i.amount) || 0), 0);
      installments.forEach((inst, index) => {
        if (!inst.reminder || inst.paid || inst.reminder_sent || !inst.due_date) return;
        if (inst.due_date > todayParis) return;
        const key = row.wedding_id || row.user_id;
        if (!byRecipientGroup.has(key)) byRecipientGroup.set(key, { emails: new Set(), userIds: new Set(), lines: [], notifyCouple: false });
        if (row.user_id) byRecipientGroup.get(key)!.userIds.add(row.user_id);
        if (inst.notify_couple !== false) byRecipientGroup.get(key)!.notifyCouple = true;
        byRecipientGroup.get(key)!.lines.push(
          `<li><strong>${escapeEmailHtml(row.item_name || row.category_name)}</strong> — acompte n°${index + 1} : ${Number(inst.amount || 0).toFixed(2)} € à régler le ${escapeEmailHtml(inst.due_date)} (reste à payer : ${(total - paid).toFixed(2)} €)</li>`,
        );
        inst.reminder_sent = true;
        changed = true;
      });
      if (changed) updates.push({ id: row.id, schedule: { ...schedule, installments } });
    }

    let sent = 0;
    for (const [key, group] of byRecipientGroup) {
      const { data: wedding } = await supabase.from('weddings').select('owner_id, title').eq('id', key).maybeSingle();
      const ownerId = wedding?.owner_id || key;
      group.userIds.add(ownerId);
      for (const userId of group.userIds) {
        const { data: account } = await supabase.auth.admin.getUserById(userId);
        if (account?.user?.email) group.emails.add(account.user.email);
      }
      const { data: collaborators } = !group.notifyCouple ? { data: [] } : await supabase.from('wedding_collaborators').select('invited_email').eq('wedding_id', key).eq('status', 'accepted');
      (collaborators || []).forEach((c: any) => c.invited_email && group.emails.add(c.invited_email));
      const { to, bcc } = buildDepositReminderRecipients([...group.emails]);
      if (!resendKey || to.length === 0) continue;
      const html = `<div style="font-family:Georgia,serif;background:#F8F5EF;padding:24px;color:#1a1a1a">
        <h2 style="color:#63745A">Acompte à régler · Payment due</h2>
        <p>${escapeEmailHtml(wedding?.title || 'Votre mariage')} — rappel des échéances à venir :</p><ul>${group.lines.join('')}</ul>
        <p style="color:#666;font-size:13px">Upcoming wedding payments are listed above. — Mariable</p></div>`;
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: 'Mariable <noreply@mariable.fr>', to, bcc, subject: 'Rappel acompte · Payment reminder', html }),
      });
      if (response.ok) sent++;
      else console.error('❌ resend failed', await response.text());
    }

    for (const update of updates) {
      await supabase.from('budgets_detail').update({ payment_schedule: update.schedule }).eq('id', update.id);
    }
    return new Response(JSON.stringify({ sent, updated: updates.length }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('❌ budget-deposit-reminders failed:', error);
    return new Response(JSON.stringify({ error: String(error) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
