# Frontend Design & Architecture Blueprint — Caritempat (Referensi: 99.co/id)

> **Status Dokumen:** `LIVING DRAFT v0.1` (Pra-PRD / Eksplorasi Frontend)
> **Sifat Dokumen:** Sangat fleksibel dan **sengaja dirancang agar mudah dirombak besar-besaran** setelah diskusi PRD bersama client.
> **Batasan Teknis:** **Frontend-First & Backend-Agnostic.** Tidak ada ketergantungan ke database, autentikasi backend, atau API produksi. Backend dibiarkan kosong/bebas untuk dirancang belakangan.

---

## 1. Ringkasan Konsep & Model Bisnis

Website ini mengadopsi pola **Property / Place Advertising & Lead-Generation Directory** seperti **99.co/id**:

* **Fungsi Utama:** Menampilkan iklan tempat/properti (pencarian, filter, eksplorasi detail, dan perbandingan) untuk menghubungkan pencari tempat dengan pemilik/pengiklan.
* **Non-Transactional:** **Tidak ada** keranjang belanja, sistem booking/kalender transaksi, pembayaran online, atau escrow di dalam website.
* **Tujuan Konversi (Lead-Gen):**
  1. Klik tombol **WhatsApp** (langsung mengarah ke chat pengiklan dengan pesan template).
  2. Klik **Tampilkan Nomor Telepon** (masked → reveal).
  3. Mengirim **Pertanyaan / Inquiry** singkat lewat form di halaman detail.
  4. Menyimpan iklan ke **Wishlist / Favorit**.
  5. Mengklik **Pasang Iklan** untuk pemilik/agen yang ingin mendaftarkan tempat.

> **Catatan Fleksibilitas (`[CONFIGURABLE]`):**
> Di seluruh dokumen ini, elemen yang diberi tanda `[CONFIGURABLE]` dapat diganti domainnya kapan saja (misalnya dari *Properti/Rumah* menjadi *Venue Acara, Ruang Usaha/Ruko, Kos/Hunian, Coworking, Gudang, atau Campuran*).

---

## 2. Arsitektur Frontend-First (Backend Kosong & Mudah Dirombak)

Agar frontend bisa langsung dibangun, dipreview, dan didemokan ke client **tanpa mengunci desain backend**, terapkan pemisahan layer berikut:

```text
frontend/
├── config/
│   └── siteConfig.ts          # Nama brand, warna tema, daftar kategori, label tab [CONFIGURABLE]
├── types/
│   └── listing.ts             # Kontrak data (interface) yang masih draft & mudah diubah
├── data/
│   └── mockListings.ts        # Dummy data realistis (12–20 item) untuk simulasi penuh
├── services/
│   └── listingService.ts      # Adapter layer: saat ini baca mockListings & localStorage;
│                              # nanti tinggal ganti isinya ke fetch('/api/...') tanpa ubah UI
├── components/                # Komponen UI modular (Navbar, SearchBar, ListingCard, FilterModal, dll.)
└── pages/                     # Halaman utama (Home, SearchResults, ListingDetail, Wishlist, PostAd)
```

### Aturan Decoupling Backend
1. **Zero Backend Coupling:** Komponen UI **tidak boleh** memanggil API backend secara langsung. Semua data masuk lewat `services/listingService.ts` (atau props/dummy JSON).
2. **State Sementara di Browser:** Fitur interaktif seperti *Wishlist/Favorit*, *Riwayat Pencarian*, *Filter*, dan *Submit Inquiry* cukup menggunakan state lokal + `localStorage` + notifikasi toast simulasi.
3. **Siap Integrasi ke Stack Apa Saja:** Karena UI dipisah berbasis komponen + kontrak data, nantinya bebas disambungkan ke Laravel (Blade/Livewire/Inertia), REST API, GraphQL, atau headless CMS.

---

## 3. Design System & Visual Tokens (Referensi 99.co/id)

Seluruh warna, tipografi, dan radius wajib didefinisikan sebagai **CSS Variables / Design Tokens** agar jika client ingin mengganti identitas warna/brand, cukup ubah di satu file.

