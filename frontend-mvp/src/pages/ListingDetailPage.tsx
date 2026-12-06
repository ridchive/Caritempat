import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { buildWhatsAppUrl, getSimilarListings } from '../services/listingService';
import type { Listing } from '../types/listing';

interface ListingDetailPageProps {
  listing: Listing;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: (id: string) => void;
  onSelectListing: (listing: Listing) => void;
  onNotify: (message: string) => void;
}

export function ListingDetailPage({
  listing,
  isFavorite,
  onBack,
  onToggleFavorite,
  onSelectListing,
  onNotify,
}: ListingDetailPageProps) {
  const [phoneRevealed, setPhoneRevealed] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const similarListings = useMemo(() => getSimilarListings(listing, 3), [listing]);

  useEffect(() => {
    setPhoneRevealed(false);
    setLightboxIndex(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [listing.id]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % listing.images.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + listing.images.length) % listing.images.length
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, listing.images.length]);

  function handleShare() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    onNotify('Link halaman tempat berhasil disalin');
  }

  function handleCopyPhone() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(listing.advertiser.phoneFull).catch(() => {});
    }
    onNotify(`Nomor ${listing.advertiser.phoneFull} disalin`);
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    listing.location.mapsQuery
  )}`;

  return (
    <main className="min-h-screen bg-[var(--color-bg-surface)] pb-24 lg:pb-16">
      {/* Full-Width 3-Panel Photo Strip (Matches 99.co SG Screenshot 4) */}
      <section className="relative bg-slate-900">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3">
          {listing.images.slice(0, 3).map((img, idx) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className={`group relative aspect-[4/3] overflow-hidden bg-slate-800 text-left ${
                idx === 1 ? 'hidden sm:block' : ''
              } ${idx === 2 ? 'hidden lg:block' : ''}`}
            >
              <img
                src={img.url}
                alt={`${listing.title} — ${img.label}`}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute right-3 bottom-3 rounded-md bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                {img.label}
              </span>
            </button>
          ))}
        </div>

        {/* Floating Top-Left Back Pill */}
        <button
          type="button"
          onClick={onBack}
          className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-ink shadow-md transition-colors hover:bg-[var(--color-bg-page)] sm:left-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali</span>
        </button>

        {/* Floating Top-Right Save & Share Pills */}
        <div className="absolute top-4 right-4 flex items-center gap-2 sm:right-6">
          <button
            type="button"
            onClick={() => onToggleFavorite(listing.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-ink shadow-md transition-colors hover:bg-[var(--color-bg-page)]"
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-ink-secondary'}`}
            />
            <span className="hidden sm:inline">
              {isFavorite ? 'Tersimpan' : 'Simpan Favorit'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-ink shadow-md transition-colors hover:bg-[var(--color-bg-page)]"
          >
            <Share2 className="h-4 w-4 text-ink-secondary" />
            <span className="hidden sm:inline">Bagikan</span>
          </button>
        </div>

        {/* Bottom-Left Photo Count Trigger */}
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-bold text-ink shadow-md transition-colors hover:bg-white sm:left-6"
        >
          <Camera className="h-4 w-4" />
          <span>Lihat {listing.images.length} Foto</span>
        </button>
      </section>

      {/* Optional Top Pick / Verified Bar */}
      {listing.isTopPick && (
        <div className="bg-top-pick border-b border-amber-200/70">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2 text-xs font-semibold sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Pilihan Utama
            </span>
            <span className="inline-flex items-center gap-1 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Iklan Terverifikasi
            </span>
          </div>
        </div>
      )}

      {/* 2-Column Main Detail Body */}
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Left Column: Information */}
          <div>
            <p className="text-xs font-semibold text-[var(--color-badge-category)]">
              {listing.categoryLabel}
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {listing.title}
            </h1>

            {/* Specs Summary Line */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm font-medium text-ink-secondary">
              {listing.specs.rooms !== undefined && (
                <span>{listing.specs.rooms} Ruang/KT</span>
              )}
              {listing.specs.bathrooms !== undefined && (
                <span>{listing.specs.bathrooms} Kamar Mandi</span>
              )}
              <span>LB {listing.specs.buildingArea} m²</span>
              {listing.specs.landArea && <span>LT {listing.specs.landArea} m²</span>}
              {listing.specs.builtYear && <span>Tahun {listing.specs.builtYear}</span>}
              {listing.specs.tenure && <span>{listing.specs.tenure}</span>}
            </div>

            {/* Transit Badge */}
            {listing.transit && (
              <div className="mt-4 flex items-center gap-2 text-sm text-ink-secondary">
                <span
                  className="rounded px-2 py-0.5 text-xs font-bold text-white"
                  style={{ backgroundColor: listing.transit.lineColor }}
                >
                  {listing.transit.code}
                </span>
                <span>
                  {listing.transit.station} — {listing.transit.walkTime} (
                  {listing.transit.distance})
                </span>
              </div>
            )}

            {/* Address + View on Map */}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                <MapPin className="h-4 w-4 text-ink-muted" />
                {listing.location.address}
              </span>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
              >
                <span>Lihat di peta</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              {listing.location.district}, {listing.location.city}
            </p>

            {/* Section: Detail Tempat */}
            <div className="mt-8 border-t border-[var(--color-border)] pt-7">
              <h2 className="text-lg font-bold text-ink">Detail tempat</h2>
              <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                {Object.entries(listing.details).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-baseline justify-between gap-4 border-b border-[var(--color-border)]/70 pb-2.5 text-sm"
                  >
                    <dt className="text-ink-muted">{key}</dt>
                    <dd className="text-right font-semibold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Section: Deskripsi */}
            <div className="mt-8 border-t border-[var(--color-border)] pt-7">
              <h2 className="text-lg font-bold text-ink">Deskripsi</h2>
              <p className="mt-3 leading-relaxed text-ink-secondary">
                {listing.description}
              </p>
            </div>

            {/* Section: Fasilitas */}
            <div className="mt-8 border-t border-[var(--color-border)] pt-7">
              <h2 className="text-lg font-bold text-ink">Fasilitas utama</h2>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {listing.facilities.map((facility) => (
                  <li
                    key={facility}
                    className="flex items-center gap-2.5 text-sm text-ink-secondary"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                      <Check className="h-3 w-3 stroke-[2.6]" />
                    </span>
                    <span>{facility}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Sticky Lead-Gen Box (Matches 99.co SG Screenshot 4) */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-6 shadow-sm">
              <div className="flex flex-wrap items-baseline gap-2">
                <p className="text-3xl font-extrabold tracking-tight text-ink">
                  {listing.priceFormatted}
                </p>
                {listing.pricePerSqm && (
                  <span className="text-xs font-medium text-ink-muted">
                    {listing.pricePerSqm}
                  </span>
                )}
              </div>

              <p className="mt-1.5 text-xs text-ink-muted">
                Hubungi pengiklan langsung untuk survei lokasi atau negosiasi.
              </p>

              {/* Side-by-Side Call & WhatsApp CTAs */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPhoneRevealed((prev) => !prev)}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  <span>Telepon</span>
                </button>

                <a
                  href={buildWhatsAppUrl(listing)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-wa px-4 text-sm font-semibold text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </div>

              {/* Revealed Phone Number Box */}
              {phoneRevealed && (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-[var(--color-primary-border)] bg-brand-soft px-3.5 py-2.5">
                  <span className="text-sm font-bold text-ink">
                    {listing.advertiser.phoneFull}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-brand shadow-2xs hover:bg-[var(--color-bg-page)]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin</span>
                  </button>
                </div>
              )}

              {/* Advertiser Profile */}
              <div className="mt-6 flex items-center gap-3.5 border-t border-[var(--color-border)] pt-5">
                <img
                  src={listing.advertiser.avatarUrl}
                  alt={listing.advertiser.name}
                  className="h-12 w-12 shrink-0 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-bold text-ink">
                      {listing.advertiser.name}
                    </p>
                    {listing.advertiser.isVerified && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />
                    )}
                  </div>
                  <p className="truncate text-xs font-medium text-ink-secondary">
                    {listing.advertiser.agency}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    {listing.advertiser.listedAgo}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Similar Listings */}
        <section className="mt-14 border-t border-[var(--color-border)] pt-10">
          <h2 className="text-xl font-bold text-ink">Tempat serupa lainnya</h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))]">
            {similarListings.map((item) => (
              <article
                key={item.id}
                onClick={() => onSelectListing(item)}
                className="group cursor-pointer overflow-hidden rounded-xl border border-[var(--color-border)] bg-white transition-shadow hover:shadow-md"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[var(--color-bg-subtle)]">
                  <img
                    src={item.images[0]?.url}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-[var(--color-badge-category)]">
                    {item.categoryLabel}
                  </p>
                  <p className="mt-1 text-lg font-bold text-ink">{item.priceFormatted}</p>
                  <h3 className="mt-0.5 line-clamp-1 text-sm font-semibold text-ink group-hover:text-brand">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted">
                    {item.location.district}, {item.location.city}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-border)] bg-white px-4 py-3 shadow-lg lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-base font-extrabold text-ink">
              {listing.priceFormatted}
            </p>
            <p className="truncate text-[11px] text-ink-muted">
              {listing.advertiser.name}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPhone}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-semibold text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Telepon</span>
            </button>
            <a
              href={buildWhatsAppUrl(listing)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-wa px-3.5 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Galeri foto"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Tutup galeri"
            className="absolute top-4 right-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex(
                (lightboxIndex - 1 + listing.images.length) % listing.images.length
              );
            }}
            aria-label="Foto sebelumnya"
            className="absolute left-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div
            className="max-h-[85vh] max-w-5xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={listing.images[lightboxIndex]?.url}
              alt={listing.images[lightboxIndex]?.label}
              className="max-h-[78vh] w-auto rounded-xl object-contain"
            />
            <p className="mt-3 text-sm font-medium text-white/90">
              {listing.images[lightboxIndex]?.label} ({lightboxIndex + 1} /{' '}
              {listing.images.length})
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex + 1) % listing.images.length);
            }}
            aria-label="Foto berikutnya"
            className="absolute right-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </main>
  );
}
