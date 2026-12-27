import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const weddingState = vi.hoisted(() => ({ isWeddingCollaborator: false }));
vi.mock('@/contexts/WeddingContext', () => ({ useWedding: () => weddingState }));
vi.mock('@/lib/router-compat', () => ({
  useLocation: () => ({ pathname: '/mon-jour-m/planning' }),
  Link: ({ to, children }: any) => <a href={to}>{children}</a>,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'fr' } }) }));
vi.mock('@/components/ui/button', () => ({ Button: ({ children }: any) => <div>{children}</div> }));
vi.mock('./SharePublicButton', () => ({ default: () => <span>share-public-control</span> }));
vi.mock('@/components/LanguageToggle', () => ({ default: () => <span>language-control</span> }));
import MonJourMLayout from './MonJourMLayout';

function WeddingData(): React.ReactElement { throw new Error('Les données Jour J ne doivent pas être montées pour le couple'); }

describe('Mon Jour J — droit de consultation des mariés invités', () => {
  it('ne monte ni les données ni le partage ni les onglets pour un couple invité', () => {
    weddingState.isWeddingCollaborator = true;
    const html = renderToStaticMarkup(<MonJourMLayout coordinationId="test"><WeddingData /></MonJourMLayout>);
    expect(html).not.toContain('share-public-control');
    expect(html).not.toContain('/mon-jour-m/equipe');
  });
  it('garde les données, les onglets et le partage accessibles au pro', () => {
    weddingState.isWeddingCollaborator = false;
    const html = renderToStaticMarkup(<MonJourMLayout coordinationId="test"><span>planning-data-visible</span></MonJourMLayout>);
    expect(html).toContain('planning-data-visible');
    expect(html).toContain('share-public-control');
    expect(html).toContain('/mon-jour-m/equipe');
  });
});