### 3.1 Palet Warna `[CONFIGURABLE]`

| Token | Nilai Default (Ref. 99.co/id) | Fungsi Penggunaan |
| :--- | :--- | :--- |
| `--color-primary` | `#284593` (Royal Blue) | Background hero, tombol CTA utama (`Cari`, `Pasang Iklan`, `Kirim`), tab/radio aktif |
| `--color-primary-dark` | `#0F1B3D` (Deep Navy) | Heading utama, background global footer, teks kontras tinggi |
| `--color-primary-soft` | `#EEF3FF` (Ice Blue) | Aksen latar section, pill `Lihat di Peta`, card prompt lokasi, highlight ringan |
| `--color-cta-wa` | `#3FC858` (WhatsApp Green) | Tombol konversi utama **WhatsApp** di setiap listing card & halaman detail |
| `--color-accent-link` | `#2563EB` (Verified Blue) | Badge terverifikasi, link teks, indikator aktif |
| `--color-bg-page` | `#F7F8FA` (Off-White) | Latar belakang halaman pencarian & area konten |
| `--color-bg-surface` | `#FFFFFF` (Pure White) | Permukaan card, navbar sticky, modal, input |
| `--color-border` | `#E5E7EB` (Light Gray) | Garis tepi card (1px), divider tabel, input border |
| `--color-text-muted` | `#64748B` (Slate Gray) | Lokasi, metadata waktu update, teks pendukung |

### 3.2 Tipografi `[CONFIGURABLE]`
* **Font Family:** `Figtree` (Google Fonts) — geometric sans-serif yang bersih, modern, dan sangat terbaca untuk angka harga. (Alternatif: `Plus Jakarta Sans` atau `Inter`).
* **Hierarki Teks:**
  * **Harga Listing:** Bold (`700`), menonjol, warna `--color-primary-dark` (misal `Rp 270 Juta/Tahun` atau `Rp 81,45 Juta/Bulan`).
  * **Judul Card:** SemiBold (`600`), maksimal 1–2 baris dengan *line-clamp*.
  * **Metadata & Specs:** Regular/Medium (`400–500`), ukuran `12px–14px`, warna `--color-text-muted`.

### 3.3 Radius, Elevasi & Komponen Dasar
* **Border Radius:**
  * Card besar & modal: `12px–16px` (`rounded-xl` / `rounded-2xl`)
  * Tombol, input, mini-card: `8px–10px` (`rounded-lg`)
  * Filter pills, tab toggle, chip kategori: `9999px` (`rounded-full`)
* **Shadow:** Ringan pada listing card (`shadow-sm` → `hover:shadow-md`), lebih tegas pada sticky contact card & modal (`shadow-lg`).

---

## 4. Peta Halaman (Sitemap)

| No | Halaman | Route Draft | Prioritas Prototype | Keterangan |
| :-: | :--- | :--- | :---: | :--- |
| 1 | **Homepage** | `/` | **Wajib (P0)** | Landing page, hero search, kategori cepat, highlight listing |
| 2 | **Pencarian & Hasil Listing** | `/cari` | **Wajib (P0)** | Filter lengkap, sort, List/Grid view, pagination |
| 3 | **Detail Tempat / Listing** | `/listing/:slug` | **Wajib (P0)** | Galeri foto, spesifikasi, fasilitas, lokasi/POI, sticky contact card |
| 4 | **Wishlist / Favorit** | `/favorit` | Opsional (P1) | Daftar listing yang disimpan user (via `localStorage`) |
| 5 | **Pasang Iklan (UI Draft)** | `/pasang-iklan` | Opsional (P2) | Form multi-step simulasi untuk pemilik/pengiklan (tanpa submit DB) |

---

## 5. Blueprint Detail Per Halaman

### 5.1 Global Chrome (Navbar & Footer)

