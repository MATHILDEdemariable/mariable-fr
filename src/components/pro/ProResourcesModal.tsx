import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Calculator, CalendarClock, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ProResourcesModalProps {
  isEnglish?: boolean;
  variant?: "outline" | "link";
}

// Fenêtre « Ressources pros gratuites » : met en avant les contenus B2B (playbook IA, simulateur, feuille de route).
const RESOURCES = {
  fr: {
    trigger: "Ressources pros gratuites",
    eyebrow: "Mariable Pro · Ressources gratuites",
    title: "Outils et guides pour wedding planners",
    intro: "Des contenus en accès libre, sans créer de compte.",
    trial: "Envie de tester l'application complète ? 1 mois d'essai offert, sans carte bancaire.",
    trialCta: "Essayer gratuitement",
    items: [
      { icon: BookOpen, eyebrow: "Livre blanc gratuit", title: "Le Playbook IA du Wedding Planner", text: "Méthode en 4 étapes, 6 cas d'usage et 11 prompts offerts pour gagner 2 à 4 h par semaine.", to: "/pro/ia-organisation-mariage", cta: "Lire le playbook" },
      { icon: Calculator, eyebrow: "Outil interactif", title: "Simulateur de temps gagné", text: "Comparez Drive, Excel et WhatsApp, ChatGPT seul et Mariable Pro, mariage par mariage.", to: "/simulateur-temps-wedding-planner", cta: "Lancer le simulateur" },
      { icon: CalendarClock, eyebrow: "Jour J", title: "Timeline D-Day partagée par lien", text: "Un seul lien toujours à jour pour tous vos prestataires, sans compte à créer.", to: "/pro/feuille-de-route-jour-j", cta: "Voir l'exemple" },
    ],
  },
  en: {
    trigger: "Free resources for planners",
    eyebrow: "Mariable Pro · Free resources",
    title: "Tools and guides for wedding planners",
    intro: "Open-access content, no account needed.",
    trial: "Want to try the full app? 1-month free trial, no credit card.",
    trialCta: "Start the free trial",
    items: [
      { icon: BookOpen, eyebrow: "Free white paper", title: "The Wedding Planner AI Playbook", text: "A 4-step method, 6 use cases and 11 ready-to-use prompts to save 2 to 4 hours a week.", to: "/pro/ia-organisation-mariage", cta: "Read the playbook" },
      { icon: Calculator, eyebrow: "Interactive tool", title: "Time-savings simulator", text: "Compare Drive, Excel and WhatsApp, ChatGPT alone and Mariable Pro, wedding by wedding.", to: "/simulateur-temps-wedding-planner", cta: "Run the simulator" },
      { icon: CalendarClock, eyebrow: "Wedding day", title: "D-Day timeline shared by link", text: "One always up-to-date link for every vendor, with no account to create.", to: "/pro/feuille-de-route-jour-j", cta: "See the example" },
    ],
  },
};

const ProResourcesModal = ({ isEnglish = false, variant = "outline" }: ProResourcesModalProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const text = isEnglish ? RESOURCES.en : RESOURCES.fr;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant={variant}
          className={variant === "link"
            ? "h-auto min-h-11 gap-2 whitespace-normal px-0 text-editorial-olive"
            : "min-h-12 gap-2 rounded-none border-editorial-noir bg-transparent px-7"}>
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          {text.trigger}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-none bg-background p-6 text-editorial-noir sm:rounded-none sm:p-8">
        <DialogHeader className="text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-editorial-olive">{text.eyebrow}</p>
          <DialogTitle className="mt-2 font-serif text-2xl font-normal sm:text-3xl">{text.title}</DialogTitle>
          <DialogDescription className="text-sm text-editorial-noir/70">{text.intro}</DialogDescription>
        </DialogHeader>
        <ul className="mt-2 divide-y divide-editorial-noir/15 border-y border-editorial-noir/15">
          {text.items.map(({ icon: Icon, eyebrow, title, text: description, to, cta }) => (
            <li key={to}>
              <Link to={to} onClick={() => setIsOpen(false)} className="group flex min-h-11 items-start gap-4 py-4 hover:bg-editorial-beige/40 sm:px-3">
                <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center border border-editorial-olive/40 text-editorial-olive"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold uppercase tracking-widest text-editorial-olive">{eyebrow}</span>
                  <span className="mt-1 block font-serif text-lg">{title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-editorial-noir/70">{description}</span>
                  <span className="mt-2 inline-flex items-center gap-1.5 text-sm underline-offset-4 group-hover:underline">{cta}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-editorial-noir/70">{text.trial}</p>
          <Button asChild className="min-h-12 shrink-0 rounded-none bg-editorial-olive px-6 text-primary-foreground hover:bg-editorial-noir">
            <Link to="/register-gratuit?type=pro" onClick={() => setIsOpen(false)}>{text.trialCta}</Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProResourcesModal;
