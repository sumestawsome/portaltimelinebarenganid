/**
 * Konfigurasi Global Portal Timeline & To-Do Tim Barengan.id
 * Selaras dengan: brainstorminggeminifinal.md & llmfix.md
 */
window.BARENGAN_TASKS = window.BARENGAN_TASKS || {};

window.BARENGAN_CONFIG = {
  projectName: "Barengan.id",
  brandName: "Sumestawsome",
  repoName: "sumestawsome/barengan.id",
  repoUrl: "https://github.com/sumestawsome/barengan.id",
  targetBranch: "dev",
  productionBranch: "main",
  timezone: "Asia/Makassar",
  timezoneLabel: "WITA (UTC+8)",
  hardDeadline: "2026-12-03T23:59:59+08:00",
  defaultPassword: "barengan.id",
  SUPABASE_URL: "https://evnedkdrwwmiicrqiweo.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_SLBCCFL99bi8Rj5qXyr1ZQ_zolTHxl_",

  days: [
    {
      dayIndex: 1,
      dateLabel: "Sabtu, 28 Nov 2026",
      shortLabel: "Hari 1 (28 Nov)",
      title: "Hari 1 — Fondasi Base Project & Start Paralel",
      description: "Leader mengunci ERD/Base Laravel & React (08:00–14:00) hingga tag v0.1.0-base di branch dev. Pukul 14:00 semua anggota menerima undangan Collaborator, clone repo, dan mengerjakan migrations, models, auth, & halaman awal."
    },
    {
      dayIndex: 2,
      dateLabel: "Minggu, 29 Nov 2026",
      shortLabel: "Hari 2 (29 Nov)",
      title: "Hari 2 — Core API, Transaksi & Halaman Utama",
      description: "BE-1 & BE-2 menyelesaikan seluruh REST API transaksi, slot locking, verifikasi bukti, ledger, dan master data. FE-1 & FE-2 merakit detail produk, checkout, antrean verifikasi admin & integrasi API."
    },
    {
      dayIndex: 3,
      dateLabel: "Senin, 30 Nov 2026",
      shortLabel: "Hari 3 (30 Nov)",
      title: "Hari 3 — Vault AES-256, Cron 1 Menit, Full Integrasi & 2 Modul AI",
      description: "BE-2 menuntaskan Credential Vault, Refund idempoten & 7 Cron Commands. FE-1 & FE-2 menuntaskan seluruh dashboard. Leader menempelkan AI Chatbot & AI Product Generator secara plug-and-play."
    },
    {
      dayIndex: 4,
      dateLabel: "Selasa, 1 Des 2026",
      shortLabel: "Hari 4 (1 Des)",
      title: "Hari 4 — Feature Complete, QA 8 Skenario Demo & Bugfix",
      description: "Seluruh tim melakukan pengujian end-to-end 8 skenario demo wajib UAS dengan mode waktu menit, memburu 0 console error, validasi API, dan finalisasi Postman Collection."
    },
    {
      dayIndex: 5,
      dateLabel: "Rabu – Kamis, 2–3 Des 2026",
      shortLabel: "Buffer (2–3 Des)",
      title: "Hari 5 (Buffer) — Code Freeze, Merge dev → main & Persiapan Presentasi",
      description: "Stabilisasi akhir, merge branch dev ke main, setup environment demo untuk dosen, dan pengecekan akhir sebelum tenggat keras Kamis, 3 Desember 2026."
    }
  ],

  roles: {
    LEADER: {
      code: "LEADER",
      username: "LEADER",
      personName: "Project Leader",
      roleTitle: "Project Leader",
      name: "Project Leader",
      stack: "Arsitek, Base Setup, Design System & 2 Modul AI",
      colorBg: "bg-[#023E8A]",
      colorText: "text-white",
      badgeClass: "bg-[#EFF6FF] text-[#023E8A]",
      accentHex: "#023E8A",
      scopeSummary: "Menyiapkan base project Laravel 12 + Vite React, ERD & kontrak API, 27 komponen Clean Flat & Friendly Rounded (/dev/ui, warna utama #023E8A + font Sora), review PR ke branch dev, modul AI Chatbot & AI Product Generator, dan memimpin QA 8 skenario."
    },
    BE1: {
      code: "BE1",
      username: "BE1",
      personName: "SeputraUtama",
      roleTitle: "Backend Developer 1",
      name: "SeputraUtama (Backend Developer 1)",
      stack: "Auth Sanctum, Master Catalog, Complaints, Audit & Dashboard",
      colorBg: "bg-sky-600",
      colorText: "text-white",
      badgeClass: "bg-sky-50 text-sky-700",
      accentHex: "#0284C7",
      scopeSummary: "Mengelola migrations & models (categories, products, plans, faqs, complaints, audit_logs), Sanctum Auth, EnsureRole middleware, DatabaseAuditLogger, PublicCatalogController (via SlotCounter), Master CRUD, Complaints, dan AdminDashboardController."
    },
    BE2: {
      code: "BE2",
      username: "BE2",
      personName: "LesmanaBren",
      roleTitle: "Backend Developer 2",
      name: "LesmanaBren (Backend Developer 2)",
      stack: "Group Engine, Checkout Lock, Payment, Wallet, Vault & Cron",
      colorBg: "bg-emerald-600",
      colorText: "text-white",
      badgeClass: "bg-emerald-50 text-emerald-700",
      accentHex: "#059669",
      scopeSummary: "Mengelola core engine transaksi: groups (draft_key), orders (active_slot_key), payment_proofs (nullable dual-FK, SHA-256), wallet_transactions (idempotency_key), checkout lockForUpdate(), verifikasi admin (blokir self-approve 403), Vault AES-256 server decrypt, dan 7 Cron 1 menit."
    },
    FE1: {
      code: "FE1",
      username: "FE1",
      personName: "Dina",
      roleTitle: "Frontend Developer 1",
      name: "Dina (Frontend Developer 1)",
      stack: "Frontpage Customer, Dynamic SEO & Zustand Guest Interception",
      colorBg: "bg-indigo-600",
      colorText: "text-white",
      badgeClass: "bg-indigo-50 text-indigo-700",
      accentHex: "#4F46E5",
      scopeSummary: "Membangun seluruh Frontpage Customer menggunakan Design System Leader: HomePage, CatalogPage, ProductDetailPage (+ DynamicSeo), Login/Register, CheckoutPage (+ useGuestCheckoutStore), PaymentPage (countdown server_time), Orders, Wallet, Vault (gcTime: 0), dan Complaints."
    },
    FE2: {
      code: "FE2",
      username: "FE2",
      personName: "Lauren",
      roleTitle: "Frontend Developer 2",
      name: "Lauren (Frontend Developer 2)",
      stack: "Backpage Admin Dashboard, Verification Queue & Provisioning",
      colorBg: "bg-amber-600",
      colorText: "text-white",
      badgeClass: "bg-amber-50 text-amber-700",
      accentHex: "#D97706",
      scopeSummary: "Membangun seluruh Backpage Admin menggunakan Design System Leader: AdminDashboardPage (alert CLOSING/SLA), Master CRUD (Categories, Products + mount AiProductGeneratorPanel, Plans, FAQs), Verification Queue (FIFO + badge DUPLICATE_HASH), Group Provisioning, Complaints, dan Audit Logs."
    }
  },

  sharedLockedFiles: [
    "backend/routes/api.php",
    "backend/routes/console.php",
    "backend/bootstrap/app.php",
    "backend/database/seeders/DatabaseSeeder.php",
    "backend/database/migrations/0001_01_01_000000_create_users_table.php",
    "frontend/src/main.jsx",
    "frontend/src/App.jsx",
    "frontend/src/routes/AppRoutes.jsx",
    "backend/composer.json & frontend/package.json"
  ],

  ninePatches: [
    {
      no: 1,
      title: "Generated Column Nullable (draft_key & active_slot_key)",
      rule: "Jangan pakai unique index biasa pada (creator_user_id, plan_id, status). Gunakan generated column nullable `draft_key` di tabel `groups` (terisi saat status='DRAFT', NULL sisanya) dan `active_slot_key` di tabel `orders` (mengunci 1 order aktif per user per grup)."
    },
    {
      no: 2,
      title: "Idempotency Key di Wallet Ledger",
      rule: "Jangan pakai unique index (order_id, type) karena kurang bayar ke-2 bisa bentrok. Gunakan kolom `idempotency_key` (UNIQUE) seperti `refund:order:{id}` atau `payment_credit:proof:{id}`."
    },
    {
      no: 3,
      title: "Dual-FK Nullable di payment_proofs",
      rule: "Tabel `payment_proofs` wajib memiliki `order_id` (nullable) dan `wallet_transaction_id` (nullable) agar bisa menampung bukti bayar Order sekaligus bukti Top-Up Wallet tanpa menambah tabel baru (tetap 13 tabel)."
    },
    {
      no: 4,
      title: "Aturan Mutasi Ledger Immutability",
      rule: "Hanya baris berstatus `PENDING` (Top-Up) yang boleh berubah SEKALI menjadi `POSTED` atau `REJECTED`. Baris yang sudah `POSTED` haram hukumnya di-UPDATE atau di-DELETE."
    },
    {
      no: 5,
      title: "Dekripsi Vault Wajib di Server",
      rule: "Kredensial Shared Login dienkripsi AES-256 (`Crypt::encryptString`) dan didekripsi HANYA di server (`Crypt::decryptString`) saat order berstatus `ACTIVE`, dicatat di `credential_access_logs`. Frontend wajib set `gcTime: 0` dan dilarang simpan di Zustand/localStorage."
    },
    {
      no: 6,
      title: "Duplikat file_hash Berupa Peringatan Badge",
      rule: "Upload bukti dengan hash SHA-256 duplikat tidak langsung diblokir 422, melainkan ditandai `is_duplicate_hash = true` agar admin melihat badge merah `DUPLICATE_HASH` dan tetap memverifikasi mutasi bank."
    },
    {
      no: 7,
      title: "Tanpa Role Superadmin (Cukup 2 Role)",
      rule: "Role hanya `customer` dan `admin`. Koreksi salah approve sebelum `ACTIVE` dilakukan oleh admin lain (bukan yang meng-approve) + tercatat di `audit_logs`."
    },
    {
      no: 8,
      title: "Stack Final: Vite + React 19 (Bukan Next.js)",
      rule: "Seluruh frontend menggunakan Vite + React 19 + Tailwind CSS v4 tema Clean Flat & Friendly Rounded (warna utama #023E8A, shadow-none, border tipis 1px border-slate-200, sudut membulat ramah, font tunggal Sora). Dynamic SEO memakai komponen `DynamicSeo.jsx` berbasis native React 19 / `useEffect` (tanpa `react-helmet-async`)."
    },
    {
      no: 9,
      title: "Tanpa Tabel notifications di MVP",
      rule: "Notifikasi disajikan lewat `react-hot-toast` saat aksi terjadi + Alert Banner dinamis yang dihitung dari status & tanggal (misal banner H-3 masa aktif habis)."
    }
  ],

  collabGuideUrl: "./tutorial1.html"
};
