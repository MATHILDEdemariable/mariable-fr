import { requireUser } from '../_shared/requireUser.ts';
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { escapeEmailHtml } from '../_shared/emailSecurity.ts';

const resendApiKey = Deno.env.get("RESEND")!;
const resend = new Resend(resendApiKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WelcomeEmailRequest {
  email: string;
  firstName: string;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("🚀 send-welcome-couple-email started:", new Date().toISOString());

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const auth = await requireUser(req);
    if ('response' in auth) return auth.response;
    const { firstName }: WelcomeEmailRequest = await req.json();
    const email = auth.user.email ?? '';
    
    if (!email) {
      throw new Error("Email is required");
    }


    console.log("📧 Envoi email de bienvenue");

    const safeName = escapeEmailHtml(firstName || "");
    const btn = (label: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0;"><tr><td bgcolor="#63745A"><a href="https://mariable.fr/dashboard" style="display:inline-block;background:#63745A;color:#ffffff !important;padding:14px 28px;text-decoration:none;font-family:'Playfair Display',Georgia,serif;font-size:15px;"><span style="color:#ffffff;">${label}</span></a></td></tr></table>`;
    const emailContent = `<div style="background:#F8F5EF;padding:32px 12px;font-family:'Playfair Display',Georgia,serif;color:#1a1a1a;">
<div style="max-width:580px;margin:0 auto;background:#ffffff;border:1px solid #e8e2d5;padding:36px 28px;line-height:1.7;font-size:15px;">
<div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#63745A;margin-bottom:8px;">Mariable · L'organisation sans le stress</div>
<div style="font-size:12px;color:#888;font-style:italic;margin-bottom:20px;">🇬🇧 English version below</div>
<h1 style="font-size:22px;font-weight:normal;margin:0 0 16px;">Félicitations ! Votre espace Mariable est prêt</h1>
<p>Bonjour${safeName ? " " + safeName : ""},</p>
<p>Toutes mes félicitations pour cette merveilleuse nouvelle ! Préparer son mariage est une aventure unique, mais cela peut vite ressembler à un second travail.</p>
<p>C'est pour cela que nous avons conçu Mariable : vous donner <strong>les mêmes méthodes que les wedding planners professionnels</strong>, dans une interface épurée et sans publicité : rétroplanning, budget, invités &amp; RSVP, plan de table et déroulé du jour J partageable avec vos proches.</p>
<div style="background:#F8F5EF;border-left:3px solid #63745A;padding:14px 16px;margin:20px 0;font-size:14px;">💡 <strong>Le conseil de Mathilde :</strong> connectez-vous plutôt sur ordinateur pour poser les bases (budget et rétroplanning). Votre téléphone sera ensuite idéal pour cocher vos tâches au quotidien et pour le jour J.</div>
${btn("Découvrir mon tableau de bord")}
<p>Avec toute ma bienveillance pour vos préparatifs,<br/><strong>Mathilde de Mariable</strong></p>
<hr style="border:none;border-top:1px solid #d8d2c4;margin:32px 0;"/>
<div style="color:#444;font-size:14px;"><h2 style="font-size:18px;font-weight:normal;margin:0 0 12px;">Congratulations! Your Mariable space is ready</h2>
<p>Hello${safeName ? " " + safeName : ""},</p>
<p>Congratulations on this wonderful news! Planning a wedding is a unique adventure, but it can quickly feel like a second job.</p>
<p>That's why we built Mariable: to give you <strong>the same methods as professional wedding planners</strong>, in a clean, ad-free interface: timeline, budget, guests &amp; RSVP, seating plan and a wedding day schedule you can share with your loved ones.</p>
<div style="background:#F8F5EF;border-left:3px solid #63745A;padding:14px 16px;margin:20px 0;font-size:14px;">💡 <strong>Mathilde's tip:</strong> use a computer to set up the basics (budget and timeline). Your phone is then perfect for ticking off tasks day to day and on the wedding day.</div>
${btn("Open my dashboard")}
<p>Warmly,<br/><strong>Mathilde from Mariable</strong></p></div>
</div></div>`;

    const emailResponse = await resend.emails.send({
      from: "Mathilde de Mariable <noreply@mariable.fr>",
      reply_to: "mathilde@mariable.fr",
      to: [email],
      bcc: ["mathilde@mariable.fr"],
      subject: "💍 Félicitations ! Votre espace Mariable est prêt · Your Mariable space is ready",
      html: emailContent,
    });

    if (emailResponse.error) {
      console.error("❌ Email sending error:", emailResponse.error);
      throw new Error(`Erreur envoi email: ${emailResponse.error.message}`);
    }

    console.log("✅ Welcome email sent successfully:", {
      emailId: emailResponse.data?.id
    });

    return new Response(JSON.stringify({
      success: true,
      email: email,
      emailSent: true,
      emailId: emailResponse.data?.id
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });

  } catch (error: any) {
    console.error("❌ Error in send-welcome-couple-email:", error);
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      status: 500,
      headers: {
        "Content-Type": "application/json", 
        ...corsHeaders
      },
    });
  }
};

serve(handler);
