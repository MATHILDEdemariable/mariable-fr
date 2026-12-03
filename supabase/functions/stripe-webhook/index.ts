import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

// Helper pour les logs détaillés
const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    logStep("ERROR: Method not allowed", { method: req.method });
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    logStep("Webhook received");

    // Récupérer la signature Stripe
    const signature = req.headers.get("stripe-signature");
    if (!signature) {
      logStep("ERROR: No Stripe signature found");
      return new Response("No signature", { status: 400 });
    }

    // Récupérer le body brut
    const body = await req.text();
    logStep("Body received", { length: body.length });

    // Initialiser Stripe
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    
    if (!stripeKey || !webhookSecret) {
      logStep("ERROR: Missing Stripe keys", { 
        hasStripeKey: !!stripeKey, 
        hasWebhookSecret: !!webhookSecret 
      });
      return new Response("Configuration error", { status: 500 });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    // Vérifier la signature du webhook
    let event: Stripe.Event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
      logStep("Webhook signature verified", { type: event.type, id: event.id });
    } catch (err) {
      logStep("ERROR: Webhook signature verification failed", { error: err.message });
      return new Response("Webhook signature verification failed", { status: 400 });
    }

    // Initialiser le client Supabase avec service role
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Fonction pour logger les audits avec informations de réduction
    const logAudit = async (status: string, errorMessage?: string, discountInfo?: any) => {
      const auditData: any = {
        stripe_event_id: event.id,
        stripe_event_type: event.type,
        status,
        error_message: errorMessage || null,
      };

      // Ajouter des données spécifiques selon le type d'événement
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        auditData.customer_email = session.customer_details?.email;
        auditData.session_id = session.id;
        auditData.payment_intent_id = session.payment_intent;
        auditData.amount = session.amount_total;
        auditData.currency = session.currency;
        
        // ✨ NOUVELLE FONCTIONNALITÉ : Tracer les informations de réduction
        if (session.total_details?.amount_discount && session.total_details.amount_discount > 0) {
          auditData.discount_amount = session.total_details.amount_discount;
          auditData.amount_subtotal = session.amount_subtotal;
          
          // Log des détails de réduction
          logStep("Discount applied", {
            original_amount: session.amount_subtotal,
            discount_amount: session.total_details.amount_discount,
            final_amount: session.amount_total,
            session_id: session.id
          });
        }
      } else if (event.type.startsWith('payment_intent.')) {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        auditData.payment_intent_id = paymentIntent.id;
        auditData.amount = paymentIntent.amount;
        auditData.currency = paymentIntent.currency;
      }

      const { error: auditError } = await supabaseClient
        .from('payment_audit')
        .insert(auditData);

      if (auditError) {
        logStep("ERROR: Failed to log audit", { error: auditError });
      } else {
        logStep("Audit logged", { type: auditData.stripe_event_type, status });
      }
    };

  // Traiter les différents types d'événements
  try {
    logStep("Event received", { type: event.type, id: event.id });

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      // Router selon le type de checkout (ebook vs premium)
      if (session.metadata?.type === "ebook") {
        await handleEbookPurchase(session, supabaseClient);
      } else if (session.metadata?.type === "pro_subscription") {
        await handleProCheckoutCompleted(session, supabaseClient);
      } else {
        await handleCheckoutCompleted(event, supabaseClient);
      }
      await logAudit('success');
    } else if (event.type === "customer.subscription.created") {
      await handleSubscriptionCreated(event, supabaseClient);
      await logAudit('success');
    } else if (event.type === "customer.subscription.updated") {
      await handleSubscriptionUpdated(event, supabaseClient);
      await logAudit('success');
    } else if (event.type === "customer.subscription.deleted") {
      await handleSubscriptionDeleted(event, supabaseClient);
      await logAudit('success');
    } else if (event.type === "invoice.payment_succeeded") {
      await handleInvoicePaymentSucceeded(event, supabaseClient);
      await logAudit('success');
    } else if (event.type === "invoice.payment_failed") {
      await handleInvoicePaymentFailed(event, supabaseClient);
      await logAudit('payment_failed');
    } else if (event.type === "payment_intent.succeeded") {
      await handlePaymentSucceeded(event, supabaseClient);
      await logAudit('success');
    } else if (event.type === "payment_intent.payment_failed") {
      await handlePaymentFailed(event, supabaseClient);
      await logAudit('payment_failed');
    } else {
      logStep("Unhandled event type", { type: event.type });
      await logAudit('unhandled');
    }

      return new Response(
        JSON.stringify({ received: true, processed: true }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );

    } catch (error) {
      logStep("ERROR: Processing webhook event", { error: error.message });
      await logAudit('error', error.message);
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: "Failed to process webhook event" 
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 500,
        }
      );
    }

  } catch (error) {
    logStep("ERROR: Webhook processing failed", { error: error.message });
    return new Response(
      JSON.stringify({ 
        success: false,
        error: "Webhook processing failed" 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});

// Gestionnaire pour checkout.session.completed avec support des réductions
async function handleCheckoutCompleted(event: Stripe.Event, supabaseClient: any) {
  const session = event.data.object as Stripe.Checkout.Session;
  
  // Log des informations de réduction si présentes
  const discountInfo = session.total_details?.amount_discount > 0 ? {
    discount_amount: session.total_details.amount_discount,
    original_amount: session.amount_subtotal,
    final_amount: session.amount_total
  } : null;

  logStep("Checkout session completed", { 
    sessionId: session.id, 
    customerEmail: session.customer_details?.email,
    paymentStatus: session.payment_status,
    discountInfo
  });

  if (!session.customer_details?.email) {
    throw new Error('No customer email found in session');
  }

  if (session.payment_status !== 'paid') {
    throw new Error(`Payment not completed. Status: ${session.payment_status}`);
  }

  // Priorité : identifiant utilisateur transmis dans les métadonnées du checkout
  let user = null;
  const metadataUserId = session.metadata?.userId || session.client_reference_id;
  if (metadataUserId) {
    const { data: userById, error: userByIdError } = await supabaseClient.auth.admin.getUserById(metadataUserId);
    if (userByIdError) {
      logStep("WARN: getUserById failed, fallback to email lookup", { error: userByIdError.message });
    } else if (userById?.user) {
      user = userById.user;
      logStep("User resolved from metadata", { userId: user.id });
    }
  }

  // Fallback : recherche par email avec pagination
  let page = 1;
  const perPage = 1000; // Maximum par page
  
  while (!user) {
    logStep(`Searching users page ${page} for email`, { email: session.customer_details?.email });
    
    const { data: userData, error: userError } = await supabaseClient.auth.admin.listUsers({
      page: page,
      perPage: perPage
    });
    
    if (userError) {
      logStep("ERROR: Failed to list users", { error: userError });
      throw userError;
    }

    user = userData.users.find(u => u.email === session.customer_details?.email);
    
    // Si on a trouvé l'utilisateur ou qu'il n'y a plus de pages
    if (user || userData.users.length < perPage) {
      break;
    }
    
    page++;
  }

  if (!user) {
    logStep("ERROR: User not found", { email: session.customer_details?.email });
    throw new Error(`User not found with email: ${session.customer_details?.email}`);
  }

  logStep("User found", { userId: user.id, email: session.customer_details?.email });

  // Mettre à jour le profil pour le rendre premium
  const { data: updatedProfile, error: updateError } = await supabaseClient
    .from('profiles')
    .update({
      subscription_type: 'premium',
      subscription_status: 'active',
      stripe_customer_id: session.customer,
      stripe_subscription_id: session.subscription,
      subscription_expires_at: null, // Premium permanent
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id)
    .select()
    .single();

  if (updateError) {
    logStep("ERROR: Failed to update profile", { error: updateError });
    throw updateError;
  }

  logStep("Profile updated to premium successfully", { 
    userId: user.id,
    updatedProfile: updatedProfile,
    discountApplied: !!discountInfo
  });

  // Envoyer l'email de bienvenue Premium
  try {
    logStep("Sending welcome premium email", { email: session.customer_details?.email });
    
    const { error: emailError } = await supabaseClient.functions.invoke('send-welcome-premium-email', {
      body: {
        userEmail: session.customer_details?.email,
        firstName: updatedProfile?.first_name,
        lastName: updatedProfile?.last_name,
        kind: 'couple'
      }
    });

    if (emailError) {
      logStep("ERROR: Failed to send welcome email (non-blocking)", { error: emailError });
    } else {
      logStep("Welcome email sent successfully", { email: session.customer_details?.email });
    }
  } catch (emailError) {
    // Ne pas bloquer le flux si l'envoi d'email échoue
    logStep("ERROR: Failed to send welcome email (non-blocking)", { error: emailError });
  }
}

// Gestionnaire pour payment_intent.succeeded
async function handlePaymentSucceeded(event: Stripe.Event, supabaseClient: any) {
  const paymentIntent = event.data.object as Stripe.PaymentIntent;
  logStep("Payment succeeded", { paymentIntentId: paymentIntent.id, amount: paymentIntent.amount });
  
  // Logique supplémentaire pour les paiements réussis si nécessaire
  // Par exemple, envoyer une notification ou mettre à jour des métriques
}

// Gestionnaire pour payment_intent.payment_failed
async function handlePaymentFailed(event: Stripe.Event, supabaseClient: any) {
  const paymentIntent = event.data.object as Stripe.PaymentIntent;
  logStep("Payment failed", { 
    paymentIntentId: paymentIntent.id, 
    error: paymentIntent.last_payment_error?.message 
  });
  
  // Logique pour gérer les échecs de paiement
  // Par exemple, notifier l'utilisateur ou l'admin
}

// Gestionnaire pour invoice.payment_succeeded
async function handleInvoicePaymentSucceeded(event: Stripe.Event, supabaseClient: any) {
  const invoice = event.data.object as Stripe.Invoice;
  
  logStep("Invoice payment succeeded", { 
    invoiceId: invoice.id,
    subscriptionId: invoice.subscription
  });

  if (invoice.subscription) {
    const { data: currentProfile } = await supabaseClient
      .from('profiles')
      .select('subscription_type')
      .eq('stripe_subscription_id', invoice.subscription)
      .maybeSingle();
    if (currentProfile?.subscription_type?.startsWith('pro_')) {
      await supabaseClient.from('profiles')
        .update({ subscription_status: 'active', subscription_expires_at: null, updated_at: new Date().toISOString() })
        .eq('stripe_subscription_id', invoice.subscription);
      logStep("Pro subscription renewed", { subscriptionId: invoice.subscription });
      return;
    }
    const { data: profile, error } = await supabaseClient
      .from('profiles')
      .update({
        subscription_type: 'premium',
        subscription_status: 'active',
        subscription_expires_at: null, // Premium permanent
        updated_at: new Date().toISOString()
      })
      .eq('stripe_subscription_id', invoice.subscription)
      .select('id, first_name, last_name')
      .single();

    if (error) throw error;
    logStep("Profile updated after invoice payment", { subscriptionId: invoice.subscription });

    // Envoyer l'email de bienvenue Premium pour les renouvellements (optionnel)
    if (profile && invoice.customer_email) {
      try {
        logStep("Sending renewal welcome email", { email: invoice.customer_email });
        
        const { error: emailError } = await supabaseClient.functions.invoke('send-welcome-premium-email', {
          body: {
            userEmail: invoice.customer_email,
            firstName: profile?.first_name,
            lastName: profile?.last_name
          }
        });

        if (emailError) {
          logStep("ERROR: Failed to send renewal email (non-blocking)", { error: emailError });
        } else {
          logStep("Renewal email sent successfully", { email: invoice.customer_email });
        }
      } catch (emailError) {
        logStep("ERROR: Failed to send renewal email (non-blocking)", { error: emailError });
      }
    }
  }
}

async function handleInvoicePaymentFailed(event: Stripe.Event, supabaseClient: any) {
  const invoice = event.data.object as Stripe.Invoice;
  
  logStep("Invoice payment failed", { 
    invoiceId: invoice.id,
    subscriptionId: invoice.subscription
  });

  if (invoice.subscription) {
    const { error } = await supabaseClient
      .from('profiles')
      .update({
        subscription_status: 'past_due',
        updated_at: new Date().toISOString()
      })
      .eq('stripe_subscription_id', invoice.subscription);

    if (error) throw error;
    logStep("Profile marked as past_due", { subscriptionId: invoice.subscription });
  }
}

async function handleSubscriptionCreated(event: Stripe.Event, supabaseClient: any) {
  const subscription = event.data.object as Stripe.Subscription;
  
  logStep("Subscription created", { 
    subscriptionId: subscription.id,
    customerId: subscription.customer,
    status: subscription.status
  });

  if (subscription.metadata?.type === 'pro_subscription') {
    logStep("Pro subscription created — handled by checkout", { subscriptionId: subscription.id });
    return;
  }

  const { data: profile, error } = await supabaseClient
    .from('profiles')
    .select('*')
    .eq('stripe_customer_id', subscription.customer)
    .single();

  if (error || !profile) {
    logStep("Profile not found for customer", { customerId: subscription.customer });
    return;
  }

  const { error: updateError } = await supabaseClient
    .from('profiles')
    .update({
      subscription_type: 'premium',
      subscription_status: subscription.status,
      stripe_subscription_id: subscription.id,
      subscription_expires_at: null, // Premium permanent
      updated_at: new Date().toISOString()
    })
    .eq('id', profile.id);

  if (updateError) throw updateError;
  logStep("Profile updated to premium with subscription", { userId: profile.id });
}

async function handleSubscriptionUpdated(event: Stripe.Event, supabaseClient: any) {
  const subscription = event.data.object as Stripe.Subscription;
  
  logStep("Subscription updated", { 
    subscriptionId: subscription.id,
    status: subscription.status
  });

  const { error } = await supabaseClient
    .from('profiles')
    .update({
      subscription_status: subscription.status,
      subscription_type: ['active', 'trialing', 'past_due'].includes(subscription.status)
        ? (subscription.metadata?.type === 'pro_subscription' ? (subscription.metadata?.proPlan || 'pro_premium') : 'premium')
        : 'free',
      subscription_expires_at: null, // Premium permanent
      updated_at: new Date().toISOString()
    })
    .eq('stripe_subscription_id', subscription.id);

  if (error) throw error;
  logStep("Profile updated after subscription change", { subscriptionId: subscription.id });
}

async function handleSubscriptionDeleted(event: Stripe.Event, supabaseClient: any) {
  const subscription = event.data.object as Stripe.Subscription;
  
  logStep("Subscription deleted/canceled", { subscriptionId: subscription.id });

  const { error } = await supabaseClient
    .from('profiles')
    .update({
      subscription_type: 'free',
      subscription_status: 'canceled',
      subscription_expires_at: new Date(subscription.current_period_end * 1000).toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq('stripe_subscription_id', subscription.id);

  if (error) throw error;
  logStep("Profile downgraded to free", { subscriptionId: subscription.id });
}

// ============ PRO SUBSCRIPTIONS ============
async function handleProCheckoutCompleted(session: Stripe.Checkout.Session, supabaseClient: any) {
  const userId = session.metadata?.userId || session.client_reference_id;
  const proPlan = session.metadata?.proPlan === 'pro_jour_j' ? 'pro_jour_j' : 'pro_premium';
  logStep("Pro checkout completed", { sessionId: session.id, userId, proPlan });
  if (!userId) throw new Error('Pro checkout without userId');

  const { error } = await supabaseClient
    .from('profiles')
    .update({
      subscription_type: proPlan,
      subscription_status: 'active',
      stripe_customer_id: session.customer,
      stripe_subscription_id: session.subscription,
      subscription_expires_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);
  if (error) throw error;
  logStep("Profile updated to pro plan", { userId, proPlan });

  // Email de bienvenue Pro (non bloquant)
  try {
    const { data: proProfile } = await supabaseClient
      .from('profiles')
      .select('first_name')
      .eq('id', userId)
      .maybeSingle();
    const proEmail = session.customer_details?.email || session.customer_email;
    if (proEmail) {
      const { error: emailError } = await supabaseClient.functions.invoke('send-welcome-premium-email', {
        body: { userEmail: proEmail, firstName: proProfile?.first_name, kind: 'pro', proPlan },
      });
      if (emailError) logStep("ERROR: Failed to send pro welcome email (non-blocking)", { error: emailError });
      else logStep("Pro welcome email sent", { userId });
    }
  } catch (emailError) {
    logStep("ERROR: Failed to send pro welcome email (non-blocking)", { error: emailError });
  }
}

// ============ EBOOK PURCHASES ============
async function handleEbookPurchase(session: Stripe.Checkout.Session, supabaseClient: any) {
  const email = session.customer_details?.email || session.customer_email;
  const guideSlug = session.metadata?.guide_slug;
  const guideTitle = session.metadata?.guide_title || "Votre guide Mariable";

  logStep("Ebook checkout completed", { sessionId: session.id, email, guideSlug });

  if (!email || !guideSlug) {
    throw new Error("Ebook purchase missing email or guide_slug");
  }
  if (session.payment_status !== "paid") {
    throw new Error(`Ebook payment not completed: ${session.payment_status}`);
  }

  // Idempotence: si session_id déjà traité, on ne recrée pas
  const { data: existing } = await supabaseClient
    .from("ebook_purchases")
    .select("access_token")
    .eq("stripe_session_id", session.id)
    .maybeSingle();

  let accessToken: string;

  if (existing?.access_token) {
    accessToken = existing.access_token;
    logStep("Ebook purchase already exists — skipping insert", { sessionId: session.id });
  } else {
    // Tente de réutiliser un token existant pour cet email (regroupement)
    const { data: prior } = await supabaseClient
      .from("ebook_purchases")
      .select("access_token")
      .eq("email", email)
      .limit(1)
      .maybeSingle();

    accessToken = prior?.access_token || generateToken();

    const { error: insertError } = await supabaseClient
      .from("ebook_purchases")
      .insert({
        email,
        access_token: accessToken,
        guide_slug: guideSlug,
        stripe_session_id: session.id,
        amount_paid: session.amount_total || 0,
      });

    if (insertError) {
      logStep("ERROR: Failed to insert ebook_purchase", { error: insertError });
      throw insertError;
    }
  }

  // Envoyer l'email (non bloquant)
  try {
    const { error: emailError } = await supabaseClient.functions.invoke("send-ebook-email", {
      body: { email, guideTitle, accessToken },
    });
    if (emailError) {
      logStep("ERROR: Failed to send ebook email (non-blocking)", { error: emailError });
    } else {
      logStep("Ebook email sent", { email });
    }
  } catch (e) {
    logStep("ERROR: send-ebook-email exception (non-blocking)", { error: (e as Error).message });
  }
}

function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}
