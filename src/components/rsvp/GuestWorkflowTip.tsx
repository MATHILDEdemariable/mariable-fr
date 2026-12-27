import React from 'react';
import { Link } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

type GuestWorkflowModule = 'guests' | 'seating' | 'accommodations';

interface GuestWorkflowTipProps {
  currentModule: GuestWorkflowModule;
  className?: string;
}

// Un seul texte pour le bandeau et l'info-bulle : la liste d'invités est le point de départ
const getGuestWorkflowTipText = (currentModule: GuestWorkflowModule, isEnglish: boolean) => {
  if (currentModule === 'guests') {
    return {
      lead: isEnglish ? 'Start here.' : 'Commencez ici.',
      beforeLink: isEnglish
        ? 'Import your full guest list first, with three separate columns: dietary requirements, notes and accommodation. Your guests are then ready in the seating plan and in accommodations, with no double entry.'
        : 'Importez d’abord votre liste complète, avec trois colonnes distinctes : régime alimentaire, notes et hébergement. Vos invités sont ensuite disponibles dans le plan de table et l’hébergement, sans double saisie.',
      linkLabel: '',
      afterLink: '',
    };
  }
  return {
    lead: isEnglish ? 'Tip:' : 'Conseil :',
    beforeLink: isEnglish ? 'start by importing your full list in ' : 'commencez par importer votre liste complète dans ',
    linkLabel: isEnglish ? 'Guests' : 'Invités',
    afterLink: currentModule === 'seating'
      ? (isEnglish
        ? '. Your guests arrive here automatically with their dietary requirements. A file imported here is also added to the guest list, without duplicates, but with names only.'
        : '. Vos invités arrivent ici automatiquement avec leur régime alimentaire. Un fichier importé ici rejoint aussi la liste d’invités, sans doublon, mais avec les noms seulement.')
      : (isEnglish
        ? '. You can then place them in a lodging in one click, and see who asked for accommodation.'
        : '. Vous pourrez ensuite les placer dans un logement en un clic, et voir qui a demandé un hébergement.'),
  };
};

// Conseil de parcours commun aux modules Invités, Plan de table et Hébergement
const GuestWorkflowTip: React.FC<GuestWorkflowTipProps> = ({ currentModule, className }) => {
  const { i18n } = useTranslation();
  const tipText = getGuestWorkflowTipText(currentModule, !!i18n.language?.startsWith('en'));

  return (
    <div role="note" className={cn('flex gap-3 border border-wedding-olive/40 bg-wedding-olive/5 p-4 text-sm', className)}>
      <Lightbulb className="h-5 w-5 shrink-0 text-wedding-olive mt-0.5" aria-hidden="true" />
      <p>
        <strong>{tipText.lead}</strong>{' '}
        {tipText.beforeLink}
        {tipText.linkLabel && (
          <Link to="/dashboard/rsvp" className="font-medium text-wedding-olive underline underline-offset-2">
            {tipText.linkLabel}
          </Link>
        )}
        {tipText.afterLink}
      </p>
    </div>
  );
};

// Même conseil affiché au survol (ou au focus clavier) d'un bouton d'import
export const GuestImportHint: React.FC<{ currentModule: GuestWorkflowModule; children: React.ReactElement }> = ({ currentModule, children }) => {
  const { i18n } = useTranslation();
  const tipText = getGuestWorkflowTipText(currentModule, !!i18n.language?.startsWith('en'));

  return (
    <Tooltip delayDuration={150}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className="max-w-xs rounded-none text-sm leading-snug">
        <strong>{tipText.lead}</strong> {tipText.beforeLink}{tipText.linkLabel}{tipText.afterLink}
      </TooltipContent>
    </Tooltip>
  );
};

export default GuestWorkflowTip;
