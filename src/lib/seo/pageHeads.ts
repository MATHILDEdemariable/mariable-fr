// Calcule, pour une adresse publique, le <head> (title, description, canonical, og:*, JSON-LD)
// et un résumé texte lisible sans JavaScript (robots IA, réseaux sociaux).
// Exécuté côté serveur à chaque requête (src/lib/seo/seoPage.functions.ts) : remplace l'ancien
// pré-rendu au build, donc un nouvel article est couvert sans republier.
import { BLOG_PUBLICATION_NOV_2026 } from '@/data/blogPublicationNov2026';
import { staticPages } from '@/data/sitemapStaticPages';

const SITE_URL = "https://mariable.fr";

export type PageHead = { path: string; title: string; description: string; h1: string; links?: [string, string][]; bodyHtml?: string; jsonLd?: object[]; ogType?: string; articleAlternates?: { language: string; counterpart: string; image?: string } };

const SUPABASE_URL = "https://bgidfcqktsttzlwlumtz.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJnaWRmY3FrdHN0dHpsd2x1bXR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDM0MjM1MTYsImV4cCI6MjA1ODk5OTUxNn0.ij6dWi7LiWNk9mh3SknY1N8-upp9l20R7CZZDeAMEys";

const fetchRows = async (table: string, query: string): Promise<any[]> => {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } });
    if (!res.ok) { console.warn(`⚠️ prerender: ${table} fetch failed (${res.status})`); return []; }
    return (await res.json()) as any[];
  } catch (error) { console.error("❌ prerender fetch failed:", table, error); return []; }
};

