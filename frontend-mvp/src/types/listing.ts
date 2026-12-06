export type ListingMode = 'sewa' | 'jual';

export type PlaceCategory =
  | 'rumah'
  | 'apartemen'
  | 'ruko'
  | 'kantor'
  | 'kost'
  | 'gudang';

export type SortOption =
  | 'relevance'
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'area_desc';

export interface ListingImage {
  url: string;
  label: string;
}

export interface TransitInfo {
  code: string;
  lineColor: string;
  station: string;
  walkTime: string;
  distance: string;
}

export interface Advertiser {
  name: string;
  agency: string;
  isVerified: boolean;
  avatarUrl: string;
  phoneMasked: string;
  phoneFull: string;
  whatsappNumber: string;
  listedAgo: string;
}

export interface Listing {
  id: string;
  slug: string;
  title: string;
  mode: ListingMode;
  rentPeriod?: 'Bulan' | 'Tahun';
  category: PlaceCategory;
  categoryLabel: string;
  price: number; // numeric IDR for sorting/filtering
  priceFormatted: string;
  pricePerSqm?: string;
  isTopPick?: boolean;
  isVerified: boolean;
  location: {
    address: string;
    district: string;
    city: string;
    mapsQuery: string;
  };
  specs: {
    rooms?: number;
    bathrooms?: number;
    buildingArea: number; // m²
    landArea?: number; // m²
    builtYear?: number;
    tenure?: string;
  };
  transit?: TransitInfo;
  keywords: string[];
  images: ListingImage[];
  details: Record<string, string>;
  description: string;
  facilities: string[];
  advertiser: Advertiser;
  createdAt: string; // ISO date
}

export interface ListingFilter {
  mode: ListingMode | 'semua';
  query: string;
  categories: PlaceCategory[];
  minPrice?: number;
  maxPrice?: number;
  minRooms?: number;
  keyword?: string;
  sort: SortOption;
}
