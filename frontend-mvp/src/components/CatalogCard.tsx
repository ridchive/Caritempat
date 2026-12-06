import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { buildWhatsAppUrl } from '../services/listingService';
import type { Listing } from '../types/listing';

interface CatalogCardProps {
  listing: Listing;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (listing: Listing) => void;
  onKeywordClick: (keyword: string) => void;
  onCopyPhone: (phone: string, name: string) => void;
}

export function CatalogCard({
  listing,
  isFavorite,
  onToggleFavorite,
  onSelect,
  onKeywordClick,
  onCopyPhone,
}: CatalogCardProps) {
  const [imgIndex, setImgIndex] = useState(0);
  const totalImages = listing.images.length;

  function prevImage(e: React.MouseEvent) {
    e.stopPropagation();
    setImgIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
  }

  function nextImage(e: React.MouseEvent) {
    e.stopPropagation();
    setImgIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
  }

  return (
    <article
      onClick={() => onSelect(listing)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] shadow-xs transition-shadow hover:shadow-md"
    >
      {/* Image Carousel */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--color-bg-subtle)]">
        <img
          src={listing.images[imgIndex]?.url}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />

        {/* Top-Right Favorite */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(listing.id);
          }}
          aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur-xs transition-colors hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-ink-secondary'}`}
          />
        </button>

        {/* Left/Right Carousel Arrows */}
        {totalImages > 1 && (
          <>
            <button
              type="button"
              onClick={prevImage}
              aria-label="Foto sebelumnya"
              className="absolute top-1/2 left-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/65"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              aria-label="Foto berikutnya"
              className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/65"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Bottom-Left Photo Count */}
        <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-md bg-black/55 px-2 py-1 text-xs font-medium text-white backdrop-blur-xs">
          <Camera className="h-3.5 w-3.5" />
          <span>{totalImages}</span>
        </div>

        {/* Bottom-Center Dots */}
        {totalImages > 1 && (
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1">
            {listing.images.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-opacity ${
                  idx === imgIndex ? 'w-3 bg-white' : 'w-1.5 bg-white/60'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Optional Top Pick / Verified Strip (Matches 99.co SG Screenshot 3) */}
      {listing.isTopPick && (
        <div className="bg-top-pick flex items-center justify-between px-4 py-1.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" />
            Pilihan Utama
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Terverifikasi
          </span>
        </div>
      )}

      {/* Content Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-xl font-extrabold tracking-tight text-ink">
            {listing.priceFormatted}
          </span>
          {listing.pricePerSqm && (
            <span className="text-xs font-medium text-ink-muted">{listing.pricePerSqm}</span>
          )}
        </div>

        <h3 className="mt-1.5 line-clamp-1 text-[15px] font-bold text-ink group-hover:text-brand">
          {listing.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
          {listing.location.address}, {listing.location.city}
        </p>

        {/* Specs Row */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-ink-secondary">
          {listing.specs.rooms !== undefined && <span>{listing.specs.rooms} Ruang/KT</span>}
          {listing.specs.bathrooms !== undefined && <span>{listing.specs.bathrooms} KM</span>}
          <span>LB {listing.specs.buildingArea} m²</span>
          {listing.specs.landArea && <span>LT {listing.specs.landArea} m²</span>}
          {listing.specs.tenure && <span>{listing.specs.tenure}</span>}
        </div>

        {/* Transit / Access Badge */}
        {listing.transit && (
          <div className="mt-2.5 flex items-center gap-2 text-xs text-ink-secondary">
            <span
              className="rounded px-1.5 py-0.5 text-[11px] font-bold text-white"
              style={{ backgroundColor: listing.transit.lineColor }}
            >
              {listing.transit.code}
            </span>
            <span className="line-clamp-1">
              {listing.transit.station} ({listing.transit.walkTime}, {listing.transit.distance})
            </span>
          </div>
        )}

        {/* Clickable Keyword Tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {listing.keywords.slice(0, 3).map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onKeywordClick(kw);
              }}
              className="inline-flex items-center gap-1 rounded-md bg-brand-soft/70 px-2 py-1 text-[11px] font-medium text-brand transition-colors hover:bg-brand-soft"
            >
              <Search className="h-2.5 w-2.5" />
              <span>{kw}</span>
            </button>
          ))}
        </div>

        {/* Advertiser Footer + Call / WhatsApp CTAs */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={listing.advertiser.avatarUrl}
              alt={listing.advertiser.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">
                {listing.advertiser.name}
              </p>
              <p className="truncate text-[11px] text-ink-muted">
                {listing.advertiser.listedAgo}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCopyPhone(listing.advertiser.phoneFull, listing.advertiser.name);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Telepon</span>
            </button>

            <a
              href={buildWhatsAppUrl(listing)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`WhatsApp ${listing.advertiser.name}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-wa text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