#### A. Header / Navigation Bar
* **State 1 — Di atas Hero Homepage (Desktop):** Latar transparan di atas banner biru, logo putih di kiri, menu tengah dalam wadah pill gelap transparan (`[CONFIGURABLE]`: misal *Dijual, Disewa, Pilihan Baru, Panduan, Telusuri*), sisi kanan: tombol `Wishlist`, CTA solid biru `+ Pasang Iklan Gratis`, dan link `Daftar / Masuk` (opsional).
* **State 2 — Scrolled / Halaman Dalam (Sticky):** Latar putih solid (`#FFFFFF`) dengan border bawah halus, logo & teks gelap, `Wishlist` outlined, dan `+ Pasang Iklan Gratis` solid.
* **Dropdown `Telusuri` (Mega-Menu):** Menampilkan kategori unggulan + daftar wilayah/kota populer sebagai chip cepat.
* **Mobile (< 768px):** Logo di kiri, tombol `Pasang Iklan` ringkas + ikon Hamburger menu (membuka drawer navigasi).

#### B. Global Footer
* Latar **Deep Navy** (`#0F1B3D`) dengan teks putih/abu terang.
* Kolom kiri: Logo, deskripsi singkat platform, kontak (email, telepon, alamat).
* 3 kolom link navigasi (`Perusahaan`, `Temukan / Kategori`, `Bantuan & Legal`).
* Baris bawah: Ikon media sosial, hak cipta, dan tombol `↑ Kembali ke Atas`.

---

### 5.2 Halaman 1: Homepage (`/`)

Susunan section dari atas ke bawah (setiap section modular & bisa disembunyikan/diaktifkan via config):

1. **Hero Section + Floating Search Card**
   * Banner lebar bernuansa `--color-primary` dengan headline kuat (`[CONFIGURABLE]`, misal: *"Cari dan Pasang Iklan Tempat #SegampangItu"*).
   * **Search Card** (kotak gelap transparan membungkus bar pencarian putih):
     * **Mode Toggle (Pill Tabs):** Misal `Sewa` / `Beli` *(atau `[CONFIGURABLE]`: `Harian` / `Bulanan` / `Tahunan`)*.
     * **Dropdown Tipe Tempat:** Membuka popover grid (3–4 kolom) berisi ikon + radio untuk tipe tempat (`[CONFIGURABLE]`: misal *Rumah, Apartemen, Ruko, Kost, Kantor, Gudang, Kios, Tanah, Villa, Gedung, Komersial*, dll.).
     * **Input Lokasi / Kata Kunci:** Placeholder dinamis (misal *"Jakarta Selatan"*, *"Dekat MRT"*, *"Bandung"*).
     * **Tombol CTA:** `Cari` (solid primary).
2. **Quick Category Icon Strip**
   * 6–8 shortcut ikon horizontal (scrollable di mobile) untuk akses cepat ke kategori populer + badge `Baru` pada item tertentu.
3. **Promo / Highlight Banner Carousel** `[OPTIONAL]`
   * Carousel 2–3 kartu banner promosi horizontal.
4. **Rekomendasi Utama (Featured Split Card)** `[OPTIONAL]`
   * Latar dengan aksen warna `--color-primary-soft`.
   * Kartu besar terbagi 2: Kiri = carousel foto + badge `REKOMENDASI` + overlay nama pengelola terverifikasi; Kanan = judul, lokasi, harga mulai, ringkasan singkat, tombol `Lihat Detail`.
5. **Carousel Listing Pilihan (Per Kategori / Lokasi)**
   * Header dengan judul (misal *"Pilihan Tempat di [Kota]"*) + pill toggle (`Sewa` / `Jual`) + link `Lihat Lainnya`.
   * Horizontal scroll / slider berisi **Grid Listing Cards** (lengkap dengan foto, harga, spesifikasi ringkas, chip jarak lokasi/POI, dan tombol **WhatsApp**).
   * Dapat diulang untuk kategori kedua (misal: *Pilihan Tempat Komersial*).
6. **Banner CTA "Pasang Iklan Gratis"**
   * Banner penuh dengan teks ajakan bagi pemilik tempat/properti untuk beriklan gratis + tombol `Mulai Pasang Iklan`.
