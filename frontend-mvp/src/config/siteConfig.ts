import type { PlaceCategory, SortOption } from '../types/listing';

export const siteConfig = {
  brandName: 'Caritempat',
  brandTagline: 'Temukan Tempat Ideal Anda di Caritempat',
  heroSubtitle: 'Cari ruang hunian, ruko, kantor, hingga tempat usaha tanpa ribet.',
  searchPlaceholder: 'Cari lokasi, stasiun MRT/KRL, area, atau kata kunci...',

  modes: [
    { value: 'sewa' as const, label: 'Sewa' },
    { value: 'jual' as const, label: 'Jual' },
  ],

  categories: [
    { value: 'rumah' as PlaceCategory, label: 'Rumah' },
    { value: 'apartemen' as PlaceCategory, label: 'Apartemen' },
    { value: 'ruko' as PlaceCategory, label: 'Ruko' },
    { value: 'kantor' as PlaceCategory, label: 'Ruang Kantor' },
    { value: 'kost' as PlaceCategory, label: 'Kost Eksklusif' },
    { value: 'gudang' as PlaceCategory, label: 'Gudang & Studio' },
  ],

  popularKeywords: [
    'Dekat MRT / Stasiun',
    'Siap Huni',
    'Lokasi Strategis',
    'Parkir Luas',
    'Furnished',
    'Hook / Sudut',
  ],

  pricePresetsSewa: [
    { label: 'Semua Harga', min: undefined, max: undefined },
    { label: '< Rp 50 Juta/thn', min: undefined, max: 50_000_000 },
    { label: 'Rp 50 – 150 Juta/thn', min: 50_000_000, max: 150_000_000 },
    { label: 'Rp 150 – 300 Juta/thn', min: 150_000_000, max: 300_000_000 },
    { label: '> Rp 300 Juta/thn', min: 300_000_000, max: undefined },
  ],

  pricePresetsJual: [
    { label: 'Semua Harga', min: undefined, max: undefined },
    { label: '< Rp 1 Miliar', min: undefined, max: 1_000_000_000 },
    { label: 'Rp 1 – 3 Miliar', min: 1_000_000_000, max: 3_000_000_000 },
    { label: 'Rp 3 – 6 Miliar', min: 3_000_000_000, max: 6_000_000_000 },
    { label: '> Rp 6 Miliar', min: 6_000_000_000, max: undefined },
  ],

  roomOptions: [
    { label: 'Semua', value: undefined },
    { label: '1+', value: 1 },
    { label: '2+', value: 2 },
    { label: '3+', value: 3 },
    { label: '4+', value: 4 },
  ],

  sortOptions: [
    { value: 'relevance' as SortOption, label: 'Relevansi' },
    { value: 'newest' as SortOption, label: 'Terbaru' },
    { value: 'price_asc' as SortOption, label: 'Harga Terendah' },
    { value: 'price_desc' as SortOption, label: 'Harga Tertinggi' },
    { value: 'area_desc' as SortOption, label: 'Luas Terbesar' },
  ],
};
