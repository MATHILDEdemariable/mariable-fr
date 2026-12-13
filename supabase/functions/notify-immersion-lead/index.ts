import { Resend } from "npm:resend@2.0.0";
import { createClient } from "npm:@supabase/supabase-js@2";
import { IMMERSION_VENDOR_EMAILS } from "./vendorEmails.ts";

const resend = new Resend(Deno.env.get("RESEND"));
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const ADMIN_EMAIL = "mathilde@mariable.fr";

const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 255;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const body = await req.json();
    const requestedEmail = String(body.email ?? "").trim();
    const requestedSlug = String(body.vendorSlug ?? "").slice(0, 100);
    if (!requestedSlug || !isValidEmail(requestedEmail)) {
      return new Response(JSON.stringify({ error: "Invalid input" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    // La demande est relue en base (enregistrée à l'instant par le formulaire) : le contenu envoyé par l'appelant est ignoré
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data: storedLead } = await admin.from("immersion_leads")
      .select("id, vendor_slug, vendor_name, first_name, last_name, email, phone, wedding_date, wedding_location, message, wants_quote")
      .eq("vendor_slug", requestedSlug).eq("email", requestedEmail).gte("created_at", since)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    const success = () => new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (!storedLead) return success();
    // Un seul envoi par demande : un appel répété ne renvoie pas d'email
    const { error: claimError } = await admin.from("system_settings").insert({
      setting_key: `immersion_lead_notified_${storedLead.id}`, setting_value: true, description: "Demande Immersion transmise",
    });
    if (claimError) return success();
    const lead = {
      vendorName: String(storedLead.vendor_name ?? ""),
      vendorEmail: IMMERSION_VENDOR_EMAILS[String(storedLead.vendor_slug ?? "")] ?? "",
      firstName: String(storedLead.first_name ?? ""),
      lastName: String(storedLead.last_name ?? ""),
      email: String(storedLead.email ?? ""),
      phone: String(storedLead.phone ?? ""),
      weddingDate: String(storedLead.wedding_date ?? ""),
      weddingLocation: String(storedLead.wedding_location ?? ""),
      message: String(storedLead.message ?? ""),
      wantsQuote: storedLead.wants_quote === true,
    };
    console.log("🚀 notify-immersion-lead started:", { vendor: lead.vendorName });

    const details = `
      <p><strong>Prestataire :</strong> ${escapeHtml(lead.vendorName)}</p>
      <p><strong>Couple :</strong> ${escapeHtml(lead.firstName)} ${escapeHtml(lead.lastName)}</p>
      <p><strong>Email :</strong> ${escapeHtml(lead.email)}</p>
      <p><strong>Téléphone :</strong> ${escapeHtml(lead.phone || "—")}</p>
      <p><strong>Date du mariage :</strong> ${escapeHtml(lead.weddingDate || "—")}</p>
      <p><strong>Lieu :</strong> ${escapeHtml(lead.weddingLocation || "—")}</p>
      <p><strong>Devis personnalisé :</strong> ${lead.wantsQuote ? "Oui" : "Non"}</p>
      <p style="white-space:pre-wrap"><strong>Message :</strong><br/>${escapeHtml(lead.message || "—")}</p>`;
    const wrap = (inner: string) => `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333">${inner}<p style="color:#888;font-size:12px;margin-top:24px;border-top:1px solid #eee;padding-top:12px"><strong>Mariable</strong> : l'appli de wedding planning boostée à l'IA, partenaire d'Immersion Mariage<br/>Plus d'informations sur <a href="https://mariable.fr" style="color:#63745A">mariable.fr</a> et <a href="https://immersion-mariage.fr" style="color:#63745A">immersion-mariage.fr</a></p></div>`;

    // Mail prestataire (si email connu) avec Mathilde en copie, sinon Mathilde seule
    const hasVendorEmail = isValidEmail(lead.vendorEmail);
    await resend.emails.send({
      from: "Mariable <noreply@mariable.fr>",
      to: hasVendorEmail ? [lead.vendorEmail] : [ADMIN_EMAIL, "contact@immersion-mariage.fr"],
      cc: hasVendorEmail ? [ADMIN_EMAIL, "contact@immersion-mariage.fr"] : undefined,
      reply_to: lead.email,
      subject: `[Immersion Mariage] Nouvelle demande pour ${lead.vendorName.replace(/[\r\n]+/g, " ")}`,
      html: wrap(`<h2 style="color:#63745A">Nouvelle demande de contact</h2>${hasVendorEmail ? "" : `<p style="color:#a33"><em>Email du prestataire non renseigné : à transférer manuellement.</em></p>`}${details}<p style="margin-top:20px;padding:12px;background:#f4f6f2">Pour répondre à cette demande, contactez directement le couple avec les coordonnées ci-dessus, ou répondez simplement à cet email (« Répondre à tous »).</p>`),
    });

    // Accusé de réception au couple
    await resend.emails.send({
      from: "Mariable <noreply@mariable.fr>",
      to: [lead.email],
      reply_to: ADMIN_EMAIL,
      subject: `Votre demande à ${lead.vendorName.replace(/[\r\n]+/g, " ")} est bien transmise`,
      html: wrap(`<h2 style="color:#63745A">Merci ${escapeHtml(lead.firstName)} !</h2>
        <p>Votre demande de contact auprès de <strong>${escapeHtml(lead.vendorName)}</strong>, rencontré(e) à Immersion Mariage, a bien été transmise.</p>
        <p>Récapitulatif :</p>${details}
        <p style="margin-top:24px">Et pour préparer votre mariage sereinement : <a href="https://mariable.fr" style="color:#63745A">découvrez Mariable</a>.</p>`),
    });

    console.log("✅ notify-immersion-lead completed");
    return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("❌ notify-immersion-lead failed:", error);
    return new Response(JSON.stringify({ error: "Erreur serveur" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
