import { Check, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../config/siteConfig';
import type { ListingFilter, ListingMode, PlaceCategory } from '../types/listing';

interface MegaSearchProps {
  onSearch: (filterPatch: Partial<ListingFilter>) => void;
}

type OpenPopover = 'type' | 'price' | 'rooms' | null;

export function MegaSearch({ onSearch }: MegaSearchProps) {
  const [mode, setMode] = useState<ListingMode>('sewa');
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState<PlaceCategory[]>([]);
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [priceLabel, setPriceLabel] = useState<string>('Kisaran Harga');
  const [minRooms, setMinRooms] = useState<number | undefined>(undefined);
  const [openPopover, setOpenPopover] = useState<OpenPopover>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const pricePresets = mode === 'sewa' ? siteConfig.pricePresetsSewa : siteConfig.pricePresetsJual;

  function handleModeChange(nextMode: ListingMode) {
    setMode(nextMode);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setPriceLabel('Kisaran Harga');
  }

  function toggleCategory(cat: PlaceCategory) {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOpenPopover(null);
    onSearch({
      mode,
      query,
      categories,
      minPrice,
      maxPrice,
      minRooms,
      keyword: undefined,
    });
  }

  const typeButtonLabel =
    categories.length === 0
      ? 'Tipe Tempat'
      : categories.length === 1
        ? siteConfig.categories.find((c) => c.value === categories[0])?.label ?? 'Tipe Tempat'
        : `${categories.length} Tipe Dipilih`;

  const roomButtonLabel = minRooms ? `${minRooms}+ Ruang/Kamar` : 'Ruang & Kamar';

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-4xl">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--color-border)] border-t-[3px] border-t-[var(--color-primary)] bg-[var(--color-bg-surface)] p-4 shadow-[0_14px_38px_-12px_rgba(27,34,64,0.14)] sm:p-5"
      >
        {/* Top Row: Mode + Search Input + Search Button */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-page)] px-3 py-1.5 transition-colors focus-within:border-[var(--color-primary)] focus-within:bg-white">
            {/* Mode Select */}
            <div className="relative flex items-center">
              <select
                aria-label="Mode pencarian"
                value={mode}
                onChange={(e) => handleModeChange(e.target.value as ListingMode)}
                className="cursor-pointer appearance-none bg-transparent py-2 pr-6 pl-1.5 text-sm font-semibold text-brand focus:outline-none"
              >
                {siteConfig.modes.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-1 h-4 w-4 text-brand" />
            </div>

            <span className="mx-2.5 h-6 w-px bg-[var(--color-border-strong)]" aria-hidden="true" />

            {/* Search Input */}
            <Search className="mr-2.5 h-4 w-4 shrink-0 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={siteConfig.searchPlaceholder}
              className="w-full bg-transparent py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none sm:text-[15px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Hapus kata kunci"
                className="ml-1 rounded-full p-1 text-ink-muted hover:bg-[var(--color-bg-subtle)] hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-brand px-8 text-sm font-semibold text-white shadow-xs transition-colors sm:text-[15px]"
          >
            Cari
          </button>
        </div>

        {/* Bottom Row: Centered Quick Filter Pills (like 99.co SG) */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
          {/* Property Type Popover Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === 'type' ? null : 'type')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                categories.length > 0 || openPopover === 'type'
                  ? 'border-[var(--color-primary)] bg-brand-soft text-brand'
                  : 'border-transparent bg-[var(--color-bg-page)] text-ink hover:bg-[var(--color-bg-subtle)]'
              }`}
            >
              <span>{typeButtonLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-75" />
            </button>

            {openPopover === 'type' && (
              <div className="absolute left-0 z-30 mt-2 w-64 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-xl sm:left-1/2 sm:-translate-x-1/2">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink-muted">Pilih tipe tempat</span>
                  {categories.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCategories([])}
                      className="text-xs font-medium text-brand hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {siteConfig.categories.map((cat) => {
                    const active = categories.includes(cat.value);
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => toggleCategory(cat.value)}
                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                          active
                            ? 'bg-brand-soft font-semibold text-brand'
                            : 'text-ink hover:bg-[var(--color-bg-page)]'
                        }`}
                      >
                        <span>{cat.label}</span>
                        {active && <Check className="h-4 w-4 text-brand" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Price Range Popover Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === 'price' ? null : 'price')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                minPrice !== undefined || maxPrice !== undefined || openPopover === 'price'
                  ? 'border-[var(--color-primary)] bg-brand-soft text-brand'
                  : 'border-transparent bg-[var(--color-bg-page)] text-ink hover:bg-[var(--color-bg-subtle)]'
              }`}
            >
              <span>{priceLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-75" />
            </button>

            {openPopover === 'price' && (
              <div className="absolute left-0 z-30 mt-2 w-64 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-xl sm:left-1/2 sm:-translate-x-1/2">
                <div className="mb-2 text-xs font-semibold text-ink-muted">
                  Kisaran harga ({mode === 'sewa' ? 'Sewa' : 'Jual'})
                </div>
                <div className="flex flex-col gap-1">
                  {pricePresets.map((preset) => {
                    const active = minPrice === preset.min && maxPrice === preset.max;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setMinPrice(preset.min);
                          setMaxPrice(preset.max);
                          setPriceLabel(
                            preset.min === undefined && preset.max === undefined
                              ? 'Kisaran Harga'
                              : preset.label
                          );
                          setOpenPopover(null);
                        }}
                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                          active
                            ? 'bg-brand-soft font-semibold text-brand'
                            : 'text-ink hover:bg-[var(--color-bg-page)]'
                        }`}
                      >
                        <span>{preset.label}</span>
                        {active && <Check className="h-4 w-4 text-brand" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Rooms / Spec Popover Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === 'rooms' ? null : 'rooms')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                minRooms !== undefined || openPopover === 'rooms'
                  ? 'border-[var(--color-primary)] bg-brand-soft text-brand'
                  : 'border-transparent bg-[var(--color-bg-page)] text-ink hover:bg-[var(--color-bg-subtle)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 opacity-75" />
              <span>{roomButtonLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-75" />
            </button>

            {openPopover === 'rooms' && (
              <div className="absolute right-0 z-30 mt-2 w-64 rounded-xl border border-[var(--color-border)] bg-white p-3.5 shadow-xl sm:left-1/2 sm:right-auto sm:-translate-x-1/2">
                <div className="mb-2.5 text-xs font-semibold text-ink-muted">
                  Minimal jumlah ruang / kamar
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {siteConfig.roomOptions.map((opt) => {
                    const active = minRooms === opt.value;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setMinRooms(opt.value);
                          setOpenPopover(null);
                        }}
                        className={`rounded-lg border py-2 text-center text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[var(--color-primary)] bg-brand-soft text-brand'
                            : 'border-[var(--color-border)] text-ink hover:bg-[var(--color-bg-page)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
