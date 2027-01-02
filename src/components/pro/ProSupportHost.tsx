import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from '@/lib/router-compat';
import ProTutorialModal, { PRO_TUTORIAL_EVENT, PRO_HELP_EVENT } from './ProTutorialModal';
import ProOnboardingWelcome, { PRO_WELCOME_EVENT } from './ProOnboardingWelcome';
import { ProblemModal } from '@/components/support/ProblemModal';

export const openProTutorial = () => window.dispatchEvent(new Event(PRO_TUTORIAL_EVENT));
export const openProHelp = () => window.dispatchEvent(new Event(PRO_HELP_EVENT));

/** Monté une fois dans l'espace pro : tutoriel (auto à la 1re visite) + aide Mathilde/Calendly. */
const ProSupportHost: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  useEffect(() => {
    // Le tutoriel ne s'ouvre plus automatiquement en fenêtre.
    // Le guide complet est une page ; seul le tutoriel du carnet d'adresses reste en fenêtre
    const handleTutorial = () => {
      if (window.location.pathname === '/pro/carnet-adresses') setTutorialOpen(true);
      else navigate('/pro/tutoriels');
    };
    const handleHelp = () => setHelpOpen(true);
    const handleWelcome = () => setWelcomeOpen(true);
    window.addEventListener(PRO_WELCOME_EVENT, handleWelcome);
    window.addEventListener(PRO_TUTORIAL_EVENT, handleTutorial);
    window.addEventListener(PRO_HELP_EVENT, handleHelp);
    return () => {
      window.removeEventListener(PRO_TUTORIAL_EVENT, handleTutorial);
      window.removeEventListener(PRO_HELP_EVENT, handleHelp);
      window.removeEventListener(PRO_WELCOME_EVENT, handleWelcome);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <ProOnboardingWelcome forced={welcomeOpen} onClose={() => setWelcomeOpen(false)} />
      <ProTutorialModal open={tutorialOpen} onOpenChange={setTutorialOpen} addressBook={pathname === '/pro/carnet-adresses'} />
      <ProblemModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} showCalendly showWhatsApp />
    </>
  );
};

export default ProSupportHost;
