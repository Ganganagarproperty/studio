export type Property = {
  id: string;
  title: string;
  type: 'sale' | 'rent';
  propertyType: 'House' | 'Apartment' | 'Commercial' | 'Land';
  price: number;
  address: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  images: string[];
  features: string[];
  isHotDeal?: boolean;
  createdAt?: string;
};
