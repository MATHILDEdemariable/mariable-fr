import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
const RESEND_API_KEY = Deno.env.get("RESEND");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const escape = (s: string) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!RESEND_API_KEY) throw new Error("RESEND key missing");

    const body = await req.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim().slice(0, 255) : "";
    const categorie = typeof body.categorie === "string" ? body.categorie.trim().slice(0, 100) : "";
    const commentaire = typeof body.commentaire === "string" ? body.commentaire.trim().slice(0, 2000) : "";
    const filePath = typeof body.filePath === "string" ? body.filePath.slice(0, 500) : "";

    if (!email || !email.includes("@") || !categorie) {
      return new Response(JSON.stringify({ error: "email et catégorie requis" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Le fichier doit correspondre à un dépôt enregistré il y a moins de 30 minutes avec le même email
    if (!/^[0-9a-f-]{36}\.(pdf|jpg|jpeg|png)$/i.test(filePath)) {
      return new Response(JSON.stringify({ error: "fichier invalide" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const since = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    // Le tout premier dépôt enregistré pour ce fichier fait foi : un fichier plus ancien ne peut pas être ré-attribué à une nouvelle demande
    const { data: submission } = await admin.from("devis_analyses")
      .select("id, email, created_at").eq("file_path", filePath).order("created_at", { ascending: true }).limit(1).maybeSingle();
    if (!submission || submission.email !== email || submission.created_at < since) {
      return new Response(JSON.stringify({ error: "dépôt introuvable" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    // Une seule notification par dépôt
    const { error: claimError } = await admin.from("system_settings").insert({
      setting_key: `devis_analyse_notified_${submission.id}`, setting_value: true, description: "Analyse de devis notifiée",
    });
    if (claimError) {
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Lien signé (7 jours) vers le devis déposé
    let signedUrl = "";
    if (filePath && SUPABASE_URL && SERVICE_ROLE_KEY) {
      const res = await fetch(
        `${SUPABASE_URL}/storage/v1/object/sign/devis-analyses/${filePath}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ expiresIn: 60 * 60 * 24 * 7 }),
        },
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.signedURL) signedUrl = `${SUPABASE_URL}/storage/v1${data.signedURL}`;
      } else {
        console.error("Signed URL error:", res.status, await res.text());
      }
    }

    // Téléchargement du fichier pour l'envoyer en pièce jointe (limite Resend ~10 Mo)
    let attachment: { filename: string; content: string } | null = null;
    if (filePath && SUPABASE_URL && SERVICE_ROLE_KEY) {
      try {
        const fileRes = await fetch(
          `${SUPABASE_URL}/storage/v1/object/devis-analyses/${filePath}`,
          { headers: { Authorization: `Bearer ${SERVICE_ROLE_KEY}` } },
        );
        if (fileRes.ok) {
          const buffer = new Uint8Array(await fileRes.arrayBuffer());
          if (buffer.byteLength <= 9 * 1024 * 1024) {
            let binary = "";
            const chunkSize = 8192;
            for (let i = 0; i < buffer.length; i += chunkSize) {
              binary += String.fromCharCode(...buffer.subarray(i, i + chunkSize));
            }
            attachment = {
              filename: filePath.split("/").pop() || "devis.pdf",
              content: btoa(binary),
            };
          } else {
            console.warn("Fichier trop lourd pour la pièce jointe, lien signé uniquement");
          }
        } else {
          console.error("Download error:", fileRes.status, await fileRes.text());
        }
      } catch (downloadError) {
        console.error("Attachment build failed:", downloadError);
      }
    }

    const html = `
      <div style="font-family: Inter, Arial, sans-serif; max-width:600px; margin:0 auto; background:#fff; padding:32px; color:#1a1a1a;">
        <h2 style="font-family:'Playfair Display', Georgia, serif; color:#63745A; margin:0 0 16px;">Nouvelle demande d'analyse de devis</h2>
        <p style="margin:0 0 8px;"><strong>Email :</strong> <a href="mailto:${escape(email)}">${escape(email)}</a></p>
        <p style="margin:0 0 8px;"><strong>Catégorie :</strong> ${escape(categorie)}</p>
        ${commentaire ? `<p style="margin:16px 0 8px;"><strong>Commentaire :</strong></p><p style="white-space:pre-wrap; line-height:1.6;">${escape(commentaire)}</p>` : ""}
        ${signedUrl ? `<p style="margin:16px 0;"><a href="${signedUrl}" style="background:#63745A;color:#fff;padding:12px 20px;text-decoration:none;display:inline-block;">Télécharger le devis</a></p>` : "<p style=\"margin:16px 0;\">Aucun fichier joint.</p>"}
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Mariable <mathilde@mariable.fr>",
        to: ["mathilde@mariable.fr"],
        reply_to: email,
        subject: `Analyse de devis — ${categorie}`,
        html,
        ...(attachment ? { attachments: [attachment] } : {}),
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("Resend error:", data);
      return new Response(JSON.stringify({ error: data }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("notify-devis-analyse failed:", error);
    return new Response(JSON.stringify({ error: "Erreur serveur" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
