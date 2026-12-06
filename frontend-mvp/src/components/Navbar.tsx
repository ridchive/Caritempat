import { Heart, MapPin, Menu, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { siteConfig } from '../config/siteConfig';
import type { ListingMode } from '../types/listing';

interface NavbarProps {
  currentView: 'landing' | 'catalog' | 'detail';
  favoriteCount: number;
  onGoHome: () => void;
  onOpenCatalog: (mode?: ListingMode | 'semua') => void;
  onOpenFavorites: () => void;
  onOpenPostAdInfo: () => void;
}

export function Navbar({
  currentView,
  favoriteCount,
  onGoHome,
  onOpenCatalog,
  onOpenFavorites,
  onOpenPostAdInfo,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg-surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Primary Links */}
        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2 text-left transition-opacity hover:opacity-85"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
              <MapPin className="h-4 w-4 stroke-[2.4]" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-ink">
              {siteConfig.brandName}
            </span>
          </button>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            <button
              type="button"
              onClick={() => onOpenCatalog('sewa')}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-ink"
            >
              Sewa
            </button>
            <button
              type="button"
              onClick={() => onOpenCatalog('jual')}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-ink"
            >
              Jual
            </button>
            <button
              type="button"
              onClick={() => onOpenCatalog('semua')}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                currentView === 'catalog'
                  ? 'bg-brand-soft text-brand'
                  : 'text-ink-secondary hover:bg-[var(--color-bg-subtle)] hover:text-ink'
              }`}
            >
              Katalog
            </button>
          </nav>
        </div>

        {/* Right: Favorites & Post Ad CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={onOpenFavorites}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-ink"
          >
            <Heart
              className={`h-4 w-4 ${favoriteCount > 0 ? 'fill-rose-500 text-rose-500' : ''}`}
            />
            <span>Favorit</span>
            {favoriteCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-semibold text-white">
                {favoriteCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenPostAdInfo}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors"
          >
            <Plus className="h-4 w-4 stroke-[2.4]" />
            <span>Pasang Iklan</span>
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onOpenFavorites}
            aria-label="Favorit"
            className="relative rounded-lg p-2 text-ink-secondary hover:bg-[var(--color-bg-subtle)]"
          >
            <Heart
              className={`h-5 w-5 ${favoriteCount > 0 ? 'fill-rose-500 text-rose-500' : ''}`}
            />
            {favoriteCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                {favoriteCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Menu"
            className="rounded-lg p-2 text-ink hover:bg-[var(--color-bg-subtle)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--color-border)] bg-[var(--color-bg-surface)] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCatalog('sewa');
              }}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-ink hover:bg-[var(--color-bg-subtle)]"
            >
              Sewa Tempat
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCatalog('jual');
              }}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-ink hover:bg-[var(--color-bg-subtle)]"
            >
              Jual Tempat
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCatalog('semua');
              }}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-ink hover:bg-[var(--color-bg-subtle)]"
            >
              Semua Katalog
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPostAdInfo();
              }}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Pasang Iklan</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