7. **Value Proposition ("Mengapa Cari di Caritempat?")**
   * Kartu putih elevasi dengan 3 pilar + ikon (`Terpercaya`, `Banyak Kemudahan`, `Beragam Pilihan`).
8. **Panduan / Artikel Carousel** `[OPTIONAL]`
   * 3–4 kartu artikel tips mencari/menyewa tempat.
9. **SEO / Directory Link Matrix** `[OPTIONAL]`
   * Tab kategori + grid tautan lokasi populer (dapat diaktifkan nanti jika fokus SEO).

---

### 5.3 Halaman 2: Pencarian & Hasil Listing (`/cari`)

1. **Search & Filter Bar (Sticky di bawah Navbar)**
   * Input pencarian lokasi/keyword + tombol ikon **Simpan Pencarian**.
   * Baris Filter Pill:
     * Kiri (Quick Filters): `Harga ∨`, `Tipe / Periode ∨`, `Spesifikasi Utama ∨` (`[CONFIGURABLE]`, misal Kamar Tidur / Kapasitas / Luas).
     * Kanan: `Urutkan ⇅` (dropdown: *Diutamakan, Terbaru, Harga Terendah, Harga Tertinggi, Luas Terbesar/Terkecil*) dan tombol `Filter ☰` (membuka Filter Modal lengkap).
2. **Filter Modal Lengkap (`Filter Hasil Pencarian`)**
   * Scrollable body dengan sticky footer: tombol `Reset` + tombol `Lihat Hasil (N)` yang menghitung live dari mock data.
   * Isi filter: Tipe Iklan, Grid Tipe Tempat, Penawaran Khusus (chip: *Tanpa Perantara, Bisa Nego, Iklan Baru, Terverifikasi*), Kisaran Harga (input Min/Maks + preset chip), Luas Tanah/Bangunan (Min/Maks `m²`), Stepper (`-`/`+`) untuk spesifikasi ruangan/kapasitas.
3. **Header Hasil & View Mode Switcher**
   * Judul H1 dinamis (misal *"Sewa Tempat di Indonesia"*) + ringkasan jumlah (*"Menampilkan X tempat | Halaman 1 dari Y"*).
   * **Segmented Toggle Bar:** `List View` | `Grid View`.
4. **Layout Hasil Pencarian**
   * **List View (Desktop):** 2 kolom — ~66% kiri daftar **List Card** vertikal + ~33% kanan sidebar sticky (banner promo / CTA pasang iklan / info tips). Disisipi 1 kartu prompt lokasi berlatar `--color-primary-soft` (*"Lagi cari tempat di area mana?"* + chip kota populer).
   * **Grid View (Desktop):** Full-width **4 kolom** (2 kolom tablet, 1 kolom mobile) berisi **Grid Card**.
5. **Anatomi Listing Card**
   * **Media:** Foto rasio 4:3 atau 16:10, badge jumlah foto (`📷 12`) di kanan bawah, tombol **Share** & **Favorit (♡)** di kanan atas.
   * **Badges:** Tipe tempat (`Ruko`, `Rumah`), status (`Furnished`, `Iklan Baru`, `Terverifikasi`).
   * **Info Utama:** Harga bold, Judul (truncate 1–2 baris), Lokasi (kecamatan, kota).
   * **Spesifikasi Ringkas:** Baris ikon + angka (`[CONFIGURABLE]`, misal Luas Bangunan, Luas Tanah, Kamar/Kapasitas, Daya Listrik).
   * **POI Chips (Opsional):** Chip horizontal jarak ke titik penting (misal `Stasiun 1,2 km`).
   * **Footer Card (Lead-Gen Bar):** Avatar/inisial pengiklan + badge terverifikasi + nama pengiklan + tanggal update; tombol **Telepon** (outlined) + tombol **WhatsApp** (solid hijau `#3FC858`).
6. **Pagination & Empty State**
   * Navigasi halaman numerik (`1 2 3 ...`) di tengah bawah.
   * Empty state ramah jika filter tidak menemukan hasil, dilengkapi tombol `Reset Semua Filter`.

