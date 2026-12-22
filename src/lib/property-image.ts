import type { Property } from './types';

// Visiting card / logo / blank photo ki pehchan: file naam ke pattern se.
// Note: zyada tar listing photos ke URL generic hain, isliye har card-photo
// pakki taur par pehchanna mushkil hai — jo pattern mile, wahi roka jata hai.
const PLACEHOLDER_PATTERNS = [
  /logo/i,
  /visiting[-_ ]?card/i,
  /business[-_ ]?card/i,
  /placeholder/i,
  /no[-_ ]?image/i,
  /image_5f7e82e/i, // baar-baar istemal hui card wali photo
];

export function isPlaceholderImage(url?: string | null): boolean {
  if (!url || !url.trim()) return true;
  const name = decodeURIComponent(url.split('?')[0]);
  if (name.includes('/illustrations/')) return false;
  return PLACEHOLDER_PATTERNS.some((p) => p.test(name));
}

export function categoryIllustration(property: Pick<Property, 'propertyType' | 'title'>): string {
  const text = `${property.propertyType || ''} ${property.title || ''}`.toLowerCase();
  if (/shop|showroom|retail|commercial|office|warehouse|dukaan|dukan/.test(text)) return '/illustrations/shop.svg';
  if (/agriculture|farm|khet|bigha/.test(text)) return '/illustrations/agriculture.svg';
  if (/plot|land|zameen|jameen/.test(text)) return '/illustrations/plot.svg';
  if (/apartment|flat|pg|hostel|penthouse/.test(text)) return '/illustrations/flat.svg';
  if (/house|villa|home|ghar|kothi/.test(text)) return '/illustrations/house.svg';
  return '/illustrations/default.svg';
}

// Asli photos hi rakho; ek bhi asli photo na ho to category illustration.
export function getPropertyImages(property: Property): string[] {
  const real = (property.images || []).filter((img) => !isPlaceholderImage(img));
  return real.length > 0 ? real : [categoryIllustration(property)];
}
