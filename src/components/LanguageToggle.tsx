import React from 'react';
import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface LanguageToggleProps {
  variant?: 'light' | 'dark';
  className?: string;
  preferenceKey?: string;
}

/** Sélecteur de langue visible et utilisable au clavier, sur fond clair ou en surimpression. */
const LanguageToggle: React.FC<LanguageToggleProps> = ({ variant = 'dark', className, preferenceKey }) => {
  const { i18n, t } = useTranslation('common');
  const current = i18n.language?.startsWith('en') ? 'en' : 'fr';

  const setLang = (language: 'fr' | 'en') => {
    if (language === current) return;
    try {
      window.localStorage.setItem('mariable_lang', language);
      if (preferenceKey) window.localStorage.setItem(preferenceKey, language);
    } catch (error) {
      console.error('❌ LanguageToggle: langue non mémorisée', error);
    }
    document.documentElement.lang = language;
    i18n.changeLanguage(language);
  };

  return (
    <div
      className={cn(
        'flex min-h-11 items-center border p-0.5',
        variant === 'light' ? 'border-primary-foreground/30 bg-primary-foreground/10' : 'border-editorial-noir/15 bg-editorial-beige/70',
        className,
      )}
      role="group"
      aria-label={t('language.label')}
    >
      <Globe className={cn('ml-2 h-3.5 w-3.5 shrink-0', variant === 'light' ? 'text-primary-foreground/70' : 'text-editorial-noir/50')} strokeWidth={1.25} aria-hidden="true" />
      {(['fr', 'en'] as const).map((language) => {
        const isActive = current === language;
        return (
          <button
            key={language}
            type="button"
            onClick={() => setLang(language)}
            aria-label={t('language.switchTo', { lang: language === 'fr' ? 'Français' : 'English' })}
            aria-pressed={isActive}
            className={cn(
              'min-h-9 min-w-9 px-1.5 text-[11px] uppercase tracking-[0.12em] transition-colors',
              isActive
                ? variant === 'light' ? 'bg-primary-foreground font-semibold text-editorial-noir' : 'bg-editorial-noir font-semibold text-primary-foreground'
                : variant === 'light' ? 'text-primary-foreground/70 hover:text-primary-foreground' : 'text-editorial-noir/55 hover:text-editorial-noir',
            )}
          >
            {t(`language.${language}`)}
          </button>
        );
      })}
    </div>
  );
};

export default LanguageToggle;
