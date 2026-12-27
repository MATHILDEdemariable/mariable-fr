import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from '@/lib/router-compat';
import { ArrowRight, Instagram, LogOut, UserRound, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import LanguageToggle from '@/components/LanguageToggle';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

interface Props {
  transparent?: boolean;
  languagePreferenceKey?: string;
}

const FOCUSABLE_ELEMENTS = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const EditorialHeader: React.FC<Props> = ({ transparent = false, languagePreferenceKey }) => {
  const { t, i18n } = useTranslation('refonteJuillet');
  const isEnglish = i18n.language?.startsWith('en');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const menuSections: { title: string; description: string; to: string }[] = [
    { title: 'Wedding Planner', description: t('header.menu.pros.tool'), to: '/pro-solutions' },
    { title: isEnglish ? 'Couples' : 'Futur marié', description: t('header.menu.couples.space'), to: '/organiser-mon-mariage' },
    { title: isEnglish ? 'Mariable Selection' : 'Sélection Mariable', description: t('header.menu.selection.planners'), to: '/professionnelsmariable' },
    { title: isEnglish ? 'Info & contact' : 'Infos & contact', description: t('header.menu.house.contact'), to: '/contact' },
    { title: isAuthenticated ? t('header.account') : t('header.login'), description: isEnglish ? 'Your Mariable space' : 'Votre espace Mariable', to: isAuthenticated ? '/dashboard' : '/login' },
  ];

  const closeMenu = () => setOpen(false);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      setOpen(false);
      navigate('/');
    } catch (error) {
      console.error('❌ EditorialHeader: déconnexion impossible', error);
    }
  };

  useEffect(() => {
    if (!transparent) return;
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [transparent]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (event.key !== 'Tab' || !menuRef.current) return;

      const focusableElements = Array.from(menuRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_ELEMENTS));
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (!firstElement || !lastElement) return;

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus();
    };
  }, [open]);

  const isOverlay = transparent && !scrolled;
  const headerBackground = isOverlay
    ? 'bg-transparent border-transparent'
    : 'bg-background/95 backdrop-blur-xs border-editorial-noir/10';
  const headerText = isOverlay ? 'text-primary-foreground' : 'text-editorial-noir';

  return (
    <>
      <header className={`${transparent ? 'fixed' : 'sticky'} top-0 left-0 right-0 z-40 border-b transition-colors duration-300 ${headerBackground}`}>
        <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-4 md:h-20 md:px-8">
          <Link to="/" className="flex shrink-0 items-center" aria-label="Mariable — Accueil">
            <Logo />
          </Link>

          <nav aria-label={t('header.mainNavigation')} className={`hidden flex-1 items-center justify-center gap-8 lg:flex ${headerText}`}>
            <Link to="/pro-solutions" className="border-b border-transparent py-2 text-xs font-medium uppercase tracking-[0.18em] transition-colors hover:border-current">
              {t('header.nav.planners')}
            </Link>
            <Link to="/organiser-mon-mariage" className="border-b border-transparent py-2 text-xs font-medium uppercase tracking-[0.18em] transition-colors hover:border-current">
              {t('header.nav.couples')}
            </Link>
          </nav>

          <div className={`flex shrink-0 items-center gap-1 sm:gap-3 ${headerText}`}>
            <LanguageToggle variant={isOverlay ? 'light' : 'dark'} {...(languagePreferenceKey !== undefined ? { preferenceKey: languagePreferenceKey } : {})} />
            {isAuthenticated ? (
              <Link to="/dashboard" className="inline-flex min-h-11 items-center gap-2 px-2 text-xs uppercase tracking-[0.15em] transition-opacity hover:opacity-70" aria-label={t('header.account')}>
                <UserRound className="h-4 w-4" strokeWidth={1.25} />
                <span className="hidden xl:inline">{t('header.account')}</span>
              </Link>
            ) : (
              <Link to="/login" className="inline-flex min-h-11 items-center gap-2 px-2 text-xs uppercase tracking-[0.15em] transition-opacity hover:opacity-70" aria-label={t('header.login')}>
                <UserRound className="h-4 w-4" strokeWidth={1.25} />
                <span className="hidden xl:inline">{t('header.login')}</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex min-h-11 items-center gap-3 px-2 text-xs font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-70"
              aria-label={t('header.openMenu')}
              aria-expanded={open}
              aria-controls="editorial-navigation-menu"
            >
              <span className="hidden sm:inline">{t('header.menuLabel')}</span>
              <span className="flex w-7 flex-col items-end gap-[5px]" aria-hidden="true">
                <span className="block h-px w-5 bg-current" />
                <span className="block h-px w-7 bg-current" />
                <span className="block h-px w-4 bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        ref={menuRef}
        id="editorial-navigation-menu"
        className={`fixed inset-0 z-50 bg-editorial-beige text-editorial-noir transition-transform duration-300 ease-out ${open ? 'visible translate-x-0' : 'invisible translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        aria-labelledby="editorial-menu-title"
      >
        <div className="flex h-full flex-col">
          <div className="container mx-auto flex h-16 shrink-0 items-center justify-between border-b border-editorial-noir/10 px-4 md:h-20 md:px-8">
            <Link to="/" onClick={closeMenu} aria-label="Mariable — Accueil"><Logo /></Link>
            <div className="flex items-center gap-2 sm:gap-4">
              <LanguageToggle {...(languagePreferenceKey !== undefined ? { preferenceKey: languagePreferenceKey } : {})} />
              <button ref={closeButtonRef} type="button" onClick={closeMenu} className="flex min-h-11 min-w-11 items-center justify-center transition-opacity hover:opacity-70" aria-label={t('header.closeMenu')}>
                <X className="h-6 w-6" strokeWidth={1.25} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto px-4 py-6 md:px-8 md:py-12">
              <div className="mb-6 max-w-2xl md:mb-12">
                <p className="mb-3 text-[11px] uppercase tracking-[0.22em] text-editorial-olive">Mariable</p>
                <h2 id="editorial-menu-title" className="font-serif text-3xl leading-tight md:text-5xl">{t('header.menuTitle')}</h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-editorial-noir/65 md:text-base">{t('header.menuIntro')}</p>
              </div>

              <nav aria-label={t('header.menuNavigation')} className="border-t border-editorial-noir/15">
                {menuSections.map((section, sectionIndex) => (
                  <Link key={section.to} to={section.to} onClick={closeMenu} className="group flex min-h-11 items-center justify-between gap-3 border-b border-editorial-noir/15 py-4 transition-colors hover:text-editorial-olive md:py-5">
                    <span className="flex items-baseline gap-3">
                      <span className="text-[10px] tracking-[0.18em] text-editorial-olive">0{sectionIndex + 1}</span>
                      <span>
                        <span className="block font-serif text-2xl md:text-4xl">{section.title}</span>
                        <span className="mt-1 block text-sm text-editorial-noir/65">{section.description}</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.25} aria-hidden="true" />
                  </Link>
                ))}
              </nav>

              <div className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-5 text-xs uppercase tracking-[0.16em]">
                  {isAuthenticated ? (
                    <>
                      <Link to="/dashboard" onClick={closeMenu} className="inline-flex min-h-11 items-center gap-2 hover:text-editorial-olive">
                        <UserRound className="h-4 w-4" strokeWidth={1.25} />{t('header.account')}
                      </Link>
                      <Button variant="ghost" type="button" onClick={handleSignOut} className="inline-flex min-h-11 items-center gap-2 uppercase tracking-[0.16em] hover:text-editorial-olive">
                        <LogOut className="h-4 w-4" strokeWidth={1.25} />{t('header.logout')}
                      </Button>
                    </>
                  ) : (
                    <Link to="/register-gratuit" onClick={closeMenu} className="inline-flex min-h-11 items-center gap-2 font-serif text-xl normal-case hover:text-editorial-olive">
                      <UserRound className="h-4 w-4" strokeWidth={1.25} />{isEnglish ? 'Sign up' : "S’inscrire"}
                    </Link>
                  )}
                </div>
                <a href="https://www.instagram.com/mariable.fr/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-xs uppercase tracking-[0.16em] hover:text-editorial-olive" aria-label="Instagram @mariable.fr">
                  <Instagram className="h-4 w-4" strokeWidth={1.25} />@mariable.fr
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditorialHeader;
