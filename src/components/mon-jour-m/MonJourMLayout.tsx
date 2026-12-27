
import React from 'react';
import { Link, useLocation } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Calendar, Users, FileText, Lightbulb, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SharePublicButton from './SharePublicButton';
import LanguageToggle from '@/components/LanguageToggle';
import { useWedding } from '@/contexts/WeddingContext';

interface MonJourMLayoutProps {
  children?: React.ReactNode;
  coordinationId?: string;
}

const MonJourMLayout: React.FC<MonJourMLayoutProps> = ({ children, coordinationId }) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const { t, i18n } = useTranslation('monJourM');
  const { isWeddingCollaborator, currentWedding } = useWedding();
  const isEnglish = i18n.language?.startsWith('en');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-3 sm:py-4 gap-2">
            <div className="flex items-center space-x-2 sm:space-x-4 min-w-0 flex-1">
              <Button variant="ghost" size="sm" asChild className="shrink-0">
                <Link to="/dashboard" className="flex items-center gap-1 sm:gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('layout.backToDashboard')}</span>
                  <span className="sm:hidden">{t('layout.back')}</span>
                </Link>
              </Button>
              <div className="h-6 w-px bg-gray-300 hidden sm:block" />
              <h1 className="text-lg sm:text-2xl font-semibold text-gray-900 truncate">{t('layout.title')}</h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <LanguageToggle />
              {!isWeddingCollaborator && coordinationId && currentPath.includes('/planning') && (
                <SharePublicButton coordinationId={coordinationId} />
              )}
            </div>
          </div>

          {!isWeddingCollaborator && currentWedding && (
            <div className="py-3 border-t border-gray-100">
              <h2 className="font-serif text-xl text-wedding-black">{currentWedding.title}</h2>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-700">
                {currentWedding.wedding_date && <span>{new Date(`${currentWedding.wedding_date}T12:00:00`).toLocaleDateString(isEnglish ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>}
                {currentWedding.wedding_location && <span>{currentWedding.wedding_location}</span>}
                {currentWedding.guest_count != null && <span>{currentWedding.guest_count} {isEnglish ? 'guests' : 'invités'}</span>}
              </div>
            </div>
          )}
          {!isWeddingCollaborator && <div className="hidden md:block mt-2 sm:mt-4 pb-3 sm:pb-4">
            <div className="bg-gray-100 rounded-lg p-1">
              <div className="grid grid-cols-4 gap-1 max-w-3xl">
                <Link 
                  to="/mon-jour-m/equipe" 
                  className={`flex flex-col items-center justify-center gap-1 sm:gap-2 rounded-md py-2 sm:py-2.5 px-1 sm:px-3 text-xs sm:text-sm min-h-[50px] sm:min-h-[44px] touch-manipulation transition-all duration-200 ${
                    currentPath.includes('/equipe') 
                      ? 'bg-wedding-olive text-white shadow-xs' 
                      : 'text-gray-600 hover:bg-white hover:text-wedding-olive'
                  }`}
                >
                  <Users className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
                  <span className="text-center leading-tight font-medium">{t('layout.tabs.team')}</span>
                </Link>
                <Link 
                  to="/mon-jour-m/planning" 
                  className={`flex flex-col items-center justify-center gap-1 sm:gap-2 rounded-md py-2 sm:py-2.5 px-1 sm:px-3 text-xs sm:text-sm min-h-[50px] sm:min-h-[44px] touch-manipulation transition-all duration-200 ${
                    currentPath.includes('/planning') 
                      ? 'bg-wedding-olive text-white shadow-xs' 
                      : 'text-gray-600 hover:bg-white hover:text-wedding-olive'
                  }`}
                >
                  <Calendar className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
                  <span className="text-center leading-tight font-medium">{t('layout.tabs.planning')}</span>
                </Link>
                <Link 
                  to="/mon-jour-m/documents" 
                  className={`flex flex-col items-center justify-center gap-1 sm:gap-2 rounded-md py-2 sm:py-2.5 px-1 sm:px-3 text-xs sm:text-sm min-h-[50px] sm:min-h-[44px] touch-manipulation transition-all duration-200 ${
                    currentPath.includes('/documents') 
                      ? 'bg-wedding-olive text-white shadow-xs' 
                      : 'text-gray-600 hover:bg-white hover:text-wedding-olive'
                  }`}
                >
                  <FileText className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
                  <span className="text-center leading-tight font-medium">{t('layout.tabs.documents')}</span>
                </Link>
                <Link 
                  to="/mon-jour-m/conseils" 
                  className={`flex flex-col items-center justify-center gap-1 sm:gap-2 rounded-md py-2 sm:py-2.5 px-1 sm:px-3 text-xs sm:text-sm min-h-[50px] sm:min-h-[44px] touch-manipulation transition-all duration-200 ${
                    currentPath.includes('/conseils') 
                      ? 'bg-wedding-olive text-white shadow-xs' 
                      : 'text-gray-600 hover:bg-white hover:text-wedding-olive'
                  }`}
                >
                  <Lightbulb className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
                  <span className="text-center leading-tight font-medium">{t('layout.tabs.advice')}</span>
                </Link>
              </div>
            </div>
          </div>}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        {isWeddingCollaborator ? (
          <div role="status" className="border border-border bg-[#F8F5EF] p-5 sm:p-8 text-center">
            <Lock className="h-6 w-6 mx-auto text-wedding-olive" aria-hidden="true" />
            <p className="mt-3 font-serif text-xl">
              {isEnglish ? 'The wedding day cockpit is managed by your wedding planner' : 'Le cockpit Jour J est piloté par votre wedding planner'}
            </p>
            <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">
              {isEnglish
                ? 'Schedule, team and run sheet are prepared by your wedding planner, who will share them with you when they are ready. You keep editing your budget, guests, seating plan, ceremony and documents from your dashboard.'
                : 'Déroulé, équipe et conducteur sont préparés par votre wedding planner, qui vous les partagera une fois prêts. Vous continuez à modifier budget, invités, plan de table, cérémonie et documents depuis votre tableau de bord.'}
            </p>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
};

export default MonJourMLayout;