---

### 5.4 Halaman 3: Detail Tempat / Listing (`/listing/:slug`)

1. **Top Navigation & Galeri Foto**
   * **Breadcrumbs:** `Beranda / Sewa / Kategori / Kota / Area`.
   * **Galeri Foto Strip (Desktop):** Layout strip/mosaic lebar dengan navigasi panah, indikator titik, dan tombol klik untuk membuka **Lightbox Fullscreen**.
   * **Floating Overlay Pills:** Kiri atas `← Kembali`, kanan atas `♡ Favorit` dan `🔗 Bagikan`.
2. **Body 2 Kolom (Desktop: ~65% Kiri / ~35% Sticky Kanan)**
   * **Kolom Kiri (Informasi Lengkap):**
     1. *Header Listing:* Meta pills (Tipe, Mode, Tanggal Diperbarui), H1 Judul, Subtitle Lokasi, tombol pill `📍 Lihat di Peta` (scroll ke section lokasi).
     2. *Key Specs Grid:* 4 mini-card elevasi untuk 4 spesifikasi terpenting (`[CONFIGURABLE]`, misal Luas Bangunan, Luas Tanah, Kamar/Ruangan, Parkir/Listrik).
     3. *Tabel Detail Spesifikasi:* Grid 2 kolom key-value (Sertifikat, Interior, Lantai, Daya Listrik, Kondisi, dll.) dengan tombol `Lihat Selengkapnya ∨`.
     4. *Rangkuman / Highlight:* Box berborder dengan poin keunggulan utama.
     5. *Deskripsi:* Teks deskripsi lengkap dari pengiklan dengan toggle `Lihat Selengkapnya ∨`.
     6. *Fasilitas:* Terbagi 2 sub-bagian (*Fasilitas Unit* & *Fasilitas Area*) dalam grid 3 kolom berisi ikon + label (AC, WiFi, Parkir, Keamanan 24 Jam, dll.).
     7. *Lokasi & Area Sekitar:* Alamat ringkas, preview peta statis/placeholder (dengan tombol `Lihat Peta`), dan daftar **POI Terdekat** bertab (`Terdekat`, `Transportasi`, `Pendidikan`, `Kesehatan`, `Lainnya`).
     8. *Widget Pertanyaan (Inquiry):* Tampilan ala chat dengan avatar pengiklan, sapaan singkat, textarea (`0/200` karakter) dengan template pertanyaan, dan tombol `Kirim` (simulasi toast di mode frontend-only).
   * **Kolom Kanan (Sticky Contact / Lead-Gen Card):**
     * Mengikuti scroll pengguna di desktop.
     * Menampilkan: **Harga** besar & jelas (termasuk satuan `/Bulan`, `/Tahun`, atau harga jual), profil pengiklan (avatar, nama, agensi/pemilik, badge terverifikasi, ID/NIB tersamar opsional).
     * Tombol **WhatsApp** full-width (solid hijau `#3FC858`).
     * Tombol **Telepon** full-width (outlined, menampilkan nomor tersamar `+62813xxxx` → klik untuk menampilkan nomor penuh & tombol salin).
     * **PENTING:** Tidak ada tombol *Pesan Sekarang / Bayar / Checkout*.
3. **Mobile Sticky Bottom Bar (< 768px)**
   * Di layar mobile, sticky contact card pindah menjadi bar mengambang di bawah layar berisi Harga singkat + tombol `Telepon` + tombol `WhatsApp`.
4. **Section Bawah (Full Width)**
   * **Listing Serupa:** Grid 4 kolom (carousel di mobile) berisi tempat lain dengan kategori/area mirip.
   * Link kecil `Laporkan Iklan` (membuka modal laporan sederhana) + tombol mengambang `↑ Kembali ke Atas`.

---

## 6. Draft Kontrak Data (Mock Data Schema)

Skema ini sengaja dibuat generik agar cocok untuk properti maupun jenis tempat lainnya, dan mudah diubah saat backend mulai dibuat:

