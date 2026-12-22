import type { Property } from './types';

// Rate nahi dikhana ho to listing par ye dikhega (Deepak, 22 Dec 2026)
export const ASK_PRICE_LABEL = 'Ask';

export function isAskPrice(property: Pick<Property, 'priceOnRequest'>): boolean {
  return property.priceOnRequest === true;
}
