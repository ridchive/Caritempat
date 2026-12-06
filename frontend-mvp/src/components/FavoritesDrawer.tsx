import { Heart, Trash2, X } from 'lucide-react';
import type { Listing } from '../types/listing';

interface FavoritesDrawerProps {
  open: boolean;
  items: Listing[];
  onClose: () => void;
  onSelectListing: (listing: Listing) => void;
  onRemoveFavorite: (id: string) => void;
}

export function FavoritesDrawer({
  open,
  items,
  onClose,
  onSelectListing,
  onRemoveFavorite,
}: FavoritesDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Daftar favorit"
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            <h2 className="text-base font-bold text-ink">
              Tempat Favorit ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar favorit"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-[var(--color-bg-subtle)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <Heart className="h-10 w-10 text-ink-muted/40" />
              <p className="mt-3 text-sm font-semibold text-ink">
                Belum ada tempat disimpan
              </p>
              <p className="mt-1 max-w-xs text-xs text-ink-muted">
                Klik ikon hati pada kartu di katalog atau halaman detail untuk menyimpannya di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectListing(item);
                    onClose();
                  }}
                  className="flex cursor-pointer gap-3 rounded-xl border border-[var(--color-border)] p-2.5 transition-colors hover:bg-[var(--color-bg-page)]"
                >
                  <img
                    src={item.images[0]?.url}
                    alt={item.title}
                    className="h-20 w-24 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-ink">{item.priceFormatted}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-ink">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                      {item.location.district}, {item.location.city}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFavorite(item.id);
                    }}
                    aria-label="Hapus dari favorit"
                    className="self-start rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
