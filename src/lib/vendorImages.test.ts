import { describe, expect, it } from 'vitest';
import { compareVendorImagePriority, getVendorImage } from './vendorImages';

describe('vendor images', () => {
  it('uses the portrait when the vendor has no gallery photos', () => {
    expect(getVendorImage([], 'https://example.com/portrait.jpg')).toBe('https://example.com/portrait.jpg');
  });

  it('uses a cover photo before the portrait or other gallery photos', () => {
    expect(getVendorImage([
      { url: 'https://example.com/other.jpg', principale: true },
      { url: 'https://example.com/cover.jpg', is_cover: true },
    ], 'https://example.com/portrait.jpg')).toBe('https://example.com/cover.jpg');
  });

  it('uses thumbnails when available', () => {
    expect(getVendorImage([{ url: 'original.jpg', thumbnail_url: 'thumbnail.jpg' }])).toBe('thumbnail.jpg');
  });

  it('leaves vendors without images eligible for the monogram fallback', () => {
    expect(getVendorImage([{ url: ' ' }], ' ')).toBeUndefined();
  });

  it('places vendors with images before even featured partners without images', () => {
    const portraitPhoto = getVendorImage([], 'portrait.jpg');
    const vendors: { id: string; photo?: string; _priority: number }[] = [
      { id: 'no-image-partner', _priority: 2 },
      { id: 'portrait', ...(portraitPhoto !== undefined ? { photo: portraitPhoto } : {}), _priority: 0 },
      { id: 'no-image', _priority: 0 },
      { id: 'photo-partner', photo: 'gallery.jpg', _priority: 2 },
    ];
    expect(vendors.sort(compareVendorImagePriority).map((vendor) => vendor.id)).toEqual([
      'photo-partner', 'portrait', 'no-image-partner', 'no-image',
    ]);
  });
});