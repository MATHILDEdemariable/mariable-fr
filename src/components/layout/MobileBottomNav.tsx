import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from '@/lib/router-compat';
import {
  LayoutDashboard,
  CheckSquare,
  Calculator,
  Calendar,
  Menu,
  Users,
  ClipboardList,
  Utensils,
  Hotel,
  Church,
  Building2,
  FileText,
  QrCode,
  BookOpen,
  Settings,
  LogOut,
  X,
  Sparkles,
  MessageSquare,
  ArrowLeft,
  Contact,
  Crown,
  BadgeCheck,
  Library,
} from 'lucide-react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerClose,
} from '@/components/ui/drawer';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useWedding } from '@/contexts/WeddingContext';

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
}

// Même barre dans tout le mariage (dashboard + Jour J) : le Jour J en direct, le reste dans "Organisation"
const mainNavItems: NavItem[] = [
  { icon: Calendar, label: 'Planning', path: '/mon-jour-m/planning' },
  { icon: Users, label: 'Équipe', path: '/mon-jour-m/equipe' },
  { icon: FileText, label: 'Documents', path: '/mon-jour-m/documents' },
];

const proNavItems: NavItem[] = [
  { icon: Calendar, label: 'Mariages', path: '/pro#mes-mariages' },
  { icon: BookOpen, label: 'Carnet', path: '/pro/carnet-adresses' },
  { icon: Crown, label: 'Abonnement', path: '/pro/abonnement' },
];

// Pro dans un mariage : retour aux mariages + même barre que le couple
const proWeddingNavItems: NavItem[] = [
  { icon: ArrowLeft, label: 'Mariages', path: '/pro#mes-mariages' },
  ...mainNavItems,
];

const drawerNavItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Accueil', path: '/dashboard' },
  { icon: ClipboardList, label: 'Rétroplanning', path: '/dashboard/mon-mariage/retroplanning' },
  { icon: CheckSquare, label: 'Check-list', path: '/dashboard/checklist-mariage' },
  { icon: Calculator, label: 'Budget', path: '/dashboard/budget' },
  { icon: Users, label: 'Invités & RSVP', path: '/dashboard/rsvp' },
  { icon: Utensils, label: 'Plan de table', path: '/dashboard/seating-plan' },
  { icon: Utensils, label: 'Boissons', path: '/dashboard/drinks' },
  { icon: Hotel, label: 'Hébergements', path: '/dashboard/accommodations' },
  { icon: Church, label: 'Cérémonie', path: '/dashboard/ceremonie' },
  { icon: Building2, label: 'Mairie', path: '/dashboard/mairie-civil' },
  { icon: Users, label: 'Prestataires', path: '/dashboard/suivi' },
  { icon: Sparkles, label: 'Décoration', path: '/dashboard/decoration' },
  { icon: Contact, label: 'Trombinoscope', path: '/dashboard/trombinoscope' },
  { icon: MessageSquare, label: 'Liste photos', path: '/dashboard/liste-photos' },
  { icon: QrCode, label: 'QR Code', path: '/dashboard/qr-code' },
  { icon: BookOpen, label: 'Guides', path: '/dashboard/guides' },
];

const bonusItems: NavItem[] = [];

// Routes où on masque la nav (marketing, admin, embeds, auth)
const HIDDEN_PATTERNS = [
  /^\/mariable/,
  /^\/immersion-mariage/,
  /^\/qr\//,
  /^\/partenariat/,
  /^\/professionnels$/,
  /^\/landing/,
  /^\/admin/,
  /^\/auth/,
  /^\/login/,
  /^\/register/,
  /^\/paiement/,
  /^\/proposition/,
  /^\/reservation-jour-m/,
  /^\/jour-m-vue/,
  /^\/wedding\//,
  /^\/site\//,
  /^\/mariage\//,
  /^\/blog/,
  /^\/preview/,
  /-embed/i,
  /^\/oauth/,
  /^\/\.lovable/,
];

