import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "@/lib/router-compat";
import { ArrowRight, Download, Link2, RefreshCw, UserCheck } from "lucide-react";
import PremiumHeader from "@/components/home/PremiumHeader";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import JourJInteractiveDemo from "@/components/pro/JourJInteractiveDemo";

const PAGE_PATH = "/pro/feuille-de-route-jour-j";
const ENGLISH_PAGE_PATH = "/en/pro/wedding-day-timeline";

const ProFeuilleRouteJourJ = ({ englishPage = false }: { englishPage?: boolean }) => {
  const { i18n } = useTranslation("proRoadmap");
  const navigate = useNavigate();
  const language = englishPage ? "en" : "fr";
  const t = i18n.getFixedT(language, "proRoadmap");
  const initialized = useRef(false);
  const siteLanguage = i18n.language?.startsWith("en") ? "en" : "fr";
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      i18n.changeLanguage(language);
      return;
    }
    if (siteLanguage !== language) navigate(siteLanguage === "en" ? ENGLISH_PAGE_PATH : PAGE_PATH);
  }, [language, siteLanguage, navigate, i18n]);
  const pagePath = englishPage ? ENGLISH_PAGE_PATH : PAGE_PATH;
  const proPath = englishPage ? "/en/pro-solutions" : "/pro-solutions";
  const FAQ = t("faq", { returnObjects: true }) as [string, string][];
  const title = t("title");
  const description = t("description");

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t("serviceName"),
    serviceType: t("serviceType"),
    provider: { "@type": "Organization", name: "Mariable", url: "https://mariable.fr" },
    offers: { "@type": "Offer", price: "149", priceCurrency: "EUR", url: `https://mariable.fr${proPath}`, description: t("price") },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
  };

  return (
    <>
      <SEO
        title={t("seoTitle")}
        description={t("seoDescription")}
        canonical={pagePath}
        keywords={t("keywords")}
      >
        <link rel="alternate" hrefLang="fr" href={`https://mariable.fr${PAGE_PATH}`} />
        <link rel="alternate" hrefLang="en" href={`https://mariable.fr${ENGLISH_PAGE_PATH}`} />
        <link rel="alternate" hrefLang="x-default" href={`https://mariable.fr${PAGE_PATH}`} />
        <script type="application/ld+json">{JSON.stringify(serviceSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </SEO>
      <PremiumHeader />
      <main className="page-content bg-background text-editorial-noir">
        <div className="bg-editorial-beige/30 px-4 pt-6">
          <Link to={proPath} className="mx-auto flex min-h-11 max-w-6xl items-center gap-2 text-sm text-editorial-noir/70 hover:text-editorial-olive">
            <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" /> {t("back")}
          </Link>
        </div>
        <section className="bg-editorial-beige/30 px-4 pb-16 pt-6 md:pb-24 md:pt-12">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-editorial-olive">{t("eyebrow")}</p>
              <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">{title}</h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-editorial-noir/75">{description}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild className="min-h-12 rounded-none bg-editorial-noir px-7 text-primary-foreground hover:bg-editorial-olive">
                  <Link to="/register-gratuit?type=pro">{t("try")} <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
                <Button asChild variant="outline" className="min-h-12 rounded-none border-editorial-noir bg-transparent px-7">
                  <a href="#demo">{t("example")}</a>
                </Button>
              </div>
              <p className="mt-4 text-sm text-editorial-noir/60">{t("price")}</p>
            </div>
            <div id="demo"><JourJInteractiveDemo isEnglish={englishPage} /></div>
          </div>
        </section>

        <section className="px-4 py-20">
          <div className="mx-auto max-w-5xl">
            <p className="mb-3 text-sm font-medium text-editorial-olive">{t("problemEyebrow")}</p>
            <h2 className="max-w-3xl text-3xl md:text-4xl">{t("problemTitle")}</h2>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-editorial-noir/70">{t("problemText")}</p>
            <div className="mt-12 grid gap-px bg-editorial-noir/15 md:grid-cols-3">
              {[
                [Link2, t("linkTitle"), t("linkText")],
                [UserCheck, t("accountTitle"), t("accountText")],
                [RefreshCw, t("liveTitle"), t("liveText")],
              ].map(([Icon, heading, copy]) => {
                const FeatureIcon = Icon as typeof Link2;
                return <div key={String(heading)} className="bg-background p-7"><FeatureIcon className="mb-5 h-6 w-6 text-editorial-olive" /><h3 className="text-xl">{String(heading)}</h3><p className="mt-3 text-sm leading-relaxed text-editorial-noir/65">{String(copy)}</p></div>;
              })}
            </div>
          </div>
        </section>

        <section className="bg-editorial-olive px-4 py-20 text-primary-foreground">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-3xl md:text-4xl">{t("stepsTitle")}</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-5">
              {(t("steps", { returnObjects: true }) as string[]).map((step, index) => (
                <li key={step} className="border-t border-primary-foreground/35 pt-5"><span className="text-sm opacity-70">0{index + 1}</span><p className="mt-2 font-serif text-lg">{step}</p></li>
              ))}
            </ol>
            <Button asChild variant="secondary" className="mt-10 rounded-none">
              <a href="/assets/modele-feuille-route-mariage.xlsx" download><Download className="mr-2 h-4 w-4" /> {t("download")}</a>
            </Button>
          </div>
        </section>

        <section className="px-4 py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-3xl md:text-4xl">{t("rolesTitle")}</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              {[
                [t("planner"), t("plannerText")],
                [t("coordinator"), t("coordinatorText")],
                [t("venue"), t("venueText")],
                [t("agency"), t("agencyText")],
              ].map(([heading, copy]) => <article key={heading} className="border-l-2 border-editorial-olive pl-6"><h3 className="text-2xl">{heading}</h3><p className="mt-3 leading-relaxed text-editorial-noir/70">{copy}</p></article>)}
            </div>
          </div>
        </section>

        <section className="bg-editorial-beige/30 px-4 py-20">
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-10 md:grid-cols-2">
              <div><p className="text-sm text-editorial-olive">{t("ecosystem")}</p><h2 className="mt-3 text-3xl">{t("ecosystemTitle")}</h2><p className="mt-5 leading-relaxed text-editorial-noir/70">{t("ecosystemText")}</p><Button asChild variant="link" className="mt-4 h-auto rounded-none p-0 text-editorial-olive"><Link to={proPath}>{t("discover")} <ArrowRight className="ml-2 h-4 w-4" /></Link></Button></div>
              <div><h2 className="text-3xl">{t("whyTitle")}</h2><p className="mt-5 leading-relaxed text-editorial-noir/70">{t("whyText")}</p></div>
            </div>
          </div>
        </section>

        <section className="px-4 py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-3xl md:text-4xl">{t("further")}</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {[
                [t("softwareLink"), proPath],
                [t("excelLink"), englishPage ? "/en/conseils-professionnels/excel-alternative-wedding-day-timeline-app" : "/conseils-professionnels/alternative-excel-deroule-mariage"],
                [t("compareLink"), englishPage ? "/en/conseils-professionnels/best-wedding-planner-software-2026" : "/conseils-professionnels/logiciel-wedding-planner"],
                [t("aiLink"), "/pro/ia-organisation-mariage"],
                [t("coordinationLink"), englishPage ? "/en/conseils-professionnels/wedding-day-coordination-guide-en" : "/conseils-professionnels/coordination-jour-j"],
                [t("venueLink"), englishPage ? "/en/conseils-professionnels/wedding-venues-centralise-timelines" : "/conseils-professionnels/lieux-reception"],
              ].map(([label, href = ""]) => <Link key={href} to={href} className="flex items-center justify-between border border-editorial-noir/15 p-5 transition-colors hover:border-editorial-olive"><span>{label}</span><ArrowRight className="h-4 w-4" /></Link>)}
            </div>
          </div>
        </section>

        <section className="bg-editorial-noir px-4 py-20 text-primary-foreground">
          <div className="mx-auto max-w-3xl text-center"><h2 className="text-3xl md:text-5xl">{t("finalTitle")}</h2><p className="mx-auto mt-5 max-w-2xl opacity-75">{t("finalText")}</p><Button asChild className="mt-8 min-h-12 rounded-none bg-editorial-olive px-8 text-primary-foreground hover:bg-editorial-olive/90"><Link to="/register-gratuit?type=pro">{t("create")} <ArrowRight className="ml-2 h-4 w-4" /></Link></Button></div>
        </section>

        <section className="px-4 py-20">
          <div className="mx-auto max-w-3xl"><h2 className="text-3xl">{t("faqTitle")}</h2><div className="mt-8 divide-y divide-editorial-noir/15">{FAQ.map(([question, answer]) => <details key={question} className="group py-5"><summary className="cursor-pointer list-none font-serif text-xl">{question}</summary><p className="mt-3 leading-relaxed text-editorial-noir/70">{answer}</p></details>)}</div></div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default ProFeuilleRouteJourJ;