```ts
export interface Listing {
  id: string;
  slug: string;
  title: string;
  listingMode: 'sewa' | 'jual'; // [CONFIGURABLE] misal tambah 'harian'
  rentPeriod?: 'hari' | 'bulan' | 'tahun';
  category: string; // [CONFIGURABLE] misal 'rumah' | 'ruko' | 'kantor' | 'gudang' | 'kost' | 'venue'
  price: number;
  priceLabel: string; // misal "Rp 81,45 Juta/Bulan"
  isNegotiable?: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  badges: string[]; // misal ["Furnished", "Tanpa Perantara"]
  location: {
    area: string;
    city: string;
    province: string;
    addressLabel: string;
    lat?: number;
    lng?: number;
  };
  images: string[];
  keySpecs: {
    label: string; // [CONFIGURABLE]
    value: string;
    icon: string;
  }[];
  details: Record<string, string>; // key-value bebas untuk tabel detail
  highlights: string[];
  description: string;
  facilities: {
    unit: string[];
    area: string[];
  };
  nearbyPoi: {
    category: 'terdekat' | 'transportasi' | 'pendidikan' | 'kesehatan' | 'lainnya';
    name: string;
    distance: string;
  }[];
  advertiser: {
    name: string;
    agency?: string;
    isVerified: boolean;
    avatarUrl?: string;
    phoneMasked: string;
    phoneFull: string;
    whatsappNumber: string;
  };
  updatedAt: string;
}
```

---

## 7. Checklist Rombak Cepat (Untuk Diskusi PRD dengan Client)

Gunakan daftar ini saat meeting dengan client untuk menentukan bagian mana yang dipertahankan, diubah, atau dihapus:

- [ ] **Domain & Kategori Tempat:** Fokus ke properti umum (rumah/ruko/kost/tanah), komersial/ruang usaha saja, atau venue/tempat acara?
- [ ] **Mode Iklan:** Hanya `Sewa`, `Jual & Sewa`, atau `Sewa Harian / Bulanan / Tahunan`?
- [ ] **Identitas Brand:** Nama website, logo, dan warna primer (apakah tetap biru korporat atau diganti sesuai warna brand client?).
- [ ] **Fitur Khusus 99.co yang Dihapus/Disimpan:** Fitur *Simulasi KPR / Bank Partner* pada 99.co **sengaja tidak dimasukkan sebagai wajib** di blueprint ini — konfirmasi ke client apakah perlu atau tidak.
- [ ] **Alur Pasang Iklan:** Apakah siapa saja bisa pasang iklan sendiri (self-service), atau semua iklan diinput admin (curated)?
- [ ] **Kontak Pengiklan:** Apakah langsung ke WhatsApp pemilik/agen, atau diarahkan ke WhatsApp admin Caritempat terlebih dahulu?
- [ ] **Peta Interaktif:** Apakah cukup preview peta + link Google Maps, atau butuh integrasi Mapbox/Leaflet/Google Maps penuh?

---

## 8. Master Prompt — Siap Pakai untuk Generate Website Frontend

Salin prompt di bawah ini (dan ubah bagian `[CONFIGURABLE]` bila perlu) untuk langsung men-generate prototype frontend interaktif:

