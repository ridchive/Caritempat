import { MapPin, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FavoritesDrawer } from './components/FavoritesDrawer';
import { Navbar } from './components/Navbar';
import { siteConfig } from './config/siteConfig';
import { mockListings } from './data/mockListings';
import { CatalogPage } from './pages/CatalogPage';
import { LandingPage } from './pages/LandingPage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import {
  getListingBySlug,
  loadFavorites,
  saveFavorites,
} from './services/listingService';
import type { Listing, ListingFilter, ListingMode } from './types/listing';

type ViewState =
  | { name: 'landing' }
  | { name: 'catalog' }
  | { name: 'detail'; slug: string; from: 'landing' | 'catalog' };

const DEFAULT_FILTER: ListingFilter = {
  mode: 'semua',
  query: '',
  categories: [],
  minPrice: undefined,
  maxPrice: undefined,
  minRooms: undefined,
  keyword: undefined,
  sort: 'relevance',
};

export default function App() {
  const [view, setView] = useState<ViewState>({ name: 'landing' });
  const [filter, setFilter] = useState<ListingFilter>(DEFAULT_FILTER);
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [postAdModalOpen, setPostAdModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const favoriteListings = useMemo(
    () => mockListings.filter((item) => favorites.includes(item.id)),
    [favorites]
  );

  const activeDetailListing = useMemo(() => {
    if (view.name !== 'detail') return undefined;
    return getListingBySlug(view.slug);
  }, [view]);

  function notify(message: string) {
    setToast(message);
  }

  function handleToggleFavorite(id: string) {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      notify(exists ? 'Dihapus dari favorit' : 'Disimpan ke favorit');
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  }

  function handleSearchFromLanding(patch: Partial<ListingFilter>) {
    setFilter({ ...DEFAULT_FILTER, ...patch });
    setView({ name: 'catalog' });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handleOpenCatalog(mode?: ListingMode | 'semua') {
    setFilter({
      ...DEFAULT_FILTER,
      mode: mode ?? 'semua',
    });
    setView({ name: 'catalog' });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handleSeeAllByKeyword(keyword: string) {
    setFilter({
      ...DEFAULT_FILTER,
      keyword,
    });
    setView({ name: 'catalog' });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handleSelectListing(listing: Listing) {
    const from = view.name === 'landing' ? 'landing' : 'catalog';
    setView({ name: 'detail', slug: listing.slug, from });
  }

  function handleCopyPhone(phone: string, name: string) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(phone).catch(() => {});
    }
    notify(`Nomor ${name} (${phone}) disalin`);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        currentView={view.name}
        favoriteCount={favorites.length}
        onGoHome={() => {
          setView({ name: 'landing' });
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }}
        onOpenCatalog={handleOpenCatalog}
        onOpenFavorites={() => setFavoritesOpen(true)}
        onOpenPostAdInfo={() => setPostAdModalOpen(true)}
      />

      <div className="flex-1">
        {view.name === 'landing' && (
          <LandingPage
            onSearch={handleSearchFromLanding}
            onSelectListing={handleSelectListing}
            onSeeAllByKeyword={handleSeeAllByKeyword}
            onSeeAllCatalog={() => handleOpenCatalog('semua')}
          />
        )}

        {view.name === 'catalog' && (
          <CatalogPage
            filter={filter}
            favorites={favorites}
            onFilterChange={(patch) => setFilter((prev) => ({ ...prev, ...patch }))}
            onResetFilter={() => setFilter(DEFAULT_FILTER)}
            onToggleFavorite={handleToggleFavorite}
            onSelectListing={handleSelectListing}
            onCopyPhone={handleCopyPhone}
          />
        )}

        {view.name === 'detail' && activeDetailListing && (
          <ListingDetailPage
            listing={activeDetailListing}
            isFavorite={favorites.includes(activeDetailListing.id)}
            onBack={() =>
              setView(view.from === 'landing' ? { name: 'landing' } : { name: 'catalog' })
            }
            onToggleFavorite={handleToggleFavorite}
            onSelectListing={handleSelectListing}
            onNotify={notify}
          />
        )}
      </div>

      {/* Minimal Footer */}
      <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-surface)] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-ink-muted sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand text-white">
              <MapPin className="h-3.5 w-3.5" />
            </span>
            <span className="font-bold text-ink">{siteConfig.brandName}</span>
            <span>— Prototype Frontend MVP (Tanpa Backend)</span>
          </div>
          <p className="text-xs">
            Semua desain, warna, dan kategori dapat diubah di{' '}
            <code className="rounded bg-[var(--color-bg-subtle)] px-1.5 py-0.5 text-ink">
              siteConfig.ts
            </code>
          </p>
        </div>
      </footer>

      {/* Favorites Slide-over Drawer */}
      <FavoritesDrawer
        open={favoritesOpen}
        items={favoriteListings}
        onClose={() => setFavoritesOpen(false)}
        onSelectListing={handleSelectListing}
        onRemoveFavorite={handleToggleFavorite}
      />

      {/* Post Ad Placeholder Modal */}
      {postAdModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setPostAdModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Info pasang iklan"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Pasang Iklan Tempat</h2>
              <button
                type="button"
                onClick={() => setPostAdModalOpen(false)}
                aria-label="Tutup modal"
                className="rounded-lg p-1 text-ink-muted hover:bg-[var(--color-bg-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              Tombol ini masih berupa placeholder pada tahap <strong>Frontend MVP</strong>.
              Setelah diskusi PRD dengan client selesai, alur pasang iklan (self-service atau
              input admin) bisa langsung dihubungkan ke backend Laravel.
            </p>
            <button
              type="button"
              onClick={() => setPostAdModalOpen(false)}
              className="mt-5 w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-white"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[var(--color-ink)] px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
