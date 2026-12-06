type VendorPhoto = {
  url?: string | null;
  thumbnail_url?: string | null;
  is_cover?: boolean | null;
  principale?: boolean | null;
};

export function getVendorImage(photos: VendorPhoto[] = [], portrait?: string | null): string | undefined {
  const availablePhotos = photos.filter((photo) => photo.url?.trim() || photo.thumbnail_url?.trim());
  const cover = availablePhotos.find((photo) => photo.is_cover)
    ?? availablePhotos.find((photo) => photo.principale)
    ?? availablePhotos[0];
  return cover?.thumbnail_url?.trim() || cover?.url?.trim() || portrait?.trim() || undefined;
}

export function compareVendorImagePriority(
  first: { photo?: string; _priority: number },
  second: { photo?: string; _priority: number },
): number {
  return Number(Boolean(second.photo)) - Number(Boolean(first.photo)) || second._priority - first._priority;
}