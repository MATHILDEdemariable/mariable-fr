import { Fragment, useEffect, useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Link } from "@/lib/router-compat";
import ContactProModal from "@/components/partenariat/ContactProModal";
import { ArrowRight, Check, Minus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type PlanId = "jour-j" | "organisation" | "agence";
type Mark = "yes" | "no" | "partial";
type CompareCell = Mark | { mark: Mark; note: string };

const TEXT = {
  fr: {
    title: "Les formules Mariable Pro",
    intro: "Un outil de gestion d'événement pensé pour les wedding planners : la coordination du jour J, ou toute l'organisation en amont avec vos couples.",
    annual: "Paiement annuel",
    threeTimes: "Abonnement mensuel",
    perMonth: "/mois",
    noCommitment: "Sans engagement, résiliable à tout moment",
    annualSaving: (value: string, months: string) => `soit ${value} €/mois · ${months} mois offerts`,
    perYear: "/an",
    total: "au total",
    monthly: (value: string) => `soit ${value} €/mois sur 12 mois`,
    instalments: (value: string) => `3 × ${value} €`,
    onQuote: "Sur devis",
    subscribe: "Souscrire",
    renewal: "Abonnement annuel renouvelé à date anniversaire, ou mensuel sans engagement. Jusqu'à 30 mariages par an inclus ; au-delà, contactez-nous pour une offre agence sur mesure. Offert avec chaque formule : votre référencement dans la sélection des prestataires Mariable.",
    trial: "1 mois d'essai gratuit avec accès complet, sans carte bancaire.",
    trialCta: "Démarrer l'essai gratuit",
    scope: "Mariable Pro est un outil de gestion d'événement : timeline D-Day & production book, coordination des prestataires, relation avec les mariés, rétroplanning et logistique.",
    plans: {
      "jour-j": { name: "Coordination Jour J", features: ["Application mobile Jour J dédiée (timeline D-Day, production book, équipe et documents centralisés)", "Gestion des invités, RSVP digital & mini-site", "Plan de table", "Gestion des cérémonies (laïque, religieuse, civile)", "Logistique décoration & calculatrice des boissons", "Partage par liens dédiés & exports PDF (consultation seule)"] },
      organisation: { name: "Organisation complète", features: ["Inclut toute la Coordination Jour J", "Planning général & rétroplanning assisté par IA", "Gestion du budget & acomptes", "Suivi & carnet des prestataires", "Formulaires clients illimités (questionnaires & récapitulatifs)", "Collaboration interactive avec les mariés (co-édition en direct)"] },
      agence: { name: "Agences, écoles & sur-mesure", features: ["Formation des équipes à l'IA (ChatGPT, Claude, Gemini)", "Agents & process IA sur mesure", "Outils et applications dédiés à votre marque", "Accompagnement personnalisé"] },
    },
    compareTitle: "Mariable Pro face aux autres outils",
    groups: { price: "Prix", visibility: "Référencement pour couples", event: "Outils pro événement", admin: "Outils pro admin", ergonomy: "Ergonomie" },
  },
  en: {
    title: "Mariable Pro plans",
    intro: "An event management tool built for wedding planners: wedding-day coordination, or the full upstream planning with your couples.",
    annual: "Yearly payment",
    threeTimes: "Monthly subscription",
    perMonth: "/month",
    noCommitment: "No commitment, cancel anytime",
    annualSaving: (value: string, months: string) => `i.e. €${value}/month · ${months} months free`,
    perYear: "/year",
    total: "in total",
    monthly: (value: string) => `i.e. €${value}/month over 12 months`,
    instalments: (value: string) => `3 × €${value}`,
    onQuote: "On quote",
    subscribe: "Subscribe",
    renewal: "Yearly subscription renewed on its anniversary, or monthly with no commitment. Up to 30 weddings per year included; beyond that, contact us for a custom agency plan. Included with every plan: your listing in the Mariable vendor selection.",
    trial: "1-month free trial with full access, no credit card.",
    trialCta: "Start the free trial",
    scope: "",
    plans: {
      "jour-j": { name: "Wedding-day coordination", features: ["Dedicated wedding-day mobile app (D-Day timeline, production book, team and documents in one place)", "Guest management, digital RSVP & mini-site", "Seating plan", "Ceremony planning (secular, religious, civil)", "Decor logistics & drinks calculator", "Dedicated share links & PDF exports (read-only)"] },
      organisation: { name: "Full planning", features: ["Includes all Wedding-day coordination", "Overall planning & AI-assisted retroplanning", "Budget & deposit management", "Vendor tracking & address book", "Unlimited client forms (questionnaires & summaries)", "Interactive collaboration with couples (live co-editing)"] },
      agence: { name: "Agencies, schools & custom", features: ["AI training for your team (ChatGPT, Claude, Gemini)", "Custom AI agents & processes", "Tools and apps dedicated to your brand", "Personalised support"] },
    },
    compareTitle: "Mariable Pro vs other tools",
    groups: { price: "Price", visibility: "Listing for couples", event: "Pro event tools", admin: "Pro admin tools", ergonomy: "Ease of use" },
  },
};

const PRICES: Record<Exclude<PlanId, "agence">, { annual: number; monthly: number }> = {
  "jour-j": { annual: 149, monthly: 16 },
  organisation: { annual: 259, monthly: 27 },
};

const formatEuro = (value: number) => (Math.round(value * 100) / 100).toFixed(2).replace(".", ",").replace(",00", "");

// Column order: Mariable Pro, Wedding Plan, Mariages.net, Excel / Notion / Sheets
const COMPARE_HEAD = ["Mariable Pro", "Wedding Plan", "Mariages.net", "Excel / Notion / Sheets"];
const REMOVED_COLUMN_INDEX = 3; // ancienne colonne Planning.wedding retirée du comparatif

const getCompareRows = (isEnglish: boolean): { group?: string; label: string; cells: CompareCell[] }[] => {
  const fr = !isEnglish;
  return [
    { group: "price", label: fr ? "Prix" : "Price", cells: [
      { mark: "yes", note: fr ? "Dès 16 € HT/mois" : "From €16 excl. VAT/month" },
      { mark: "partial", note: fr ? ">500 € par an selon formules" : ">€500 per year depending on plan" },
      { mark: "partial", note: fr ? ">1000 € par an selon formules" : ">€1000 per year depending on plan" },
      { mark: "partial", note: fr ? "Abonnement" : "Subscription" },
      { mark: "partial", note: fr ? "Gratuit, premium pour l'illimité" : "Free, premium for unlimited" },
    ] },
    { group: "visibility", label: fr ? "Référencement pour couples" : "Listing for couples", cells: [
      { mark: "yes", note: fr ? "Premium, qualifié" : "Premium, qualified" }, "no",
      { mark: "partial", note: fr ? "Pas toujours qualifié" : "Not always qualified" }, "no", "no",
    ] },
    { group: "event", label: fr ? "Appli Jour J collaborative" : "Collaborative day-of app", cells: ["yes", "no", "no", "no", "no"] },
    { label: fr ? "Multi-mariages" : "Multiple weddings", cells: ["yes", "yes", "no", "partial", "yes"] },
    { label: fr ? "Collaboration couples" : "Couple collaboration", cells: ["yes", "yes", "no", "partial", { mark: "partial", note: fr ? "Limitée" : "Limited" }] },
    { label: fr ? "Plan de table" : "Seating plan", cells: ["yes", "yes", "no", "yes", "no"] },
    { label: fr ? "Gestion budget" : "Budget management", cells: ["yes", "yes", "no", "partial", "partial"] },
    { label: fr ? "Tâches & rétroplanning IA" : "Tasks & AI planning", cells: ["yes", "partial", "no", "no", "partial"] },
    { label: fr ? "RSVP digital & mini-site des mariés" : "Digital RSVP & couple's mini-site", cells: ["yes", "partial", "no", "partial", "no"] },
    { group: "admin", label: fr ? "Facturation" : "Invoicing", cells: ["no", "yes", "no", "no", "partial"] },
    { label: fr ? "CRM / prospects" : "CRM / leads", cells: ["no", "yes", "no", "no", "partial"] },
    { label: fr ? "Intégration mail" : "Email integration", cells: ["no", "yes", "no", "no", "partial"] },
    { group: "ergonomy", label: fr ? "Intuitif et simple" : "Intuitive and simple", cells: [
      { mark: "yes", note: fr ? "Fonctionnalités IA intégrées" : "Built-in AI features" }, { mark: "no", note: fr ? "Peu intuitif" : "Not intuitive" }, "partial", "partial", { mark: "no", note: fr ? "Prise en main longue" : "Steep learning curve" },
    ] },
    { label: fr ? "Langues" : "Languages", cells: [
      { mark: "yes", note: fr ? "Français + anglais" : "French + English" }, { mark: "partial", note: fr ? "Français uniquement" : "French only" }, "partial", "partial", "yes",
    ] },
    { label: fr ? "Appli mobile" : "Mobile app", cells: ["yes", { mark: "yes", note: fr ? "Appli disponible" : "App available" }, "yes", "partial", "yes"] },
    { label: fr ? "Export / livrables" : "Export / deliverables", cells: [
      { mark: "yes", note: fr ? "PDF prêts à partager" : "Ready-to-share PDFs" }, "partial", "no", "partial", "partial",
    ] },
  ];
};

const MarkIcon = ({ mark }: { mark: Mark }) => {
  if (mark === "yes") return <Check className="h-5 w-5 text-editorial-olive" aria-label="Oui" />;
  if (mark === "partial") return <Minus className="h-5 w-5 text-editorial-noir/50" aria-label="Partiel" />;
  return <X className="h-5 w-5 text-editorial-noir/30" aria-label="Non" />;
};

const ProPricingPlans = ({ isEnglish, organisationAnnualDiscount = 0 }: { isEnglish: boolean; organisationAnnualDiscount?: number }) => {
  // true = abonnement mensuel, affiché en priorité ; l'annuel reste par défaut quand une remise annuelle est mise en avant
  const [isSplitPayment, setIsSplitPayment] = useState(organisationAnnualDiscount === 0);
  const [subscribeSubject, setSubscribeSubject] = useState<string | null>(null);
  const [loadingPlanId, setLoadingPlanId] = useState<PlanId | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubscribe = async (planId: Exclude<PlanId, "agence">, forcedInterval?: "month" | "year") => {
    const interval = forcedInterval ?? (isSplitPayment ? "month" : "year");
    if (interval === "year") {
      // Annuel = sur facture uniquement (pas de paiement en ligne)
      const { data: { user } } = await supabase.auth.getUser();
      const planName = (isEnglish ? TEXT.en : TEXT.fr).plans[planId].name;
      const subject = encodeURIComponent("Abonnement annuel Mariable Pro");
      const body = encodeURIComponent(`Bonjour Mathilde,\n\nJe souhaite souscrire à l'abonnement annuel (${planName}) sur facture.\nCompte : ${user?.email ?? ""}\n\nMerci !`);
      window.location.href = `mailto:mathilde@mariable.fr?subject=${subject}&body=${body}`;
      return;
    }
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      // Étape 1 : création du compte, puis retour ici pour lancer Stripe automatiquement
      const returnPath = `/pro-solutions?checkout=${planId}-${interval}`;
      navigate(`/register-gratuit?type=pro&redirect=${encodeURIComponent(returnPath)}`);
      return;
    }
    try {
      setLoadingPlanId(planId);
      const { data, error } = await supabase.functions.invoke("create-pro-checkout", {
        body: { planId, interval },
      });
      if (error || !data?.url) throw error ?? new Error("URL Stripe manquante");
      window.location.href = data.url;
    } catch (error) {
      console.error("❌ ProPricingPlans: checkout impossible", error);
      toast({ title: isEnglish ? "Payment unavailable" : "Paiement indisponible", description: isEnglish ? "Please try again in a moment." : "Réessayez dans un instant.", variant: "destructive" });
      setLoadingPlanId(null);
    }
  };
  // Étape 2 : de retour après inscription (?checkout=organisation-month), on ouvre Stripe directement
  useEffect(() => {
    const checkoutChoice = new URLSearchParams(window.location.search).get("checkout");
    const match = checkoutChoice?.match(/^(jour-j|organisation)-(month|year)$/);
    if (!match) return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return;
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      handleSubscribe(match[1] as Exclude<PlanId, "agence">, match[2] as "month" | "year");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const text = isEnglish ? TEXT.en : TEXT.fr;
  const compareRows = getCompareRows(isEnglish).map((row) => ({ ...row, cells: row.cells.filter((_, cellIndex) => cellIndex !== REMOVED_COLUMN_INDEX) }));
  const planIds: PlanId[] = ["jour-j", "organisation", "agence"];

  return (
    <div>
      <h2 className="text-3xl md:text-4xl">{text.title}</h2>
      <p className="mt-4 text-lg text-editorial-noir/75">{text.intro}</p>

      <div className="mt-8 inline-flex border border-editorial-noir" role="group" aria-label={text.title}>
        {[true, false].map((splitOption) => (
          <button key={String(splitOption)} type="button" aria-pressed={isSplitPayment === splitOption}
            onClick={() => setIsSplitPayment(splitOption)}
            className={`min-h-11 px-5 text-sm ${isSplitPayment === splitOption ? "bg-editorial-noir text-primary-foreground" : "bg-transparent"}`}>
            {splitOption ? text.threeTimes : text.annual}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-px bg-editorial-noir/20 md:grid-cols-3">
        {planIds.map((planId) => {
          const plan = text.plans[planId];
          const price = planId === "agence" ? null : PRICES[planId];
          const isHighlighted = planId === "organisation";
          return (
            <article key={planId} className={`flex flex-col p-7 ${isHighlighted ? "bg-editorial-olive text-primary-foreground" : "bg-background"}`}>
              <h3 className="font-serif text-2xl">{plan.name}</h3>
              <div className="mt-5 min-h-24">
                {price ? (
                  isSplitPayment ? (
                    <>
                      <p className="font-serif text-4xl">{price.monthly} €*<span className="text-base opacity-70">{text.perMonth}</span></p>
                      <p className="mt-1 text-sm opacity-75">{text.noCommitment}</p>
                    </>
                  ) : (
                    <>
                      {planId === "organisation" && organisationAnnualDiscount > 0 ? (
                        <>
                          <p className="text-sm line-through opacity-70">{price.annual} €*{text.perYear}</p>
                          <p className="font-serif text-4xl">{formatEuro(price.annual * (1 - organisationAnnualDiscount))} €*<span className="text-base opacity-70">{text.perYear}</span></p>
                          <p className="mt-1 text-sm font-semibold">-{Math.round(organisationAnnualDiscount * 100)} % offre Wedding Academy</p>
                        </>
                      ) : (<>
                      <p className="font-serif text-4xl">{price.annual} €*<span className="text-base opacity-70">{text.perYear}</span></p>
                      <p className="mt-1 text-sm opacity-75">{text.annualSaving(formatEuro(price.annual / 12), formatEuro(Math.round((12 - price.annual / price.monthly) * 10) / 10))}</p>
                      </>)}
                      <p className="mt-2 text-xs opacity-75">{isEnglish ? "Annual plan payable by invoice (bank transfer): contact Mathilde to receive your invoice." : "Abonnement annuel payable sur facture (virement) : contactez Mathilde pour recevoir votre facture et activer votre compte."}</p>
                    </>
                  )
                ) : <p className="font-serif text-4xl">{text.onQuote}</p>}
              </div>
              <ul className="my-6 flex-1 space-y-3">
                {plan.features.map((feature, index) => (
                  <li key={feature} className={`flex items-start gap-3 text-sm ${index === 0 && planId !== "jour-j" ? "font-semibold" : ""}`}>
                    <Check className="mt-0.5 h-4 w-4 flex-none" />{feature}
                  </li>
                ))}
              </ul>
              <Button asChild className={`min-h-12 rounded-none ${isHighlighted ? "bg-primary-foreground text-editorial-noir hover:bg-primary-foreground/90" : "bg-editorial-noir text-primary-foreground hover:bg-editorial-olive"}`}>
                <button type="button" disabled={loadingPlanId !== null} onClick={() => planId === "agence" ? setSubscribeSubject("Demande de devis — Agences, écoles & sur-mesure") : handleSubscribe(planId)}>{planId === "agence" ? (isEnglish ? "Request a quote" : "Demander un devis") : isSplitPayment ? text.subscribe : (isEnglish ? "Pay by invoice" : "Régler sur facture")} <ArrowRight className="ml-2 h-4 w-4" /></button>
              </Button>
            </article>
          );
        })}
      </div>

      <div className="mt-px flex flex-col gap-4 border border-editorial-olive p-5 sm:flex-row sm:items-center sm:justify-between md:w-2/3">
        <p className="font-medium">{text.trial}</p>
        <Button asChild variant="outline" className="min-h-11 shrink-0 rounded-none border-editorial-noir bg-transparent">
          <Link to="/register-gratuit?type=pro">{text.trialCta}</Link>
        </Button>
      </div>
      <p className="mt-4 text-sm text-editorial-noir/70">{isEnglish ? "* Prices indicated excluding VAT." : "* Tarifs indiqués hors taxes (HT)."}</p>
      <p className="mt-4 text-sm text-editorial-noir/70">{text.renewal}</p>
      <p className="mt-6 text-editorial-noir/75">{text.scope}</p>

      <details className="group mt-16 border-t border-editorial-noir/20 pt-6">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4">
        <h2 className="text-3xl md:text-4xl">{text.compareTitle}</h2>
        <span className="text-sm underline underline-offset-4 group-open:hidden">{isEnglish ? "Show" : "Afficher"}</span>
        <span className="hidden text-sm underline underline-offset-4 group-open:inline">{isEnglish ? "Hide" : "Masquer"}</span>
      </summary>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-editorial-noir">
              <th className="py-3 pr-4" />
              {COMPARE_HEAD.map((toolName, index) => (
                <th key={toolName} className={`px-2 py-3 font-serif text-base font-normal ${index === 0 ? "bg-editorial-olive/10" : ""}`}>{toolName}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compareRows.map((row) => (
              <Fragment key={row.label}>
                {row.group && (
                  <tr key={`group-${row.group}`}>
                    <td colSpan={6} className="pb-2 pt-6 text-xs font-semibold uppercase tracking-widest text-editorial-olive">
                      {text.groups[row.group as keyof typeof text.groups]}
                    </td>
                  </tr>
                )}
                <tr className="border-b border-editorial-noir/15 align-top">
                  <td className="py-3 pr-4 font-medium">{row.label}</td>
                  {row.cells.map((cell, index) => {
                    const mark = typeof cell === "string" ? cell : cell.mark;
                    const note = typeof cell === "string" ? null : cell.note;
                    return (
                      <td key={index} className={`px-2 py-3 ${index === 0 ? "bg-editorial-olive/10" : ""}`}>
                        <MarkIcon mark={mark} />
                        {note && <span className="mt-1 block text-xs text-editorial-noir/70">{note}</span>}
                      </td>
                    );
                  })}
                </tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      </details>
      <ContactProModal open={subscribeSubject !== null} onOpenChange={(open) => !open && setSubscribeSubject(null)} {...(subscribeSubject !== null ? { defaultSubject: subscribeSubject } : {})} />
    </div>
  );
};

export default ProPricingPlans;
