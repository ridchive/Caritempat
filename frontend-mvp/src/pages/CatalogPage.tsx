import {
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CatalogCard } from '../components/CatalogCard';
import { FilterModal } from '../components/FilterModal';
import { siteConfig } from '../config/siteConfig';
import { getKeywordCounts, searchListings } from '../services/listingService';
import type {
  Listing,
  ListingFilter,
  ListingMode,
  PlaceCategory,
  SortOption,
} from '../types/listing';

interface CatalogPageProps {
  filter: ListingFilter;
  favorites: string[];
  onFilterChange: (patch: Partial<ListingFilter>) => void;
  onResetFilter: () => void;
  onToggleFavorite: (id: string) => void;
  onSelectListing: (listing: Listing) => void;
  onCopyPhone: (phone: string, name: string) => void;
}

export function CatalogPage({
  filter,
  favorites,
  onFilterChange,
  onResetFilter,
  onToggleFavorite,
  onSelectListing,
  onCopyPhone,
}: CatalogPageProps) {
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const listings = useMemo(() => searchListings(filter), [filter]);
  const keywordCounts = useMemo(
    () => getKeywordCounts(siteConfig.popularKeywords),
    []
  );

  const activeFilterCount =
    filter.categories.length +
    (filter.minPrice !== undefined || filter.maxPrice !== undefined ? 1 : 0) +
    (filter.minRooms !== undefined ? 1 : 0) +
    (filter.keyword ? 1 : 0);

  const headingTitle = useMemo(() => {
    const modeText =
      filter.mode === 'sewa'
        ? 'Tempat Disewa'
        : filter.mode === 'jual'
          ? 'Tempat Dijual'
          : 'Katalog Tempat';
    if (filter.keyword) return `${modeText} — ${filter.keyword}`;
    if (filter.query.trim()) return `Hasil pencarian "${filter.query.trim()}"`;
    return `${modeText} di Indonesia`;
  }, [filter.mode, filter.keyword, filter.query]);

  function toggleCategory(cat: PlaceCategory) {
    const exists = filter.categories.includes(cat);
    onFilterChange({
      categories: exists
        ? filter.categories.filter((c) => c !== cat)
        : [...filter.categories, cat],
    });
  }

  const pricePresets =
    filter.mode === 'jual' ? siteConfig.pricePresetsJual : siteConfig.pricePresetsSewa;

  return (
    <main className="min-h-[75vh] bg-page pb-16">
      {/* Sticky Search & Filter Bar (Matches 99.co SG Screenshot 3) */}
      <div className="sticky top-16 z-30 border-b border-[var(--color-border)] bg-[var(--color-bg-surface)] shadow-2xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2.5 px-4 py-3 sm:px-6 lg:px-8">
          {/* Mode + Live Search Box */}
          <div className="flex min-w-[260px] flex-1 items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-page)] px-3 py-1.5 focus-within:border-[var(--color-primary)] focus-within:bg-white">
            <div className="relative flex items-center">
              <select
                aria-label="Filter mode iklan"
                value={filter.mode}
                onChange={(e) =>
                  onFilterChange({
                    mode: e.target.value as ListingMode | 'semua',
                    minPrice: undefined,
                    maxPrice: undefined,
                  })
                }
                className="cursor-pointer appearance-none bg-transparent py-1 pr-5 pl-1 text-sm font-semibold text-brand focus:outline-none"
              >
                <option value="semua">Semua</option>
                <option value="sewa">Sewa</option>
                <option value="jual">Jual</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-0.5 h-3.5 w-3.5 text-brand" />
            </div>

            <span className="mx-2 h-5 w-px bg-[var(--color-border-strong)]" />

            <Search className="mr-2 h-4 w-4 shrink-0 text-ink-muted" />
            <input
              type="text"
              value={filter.query}
              onChange={(e) => onFilterChange({ query: e.target.value })}
              placeholder="Cari lokasi, stasiun, area, atau kata kunci..."
              className="w-full bg-transparent py-1 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
            {filter.query && (
              <button
                type="button"
                onClick={() => onFilterChange({ query: '' })}
                aria-label="Hapus pencarian"
                className="ml-1 rounded-full p-1 text-ink-muted hover:bg-[var(--color-bg-subtle)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors ${
                activeFilterCount > 0
                  ? 'border-[var(--color-primary)] bg-brand-soft text-brand'
                  : 'border-[var(--color-border)] bg-white text-ink hover:bg-[var(--color-bg-page)]'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setFilterModalOpen(true)}
              className="hidden rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2 text-sm font-medium text-ink-secondary hover:bg-[var(--color-bg-page)] sm:inline-flex"
            >
              {filter.categories.length > 0
                ? `${filter.categories.length} Tipe`
                : 'Tipe Tempat'}
            </button>

            <button
              type="button"
              onClick={() => setFilterModalOpen(true)}
              className="hidden rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2 text-sm font-medium text-ink-secondary hover:bg-[var(--color-bg-page)] md:inline-flex"
            >
              {filter.minPrice !== undefined || filter.maxPrice !== undefined
                ? 'Harga Aktif'
                : 'Kisaran Harga'}
            </button>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onResetFilter}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-ink-muted hover:text-brand"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Catalog Container */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Header & Sort Row */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">
              {headingTitle}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Menampilkan <strong className="text-ink">{listings.length}</strong> tempat
              tersedia
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-sm text-ink-muted">
              Urutkan:
            </label>
            <div className="relative">
              <select
                id="sort-select"
                value={filter.sort}
                onChange={(e) => onFilterChange({ sort: e.target.value as SortOption })}
                className="cursor-pointer appearance-none rounded-lg border border-[var(--color-border)] bg-white py-2 pr-8 pl-3 text-sm font-semibold text-ink focus:outline-none"
              >
                {siteConfig.sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            </div>
          </div>
        </div>

        {/* Horizontal Quick Keyword Chips */}
        <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {siteConfig.popularKeywords.map((kw) => {
            const active = filter.keyword === kw;
            return (
              <button
                key={kw}
                type="button"
                onClick={() => onFilterChange({ keyword: active ? undefined : kw })}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[var(--color-primary)] bg-brand-soft font-semibold text-brand'
                    : 'border-[var(--color-border)] bg-white text-ink-secondary hover:border-[var(--color-primary-border)] hover:text-brand'
                }`}
              >
                <Search className="h-3 w-3" />
                <span>
                  {kw} ({keywordCounts[kw] ?? 0})
                </span>
                {active && <X className="ml-0.5 h-3 w-3" />}
              </button>
            );
          })}
        </div>

        {/* 2-Column Body: Spacious 2-Col Listing Grid (Left) + Compact Refine Sidebar (Right) */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          {/* Left: Cards Grid or Empty State */}
          <div>
            {listings.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--color-border)] bg-white px-6 py-16 text-center">
                <Search className="h-10 w-10 text-ink-muted/60" />
                <h2 className="mt-4 text-lg font-bold text-ink">
                  Belum ada tempat yang cocok
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-ink-muted">
                  Coba ubah kata kunci pencarian atau reset beberapa filter agar lebih
                  banyak pilihan tampil di katalog.
                </p>
                <button
                  type="button"
                  onClick={onResetFilter}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset Semua Filter</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-[repeat(2,minmax(0,1fr))]">
                {listings.map((item) => (
                  <CatalogCard
                    key={item.id}
                    listing={item}
                    isFavorite={favorites.includes(item.id)}
                    onToggleFavorite={onToggleFavorite}
                    onSelect={onSelectListing}
                    onKeywordClick={(kw) => onFilterChange({ keyword: kw })}
                    onCopyPhone={onCopyPhone}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right: Clean Refine Sidebar (Desktop) */}
          <aside className="hidden space-y-5 lg:sticky lg:top-36 lg:block lg:self-start">
            <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5">
              <h2 className="text-sm font-bold text-ink">Saring Cepat</h2>

              {/* Quick Category Links */}
              <div className="mt-4">
                <p className="text-xs font-semibold text-ink-muted">Tipe Tempat</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {siteConfig.categories.map((cat) => {
                    const active = filter.categories.includes(cat.value);
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => toggleCategory(cat.value)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[var(--color-primary)] bg-brand-soft font-semibold text-brand'
                            : 'border-[var(--color-border)] text-ink-secondary hover:bg-[var(--color-bg-page)]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Price Links */}
              <div className="mt-5 border-t border-[var(--color-border)] pt-4">
                <p className="text-xs font-semibold text-ink-muted">Kisaran Harga</p>
                <div className="mt-2 flex flex-col gap-1">
                  {pricePresets.map((preset) => {
                    const active =
                      filter.minPrice === preset.min && filter.maxPrice === preset.max;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          onFilterChange({ minPrice: preset.min, maxPrice: preset.max })
                        }
                        className={`rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                          active
                            ? 'bg-brand-soft font-semibold text-brand'
                            : 'text-ink-secondary hover:bg-[var(--color-bg-page)] hover:text-ink'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Full Filter Modal */}
      <FilterModal
        open={filterModalOpen}
        filter={filter}
        resultCount={listings.length}
        onClose={() => setFilterModalOpen(false)}
        onChange={onFilterChange}
        onReset={onResetFilter}
      />
    </main>
  );
}
