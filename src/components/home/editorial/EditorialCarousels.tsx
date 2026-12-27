import React, { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useSelectionLock } from './SelectionLockModal';
import { Button } from '@/components/ui/button';
import { compareVendorImagePriority, getVendorImage } from '@/lib/vendorImages';

interface VendorCard {
  id: string;
  nom: string;
  ville: string | null;
  regions: any;
  categorie: string | null;
  slug: string | null;
  photo?: string;
  description?: string | null;
}

const CAROUSEL_CATEGORIES: { key: string; label: string; category?: string; regionKey?: string; styleKey?: string }[] = [
  { key: 'region', label: 'Par région' },
  { key: 'envie', label: 'Par envie' },
  { key: 'categorie', label: 'Par catégorie' },
];

async function fetchVendorsByCategory(category: 'Lieu de réception' | 'Traiteur' | 'Photographe' | 'Coordination', limit: number): Promise<VendorCard[]> {
  const { data, error } = await supabase
    .from('prestataires_rows')
    .select('id, nom, ville, regions, categorie, slug, description, partner, featured, photo_portrait_url, prestataires_photos_preprod(url, thumbnail_url, principale, is_cover, ordre)')
    .eq('visible', true)
    .eq('categorie', category as any)
    .limit(24);

  if (error) {
    console.error('[EditorialCarousels] fetch error', category, error);
    return [];
  }

  const mapped = (data ?? []).map((row: any) => {
    const photos = row.prestataires_photos_preprod ?? [];
    const cover = getVendorImage(photos, row.photo_portrait_url);
    return {
      id: row.id,
      nom: row.nom,
      ville: row.ville,
      regions: row.regions,
      categorie: row.categorie,
      slug: row.slug,
      description: row.description,
      ...(cover !== undefined ? { photo: cover } : {}),
      _priority: row.partner ? 2 : row.featured ? 1 : 0,
    };
  });

  return mapped
    .sort(compareVendorImagePriority)
    .slice(0, limit);
}

async function fetchMixedSelection(): Promise<VendorCard[]> {
  const [lieux, traiteurs, photographes] = await Promise.all([
    fetchVendorsByCategory('Lieu de réception', 6),
    fetchVendorsByCategory('Traiteur', 3),
    fetchVendorsByCategory('Photographe', 3),
  ]);
  return [...lieux, ...traiteurs, ...photographes];
}


