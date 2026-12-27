import React from 'react';
import { Link } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { BookUser, GraduationCap, LifeBuoy, MessageCircle } from 'lucide-react';
import { buildProSupportWhatsAppUrl } from '@/lib/proSupportContact';
import { Button } from '@/components/ui/button';
import { openProHelp } from './ProSupportHost';

/** Raccourcis visibles en haut des pages pro (utiles surtout sur mobile, sans barre latérale). */
const ProQuickActions: React.FC<{ showAddressBook?: boolean }> = ({ showAddressBook = true }) => {
  const { t, i18n } = useTranslation('pro');
  const isEnglish = i18n.language?.startsWith('en');
  return (
    <div className="flex flex-wrap gap-2">
      {showAddressBook && (
        <Button asChild variant="outline" size="sm" className="rounded-none min-h-[40px]">
          <Link to="/pro/carnet-adresses"><BookUser className="h-4 w-4 mr-1.5" />{t('nav.addressBook')}</Link>
        </Button>
      )}
      <Button asChild variant="outline" size="sm" className="rounded-none min-h-[40px]">
        <Link to="/pro/tutoriels"><GraduationCap className="h-4 w-4 mr-1.5" />{t('nav.tutorial')}</Link>
      </Button>
      <Button variant="outline" size="sm" className="rounded-none min-h-[40px]" onClick={openProHelp}>
        <LifeBuoy className="h-4 w-4 mr-1.5" />{t('nav.help')}
      </Button>
      <Button asChild size="sm" className="rounded-none min-h-[40px]">
        <a href={buildProSupportWhatsAppUrl(isEnglish ? 'Hello Mathilde, I have a question about my Mariable pro space.' : 'Bonjour Mathilde, j’ai une question sur mon espace pro Mariable.')} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="h-4 w-4 mr-1.5" aria-hidden="true" />{isEnglish ? 'WhatsApp support' : 'Support WhatsApp'}
        </a>
      </Button>
    </div>
  );
};

export default ProQuickActions;