const ORGANIZATION = { "@context": "https://schema.org", "@type": "Organization", name: "Mariable", url: SITE_URL, logo: `${SITE_URL}/og-image.jpg`, founder: { "@type": "Person", name: "Mathilde Lambert" }, email: "contact@mariable.fr" };
const SOFTWARE = { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Mariable", applicationCategory: "LifestyleApplication", operatingSystem: "Web, iOS, Android", url: SITE_URL, offers: [{ "@type": "Offer", name: "Mariable Couple", price: "29", priceCurrency: "EUR" }, { "@type": "Offer", name: "Mariable Pro Coordination Jour J", price: "149", priceCurrency: "EUR" }] };

// Offre Pro : application métier (B2B), tarifs HT, France et Europe en français et en anglais.
const SOFTWARE_PRO = { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Mariable Pro", applicationCategory: "BusinessApplication", operatingSystem: "Web, iOS, Android (PWA)", url: `${SITE_URL}/pro-solutions`, inLanguage: ["fr", "en"], audience: { "@type": "BusinessAudience", name: "Wedding planners, day-of coordinators, event agencies" }, offers: [{ "@type": "Offer", name: "Coordination Jour J", price: "149", priceCurrency: "EUR", description: "16 € HT/mois sans engagement ou 149 € HT/an, essai gratuit 1 mois sans carte bancaire" }, { "@type": "Offer", name: "Organisation complète", price: "259", priceCurrency: "EUR", description: "27 € HT/mois sans engagement ou 259 € HT/an, inclut la Coordination Jour J" }], publisher: { "@type": "Organization", name: "Mariable", url: SITE_URL } };
const breadcrumb = (items: [string, string][]) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${p}` })) });

const stripTags = (html: string) => html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// Extrait les vraies Q/R affichées : un h2/h3 terminé par "?" suivi de son paragraphe.
const extractFaq = (html: string) => {
  const faq: { q: string; a: string }[] = [];
  const re = /<h[23][^>]*>([\s\S]*?\?)\s*<\/h[23]>\s*((?:<p[^>]*>[\s\S]*?<\/p>\s*)+)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) faq.push({ q: stripTags(m[1] ?? ''), a: stripTags(m[2] ?? '') });
  return faq;
};

const formatPrice = (value: unknown) => (value === null || value === undefined || value === "" ? null : `${value} €`);

const buildArticlePage = (post: any, nov: { slug: string; title: string; description: string; h1: string } | undefined): PageHead => {
  const base = `${post.translation_of ? "/en" : ""}${post.audience === "pro" ? "/conseils-professionnels" : "/conseilsmariage"}`;
  const pagePath = `${base}/${post.slug}`;
  // Chaque liste possède une adresse FR et une adresse EN.
  const isEnglishPost = post.language === "en";
  const listPath = `${isEnglishPost ? '/en' : ''}${post.audience === 'pro' ? '/conseils-professionnels' : '/conseilsmariage'}`;
  const listLabel = post.audience === "pro" ? (isEnglishPost ? "Advice for wedding professionals" : "Conseils professionnels") : (isEnglishPost ? "Wedding advice" : "Conseils mariage");
  const homeLabel = isEnglishPost ? "Home" : "Accueil";
  const h1 = nov?.h1 ?? post.h1_title ?? post.title;
  let content: string = (post.content ?? "").replace(/<script[\s\S]*?<\/script>/gi, "");
  content = content.replace(/<\/?article[^>]*>/gi, "").replace(/<h1[^>]*>[\s\S]*?<\/h1>/gi, ""); // un seul H1
  const description = nov?.description ?? post.meta_description ?? stripTags(content).slice(0, 155);
  const title = nov?.title ?? post.meta_title ?? post.title;
  const faq = extractFaq(content);
  const jsonLd: object[] = [
    { "@context": "https://schema.org", "@type": "Article", headline: h1, description, inLanguage: post.language ?? "fr", datePublished: post.published_at ?? post.created_at, dateModified: post.updated_at ?? post.published_at ?? post.created_at, author: { "@type": "Person", name: "Mathilde Lambert" }, publisher: ORGANIZATION, mainEntityOfPage: `${SITE_URL}${pagePath}`, ...(post.background_image_url ? { image: post.background_image_url } : {}) },
    breadcrumb([[homeLabel, "/"], [listLabel, listPath], [h1, pagePath]]),
  ];
  if (faq.length >= 2) jsonLd.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  const bodyHtml = `<nav><a href="/">${homeLabel}</a> › <a href="${listPath}">${listLabel}</a></nav><article><h1>${escapeHtml(h1)}</h1>${content}</article>`;
  return { path: pagePath, title, description, h1, bodyHtml, jsonLd, ogType: "article" };
};

const buildVendorPage = (v: any): PageHead => {
  const pagePath = `/prestataire/${v.slug}`;
  const place = v.ville ? ` à ${v.ville}` : "";
  const description = (v.description ? stripTags(v.description).slice(0, 155) : `${v.nom}, ${String(v.categorie ?? "prestataire").toLowerCase()} de mariage${place}, référencé sur Mariable.`);
  const packages = [1, 2, 3, 4].map((i) => {
    const key = ["first", "second", "third", "fourth"][i - 1];
    return { name: v[`${key}_price_package_name`], price: v[`${key}_price_package`], desc: v[`${key}_price_package_description`] };
  }).filter((p) => p.name || p.price);
  const showPrices = v.show_prices !== false;
  const priceLines: string[] = [];
  if (showPrices) {
    const from = formatPrice(v.prix_a_partir_de ?? v.prix_minimum);
    if (from) priceLines.push(`<li>À partir de ${escapeHtml(from)}</li>`);
    const perPerson = formatPrice(v.prix_par_personne);
    if (perPerson) priceLines.push(`<li>Prix par personne : ${escapeHtml(perPerson)}</li>`);
    packages.forEach((p) => priceLines.push(`<li>${escapeHtml(String(p.name ?? "Formule"))}${p.price ? ` : ${escapeHtml(String(p.price))} €` : ""}${p.desc ? ` — ${escapeHtml(stripTags(String(p.desc)))}` : ""}</li>`));
  }
  const facts = [
    v.categorie && `<li>Catégorie : ${escapeHtml(v.categorie)}</li>`,
    v.ville && `<li>Ville : ${escapeHtml(v.ville)}</li>`,
    Array.isArray(v.regions) && v.regions.length && `<li>Régions : ${escapeHtml(v.regions.join(", "))}</li>`,
    v.capacite_invites && `<li>Capacité : ${escapeHtml(String(v.capacite_invites))} invités</li>`,
    v.hebergement_inclus && `<li>Hébergement inclus${v.nombre_couchages ? ` (${escapeHtml(String(v.nombre_couchages))} couchages)` : ""}</li>`,
    Array.isArray(v.styles) && v.styles.length && `<li>Styles : ${escapeHtml(v.styles.join(", "))}</li>`,
  ].filter(Boolean).join("");
  const showDesc = v.show_description !== false;
  const bodyHtml = `<nav><a href="/">Accueil</a> › <a href="/selection">Prestataires</a></nav><main><h1>${escapeHtml(v.nom)}</h1>${facts ? `<ul>${facts}</ul>` : ""}${showDesc && v.description ? `<p>${escapeHtml(stripTags(v.description))}</p>` : ""}${showDesc && v.description_more ? `<p>${escapeHtml(stripTags(v.description_more))}</p>` : ""}${priceLines.length ? `<h2>Tarifs</h2><ul>${priceLines.join("")}</ul>` : ""}<p><a href="/selection">Voir d'autres prestataires de mariage</a></p></main>`;
  const business: any = { "@context": "https://schema.org", "@type": "LocalBusiness", name: v.nom, url: `${SITE_URL}${pagePath}`, description };
  if (v.ville) business.address = { "@type": "PostalAddress", addressLocality: v.ville, addressCountry: "FR" };
  if (v.latitude && v.longitude) business.geo = { "@type": "GeoCoordinates", latitude: v.latitude, longitude: v.longitude };
  if (showPrices && (v.prix_a_partir_de ?? v.prix_minimum)) business.priceRange = `À partir de ${v.prix_a_partir_de ?? v.prix_minimum} €`;
  return { path: pagePath, title: `${v.nom} – ${v.categorie ?? "Prestataire"} mariage${place} | Mariable`, description, h1: v.nom, bodyHtml, jsonLd: [business, breadcrumb([["Accueil", "/"], ["Prestataires", "/selection"], [v.nom, pagePath]])] };
};

const humanize = (p: string) => p.split("/").filter(Boolean).pop()!.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

const PAGES: PageHead[] = [
  ...BLOG_PUBLICATION_NOV_2026.map((article) => ({ path: `/conseilsmariage/${article.slug}`, title: article.title, description: article.description, h1: article.h1 })),
  { path: "/", title: "Mariable — The art of wedding planning, made simple", description: "The wedding project workspace: budget, planning, guests, collaboration and a day-of cockpit, for wedding planners and couples.", h1: "The art of wedding planning, made simple.", links: [["/pro-solutions", "For wedding planners"], ["/organiser-mon-mariage", "For couples"], ["/contact", "Contact Mathilde"]] },
  { path: "/pro-solutions", title: "Application & logiciel wedding planner – Mariable Pro", description: "L'application des wedding planners et coordinatrices jour J : timeline D-Day & production book partagés avec couples et prestataires, boostés par l'IA. Dès 16 € HT/mois, essai gratuit 1 mois.", h1: "L'application des wedding planners qui fait tenir le jour J dans un seul document", links: [["/en/pro-solutions", "English version"], ["/pro/feuille-de-route-jour-j", "Feuille de route jour J"], ["/simulateur-temps-wedding-planner", "Simulateur de temps gagné"], ["/pro/ia-organisation-mariage", "Playbook IA du Wedding Planner"], ["/demo-pro", "Demander une démo"], ["/register-gratuit?type=pro", "Essayer gratuitement"]], articleAlternates: { language: "fr", counterpart: "/en/pro-solutions" } },
  { path: "/en/pro-solutions", title: "Wedding planner app & software – Mariable Pro", description: "The app for wedding planners and day-of coordinators: one D-Day timeline & production book shared with couples and vendors, powered by AI. From €16/month excl. VAT, 1-month free trial.", h1: "The AI-powered wedding planning solution for professionals", links: [["/pro-solutions", "Version française"], ["/demo-pro", "Request a demo"], ["/register-gratuit?type=pro", "Start the free trial"]], articleAlternates: { language: "en", counterpart: "/pro-solutions" } },
  { path: "/simulateur-temps-wedding-planner", title: "Simulateur wedding planner : combien de temps gagner ? | Mariable Pro", description: "Calculez les heures gagnées par mariage : outils classiques (Drive, Excel, WhatsApp), ChatGPT seul ou Mariable Pro. Temps, valeur et rentabilité.", h1: "Combien de temps gagnez-vous par mariage avec le bon outil ?", links: [["/pro-solutions", "Logiciel wedding planner"], ["/register-gratuit?type=pro", "Essayer gratuitement"]] },
  {"path": "/pro/feuille-de-route-jour-j", "title": "Feuille de route mariage prestataires à partager | Mariable Pro", "description": "Partagez le conducteur du mariage à tous les prestataires avec un seul lien, sans compte. Planning filtrable et toujours à jour avec Mariable Pro.", "h1": "Un seul lien pour partager votre timeline D-Day & production book", "bodyHtml": "<main><h1>Un seul lien pour partager votre timeline D-Day & production book</h1><p>Créez votre timeline D-Day & production book, partagez-les sans compte à tous les prestataires et gardez toujours la dernière version du planning du mariage.</p><h2>Votre timeline D-Day & production book en 5 étapes</h2><ol><li>Créez le mariage</li><li>Importez ou ajoutez les étapes</li><li>Assignez l’équipe</li><li>Ajoutez les documents</li><li>Partagez le lien</li></ol><p>Essai gratuit 1 mois sans carte · Dès 16 € HT/mois ou 149 € HT/an, projets illimités</p><h2>Questions fréquentes</h2><h3>Les prestataires doivent-ils créer un compte ?</h3><p>Non. Ils consultent le lien partagé sans compte et peuvent filtrer le planning par personne ou par métier.</p><h3>Le planning partagé est-il mis à jour automatiquement ?</h3><p>Oui. Les changements du planning, de l’équipe, des documents et des informations générales apparaissent sur le lien partagé sans nouvelle version à envoyer.</p><h3>Peut-on remplacer notre conducteur Excel ?</h3><p>Oui. Vous pouvez importer vos étapes depuis Excel, puis centraliser la timeline D-Day, les contacts et les documents dans Mariable.</p><h3>Combien de mariages peut-on gérer ?</h3><p>Mariable Pro permet de gérer autant de projets que nécessaire, dès 16 € HT/mois ou 149 € HT/an. Un essai gratuit de 1 mois sans carte est proposé.</p><h3>Le filtre DJ masque-t-il automatiquement le reste ?</h3><p>Le lien ouvre la vue complète. Chaque prestataire peut ensuite sélectionner son nom ou son métier pour afficher les étapes qui le concernent.</p></main>", "links": [["/pro-solutions", "Découvrir Mariable Pro"]], "articleAlternates": {"language": "fr", "counterpart": "/en/pro/wedding-day-timeline"}},
  {"path": "/en/pro/wedding-day-timeline", "title": "Wedding day timeline & production book | Mariable Pro", "description": "Share your D-Day timeline & production book with every vendor through one link. No vendor account needed. Always up to date with Mariable Pro.", "h1": "One link to share your D-Day timeline & production book", "bodyHtml": "<main><h1>One link to share your D-Day timeline & production book</h1><p>Create your D-Day timeline & production book, share them with every vendor without requiring an account, and keep everyone on the latest version of your wedding timeline.</p><h2>Your D-Day timeline & production book in 5 steps</h2><ol><li>Create the wedding</li><li>Import or add the steps</li><li>Assign the team</li><li>Add the documents</li><li>Share the link</li></ol><p>1-month free trial, no card required · From €16/month or €149/year excluding VAT, unlimited projects</p><h2>Frequently asked questions</h2><h3>Do vendors need to create an account?</h3><p>No. They can view the shared link without an account and filter the timeline by person or role.</p><h3>Does the shared timeline update automatically?</h3><p>Yes. Changes to the timeline, team, documents and general details appear through the shared link without sending a new version.</p><h3>Can we replace our Excel production book?</h3><p>Yes. You can import your steps from Excel, then centralise the D-Day timeline, contacts and documents in Mariable.</p><h3>How many weddings can we manage?</h3><p>Mariable Pro offers unlimited projects, from €16/month or €149/year excluding VAT. A 1-month free trial is available without a card.</p><h3>Does the DJ filter automatically hide everything else?</h3><p>The link opens the full view. Each vendor can then select their name or role to see the steps that concern them.</p></main>", "links": [["/en/pro-solutions", "Discover Mariable Pro"]], "articleAlternates": {"language": "en", "counterpart": "/pro/feuille-de-route-jour-j"}},
  { path: "/comparatif", title: "Organiser son mariage avec ou sans wedding planner | Mariable", description: "Avec ou sans wedding planner, les mêmes outils : déroulé jour J, budget, plan de table. Mariable Couple 29 € au lieu de 59 €, paiement unique par mariage.", h1: "Organiser son mariage : seul, wedding planner ou wedding planner digital ?", links: [["/register-gratuit", "Créer mon compte gratuit"], ["/pro-solutions", "Mariable Pro pour les wedding planners"]] },
  { path: "/conseilsmariage", title: "Conseils mariage - Mariable", description: "Découvrez nos conseils d'experts pour organiser votre mariage. Outils, planning, budget, prestataires - tout pour réussir votre jour J.", h1: "Conseils pour votre mariage", links: [["/en/conseilsmariage", "English version"]], articleAlternates: { language: "fr", counterpart: "/en/conseilsmariage" } },
  { path: "/en/conseilsmariage", title: "Wedding advice & guides for your wedding in France | Mariable", description: "Expert tips and guides to plan your wedding in France: budget, planning, vendors, guests and wedding-day coordination, from the Mariable team.", h1: "Wedding advice & guides", links: [["/conseilsmariage", "Version française"]], articleAlternates: { language: "en", counterpart: "/conseilsmariage" } },
  { path: "/conseils-professionnels", title: "Conseils & guides wedding planners | Mariable Pro", description: "Guides pour wedding planners et coordinatrices : timeline D-Day & production book, logiciel mariage, marketing, Instagram et acquisition de clients.", h1: "Conseils professionnels du mariage", links: [["/pro-solutions", "Logiciel wedding planner"]], articleAlternates: { language: "fr", counterpart: "/en/conseils-professionnels" } },
  { path: "/en/conseils-professionnels", title: "Wedding planner guides & professional advice | Mariable Pro", description: "Guides for wedding planners and coordinators: D-Day timeline & production book, wedding planning software, marketing, Instagram and client acquisition.", h1: "Advice for wedding professionals", links: [["/en/pro-solutions", "Discover Mariable Pro"]], articleAlternates: { language: "en", counterpart: "/conseils-professionnels" } },
  { path: "/fonctionnalites", title: "Fonctionnalités de l'app Mariable – budget, plan de table, jour J", description: "Toutes les fonctionnalités de Mariable : budget détaillé, checklist, plan de table, RSVP en ligne, album photo invités et coordination du jour J.", h1: "Les fonctionnalités de Mariable" },
  { path: "/installer-app", title: "Installer l'application Mariable sur iPhone et Android", description: "Installez Mariable en quelques secondes depuis votre navigateur, sans App Store ni Google Play, sur iPhone, Android ou tablette.", h1: "Installer l'application Mariable" },
  { path: "/prix", title: "Tarifs Mariable – gratuit, 29 € par mariage, Pro 149 €/an", description: "Outils gratuits pour les couples, Premium à 29 € par mariage, Mariable Pro à 149 €/an pour les professionnels avec projets illimités.", h1: "Les tarifs Mariable" },
  { path: "/budget-mariage", title: "Combien coûte vraiment votre mariage ? Simulateur – Mariable", description: "Estimez le budget de votre mariage poste par poste avec le simulateur Mariable et comparez vos devis.", h1: "Combien coûte vraiment votre mariage ?" },
  { path: "/contact", title: "Contact & histoire de Mariable", description: "Mariable est née de l'expérience d'une jeune mariée. Contactez Mathilde et découvrez la mission : sublimer le jour J.", h1: "Contactez Mariable" },
  { path: "/guides", title: "Guides mariage à télécharger – Mariable", description: "Guides PDF pour organiser votre mariage : jour J, checklist, témoins, cérémonie laïque et catalogue de prix.", h1: "Les guides Mariable" },
  { path: "/blog", title: "Blog mariage – conseils d'organisation | Mariable", description: "Conseils pour organiser votre mariage : budget, prestataires, cérémonie, jour J et idées.", h1: "Le blog Mariable" },
  { path: "/demo-pro", title: "Démo Mariable Pro – inscription", description: "Demandez une démo de Mariable Pro : 20 minutes de démonstration et 20 minutes de questions. Nous vous recontactons pour fixer une date qui vous convient.", h1: "Découvrez l'appli Jour J en direct", links: [["/pro-solutions", "Logiciel wedding planner"]] },
  { path: "/demo", title: "Démo vidéo Mariable – couples et wedding planners", description: "Découvrez Mariable en vidéo : une démo pour les couples en français et une démo pour les wedding planners en anglais.", h1: "Mariable en action", links: [["/pro-solutions", "Logiciel wedding planner"]] },
  { path: "/pro/alternative-mariages-net", title: "Alternative à Mariages.net pour wedding planners – Mariable Pro", description: "Une alternative à Mariages.net pour les pros du mariage : un outil de coordination jour J et une visibilité auprès de couples premium, dans une seule app.", h1: "L'alternative à Mariages.net pour les wedding planners", links: [["/pro-solutions", "Logiciel wedding planner"], ["/register-gratuit?type=pro", "Essayer gratuitement"]] },
  { path: "/contact/faq", title: "FAQ Mariable – questions fréquentes", description: "Réponses aux questions fréquentes sur Mariable : outils gratuits, Mariable Couple, Mariable Pro, partage du jour J et données.", h1: "Questions fréquentes" },
  { path: "/pro/ia-organisation-mariage", title: "IA organisation mariage : le Playbook IA du Wedding Planner", description: "Livre blanc gratuit : comment les wedding planners gagnent 2 à 4 h par semaine avec l'IA. Méthode en 4 étapes, 6 cas d'usage et 11 prompts offerts.", h1: "Le Playbook IA du Wedding Planner", links: [["/pro-solutions", "Logiciel wedding planner"]] },
];

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");


const LOT_THREE = ['duo-photographe-videaste-mariage', 'animations-mariage-tendances-2027', 'faut-il-aller-salon-du-mariage', 'salons-du-mariage-2027', 'wedding-photographer-videographer-duo', 'wedding-entertainment-ideas-2027', 'should-you-go-to-a-wedding-fair', 'wedding-fairs-france-2027', 'cadeau-noel-futurs-maries', 'cadeau-noel-future-mariee', 'cadeau-noel-futur-marie', 'christmas-gifts-for-engaged-couples', 'christmas-gifts-for-the-bride-to-be', 'christmas-gifts-for-the-groom-to-be'];

const blogBase = (post: any) => `${post.translation_of ? '/en' : ''}${post.audience === 'pro' ? '/conseils-professionnels' : '/conseilsmariage'}`;

const resolvePage = async (pagePath: string): Promise<PageHead | null> => {
  const article = pagePath.match(/^(?:\/en)?\/(?:conseilsmariage|conseils-professionnels)\/([^/]+)$/);
  if (article) {
    const slug = article[1] ?? '';
    const posts = await fetchRows("blog_posts", `select=*&status=eq.published&slug=eq.${encodeURIComponent(slug)}&limit=1`);
    const post = posts[0];
    // L'adresse doit être celle de l'article (langue + audience), sinon pas de balises dédiées.
    if (!post || `${blogBase(post)}/${post.slug}` !== pagePath) return null;
    const page = buildArticlePage(post, BLOG_PUBLICATION_NOV_2026.find((a) => a.slug === post.slug));
    if (LOT_THREE.includes(post.slug) || post.audience === "pro") {
      const filter = post.translation_of ? `id=eq.${post.translation_of}` : `translation_of=eq.${post.id}`;
      const counterpart = (await fetchRows("blog_posts", `select=slug,translation_of&status=eq.published&${filter}&limit=1`))[0];
      if (counterpart) page.articleAlternates = { language: post.language, counterpart: `${counterpart.translation_of ? '/en' : ''}${post.audience === 'pro' ? '/conseils-professionnels' : '/conseilsmariage'}/${counterpart.slug}`, image: post.background_image_url };
    }
    return page;
  }
  const vendor = pagePath.match(/^\/prestataire\/([^/]+)$/);
  if (vendor) {
    const rows = await fetchRows("prestataires_rows", `select=*&visible=eq.true&slug=eq.${encodeURIComponent(vendor[1] ?? '')}&limit=1`);
    const v = rows[0];
    return v && v.slug && v.nom ? buildVendorPage(v) : null;
  }
  const known = PAGES.find((p) => p.path === pagePath && !p.path.startsWith("/conseilsmariage/"));
  if (known) {
    const crumbs: object[] = known.path === "/" ? [] : [breadcrumb([["Accueil", "/"], [known.h1, known.path]])];
    const org = known.path === "/" ? [ORGANIZATION, SOFTWARE] : known.path === "/pro-solutions" || known.path === "/en/pro-solutions" ? [ORGANIZATION, SOFTWARE_PRO] : [];
    const page: PageHead = { ...known, jsonLd: [...org, ...crumbs] };
    // Liens vers les articles de la langue de chaque liste Pro, visibles sans JavaScript.
    if (page.path === "/conseils-professionnels" || page.path === "/en/conseils-professionnels") {
      const language = page.path.startsWith("/en/") ? "en" : "fr";
      const posts = await fetchRows("blog_posts", `select=slug,title,translation_of&status=eq.published&audience=eq.pro&language=eq.${language}&limit=1000`);
      page.links = [...(page.links ?? []), ...posts.filter((post) => post.slug).map((post) => [`${post.translation_of ? '/en' : ''}/conseils-professionnels/${post.slug}`, post.title] as [string, string])];
    }
    return page;
  }
  // Pages statiques du sitemap sans entrée dédiée : au minimum title et canonical propres.
  if (staticPages.some((p) => p.url === pagePath)) {
    const label = humanize(pagePath);
    return { path: pagePath, title: `${label} | Mariable`, description: `${label} – Mariable, la plateforme d'organisation et de coordination de mariage. Avec ou sans wedding planner, les mêmes outils.`, h1: label, jsonLd: [breadcrumb([["Accueil", "/"], [label, pagePath]])] };
  }
  return null;
};

export type SeoPage = {
  title: string;
  description: string;
  url: string;
  ogType: string;
  ogImage: string;
  /** Langue de la page quand elle a une version traduite ; sinon français. */
  lang: string;
  alternates: { hreflang: string; href: string }[];
  jsonLd: string[];
  /** Contenu texte servi avant le chargement de l'application (absent pour l'accueil). */
  bodyHtml: string | null;
};

const buildBody = (page: PageHead) => {
  const links = (page.links ?? []).map(([href, label]) => `<li><a href="${href}">${escapeHtml(label)}</a></li>`).join("");
  if (page.bodyHtml) return `${page.bodyHtml}${page.path === "/pro/feuille-de-route-jour-j" || page.path === "/en/pro/wedding-day-timeline" ? `<nav><ul>${links}</ul></nav>` : ""}`;
  return `<main><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.description)}</p>${links ? `<ul>${links}</ul>` : ""}</main>`;
};

const toSeoPage = (page: PageHead): SeoPage => {
  const url = `${SITE_URL}${page.path === "/" ? "/" : page.path}`;
  const alt = page.articleAlternates;
  return {
    title: page.title,
    description: page.description,
    url,
    ogType: page.path === "/" ? "website" : page.ogType ?? "website",
    ogImage: alt?.image || `${SITE_URL}/og-image.jpg`,
    lang: alt?.language ?? "fr",
    alternates: alt ? [
      { hreflang: alt.language, href: url },
      { hreflang: alt.language === 'en' ? 'fr' : 'en', href: `${SITE_URL}${alt.counterpart}` },
      { hreflang: 'x-default', href: alt.language === 'en' ? SITE_URL + alt.counterpart : url },
    ] : [],
    jsonLd: (page.jsonLd ?? []).map((data) => JSON.stringify(data).replace(/</g, "\\u003c")),
    // Accueil : pas de contenu texte de repli, comme avant.
    bodyHtml: page.path === "/" ? null : buildBody(page),
  };
};

// Petit cache mémoire par instance serveur : évite une requête base par visite d'une même page.
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { at: number; value: SeoPage | null }>();

export const getSeoPage = async (rawPath: string): Promise<SeoPage | null> => {
  const pagePath = rawPath.length > 1 ? rawPath.replace(/\/+$/, "") : "/";
  const hit = cache.get(pagePath);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
  try {
    const page = await resolvePage(pagePath);
    const value = page ? toSeoPage(page) : null;
    if (cache.size > 2000) cache.clear();
    cache.set(pagePath, { at: Date.now(), value });
    return value;
  } catch (error) {
    console.error("❌ getSeoPage failed:", pagePath, error);
    return null;
  }
};
