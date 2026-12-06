import { Check, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import type { ListingFilter, ListingMode, PlaceCategory } from '../types/listing';

interface FilterModalProps {
  open: boolean;
  filter: ListingFilter;
  resultCount: number;
  onClose: () => void;
  onChange: (patch: Partial<ListingFilter>) => void;
  onReset: () => void;
}

export function FilterModal({
  open,
  filter,
  resultCount,
  onClose,
  onChange,
  onReset,
}: FilterModalProps) {
  if (!open) return null;

  const pricePresets =
    filter.mode === 'jual' ? siteConfig.pricePresetsJual : siteConfig.pricePresetsSewa;

  function toggleCategory(cat: PlaceCategory) {
    const exists = filter.categories.includes(cat);
    const next = exists
      ? filter.categories.filter((c) => c !== cat)
      : [...filter.categories, cat];
    onChange({ categories: next });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Filter katalog tempat"
    >
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-[var(--color-bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
          <h2 className="text-lg font-bold text-ink">Filter Pencarian</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup filter"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-[var(--color-bg-subtle)] hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Mode */}
          <div>
            <p className="text-sm font-semibold text-ink">Tipe Iklan</p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {(
                [
                  { value: 'semua', label: 'Semua' },
                  { value: 'sewa', label: 'Sewa' },
                  { value: 'jual', label: 'Jual' },
                ] as { value: ListingMode | 'semua'; label: string }[]
              ).map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() =>
                    onChange({
                      mode: m.value,
                      minPrice: undefined,
                      maxPrice: undefined,
                    })
                  }
                  className={`rounded-xl border py-2.5 text-sm font-semibold transition-colors ${
                    filter.mode === m.value
                      ? 'border-[var(--color-primary)] bg-brand-soft text-brand'
                      : 'border-[var(--color-border)] text-ink-secondary hover:bg-[var(--color-bg-page)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <p className="text-sm font-semibold text-ink">Tipe Tempat</p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {siteConfig.categories.map((cat) => {
                const active = filter.categories.includes(cat.value);
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => toggleCategory(cat.value)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'border-[var(--color-primary)] bg-brand-soft font-semibold text-brand'
                        : 'border-[var(--color-border)] text-ink-secondary hover:bg-[var(--color-bg-page)]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    {active && <Check className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Presets */}
          <div>
            <p className="text-sm font-semibold text-ink">Kisaran Harga</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {pricePresets.map((preset) => {
                const active =
                  filter.minPrice === preset.min && filter.maxPrice === preset.max;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onChange({ minPrice: preset.min, maxPrice: preset.max })
                    }
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--color-primary)] bg-brand-soft text-brand'
                        : 'border-[var(--color-border)] text-ink-secondary hover:bg-[var(--color-bg-page)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Min Rooms */}
          <div>
            <p className="text-sm font-semibold text-ink">Minimal Ruang / Kamar</p>
            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {siteConfig.roomOptions.map((opt) => {
                const active = filter.minRooms === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onChange({ minRooms: opt.value })}
                    className={`rounded-lg border py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--color-primary)] bg-brand-soft text-brand'
                        : 'border-[var(--color-border)] text-ink-secondary hover:bg-[var(--color-bg-page)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--color-border)] px-5 py-4">
          <button
            type="button"
            onClick={onReset}
            className="rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-ink-secondary hover:bg-[var(--color-bg-page)]"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            Lihat {resultCount} Tempat
          </button>
        </div>
      </div>
    </div>
  );
}