const Carousel: React.FC<{ label: string; items: VendorCard[]; loading: boolean; editorial?: boolean | undefined }> = ({
  label,
  items,
  loading,
  editorial = false,
}) => {
  const { t } = useTranslation('refonteJuillet');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [failedPhotoIds, setFailedPhotoIds] = useState<string[]>([]);
  const { requestAccess } = useSelectionLock();

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -340 : 340, behavior: 'smooth' });
  };

  return (
    <div className="mb-16 md:mb-20">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between mb-6 border-t border-primary-foreground/25 pt-6">
          <p className="text-xs tracking-[0.25em] uppercase text-primary-foreground/80">{label}</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll('left')}
              className="w-9 h-9 border border-primary-foreground/40 hover:border-primary-foreground hover:bg-primary-foreground hover:text-wedding-olive text-primary-foreground transition-colors flex items-center justify-center"
              aria-label={t('carousels.prev')}
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.25} />
            </button>
            <button
              onClick={() => scroll('right')}
              className="w-9 h-9 border border-primary-foreground/40 hover:border-primary-foreground hover:bg-primary-foreground hover:text-wedding-olive text-primary-foreground transition-colors flex items-center justify-center"
              aria-label={t('carousels.next')}
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.25} />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-4 md:gap-6 px-4 md:px-8 pb-2"
        style={{ scrollbarWidth: 'none' }}
      >
        {loading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex-none w-[62vw] max-w-[240px] md:max-w-none md:w-[300px] snap-start">
              <div className="aspect-[3/4] md:aspect-[4/5] w-full bg-primary-foreground/10 animate-pulse" />
              <div className="h-4 w-3/4 bg-primary-foreground/10 mt-3" />
            </div>
          ))}

        {!loading &&
          items.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              onClick={() => requestAccess(`/prestataire/${item.slug || item.id}`)}
              className={`group h-auto flex-none snap-start whitespace-normal text-left ${editorial && (!item.photo || failedPhotoIds.includes(item.id)) ? 'flex min-h-[300px] w-[62vw] max-w-[240px] flex-col items-start justify-between border border-primary-foreground/30 p-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground md:max-w-none md:w-[300px]' : 'block w-[62vw] max-w-[240px] p-0 md:max-w-none md:w-[300px] text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground'}`}
            >
              {editorial && (!item.photo || failedPhotoIds.includes(item.id)) ? (
                <>
                  <span className="flex w-full items-center justify-between gap-4 border-b border-primary-foreground/25 pb-5">
                    <span className="font-serif text-4xl italic text-primary-foreground/75">{item.nom.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase()).join('')}</span>
                    <span className="text-[10px] uppercase tracking-widest text-primary-foreground/70">{t('carousels.eyebrow')}</span>
                  </span>
                  <span className="my-6 block w-full">
                    <span className="block break-words font-serif text-2xl leading-snug">{item.nom}</span>
                    <span className="mt-3 block text-xs uppercase tracking-widest text-primary-foreground/70">{item.ville ?? 'Wedding planner'}</span>
                  </span>
                  <span className="text-xs uppercase tracking-widest underline underline-offset-4">{t('carousels.discover')}</span>
                </>
              ) : (
                <>
              <div className="relative aspect-[3/4] md:aspect-[4/5] w-full overflow-hidden bg-primary-foreground/10">
                {item.photo && !failedPhotoIds.includes(item.id) ? (
                  <img
                    src={item.photo}
                    alt={item.nom}
                    loading="lazy"
                    onError={() => setFailedPhotoIds((previous) => previous.includes(item.id) ? previous : [...previous, item.id])}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-4 border border-primary-foreground/25 bg-primary-foreground/5 p-6 text-center">
                    <span className="flex h-20 w-20 items-center justify-center rounded-full border border-primary-foreground/50 font-serif text-3xl text-primary-foreground">
                      {item.nom.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase()).join('')}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.3em] text-primary-foreground/70">{item.ville ?? 'Mariable'}</span>
                  </div>
                )}
              </div>
              <div className="mt-3">
                <p className="text-[10px] tracking-[0.2em] uppercase text-primary-foreground/60">
                  {item.categorie ?? '—'}
                  {item.ville ? ` · ${item.ville}` : ''}
                </p>
                <p className="font-serif text-base md:text-lg text-primary-foreground mt-1 leading-snug group-hover:italic transition-all">
                  {item.nom}
                </p>
                <span className="inline-block mt-2 text-xs uppercase tracking-widest text-primary-foreground/85 underline underline-offset-4 group-hover:text-primary-foreground">
                  {t('carousels.discover')}
                </span>
              </div>
                </>
              )}
            </Button>
          ))}
      </div>

      <div className="container mx-auto px-4 md:px-8 mt-6 text-right">
        <button
          onClick={() => requestAccess('/professionnelsmariable')}
          className="text-xs tracking-[0.2em] uppercase text-primary-foreground hover:opacity-80 underline underline-offset-4"
        >
          {t('carousels.viewAll')}
        </button>
      </div>
    </div>
  );
};

// plannersOnly : même design, pré-filtré sur les wedding planners (catégorie Coordination) pour /homepage
const EditorialCarousels: React.FC<{ plannersOnly?: boolean; eyebrow?: string; title?: string; intro?: string; label?: string }> = ({ plannersOnly, eyebrow, title, intro, label }) => {
  const { t } = useTranslation('refonteJuillet');
  const region = useQuery({
    queryKey: ['editorial-vendors', plannersOnly ? 'planners' : 'mixed'],
    queryFn: plannersOnly ? () => fetchVendorsByCategory('Coordination', 12) : fetchMixedSelection,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <section className="bg-wedding-olive pt-16 pb-8">
      <header className="container mx-auto mb-12 max-w-4xl px-4 text-center text-primary-foreground md:px-8">
        <p className="mb-3 text-xs uppercase tracking-[0.3em] text-primary-foreground/70">{eyebrow ?? t('carousels.eyebrow')}</p>
        <h2 className="font-serif text-3xl leading-tight md:text-5xl">{title ?? t('carousels.title')}</h2>
        {intro !== '' && <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-primary-foreground/75 md:text-base">{intro ?? t('carousels.intro')}</p>}
      </header>
      <Carousel label={label ?? t('carousels.label')} items={region.data ?? []} loading={region.isLoading} editorial={plannersOnly} />
    </section>
  );
};

export default EditorialCarousels;
