import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GuestWorkflowTipProps {
  currentModule: 'guests' | 'seating' | 'accommodations';
  className?: string;
}

// Conseil de parcours commun aux modules Invités, Plan de table et Hébergement : la liste d'invités est le point de départ
const GuestWorkflowTip: React.FC<GuestWorkflowTipProps> = ({ currentModule, className }) => {
  const { i18n } = useTranslation();
  const isEnglish = i18n.language?.startsWith('en');
  const guestListLink = (
    <Link to="/dashboard/rsvp" className="font-medium text-wedding-olive underline underline-offset-2">
      {isEnglish ? 'Guests' : 'Invités'}
    </Link>
  );

  return (
    <div role="note" className={cn('flex gap-3 border border-wedding-olive/40 bg-wedding-olive/5 p-4 text-sm', className)}>
      <Lightbulb className="h-5 w-5 shrink-0 text-wedding-olive mt-0.5" aria-hidden="true" />
      {currentModule === 'guests' ? (
        <p>
          <strong>{isEnglish ? 'Start here.' : 'Commencez ici.'}</strong>{' '}
          {isEnglish
            ? 'Import your full guest list first, with three separate columns: dietary requirements, notes and accommodation. Your guests are then ready in the seating plan and in accommodations, with no double entry.'
            : 'Importez d’abord votre liste complète, avec trois colonnes distinctes : régime alimentaire, notes et hébergement. Vos invités sont ensuite disponibles dans le plan de table et l’hébergement, sans double saisie.'}
        </p>
      ) : (
        <p>
          <strong>{isEnglish ? 'Tip:' : 'Conseil :'}</strong>{' '}
          {isEnglish ? 'start by importing your full list in ' : 'commencez par importer votre liste complète dans '}
          {guestListLink}
          {currentModule === 'seating'
            ? (isEnglish
              ? '. Your guests arrive here automatically with their dietary requirements. A file imported here is also added to the guest list, without duplicates, but with names only.'
              : '. Vos invités arrivent ici automatiquement avec leur régime alimentaire. Un fichier importé ici rejoint aussi la liste d’invités, sans doublon, mais avec les noms seulement.')
            : (isEnglish
              ? '. You can then place them in a lodging in one click, and see who asked for accommodation.'
              : '. Vous pourrez ensuite les placer dans un logement en un clic, et voir qui a demandé un hébergement.')}
        </p>
      )}
    </div>
  );
};

export default GuestWorkflowTip;