const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const { i18n } = useTranslation();
  const isEnglish = i18n.language?.startsWith('en');
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuth();
  const { accountType } = useWedding();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (loading || !isAuthenticated) return null;
  if (HIDDEN_PATTERNS.some((r) => r.test(location.pathname))) return null;

  const isProSpace = location.pathname === '/pro' || location.pathname.startsWith('/pro/');
  const isProAccount = accountType === 'b2b';
  const bottomItems = isProSpace ? proNavItems : isProAccount ? proWeddingNavItems : mainNavItems;

  const proTools: NavItem[] = [
    { icon: Crown, label: isEnglish ? 'My subscription' : 'Mon abonnement', path: '/pro/abonnement' },
    { icon: BadgeCheck, label: isEnglish ? 'My Guide profile' : 'Ma fiche Guide', path: '/pro/fiche-guide' },
    { icon: BookOpen, label: isEnglish ? 'Address book' : 'Carnet d’adresses', path: '/pro/carnet-adresses' },
    { icon: Library, label: isEnglish ? 'Templates' : 'Modèles', path: '/pro/referentiels' },
    { icon: ClipboardList, label: isEnglish ? 'Client forms' : 'Formulaires clients', path: '/pro/formulaires' },
    { icon: Sparkles, label: isEnglish ? 'AI connector (beta)' : 'Connecteur IA (bêta)', path: '/pro/connecteur-ia' },
  ];
  const drawerItems = isProSpace ? proTools : drawerNavItems;
  const proLabels: Record<string, string> = { Mariages: 'Weddings', Carnet: 'Contacts', Abonnement: 'Subscription' };

  const isActive = (path: string) => {
    if (path === '/pro') return location.pathname === '/pro' && !location.hash;
    if (path.includes('#')) return location.pathname + location.hash === path;
    if (path === '/dashboard') return location.pathname === '/dashboard';
    if (path === '/mon-jour-m/planning') return location.pathname.startsWith('/mon-jour-m');
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setDrawerOpen(false);
    navigate('/');
  };

  return (
    <>
      <nav
        role="navigation"
        aria-label="Navigation principale mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex items-center justify-around h-16">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex flex-col items-center justify-center flex-1 h-full py-2 relative transition-colors',
                  active ? 'text-wedding-olive' : 'text-gray-500'
                )}
              >
                <Icon className={cn('h-5 w-5', active && 'stroke-[2.5]')} />
                <span className={cn('text-[10px] mt-1 font-medium', active && 'font-semibold')}>
                  {isProSpace && isEnglish ? proLabels[item.label] ?? item.label : item.label}
                </span>
                {active && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-wedding-olive" />
                )}
              </Link>
            );
          })}

          <Button
            variant="ghost"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center justify-center flex-1 h-full py-2 rounded-none text-muted-foreground transition-colors hover:text-primary"
          >
            <Menu className="h-5 w-5" />
            <span className="text-[10px] mt-1 font-medium">{isProSpace && isEnglish ? 'More' : 'Plus'}</span>
          </Button>
        </div>
      </nav>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="flex items-center justify-between border-b pb-4">
            <DrawerTitle className="text-lg font-semibold">{isProSpace ? (isEnglish ? 'My pro space' : 'Mon espace pro') : 'Tous les outils'}</DrawerTitle>
            <DrawerClose asChild>
              <button className="p-2 rounded-full hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </DrawerClose>
          </DrawerHeader>

          <div className="overflow-y-auto px-4 py-4 pb-8">
            <div className="grid grid-cols-3 gap-3 mb-6">
              {drawerItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      'flex flex-col items-center justify-center p-4 rounded-xl transition-all',
                      active
                        ? 'bg-wedding-olive/10 text-wedding-olive border border-wedding-olive/20'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    )}
                  >
                    <Icon className="h-6 w-6 mb-2" />
                    <span className="text-xs text-center font-medium leading-tight">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {!isProSpace && bonusItems.length > 0 && <div className="mb-6">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Bonus & IA</h3>
              <div className="grid grid-cols-2 gap-3">
                {bonusItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-xl transition-all',
                        active
                          ? 'bg-wedding-olive/10 text-wedding-olive border border-wedding-olive/20'
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-sm font-medium">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>}

            <div className="border-t pt-4 space-y-2">
              <Link
                to={isProSpace ? "/pro#parametres" : "/dashboard/settings"}
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 p-3 rounded-xl text-gray-600 hover:bg-gray-100 transition-all"
              >
                <Settings className="h-5 w-5" />
                <span className="text-sm font-medium">{isProSpace && isEnglish ? 'Settings' : 'Paramètres'}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 p-3 rounded-xl text-red-500 hover:bg-red-50 transition-all w-full text-left"
              >
                <LogOut className="h-5 w-5" />
                <span className="text-sm font-medium">Déconnexion</span>
              </button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default MobileBottomNav;