```markdown
Buatkan prototype aplikasi web **FRONTEND-ONLY** untuk platform direktori & iklan tempat bernama **Caritempat** yang terinspirasi dari desain UI/UX **99.co/id**.

### Prinsip Wajib
1. **Non-Transactional (Advertising & Lead-Gen Only):** TIDAK BOLEH ada keranjang belanja, booking/checkout, atau pembayaran online. Semua konversi hanya melalui tombol **WhatsApp**, **Tampilkan Nomor Telepon**, **Form Pertanyaan (Inquiry)**, dan **Wishlist/Favorit**.
2. **Backend-Agnostic / Backend Kosong:** Jangan membuat backend, database, atau API server. Gunakan arsitektur terpisah (`config/siteConfig`, `types/listing`, `data/mockListings`, dan `services/listingService`) dengan 12–16 data dummy berbahasa Indonesia yang realistis. Simpan state Favorit di `localStorage`.
3. **Mudah Dirombak:** Gunakan CSS Variables / Tailwind theme tokens untuk semua warna dan teks konfigurasi di `siteConfig` agar mudah diubah setelah revisi client.

### Gaya Visual & Design System
- Font: `Figtree` (Google Fonts), clean geometric sans-serif dengan kontras kuat pada harga dan heading.
- Warna default (via CSS tokens): Primary Royal Blue (`#284593`), Deep Navy (`#0F1B3D`), Ice-Blue Accent (`#EEF3FF`), WhatsApp Green (`#3FC858`), Page BG (`#F7F8FA`), Card White (`#FFFFFF`).
- Desain modern, bersih, card dengan `rounded-xl`, pill tabs `rounded-full`, shadow lembut, responsif penuh (Desktop, Tablet, Mobile).

### Halaman & Fitur yang Harus Dibangun
1. **Global Navbar & Footer:**
   - Navbar transparan di atas hero homepage, berubah menjadi sticky putih saat scroll. Berisi logo, menu navigasi, tombol Wishlist (dengan badge counter), dan CTA `+ Pasang Iklan`. Responsif dengan hamburger drawer di mobile.
   - Footer berwarna Deep Navy dengan info singkat, kolom link, dan tombol `Kembali ke Atas`.
2. **Homepage (`/`):**
   - Hero banner warna primary + **Floating Search Card** (tab `Sewa` / `Jual`, dropdown tipe tempat berbentuk icon grid, input lokasi/keyword, tombol `Cari`).
   - Quick Category Icon Strip (8 kategori tempat).
   - Section Rekomendasi Utama (split card besar).
   - Carousel/Grid Listing Pilihan dengan toggle `Sewa` / `Jual`, chip POI, tombol Favorit, dan tombol WhatsApp.
   - Banner CTA `Pasang Iklan Gratis` & section 3 pilar keunggulan (`Mengapa Caritempat?`).
3. **Halaman Pencarian & Hasil Listing (`/cari`):**
   - Sticky search & filter pill bar (`Harga`, `Tipe`, `Urutkan`, tombol `Filter Lengkap`).
   - **Filter Modal Lengkap** (tipe iklan, kategori, kisaran harga min/maks + preset, penawaran khusus, tombol Reset & live count hasil).
   - Toggle **List View** (split horizontal + sidebar sticky) dan **Grid View** (4 kolom desktop).
   - Card menampilkan foto + jumlah foto, badge, harga, judul, lokasi, spesifikasi ringkas, info pengiklan terverifikasi, tombol Telepon & WhatsApp.
   - Pagination dan empty state.
4. **Halaman Detail Listing (`/listing/:slug`):**
   - Breadcrumbs + Galeri foto dengan preview strip dan lightbox modal + tombol floating `Kembali`, `Favorit`, `Bagikan`.
   - Layout 2 kolom desktop (~65% kiri / ~35% kanan sticky):
     - Kiri: Meta badges, judul, lokasi, 4 Key Spec Cards, tabel Detail Spesifikasi (expandable), Rangkuman highlight, Deskripsi (expandable), Fasilitas Unit & Area (icon grid), Lokasi & daftar POI terdekat bertab, serta widget Pertanyaan/Inquiry (simulasi submit dengan toast).
     - Kanan (Sticky Contact Card): Harga menonjol, profil pengiklan terverifikasi, tombol **WhatsApp** full-width, tombol **Telepon** (masked → klik untuk reveal & copy).
   - Mobile sticky bottom CTA bar (Harga + Telepon + WhatsApp).
   - Section bawah: 4 Listing Serupa.
5. **Halaman Favorit (`/favorit`):**
   - Menampilkan listing yang ditandai favorit dari `localStorage` dengan opsi hapus.

Pastikan semua navigasi antar halaman, filter, pencarian, sort, toggle List/Grid, reveal nomor telepon, copy link, wishlist, dan lightbox galeri berfungsi mulus secara interaktif di sisi client.
```
