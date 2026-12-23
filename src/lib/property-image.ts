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

// Photo ki pehchan-key: signed URL me timestamp/index badalta hai,
// lekin asal file naam (card photo ka naam) wahi rehta hai.
export function imageKey(url: string): string {
  const name = decodeURIComponent(url.split('?')[0]).split('/').pop() || '';
  return name.replace(/^\d+-\d+-/, '').toLowerCase();
}

// Jo photo 3 ya zyada alag listings me istemal hui hai, wo asli property
// photo nahi ho sakti — visiting card/logo hi hota hai (AMBIKA CITY PLOT
// jaisi listings par yahi card photo lagi thi, naam se pehchan nahi hui).
export function sharedImageKeys(properties: Property[]): Set<string> {
  const seen = new Map<string, { count: number; types: Set<string>; titles: Set<string> }>();
  for (const property of properties) {
    const keys = new Set((property.images || []).map(imageKey));
    keys.forEach((k) => {
      const entry = seen.get(k) || { count: 0, types: new Set<string>(), titles: new Set<string>() };
      entry.count += 1;
      entry.types.add((property.propertyType || '').toLowerCase());
      entry.titles.add((property.title || '').toLowerCase().trim());
      seen.set(k, entry);
    });
  }
  // 3+ listings me dohraayi photo = card/logo. Sirf 2 me ho lekin alag
  // type/title ki listings me ho (jaise plot aur shop dono par wahi card),
  // to bhi placeholder hai — asli photo ek hi property ki hoti hai.
  return new Set(
    [...seen.entries()]
      .filter(([, e]) => e.count >= 3 || (e.count === 2 && (e.types.size > 1 || e.titles.size > 1)))
      .map(([k]) => k)
  );
}

// Asli photos hi rakho; ek bhi asli photo na ho to category illustration.
export function getPropertyImages(property: Property, shared?: Set<string>): string[] {
  const real = (property.images || []).filter(
    (img) => !isPlaceholderImage(img) && !(shared && shared.has(imageKey(img)))
  );
  return real.length > 0 ? real : [categoryIllustration(property)];
}
