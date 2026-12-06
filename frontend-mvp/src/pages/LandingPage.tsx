import { ArrowRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MegaSearch } from '../components/MegaSearch';
import { siteConfig } from '../config/siteConfig';
import { getKeywordCounts, getListingsByKeyword } from '../services/listingService';
import type { Listing, ListingFilter } from '../types/listing';

interface LandingPageProps {
  onSearch: (filterPatch: Partial<ListingFilter>) => void;
  onSelectListing: (listing: Listing) => void;
  onSeeAllByKeyword: (keyword: string) => void;
  onSeeAllCatalog: () => void;
}

export function LandingPage({
  onSearch,
  onSelectListing,
  onSeeAllByKeyword,
  onSeeAllCatalog,
}: LandingPageProps) {
  const [activeKeyword, setActiveKeyword] = useState<string>(siteConfig.popularKeywords[0]);

  const keywordCounts = useMemo(
    () => getKeywordCounts(siteConfig.popularKeywords),
    []
  );

  const previewListings = useMemo(
    () => getListingsByKeyword(activeKeyword).slice(0, 3),
    [activeKeyword]
  );

  const activeCount = keywordCounts[activeKeyword] ?? 0;

  return (
    <main>
      {/* Hero Section with Mega Search (Fits cleanly at 1280x800) */}
      <section className="hero-skyline-bg border-b border-[var(--color-border)]/70">
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Temukan Tempat{' '}
              <span className="inline-flex items-center gap-1.5 text-brand">
                <Search className="inline h-7 w-7 stroke-[2.6] sm:h-10 sm:w-10" />
                Ideal
              </span>{' '}
              di {siteConfig.brandName}
            </h1>
            <p className="mt-3.5 text-base text-ink-secondary sm:text-lg">
              {siteConfig.heroSubtitle}
            </p>
          </div>

          <div className="mt-8 sm:mt-10">
            <MegaSearch onSearch={onSearch} />
          </div>
        </div>
      </section>

      {/* Compact Overview + "See All" Section (Matches 99.co SG Screenshot 2) */}
      <section className="bg-[var(--color-bg-surface)] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
                Jelajahi berdasarkan kata kunci
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Pilih kebutuhan populer di bawah atau buka katalog lengkap untuk filter lebih detail.
              </p>
            </div>
            <button
              type="button"
              onClick={onSeeAllCatalog}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
            >
              <span>Lihat semua katalog</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Horizontal Keyword Chips */}
          <div className="no-scrollbar mt-5 flex gap-2.5 overflow-x-auto pb-2">
            {siteConfig.popularKeywords.map((kw) => {
              const isActive = kw === activeKeyword;
              const count = keywordCounts[kw] ?? 0;
              return (
                <button
                  key={kw}
                  type="button"
                  onClick={() => setActiveKeyword(kw)}
                  className={`shrink-0 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-[var(--color-primary-border)] bg-brand-soft font-semibold text-brand'
                      : 'border-[var(--color-border)] bg-[var(--color-bg-page)] text-ink-secondary hover:border-[var(--color-border-strong)] hover:text-ink'
                  }`}
                >
                  {kw} ({count})
                </button>
              );
            })}
          </div>

          {/* 4-Column Row: 3 Preview Cards + 1 "See All" Card */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))]">
            {previewListings.map((item) => (
              <article
                key={item.id}
                onClick={() => onSelectListing(item)}
                className="group cursor-pointer"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[var(--color-bg-subtle)]">
                  <img
                    src={item.images[0]?.url}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  {/* Subtle gallery indicator dots */}
                  <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1">
                    {item.images.slice(0, 4).map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 rounded-full ${
                          idx === 0 ? 'w-3 bg-white' : 'w-1.5 bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-3">
                  <p className="text-xs font-semibold text-[var(--color-badge-category)]">
                    {item.categoryLabel}
                  </p>
                  <p className="mt-1 text-lg font-bold text-ink">{item.priceFormatted}</p>
                  <h3 className="mt-0.5 line-clamp-1 text-sm font-medium text-ink group-hover:text-brand">
                    {item.location.address}
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted">
                    {item.specs.rooms ? `${item.specs.rooms} Ruang` : item.categoryLabel}
                    {item.specs.bathrooms ? `, ${item.specs.bathrooms} KM` : ''}
                    {` — ${item.specs.buildingArea} m²`}
                  </p>
                </div>
              </article>
            ))}

            {/* 4th Card: "See All Listings in This Keyword" */}
            <button
              type="button"
              onClick={() => onSeeAllByKeyword(activeKeyword)}
              className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-[var(--color-primary-border)] bg-[var(--color-bg-surface)] p-6 text-center transition-colors hover:bg-brand-soft/60"
            >
              <span className="text-base font-medium text-ink">
                Lihat semua tempat
                <br />
                pada kategori ini
              </span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                <Search className="h-4 w-4" />
                <span>
                  {activeKeyword} ({activeCount})
                </span>
              </span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
