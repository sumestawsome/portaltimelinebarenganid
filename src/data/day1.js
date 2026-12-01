export const day1Data = {
  dayIndex: 1,
  dateLabel: 'Sabtu, 28 Nov 2026',
  articleTitle:
    'Dari Nol ke Fondasi Paralel: Cerita & Bedah Kode Hari Pertama Barengan.id',
  articleSubtitle:
    'Catatan kronologis bagaimana tim Barengan.id membangun platform Reservation-Based Group Buying mulai dari kontrak dokumen pukul 08:00 WITA, gerbang rilis v0.1.0-base pukul 14:00 WITA, hingga kerja paralel 4 developer di backend dan frontend.',
  readingMeta: {
    timeRange: '08:00–22:00 WITA',
    fileCount: '13 File Dibedah Utuh',
    stack: 'Laravel 12 REST API + Vite React 19 + Tailwind CSS',
  },

  tableOfContents: [
    { id: 'bab-0-prolog', short: 'Bab 0 • Prolog Leader' },
    { id: 'bab-1-be1-db', short: 'Bab 1 • BE-1 Database & Model' },
    { id: 'bab-2-be1-auth', short: 'Bab 2 • BE-1 Sanctum & Role' },
    { id: 'bab-3-be2-engine', short: 'Bab 3 • BE-2 Engine Grup & Slot' },
    { id: 'bab-4-fe-ui', short: 'Bab 4 • FE-1 & FE-2 UI Awal' },
    { id: 'bab-5-penutup', short: 'Penutup • PR #1 ke dev' },
  ],

  chapters: [
    {
      id: 'bab-0-prolog',
      badge: 'Bab 0 • Prolog (08:00–14:00 WITA)',
      role: 'LEADER',
      taskId: 'L-01 • L-02 • L-03',
      title: 'Prolog: Langkah Pertama Leader Menyiapkan Aturan Main & Kerangka Dasar',
      introParagraphs: [
        'Proyek Barengan.id (platform patungan langganan digital berbasis Reservation-Based Group Buying) tidak langsung dimulai dengan semua anggota menulis kode bersamaan. Sebelum pukul 14:00 WITA, hanya Project Leader (Agus) yang boleh menyentuh repositori. Mengapa? Karena jika 4 anggota langsung ngoding sebelum struktur folder, tabel users, kontrak JSON, dan komponen UI standar berdiri, yang terjadi hanyalah tabrakan nama kolom dan merge conflict.',
        'Langkah paling pertama (L-01) dilakukan di folder dokumen kontrak: Leader memperbarui llmfix.md dengan 9 Tambalan Arsitektur inti (seperti pemisahan 4 siklus status, generated column draft_key & active_slot_key, idempotency_key unik, dual-FK nullable pada payment_proofs, hingga Vault terenkripsi server-side AES-256). Bersamaan dengan itu, struktur presisi 13 tabel MySQL InnoDB dikunci di docs/erd.md dan kontrak JSON standar beserta server_time UTC dikunci di docs/api-contract.md. Seluruh dokumen kontrak ini sudah tersedia di folder docs/ pada direktori proyek dan bisa langsung dibuka untuk melihat detail kolomnya.',
      ],
      terminalBlocks: [
        {
          label: '1) Setup Base Laravel 12 & 6 Route Modular (L-02 • 10:00–12:00 WITA)',
          description:
            'Leader membuat subfolder backend/, mengaktifkan Sanctum API + symlink storage publik, memecah routes/api/*.php menjadi 6 file domain agar anggota tidak pernah bentrok di routes/api.php, serta menyiapkan 12 Enum, 3 Contracts + Stubs, dan tabel users.',
          commands: `composer create-project laravel/laravel backend
cd backend
php artisan install:api
php artisan storage:link
mkdir -p routes/api
touch routes/api/auth.php routes/api/catalog.php routes/api/admin-master.php routes/api/transactions.php routes/api/admin-ops.php routes/api/ai.php
php artisan migrate:fresh --seed`,
        },
        {
          label: '2) Setup Base Vite React, /dev/ui & Penguncian Tag v0.1.0-base (L-03 • 12:00–14:00 WITA)',
          description:
            'Leader memasang seluruh library frontend (Tailwind CSS, React Query, Zustand, Axios, Lucide React, React Hot Toast) sekali di awal, merakit 27 komponen Clean Flat & Friendly Rounded (#023E8A + font Sora) di /dev/ui, lalu mengunci semuanya ke GitHub branch dev dengan tag v0.1.0-base tepat pukul 14:00 WITA.',
          commands: `npm create vite@latest frontend -- --template react
cd frontend
npm install @tanstack/react-query axios react-router-dom zustand lucide-react react-hot-toast clsx tailwind-merge
npm install -D tailwindcss @tailwindcss/vite
npm run build
cd ..
git checkout -b dev
git add .
git commit -m "chore(base): setup laravel 12, vite react /dev/ui, contracts, enums & modular routes"
git push -u origin dev
git tag v0.1.0-base
git push origin v0.1.0-base`,
        },
      ],
      transitionText:
        'Sebelum anggota tim mulai melakukan clone pukul 14:00 WITA, Leader menaruh dua file fondasi penting di backend/ agar aturan waktu operasional dan format respon API seluruh tim seragam sejak baris kode pertama:',
      steps: [
        {
          stepLabel: 'Langkah 0.1',
          stepTitle: 'Mengunci Parameter Timer Bisnis & Mode Demo (config/barengan.php)',
          narrative:
            'Seluruh alur patungan di Barengan.id bergantung pada hitung mundur waktu (hold pembayaran 30 menit, umur grup OPEN 72 jam, revisi bukti 2 jam, hingga SLA admin). Alih-alih menanam angka mati di banyak service, Leader memusatkan semuanya di backend/config/barengan.php lengkap dengan saklar BARENGAN_DEMO_MODE agar timer bisa dipersingkat menjadi hitungan menit saat demo.',
          file: {
            id: 'step-0-1-barengan-config',
            role: 'LEADER',
            taskId: 'L-02',
            path: 'backend/config/barengan.php',
            connectedWith:
              'CheckoutService, GroupLifecycleService, VerificationService, dan file .env (BARENGAN_DEMO_MODE)',
            summary:
              'Pusat konfigurasi seluruh durasi dan batas waktu operasional Barengan.id yang otomatis beralih antara skala waktu produksi dan skala menit saat mode demo aktif.',
            blocks: [
              {
                id: 'b01-1',
                title: 'Header Dokumentasi & Saklar Flag Demo Mode',
                functionName: 'Setup $demoMode dari env()',
                overview:
                  'Membaca variabel BARENGAN_DEMO_MODE dari file .env sebagai boolean sejati sebelum menyusun angka timer.',
                code: String.raw`<?php
/*
 * Peran File : Mengatur seluruh parameter durasi & batas waktu bisnis Barengan.id (mode normal vs demo).
 * Pemilik    : LEADER (Task L-02).
 * Keterkaitan: Dibaca oleh CheckoutService, GroupLifecycleService, dan VerificationService untuk timer hold/revisi/SLA.
 */

// Membaca flag mode demo dari .env (jika true, timer dipersingkat menjadi hitungan menit agar mudah didemokan)
$demoMode = filter_var(env('BARENGAN_DEMO_MODE', false), FILTER_VALIDATE_BOOLEAN);`,
                annotations: [
                  {
                    label: 'Header Dokumentasi /* ... */',
                    text: 'Menjelaskan peran file sebagai sumber tunggal parameter waktu serta service mana saja yang membacanya.',
                  },
                  {
                    label: "filter_var(env('BARENGAN_DEMO_MODE', false), FILTER_VALIDATE_BOOLEAN)",
                    text: 'Nilai dari .env sering terbaca sebagai string "false" yang dalam PHP bernilai truthy; filter_var memastikan string "false" benar-benar menjadi boolean false.',
                  },
                ],
              },
              {
                id: 'b01-2',
                title: 'Daftar Parameter Waktu Baku (Normal vs Demo)',
                functionName: 'return [ ... ]',
                overview:
                  'Mengembalikan array konfigurasi durasi hold, masa tunggu grup, jendela revisi, dan SLA kredensial dalam satuan UTC-ready.',
                code: String.raw`return [
    'demo_mode' => $demoMode,

    // Parameter waktu baku (disimpan dan dihitung dalam UTC)
    'hold_minutes' => (float) env('BARENGAN_HOLD_MINUTES', $demoMode ? 2 : 30),
    'group_open_hours' => (float) env('BARENGAN_GROUP_OPEN_HOURS', $demoMode ? 0.08 : 72),
    'revision_hours' => (float) env('BARENGAN_REVISION_HOURS', $demoMode ? 0.03 : 2),
    'max_rejections' => (int) env('BARENGAN_MAX_REJECTIONS', 3),
    'closing_grace_hours' => (float) env('BARENGAN_CLOSING_GRACE_HOURS', $demoMode ? 0.03 : 12),
    'credential_sla_target_hours' => (float) env('BARENGAN_CREDENTIAL_SLA_TARGET_HOURS', $demoMode ? 0.03 : 24),
    'credential_sla_hard_hours' => (float) env('BARENGAN_CREDENTIAL_SLA_HARD_HOURS', $demoMode ? 0.07 : 48),
];`,
                annotations: [
                  {
                    label: "'hold_minutes' (30 menit normal / 2 menit demo)",
                    text: 'Waktu maksimal peserta membayar setelah kursi grup dikunci saat checkout.',
                  },
                  {
                    label: "'group_open_hours' & 'closing_grace_hours'",
                    text: 'Tipe (float) dipakai agar mode demo bisa memakai pecahan jam (0.08 jam ≈ 4.8 menit, 0.03 jam ≈ 1.8 menit).',
                  },
                  {
                    label: "'max_rejections' => 3 & 'credential_sla_hard_hours' => 48",
                    text: 'Batas maksimal penolakan bukti bayar oleh admin (3x) serta batas keras 48 jam sebelum sistem memicu refund otomatis.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 0.2',
          stepTitle: 'Menyeragamkan Format Respon JSON & Waktu Server UTC (ApiResponse.php)',
          narrative:
            'Agar tim Frontend tidak pusing menghadapi bentuk JSON yang berbeda-beda antara API milik BE-1 dan BE-2, Leader menyediakan helper static ApiResponse. Setiap respon sukses maupun error wajib membawa server_time dalam format ISO-8601 UTC supaya countdown di browser tetap akurat meski jam laptop pengguna meleset.',
          file: {
            id: 'step-0-2-api-response',
            role: 'LEADER',
            taskId: 'L-02',
            path: 'backend/app/Support/ApiResponse.php',
            connectedWith:
              'Seluruh Controller API (Auth, Catalog, Admin, AI), bootstrap/app.php, dan Frontend CountdownContext',
            summary:
              'Helper static pembungkus format JSON API baku ({ status, message, data/errors, meta, server_time }) yang menjamin konsistensi komunikasi Backend–Frontend.',
            blocks: [
              {
                id: 'b02-1',
                title: 'Namespace & Import Kelas',
                functionName: 'namespace App\\Support',
                overview:
                  'Menempatkan helper di App\\Support dan mengimpor kelas JsonResponse bawaan Laravel.',
                code: String.raw`<?php
/*
 * Peran File : Helper pembungkus format JSON API baku Barengan.id ({ status, message, data/errors, meta, server_time }).
 * Pemilik    : LEADER (Task L-02).
 * Keterkaitan: Dipakai oleh seluruh controller API dan bootstrap/app.php; server_time UTC dipakai Frontend CountdownContext.
 */

namespace App\Support;

use Illuminate\Http\JsonResponse;`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'App\\Support\\ApiResponse dipanggil langsung oleh controller milik LEADER, BE-1, dan error handler global di bootstrap/app.php.',
                  },
                  {
                    label: 'Framework Bawaan Laravel',
                    text: 'Illuminate\\Http\\JsonResponse menjadi tipe kembalian standar seluruh endpoint JSON.',
                  },
                ],
              },
              {
                id: 'b02-2',
                title: 'Method Static ApiResponse::success()',
                functionName: 'ApiResponse::success()',
                overview:
                  'Membungkus data respon sukses beserta metadata paginasi (jika ada) dan stempel waktu server UTC saat respon dibuat.',
                code: String.raw`class ApiResponse
{
    // Mengembalikan respons sukses standar lengkap dengan stempel waktu UTC (server_time)
    public static function success(
        mixed $data = null,
        string $message = 'OK',
        int $code = 200,
        mixed $meta = null
    ): JsonResponse {
        return response()->json([
            'status' => 'success',
            'message' => $message,
            'data' => $data,
            'meta' => $meta,
            // Format ISO 8601 UTC agar frontend bisa menghitung selisih jam lokal user
            'server_time' => now()->utc()->toIso8601ZuluString(),
        ], $code);
    }`,
                annotations: [
                  {
                    label: 'Parameter mixed $data, $message, $code, $meta',
                    text: 'Memudahkan controller mengirim payload apa pun (array, API Resource, null saat logout) dengan status HTTP 200 atau 201.',
                  },
                  {
                    label: "now()->utc()->toIso8601ZuluString()",
                    text: 'Menghasilkan string UTC berakhiran Z sebagai patokan tunggal countdown di frontend agar tidak bergantung pada jam perangkat user.',
                  },
                ],
              },
              {
                id: 'b02-3',
                title: 'Method Static ApiResponse::error()',
                functionName: 'ApiResponse::error()',
                overview:
                  'Membentuk respon error terstruktur lengkap dengan kode HTTP dan rincian error opsional pada key errors.',
                code: String.raw`    // Mengembalikan respons error standar beserta detail validasi/kode error opsional
    public static function error(
        string $message = 'Error',
        int $code = 400,
        mixed $errors = null
    ): JsonResponse {
        return response()->json([
            'status' => 'error',
            'message' => $message,
            'errors' => $errors,
            'meta' => null,
            'server_time' => now()->utc()->toIso8601ZuluString(),
        ], $code);
    }
}`,
                annotations: [
                  {
                    label: "'errors' => $errors & 'meta' => null",
                    text: 'Memisahkan detail error (misal code: ROLE_FORBIDDEN atau daftar error validasi 422) agar interceptor Axios di frontend bisa menampilkannya seragam lewat toast.',
                  },
                ],
              },
            ],
          },
        },
      ],
    },

    {
      id: 'bab-1-be1-db',
      badge: 'Bab 1 • BE-1 (14:00–22:00 WITA)',
      role: 'BE1',
      taskId: 'BE1-01',
      title: 'Estafet ke Backend 1 (SeputraUtama): Menyusun Database & Model dari Induk ke Anak',
      introParagraphs: [
        'Begitu tag v0.1.0-base terbit pukul 14:00 WITA, SeputraUtama (BE-1) menerima undangan Collaborator, melakukan git clone repo pusat, dan membuat branch tetap be1-seputra. Tugas pertamanya adalah membangun fondasi tabel master katalog dan pencatatan log.',
        'Di MySQL InnoDB, aturan paling ketat saat membuat migration adalah urutan dari tabel induk ke tabel anak: tabel anak tidak bisa dibuat sebelum tabel induk yang menjadi rujukan foreign key-nya ada di database. Karena itulah BE-1 menyusun file migrasi secara berurutan dengan prefix timestamp 000001 hingga 000005 (dan 000012 untuk komplain yang menaruh foreign key ke orders milik BE-2).',
      ],
      terminalBlocks: null,
      transitionText:
        'Mari kita ikuti langkah berurutan bagaimana skema master katalog terbentuk dari tabel paling atas sampai ke Model Eloquent-nya:',
      steps: [
        {
          stepLabel: 'Langkah 1.1',
          stepTitle: 'Membuat Tabel Induk categories (000002)',
          narrative:
            'Kategori (seperti Desain, Streaming, Musik, AI Productivity) berdiri paling atas tanpa ketergantungan ke tabel lain, sehingga file migration ini wajib dieksekusi lebih awal sebelum tabel produk.',
          file: {
            id: 'step-1-1-categories',
            role: 'BE1',
            taskId: 'BE1-01',
            path: 'backend/database/migrations/2026_12_01_000002_create_categories_table.php',
            connectedWith:
              'Tabel anak products (category_id), CategorySeeder, dan CategoryController',
            summary:
              'Migration #000002 yang membuat tabel induk categories berisi nama, slug URL unik untuk filter katalog, dan ikon kategori.',
            blocks: [
              {
                id: 'b11-1',
                title: 'Import Kelas Migrasi Laravel',
                functionName: 'use Illuminate\\Database\\...',
                overview:
                  'Mengimpor kelas dasar migrasi dan Schema Builder untuk mendefinisikan tabel categories.',
                code: String.raw`<?php
/*
 * Peran File : Membuat tabel categories untuk mengelompokkan layanan langganan digital.
 * Pemilik    : BE-1 (Task BE1-01).
 * Keterkaitan: Direferensi oleh products.category_id; diisi oleh CategorySeeder dan CategoryController.
 */

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;`,
                annotations: [
                  {
                    label: 'Framework Bawaan Laravel',
                    text: 'Migration, Blueprint, dan Schema bertugas menjalankan DDL CREATE TABLE / DROP TABLE ke MySQL.',
                  },
                ],
              },
              {
                id: 'b11-2',
                title: 'Definisi Kolom Tabel categories (up) & Rollback (down)',
                functionName: 'up() & down()',
                overview:
                  'Membuat kolom id, name, slug unik, icon nullable, dan timestamps; serta menghapus tabel jika di-rollback.',
                code: String.raw`return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            // Slug unik untuk filter URL katalog (contoh: /catalog?category=desain)
            $table->string('slug', 120)->unique();
            $table->string('icon', 100)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};`,
                annotations: [
                  {
                    label: "string('slug', 120)->unique()",
                    text: 'Menjamin setiap slug kategori unik sekaligus otomatis membuat index pencarian cepat saat frontend mengirim ?category=desain.',
                  },
                  {
                    label: "string('icon', 100)->nullable()",
                    text: 'Menyimpan nama ikon opsional untuk kebutuhan tampilan UI katalog.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 1.2',
          stepTitle: 'Menyambungkan products ke categories (000003)',
          narrative:
            'Setelah tabel categories berhasil dibuat di MySQL, barulah kita bisa melangkah ke file berikutnya yaitu create_products_table.php. Kenapa harus setelah categories? Karena di dalamnya ada kolom category_id yang mengunci relasi foreign key ke tabel induk tadi, serta kolom reviewed_by yang merujuk ke tabel users.',
          file: {
            id: 'step-1-2-products',
            role: 'BE1',
            taskId: 'BE1-01',
            path: 'backend/database/migrations/2026_12_01_000003_create_products_table.php',
            connectedWith:
              'Induk: categories & users; Anak: plans (000004) & faqs (000005)',
            summary:
              'Migration #000003 yang membuat tabel products lengkap dengan FK ke categories, slug unik, publish_status default DRAFT, field SEO, dan softDeletes.',
            blocks: [
              {
                id: 'b12-1',
                title: 'Import Kelas Migrasi Laravel',
                functionName: 'use Illuminate\\Database\\...',
                overview:
                  'Menyiapkan kelas migrasi Laravel dengan urutan timestamp 000003 (sesudah 000002_create_categories_table).',
                code: String.raw`<?php
/*
 * Peran File : Membuat tabel products untuk katalog layanan patungan beserta status publikasi & metadata SEO.
 * Pemilik    : BE-1 (Task BE1-01).
 * Keterkaitan: Merujuk ke categories (category_id) & users (reviewed_by); induk dari tabel plans dan faqs.
 */

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;`,
                annotations: [
                  {
                    label: 'Urutan 000003',
                    text: 'Timestamp 2026_12_01_000003 menjamin tabel categories (000002) dan users (0001_01_01) sudah berdiri sebelum migrasi ini berjalan.',
                  },
                ],
              },
              {
                id: 'b12-2',
                title: 'Definisi Skema Kolom, FK & Soft Deletes',
                functionName: 'up()',
                overview:
                  'Mengunci relasi ke categories, memastikan produk baru selalu mulai sebagai DRAFT, menyimpan field SEO, dan mengaktifkan soft delete.',
                code: String.raw`return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            // Foreign key wajib ke tabel categories
            $table->foreignId('category_id')->constrained('categories');
            $table->string('name', 150);
            $table->string('slug', 170)->unique();
            // Path gambar relatif pada disk 'public' (storage/app/public/products/...)
            $table->string('thumbnail_path', 255)->nullable();
            $table->string('short_description', 255);
            $table->longText('description');
            $table->longText('usage_guide')->nullable();
            // Produk baru dari AI atau form selalu default DRAFT agar tidak langsung tayang ke publik
            $table->enum('publish_status', ['DRAFT', 'PUBLISHED'])
                ->default('DRAFT')
                ->index();
            $table->string('meta_title', 160)->nullable();
            $table->string('meta_description', 300)->nullable();
            // Mencatat admin terakhir yang mempublikasikan produk
            $table->foreignId('reviewed_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            // Soft delete menjaga relasi historis order/grup lama tetap utuh
            $table->softDeletes();
            $table->timestamps();
        });
    }`,
                annotations: [
                  {
                    label: "foreignId('category_id')->constrained('categories')",
                    text: 'Membuat foreign key ke tabel induk categories agar setiap produk wajib punya kategori yang valid.',
                  },
                  {
                    label: "enum('publish_status', ['DRAFT', 'PUBLISHED'])->default('DRAFT')->index()",
                    text: 'Produk baru (termasuk draf AI) otomatis berstatus DRAFT supaya tidak langsung muncul di katalog publik sebelum disetujui admin.',
                  },
                  {
                    label: "foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete()",
                    text: 'Mencatat ID admin yang menerbitkan produk; otomatis menjadi NULL jika akun admin tersebut dihapus.',
                  },
                  {
                    label: 'softDeletes()',
                    text: 'Menghapus produk hanya mengisi kolom deleted_at sehingga histori paket, grup, dan order lama tidak pernah rusak.',
                  },
                ],
              },
              {
                id: 'b12-3',
                title: 'Rollback Tabel products',
                functionName: 'down()',
                overview: 'Menghapus tabel products saat migrasi dibatalkan.',
                code: String.raw`    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};`,
                annotations: [
                  {
                    label: "Schema::dropIfExists('products')",
                    text: 'Aman dijalankan saat php artisan migrate:fresh atau rollback.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 1.3',
          stepTitle: 'Memecah Variasi Paket di Tabel plans (000004)',
          narrative:
            'Satu layanan seperti Netflix atau Canva bisa punya beberapa pilihan durasi dan harga (misalnya 1 Bulan Rp 15.000 atau 3 Bulan Rp 40.000). Setelah tabel products berdiri, dibuatlah tabel anaknya yaitu plans agar harga, kapasitas kursi, dan tipe akses terpisah bersih dari deskripsi produk.',
          file: {
            id: 'step-1-3-plans',
            role: 'BE1',
            taskId: 'BE1-01',
            path: 'backend/database/migrations/2026_12_01_000004_create_plans_table.php',
            connectedWith:
              'Induk: products (000003); Menjadi rujukan langsung tabel groups (000006 milik BE-2)',
            summary:
              'Migration #000004 yang membuat tabel plans sebagai pemegang aturan komersial paket (durasi, kapasitas, harga per slot DECIMAL(12,2), dan tipe akses INVITE/SHARED_LOGIN).',
            blocks: [
              {
                id: 'b13-1',
                title: 'Import Kelas Migrasi Laravel',
                functionName: 'use Illuminate\\Database\\...',
                overview:
                  'Mendefinisikan file migrasi urutan 000004 setelah tabel products (000003) selesai dibuat.',
                code: String.raw`<?php
/*
 * Peran File : Membuat tabel plans (paket durasi, kapasitas slot, harga, dan tipe akses per produk).
 * Pemilik    : BE-1 (Task BE1-01).
 * Keterkaitan: Merujuk ke products (cascadeOnDelete); menjadi acuan snapshot harga/kapasitas saat grup dibuat di tabel groups.
 */

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;`,
                annotations: [
                  {
                    label: 'Jembatan ke BE-2',
                    text: 'Struktur tabel plans inilah yang wajib dicocokkan oleh BE-2 sebelum membuat tabel groups (000006) dengan foreign key plan_id.',
                  },
                ],
              },
              {
                id: 'b13-2',
                title: 'Kolom Harga Presisi, Kapasitas & Tipe Akses',
                functionName: 'up() & down()',
                overview:
                  'Mengikat product_id dengan cascadeOnDelete, menyimpan harga per slot sebagai DECIMAL(12,2) UNSIGNED, menentukan access_type (INVITE vs SHARED_LOGIN), serta flag is_active.',
                code: String.raw`return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            // Foreign key ke products; jika produk dihapus permanen, paketnya ikut terhapus
            $table->foreignId('product_id')
                ->constrained('products')
                ->cascadeOnDelete();
            $table->string('name', 100);
            $table->unsignedInteger('duration_days');
            $table->unsignedInteger('capacity');
            // DECIMAL(12,2) UNSIGNED: harga per slot presisi rupiah tanpa angka negatif
            $table->decimal('price_per_slot', 12, 2)->unsigned();
            $table->unsignedInteger('open_duration_hours')->default(72);
            // Menentukan alur pengiriman layanan: undangan email (INVITE) atau akun bersama (SHARED_LOGIN)
            $table->enum('access_type', ['INVITE', 'SHARED_LOGIN']);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('plans');
    }
};`,
                annotations: [
                  {
                    label: "decimal('price_per_slot', 12, 2)->unsigned()",
                    text: 'Menghindari error pembulatan floating point pada perhitungan uang serta menolak nominal negatif.',
                  },
                  {
                    label: "enum('access_type', ['INVITE', 'SHARED_LOGIN'])",
                    text: 'Mengontrol alur checkout dan Credential Vault: INVITE meminta email peserta, sedangkan SHARED_LOGIN memakai akun & profil bersama.',
                  },
                  {
                    label: "boolean('is_active')->default(true)->index()",
                    text: 'Memudahkan admin menonaktifkan paket sementara tanpa menghapus grup yang masih berjalan.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 1.4',
          stepTitle: 'Menghubungkan Relasi di PHP lewat Eloquent Model (Product.php)',
          narrative:
            'Tabel fisik di MySQL sudah jadi, tetapi kode PHP Laravel butuh jembatan objek untuk memanggil relasi belongsTo ke kategori dan hasMany ke paket tanpa menulis SQL JOIN manual di setiap controller. Di sinilah Model Product.php berperan.',
          file: {
            id: 'step-1-4-product-model',
            role: 'BE1',
            taskId: 'BE1-01',
            path: 'backend/app/Models/Product.php',
            connectedWith:
              'Category, Plan, Faq, User, Enum ProductStatus, CatalogService, dan ProductResource',
            summary:
              'Model Eloquent Product yang mengaktifkan SoftDeletes, mengamankan mass-assignment via $fillable, meng-cast publish_status ke enum ProductStatus, dan menghubungkan 4 relasi Eloquent.',
            blocks: [
              {
                id: 'b14-1',
                title: 'Namespace, Enum Internal & Trait Eloquent',
                functionName: 'namespace App\\Models',
                overview:
                  'Mengelompokkan impor antara Enum internal proyek (ProductStatus) dan kelas relasi Eloquent bawaan Laravel.',
                code: String.raw`<?php
/*
 * Peran File : Model Product untuk katalog layanan patungan beserta soft delete dan status DRAFT/PUBLISHED.
 * Pemilik    : BE-1 (Task BE1-01).
 * Keterkaitan: Terhubung ke Category, Plan, Faq, dan User (reviewer); ditampilkan ke publik lewat ProductResource.
 */

namespace App\Models;

use App\Enums\ProductStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'App\\Enums\\ProductStatus dipakai agar nilai DRAFT dan PUBLISHED terikat pada tipe Enum resmi dari Leader.',
                  },
                  {
                    label: 'Framework Bawaan Laravel',
                    text: 'Model, BelongsTo, HasMany, dan SoftDeletes menyediakan lapisan ORM serta soft delete.',
                  },
                ],
              },
              {
                id: 'b14-2',
                title: 'SoftDeletes, $fillable & casts()',
                functionName: 'Product::$fillable & casts()',
                overview:
                  'Mengizinkan hanya kolom deskriptif/SEO produk diisi dari form dan mengonversi publish_status otomatis ke Enum.',
                code: String.raw`class Product extends Model
{
    // SoftDeletes menjaga data order/grup historis tetap valid saat admin menonaktifkan produk
    use SoftDeletes;

    // Kolom produk yang diisi dari form admin (tidak termasuk harga/kapasitas karena ada di tabel plans)
    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'thumbnail_path',
        'short_description',
        'description',
        'usage_guide',
        'publish_status',
        'meta_title',
        'meta_description',
        'reviewed_by',
    ];

    // Konversi publish_status ke Enum ProductStatus ('DRAFT' | 'PUBLISHED')
    protected function casts(): array
    {
        return [
            'publish_status' => ProductStatus::class,
        ];
    }`,
                annotations: [
                  {
                    label: 'use SoftDeletes',
                    text: 'Query Product secara otomatis mengabaikan baris yang sudah di-soft-delete kecuali dipanggil via Product::withTrashed().',
                  },
                  {
                    label: "casts(): ['publish_status' => ProductStatus::class]",
                    text: 'Saat membaca $product->publish_status, PHP otomatis mendapat instance enum ProductStatus::DRAFT atau ProductStatus::PUBLISHED.',
                  },
                ],
              },
              {
                id: 'b14-3',
                title: 'Jembatan 4 Relasi Eloquent',
                functionName: 'category(), plans(), faqs(), reviewer()',
                overview:
                  'Menyediakan relasi induk-anak sehingga controller dan service cukup memanggil ->with(["category", "plans", "faqs"]).',
                code: String.raw`    // Relasi milik satu kategori (belongsTo)
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    // Relasi 1 produk punya banyak paket durasi & harga (hasMany)
    public function plans(): HasMany
    {
        return $this->hasMany(Plan::class);
    }

    // Relasi 1 produk punya banyak pertanyaan FAQ khusus produk
    public function faqs(): HasMany
    {
        return $this->hasMany(Faq::class);
    }

    // Relasi ke admin yang meninjau & mempublikasikan produk
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}`,
                annotations: [
                  {
                    label: 'category() & reviewer() (BelongsTo)',
                    text: 'Menghubungkan produk ke kategori induknya dan ke akun User admin peninjau melalui kolom reviewed_by.',
                  },
                  {
                    label: 'plans() & faqs() (HasMany)',
                    text: 'Memungkinkan halaman detail produk memuat semua paket harga dan daftar FAQ dalam satu eager load.',
                  },
                ],
              },
            ],
          },
        },
      ],
    },

    {
      id: 'bab-2-be1-auth',
      badge: 'Bab 2 • BE-1 (14:00–22:00 WITA)',
      role: 'BE1',
      taskId: 'BE1-02',
      title: 'Backend 1 (SeputraUtama): Mengamankan Login & Hak Akses',
      introParagraphs: [
        'Setelah struktur data katalog beres di Bab 1, API proyek masih terbuka dan belum punya sistem login maupun pembatas hak akses antara customer dan admin. Ingat Tambalan #5 dari llmfix.md: sistem hanya memakai 2 role resmi (customer dan admin), tanpa role Superadmin.',
        'Oleh karena itu, pada task BE1-02, BE-1 terlebih dahulu menyiapkan penjaga rute (middleware EnsureRole) lalu membangun controller autentikasi Sanctum (AuthController) di branch be1-seputra.',
      ],
      terminalBlocks: null,
      transitionText:
        'Berikut urutan pembangunan satpam otorisasi dan pintu masuk token Sanctum:',
      steps: [
        {
          stepLabel: 'Langkah 2.1',
          stepTitle: 'Membuat Penjaga Role Middleware (EnsureRole.php)',
          narrative:
            'Middleware ini didaftarkan sebagai alias role di bootstrap/app.php. Setiap endpoint admin cukup memasang middleware [auth:sanctum, role:admin] sehingga request dari tamu langsung ditolak 401 dan request dari customer langsung ditolak 403.',
          file: {
            id: 'step-2-1-ensure-role',
            role: 'BE1',
            taskId: 'BE1-02',
            path: 'backend/app/Http/Middleware/EnsureRole.php',
            connectedWith:
              'bootstrap/app.php (alias role), routes/api/admin-master.php, admin-ops.php, dan ai.php',
            summary:
              'Middleware penjaga hak akses yang memvalidasi status login user dan mencocokkan role terhadap daftar role yang diizinkan pada route.',
            blocks: [
              {
                id: 'b21-1',
                title: 'Namespace & Import ApiResponse / BackedEnum',
                functionName: 'namespace App\\Http\\Middleware',
                overview:
                  'Mengimpor helper ApiResponse internal agar penolakan akses dari middleware selalu keluar sebagai JSON standar.',
                code: String.raw`<?php

/*
 * Peran File   : Middleware HTTP untuk memverifikasi peran (role) pengguna yang sedang login sebelum masuk ke controller.
 * Pemilik Task : BE-1 (Task BE1-01 — Autentikasi Sanctum & Role Guard)
 * Keterkaitan  : Didaftarkan sebagai alias 'role' di bootstrap/app.php dan dipakai di routes/api/admin-master.php,
 *                routes/api/admin-ops.php, dan routes/api/ai.php.
 */

namespace App\Http\Middleware;

use App\Support\ApiResponse;
use BackedEnum;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'App\\Support\\ApiResponse memastikan respon 401/403 tetap membawa server_time UTC dan amplop JSON standar.',
                  },
                  {
                    label: 'PHP & Framework Bawaan',
                    text: 'BackedEnum, Closure, Request, dan Response menjadi fondasi signature middleware Laravel.',
                  },
                ],
              },
              {
                id: 'b21-2',
                title: 'Cek User Login, Normalisasi Enum & Tolak 403',
                functionName: 'handle(Request $request, Closure $next, string ...$roles)',
                overview:
                  'Menolak request tanpa user terautentikasi (401), mengekstrak string role dari enum UserRole, lalu membalas 403 ROLE_FORBIDDEN bila tidak termasuk daftar $roles.',
                code: String.raw`class EnsureRole
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        // Ambil user hasil autentikasi token Sanctum pada request saat ini.
        $user = $request->user();

        // Jika token tidak ada atau tidak valid, hentikan dengan HTTP 401.
        if (! $user) {
            return ApiResponse::error('Unauthenticated. Silakan login kembali.', 401);
        }

        // Normalisasi nilai role dari BackedEnum (UserRole) maupun string biasa agar aman dibandingkan.
        $userRole = $user->role instanceof BackedEnum
            ? (string) $user->role->value
            : (string) $user->role;

        // Tolak akses dengan HTTP 403 jika role pengguna tidak termasuk daftar role yang diizinkan route.
        if (! in_array($userRole, $roles, true)) {
            return ApiResponse::error(
                'Forbidden. Anda tidak memiliki hak akses untuk fitur ini.',
                403,
                ['code' => 'ROLE_FORBIDDEN']
            );
        }

        // Lanjutkan request ke middleware berikutnya atau ke controller tujuan.
        return $next($request);
    }
}`,
                annotations: [
                  {
                    label: 'if (! $user)',
                    text: 'Lapisan pengaman pertama jika route dipanggil tanpa token yang valid -> return HTTP 401.',
                  },
                  {
                    label: '$user->role instanceof BackedEnum',
                    text: 'Karena Model User meng-cast role ke enum UserRole, nilainya perlu diambil via ->value sebelum dibandingkan dengan parameter route string (misal "admin").',
                  },
                  {
                    label: 'if (! in_array($userRole, $roles, true))',
                    text: 'Membandingkan secara strict (===) dengan variadic ...$roles; jika customer mencoba akses endpoint admin, diblokir dengan 403 + kode ROLE_FORBIDDEN.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 2.2',
          stepTitle: 'Membangun Register, Login & Token Sanctum (AuthController.php)',
          narrative:
            'Setelah satpam EnsureRole siap, dibuatlah AuthController.php untuk menangani pendaftaran user baru—di mana role dipaksa menjadi customer dan saldo dipaksa 0 demi keamanan—serta login berbasis Bearer Token Laravel Sanctum, cek profil /me, dan logout.',
          file: {
            id: 'step-2-2-auth-controller',
            role: 'BE1',
            taskId: 'BE1-02',
            path: 'backend/app/Http/Controllers/Api/Auth/AuthController.php',
            connectedWith:
              'LoginRequest, RegisterRequest, UserResource, User model, UserRole enum, dan routes/api/auth.php',
            summary:
              'Controller autentikasi Sanctum dengan proteksi privilege escalation pada registrasi, pengecekan hash password pada login, endpoint /me, dan pencabutan token sesi saat logout.',
            blocks: [
              {
                id: 'b22-1',
                title: 'Namespace & Import Komponen Internal vs Laravel',
                functionName: 'namespace App\\Http\\Controllers\\Api\\Auth',
                overview:
                  'Mengimpor enum role, Form Request validasi, UserResource, model User, dan helper ApiResponse.',
                code: String.raw`<?php

/*
 * Peran File   : Controller autentikasi API menggunakan Laravel Sanctum (register, login, profil me, logout).
 * Pemilik Task : BE-1 (Task BE1-01 — Autentikasi Sanctum & Role Guard)
 * Keterkaitan  : Menerima LoginRequest/RegisterRequest, memakai UserResource & ApiResponse, dan dipetakan oleh routes/api/auth.php.
 */

namespace App\Http\Controllers\Api\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'UserRole, LoginRequest, RegisterRequest, UserResource, User, dan ApiResponse.',
                  },
                  {
                    label: 'Framework Bawaan Laravel',
                    text: 'Controller, JsonResponse, Request, dan Facade Hash untuk hashing serta verifikasi bcrypt.',
                  },
                ],
              },
              {
                id: 'b22-2',
                title: 'Registrasi Akun Baru (Role Dipaksa CUSTOMER)',
                functionName: 'register(RegisterRequest $request)',
                overview:
                  'Memvalidasi input lewat RegisterRequest, memaksa role CUSTOMER & saldo 0, me-refresh model, lalu menerbitkan Bearer Token pertama.',
                code: String.raw`class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Buat akun baru dengan role default CUSTOMER dan saldo awal 0 (role admin tidak bisa dipilih dari register publik).
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => UserRole::CUSTOMER,
            'balance' => 0,
        ]);

        // Refresh model agar nilai default kolom database (seperti balance desimal & created_at) ikut terbaca.
        $user->refresh();

        // Terbitkan personal access token Sanctum untuk langsung masuk setelah registrasi.
        $token = $user->createToken('auth_token')->plainTextToken;

        return ApiResponse::success([
            'token' => $token,
            'user' => new UserResource($user),
        ], 'Registrasi berhasil.', 201);
    }`,
                annotations: [
                  {
                    label: "'role' => UserRole::CUSTOMER & 'balance' => 0",
                    text: 'Hardcode di sisi server agar user tidak bisa menyuntikkan role=admin atau balance=1000000 lewat payload HTTP.',
                  },
                  {
                    label: '$user->refresh() + HTTP 201',
                    text: 'Memastikan nilai default DB ikut terbaca sebelum diserialisasi UserResource dan mengembalikan status 201 Created.',
                  },
                ],
              },
              {
                id: 'b22-3',
                title: 'Login & Penerbitan Token Sanctum',
                functionName: 'login(LoginRequest $request)',
                overview:
                  'Mencari user berdasarkan email, memverifikasi password via Hash::check(), dan menerbitkan personal access token baru.',
                code: String.raw`    public function login(LoginRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = User::where('email', $validated['email'])->first();

        // Tolak jika email tidak ditemukan atau hash password tidak cocok.
        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return ApiResponse::error('Email atau password salah.', 401);
        }

        // Terbitkan token Sanctum baru untuk sesi login ini.
        $token = $user->createToken('auth_token')->plainTextToken;

        return ApiResponse::success([
            'token' => $token,
            'user' => new UserResource($user),
        ], 'Login berhasil.');
    }`,
                annotations: [
                  {
                    label: 'if (! $user || ! Hash::check(...))',
                    text: 'Mengembalikan pesan error netral (401) baik ketika email salah maupun password salah demi mencegah enumerasi akun.',
                  },
                ],
              },
              {
                id: 'b22-4',
                title: 'Ambil Profil (/me) & Logout Sesi Aktif',
                functionName: 'me() & logout()',
                overview:
                  'Endpoint /me dipakai frontend untuk menyegarkan profil & saldo terbaru; logout hanya menghapus token perangkat saat ini.',
                code: String.raw`    public function me(Request $request): JsonResponse
    {
        // Kembalikan profil user terbaru yang sedang terautentikasi melalui Bearer token.
        return ApiResponse::success(
            new UserResource($request->user()),
            'Data profil berhasil diambil.'
        );
    }

    public function logout(Request $request): JsonResponse
    {
        // Cabut hanya token Sanctum yang dipakai pada perangkat/request saat ini.
        $request->user()?->currentAccessToken()?->delete();

        return ApiResponse::success(null, 'Logout berhasil.');
    }
}`,
                annotations: [
                  {
                    label: '$request->user()?->currentAccessToken()?->delete()',
                    text: 'Menghapus hanya token Bearer yang dikirim pada request ini sehingga sesi login di browser lain tetap aman.',
                  },
                ],
              },
            ],
          },
        },
      ],
    },

    {
      id: 'bab-3-be2-engine',
      badge: 'Bab 3 • BE-2 (14:00–22:00 WITA)',
      role: 'BE2',
      taskId: 'BE2-01',
      title: 'Estafet Paralel ke Backend 2 (LesmanaBren): Membangun Engine Grup & Slot Transaksi',
      introParagraphs: [
        'Di saat yang sama setelah v0.1.0-base dirilis pukul 14:00 WITA, LesmanaBren (BE-2) di branch be2-lesmana langsung memulai pembangunan mesin transaksi. Meski bekerja paralel dengan BE-1, ada dua aturan ketergantungan yang wajib dijaga: (1) struktur kolom tabel plans (000004) milik BE-1 di docs/erd.md harus cocok sebelum BE-2 memasang foreign key plan_id pada tabel groups (000006), dan (2) nomor urut migration complaints (000012 milik BE-1) harus lebih besar dari orders (000007 milik BE-2).',
        'Di sinilah Tambalan Arsitektur #1 dari llmfix.md diterapkan langsung di level MySQL agar race condition checkout dapat dicegah tanpa bergantung semata pada validasi aplikasi.',
      ],
      terminalBlocks: null,
      transitionText:
        'Mari kita bedah tiga file inti BE-2 pada Hari 1 mulai dari ruang grup, penguncian kursi order, hingga kalkulator sisa slot:',
      steps: [
        {
          stepLabel: 'Langkah 3.1',
          stepTitle: 'Membuat Ruang Patungan & Snapshot Harga (create_groups_table.php)',
          narrative:
            'Tabel groups merekam setiap ruang patungan dari 8 status (DRAFT hingga ACTIVE/COMPLETED/EXPIRED/CANCELLED). Nilai harga dan kapasitas paket disalin ke kolom *_snapshot saat grup lahir supaya perubahan harga paket admin di masa depan tidak mengganggu grup yang sedang berjalan, serta dilengkapi generated column draft_key.',
          file: {
            id: 'step-3-1-groups',
            role: 'BE2',
            taskId: 'BE2-01',
            path: 'backend/database/migrations/2026_12_01_000006_create_groups_table.php',
            connectedWith:
              'Induk: plans (000004 milik BE-1) & users; Anak: orders (000007) & credentials (000010)',
            summary:
              'Migration #000006 yang membentuk tabel groups dengan 8 status, generated column draft_key anti-spam DRAFT ganda, kolom *_snapshot, dan index komposit untuk Cron.',
            blocks: [
              {
                id: 'b31-1',
                title: 'Header & Import Kelas Migrasi',
                functionName: 'use Illuminate\\Database\\...',
                overview:
                  'Mendefinisikan migration urutan 000006 agar otomatis dieksekusi tepat setelah plans (000004) dan faqs (000005).',
                code: String.raw`<?php
/*
 * Peran File : Membuat tabel groups (grup patungan 8 status, snapshot harga/kapasitas, dan generated column draft_key).
 * Pemilik    : BE-2 (Task BE2-01).
 * Keterkaitan: Merujuk ke plans & users; direferensi oleh orders dan credentials.
 */

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;`,
                annotations: [
                  {
                    label: 'Nomor Urut 000006',
                    text: 'Menghindari error MySQL "Can\'t create table groups (errno: 150 Foreign key constraint)" karena tabel plans (000004) sudah dipastikan ada lebih dulu.',
                  },
                ],
              },
              {
                id: 'b31-2',
                title: '8 Status Grup & Generated Column Nullable draft_key',
                functionName: 'up() — Bagian draft_key (Tambalan #1)',
                overview:
                  'Menggunakan kolom STORED GENERATED yang otomatis bernilai unik saat DRAFT dan menjadi NULL ketika grup sudah berpindah status.',
                code: String.raw`return new class extends Migration
{
    public function up(): void
    {
        Schema::create('groups', function (Blueprint $table) {
            $table->id();
            $table->string('code', 30)->unique();
            $table->foreignId('plan_id')->constrained('plans');
            $table->foreignId('creator_user_id')->constrained('users');
            $table->enum('status', [
                'DRAFT',
                'OPEN',
                'CLOSING',
                'WAITING_CREDENTIALS',
                'ACTIVE',
                'COMPLETED',
                'EXPIRED',
                'CANCELLED',
            ])->default('DRAFT');

            // Generated Column Nullable (Tambalan #1):
            // Saat status = 'DRAFT', MySQL otomatis mengisi 'creator_user_id:plan_id' dan menguncinya UNIQUE
            // agar 1 user tidak bisa spam banyak grup DRAFT untuk paket yang sama.
            // Saat status berubah (OPEN/CANCELLED/EXPIRED), nilainya otomatis NULL sehingga boleh punya banyak riwayat.
            $table->string('draft_key', 100)
                ->nullable()
                ->storedAs("IF(status = 'DRAFT', CONCAT(creator_user_id, ':', plan_id), NULL)")
                ->unique();`,
                annotations: [
                  {
                    label: "storedAs(\"IF(status = 'DRAFT', CONCAT(creator_user_id, ':', plan_id), NULL)\")->unique()",
                    text: 'Di MySQL, banyak baris boleh bernilai NULL pada kolom UNIQUE. Jadi user diblokir memiliki 2 grup DRAFT untuk plan yang sama, tetapi tetap bebas membuat grup baru setelah grup lamanya OPEN atau selesai.',
                  },
                ],
              },
              {
                id: 'b31-3',
                title: 'Snapshot Paket, Timestamp UTC & Composite Index Cron',
                functionName: 'up() Bagian Snapshot + down()',
                overview:
                  'Membekukan harga/kapasitas/durasi paket ke kolom *_snapshot serta memasang composite index untuk query Cron 1 menitan.',
                code: String.raw`            // Snapshot dari tabel plans agar perubahan harga/kapasitas admin tidak merusak grup yang sudah berjalan
            $table->decimal('price_snapshot', 12, 2)->unsigned();
            $table->unsignedInteger('capacity_snapshot');
            $table->unsignedInteger('duration_days_snapshot');
            $table->enum('access_type_snapshot', ['INVITE', 'SHARED_LOGIN']);

            // Timestamp siklus hidup grup (seluruhnya disimpan dalam UTC)
            $table->timestamp('opened_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamp('grace_ends_at')->nullable();
            $table->timestamp('full_at')->nullable();
            $table->timestamp('credential_due_at')->nullable()->index();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable()->index();
            $table->string('cancel_reason', 255)->nullable();
            $table->timestamps();

            // Composite index untuk mempercepat query Cron EvaluateGroupExpiry & EvaluateClosingGrace
            $table->index(['status', 'expires_at']);
            $table->index(['status', 'grace_ends_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('groups');
    }
};`,
                annotations: [
                  {
                    label: 'price_snapshot, capacity_snapshot, duration_days_snapshot',
                    text: 'Menjamin keadilan harga: meski admin menaikkan harga plan besok, anggota grup yang sudah terbuka tetap membayar sesuai harga saat grup terbentuk.',
                  },
                  {
                    label: "index(['status', 'expires_at']) & index(['status', 'grace_ends_at'])",
                    text: 'Membuat Cron evaluator cepat menemukan grup OPEN atau CLOSING yang sudah melewati batas waktu UTC.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 3.2',
          stepTitle: 'Mengunci Kuota Peserta per Grup (create_orders_table.php)',
          narrative:
            'Setelah ruang grup tersedia, dibuatlah tabel orders untuk mencatat setiap slot yang dipesan peserta, lengkap dengan active_slot_key agar satu user tidak bisa mengambil dua slot aktif di grup yang sama serta idempotency_key untuk mencegah transaksi ganda.',
          file: {
            id: 'step-3-2-orders',
            role: 'BE2',
            taskId: 'BE2-01',
            path: 'backend/database/migrations/2026_12_01_000007_create_orders_table.php',
            connectedWith:
              'Induk: groups (000006) & users; Anak: payment_proofs (000009), credential_access_logs (000011), dan complaints (000012)',
            summary:
              'Migration #000007 yang membentuk tabel orders dengan 8 status, generated column active_slot_key, idempotency_key unik, dan kolom dukungan akses INVITE vs SHARED_LOGIN.',
            blocks: [
              {
                id: 'b32-1',
                title: 'Header & Import Kelas Migrasi',
                functionName: 'use Illuminate\\Database\\...',
                overview:
                  'Menempatkan orders di nomor urut 000007 agar siap dirujuk oleh payment_proofs (000009) dan complaints (000012).',
                code: String.raw`<?php
/*
 * Peran File : Membuat tabel orders (transaksi pesanan slot per user, hold/revisi, dan generated column active_slot_key).
 * Pemilik    : BE-2 (Task BE2-01).
 * Keterkaitan: Merujuk ke groups & users; direferensi oleh payment_proofs, wallet_transactions, dan credential_access_logs.
 */

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;`,
                annotations: [
                  {
                    label: 'Aturan Urut 000007 < 000012',
                    text: 'Memastikan orders sudah ada ketika tabel complaints (000012 milik BE-1) memasang foreignId order_id.',
                  },
                ],
              },
              {
                id: 'b32-2',
                title: '8 Status Order & Generated Column active_slot_key',
                functionName: 'up() — Bagian active_slot_key',
                overview:
                  'Mengunci 1 user maksimal hanya boleh punya 1 order aktif pengunci kursi pada group_id yang sama langsung di level MySQL.',
                code: String.raw`return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_code', 35)->unique();
            $table->foreignId('group_id')->constrained('groups');
            $table->foreignId('user_id')->constrained('users');
            $table->enum('status', [
                'AWAITING_PAYMENT',
                'PENDING_VERIFICATION',
                'REVISION_REQUIRED',
                'PAID',
                'ACTIVE',
                'COMPLETED',
                'CANCELLED',
                'REFUNDED',
            ])->default('AWAITING_PAYMENT');

            // Generated Column Nullable (Tambalan #1):
            // Jika order sedang mengunci slot (AWAITING_PAYMENT/PENDING_VERIFICATION/REVISION_REQUIRED/PAID/ACTIVE),
            // MySQL mengisi 'group_id:user_id' dan memaksanya UNIQUE (1 user maks 1 slot aktif per grup).
            // Jika order CANCELLED/REFUNDED/COMPLETED, nilainya otomatis NULL sehingga user boleh checkout lagi.
            $table->string('active_slot_key', 100)
                ->nullable()
                ->storedAs("IF(status IN ('AWAITING_PAYMENT','PENDING_VERIFICATION','REVISION_REQUIRED','PAID','ACTIVE'), CONCAT(group_id, ':', user_id), NULL)")
                ->unique();`,
                annotations: [
                  {
                    label: "IF(status IN ('AWAITING_PAYMENT', ..., 'ACTIVE'), CONCAT(group_id, ':', user_id), NULL)",
                    text: 'Benteng terakhir anti double-seat per user: apabila user menekan checkout dua kali secara paralel, MySQL menolak insert kedua lewat UNIQUE constraint active_slot_key.',
                  },
                ],
              },
              {
                id: 'b32-3',
                title: 'Pembayaran, Idempotency Key, Batas Waktu & Kolom Akses',
                functionName: 'up() Bagian Detail + down()',
                overview:
                  'Menyimpan metode bayar, harga terpotret, idempotency_key unik, hold_expires_at, email invite/label profil, dan persetujuan syarat refund.',
                code: String.raw`            $table->enum('payment_method', ['BANK_TRANSFER', 'WALLET']);
            // DECIMAL(12,2) UNSIGNED: mengunci nominal tagihan saat checkout
            $table->decimal('price_snapshot', 12, 2)->unsigned();
            $table->string('idempotency_key', 100)->unique();

            $table->timestamp('hold_expires_at')->nullable()->index();
            $table->timestamp('revision_expires_at')->nullable()->index();
            $table->unsignedTinyInteger('rejection_count')->default(0);

            // Kolom khusus tipe INVITE (invite_email & invite_status) dan SHARED_LOGIN (profile_label)
            $table->string('invite_email', 150)->nullable();
            $table->enum('invite_status', ['PENDING', 'SENT', 'FAILED'])->nullable();
            $table->string('profile_label', 80)->nullable();

            $table->timestamp('terms_accepted_at');
            $table->timestamp('paid_at')->nullable();
            $table->string('cancel_reason', 255)->nullable();
            $table->timestamps();

            $table->index(['group_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};`,
                annotations: [
                  {
                    label: "string('idempotency_key', 100)->unique()",
                    text: 'Melindungi endpoint checkout dari klik berulang atau retry jaringan sehingga tidak terbentuk dua tagihan untuk aksi yang sama.',
                  },
                  {
                    label: "index(['group_id', 'status'])",
                    text: 'Mengoptimalkan query penghitungan slot terpakai oleh DatabaseSlotCounter.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 3.3',
          stepTitle: 'Menghitung Sisa Kuota Secara Seragam (DatabaseSlotCounter.php)',
          narrative:
            'Agar perhitungan sisa slot pada tampilan katalog BE-1 dan pengecekan kursi saat checkout BE-2 selalu memakai rumus yang sama persis, BE-2 mengimplementasikan kontrak SlotCounter milik Leader menjadi kelas nyata DatabaseSlotCounter.',
          file: {
            id: 'step-3-3-slot-counter',
            role: 'BE2',
            taskId: 'BE2-01',
            path: 'backend/app/Services/Group/DatabaseSlotCounter.php',
            connectedWith:
              'Contracts\\SlotCounter, TransactionServiceProvider, CatalogService (BE-1), dan CheckoutService (BE-2)',
            summary:
              'Implementasi resmi kontrak SlotCounter yang menghitung kursi terpakai dari 5 status pengunci slot (LOCKING_STATUSES) sehingga katalog dan checkout selalu 100% sinkron.',
            blocks: [
              {
                id: 'b33-1',
                title: 'Namespace, Kontrak & Enum Status',
                functionName: 'namespace App\\Services\\Group',
                overview:
                  'Mengimpor interface kontrak SlotCounter (dari Leader), enum OrderStatus, dan model Order.',
                code: String.raw`<?php
/*
 * Peran File : Implementasi nyata SlotCounter untuk menghitung slot terpakai dan sisa slot grup secara real-time.
 * Pemilik    : BE-2 (Task BE2-01).
 * Keterkaitan: Di-bind di TransactionServiceProvider; dipakai oleh CatalogService & CheckoutService agar hitungan slot seragam.
 */

namespace App\Services\Group;

use App\Contracts\SlotCounter;
use App\Enums\OrderStatus;
use App\Models\Order;`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'App\\Contracts\\SlotCounter menjadi jembatan bersih antara kode BE-1 (CatalogService) dan kode BE-2 (DatabaseSlotCounter).',
                  },
                ],
              },
              {
                id: 'b33-2',
                title: 'Konstanta 5 Status Pengunci Kursi',
                functionName: 'DatabaseSlotCounter::LOCKING_STATUSES',
                overview:
                  'Mendefinisikan 5 status order yang sedang menahan kursi — sama persis dengan aturan generated column active_slot_key.',
                code: String.raw`class DatabaseSlotCounter implements SlotCounter
{
    // Daftar 5 status order yang mengunci slot kuota grup (selaras dengan generated column active_slot_key)
    public const LOCKING_STATUSES = [
        OrderStatus::AWAITING_PAYMENT->value,
        OrderStatus::PENDING_VERIFICATION->value,
        OrderStatus::REVISION_REQUIRED->value,
        OrderStatus::PAID->value,
        OrderStatus::ACTIVE->value,
    ];`,
                annotations: [
                  {
                    label: 'LOCKING_STATUSES',
                    text: 'Order yang masih AWAITING_PAYMENT tetap dihitung mengunci slot selama masa hold 30 menit agar grup tidak overbooking. Status CANCELLED/REFUNDED/COMPLETED otomatis tidak dihitung.',
                  },
                ],
              },
              {
                id: 'b33-3',
                title: 'Hitung Kursi Terpakai & Sisa Kursi Minimal 0',
                functionName: 'countUsedSlots() & remainingSlots()',
                overview:
                  'Menghitung jumlah order aktif di grup tertentu dan mengurangkan dari capacity_snapshot dengan batas bawah 0.',
                code: String.raw`    public function countUsedSlots(int $groupId): int
    {
        // Menghitung order aktif yang masih menahan kursi grup
        return Order::where('group_id', $groupId)
            ->whereIn('status', self::LOCKING_STATUSES)
            ->count();
    }

    public function remainingSlots(object $group): int
    {
        // Mengembalikan sisa kursi minimal 0 (tidak pernah negatif)
        return max(0, (int) $group->capacity_snapshot - $this->countUsedSlots((int) $group->id));
    }
}`,
                annotations: [
                  {
                    label: 'countUsedSlots(int $groupId)',
                    text: 'Langsung mengenai index (group_id, status) pada tabel orders sehingga tetap cepat meski data order bertambah.',
                  },
                  {
                    label: 'max(0, capacity_snapshot - countUsedSlots(...))',
                    text: 'Fungsi max(0, ...) menjaga sisa kursi di API dan UI tidak pernah menampilkan angka minus.',
                  },
                ],
              },
            ],
          },
        },
      ],
    },

    {
      id: 'bab-4-fe-ui',
      badge: 'Bab 4 • FE-1 & FE-2 (14:00–22:00 WITA)',
      role: 'FE1',
      taskId: 'FE1-01 • FE2-01',
      title: 'Estafet Paralel ke Frontend (Dina & Lauren): Merakit Halaman dari Design System Leader',
      introParagraphs: [
        'Sementara BE-1 dan BE-2 sibuk membangun database dan API, Dina (FE-1) dan Lauren (FE-2) tidak perlu menunggu API selesai 100% untuk mulai bekerja. Berbekal 27 komponen Clean Flat & Friendly Rounded (#023E8A, canvas #F4F6F9, border-slate-200, shadow-none, font Sora) yang sudah disediakan Leader di halaman contekan /dev/ui sejak tag v0.1.0-base, keduanya langsung merakit antarmuka awal secara paralel.',
        'Aturan [SHARED-LOCKED] di frontend juga sangat ketat: FE-1 dan FE-2 dilarang mengedit App.jsx, main.jsx, AppRoutes.jsx, package.json, atau komponen di dalam src/components/ui/*. Keduanya fokus di file route domain dan halaman masing-masing.',
      ],
      terminalBlocks: null,
      transitionText:
        'Mari kita lihat bagaimana dua halaman representatif dari FE-1 dan FE-2 dirakit menggunakan Design System yang sama:',
      steps: [
        {
          stepLabel: 'Langkah 4.1 (FE-1 — Dina)',
          stepTitle: 'Halaman Katalog Publik dengan Debounce, Fallback & DynamicSeo (CatalogPage.jsx)',
          narrative:
            'Di branch fe1-dina, Dina merakit halaman katalog menggunakan komponen Button, Card, FormField, Input, Select, Badge, dan Pagination dari @/components/ui, menghubungkannya ke Zustand store useCatalogFilterStore, menambahkan search debounce 400ms, serta memasang <DynamicSeo /> native React.',
          file: {
            id: 'step-4-1-catalog-page',
            role: 'FE1',
            taskId: 'FE1-01',
            path: 'frontend/src/pages/public/CatalogPage.jsx',
            connectedWith:
              '@/components/ui/*, DynamicSeo, PageContainer, apiClient (Leader), useCatalogFilterStore (FE-1)',
            summary:
              'Halaman katalog publik Clean Flat yang mendukung pencarian debounce 400ms, filter kategori & tipe akses, fallback data lokal sebelum API siap, serta DynamicSeo.',
            blocks: [
              {
                id: 'b41-1',
                title: 'Import Komponen UI Leader, Store & Data Fallback',
                functionName: 'Imports & FALLBACK_PRODUCTS',
                overview:
                  'Memisahkan impor library React/Router dengan komponen internal Design System Leader dan menyiapkan data cadangan Hari 1.',
                code: `import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, FormField, Input, Pagination, Select } from '@/components/ui';
import DynamicSeo from '@/components/common/DynamicSeo';
import PageContainer from '@/components/layout/PageContainer';
import apiClient from '@/lib/apiClient';
import { useCatalogFilterStore } from '@/store/useCatalogFilterStore';

const DEFAULT_CATEGORIES = [
  { slug: '', name: 'Semua Kategori' },
  { slug: 'desain', name: 'Desain' },
  { slug: 'hiburan', name: 'Hiburan' },
  { slug: 'produktivitas', name: 'Produktivitas' },
  { slug: 'musik', name: 'Musik' },
  { slug: 'ai-tools', name: 'AI Tools' },
];

const ACCESS_TYPE_OPTIONS = [
  { value: '', label: 'Semua Tipe Akses' },
  { value: 'INVITE', label: 'INVITE (Undangan Email/Akun)' },
  { value: 'SHARED_LOGIN', label: 'SHARED_LOGIN (Akun Bersama)' },
];

const FALLBACK_PRODUCTS = [
  {
    id: 1,
    slug: 'canva-pro-team',
    name: 'Canva Pro Team',
    category_slug: 'desain',
    category_name: 'Desain',
    access_type: 'INVITE',
    starting_price: 15000,
    duration_days: 30,
  },
  {
    id: 2,
    slug: 'netflix-premium-4k',
    name: 'Netflix Premium UHD',
    category_slug: 'hiburan',
    category_name: 'Hiburan',
    access_type: 'SHARED_LOGIN',
    starting_price: 28000,
    duration_days: 30,
  },
  {
    id: 3,
    slug: 'spotify-family-plan',
    name: 'Spotify Premium Family',
    category_slug: 'musik',
    category_name: 'Musik',
    access_type: 'INVITE',
    starting_price: 18000,
    duration_days: 30,
  },
  {
    id: 4,
    slug: 'capcut-pro',
    name: 'CapCut Pro',
    category_slug: 'produktivitas',
    category_name: 'Produktivitas',
    access_type: 'SHARED_LOGIN',
    starting_price: 16000,
    duration_days: 30,
  },
];`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: '@/components/ui (Badge, Button, Card, FormField, Input, Pagination, Select), DynamicSeo, PageContainer, apiClient (dari L-03), dan useCatalogFilterStore (dari FE1-01).',
                  },
                  {
                    label: 'Library Bawaan (react & react-router-dom)',
                    text: 'useEffect, useMemo, useState, dan Link untuk navigasi SPA ke halaman detail produk.',
                  },
                  {
                    label: 'Catatan Belajar (FALLBACK_PRODUCTS)',
                    text: 'Data contoh Hari 1 memakai field datar starting_price & duration_days. Ketika API asli BE1-03 hadir di Hari 2 dengan struktur plans[] bersarang, perbedaan inilah yang memunculkan catatan QA Rp 0.',
                  },
                ],
              },
              {
                id: 'b41-2',
                title: 'State Zustand, Debounce Search 400ms & Fetch Kategori',
                functionName: 'CatalogPage() — Hooks & Debounce',
                overview:
                  'Menunggu 400ms setelah ketikan terakhir sebelum mengubah state pencarian di Zustand agar API tidak ditembak per huruf.',
                code: `export default function CatalogPage() {
  const {
    search,
    categorySlug,
    accessType,
    page,
    setSearch,
    setCategorySlug,
    setAccessType,
    setPage,
    resetFilters,
  } = useCatalogFilterStore();

  const [searchDraft, setSearchDraft] = useState(search);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const categoryOptions = useMemo(
    () =>
      categories.map((cat) => ({
        value: cat.slug ?? '',
        label: cat.name,
      })),
    [categories]
  );

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchDraft !== search) {
        setSearch(searchDraft);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchDraft, search, setSearch]);

  useEffect(() => {
    let isMounted = true;

    async function fetchCategories() {
      try {
        const res = await apiClient.get('/public/categories');
        const json = res?.data;
        const list = json?.data || json?.categories;
        if (isMounted && Array.isArray(list) && list.length > 0) {
          setCategories([{ slug: '', name: 'Semua Kategori' }, ...list]);
        }
      } catch {
        // Gunakan kategori bawaan bila endpoint belum tersedia
      }
    }

    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);`,
                annotations: [
                  {
                    label: 'if (searchDraft !== search) setSearch(searchDraft) di setTimeout 400ms',
                    text: 'Pola debounce sederhana: timer lama dibersihkan setiap searchDraft berubah, dan baru memicu fetch jika pengguna berhenti mengetik selama 0.4 detik.',
                  },
                  {
                    label: 'if (isMounted && Array.isArray(list) && list.length > 0)',
                    text: 'Mencegah memory leak saat user berpindah halaman sebelum request selesai, sekaligus fallback aman ke DEFAULT_CATEGORIES.',
                  },
                ],
              },
              {
                id: 'b41-3',
                title: 'Fetch Produk dari API + Client-Side Fallback Filter',
                functionName: 'useEffect -> fetchProducts() & handleReset()',
                overview:
                  'Mengambil daftar produk ke /public/products atau menyaring FALLBACK_PRODUCTS secara lokal saat API belum aktif.',
                code: `  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      setIsLoading(true);
      try {
        const params = { page };
        if (search) params.search = search;
        if (categorySlug) params.category = categorySlug;
        if (accessType) params.access_type = accessType;

        const res = await apiClient.get('/public/products', { params });
        const json = res?.data;

        const items = json?.data?.data || json?.data || json?.products || [];
        const lastPage = json?.data?.last_page || json?.meta?.last_page || 1;

        if (isMounted) {
          setProducts(items);
          setTotalPages(Math.max(1, Number(lastPage) || 1));
        }
      } catch {
        if (isMounted) {
          const filtered = FALLBACK_PRODUCTS.filter((item) => {
            const matchSearch =
              !search || item.name.toLowerCase().includes(search.toLowerCase());
            const matchCat = !categorySlug || item.category_slug === categorySlug;
            const matchAccess = !accessType || item.access_type === accessType;
            return matchSearch && matchCat && matchAccess;
          });
          setProducts(filtered);
          setTotalPages(1);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchProducts();
    return () => {
      isMounted = false;
    };
  }, [search, categorySlug, accessType, page]);

  const handleReset = () => {
    setSearchDraft('');
    resetFilters();
  };`,
                annotations: [
                  {
                    label: 'if (search) / if (categorySlug) / if (accessType)',
                    text: 'Hanya mengirim parameter query yang tidak kosong agar request ke Laravel tetap bersih.',
                  },
                  {
                    label: 'Blok catch { FALLBACK_PRODUCTS.filter(...) }',
                    text: 'Membuat halaman katalog tetap interaktif di Hari 1 ketika backend API publik (BE1-03) baru akan dibuat di Hari 2.',
                  },
                ],
              },
              {
                id: 'b41-4',
                title: 'Render UI Clean Flat: DynamicSeo, Filter, Grid & Pagination',
                functionName: 'return ( <PageContainer> ... )',
                overview:
                  'Merender metadata SEO, bar pencarian/filter 3 kolom, 3 kondisi grid produk (loading/kosong/kartu), serta paginasi.',
                code: `  return (
    <PageContainer className="space-y-6 py-6">
      <DynamicSeo
        title="Katalog Paket Patungan — Barengan.id"
        description="Cari dan filter paket langganan digital berdasarkan kategori dan tipe akses INVITE atau SHARED_LOGIN."
      />

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Katalog Langganan</h1>
          <p className="text-sm text-slate-600">
            Pilih produk dan saring berdasarkan kategori maupun metode akses akun.
          </p>
        </div>
        <Button onClick={handleReset}>Reset Filter</Button>
      </div>

      {/* Filter & Pencarian */}
      <Card className="border border-slate-200 p-4 shadow-none">
        <div className="grid gap-4 md:grid-cols-3">
          <FormField label="Cari Layanan" htmlFor="catalog-search">
            <Input
              id="catalog-search"
              type="text"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Ketik nama aplikasi..."
            />
          </FormField>

          <FormField label="Kategori" htmlFor="catalog-category">
            <Select
              id="catalog-category"
              value={categorySlug}
              options={categoryOptions}
              onChange={(e) => setCategorySlug(e.target.value)}
            />
          </FormField>

          <FormField label="Tipe Akses" htmlFor="catalog-access-type">
            <Select
              id="catalog-access-type"
              value={accessType}
              options={ACCESS_TYPE_OPTIONS}
              onChange={(e) => setAccessType(e.target.value)}
            />
          </FormField>
        </div>
      </Card>

      {/* Grid Produk */}
      {isLoading ? (
        <Card className="border border-slate-200 p-8 text-center text-sm text-slate-600 shadow-none">
          Memuat katalog produk...
        </Card>
      ) : products.length === 0 ? (
        <Card className="border border-slate-200 p-8 text-center shadow-none">
          <p className="text-sm font-medium text-slate-700">
            Tidak ada produk yang cocok dengan filter saat ini.
          </p>
          <div className="mt-4">
            <Button onClick={handleReset}>Tampilkan Semua Produk</Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card
              key={product.id ?? product.slug}
              className="flex flex-col justify-between border border-slate-200 p-5 shadow-none"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge>{product.access_type}</Badge>
                  <span className="text-xs text-slate-500">{product.category_name}</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{product.name}</h3>
                <p className="text-sm text-slate-600">
                  Mulai Rp {Number(product.starting_price || 0).toLocaleString('id-ID')} /{' '}
                  {product.duration_days || 30} hari
                </p>
              </div>
              <div className="mt-4">
                <Link to={\`/products/\${product.slug}\`}>
                  <Button className="w-full">Lihat Detail & Grup</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Paginasi */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={(nextPage) => setPage(nextPage)}
      />
    </PageContainer>
  );
}`,
                annotations: [
                  {
                    label: '<DynamicSeo title=... description=... />',
                    text: 'Mengubah document.title dan meta tag HTML secara dinamis di React 19 tanpa memerlukan SSR.',
                  },
                  {
                    label: 'isLoading ? ... : products.length === 0 ? ... : grid',
                    text: 'Menangani loading state, empty state dengan tombol reset filter, serta daftar kartu produk Clean Flat (shadow-none + border-slate-200).',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 4.2 (FE-2 — Lauren)',
          stepTitle: 'Formulir Produk Admin & Pemasangan Slot AI (AdminProductFormPage.jsx)',
          narrative:
            'Di sisi backpage admin (branch fe2-lauren), Lauren merakit halaman formulir produk sekaligus menanamkan slot <AiProductGeneratorPanel onApplyDraft={handleApplyDraft} /> milik Leader di bagian atas form. Dengan kontrak prop ini, fitur AI Voice + SEO Generator milik Leader di Hari 3 bisa langsung menempel secara plug-and-play tanpa FE-2 harus membongkar ulang halaman form.',
          file: {
            id: 'step-4-2-admin-product-form',
            role: 'FE2',
            taskId: 'FE2-01',
            path: 'frontend/src/pages/admin/AdminProductFormPage.jsx',
            connectedWith:
              'AiProductGeneratorPanel (L-03/L-06), komponen @/components/ui/*, dan hooks admin-master',
            summary:
              'Halaman tambah & edit produk Admin yang memakai komponen standar Leader dan memasang slot callback handleApplyDraft() agar AI Generator hanya mengisi deskripsi & SEO tanpa menyentuh harga/kapasitas.',
            blocks: [
              {
                id: 'b42-1',
                title: 'Import Komponen UI, Panel AI & React Query Hooks',
                functionName: 'Imports',
                overview:
                  'Mengimpor hook React/Router, stub AiProductGeneratorPanel dari Leader, 7 komponen UI Clean Flat, serta hooks fitur admin-master.',
                code: `import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AiProductGeneratorPanel from '../../components/ai/AiProductGeneratorPanel';
import Button from '../../components/ui/Button';
import Card, { CardBody } from '../../components/ui/Card';
import FileUpload from '../../components/ui/FileUpload';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import {
  useAdminCategories,
  useAdminProducts,
  useCreateAdminProduct,
  useUpdateAdminProduct,
} from '../../features/admin-master/hooks';`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'AiProductGeneratorPanel (slot AI dari Leader), Button, Card, FileUpload, FormField, Input, Select, Textarea (dari /dev/ui), serta hooks admin-master.',
                  },
                  {
                    label: 'Library Bawaan (react & react-router-dom)',
                    text: 'useEffect, useMemo, useState, useNavigate, dan useParams untuk membaca parameter URL :id saat mode edit.',
                  },
                ],
              },
              {
                id: 'b42-2',
                title: 'Deteksi Mode Create/Edit & Prefill Form',
                functionName: 'AdminProductFormPage() — State & useEffect',
                overview:
                  'Menentukan mode tambah vs edit lewat Boolean(id), memformat pilihan kategori, dan mengisi nilai awal form jika sedang mengedit produk.',
                code: `export default function AdminProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const { data: categories = [] } = useAdminCategories();
  const { data: products = [] } = useAdminProducts();
  const createProduct = useCreateAdminProduct();
  const updateProduct = useUpdateAdminProduct();

  const categoryChoices = useMemo(() => {
    const dynamicOptions = categories.map((cat) => ({
      value: String(cat.id),
      label: cat.name,
    }));
    return [{ value: '', label: 'Pilih Kategori' }, ...dynamicOptions];
  }, [categories]);

  const [productForm, setProductForm] = useState({
    category_id: '',
    name: '',
    slug: '',
    short_description: '',
    description: '',
    usage_guide: '',
    meta_title: '',
    meta_description: '',
    thumbnail: null,
  });

  useEffect(() => {
    if (!isEditing || !products.length) return;
    const found = products.find((item) => String(item.id) === String(id));
    if (!found) return;

    setProductForm((prev) => ({
      ...prev,
      category_id: String(found.category_id ?? found.category?.id ?? ''),
      name: found.name ?? '',
      slug: found.slug ?? '',
      short_description: found.short_description ?? '',
      description: found.description ?? '',
      usage_guide: found.usage_guide ?? '',
      meta_title: found.meta_title ?? '',
      meta_description: found.meta_description ?? '',
      thumbnail: null,
    }));
  }, [isEditing, id, products]);`,
                annotations: [
                  {
                    label: 'if (!isEditing || !products.length) return',
                    text: 'Early return agar mode Tambah Produk Baru tidak menjalankan pencarian data edit yang tidak diperlukan.',
                  },
                  {
                    label: 'if (!found) return',
                    text: 'Pengaman jika ID produk belum termuat atau tidak ditemukan di daftar.',
                  },
                ],
              },
              {
                id: 'b42-3',
                title: 'Kontrak Callback AI (handleApplyDraft) & Submit Form',
                functionName: 'handleApplyDraft() & handleFormSubmit()',
                overview:
                  'Menerima draf AI untuk mengisi field teks & SEO tanpa pernah menyentuh harga/kapasitas, lalu mengirim payload mutasi create/update.',
                code: `  // Hanya mengisi field produk; tidak menyentuh price, capacity, maupun access_type
  const handleApplyDraft = (draftPayload) => {
    if (!draftPayload) return;

    setProductForm((prev) => ({
      ...prev,
      category_id: draftPayload.category_id ?? prev.category_id,
      name: draftPayload.name ?? prev.name,
      slug: draftPayload.slug ?? prev.slug,
      short_description:
        draftPayload.short_description ?? prev.short_description,
      description: draftPayload.description ?? prev.description,
      usage_guide: draftPayload.usage_guide ?? prev.usage_guide,
      meta_title: draftPayload.meta_title ?? prev.meta_title,
      meta_description: draftPayload.meta_description ?? prev.meta_description,
    }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...productForm,
      category_id: productForm.category_id ? Number(productForm.category_id) : null,
    };

    if (isEditing) {
      await updateProduct.mutateAsync({ id, payload });
    } else {
      await createProduct.mutateAsync(payload);
    }

    navigate('/admin/products');
  };

  const isSaving = createProduct.isPending || updateProduct.isPending;`,
                annotations: [
                  {
                    label: 'if (!draftPayload) return & ?? prev.*',
                    text: 'Memastikan draf AI bersifat opsional dan Human-in-the-Loop (admin tetap bisa mengedit manual sebelum disimpan, dan field harga/paket sama sekali tidak tersentuh).',
                  },
                  {
                    label: 'if (isEditing) ... else ...',
                    text: 'Mengalihkan eksekusi mutasi ke updateProduct saat ada :id atau createProduct saat membuat produk baru, lalu kembali ke /admin/products.',
                  },
                ],
              },
              {
                id: 'b42-4',
                title: 'Render Form Produk & Slot <AiProductGeneratorPanel />',
                functionName: 'return ( <div className="space-y-6"> ... )',
                overview:
                  'Menampilkan judul form, menyematkan panel generator AI tepat di atas kartu form, serta merender seluruh input dan tombol aksi.',
                code: `  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {isEditing ? \`Edit Produk #\${id}\` : 'Tambah Produk Baru'}
        </h1>
        <p className="text-sm text-slate-500">
          Atur data utama produk, panduan penggunaan, thumbnail, dan metadata SEO
        </p>
      </div>

      <AiProductGeneratorPanel onApplyDraft={handleApplyDraft} />

      <Card>
        <CardBody>
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label="Kategori">
                <Select
                  value={productForm.category_id}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      category_id: event.target.value,
                    })
                  }
                  options={categoryChoices}
                />
              </FormField>

              <FormField label="Nama Produk">
                <Input
                  value={productForm.name}
                  onChange={(event) =>
                    setProductForm({ ...productForm, name: event.target.value })
                  }
                  placeholder="Masukkan nama produk"
                />
              </FormField>
            </div>

            <FormField label="Slug">
              <Input
                value={productForm.slug}
                onChange={(event) =>
                  setProductForm({ ...productForm, slug: event.target.value })
                }
                placeholder="contoh-slug-produk"
              />
            </FormField>

            <FormField label="Deskripsi Singkat">
              <Input
                value={productForm.short_description}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    short_description: event.target.value,
                  })
                }
                placeholder="Ringkasan singkat produk"
              />
            </FormField>

            <FormField label="Deskripsi Lengkap">
              <Textarea
                value={productForm.description}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    description: event.target.value,
                  })
                }
                placeholder="Penjelasan lengkap produk"
              />
            </FormField>

            <FormField label="Panduan Penggunaan">
              <Textarea
                value={productForm.usage_guide}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    usage_guide: event.target.value,
                  })
                }
                placeholder="Langkah-langkah penggunaan produk"
              />
            </FormField>

            <FormField label="Thumbnail Produk">
              <FileUpload
                accept="image/*"
                file={productForm.thumbnail}
                onChange={(file) =>
                  setProductForm({ ...productForm, thumbnail: file })
                }
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label="Meta Title">
                <Input
                  value={productForm.meta_title}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      meta_title: event.target.value,
                    })
                  }
                  placeholder="Judul SEO"
                />
              </FormField>

              <FormField label="Meta Description">
                <Input
                  value={productForm.meta_description}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      meta_description: event.target.value,
                    })
                  }
                  placeholder="Deskripsi SEO"
                />
              </FormField>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/admin/products')}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Menyimpan...' : 'Simpan Produk'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}`,
                annotations: [
                  {
                    label: '<AiProductGeneratorPanel onApplyDraft={handleApplyDraft} />',
                    text: 'Pemasangan slot kontrak: pada Hari 1 panel ini masih berupa stub placeholder dari L-03, lalu otomatis berubah menjadi AI Voice + SEO Generator saat Leader menyelesaikan L-06 di Hari 3.',
                  },
                  {
                    label: 'disabled={isSaving}',
                    text: 'Mencegah admin mengirim dua request createProduct/updateProduct bersamaan saat koneksi lambat.',
                  },
                ],
              },
            ],
          },
        },
      ],
    },
  ],

  closingChapter: {
    id: 'bab-5-penutup',
    badge: 'Penutup Hari 1 • Sinkronisasi GitHub',
    title: 'Penutup Hari 1: Seluruh Branch Anggota Push & Buka PR #1 Menuju Branch dev',
    narrative:
      'Menjelang pukul 22:00 WITA, seluruh pekerjaan paralel Hari 1 selesai diverifikasi di mesin lokal masing-masing (php artisan migrate:fresh --seed di sisi backend dan npm run build 0 error di sisi frontend). Setiap anggota melakukan commit ke branch tetapnya, mengirim push ke GitHub, lalu membuka Pull Request menuju branch dev untuk di-review Leader sebelum memasuki Hari 2.',
    branchesSummary: [
      {
        role: 'BE1',
        branch: 'be1-seputra',
        prTarget: 'PR #1 → dev',
        deliverable: '6 Migration Master + 6 Model + 2 Seeder + Sanctum Auth + EnsureRole',
      },
      {
        role: 'BE2',
        branch: 'be2-lesmana',
        prTarget: 'PR #1 → dev',
        deliverable: '6 Migration Transaksi (draft_key & active_slot_key) + DatabaseSlotCounter',
      },
      {
        role: 'FE1',
        branch: 'fe1-dina',
        prTarget: 'PR #1 → dev',
        deliverable: 'customer.routes.jsx + Login/Register + useCatalogFilterStore + CatalogPage',
      },
      {
        role: 'FE2',
        branch: 'fe2-lauren',
        prTarget: 'PR #1 → dev',
        deliverable: 'admin.routes.jsx + Dashboard + Categories + AdminProductFormPage (+ Slot AI)',
      },
    ],
    syncCommand: `# Pola sinkronisasi akhir Hari 1 sebelum membuka PR menuju branch dev
git status
git add .
git commit -m "feat(<role>): selesaikan deliverable hari 1"
git push -u origin <branch-anggota>
# Buka GitHub repository sumestawsome/barengan.id -> Compare & pull request -> base: dev`,
  },
};
