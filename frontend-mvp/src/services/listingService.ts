import { mockListings } from '../data/mockListings';
import type { Listing, ListingFilter } from '../types/listing';

const FAVORITES_KEY = 'caritempat_favorites_v1';

/**
 * Adapter layer — saat ini membaca mockListings & localStorage.
 * Nanti ketika backend siap, cukup ganti implementasi di file ini
 * ke fetch('/api/listings') tanpa mengubah komponen UI.
 */
export function searchListings(filter: ListingFilter): Listing[] {
  const q = filter.query.trim().toLowerCase();

  let results = mockListings.filter((item) => {
    if (filter.mode !== 'semua' && item.mode !== filter.mode) {
      return false;
    }

    if (filter.categories.length > 0 && !filter.categories.includes(item.category)) {
      return false;
    }

    if (filter.minPrice !== undefined && item.price < filter.minPrice) {
      return false;
    }

    if (filter.maxPrice !== undefined && item.price > filter.maxPrice) {
      return false;
    }

    if (filter.minRooms !== undefined) {
      const rooms = item.specs.rooms ?? 0;
      if (rooms < filter.minRooms) return false;
    }

    if (filter.keyword && !item.keywords.includes(filter.keyword)) {
      return false;
    }

    if (q) {
      const searchable = [
        item.title,
        item.categoryLabel,
        item.location.address,
        item.location.district,
        item.location.city,
        item.transit?.station ?? '',
        ...item.keywords,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(q)) {
        return false;
      }
    }

    return true;
  });

  results = [...results].sort((a, b) => {
    switch (filter.sort) {
      case 'price_asc':
        return a.price - b.price;
      case 'price_desc':
        return b.price - a.price;
      case 'area_desc':
        return b.specs.buildingArea - a.specs.buildingArea;
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'relevance':
      default:
        return Number(Boolean(b.isTopPick)) - Number(Boolean(a.isTopPick));
    }
  });

  return results;
}

export function getListingsByKeyword(keyword: string): Listing[] {
  return mockListings.filter((item) => item.keywords.includes(keyword));
}

export function getKeywordCounts(keywords: string[]): Record<string, number> {
  return keywords.reduce<Record<string, number>>((acc, kw) => {
    acc[kw] = mockListings.filter((item) => item.keywords.includes(kw)).length;
    return acc;
  }, {});
}

export function getListingBySlug(slug: string): Listing | undefined {
  return mockListings.find((item) => item.slug === slug);
}

export function getSimilarListings(target: Listing, limit = 3): Listing[] {
  return mockListings
    .filter((item) => item.id !== target.id)
    .sort((a, b) => {
      const scoreA =
        (a.category === target.category ? 2 : 0) +
        (a.location.city === target.location.city ? 1 : 0);
      const scoreB =
        (b.category === target.category ? 2 : 0) +
        (b.location.city === target.location.city ? 1 : 0);
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

export function buildWhatsAppUrl(listing: Listing): string {
  const message = `Halo ${listing.advertiser.name}, saya tertarik dengan "${listing.title}" (${listing.priceFormatted}) yang saya lihat di Caritempat. Apakah masih tersedia?`;
  return `https://wa.me/${listing.advertiser.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
