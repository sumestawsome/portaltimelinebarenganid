export const DAYS_META = [
  {
    key: 'day1',
    dayNumber: 1,
    shortLabel: 'Hari 1 (28 Nov)',
    dateLabel: 'Sabtu, 28 Nov 2026',
    title: 'Hari 1 — Fondasi Base Project & Start Paralel',
    blogTitle:
      'Dari Nol ke Fondasi Paralel: Cerita & Bedah Kode Hari Pertama Barengan.id',
    status: 'active',
    summary:
      'Leader mengunci kontrak ERD/API, membangun kerangka Laravel 12 + React 19 (/dev/ui), merilis tag v0.1.0-base pukul 14:00 WITA, lalu 4 anggota tim bekerja paralel menyusun database, auth Sanctum, engine grup, dan UI awal.',
  },
  {
    key: 'day2',
    dayNumber: 2,
    shortLabel: 'Hari 2 (29 Nov)',
    dateLabel: 'Minggu, 29 Nov 2026',
    title: 'Hari 2 — Core API, Transaksi & Halaman Utama',
    blogTitle:
      'Menghidupkan Mesin Transaksi & Integrasi API: Cerita & Bedah Kode Hari Kedua Barengan.id',
    status: 'active',
    summary:
      'Setelah fondasi Hari 1 bergabung di dev, tim memulai ritual git pull origin dev & migrate:fresh --seed, lalu BE-1 merilis Catalog & Master CRUD, BE-2 membangun Checkout lockForUpdate(), Verification SHA-256 & Wallet Ledger, Leader menguji koneksi LLM, dan FE-1/FE-2 menghubungkan halaman inti.',
  },
  {
    key: 'day3',
    dayNumber: 3,
    shortLabel: 'Hari 3 (30 Nov)',
    dateLabel: 'Senin, 30 Nov 2026',
    title: 'Hari 3 — Vault AES-256, Cron 1 Menit & 2 Modul AI',
    blogTitle: 'Keamanan Vault, Otomasi Cron & Integrasi AI: Hari Ketiga Barengan.id',
    status: 'scheduled',
    summary:
      'Membahas Credential Vault dekripsi server-side AES-256, RefundService idempoten, 7 Artisan Cron Commands, AI Chatbot RAG read-only (L-05), dan AI Product & SEO Generator (L-06).',
  },
  {
    key: 'day4',
    dayNumber: 4,
    shortLabel: 'Hari 4 (1 Des)',
    dateLabel: 'Selasa, 1 Des 2026',
    title: 'Hari 4 — QA Playwright MCP & Temuan Lapangan',
    blogTitle: 'Audit QA Nyata & Perbaikan Bug Kritis: Hari Keempat Barengan.id',
    status: 'scheduled',
    summary:
      'Membahas pengujian end-to-end berbasis Playwright MCP, akar masalah error HTTP 500 VerificationController, kartu katalog Rp 0 di ProductResource, serta prompt LLM L-06.',
  },
  {
    key: 'day5',
    dayNumber: 5,
    shortLabel: 'Hari 5 (2–3 Des)',
    dateLabel: 'Rabu–Kamis, 2–3 Des 2026',
    title: 'Hari 5 — Code Freeze, Merge dev → main & Demo',
    blogTitle: 'Code Freeze & Rilis v1.0.0-uas: Penutup Hari Kelima Barengan.id',
    status: 'scheduled',
    summary:
      'Membahas DemoScenarioSeeder mode menit, QA 8 skenario wajib, merge dev ke main, rilis tag v1.0.0-uas, dan persiapan presentasi.',
  },
];

export const ROLES_META = {
  LEADER: {
    code: 'LEADER',
    label: 'LEADER',
    person: 'Agus',
    branch: 'dev',
    badgeVariant: 'primary',
  },
  BE1: {
    code: 'BE1',
    label: 'BE-1',
    person: 'SeputraUtama',
    branch: 'be1-seputra',
    badgeVariant: 'info',
  },
  BE2: {
    code: 'BE2',
    label: 'BE-2',
    person: 'LesmanaBren',
    branch: 'be2-lesmana',
    badgeVariant: 'success',
  },
  FE1: {
    code: 'FE1',
    label: 'FE-1',
    person: 'Dina',
    branch: 'fe1-dina',
    badgeVariant: 'accent',
  },
  FE2: {
    code: 'FE2',
    label: 'FE-2',
    person: 'Lauren',
    branch: 'fe2-lauren',
    badgeVariant: 'warning',
  },
};
