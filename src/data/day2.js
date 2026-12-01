export const day2Data = {
  dayIndex: 2,
  dateLabel: 'Minggu, 29 Nov 2026',
  articleTitle:
    'Menghidupkan Mesin Transaksi & Integrasi API: Cerita & Bedah Kode Hari Kedua Barengan.id',
  articleSubtitle:
    'Setelah fondasi tabel, autentikasi, dan kerangka UI selesai di Hari 1, Hari 2 adalah momen ketika masing-masing bagian mulai saling terhubung—diawali dengan ritual wajib menarik update git pull origin dev dan menjalankan php artisan migrate:fresh --seed pada pukul 09:00 WITA agar DatabaseSlotCounter milik BE-2 dan tabel master milik BE-1 sinkron di laptop seluruh anggota.',
  readingMeta: {
    timeRange: '09:00–22:00 WITA',
    fileCount: '13 File Dibedah Utuh',
    stack: 'Public Catalog • Atomic Checkout • FIFO Proof • LLM Client • React Query',
  },

  tableOfContents: [
    { id: 'bab-0-sinkronisasi', short: 'Ritual Pagi • Sync dev' },
    { id: 'bab-1-be1-katalog', short: 'Bab 1 • BE-1 Katalog & Master' },
    { id: 'bab-2-be2-transaksi', short: 'Bab 2 • BE-2 Engine Transaksi' },
    { id: 'bab-3-leader-ai', short: 'Bab 3 • Leader LlmAiClient' },
    { id: 'bab-4-fe1-checkout', short: 'Bab 4 • FE-1 Detail & Checkout' },
    { id: 'bab-5-fe2-verifikasi', short: 'Bab 5 • FE-2 Admin & FIFO' },
    { id: 'bab-6-penutup', short: 'Penutup • Merge ke dev' },
  ],

  chapters: [
    {
      id: 'bab-0-sinkronisasi',
      badge: 'Ritual Pagi • 09:00 WITA',
      role: 'LEADER',
      taskId: 'SYNC DEV',
      title: 'Ritual Wajib Pukul 09:00 WITA: Menarik Update dev & Sinkronisasi Database Lokal',
      introParagraphs: [
        'Sebelum satu baris kode pun ditulis di Hari 2, seluruh anggota tim wajib menyamakan kondisi kode lokal terhadap branch dev hasil merge PR #1 semalam. Mengapa ini krusial? Karena pada Hari 2, BE-1 membutuhkan DatabaseSlotCounter milik BE-2, BE-2 membutuhkan model & tabel plans milik BE-1, sedangkan FE-1 dan FE-2 mulai memanggil endpoint API nyata alih-alih data dummy.',
      ],
      terminalBlocks: [
        {
          label: 'Ritual Sinkronisasi Pagi Seluruh Anggota Tim (09:00 WITA)',
          description:
            'Tarik kode terbaru dari origin/dev ke branch kerja masing-masing, lalu reset ulang tabel MySQL dan isi ulang data awal (seeder) agar seluruh migrasi master dan transaksi sinkron.',
          commands: `git checkout <branch-masing-masing>
git pull origin dev
cd backend
php artisan migrate:fresh --seed`,
        },
      ],
      transitionText:
        'Dengan kondisi branch dev dan MySQL lokal sudah sinkron di seluruh laptop tim, estafet Hari 2 dimulai dari sisi Backend 1.',
      steps: [],
    },

    {
      id: 'bab-1-be1-katalog',
      badge: 'Bab 1 • BE-1 (09:00–17:00 WITA)',
      role: 'BE1',
      taskId: 'BE1-03 • BE1-04',
      title: 'Backend 1 (SeputraUtama): Membangun Public Catalog API & Admin Master CRUD',
      introParagraphs: [
        'Karena BE-2 sudah merilis implementasi nyata DatabaseSlotCounter di branch dev pada Hari 1, BE-1 kini bisa menyambungkan kontrak SlotCounter langsung ke CatalogService untuk menampilkan jumlah kursi terpakai dan sisa slot grup OPEN secara real-time di katalog publik tanpa pernah menulis ulang rumus perhitungannya secara manual.',
      ],
      terminalBlocks: null,
      transitionText:
        'Mari kita bedah tiga komponen utama yang dibangun BE-1 pada Hari 2: layanan query katalog publik, CRUD produk admin beserta audit log, dan ringkasan metrik dashboard:',
      steps: [
        {
          stepLabel: 'Langkah 1.1',
          stepTitle: 'Katalog Publik, Filter & Sisa Slot Real-Time (CatalogService.php)',
          narrative:
            'CatalogService (yang dipanggil oleh CatalogController) memastikan produk berstatus DRAFT selalu tersembunyi dari tamu publik, mendukung pencarian kata kunci + kategori + tipe akses, serta menyediakan method getPublicSummaryWithSlots() untuk endpoint /public/catalog/availability dan konteks AI Chatbot.',
          file: {
            id: 'd2-step-1-1-catalog-service',
            role: 'BE1',
            taskId: 'BE1-03',
            path: 'backend/app/Services/Catalog/CatalogService.php',
            connectedWith:
              'Contracts\\SlotCounter (BE-2), ProductStatus/GroupStatus/OrderStatus Enums, Category/Product/Group/Faq Models, dan CatalogController',
            summary:
              'Layanan penyedia data katalog publik berstatus PUBLISHED yang menghitung metrik kursi grup OPEN (used_slots, remaining_slots, paid_count, locked_count) memakai kontrak SlotCounter.',
            blocks: [
              {
                id: 'd2-11-1',
                title: 'Namespace & Pemetaan Impor Internal vs Framework',
                functionName: 'namespace App\\Services\\Catalog',
                overview:
                  'Mengimpor kontrak SlotCounter lintas-tim, 3 Enum status resmi, 4 Model domain katalog, serta tipe pagination/collection Laravel.',
                code: String.raw`<?php
/*
 * Peran File : Menyediakan query katalog publik (produk PUBLISHED, filter, pagination, detail slug, & ringkasan slot real-time).
 * Pemilik    : BE-1 (Task BE1-03).
 * Keterkaitan: Memakai kontrak SlotCounter (BE-2); dipanggil oleh CatalogController.
 */

namespace App\Services\Catalog;

use App\Contracts\SlotCounter;
use App\Enums\GroupStatus;
use App\Enums\OrderStatus;
use App\Enums\ProductStatus;
use App\Models\Category;
use App\Models\Faq;
use App\Models\Group;
use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'App\\Contracts\\SlotCounter (di-bind ke DatabaseSlotCounter milik BE-2), Enum GroupStatus/OrderStatus/ProductStatus, serta Model Category, Faq, Group, dan Product.',
                  },
                  {
                    label: 'Framework Bawaan Laravel',
                    text: 'LengthAwarePaginator untuk hasil paginasi daftar produk dan Collection untuk daftar kategori serta FAQ.',
                  },
                ],
              },
              {
                id: 'd2-11-2',
                title: 'Deklarasi Class, Dependency Injection & Daftar Kategori Publik',
                functionName: '__construct() & getCategories()',
                overview:
                  'Menyuntikkan SlotCounter lewat constructor dan mengambil semua kategori lengkap dengan hitung jumlah produk PUBLISHED saja.',
                code: String.raw`class CatalogService
{
    // Inject interface SlotCounter agar perhitungan sisa slot identik dengan engine checkout
    public function __construct(
        private SlotCounter $slotCounter
    ) {}

    public function getCategories(): Collection
    {
        // Mengambil seluruh kategori beserta jumlah produk yang berstatus PUBLISHED saja
        return Category::query()
            ->withCount([
                'products' => fn ($query) => $query->where('publish_status', ProductStatus::PUBLISHED),
            ])
            ->orderBy('name')
            ->get();
    }`,
                annotations: [
                  {
                    label: 'private SlotCounter $slotCounter',
                    text: 'Dependency Inversion: CatalogService tidak terikat langsung pada DatabaseSlotCounter, cukup pada kontrak interface.',
                  },
                  {
                    label: "withCount(['products' => ... ProductStatus::PUBLISHED])",
                    text: 'Produk yang masih DRAFT tidak ikut dihitung dalam jumlah produk kategori publik.',
                  },
                ],
              },
              {
                id: 'd2-11-3',
                title: 'Query Produk Terbit, Filter Dinamis & Hidrasi Slot',
                functionName: 'getPublishedProducts()',
                overview:
                  'Menyaring produk PUBLISHED + plan aktif + grup OPEN, lalu menerapkan filter opsional category (ID atau slug), search, dan access_type.',
                code: String.raw`    /**
     * @param  array<string, mixed>  $filters
     */
    public function getPublishedProducts(array $filters = [], int $perPage = 12): LengthAwarePaginator
    {
        // Hanya mengambil produk PUBLISHED beserta plan aktif dan grup OPEN (grup DRAFT disembunyikan dari publik)
        $query = Product::query()
            ->where('publish_status', ProductStatus::PUBLISHED)
            ->with([
                'category',
                'plans' => fn ($planQuery) => $planQuery
                    ->where('is_active', true)
                    ->orderBy('price_per_slot')
                    ->with([
                        'groups' => fn ($groupQuery) => $groupQuery
                            ->where('status', GroupStatus::OPEN)
                            ->orderBy('expires_at'),
                    ]),
            ]);

        if (! empty($filters['category'])) {
            $category = (string) $filters['category'];
            $query->whereHas('category', function ($categoryQuery) use ($category) {
                if (ctype_digit($category)) {
                    $categoryQuery->where('id', (int) $category);
                } else {
                    $categoryQuery->where('slug', $category);
                }
            });
        }

        if (! empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $query->where(function ($searchQuery) use ($search) {
                $searchQuery->where('name', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if (! empty($filters['access_type'])) {
            $accessType = strtoupper((string) $filters['access_type']);
            $query->whereHas('plans', function ($planQuery) use ($accessType) {
                $planQuery->where('is_active', true)
                    ->where('access_type', $accessType);
            });
        }

        $paginator = $query->latest()->paginate($perPage);

        // Mengisi atribut virtual used_slots, remaining_slots, paid_count, dan locked_count pada tiap grup OPEN
        $paginator->getCollection()->each(function (Product $product) {
            $this->hydrateProductGroups($product);
        });

        return $paginator;
    }`,
                annotations: [
                  {
                    label: "if (! empty($filters['category'])) + ctype_digit($category)",
                    text: 'Mendukung filter kategori baik lewat ID angka maupun slug (seperti ?category=desain).',
                  },
                  {
                    label: "if (! empty($filters['search'])) & if (! empty($filters['access_type']))",
                    text: 'Mencari kata kunci di name/short_description/description serta menyaring produk yang punya paket INVITE atau SHARED_LOGIN aktif.',
                  },
                ],
              },
              {
                id: 'd2-11-4',
                title: 'Detail Produk by Slug & Daftar FAQ Publik',
                functionName: 'getPublishedProductBySlug() & getFaqs()',
                overview:
                  'Mengambil detail lengkap satu produk PUBLISHED berdasarkan slug (gagal 404 jika masih DRAFT) beserta FAQ terurut, serta query FAQ publik.',
                code: String.raw`    public function getPublishedProductBySlug(string $slug): Product
    {
        $product = Product::query()
            ->where('publish_status', ProductStatus::PUBLISHED)
            ->where('slug', $slug)
            ->with([
                'category',
                'plans' => fn ($planQuery) => $planQuery
                    ->where('is_active', true)
                    ->orderBy('price_per_slot')
                    ->with([
                        'groups' => fn ($groupQuery) => $groupQuery
                            ->where('status', GroupStatus::OPEN)
                            ->orderBy('expires_at'),
                    ]),
                'faqs' => fn ($faqQuery) => $faqQuery
                    ->orderBy('sort_order')
                    ->orderBy('id'),
            ])
            ->firstOrFail();

        $this->hydrateProductGroups($product);

        return $product;
    }

    public function getFaqs(?string $productSlug = null): Collection
    {
        $query = Faq::query()
            ->whereHas('product', fn ($productQuery) => $productQuery->where('publish_status', ProductStatus::PUBLISHED))
            ->orderBy('sort_order')
            ->orderBy('id');

        if (! empty($productSlug)) {
            $query->whereHas('product', fn ($productQuery) => $productQuery->where('slug', $productSlug));
        }

        return $query->get();
    }`,
                annotations: [
                  {
                    label: "where('publish_status', ProductStatus::PUBLISHED)->firstOrFail()",
                    text: 'Mencegah tamu membuka URL produk yang masih DRAFT lewat tebakan slug; otomatis balas 404.',
                  },
                  {
                    label: 'if (! empty($productSlug))',
                    text: 'Menyaring daftar FAQ hanya untuk slug produk tertentu bila parameter query ?product=... diberikan.',
                  },
                ],
              },
              {
                id: 'd2-11-5',
                title: 'Ringkasan Ketersediaan Slot Publik (/public/catalog/availability)',
                functionName: 'getPublicSummaryWithSlots()',
                overview:
                  'Menyusun ringkasan ketersediaan slot terbuka per produk & paket tanpa data pribadi anggota — dipakai polling katalog maupun ChatContextBuilder AI.',
                code: String.raw`    /**
     * Ringkasan katalog publik beserta real-time slot untuk AI Chatbot & polling ketersediaan.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getPublicSummaryWithSlots(): array
    {
        $products = Product::query()
            ->where('publish_status', ProductStatus::PUBLISHED)
            ->with([
                'category',
                'plans' => fn ($planQuery) => $planQuery
                    ->where('is_active', true)
                    ->orderBy('price_per_slot')
                    ->with([
                        'groups' => fn ($groupQuery) => $groupQuery
                            ->where('status', GroupStatus::OPEN)
                            ->orderBy('expires_at'),
                    ]),
            ])
            ->orderBy('name')
            ->get();

        return $products->map(function (Product $product) {
            return [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'category' => $product->category?->name,
                'short_description' => $product->short_description,
                'plans' => $product->plans->map(function ($plan) {
                    $openGroups = $plan->groups->map(function (Group $group) {
                        $usedSlots = $this->slotCounter->countUsedSlots((int) $group->id);
                        $remainingSlots = $this->slotCounter->remainingSlots($group);

                        return [
                            'id' => $group->id,
                            'code' => $group->code,
                            'capacity' => (int) $group->capacity_snapshot,
                            'used_slots' => $usedSlots,
                            'remaining_slots' => $remainingSlots,
                            'expires_at' => $group->expires_at?->toIso8601String(),
                        ];
                    })->values();

                    return [
                        'id' => $plan->id,
                        'name' => $plan->name,
                        'duration_days' => (int) $plan->duration_days,
                        'capacity' => (int) $plan->capacity,
                        'price_per_slot' => (string) $plan->price_per_slot,
                        'access_type' => $plan->access_type?->value ?? $plan->access_type,
                        'open_groups_count' => $openGroups->count(),
                        'total_remaining_slots' => $openGroups->sum('remaining_slots'),
                        'open_groups' => $openGroups,
                    ];
                })->values(),
            ];
        })->values()->all();
    }`,
                annotations: [
                  {
                    label: '$this->slotCounter->countUsedSlots() & remainingSlots()',
                    text: 'Menghitung real-time kursi terpakai dan sisa kursi di tiap grup OPEN langsung lewat kontrak BE-2.',
                  },
                ],
              },
              {
                id: 'd2-11-6',
                title: 'Hidrasi Atribut Virtual Grup (PAID vs Locked Hold)',
                functionName: 'hydrateProductGroups()',
                overview:
                  'Mengisi atribut tambahan paid_count, locked_count, used_slots, dan remaining_slots pada tiap objek Group agar PlanResource bisa mengirim data bar tersegmen ke FE-1.',
                code: String.raw`    private function hydrateProductGroups(Product $product): void
    {
        if (! $product->relationLoaded('plans')) {
            return;
        }

        $product->plans->each(function ($plan) {
            if (! $plan->relationLoaded('groups')) {
                return;
            }

            $plan->groups->each(function (Group $group) {
                $usedSlots = $this->slotCounter->countUsedSlots((int) $group->id);
                $remainingSlots = $this->slotCounter->remainingSlots($group);
                $paidCount = $group->orders()
                    ->whereIn('status', [
                        OrderStatus::PAID->value,
                        OrderStatus::ACTIVE->value,
                    ])
                    ->count();
                // Selisih slot terkunci dikurangi yang sudah PAID adalah slot yang sedang di-hold / verifikasi
                $lockedCount = max(0, $usedSlots - $paidCount);

                $group->setAttribute('used_slots', $usedSlots);
                $group->setAttribute('remaining_slots', $remainingSlots);
                $group->setAttribute('paid_count', $paidCount);
                $group->setAttribute('locked_count', $lockedCount);
            });
        });
    }
}`,
                annotations: [
                  {
                    label: 'if (! $product->relationLoaded(...)) return',
                    text: 'Early return agar method tetap aman bila dipanggil pada model yang relasi plans atau groups-nya belum dimuat.',
                  },
                  {
                    label: '$lockedCount = max(0, $usedSlots - $paidCount)',
                    text: 'Membedakan kursi yang sudah lunas (hijau di UI ProductDetailPage) dan kursi yang masih menunggu bayar/verifikasi (kuning).',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 1.2',
          stepTitle: 'Manajemen Produk Admin, Upload Gambar & Audit Log (ProductController.php)',
          narrative:
            'Setelah halaman depan bisa membaca katalog, admin membutuhkan jalur khusus untuk mengelola daftar produk, membuat produk baru, mengunggah gambar thumbnail ke disk public, menerbitkan produk sambil mencatat reviewer dan audit log, serta mencegah penghapusan produk yang masih memiliki grup aktif atau berjalan.',
          file: {
            id: 'd2-step-1-2-admin-product-controller',
            role: 'BE1',
            taskId: 'BE1-04',
            path: 'backend/app/Http/Controllers/Api/Admin/ProductController.php',
            connectedWith:
              'AuditLogger (DatabaseAuditLogger), GroupStatus/ProductStatus Enums, Product model, ProductResource, dan routes/api/admin-master.php',
            summary:
              'Controller CRUD master produk khusus Admin lengkap dengan upload thumbnail ke disk public, proteksi hapus jika masih ada grup berjalan, dan pencatatan AuditLogger di setiap mutasi.',
            blocks: [
              {
                id: 'd2-12-1',
                title: 'Namespace & Pemetaan Impor Internal vs Framework',
                functionName: 'namespace App\\Http\\Controllers\\Api\\Admin',
                overview:
                  'Mengelompokkan impor komponen internal proyek (AuditLogger, Enum, ProductResource, Product, ApiResponse) dan helper Laravel (Storage, Str, Rule).',
                code: String.raw`<?php

/*
 * Peran File   : Controller CRUD produk master Admin, termasuk upload thumbnail publik, publish status, SEO, dan soft delete.
 * Pemilik Task : BE-1 (Task BE1-04 — Admin Master CRUD)
 * Keterkaitan  : Menggunakan model Product, ProductResource, AuditLogger, dan didaftarkan di routes/api/admin-master.php.
 */

namespace App\Http\Controllers\Api\Admin;

use App\Contracts\AuditLogger;
use App\Enums\GroupStatus;
use App\Enums\ProductStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'AuditLogger (kontrak pencatat audit), GroupStatus & ProductStatus (enum), ProductResource, Product (model), dan ApiResponse.',
                  },
                  {
                    label: 'Framework Bawaan Laravel',
                    text: 'Storage (kelola file thumbnail di disk public), Str (pembentuk slug), Rule (validasi enum & unique ignore), JsonResponse, dan Request.',
                  },
                ],
              },
              {
                id: 'd2-12-2',
                title: 'Constructor & Daftar Produk Admin (index)',
                functionName: '__construct() & index()',
                overview:
                  'Menyuntikkan AuditLogger dan menyediakan daftar produk admin (termasuk DRAFT maupun PUBLISHED) dengan filter status, category_id, dan search.',
                code: String.raw`class ProductController extends Controller
{
    public function __construct(
        private AuditLogger $auditLogger
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = Product::query()
            ->with(['category', 'plans'])
            ->latest();

        if ($request->filled('status') && strtoupper((string) $request->query('status')) !== 'ALL') {
            $query->where('publish_status', strtoupper((string) $request->query('status')));
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', (int) $request->query('category_id'));
        }

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        $products = $query->paginate(15);

        return ApiResponse::success(
            ProductResource::collection($products->items()),
            'Daftar produk admin berhasil diambil.',
            200,
            [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ]
        );
    }`,
                annotations: [
                  {
                    label: "if ($request->filled('status') && ... !== 'ALL')",
                    text: 'Berbeda dengan katalog publik, admin bisa melihat status DRAFT maupun PUBLISHED sekaligus atau menyaring salah satunya.',
                  },
                ],
              },
              {
                id: 'd2-12-3',
                title: 'Tambah Produk Baru, Upload Thumbnail & Audit Log (store)',
                functionName: 'store(Request $request)',
                overview:
                  'Memvalidasi input produk, menangani keunikan slug termasuk data soft-deleted, menyimpan gambar ke disk public, dan merekam PRODUCT_CREATED.',
                code: String.raw`    public function store(Request $request): JsonResponse
    {
        // Validasi input produk termasuk category_id wajib, gambar thumbnail opsional maks 2MB, dan field SEO.
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['nullable', 'string', 'max:170', 'unique:products,slug'],
            'thumbnail' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'short_description' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'usage_guide' => ['nullable', 'string'],
            'publish_status' => ['nullable', Rule::in([ProductStatus::DRAFT->value, ProductStatus::PUBLISHED->value])],
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_description' => ['nullable', 'string', 'max:300'],
        ]);

        // Cek bentrokan slug termasuk terhadap data yang pernah di-soft-delete.
        $slug = ! empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : Str::slug($validated['name']);

        if (Product::withTrashed()->where('slug', $slug)->exists()) {
            $slug .= '-' . Str::lower(Str::random(4));
        }

        // Simpan file gambar thumbnail ke disk 'public' karena aset produk memang boleh diakses publik.
        $thumbnailPath = null;
        if ($request->hasFile('thumbnail')) {
            $thumbnailPath = $request->file('thumbnail')->store('products', 'public');
        }

        $publishStatus = $validated['publish_status'] ?? ProductStatus::DRAFT->value;

        // Catat admin pemeriksa (reviewed_by) ketika produk langsung diterbitkan (PUBLISHED).
        $product = Product::create([
            'category_id' => $validated['category_id'],
            'name' => $validated['name'],
            'slug' => $slug,
            'thumbnail_path' => $thumbnailPath,
            'short_description' => $validated['short_description'] ?? '',
            'description' => $validated['description'] ?? '',
            'usage_guide' => $validated['usage_guide'] ?? '',
            'publish_status' => $publishStatus,
            'meta_title' => $validated['meta_title'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
            'reviewed_by' => $publishStatus === ProductStatus::PUBLISHED->value
                ? $request->user()?->id
                : null,
        ]);

        $this->auditLogger->log(
            $request->user()?->id,
            'PRODUCT_CREATED',
            'Product',
            $product->id,
            null,
            $product->toArray()
        );

        return ApiResponse::success(
            new ProductResource($product->load(['category', 'plans', 'faqs'])),
            'Produk berhasil dibuat.',
            201
        );
    }`,
                annotations: [
                  {
                    label: "if (Product::withTrashed()->where('slug', $slug)->exists())",
                    text: 'Kolom slug punya UNIQUE index di MySQL; pengecekan wajib menyertakan soft-deleted row agar tidak terkena duplicate key error.',
                  },
                  {
                    label: "$request->file('thumbnail')->store('products', 'public')",
                    text: 'Gambar produk disimpan di disk public (berbeda dengan bukti transfer order yang wajib di disk private).',
                  },
                ],
              },
              {
                id: 'd2-12-4',
                title: 'Detail Produk (show) & Pembaruan + Ganti Gambar (update)',
                functionName: 'show() & update()',
                overview:
                  'Mengambil detail satu produk admin, mengganti file thumbnail lama di disk public bila ada unggahan baru, dan membedakan aksi audit PRODUCT_PUBLISHED vs PRODUCT_UPDATED.',
                code: String.raw`    public function show(Product $product): JsonResponse
    {
        return ApiResponse::success(
            new ProductResource($product->load(['category', 'plans', 'faqs'])),
            'Detail produk berhasil diambil.'
        );
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'slug' => [
                'nullable',
                'string',
                'max:170',
                Rule::unique('products', 'slug')->ignore($product->id),
            ],
            'thumbnail' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'short_description' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'usage_guide' => ['nullable', 'string'],
            'publish_status' => ['nullable', Rule::in([ProductStatus::DRAFT->value, ProductStatus::PUBLISHED->value])],
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_description' => ['nullable', 'string', 'max:300'],
        ]);

        $oldValues = $product->toArray();

        // Jika ada thumbnail baru, hapus file lama lokal di disk 'public' lalu simpan berkas pengganti.
        $thumbnailPath = $product->thumbnail_path;
        if ($request->hasFile('thumbnail')) {
            if (! empty($thumbnailPath) && ! str_starts_with($thumbnailPath, 'http')) {
                Storage::disk('public')->delete($thumbnailPath);
            }
            $thumbnailPath = $request->file('thumbnail')->store('products', 'public');
        }

        $slug = array_key_exists('slug', $validated) && ! empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : $product->slug;

        $newStatus = $validated['publish_status'] ?? ($product->publish_status?->value ?? ProductStatus::DRAFT->value);
        $reviewedBy = $product->reviewed_by;
        if ($newStatus === ProductStatus::PUBLISHED->value) {
            $reviewedBy = $request->user()?->id;
        }

        $product->update([
            'category_id' => $validated['category_id'] ?? $product->category_id,
            'name' => $validated['name'] ?? $product->name,
            'slug' => $slug,
            'thumbnail_path' => $thumbnailPath,
            'short_description' => array_key_exists('short_description', $validated)
                ? ($validated['short_description'] ?? '')
                : ($product->short_description ?? ''),
            'description' => array_key_exists('description', $validated)
                ? ($validated['description'] ?? '')
                : ($product->description ?? ''),
            'usage_guide' => array_key_exists('usage_guide', $validated)
                ? ($validated['usage_guide'] ?? '')
                : ($product->usage_guide ?? ''),
            'publish_status' => $newStatus,
            'meta_title' => array_key_exists('meta_title', $validated) ? $validated['meta_title'] : $product->meta_title,
            'meta_description' => array_key_exists('meta_description', $validated) ? $validated['meta_description'] : $product->meta_description,
            'reviewed_by' => $reviewedBy,
        ]);

        $freshProduct = $product->fresh();
        // Bedakan aksi audit log antara transisi terbit pertama kali (PRODUCT_PUBLISHED) dengan edit biasa.
        $action = ($oldValues['publish_status'] ?? null) !== ProductStatus::PUBLISHED->value
            && $newStatus === ProductStatus::PUBLISHED->value
            ? 'PRODUCT_PUBLISHED'
            : 'PRODUCT_UPDATED';

        $this->auditLogger->log(
            $request->user()?->id,
            $action,
            'Product',
            $product->id,
            $oldValues,
            $freshProduct->toArray()
        );

        return ApiResponse::success(
            new ProductResource($freshProduct->load(['category', 'plans', 'faqs'])),
            'Produk berhasil diperbarui.'
        );
    }`,
                annotations: [
                  {
                    label: "if ($request->hasFile('thumbnail'))",
                    text: 'Menghapus file lama lokal agar storage tidak penuh sampah gambar, lalu mengunggah thumbnail baru (bekerja bersama trik POST _method: PUT dari frontend).',
                  },
                  {
                    label: 'PRODUCT_PUBLISHED vs PRODUCT_UPDATED',
                    text: 'Mencatat event khusus PRODUCT_PUBLISHED saat status produk berubah dari DRAFT menjadi PUBLISHED.',
                  },
                ],
              },
              {
                id: 'd2-12-5',
                title: 'Proteksi Hapus Produk Saat Masih Ada Grup Berjalan (destroy)',
                functionName: 'destroy(Request $request, Product $product)',
                overview:
                  'Mengecek apakah produk memiliki grup berstatus OPEN, CLOSING, WAITING_CREDENTIALS, atau ACTIVE; menolak dengan 422 jika ada, atau melakukan soft delete + audit log jika aman.',
                code: String.raw`    public function destroy(Request $request, Product $product): JsonResponse
    {
        // Cegah penghapusan produk bila salah satu plan-nya masih memiliki grup yang aktif/berjalan.
        $hasRunningGroups = $product->plans()
            ->whereHas('groups', function ($query) {
                $query->whereIn('status', [
                    GroupStatus::OPEN->value,
                    GroupStatus::CLOSING->value,
                    GroupStatus::WAITING_CREDENTIALS->value,
                    GroupStatus::ACTIVE->value,
                ]);
            })
            ->exists();

        if ($hasRunningGroups) {
            return ApiResponse::error(
                'Produk tidak dapat dihapus karena masih memiliki grup OPEN atau ACTIVE. Nonaktifkan plan terkait saja.',
                422,
                ['code' => 'PRODUCT_HAS_ACTIVE_GROUPS']
            );
        }

        $oldValues = $product->toArray();
        $productId = $product->id;
        $product->delete();

        $this->auditLogger->log(
            $request->user()?->id,
            'PRODUCT_DELETED',
            'Product',
            $productId,
            $oldValues,
            null
        );

        return ApiResponse::success(null, 'Produk berhasil dihapus (soft delete).');
    }
}`,
                annotations: [
                  {
                    label: 'if ($hasRunningGroups) -> 422 PRODUCT_HAS_ACTIVE_GROUPS',
                    text: 'Menjaga agar transaksi peserta yang sedang berjalan tidak kehilangan induk produknya di tengah jalan.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 1.3',
          stepTitle: 'Statistik & Alert Prioritas Dashboard Admin (DashboardController.php)',
          narrative:
            'Agar admin langsung tahu begitu login jika ada bukti transfer menumpuk, pengajuan top-up menunggu, atau grup yang memasuki masa tenggang CLOSING dan peringatan SLA kredensial, BE-1 menyediakan endpoint ringkasan statistik GET /api/v1/admin/dashboard.',
          file: {
            id: 'd2-step-1-3-dashboard-controller',
            role: 'BE1',
            taskId: 'BE1-04',
            path: 'backend/app/Http/Controllers/Api/Admin/DashboardController.php',
            connectedWith:
              '7 Enum status, 6 Model operasional (PaymentProof, WalletTransaction, Group, Complaint, Product, Order), dan AdminDashboardPage.jsx',
            summary:
              'Controller agregasi metrik real-time dashboard admin yang menghitung antrean verifikasi, peringatan SLA grup, komplain aktif, produk terbit, dan total pendapatan.',
            blocks: [
              {
                id: 'd2-13-1',
                title: 'Namespace, Enum Status & Model Operasional',
                functionName: 'namespace App\\Http\\Controllers\\Api\\Admin',
                overview:
                  'Mengimpor seluruh Enum dan Model lintas domain (BE-1 & BE-2) untuk kebutuhan hitung agregat dashboard admin.',
                code: String.raw`<?php

/*
 * Peran File   : Controller agregasi metrik ringkas dashboard operasional admin (antrean verifikasi, SLA grup, komplain, revenue).
 * Pemilik Task : BE-1 (Task BE1-04 — Admin Dashboard Summary)
 * Keterkaitan  : Mengagregasi data PaymentProof, WalletTransaction, Group, Complaint, Product, dan Order;
 *                dipetakan oleh routes/api/admin-master.php ke GET /api/v1/admin/dashboard.
 */

namespace App\Http\Controllers\Api\Admin;

use App\Enums\ComplaintStatus;
use App\Enums\GroupStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentProofStatus;
use App\Enums\ProductStatus;
use App\Enums\WalletTransactionStatus;
use App\Enums\WalletTransactionType;
use App\Http\Controllers\Controller;
use App\Models\Complaint;
use App\Models\Group;
use App\Models\Order;
use App\Models\PaymentProof;
use App\Models\Product;
use App\Models\WalletTransaction;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: '7 Enum status resmi + 6 Model (Complaint, Group, Order, PaymentProof, Product, WalletTransaction) + ApiResponse.',
                  },
                ],
              },
              {
                id: 'd2-13-2',
                title: 'Hitung Antrean, Alert SLA Grup & Revenue',
                functionName: 'summary()',
                overview:
                  'Menjalankan query count()/sum() ringan untuk menyusun payload statistik dan sinyal peringatan dini bagi halaman dashboard FE-2.',
                code: String.raw`class DashboardController extends Controller
{
    public function summary(): JsonResponse
    {
        // Hitung bukti bayar order yang masih berstatus PENDING.
        $pendingProofsCount = PaymentProof::query()
            ->where('status', PaymentProofStatus::PENDING->value)
            ->whereNotNull('order_id')
            ->count();

        // Hitung pengajuan top-up saldo dompet yang menunggu verifikasi admin.
        $pendingTopupsCount = WalletTransaction::query()
            ->where('type', WalletTransactionType::TOPUP->value)
            ->where('status', WalletTransactionStatus::PENDING->value)
            ->count();

        // Hitung grup dalam masa tenggang CLOSING maupun yang sedang menunggu input kredensial admin.
        $closingGroupsCount = Group::query()
            ->where('status', GroupStatus::CLOSING->value)
            ->count();

        $waitingCredentialsCount = Group::query()
            ->where('status', GroupStatus::WAITING_CREDENTIALS->value)
            ->count();

        // Tandai grup WAITING_CREDENTIALS yang mendekati/melewati batas SLA 24 jam.
        $slaWarningGroupsCount = Group::query()
            ->where('status', GroupStatus::WAITING_CREDENTIALS->value)
            ->where('credential_due_at', '<=', now()->addHours(24))
            ->count();

        // Hitung komplain aktif (OPEN atau IN_PROGRESS), grup aktif, dan produk yang sudah terbit.
        $openComplaintsCount = Complaint::query()
            ->whereIn('status', [
                ComplaintStatus::OPEN->value,
                ComplaintStatus::IN_PROGRESS->value,
            ])
            ->count();

        $activeGroupsCount = Group::query()
            ->where('status', GroupStatus::ACTIVE->value)
            ->count();

        $activeProductsCount = Product::query()
            ->where('publish_status', ProductStatus::PUBLISHED->value)
            ->count();

        // Jumlahkan total pendapatan dari order yang sudah berstatus PAID, ACTIVE, atau COMPLETED.
        $totalRevenuePosted = (float) Order::query()
            ->whereIn('status', [
                OrderStatus::PAID->value,
                OrderStatus::ACTIVE->value,
                OrderStatus::COMPLETED->value,
            ])
            ->sum('price_snapshot');

        return ApiResponse::success([
            'pending_proofs_count' => $pendingProofsCount,
            'pending_order_proofs_count' => $pendingProofsCount,
            'pending_topups_count' => $pendingTopupsCount,
            'pending_topup_proofs_count' => $pendingTopupsCount,
            'closing_groups_count' => $closingGroupsCount,
            'waiting_credentials_count' => $waitingCredentialsCount,
            'sla_warning_groups_count' => $slaWarningGroupsCount,
            'open_complaints_count' => $openComplaintsCount,
            'active_groups_count' => $activeGroupsCount,
            'active_products_count' => $activeProductsCount,
            'total_revenue_posted' => number_format($totalRevenuePosted, 2, '.', ''),
        ], 'Statistik dashboard admin dimuat.');
    }
}`,
                annotations: [
                  {
                    label: '$slaWarningGroupsCount (credential_due_at <= now()->addHours(24))',
                    text: 'Batas keras SLA adalah 48 jam; saat sisa waktu tinggal <= 24 jam, angka ini memicu Alert merah di AdminDashboardPage.',
                  },
                  {
                    label: 'Alias key pending_proofs_count & pending_order_proofs_count',
                    text: 'Menjamin kompatibilitas nama key antara api-contract.md dan komponen StatCard FE-2.',
                  },
                ],
              },
            ],
          },
        },
      ],
    },

    {
      id: 'bab-2-be2-transaksi',
      badge: 'Bab 2 • BE-2 (09:00–19:00 WITA)',
      role: 'BE2',
      taskId: 'BE2-02 • BE2-03',
      title: 'Backend 2 (LesmanaBren): Mesin Grup, Checkout Atomic Lock & Wallet Ledger',
      introParagraphs: [
        'Dengan master produk dan paket yang sudah siap, BE-2 (LesmanaBren) di branch be2-lesmana membangun otak utama platform patungan Barengan.id. Tantangan teknis terberat ada di tiga titik: (1) memastikan dua pengguna tidak bisa merebut satu kursi terakhir di milidetik yang sama, (2) mengamankan bukti transfer di penyimpanan privat tanpa celah self-approve oleh admin, dan (3) menjaga buku besar saldo dompet agar tidak pernah bisa dimanipulasi atau tercetak dua kali.',
      ],
      terminalBlocks: null,
      transitionText:
        'Mari kita bedah keempat service inti BE-2 secara berurutan dari pengatur siklus grup, transaksi checkout, verifikasi bukti privat, hingga ledger dompet:',
      steps: [
        {
          stepLabel: 'Langkah 2.1',
          stepTitle: 'Siklus Hidup Grup DRAFT → OPEN → WAITING_CREDENTIALS (GroupLifecycleService.php)',
          narrative:
            'Di Barengan.id, user yang meminta grup baru langsung membuat grup berstatus DRAFT tanpa perlu persetujuan admin, dan baru berubah terbuka ke publik (OPEN) begitu pembayaran peserta #1 lunas. Saat kapasitas PAID penuh, grup otomatis berpindah ke WAITING_CREDENTIALS dan memulai SLA 48 jam admin.',
          file: {
            id: 'd2-step-2-1-group-lifecycle',
            role: 'BE2',
            taskId: 'BE2-02',
            path: 'backend/app/Services/Group/GroupLifecycleService.php',
            connectedWith:
              'Contracts\\SlotCounter, GroupStatus/OrderStatus Enums, Group/Plan/User Models, CheckoutService, dan VerificationService',
            summary:
              'Service pengatur seluruh transisi status grup patungan beserta penangkapan pelanggaran unique key draft_key (409) dan perhitungan batas waktu UTC.',
            blocks: [
              {
                id: 'd2-21-1',
                title: 'Namespace & Import Komponen Internal vs Framework',
                functionName: 'namespace App\\Services\\Group',
                overview:
                  'Mengimpor SlotCounter, Enum status grup/order, model Group/Plan/User, serta exception ConflictHttpException.',
                code: String.raw`<?php
/*
 * Peran File : Mengatur transisi siklus hidup grup patungan (DRAFT -> OPEN -> WAITING_CREDENTIALS / EXPIRED).
 * Pemilik    : BE-2 (Task BE2-02 & BE2-03).
 * Keterkaitan: Dipanggil oleh CheckoutService (saat request grup baru / bayar saldo) dan VerificationService (saat approve/reject bukti).
 */

namespace App\Services\Group;

use App\Contracts\SlotCounter;
use App\Enums\GroupStatus;
use App\Enums\OrderStatus;
use App\Models\Group;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'SlotCounter, GroupStatus, OrderStatus, Group, Plan, dan User.',
                  },
                  {
                    label: 'Framework Bawaan Laravel/Symfony',
                    text: 'QueryException (menangkap kode error MySQL 1062 duplicate entry), Str, dan ConflictHttpException (HTTP 409).',
                  },
                ],
              },
              {
                id: 'd2-21-2',
                title: 'Constructor & Request Grup Baru Berstatus DRAFT',
                functionName: '__construct() & requestNewGroup()',
                overview:
                  'Memvalidasi bahwa paket aktif & produk sudah PUBLISHED, menyalin nilai *_snapshot ke tabel groups, dan melempar 409 jika draft_key duplikat.',
                code: String.raw`class GroupLifecycleService
{
    public function __construct(
        protected SlotCounter $slotCounter
    ) {}

    /**
     * Membuat grup baru berstatus DRAFT secara langsung tanpa approval admin.
     * Menangkap pelanggaran unique constraint draft_key dan melempar 409 Conflict.
     */
    public function requestNewGroup(User $user, Plan $plan): Group
    {
        // Pastikan hanya paket aktif milik produk PUBLISHED yang boleh diajukan grup baru
        if (!$plan->is_active || !$plan->product || $plan->product->publish_status->value !== 'PUBLISHED') {
            abort(422, 'Paket layanan tidak aktif atau belum dipublikasikan.');
        }

        try {
            // Menyimpan snapshot harga/kapasitas/durasi/access_type agar aman jika master plan diedit admin nanti
            return Group::create([
                'code' => $this->generateGroupCode($plan),
                'plan_id' => $plan->id,
                'creator_user_id' => $user->id,
                'status' => GroupStatus::DRAFT,
                'price_snapshot' => $plan->price_per_slot,
                'capacity_snapshot' => $plan->capacity,
                'duration_days_snapshot' => $plan->duration_days,
                'access_type_snapshot' => $plan->access_type,
            ]);
        } catch (QueryException $e) {
            // Error MySQL 1062 (Duplicate entry) pada generated column draft_key menandakan user masih punya DRAFT aktif untuk paket ini
            if (($e->errorInfo[1] ?? null) === 1062) {
                throw new ConflictHttpException('Anda sudah memiliki pengajuan grup DRAFT aktif untuk paket ini.');
            }
            throw $e;
        }
    }`,
                annotations: [
                  {
                    label: "if (!$plan->is_active || ... !== 'PUBLISHED')",
                    text: 'Mencegah peserta membuat grup untuk paket nonaktif atau produk yang masih DRAFT.',
                  },
                  {
                    label: 'catch (QueryException $e) -> errorInfo[1] === 1062',
                    text: 'Menangkap pelanggaran generated column draft_key di MySQL dan mengubahnya menjadi pesan ramah HTTP 409 Conflict.',
                  },
                ],
              },
              {
                id: 'd2-21-3',
                title: 'Aktivasi DRAFT → OPEN saat Peserta #1 Lunas',
                functionName: 'activateDraftToOpen()',
                overview:
                  'Mengubah grup DRAFT menjadi OPEN begitu peserta pertama membayar, mencatat opened_at UTC, dan menghitung expires_at dalam detik.',
                code: String.raw`    /**
     * Dipanggil saat order peserta #1 terverifikasi lunas (PAID).
     * Mengubah status DRAFT -> OPEN dan memulai hitung mundur expires_at.
     */
    public function activateDraftToOpen(Group $group): Group
    {
        if ($group->status !== GroupStatus::DRAFT) {
            return $group;
        }

        $now = now()->utc();
        // Memakai jam dari config (mode demo dalam pecahan jam / normal 72 jam) lalu mengonversi ke detik agar tidak terpotong
        $openHours = (float) (config('barengan.demo_mode')
            ? config('barengan.open_duration_hours', 0.05)
            : ($group->plan?->open_duration_hours ?? config('barengan.open_duration_hours', 72)));

        $group->update([
            'status' => GroupStatus::OPEN,
            'opened_at' => $now,
            'expires_at' => $now->copy()->addSeconds((int) round($openHours * 3600)),
        ]);

        return $group->refresh();
    }`,
                annotations: [
                  {
                    label: 'if ($group->status !== GroupStatus::DRAFT) return $group',
                    text: 'Guard idempoten: jika peserta ke-2 atau ke-3 lunas pada grup yang sudah OPEN, method ini aman dilewati.',
                  },
                  {
                    label: 'addSeconds((int) round($openHours * 3600))',
                    text: 'Menggunakan detik alih-alih addHours() agar angka pecahan Demo Mode (misal 0.05 jam = 3 menit) tidak terpotong menjadi 0 jam.',
                  },
                ],
              },
              {
                id: 'd2-21-4',
                title: 'Cek Kuota Penuh → WAITING_CREDENTIALS, Evaluasi CLOSING & Kode Grup',
                functionName: 'checkAndMarkFull(), evaluateClosingGroup() & generateGroupCode()',
                overview:
                  'Memindahkan grup penuh PAID ke WAITING_CREDENTIALS + SLA 48 jam, serta menggugurkan grup CLOSING menjadi EXPIRED jika bukti terakhir ditolak final.',
                code: String.raw`    /**
     * Mengecek apakah jumlah order PAID telah memenuhi kapasitas grup.
     * Jika penuh, memindahkan grup ke WAITING_CREDENTIALS dan memulai SLA 48 jam.
     */
    public function checkAndMarkFull(Group $group): Group
{
    // Hanya menghitung order yang benar-benar sudah PAID (bukan AWAITING_PAYMENT)
    $paidCount = $group->orders()
        ->where('status', OrderStatus::PAID)
        ->count();

    if ($paidCount >= $group->capacity_snapshot && in_array($group->status, [GroupStatus::OPEN, GroupStatus::CLOSING])) {
        $now = now()->utc();
        $slaHours = (float) config('barengan.credential_sla_hard_hours', 48);

        // Grup penuh langsung masuk fase tunggu penyediaan akun/invite admin (batas keras SLA 48 jam)
        $group->update([
            'status' => GroupStatus::WAITING_CREDENTIALS,
            'full_at' => $now,
            'credential_due_at' => $now->copy()->addSeconds((int) round($slaHours * 3600)),
        ]);
    }

    return $group->refresh();
}

    // Mengevaluasi grup masa tenggang CLOSING saat ada bukti yang ditolak final
    public function evaluateClosingGroup(Group $group): Group
    {
        $group->refresh();

        if ($group->status !== GroupStatus::CLOSING) {
            return $group;
        }

        // Jika (PAID + PENDING_VERIFICATION) sudah kurang dari kapasitas, grup CLOSING mustahil penuh -> langsung EXPIRED
        $validCount = $group->orders()
            ->whereIn('status', [OrderStatus::PAID, OrderStatus::PENDING_VERIFICATION])
            ->count();

        if ($validCount < $group->capacity_snapshot) {
            $group->update([
                'status' => GroupStatus::EXPIRED,
            ]);
        }

        return $group->refresh();
}

    private function generateGroupCode(Plan $plan): string
    {
        $prefix = strtoupper(Str::slug(Str::limit($plan->product->name ?? 'GRP', 3, ''), ''));
        $prefix = str_pad($prefix, 3, 'X');

        return sprintf('GRP-%s-%s', $prefix, strtoupper(Str::random(5)));
    }
}`,
                annotations: [
                  {
                    label: 'if ($paidCount >= $group->capacity_snapshot && in_array(...))',
                    text: 'Hanya memicu WAITING_CREDENTIALS jika semua kursi benar-benar sudah berstatus PAID, lalu menetapkan credential_due_at.',
                  },
                  {
                    label: 'if ($validCount < $group->capacity_snapshot) -> EXPIRED',
                    text: 'Pada masa tenggang CLOSING tidak ada pendaftaran baru yang masuk; begitu salah satu bukti tertunda ditolak permanen, grup mustahil penuh dan segera diakhiri menjadi EXPIRED untuk di-refund.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 2.2',
          stepTitle: 'Mengunci Kuota dengan SELECT ... FOR UPDATE (CheckoutService.php)',
          narrative:
            'Setelah aturan siklus grup siap, tantangan terbesarnya adalah saat dua pengguna menekan tombol gabung bersamaan untuk merebut 1 slot terakhir. Di sinilah CheckoutService.php membungkus transaksi dengan DB::transaction(), mengunci baris grup memakai lockForUpdate() (SELECT ... FOR UPDATE), memotong saldo dompet secara atomik dengan bccomp/bcsub, atau menahan slot selama 30 menit untuk transfer bank.',
          file: {
            id: 'd2-step-2-2-checkout-service',
            role: 'BE2',
            taskId: 'BE2-02',
            path: 'backend/app/Services/Order/CheckoutService.php',
            connectedWith:
              'SlotCounter, GroupLifecycleService, 5 Enum transaksi, Group/Order/Plan/User Models, CheckoutController, dan OrderController',
            summary:
              'Mesin checkout atomik anti-race-condition yang menangani requestGroupAndCheckout, checkout, processAtomicCheckout (FOR UPDATE + Dynamic Cap), cancelOrder, switchToWallet, dan debitWalletForOrder.',
            blocks: [
              {
                id: 'd2-22-1',
                title: 'Namespace, Enum, Model & Constructor',
                functionName: 'namespace App\\Services\\Order & __construct()',
                overview:
                  'Mengimpor kontrak SlotCounter, GroupLifecycleService, 5 Enum transaksi, Model, serta DB::transaction() dan exception HTTP.',
                code: String.raw`<?php
/*
 * Peran File : Engine transaksi checkout atomik (Request Grup, Gabung Grup, Batal Terbatas, & Ganti Metode Bayar).
 * Pemilik    : BE-2 (Task BE2-02).
 * Keterkaitan: Dipanggil oleh CheckoutController & OrderController; memakai GroupLifecycleService & SlotCounter.
 */

namespace App\Services\Order;

use App\Contracts\SlotCounter;
use App\Enums\AccessType;
use App\Enums\GroupStatus;
use App\Enums\InviteStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentMethod;
use App\Models\Group;
use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use App\Services\Group\GroupLifecycleService;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class CheckoutService
{
    public function __construct(
        protected GroupLifecycleService $groupLifecycleService,
        protected SlotCounter $slotCounter
    ) {}`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'SlotCounter, AccessType, GroupStatus, InviteStatus, OrderStatus, PaymentMethod, Group/Order/Plan/User, serta GroupLifecycleService.',
                  },
                  {
                    label: 'Framework Bawaan Laravel/Symfony',
                    text: 'DB (transaction & lockForUpdate), QueryException, Str, ConflictHttpException (409), dan HttpException.',
                  },
                ],
              },
              {
                id: 'd2-22-2',
                title: 'Entry Point: Request Grup Baru & Checkout Idempoten',
                functionName: 'requestGroupAndCheckout() & checkout()',
                overview:
                  'Menjalankan pembuatan grup DRAFT + order peserta #1 dalam satu transaksi atomik, serta menjaga idempotency_key saat gabung grup.',
                code: String.raw`    /**
     * Alur Request Grup Baru + Otomatis Checkout Peserta #1.
     */
    public function requestGroupAndCheckout(User $user, array $dto): Order
    {
        // Dibungkus DB::transaction agar jika checkout peserta #1 gagal, pembuatan grup DRAFT ikut di-rollback
        return DB::transaction(function () use ($user, $dto) {
            $plan = Plan::with('product')->findOrFail($dto['plan_id']);
            $group = $this->groupLifecycleService->requestNewGroup($user, $plan);

            $dto['group_id'] = $group->id;
            return $this->processAtomicCheckout($user, $dto);
        });
    }

    /**
     * Checkout atomik ke grup OPEN atau DRAFT milik creator.
     */
    public function checkout(User $user, array $dto): Order
    {
        // Cek idempotency_key terlebih dahulu agar klik ulang jaringan tidak membuat 2 order berbeda
        if (!empty($dto['idempotency_key'])) {
            $existing = Order::where('idempotency_key', $dto['idempotency_key'])->first();
            if ($existing) {
                return $existing;
            }
        }

        // Semua langkah penguncian slot dieksekusi dalam transaksi database atomik
        return DB::transaction(function () use ($user, $dto) {
            return $this->processAtomicCheckout($user, $dto);
        });
    }`,
                annotations: [
                  {
                    label: 'DB::transaction() pada requestGroupAndCheckout',
                    text: 'Jika proses checkout peserta #1 gagal (misalnya saldo kurang atau invite_email kosong), baris grup DRAFT otomatis di-rollback sehingga tidak meninggalkan grup yatim.',
                  },
                  {
                    label: "if (!empty($dto['idempotency_key']))",
                    text: 'Bila browser mengirim ulang request dengan UUID idempotency_key yang sama, sistem langsung mengembalikan order yang sudah terbentuk.',
                  },
                ],
              },
              {
                id: 'd2-22-3',
                title: 'Checkout Atomik: Lock Group FOR UPDATE, Validasi Status, Slot & Wallet',
                functionName: 'processAtomicCheckout()',
                overview:
                  'Inti penguncian kursi anti-race-condition dalam 7 langkah: kunci baris group, cek status DRAFT/OPEN, hitung slot, potong hold agar tidak melebihi batas grup (Dynamic Cap), debit saldo jika WALLET, dan simpan order.',
                code: String.raw`    // Langkah-langkah Checkout Atomik anti-race-condition (mencegah 2 user merebut 1 slot terakhir):
    protected function processAtomicCheckout(User $user, array $dto): Order
    {
        $now = now()->utc();

        // Langkah 1: Kunci baris Group di database memakai SELECT ... FOR UPDATE (Pessimistic Locking).
        // Request lain yang mencoba checkout di grup yang sama harus menunggu sampai transaksi ini selesai commit/rollback.
        $group = Group::where('id', $dto['group_id'])->lockForUpdate()->firstOrFail();

        // Langkah 2: Validasi status grup & kepemilikan DRAFT (grup DRAFT hanya boleh diakses creator-nya)
        if ($group->status === GroupStatus::DRAFT) {
            if ((int) $group->creator_user_id !== (int) $user->id) {
                throw new HttpException(403, 'Grup DRAFT hanya dapat diakses oleh pembuatnya.');
            }
        } elseif ($group->status === GroupStatus::OPEN) {
            if ($group->expires_at && $group->expires_at->lte($now)) {
                throw new HttpException(422, 'Batas waktu pengumpulan peserta grup ini telah berakhir.');
            }
        } else {
            throw new HttpException(422, 'Grup tidak sedang menerima pendaftaran peserta baru.');
        }

        // Langkah 3: Hitung ulang slot terpakai dari database setelah baris grup dikunci -> tolak 409 Conflict jika penuh
        $usedSlots = $this->slotCounter->countUsedSlots($group->id);

        if ($usedSlots >= $group->capacity_snapshot) {
            throw new ConflictHttpException('Maaf, kuota grup baru saja penuh.');
        }

        // Langkah 4: Validasi syarat ketentuan & email undangan (khusus akses INVITE)
        if (empty($dto['terms_accepted'])) {
            throw new HttpException(422, 'Anda wajib menyetujui syarat dan ketentuan layanan.');
        }

        if ($group->access_type_snapshot === AccessType::INVITE && empty($dto['invite_email'])) {
            throw new HttpException(422, 'Email tujuan undangan wajib diisi untuk produk INVITE.');
        }

        $paymentMethod = PaymentMethod::from($dto['payment_method']);
        $price = $group->price_snapshot;
        $holdMinutes = (float) config('barengan.hold_minutes', 30);

        // Gunakan addSeconds agar pecahan menit di Demo Mode tidak terpotong menjadi 0;
        // batas hold dipangkas agar tidak melewati expires_at grup (Dynamic Cap).
        $defaultHold = $now->copy()->addSeconds((int) round($holdMinutes * 60));
        $holdExpiresAt = $group->expires_at
            ? ($defaultHold->lt($group->expires_at) ? $defaultHold : $group->expires_at)
            : $defaultHold;

        $orderStatus = OrderStatus::AWAITING_PAYMENT;
        $paidAt = null;

        // Langkah 5: Jika bayar pakai WALLET -> kunci baris User (FOR UPDATE), pastikan saldo cukup, lalu tandai langsung PAID
        if ($paymentMethod === PaymentMethod::WALLET) {
            $lockedUser = User::where('id', $user->id)->lockForUpdate()->firstOrFail();

            if (bccomp((string) $lockedUser->balance, (string) $price, 2) < 0) {
                throw new HttpException(422, 'Saldo dompet tidak mencukupi untuk menyelesaikan pembayaran.');
            }

            $orderStatus = OrderStatus::PAID;
            $paidAt = $now;
            $holdExpiresAt = null;
        }

        // Langkah 6: Simpan Order; tangkap error 1062 dari generated column active_slot_key jika user memesan 2x di grup sama
        try {
            $order = Order::create([
                'order_code' => $this->generateOrderCode($now),
                'group_id' => $group->id,
                'user_id' => $user->id,
                'status' => $orderStatus,
                'payment_method' => $paymentMethod,
                'price_snapshot' => $price,
                'idempotency_key' => $dto['idempotency_key'] ?? (string) Str::uuid(),
                'hold_expires_at' => $holdExpiresAt,
                'invite_email' => $group->access_type_snapshot === AccessType::INVITE ? $dto['invite_email'] : null,
                'invite_status' => $group->access_type_snapshot === AccessType::INVITE ? InviteStatus::PENDING : null,
                'terms_accepted_at' => $now,
                'paid_at' => $paidAt,
            ]);
        } catch (QueryException $e) {
            if (($e->errorInfo[1] ?? null) === 1062) {
                throw new ConflictHttpException('Anda sudah memiliki pesanan aktif pada grup ini.');
            }
            throw $e;
        }

        // Langkah 7: Catat mutasi CHECKOUT_DEBIT dan evaluasi transisi grup (DRAFT->OPEN / penuh->WAITING_CREDENTIALS)
        if ($paymentMethod === PaymentMethod::WALLET) {
            $this->debitWalletForOrder($lockedUser, $order, $price);
            $this->handleOrderPaidTransitions($group);
        }

        return $order->fresh(['group']);
    }`,
                annotations: [
                  {
                    label: 'Group::where(...)->lockForUpdate()->firstOrFail()',
                    text: 'Pessimistic lock: ketika 2 pengguna mengklik Gabung Grup untuk 1 slot terakhir secara bersamaan, MySQL memaksa request kedua mengantre sampai request pertama commit, lalu request kedua melihat $usedSlots >= capacity dan melempar 409 Conflict.',
                  },
                  {
                    label: '$holdExpiresAt = Dynamic Cap terhadap $group->expires_at',
                    text: 'Jika grup OPEN tinggal 10 menit lagi berakhir, waktu hold transfer 30 menit otomatis dipangkas mengikuti sisa umur grup.',
                  },
                  {
                    label: 'bccomp((string) $lockedUser->balance, (string) $price, 2) < 0',
                    text: 'Membandingkan nominal desimal 2 digit dengan ekstensi BCMath setelah baris User ikut dikunci FOR UPDATE.',
                  },
                ],
              },
              {
                id: 'd2-22-4',
                title: 'Pembatalan Terbatas & Ganti Metode ke Saldo Dompet',
                functionName: 'cancelOrder() & switchToWallet()',
                overview:
                  'Mengizinkan pembatalan mandiri hanya saat AWAITING_PAYMENT/REVISION_REQUIRED, serta memindahkan tagihan bank ke WALLET tanpa memperpanjang batas waktu.',
                code: String.raw`    /**
     * Pembatalan mandiri terbatas: HANYA untuk AWAITING_PAYMENT & REVISION_REQUIRED.
     */
    public function cancelOrder(Order $order, User $user, ?string $reason = null): Order
    {
        if ((int) $order->user_id !== (int) $user->id) {
            throw new HttpException(403, 'Anda tidak memiliki akses ke pesanan ini.');
        }

        return DB::transaction(function () use ($order, $reason) {
            $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->firstOrFail();

            // Order PAID atau PENDING_VERIFICATION dilarang batal mandiri demi menjaga progres grup
            if (!in_array($lockedOrder->status, [OrderStatus::AWAITING_PAYMENT, OrderStatus::REVISION_REQUIRED])) {
                throw new HttpException(422, 'Order yang sudah dibayar atau sedang diverifikasi tidak dapat dibatalkan mandiri.');
            }

            $lockedOrder->update([
                'status' => OrderStatus::CANCELLED,
                'hold_expires_at' => null,
                'revision_expires_at' => null,
                'cancel_reason' => $reason ?? 'Dibatalkan secara mandiri oleh pelanggan.',
            ]);

            // Jika grup masih DRAFT (peserta #1 batal sebelum lunas), grup ikut dibatalkan agar draft_key terlepas
            $group = Group::where('id', $lockedOrder->group_id)->lockForUpdate()->firstOrFail();
            if ($group->status === GroupStatus::DRAFT) {
                $group->update([
                    'status' => GroupStatus::CANCELLED,
                    'cancel_reason' => 'Peserta pertama membatalkan pesanan grup DRAFT.',
                ]);
            }

            return $lockedOrder->fresh(['group']);
        });
    }

    /**
     * Ganti metode bayar dari BANK_TRANSFER ke WALLET tanpa memperpanjang timer.
     */
    public function switchToWallet(Order $order, User $user): Order
    {
        if ((int) $order->user_id !== (int) $user->id) {
            throw new HttpException(403, 'Anda tidak memiliki akses ke pesanan ini.');
        }

        return DB::transaction(function () use ($order, $user) {
            $now = now()->utc();
            $group = Group::where('id', $order->group_id)->lockForUpdate()->firstOrFail();
            $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->firstOrFail();

            if (!in_array($lockedOrder->status, [OrderStatus::AWAITING_PAYMENT, OrderStatus::REVISION_REQUIRED])) {
                throw new HttpException(422, 'Metode pembayaran hanya dapat diubah saat menunggu pembayaran atau revisi.');
            }

            // Pastikan batas waktu hold atau revisi belum kedaluwarsa saat berganti metode bayar
            if ($lockedOrder->status === OrderStatus::AWAITING_PAYMENT && $lockedOrder->hold_expires_at?->lte($now)) {
                throw new HttpException(422, 'Batas waktu pembayaran pesanan telah habis.');
            }
            if ($lockedOrder->status === OrderStatus::REVISION_REQUIRED && $lockedOrder->revision_expires_at?->lte($now)) {
                throw new HttpException(422, 'Batas waktu revisi pembayaran telah habis.');
            }

            $lockedUser = User::where('id', $user->id)->lockForUpdate()->firstOrFail();
            $price = $lockedOrder->price_snapshot;

            if (bccomp((string) $lockedUser->balance, (string) $price, 2) < 0) {
                throw new HttpException(422, 'Saldo dompet tidak mencukupi.');
            }

            $lockedOrder->update([
                'payment_method' => PaymentMethod::WALLET,
                'status' => OrderStatus::PAID,
                'paid_at' => $now,
                'hold_expires_at' => null,
                'revision_expires_at' => null,
            ]);

            $this->debitWalletForOrder($lockedUser, $lockedOrder, $price);
            $this->handleOrderPaidTransitions($group);

            return $lockedOrder->fresh(['group']);
        });
    }`,
                annotations: [
                  {
                    label: 'cancelOrder() ikut membatalkan grup DRAFT',
                    text: 'Melepas generated column draft_key dan active_slot_key secara bersih jika pemrakarsa batal membayar.',
                  },
                  {
                    label: 'switchToWallet() cek hold_expires_at & revision_expires_at',
                    text: 'Jika waktu hold 30 menit sudah habis tetapi Cron belum sempat menyapu, pergantian ke saldo tetap ditolak.',
                  },
                ],
              },
              {
                id: 'd2-22-5',
                title: 'Transisi Status Grup Lunas & Pemotongan Saldo (debitWalletForOrder)',
                functionName: 'handleOrderPaidTransitions(), debitWalletForOrder() & generateOrderCode()',
                overview:
                  'Mengubah grup DRAFT jadi OPEN atau mengecek apakah grup penuh PAID, lalu memotong saldo user dengan bcsub dan mencatat ledger debit idempoten.',
                code: String.raw`    protected function handleOrderPaidTransitions(Group $group): void
    {
        if ($group->status === GroupStatus::DRAFT) {
            $group = $this->groupLifecycleService->activateDraftToOpen($group);
        }

        $this->groupLifecycleService->checkAndMarkFull($group);
    }

    protected function debitWalletForOrder(User $lockedUser, Order $order, string $amount): void
    {
        // Mengurangi saldo memakai bcsub agar presisi 2 desimal tetap akurat
        $newBalance = bcsub((string) $lockedUser->balance, $amount, 2);
        $lockedUser->update(['balance' => $newBalance]);

        DB::table('wallet_transactions')->insert([
            'user_id' => $lockedUser->id,
            'order_id' => $order->id,
            'type' => 'CHECKOUT_DEBIT',
            'direction' => 'DEBIT',
            'status' => 'POSTED',
            'amount' => $amount,
            'balance_after' => $newBalance,
            'idempotency_key' => "debit:order:{$order->id}",
            'note' => "Pembayaran order {$order->order_code}",
            'created_at' => now()->utc(),
            'updated_at' => now()->utc(),
        ]);
    }

    private function generateOrderCode(\Carbon\CarbonInterface $now): string
    {
        return sprintf('ORD-%s-%s', $now->format('Ymd'), strtoupper(Str::random(5)));
    }
}`,
                annotations: [
                  {
                    label: 'bcsub(...) & idempotency_key: "debit:order:{$order->id}"',
                    text: 'Menjaga saldo user tetap presisi hingga sen desimal dan menjamin 1 order hanya bisa mendebit saldo maksimal 1 kali.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 2.3',
          stepTitle: 'Upload Bukti Privat (SHA-256) & Verifikasi Anti Self-Approve (VerificationService.php)',
          narrative:
            'Untuk peserta yang memilih transfer bank, bukti struk disimpan ke disk private (bukan public agar tidak bisa diakses lewat URL biasa), dihitung sidik jari hash SHA-256-nya untuk mendeteksi gambar duplikat tanpa memblokir unggahan, dan diverifikasi admin dengan aturan keras: admin dilarang menyetujui atau menolak pesanannya sendiri (HTTP 403 + Audit Log), plus dukungan overpayment & underpayment.',
          file: {
            id: 'd2-step-2-3-verification-service',
            role: 'BE2',
            taskId: 'BE2-03',
            path: 'backend/app/Services/Order/VerificationService.php',
            connectedWith:
              'WalletService, GroupLifecycleService, AuditLogger, PaymentProof/Order/Group/User Models, PaymentProofController, dan VerificationController',
            summary:
              'Layanan upload bukti transfer privat (SHA-256) dan pemrosesan Approve/Reject order oleh admin dengan pemblokiran self-approve (403), kredit selisih ke saldo, serta batas revisi 3x.',
            blocks: [
              {
                id: 'd2-23-1',
                title: 'Namespace, Dependensi & Constructor',
                functionName: 'namespace App\\Services\\Order & __construct()',
                overview:
                  'Mengimpor AuditLogger, WalletService, GroupLifecycleService, Enum, Model, dan BusinessException.',
                code: String.raw`<?php
/*
 * Peran File : Mengelola upload bukti bayar privat (SHA-256), pemblokiran self-approve 403, dan alur Approve/Reject order.
 * Pemilik    : BE-2 (Task BE2-03).
 * Keterkaitan: Memanggil WalletService (kredit overpayment/underpayment), GroupLifecycleService, dan AuditLogger.
 */

namespace App\Services\Order;

use App\Contracts\AuditLogger;
use App\Enums\GroupStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentProofStatus;
use App\Enums\WalletTransactionType;
use App\Exceptions\BusinessException;
use App\Models\Group;
use App\Models\Order;
use App\Models\PaymentProof;
use App\Models\User;
use App\Services\Group\GroupLifecycleService;
use App\Services\Wallet\WalletService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class VerificationService
{
    public function __construct(
        protected WalletService $walletService,
        protected GroupLifecycleService $groupLifecycleService,
        protected AuditLogger $auditLogger
    ) {}`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'AuditLogger, GroupStatus, OrderStatus, PaymentProofStatus, WalletTransactionType, BusinessException, Models, GroupLifecycleService, dan WalletService.',
                  },
                  {
                    label: 'Framework Bawaan Laravel',
                    text: 'UploadedFile, DB (transaction & lockForUpdate), dan Storage (disk private).',
                  },
                ],
              },
              {
                id: 'd2-23-2',
                title: 'Upload Bukti ke Disk Private & Hitung Hash SHA-256',
                functionName: 'uploadOrderProof()',
                overview:
                  'Mengunci baris order, mengecek kepemilikan & batas waktu hold/revisi, menyimpan file ke storage/app/private, menghitung SHA-256, dan menandai is_duplicate_hash jika pernah dipakai.',
                code: String.raw`    /**
     * Unggah bukti transfer order ke disk 'private' & hitung hash SHA-256.
     */
    public function uploadOrderProof(Order $order, User $user, UploadedFile $file, float $amountDeclared): PaymentProof
    {
        return DB::transaction(function () use ($order, $user, $file, $amountDeclared) {
            // Kunci baris order terlebih dahulu untuk mencegah bentrok status upload ganda
            /** @var Order $lockedOrder */
            $lockedOrder = Order::with('group')->where('id', $order->id)->lockForUpdate()->firstOrFail();

            if ($lockedOrder->user_id !== $user->id) {
                throw new BusinessException('Anda tidak berhak mengunggah bukti untuk pesanan ini.', 403);
            }

            if (!in_array($lockedOrder->status, [OrderStatus::AWAITING_PAYMENT, OrderStatus::REVISION_REQUIRED], true)) {
                throw new BusinessException('Status pesanan tidak valid untuk mengunggah bukti pembayaran.', 422);
            }

            // Lazy deadline evaluation: tolak jika hold 30m atau batas revisi 2j sudah lewat
            $now = now('UTC');
            if ($lockedOrder->status === OrderStatus::AWAITING_PAYMENT && $lockedOrder->hold_expires_at && $now->greaterThan($lockedOrder->hold_expires_at)) {
                throw new BusinessException('Batas waktu pembayaran telah habis.', 422);
            }
            if ($lockedOrder->status === OrderStatus::REVISION_REQUIRED && $lockedOrder->revision_expires_at && $now->greaterThan($lockedOrder->revision_expires_at)) {
                throw new BusinessException('Batas waktu revisi pembayaran (2 jam) telah habis.', 422);
            }

            // Simpan file ke disk 'private' (storage/app/private/payment-proofs) agar tidak bisa diakses publik via URL
            $path = $file->store('payment-proofs', 'private');
            // Hitung sidik jari SHA-256 berkas; jika pernah ada, set is_duplicate_hash = true tanpa menolak upload
            $hash = hash_file('sha256', Storage::disk('private')->path($path));
            $isDuplicate = PaymentProof::where('file_hash', $hash)->exists();

            // Jangan tolak jika hash duplikat; tandai agar admin waspada
            $proof = PaymentProof::create([
                'order_id' => $lockedOrder->id,
                'wallet_transaction_id' => null,
                'user_id' => $user->id,
                'file_path' => $path,
                'file_hash' => $hash,
                'is_duplicate_hash' => $isDuplicate,
                'amount_declared' => $amountDeclared,
                'status' => PaymentProofStatus::PENDING,
            ]);

            $lockedOrder->update([
                'status' => OrderStatus::PENDING_VERIFICATION,
            ]);

            return $proof;
        });
    }`,
                annotations: [
                  {
                    label: "$file->store('payment-proofs', 'private') + hash_file('sha256', ...)",
                    text: 'Berkas bukti aman dari akses publik tanpa login, sementara hash SHA-256 menandai struk kembar (is_duplicate_hash) sebagai sinyal peringatan untuk admin di AdminVerificationPage.',
                  },
                  {
                    label: 'Lazy deadline check',
                    text: 'Menolak upload jika hold_expires_at atau revision_expires_at sudah terlewat meski Cron belum berjalan.',
                  },
                ],
              },
              {
                id: 'd2-23-3',
                title: 'Gerbang Verifikasi Admin & Blokir Self-Approve (403 + Audit Log)',
                functionName: 'verifyOrderProof()',
                overview:
                  'Mengunci proof, order, dan group berurutan, lalu menolak keras (HTTP 403 SELF_APPROVE_FORBIDDEN + AuditLog) bila admin mencoba memverifikasi order miliknya sendiri.',
                code: String.raw`    /**
     * Verifikasi bukti pembayaran order oleh Admin (Approve / Reject).
     */
    public function verifyOrderProof(PaymentProof $proof, User $admin, array $payload): array
    {
        return DB::transaction(function () use ($proof, $admin, $payload) {
            // Kunci proof, order, dan group berurutan agar 2 admin tidak memproses bukti yang sama bersamaan
            /** @var PaymentProof $lockedProof */
            $lockedProof = PaymentProof::where('id', $proof->id)->lockForUpdate()->firstOrFail();

            if ($lockedProof->status !== PaymentProofStatus::PENDING) {
                throw new BusinessException('Bukti pembayaran ini sudah diverifikasi sebelumnya.', 422);
            }

            /** @var Order $lockedOrder */
            $lockedOrder = Order::where('id', $lockedProof->order_id)->lockForUpdate()->firstOrFail();

            /** @var Group $lockedGroup */
            $lockedGroup = Group::where('id', $lockedOrder->group_id)->lockForUpdate()->firstOrFail();

            // Aturan konflik kepentingan: wajib blokir admin yang menyetujui/menolak pesanannya sendiri (HTTP 403 + AuditLog)
            if ($lockedOrder->user_id === $admin->id) {
                $this->auditLogger->log(
                    $admin->id,
                    'SELF_APPROVE_BLOCKED',
                    'order',
                    (string) $lockedOrder->id,
                    null,
                    null,
                    'Admin dilarang memverifikasi order miliknya sendiri.'
                );
                throw new BusinessException(
                    'Admin dilarang memverifikasi order miliknya sendiri.',
                    403,
                    'SELF_APPROVE_FORBIDDEN'
                );
            }

            $action = strtolower($payload['action']); // 'approve' atau 'reject'
            $amountReceived = isset($payload['amount_received']) ? (float) $payload['amount_received'] : 0.0;
            $oldOrderState = $lockedOrder->toArray();

            if ($action === 'approve') {
                return $this->handleApprove($lockedProof, $lockedOrder, $lockedGroup, $admin, $amountReceived, $oldOrderState);
            }

            return $this->handleReject($lockedProof, $lockedOrder, $lockedGroup, $admin, $payload, $amountReceived, $oldOrderState);
        });
    }`,
                annotations: [
                  {
                    label: 'if ($lockedOrder->user_id === $admin->id)',
                    text: 'Karena Barengan.id tidak memakai Superadmin (Tambalan #5), aturan ini memastikan admin tidak bisa meloloskan pesanannya sendiri dan langsung mencatat event SELF_APPROVE_BLOCKED.',
                  },
                ],
              },
              {
                id: 'd2-23-4',
                title: 'Alur Approve: Grup Kedaluwarsa vs Order Lunas + Overpayment',
                functionName: 'handleApprove()',
                overview:
                  'Menolak approve jika uang kurang dari tagihan, mengkreditkan 100% ke saldo jika grup telanjur berakhir, atau menandai PAID + mengkreditkan kelebihan transfer (overpayment) ke saldo.',
                code: String.raw`    protected function handleApprove(
        PaymentProof $proof,
        Order $order,
        Group $group,
        User $admin,
        float $amountReceived,
        array $oldOrderState
    ): array {
        $price = (float) $order->price_snapshot;
        // Jika uang masuk kurang dari tagihan, wajib lewat alur Reject (agar order tetap revisi/batal)
        if ($amountReceived < $price) {
            throw new BusinessException('Nominal diterima kurang dari harga tagihan. Gunakan opsi Reject untuk kurang bayar.', 422);
        }

        $proof->update([
            'status' => PaymentProofStatus::APPROVED,
            'amount_received' => $amountReceived,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now('UTC'),
        ]);

        // Kasus A: Grup sudah terlanjur EXPIRED / CANCELLED / final saat bukti di-approve
        // Uang masuk tidak hilang: dikreditkan 100% ke saldo via PAYMENT_CREDIT (idempoten) & order jadi REFUNDED
        if (in_array($group->status, [GroupStatus::EXPIRED, GroupStatus::CANCELLED, GroupStatus::COMPLETED], true)) {
            $order->update([
                'status' => OrderStatus::REFUNDED,
                'paid_at' => now('UTC'),
            ]);

            $this->walletService->postLedgerCredit(
                $order->user,
                $amountReceived,
                WalletTransactionType::PAYMENT_CREDIT,
                "payment_credit:proof:{$proof->id}",
                $order->id,
                "Kredit dana transfer untuk order #{$order->order_code} karena grup sudah berakhir."
            );

            $this->auditLogger->log(
                $admin->id,
                'APPROVE_PROOF_EXPIRED_GROUP',
                'order',
                (string) $order->id,
                $oldOrderState,
                $order->fresh()->toArray(),
                'Bukti disetujui pada grup kedaluwarsa, dana dikreditkan ke saldo.'
            );

            return [
                'message' => 'Grup sudah berakhir. Dana transfer telah dikreditkan 100% ke saldo customer.',
                'order' => $order->fresh(),
                'group' => $group->fresh(),
                'overpayment_credited' => number_format($amountReceived, 2, '.', ''),
            ];
        }

        // Kasus B: Grup masih DRAFT / OPEN / CLOSING -> order lunas (PAID)
        $order->update([
            'status' => OrderStatus::PAID,
            'paid_at' => now('UTC'),
        ]);

        // Cek kelebihan bayar (Overpayment): selisihnya otomatis dikreditkan ke saldo dompet customer
        $overpayment = round($amountReceived - $price, 2);
        if ($overpayment > 0) {
            $this->walletService->postLedgerCredit(
                $order->user,
                $overpayment,
                WalletTransactionType::PAYMENT_CREDIT,
                "payment_credit:proof:{$proof->id}",
                $order->id,
                "Kelebihan pembayaran transfer untuk order #{$order->order_code}"
            );
        }

        // Evaluasi siklus hidup grup (DRAFT -> OPEN jika peserta #1, atau OPEN/CLOSING -> WAITING_CREDENTIALS jika penuh)
        $group = $this->groupLifecycleService->activateDraftToOpen($group);
        $this->groupLifecycleService->checkAndMarkFull($group);

        $this->auditLogger->log(
            $admin->id,
            'APPROVE_PROOF',
            'order',
            (string) $order->id,
            $oldOrderState,
            $order->fresh()->toArray(),
            $overpayment > 0 ? "Disetujui dengan kelebihan bayar Rp {$overpayment}" : 'Pembayaran disetujui.'
        );

        $msg = $overpayment > 0
            ? 'Pembayaran disetujui. Kelebihan Rp ' . number_format($overpayment, 0, ',', '.') . ' dikreditkan ke saldo customer.'
            : 'Pembayaran disetujui.';

        return [
            'message' => $msg,
            'order' => $order->fresh(),
            'group' => $group->fresh(),
            'overpayment_credited' => number_format($overpayment, 2, '.', ''),
        ];
    }`,
                annotations: [
                  {
                    label: 'Kasus A (Grup terlanjur berakhir) & Kasus B (Overpayment > 0)',
                    text: 'Menjamin uang transfer yang sudah masuk rekening tidak pernah hilang: kelebihan bayar atau dana grup kedaluwarsa otomatis masuk Wallet via PAYMENT_CREDIT dengan key "payment_credit:proof:{id}".',
                  },
                ],
              },
              {
                id: 'd2-23-5',
                title: 'Alur Reject: Kurang Bayar, Penolakan Final 3x / CLOSING vs Revisi 2 Jam',
                functionName: 'handleReject()',
                overview:
                  'Mencatat kredit bila ada uang kurang yang telanjur masuk, membatalkan permanen jika grup CLOSING atau sudah 3x ditolak, atau memberi waktu revisi 2 jam.',
                code: String.raw`    protected function handleReject(
        PaymentProof $proof,
        Order $order,
        Group $group,
        User $admin,
        array $payload,
        float $amountReceived,
        array $oldOrderState
    ): array {
        $reason = $payload['rejection_reason'] ?? 'Bukti pembayaran ditolak.';
        $note = $payload['note'] ?? $reason;

        $proof->update([
            'status' => PaymentProofStatus::REJECTED,
            'amount_received' => $amountReceived > 0 ? $amountReceived : null,
            'rejection_reason' => $reason,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now('UTC'),
        ]);

        // Jika ada uang kurang yang telanjur masuk ke mutasi rekening bank, simpan sebagai PAYMENT_CREDIT
        if ($amountReceived > 0) {
            $this->walletService->postLedgerCredit(
                $order->user,
                $amountReceived,
                WalletTransactionType::PAYMENT_CREDIT,
                "payment_credit:proof:{$proof->id}",
                $order->id,
                "Kredit nominal transfer masuk (kurang bayar) pada order #{$order->order_code}"
            );
        }

        $newRejectionCount = $order->rejection_count + 1;

        // Penolakan final jika grup sudah CLOSING atau sudah 3x ditolak (rejection_count sebelumnya >= 2)
        if ($group->status === GroupStatus::CLOSING || $order->rejection_count >= 2) {
            $order->update([
                'status' => OrderStatus::CANCELLED,
                'rejection_count' => $newRejectionCount,
                'cancel_reason' => "Ditolak final: {$note}",
            ]);

            if ($group->status === GroupStatus::DRAFT) {
                $group->update([
                    'status' => GroupStatus::CANCELLED,
                    'cancel_reason' => 'Pembayaran peserta pertama ditolak final.',
                ]);
            } elseif ($group->status === GroupStatus::CLOSING) {
                // Evaluasi apakah grup CLOSING menjadi mustahil penuh -> EXPIRED
                $this->groupLifecycleService->evaluateClosingGroup($group);
            }

            $this->auditLogger->log(
                $admin->id,
                'REJECT_PROOF_FINAL',
                'order',
                (string) $order->id,
                $oldOrderState,
                $order->fresh()->toArray(),
                $note
            );

            return [
                'message' => 'Bukti ditolak permanen dan slot dilepas.' . ($amountReceived > 0 ? ' Dana masuk dikreditkan ke saldo.' : ''),
                'order' => $order->fresh(),
                'group' => $group->fresh(),
                'payment_credit_posted' => number_format($amountReceived, 2, '.', ''),
            ];
        }

        // Masih OPEN atau DRAFT & penolakan ke-1 atau ke-2 -> Beri waktu revisi 2 jam
        $revisionMinutes = (int) config('barengan.revision_minutes', 120);
        $revisionExpiresAt = now('UTC')->addMinutes($revisionMinutes);

        $order->update([
            'status' => OrderStatus::REVISION_REQUIRED,
            'rejection_count' => $newRejectionCount,
            'revision_expires_at' => $revisionExpiresAt,
        ]);

        $this->auditLogger->log(
            $admin->id,
            'REJECT_PROOF_REVISION',
            'order',
            (string) $order->id,
            $oldOrderState,
            $order->fresh()->toArray(),
            $note
        );

        $msg = $amountReceived > 0
            ? 'Bukti ditolak. Nominal masuk Rp ' . number_format($amountReceived, 0, ',', '.') . ' dikreditkan sebagai saldo PAYMENT_CREDIT.'
            : 'Bukti ditolak. Pelanggan diberikan waktu 2 jam untuk mengunggah bukti revisi.';

        return [
            'message' => $msg,
            'order' => $order->fresh(),
            'group' => $group->fresh(),
            'payment_credit_posted' => number_format($amountReceived, 2, '.', ''),
        ];
    }
}`,
                annotations: [
                  {
                    label: 'if ($group->status === GroupStatus::CLOSING || $order->rejection_count >= 2)',
                    text: 'Saat grup CLOSING tidak ada lagi jendela revisi; dan batas toleransi maksimal penolakan adalah 3 kali (rejection_count 0, 1, lalu ke-2 menjadi final).',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 2.4',
          stepTitle: 'Buku Besar Saldo Dompet Immutable (WalletService.php)',
          narrative:
            'Baik pembayaran via saldo, kelebihan transfer yang masuk menjadi PAYMENT_CREDIT, maupun Top-Up saldo semuanya bermuara pada WalletService. Setiap penambahan atau pengurangan saldo dikunci dengan lockForUpdate() pada baris User dan wajib memakai idempotency_key unik agar satu transaksi tidak pernah menambah saldo dua kali.',
          file: {
            id: 'd2-step-2-4-wallet-service',
            role: 'BE2',
            taskId: 'BE2-03',
            path: 'backend/app/Services/Wallet/WalletService.php',
            connectedWith:
              'AuditLogger, Wallet/PaymentProof Enums, PaymentProof/User/WalletTransaction Models, WalletController, VerificationService, dan VerificationController',
            summary:
              'Service buku besar dompet immutable yang mengelola pengajuan top-up (dual-FK PaymentProof), kredit saldo idempoten, debit saldo anti-minus, serta verifikasi top-up anti self-approve.',
            blocks: [
              {
                id: 'd2-24-1',
                title: 'Namespace, Import & Constructor',
                functionName: 'namespace App\\Services\\Wallet & __construct()',
                overview:
                  'Mengimpor AuditLogger, 4 Enum mutasi & bukti, BusinessException, Model, serta Storage/DB.',
                code: String.raw`<?php
/*
 * Peran File : Mengelola buku besar saldo dompet immutable (Top-Up, Debit Checkout, Kredit Idempoten, & Verifikasi Top-Up).
 * Pemilik    : BE-2 (Task BE2-03).
 * Keterkaitan: Dipanggil oleh WalletController, VerificationController, dan VerificationService; mencatat AuditLogger.
 */

namespace App\Services\Wallet;

use App\Contracts\AuditLogger;
use App\Enums\PaymentProofStatus;
use App\Enums\WalletDirection;
use App\Enums\WalletTransactionStatus;
use App\Enums\WalletTransactionType;
use App\Exceptions\BusinessException;
use App\Models\PaymentProof;
use App\Models\User;
use App\Models\WalletTransaction;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class WalletService
{
    public function __construct(
        protected AuditLogger $auditLogger
    ) {}`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: 'AuditLogger, PaymentProofStatus, WalletDirection, WalletTransactionStatus, WalletTransactionType, BusinessException, PaymentProof, User, dan WalletTransaction.',
                  },
                ],
              },
              {
                id: 'd2-24-2',
                title: 'Pengajuan Top-Up Saldo + Dual-FK PaymentProof Privat',
                functionName: 'requestTopup()',
                overview:
                  'Menyimpan bukti transfer top-up ke disk private + SHA-256, membuat WalletTransaction PENDING (saldo belum bertambah), dan menautkan PaymentProof lewat wallet_transaction_id (Tambalan #3).',
                code: String.raw`    /**
     * Ajukan top-up saldo dompet + simpan bukti transfer privat (SHA-256).
     */
    public function requestTopup(User $user, float $amount, UploadedFile $file): array
    {
        return DB::transaction(function () use ($user, $amount, $file) {
            // Simpan bukti top-up ke disk 'private' dan hitung SHA-256 untuk deteksi duplikat
            $path = $file->store('payment-proofs', 'private');
            $hash = hash_file('sha256', Storage::disk('private')->path($path));
            $isDuplicate = PaymentProof::where('file_hash', $hash)->exists();

            // Buat baris ledger TOPUP berstatus PENDING (saldo user belum bertambah sampai admin approve)
            $walletTx = WalletTransaction::create([
                'user_id' => $user->id,
                'order_id' => null,
                'type' => WalletTransactionType::TOPUP,
                'direction' => WalletDirection::CREDIT,
                'status' => WalletTransactionStatus::PENDING,
                'amount' => $amount,
                'balance_after' => 0.00,
                'idempotency_key' => 'topup:tx:' . Str::uuid(),
                'note' => 'Pengajuan top-up saldo via transfer bank',
            ]);

            // Buat PaymentProof dengan Dual-FK: order_id = null, wallet_transaction_id terisi
            $proof = PaymentProof::create([
                'order_id' => null,
                'wallet_transaction_id' => $walletTx->id,
                'user_id' => $user->id,
                'file_path' => $path,
                'file_hash' => $hash,
                'is_duplicate_hash' => $isDuplicate,
                'amount_declared' => $amount,
                'status' => PaymentProofStatus::PENDING,
            ]);

            return [
                'wallet_transaction' => $walletTx,
                'payment_proof' => $proof,
            ];
        });
    }`,
                annotations: [
                  {
                    label: 'Dual-FK: order_id = null, wallet_transaction_id = $walletTx->id',
                    text: 'Implementasi Tambalan #3: satu tabel payment_proofs melayani bukti order maupun bukti top-up secara bersih.',
                  },
                ],
              },
              {
                id: 'd2-24-3',
                title: 'Kredit & Debit Saldo Atomik + Penjagaan Idempotency Key',
                functionName: 'postLedgerCredit() & debitForCheckout()',
                overview:
                  'Memeriksa idempotency_key sebelum mengunci baris User FOR UPDATE sehingga panggilan berulang tidak pernah menggandakan mutasi saldo.',
                code: String.raw`    /**
     * Kredit saldo atomik dan idempoten (REFUND, PAYMENT_CREDIT, ADJUSTMENT).
     */
    public function postLedgerCredit(
        User $user,
        float $amount,
        WalletTransactionType $type,
        string $idempotencyKey,
        ?int $orderId,
        string $note
    ): WalletTransaction {
        return DB::transaction(function () use ($user, $amount, $type, $idempotencyKey, $orderId, $note) {
            // Cek idempotency_key terlebih dahulu: jika kunci sudah ada (misal cron jalan 2x), kembalikan transaksi lama tanpa menambah saldo lagi
            $existing = WalletTransaction::where('idempotency_key', $idempotencyKey)->first();
            if ($existing) {
                return $existing;
            }

            // Kunci baris user (SELECT ... FOR UPDATE) sebelum menambah saldo agar mutasi paralel tidak saling menimpa
            /** @var User $lockedUser */
            $lockedUser = User::where('id', $user->id)->lockForUpdate()->firstOrFail();

            $newBalance = round((float) $lockedUser->balance + $amount, 2);
            $lockedUser->balance = $newBalance;
            $lockedUser->save();

            // Simpan mutasi langsung berstatus POSTED (final & immutable)
            return WalletTransaction::create([
                'user_id' => $lockedUser->id,
                'order_id' => $orderId,
                'type' => $type,
                'direction' => WalletDirection::CREDIT,
                'status' => WalletTransactionStatus::POSTED,
                'amount' => $amount,
                'balance_after' => $newBalance,
                'idempotency_key' => $idempotencyKey,
                'note' => $note,
            ]);
        });
    }

    /**
     * Debit saldo untuk pembayaran checkout/order secara atomik.
     */
    public function debitForCheckout(User $user, float $amount, int $orderId): WalletTransaction
    {
        return DB::transaction(function () use ($user, $amount, $orderId) {
            $idempotencyKey = "debit:order:{$orderId}";

            // Cegah debit ganda untuk order yang sama
            $existing = WalletTransaction::where('idempotency_key', $idempotencyKey)->first();
            if ($existing) {
                return $existing;
            }

            // Kunci baris user FOR UPDATE lalu pastikan saldo >= amount (saldo dilarang minus)
            /** @var User $lockedUser */
            $lockedUser = User::where('id', $user->id)->lockForUpdate()->firstOrFail();

            if ((float) $lockedUser->balance < $amount) {
                throw new BusinessException('Saldo dompet tidak mencukupi untuk menyelesaikan pesanan.', 422, 'INSUFFICIENT_BALANCE');
            }

            $newBalance = round((float) $lockedUser->balance - $amount, 2);
            $lockedUser->balance = $newBalance;
            $lockedUser->save();

            return WalletTransaction::create([
                'user_id' => $lockedUser->id,
                'order_id' => $orderId,
                'type' => WalletTransactionType::CHECKOUT_DEBIT,
                'direction' => WalletDirection::DEBIT,
                'status' => WalletTransactionStatus::POSTED,
                'amount' => $amount,
                'balance_after' => $newBalance,
                'idempotency_key' => $idempotencyKey,
                'note' => "Pembayaran order #{$orderId} menggunakan saldo dompet",
            ]);
        });
    }`,
                annotations: [
                  {
                    label: "if ($existing) return $existing",
                    text: 'Kunci idempotency_key menjamin proses refund Cron atau kredit overpayment tidak akan pernah dieksekusi 2 kali.',
                  },
                  {
                    label: 'if ((float) $lockedUser->balance < $amount)',
                    text: 'Mencegah saldo user pernah bernilai negatif saat terjadi request debit bersamaan.',
                  },
                ],
              },
              {
                id: 'd2-24-4',
                title: 'Verifikasi Top-Up Admin: Anti Self-Approve & Immutability Ledger',
                functionName: 'verifyTopup()',
                overview:
                  'Memblokir admin yang mencoba approve top-up sendiri (403), menolak mutasi bila status sudah bukan PENDING (immutable), dan memperbarui saldo + bukti + AuditLog.',
                code: String.raw`    /**
     * Verifikasi pengajuan top-up (Hanya berlaku jika status masih PENDING).
     */
    public function verifyTopup(
        WalletTransaction $tx,
        User $admin,
        bool $approve,
        ?string $reason = null,
        ?float $amountReceived = null
    ): WalletTransaction {
        return DB::transaction(function () use ($tx, $admin, $approve, $reason, $amountReceived) {
            /** @var WalletTransaction $lockedTx */
            $lockedTx = WalletTransaction::where('id', $tx->id)->lockForUpdate()->firstOrFail();

            // Blokir admin yang memverifikasi top-up miliknya sendiri (HTTP 403 + AuditLog)
            if ($lockedTx->user_id === $admin->id) {
                $this->auditLogger->log(
                    $admin->id,
                    'SELF_APPROVE_BLOCKED',
                    'wallet',
                    (string) $lockedTx->id,
                    null,
                    null,
                    'Admin mencoba memverifikasi top-up miliknya sendiri.'
                );
                throw new BusinessException('Admin dilarang memverifikasi top-up miliknya sendiri.', 403, 'SELF_APPROVE_FORBIDDEN');
            }

            // Aturan Immutability Ledger: baris yang sudah POSTED atau REJECTED tidak boleh diubah lagi
            if ($lockedTx->status !== WalletTransactionStatus::PENDING) {
                throw new BusinessException('Mutasi dompet sudah diproses (final) dan tidak dapat diubah lagi.', 422);
            }

            $proof = PaymentProof::where('wallet_transaction_id', $lockedTx->id)->lockForUpdate()->first();
            $oldValues = $lockedTx->toArray();

            if ($approve) {
                $creditedAmount = ($amountReceived !== null && $amountReceived > 0)
                    ? $amountReceived
                    : (float) $lockedTx->amount;

                // Kunci baris user FOR UPDATE sebelum menambah saldo dari hasil verifikasi top-up
                /** @var User $lockedUser */
                $lockedUser = User::where('id', $lockedTx->user_id)->lockForUpdate()->firstOrFail();
                $newBalance = round((float) $lockedUser->balance + $creditedAmount, 2);

                $lockedUser->balance = $newBalance;
                $lockedUser->save();

                $lockedTx->update([
                    'amount' => $creditedAmount,
                    'status' => WalletTransactionStatus::POSTED,
                    'balance_after' => $newBalance,
                    'verified_by' => $admin->id,
                    'verified_at' => now('UTC'),
                ]);

                if ($proof) {
                    $proof->update([
                        'status' => PaymentProofStatus::APPROVED,
                        'amount_received' => $creditedAmount,
                        'reviewed_by' => $admin->id,
                        'reviewed_at' => now('UTC'),
                    ]);
                }

                $this->auditLogger->log(
                    $admin->id,
                    'APPROVE_TOPUP',
                    'wallet',
                    (string) $lockedTx->id,
                    $oldValues,
                    $lockedTx->fresh()->toArray(),
                    'Top-up saldo disetujui.'
                );
            } else {
                // Jika ditolak, status menjadi REJECTED dan users.balance tidak disentuh
                $lockedTx->update([
                    'status' => WalletTransactionStatus::REJECTED,
                    'note' => $reason ? "Ditolak: {$reason}" : $lockedTx->note,
                    'verified_by' => $admin->id,
                    'verified_at' => now('UTC'),
                ]);

                if ($proof) {
                    $proof->update([
                        'status' => PaymentProofStatus::REJECTED,
                        'amount_received' => $amountReceived,
                        'rejection_reason' => $reason ?? 'Bukti top-up tidak valid.',
                        'reviewed_by' => $admin->id,
                        'reviewed_at' => now('UTC'),
                    ]);
                }

                $this->auditLogger->log(
                    $admin->id,
                    'REJECT_TOPUP',
                    'wallet',
                    (string) $lockedTx->id,
                    $oldValues,
                    $lockedTx->fresh()->toArray(),
                    $reason ?? 'Top-up ditolak oleh admin.'
                );
            }

            return $lockedTx->fresh();
        });
    }
}`,
                annotations: [
                  {
                    label: 'if ($lockedTx->status !== WalletTransactionStatus::PENDING)',
                    text: 'Menegakkan aturan buku besar immutable: baris yang sudah POSTED/REJECTED tidak bisa dibalik atau diubah ulang; koreksi hanya boleh lewat entri ADJUSTMENT baru.',
                  },
                ],
              },
            ],
          },
        },
      ],
    },

    {
      id: 'bab-3-leader-ai',
      badge: 'Bab 3 • LEADER (14:00–18:00 WITA)',
      role: 'LEADER',
      taskId: 'L-04',
      title: 'Leader (Agus): Review PR ke dev & Uji Koneksi LLM Lebih Awal (LlmAiClient)',
      introParagraphs: [
        'Sementara BE-1 dan BE-2 menyelesaikan REST API inti, Leader bertugas mengawal kualitas Pull Request yang masuk ke branch dev — memastikan tidak ada satu pun file [SHARED-LOCKED] (seperti routes/api.php, package.json, atau components/ui/*) yang tersentuh. Di saat yang sama, Leader membangun infrastruktur klien AI lebih awal (L-04) agar integrasi AI Chatbot & Product Generator di Hari 3 nanti tidak terhambat masalah koneksi atau API Key.',
      ],
      terminalBlocks: null,
      transitionText:
        'Kunci fleksibilitas AI di Barengan.id adalah kontrak AiClient: sistem bisa memakai LlmAiClient (Gemini / OpenAI-compatible) atau langsung beralih ke FakeAiClient saat koneksi internet bermasalah.',
      steps: [
        {
          stepLabel: 'Langkah 3.1',
          stepTitle: 'Klien LLM Server-Side & Penyaringan API Key (LlmAiClient.php)',
          narrative:
            'LlmAiClient mengimplementasikan kontrak AiClient dengan dukungan dua protokol sekaligus (Gemini API dan OpenAI-compatible seperti Groq), JSON mode resmi, timeout terukur, dan fungsi sanitizeMessage() agar AI_API_KEY tidak pernah bocor ke log maupun respon error.',
          file: {
            id: 'd2-step-3-1-llm-ai-client',
            role: 'LEADER',
            taskId: 'L-04',
            path: 'backend/app/Services/Ai/LlmAiClient.php',
            connectedWith:
              'Contracts\\AiClient, config/ai.php, AppServiceProvider (binding fake vs llm), ChatController, dan ProductDraftService',
            summary:
              'Klien HTTP server-side untuk menghubungi provider Gemini atau OpenAI-compatible secara aman tanpa pernah mengekspose API Key ke browser.',
            blocks: [
              {
                id: 'd2-31-1',
                title: 'Namespace, Kontrak & Entry Method complete()',
                functionName: 'namespace App\\Services\\Ai & complete()',
                overview:
                  'Membaca konfigurasi ai.* dari backend/.env (memastikan AI_API_KEY ada), lalu merutekan panggilan ke Gemini atau OpenAI-compatible.',
                code: String.raw`<?php
/*
 * Peran File : Implementasi nyata AiClient untuk memanggil REST API Gemini atau OpenAI-compatible dari server.
 * Pemilik    : LEADER (Task L-04).
 * Keterkaitan: Mengimplementasikan Contracts\AiClient; membaca config/ai.php (API Key tidak pernah bocor ke frontend).
 */

namespace App\Services\Ai;

use App\Contracts\AiClient;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class LlmAiClient implements AiClient
{
    public function complete(string $systemPrompt, string $userPrompt, array $options = []): string
    {
        $apiKey = trim((string) config('ai.api_key', ''));
        if ($apiKey === '') {
            throw new RuntimeException('AI_API_KEY belum dikonfigurasi pada backend/.env.');
        }

        $provider = strtolower(trim((string) config('ai.provider', 'gemini')));
        $model = trim((string) ($options['model'] ?? config('ai.model', 'gemini-2.5-flash')));
        $baseUrl = rtrim((string) config('ai.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');
        $timeout = max(1, (int) ($options['timeout_seconds'] ?? config('ai.timeout_seconds', 15)));

        try {
            // Memilih format payload sesuai provider (Gemini vs OpenAI-compatible seperti Groq/OpenAI)
            if ($provider === 'gemini') {
                return $this->completeWithGemini($baseUrl, $model, $apiKey, $timeout, $systemPrompt, $userPrompt, $options);
            }

            return $this->completeWithOpenAiCompatible($baseUrl, $model, $apiKey, $timeout, $systemPrompt, $userPrompt, $options);
        } catch (ConnectionException $e) {
            // Menyaring pesan error agar API Key tidak pernah tampil di log/response
            throw new RuntimeException('Koneksi ke server LLM gagal atau timeout: '.$this->sanitizeMessage($e->getMessage(), $apiKey), 0, $e);
        }
    }`,
                annotations: [
                  {
                    label: 'File Internal & Framework',
                    text: 'Mengimplementasikan kontrak App\\Contracts\\AiClient memakai Laravel Http Client, ConnectionException, dan RuntimeException.',
                  },
                  {
                    label: "if ($provider === 'gemini')",
                    text: 'Satu driver mendukung dua format payload besar: Google Gemini native maupun endpoint OpenAI-compatible.',
                  },
                ],
              },
              {
                id: 'd2-31-2',
                title: 'Adapter Payload Gemini Native (:generateContent)',
                functionName: 'completeWithGemini()',
                overview:
                  'Membentuk struktur system_instruction & contents khas Gemini, mengaktifkan responseMimeType JSON bila diminta, dan mengekstrak teks kandidat.',
                code: String.raw`    private function completeWithGemini(
        string $baseUrl,
        string $model,
        string $apiKey,
        int $timeout,
        string $systemPrompt,
        string $userPrompt,
        array $options
    ): string {
        $payload = [
            'system_instruction' => [
                'parts' => [
                    ['text' => $systemPrompt],
                ],
            ],
            'contents' => [
                [
                    'role' => 'user',
                    'parts' => [
                        ['text' => $userPrompt],
                    ],
                ],
            ],
        ];

        // Mengaktifkan JSON mode resmi Gemini jika pemanggil meminta output terstruktur
        if (! empty($options['json'])) {
            $payload['generationConfig']['responseMimeType'] = 'application/json';
        }
        if (isset($options['temperature'])) {
            $payload['generationConfig']['temperature'] = (float) $options['temperature'];
        }

        $response = Http::timeout($timeout)
            ->acceptJson()
            ->withHeaders(['x-goog-api-key' => $apiKey])
            ->post("{$baseUrl}/models/{$model}:generateContent", $payload);

        $this->assertSuccessfulResponse($response, 'Gemini', $apiKey);

        $text = data_get($response->json(), 'candidates.0.content.parts.0.text');
        if (! is_string($text) || trim($text) === '') {
            throw new RuntimeException('Respons dari Gemini tidak mengandung teks output.');
        }

        return trim($text);
    }`,
                annotations: [
                  {
                    label: "withHeaders(['x-goog-api-key' => $apiKey])",
                    text: 'Mengirim API Key lewat HTTP header (bukan query parameter URL) supaya kunci tidak ikut tercatat di log URL.',
                  },
                  {
                    label: "responseMimeType = 'application/json'",
                    text: 'Memaksa Gemini mengembalikan JSON murni sehingga mudah di-parse oleh ChatController & ProductDraftService.',
                  },
                ],
              },
              {
                id: 'd2-31-3',
                title: 'Adapter OpenAI-Compatible & Sanitasi Error API Key',
                functionName: 'completeWithOpenAiCompatible(), assertSuccessfulResponse() & sanitizeMessage()',
                overview:
                  'Mendukung endpoint /chat/completions serta memastikan seluruh pesan error HTTP 4xx/5xx dibersihkan dari kemunculan API Key.',
                code: String.raw`    private function completeWithOpenAiCompatible(
        string $baseUrl,
        string $model,
        string $apiKey,
        int $timeout,
        string $systemPrompt,
        string $userPrompt,
        array $options
    ): string {
        $payload = [
            'model' => $model,
            'messages' => [
                ['role' => 'system', 'content' => $systemPrompt],
                ['role' => 'user', 'content' => $userPrompt],
            ],
        ];

        if (! empty($options['json'])) {
            $payload['response_format'] = ['type' => 'json_object'];
        }
        if (isset($options['temperature'])) {
            $payload['temperature'] = (float) $options['temperature'];
        }

        $response = Http::timeout($timeout)
            ->acceptJson()
            ->withToken($apiKey)
            ->post("{$baseUrl}/chat/completions", $payload);

        $this->assertSuccessfulResponse($response, 'LLM', $apiKey);

        $text = data_get($response->json(), 'choices.0.message.content');
        if (! is_string($text) || trim($text) === '') {
            throw new RuntimeException('Respons dari provider LLM tidak mengandung teks output.');
        }

        return trim($text);
    }

    private function assertSuccessfulResponse(Response $response, string $providerLabel, string $apiKey): void
    {
        if (! $response->failed()) {
            return;
        }

        $apiMessage = (string) (data_get($response->json(), 'error.message') ?? $response->reason());
        $safeMessage = $this->sanitizeMessage($apiMessage, $apiKey);

        throw new RuntimeException(
            sprintf('Permintaan ke %s gagal (HTTP %d): %s', $providerLabel, $response->status(), $safeMessage)
        );
    }

    // Menghapus kemunculan API Key dari teks exception demi keamanan
    private function sanitizeMessage(string $message, string $apiKey): string
    {
        if ($apiKey === '') {
            return $message;
        }

        return str_replace($apiKey, '[REDACTED]', $message);
    }
}`,
                annotations: [
                  {
                    label: "str_replace($apiKey, '[REDACTED]', $message)",
                    text: 'Penjaga keamanan penting agar rahasia AI_API_KEY tidak pernah terbaca pengguna atau masuk ke file log aplikasi ketika server LLM gagal.',
                  },
                ],
              },
            ],
          },
        },
      ],
    },

    {
      id: 'bab-4-fe1-checkout',
      badge: 'Bab 4 • FE-1 (13:00–21:00 WITA)',
      role: 'FE1',
      taskId: 'FE1-02 • FE1-03',
      title: 'Frontend 1 (Dina): Detail Produk SEO, Polling Slot 15s & Guest Checkout Interception',
      introParagraphs: [
        'API katalog real-time dari BE-1 dan API checkout atomik dari BE-2 sudah bergabung di branch dev. Dina (FE-1) di branch fe1-dina kini menyambungkan halaman pembeli agar tampil dinamis untuk mesin pencari (DynamicSeo), menyegarkan jumlah slot grup OPEN secara berkala tanpa reload browser, dan mengamankan alur tamu yang ingin gabung grup sebelum login.',
      ],
      terminalBlocks: null,
      transitionText:
        'Berikut tiga file kunci FE-1 di Hari 2 — mulai dari detail produk dengan polling 15 detik, store pencegat guest, hingga halaman Checkout yang selalu menghitung harga live dari server:',
      steps: [
        {
          stepLabel: 'Langkah 4.1',
          stepTitle: 'Halaman Detail Produk, Dynamic SEO & Auto-Refresh 15 Detik (ProductDetailPage.jsx)',
          narrative:
            'Memanfaatkan useProductDetail(slug) dengan refetchInterval: 15000 (15 detik) di React Query, komponen <DynamicSeo /> yang mengubah judul tab dan meta tag sesuai slug produk, bar slot tersegmen (PAID hijau vs Locked kuning), serta tombol Request Grup Baru ketika grup OPEN kosong atau penuh.',
          file: {
            id: 'd2-step-4-1-product-detail',
            role: 'FE1',
            taskId: 'FE1-02',
            path: 'frontend/src/pages/public/ProductDetailPage.jsx',
            connectedWith:
              '@/components/ui/*, DynamicSeo, AuthContext, useProductDetail (refetchInterval: 15000), dan useGuestCheckoutStore',
            summary:
              'Halaman detail produk publik dengan DynamicSeo per slug, selector durasi paket, polling sisa slot tiap 15 detik, pencegatan tamu sebelum checkout, modal Request Grup Baru, dan accordion FAQ.',
            blocks: [
              {
                id: 'd2-41-1',
                title: 'Import Komponen UI, Context, Hooks & Helper Format Rupiah',
                functionName: 'Imports & formatRupiah()',
                overview:
                  'Mengimpor library React/Router/Toast/Lucide bersama komponen internal Leader (@/components/ui, DynamicSeo, AuthContext) serta hook useProductDetail.',
                code: `import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ChevronDown, ChevronUp, Clock, Layers, ShieldCheck, Sparkles, Users } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Countdown,
  EmptyState,
  Input,
  Modal,
  ProgressBar,
  Skeleton,
  StatusBadge,
} from '@/components/ui';
import DynamicSeo from '@/components/common/DynamicSeo';
import PageContainer from '@/components/layout/PageContainer';
import { useAuth } from '@/context/AuthContext';
import { useProductDetail, useRequestGroupMutation } from '@/features/catalog/hooks';
import { useGuestCheckoutStore } from '@/store/useGuestCheckoutStore';
import { cn } from '@/lib/cn';

function formatRupiah(amount) {
  const num = Number(amount || 0);
  return \`Rp \${num.toLocaleString('id-ID')}\`;
}`,
                annotations: [
                  {
                    label: 'File Internal Barengan.id',
                    text: '@/components/ui (11 komponen standar Leader), DynamicSeo, PageContainer, useAuth (AuthContext), useProductDetail (refetchInterval 15s), useGuestCheckoutStore, dan cn.',
                  },
                  {
                    label: 'Library Bawaan',
                    text: 'react, react-router-dom, react-hot-toast, dan lucide-react.',
                  },
                ],
              },
              {
                id: 'd2-41-2',
                title: 'State Paket Terpilih, Filter Grup OPEN & Metadata SEO Dinamis',
                functionName: 'ProductDetailPage() — Memos & SEO Setup',
                overview:
                  'Memfilter paket aktif, memilih paket pertama secara otomatis, menyaring grup berstatus OPEN yang masih punya sisa slot, serta menyiapkan title/description untuk DynamicSeo.',
                code: `export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const setPendingIntent = useGuestCheckoutStore((s) => s.setPendingIntent);

  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = useProductDetail(slug);

  const requestGroupMutation = useRequestGroupMutation();

  const plans = useMemo(() => {
    const list = Array.isArray(product?.plans) ? product.plans : [];
    return list.filter((plan) => plan.is_active !== false);
  }, [product]);

  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [openFaqIds, setOpenFaqIds] = useState([]);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [requestFeedback, setRequestFeedback] = useState('');
  const [requestError, setRequestError] = useState('');

  useEffect(() => {
    if (plans.length > 0) {
      const stillExists = plans.some((p) => p.id === selectedPlanId);
      if (!stillExists) {
        setSelectedPlanId(plans[0].id);
      }
    } else {
      setSelectedPlanId(null);
    }
  }, [plans, selectedPlanId]);

  const selectedPlan = useMemo(() => {
    if (!plans.length) return null;
    return plans.find((p) => p.id === selectedPlanId) || plans[0];
  }, [plans, selectedPlanId]);

  const openGroups = useMemo(() => {
    const groups = Array.isArray(selectedPlan?.groups) ? selectedPlan.groups : [];
    return groups.filter((group) => group.status === 'OPEN');
  }, [selectedPlan]);

  const joinableGroups = useMemo(() => {
    return openGroups.filter((group) => Number(group.remaining_slots ?? 0) > 0);
  }, [openGroups]);

  const shouldShowRequestGroupButton =
    Boolean(selectedPlan) && (openGroups.length === 0 || joinableGroups.length === 0);

  const accessType =
    selectedPlan?.access_type || product?.access_type || 'INVITE';

  const seoTitle = product
    ? product.meta_title ||
      \`\${product.name} - Patungan Mulai \${formatRupiah(selectedPlan?.price_per_slot || 0)}\`
    : 'Detail Paket Patungan — Barengan.id';

  const seoDescription = product
    ? product.meta_description ||
      product.short_description ||
      'Detail paket patungan langganan digital di Barengan.id.'
    : 'Detail paket patungan langganan digital di Barengan.id.';`,
                annotations: [
                  {
                    label: 'useProductDetail(slug)',
                    text: 'Hook React Query ini dikonfigurasi refetchInterval: 15000 ms sehingga setiap 15 detik sisa kursi dan countdown grup diperbarui otomatis di latar belakang.',
                  },
                  {
                    label: 'shouldShowRequestGroupButton',
                    text: 'Tombol Request Grup Baru muncul otomatis apabila paket terpilih belum punya grup OPEN atau semua grup OPEN sudah penuh.',
                  },
                ],
              },
              {
                id: 'd2-41-3',
                title: 'Handler Guest Intercept (Join / Request) & Loading/Error States',
                functionName: 'openRequestModal(), handleJoinGroup(), handleConfirmRequestGroup()',
                overview:
                  'Mencegat tamu yang belum login agar niat belanjanya disimpan ke useGuestCheckoutStore lalu diarahkan ke /login; menangani skeleton loading dan 404 produk.',
                code: `  const toggleFaq = (id) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openRequestModal = () => {
    if (!isAuthenticated) {
      const returnUrl = \`/checkout?product=\${encodeURIComponent(product.slug)}&plan=\${selectedPlan.id}&mode=REQUEST\`;
      setPendingIntent({
        intentMode: 'REQUEST',
        productSlug: product.slug,
        planId: selectedPlan.id,
        groupId: null,
        returnUrl,
      });
      toast.error('Silakan login terlebih dahulu untuk mengajukan grup baru.');
      navigate('/login');
      return;
    }

    setRequestFeedback('');
    setRequestError('');
    setIsRequestModalOpen(true);
  };

  const handleJoinGroup = (group) => {
    const checkoutUrl = \`/checkout?product=\${encodeURIComponent(product.slug)}&plan=\${selectedPlan.id}&group=\${group.id}&mode=JOIN\`;

    if (!isAuthenticated) {
      setPendingIntent({
        intentMode: 'JOIN',
        productSlug: product.slug,
        planId: selectedPlan.id,
        groupId: group.id,
        returnUrl: checkoutUrl,
      });
      toast.error('Silakan login terlebih dahulu untuk mengamankan slot.');
      navigate('/login');
      return;
    }

    navigate(checkoutUrl, {
      state: {
        product,
        plan: selectedPlan,
        group,
      },
    });
  };

  const handleConfirmRequestGroup = async () => {
    if (!product || !selectedPlan) return;
    setRequestFeedback('');
    setRequestError('');

    if (accessType === 'INVITE' && !inviteEmail.trim()) {
      setRequestError('Masukkan email undangan (invite_email) untuk paket bertipe INVITE.');
      return;
    }

    try {
      const res = await requestGroupMutation.mutateAsync({
        planId: selectedPlan.id,
        paymentMethod: 'WALLET',
        termsAccepted: true,
        inviteEmail: accessType === 'INVITE' ? inviteEmail.trim() : undefined,
      });
      setRequestFeedback(
        res?.message || 'Request grup baru berhasil dikirim.'
      );
      setInviteEmail('');
      await refetch();
    } catch (err) {
      setRequestError(
        err?.response?.data?.message ||
          err?.message ||
          'Gagal mengirim request grup baru.'
      );
    }
  };

  if (isLoading) {
    return (
      <PageContainer className="space-y-6 py-6">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-xl lg:col-span-2" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </PageContainer>
    );
  }

  if (isError || !product) {
    const errorDescription =
      error?.response?.data?.message ||
      error?.message ||
      'Paket langganan yang kamu cari tidak tersedia atau terjadi gangguan saat memuat data.';

    return (
      <PageContainer className="py-10">
        <EmptyState
          title="Produk tidak ditemukan"
          description={errorDescription}
          action={
            <Button type="button" onClick={() => navigate('/catalog')}>
              Kembali ke Katalog
            </Button>
          }
        />
      </PageContainer>
    );
  }`,
                annotations: [
                  {
                    label: 'if (!isAuthenticated) -> setPendingIntent(...) + navigate("/login")',
                    text: 'Mencegat guest tanpa kehilangan pilihan produk/paket/grup. Hanya ID dan intentMode yang disimpan ke Zustand (Tambalan #8 anti-tampering).',
                  },
                ],
              },
              {
                id: 'd2-41-4',
                title: 'Render Header Produk, DynamicSeo & Selector Paket',
                functionName: 'JSX Bagian Atas: DynamicSeo & Selector Plan',
                overview:
                  'Merender tag SEO dinamis, breadcrumb, deskripsi & panduan penggunaan, serta daftar tombol pilihan durasi paket.',
                code: `  const faqs = Array.isArray(product.faqs) ? product.faqs : [];

  return (
    <PageContainer className="space-y-8 py-6">
      <DynamicSeo
        title={seoTitle}
        description={seoDescription}
        image={product.thumbnail_url}
        slug={product.slug}
      />

      {/* Breadcrumb & Header Produk */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/catalog" className="hover:text-[#023E8A] hover:underline">
            Katalog
          </Link>
          <span>/</span>
          <span>{product.category?.name || 'Langganan'}</span>
          <span>/</span>
          <span className="font-medium text-slate-800">{product.name}</span>
        </div>

        <Card className="border border-slate-200 p-6 shadow-none">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{accessType}</Badge>
                {product.category?.name ? (
                  <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-700">
                    {product.category.name}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  Auto-refresh slot tiap 15 detik
                </span>
              </div>

              <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
                {product.name}
              </h1>

              {product.short_description ? (
                <p className="text-sm font-medium text-slate-700">
                  {product.short_description}
                </p>
              ) : null}

              {product.description ? (
                <p className="text-sm leading-relaxed text-slate-600">
                  {product.description}
                </p>
              ) : null}
            </div>

            {product.thumbnail_url ? (
              <img
                src={product.thumbnail_url}
                alt={product.name}
                className="h-28 w-28 shrink-0 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#023E8A]">
                <Layers className="h-8 w-8" />
              </div>
            )}
          </div>

          {/* Panduan Penggunaan & Tipe Akses */}
          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-[#023E8A]" />
                <span>Tipe Akses: {accessType}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {accessType === 'INVITE'
                  ? 'Akses diberikan melalui undangan resmi ke akun/email peserta setelah kuota grup terpenuhi dan paket diaktifkan.'
                  : 'Akses diberikan melalui kredensial bersama di Credential Vault dengan aturan penggunaan slot/profil yang jelas.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Sparkles className="h-4 w-4 text-[#023E8A]" />
                <span>Panduan Penggunaan (Usage Guide)</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {product.usage_guide ||
                  'Setelah pembayaran dikonfirmasi dan grup aktif, kredensial atau undangan tersedia di menu Credential Vault.'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Selector Plan + Daftar Grup OPEN */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Selector Plan */}
        <div className="space-y-4 lg:col-span-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">1. Pilih Durasi Paket</h2>
            <p className="text-xs text-slate-600">
              Pilih durasi, harga per slot, dan kapasitas grup yang diinginkan.
            </p>
          </div>

          {plans.length === 0 ? (
            <Card className="border border-slate-200 p-5 text-sm text-slate-600 shadow-none">
              Belum ada paket aktif untuk produk ini.
            </Card>
          ) : (
            <div className="space-y-3">
              {plans.map((plan) => {
                const isSelected = selectedPlan?.id === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={cn(
                      'w-full rounded-xl border p-4 text-left transition-colors',
                      isSelected
                        ? 'border-[#023E8A] bg-blue-50/40 ring-2 ring-[#023E8A]/15'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {plan.name || \`\${plan.duration_days} Hari\`}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Durasi {plan.duration_days} hari • Kapasitas {plan.capacity} slot •{' '}
                          {plan.access_type}
                        </p>
                      </div>
                      <span className="text-sm font-bold tabular-nums text-[#023E8A]">
                        {formatRupiah(plan.price_per_slot)}
                        <span className="text-xs font-normal text-slate-500">/slot</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>`,
                annotations: [
                  {
                    label: '<DynamicSeo title={seoTitle} description={seoDescription} ... />',
                    text: 'Memperbarui document.title, meta description, og:title, dan canonical URL secara native setiap kali produk atau paket berganti.',
                  },
                ],
              },
              {
                id: 'd2-41-5',
                title: 'Render Daftar Grup OPEN, Progress Bar PAID vs Locked, FAQ & Modal',
                functionName: 'JSX Bagian Bawah: Grup OPEN, Countdown, FAQ & Modal Request',
                overview:
                  'Menampilkan daftar grup OPEN lengkap dengan Countdown expires_at, bar tersegmen Lunas vs Di-hold, accordion FAQ, serta Modal Request Grup Baru.',
                code: `        {/* Kolom Kanan: Daftar Grup OPEN */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                2. Grup Terbuka (OPEN)
              </h2>
              <p className="text-xs text-slate-600">
                {selectedPlan
                  ? \`Paket: \${selectedPlan.name || \`\${selectedPlan.duration_days} Hari\`} (\${formatRupiah(selectedPlan.price_per_slot)}/slot)\`
                  : 'Pilih paket terlebih dahulu'}
              </p>
            </div>

            {shouldShowRequestGroupButton ? (
              <Button type="button" onClick={openRequestModal}>
                Request Grup Baru
              </Button>
            ) : null}
          </div>

          {/* Legenda Status Slot */}
          <Card className="border border-slate-200 p-3.5 shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-medium text-slate-700">Keterangan Slot:</span>
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                  Lunas (PAID)
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  Di-hold (locked)
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                  Tersedia
                </span>
              </div>
            </div>
          </Card>

          {openGroups.length === 0 ? (
            <Card className="border border-slate-200 p-6 text-center shadow-none">
              <Users className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                Belum ada grup OPEN untuk paket ini
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Ajukan pembuatan grup baru agar slot patungan dapat segera dibuka.
              </p>
              <div className="mt-4">
                <Button type="button" onClick={openRequestModal}>
                  Request Grup Baru
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {openGroups.map((group) => {
                const capacity = Number(group.capacity ?? selectedPlan?.capacity ?? 1);
                const paidCount = Number(group.paid_count ?? 0);
                const lockedCount = Number(group.locked_count ?? 0);
                const remainingSlots = Number(group.remaining_slots ?? 0);
                const occupiedCount = paidCount + lockedCount;
                const canJoin = remainingSlots > 0;

                const safeCap = capacity > 0 ? capacity : 1;
                const paidPct = Math.min(100, Math.max(0, (paidCount / safeCap) * 100));
                const lockedPct = Math.min(
                  100 - paidPct,
                  Math.max(0, (lockedCount / safeCap) * 100)
                );

                return (
                  <Card
                    key={group.id}
                    className="space-y-4 border border-slate-200 p-5 shadow-none"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-base font-bold text-slate-900">
                          {group.code}
                        </span>
                        <StatusBadge status={group.status} />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">Batas waktu:</span>
                        {group.expires_at ? (
                          <Countdown
                            targetTime={group.expires_at}
                            onExpire={() => refetch()}
                          />
                        ) : (
                          <span className="text-xs font-medium text-slate-600">-</span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <ProgressBar
                        value={occupiedCount}
                        max={capacity}
                        label={\`Sisa slot: \${remainingSlots} dari \${capacity}\`}
                        showRatio
                      />

                      {/* Bar Segmented PAID vs LOCKED */}
                      <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full bg-emerald-600 transition-all duration-300"
                          style={{ width: \`\${paidPct}%\` }}
                          title={\`Lunas (PAID): \${paidCount}\`}
                        />
                        <div
                          className="h-full bg-amber-400 transition-all duration-300"
                          style={{ width: \`\${lockedPct}%\` }}
                          title={\`Di-hold (locked): \${lockedCount}\`}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-emerald-700">
                            PAID: {paidCount} slot
                          </span>
                          <span className="font-medium text-amber-700">
                            Locked (Hold): {lockedCount} slot
                          </span>
                        </div>
                        <span className="font-semibold text-slate-900">
                          Sisa Slot: {remainingSlots}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
                      {canJoin ? (
                        <Button type="button" onClick={() => handleJoinGroup(group)}>
                          Gabung Grup
                        </Button>
                      ) : (
                        <Button type="button" disabled>
                          Grup Penuh
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}

              {joinableGroups.length === 0 ? (
                <Card className="border border-amber-200 bg-amber-50/50 p-4 shadow-none">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs font-medium text-amber-900">
                      Semua grup OPEN saat ini sudah penuh. Kamu bisa mengajukan grup baru.
                    </p>
                    <Button type="button" onClick={openRequestModal}>
                      Request Grup Baru
                    </Button>
                  </div>
                </Card>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Bagian FAQ Produk */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Pertanyaan Umum (FAQ)</h2>
          <p className="text-xs text-slate-600">
            Informasi penting terkait aturan patungan, pembayaran, dan akses akun.
          </p>
        </div>

        {faqs.length === 0 ? (
          <Card className="border border-slate-200 p-5 text-sm text-slate-600 shadow-none">
            Belum ada FAQ khusus untuk produk ini.
          </Card>
        ) : (
          <div className="space-y-2.5">
            {faqs.map((faq, idx) => {
              const faqId = faq.id ?? idx;
              const isOpen = openFaqIds.includes(faqId);
              return (
                <Card key={faqId} className="border border-slate-200 shadow-none">
                  <button
                    type="button"
                    onClick={() => toggleFaq(faqId)}
                    className="flex w-full items-center justify-between gap-4 p-4 text-left"
                  >
                    <span className="text-sm font-semibold text-slate-900">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                  </button>
                  {isOpen ? (
                    <div className="border-t border-slate-100 px-4 pb-4 pt-3 text-sm leading-relaxed text-slate-600">
                      {faq.answer}
                    </div>
                  ) : null}
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Request Grup Baru */}
      <Modal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        title="Request Grup Baru"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Ajukan pembukaan grup baru untuk produk{' '}
            <span className="font-semibold text-slate-900">{product.name}</span> pada paket{' '}
            <span className="font-semibold text-slate-900">
              {selectedPlan?.name || \`\${selectedPlan?.duration_days} Hari\`}
            </span>
            .
          </p>

          {accessType === 'INVITE' ? (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700">
                Email Undangan (Invite Email)
              </label>
              <Input
                type="email"
                placeholder="nama@email.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
          ) : null}

          {requestError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {requestError}
            </div>
          ) : null}

          {requestFeedback ? (
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-[#023E8A]">
              {requestFeedback}
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsRequestModalOpen(false)}
            >
              Tutup
            </Button>
            <Button
              type="button"
              disabled={requestGroupMutation.isPending}
              onClick={handleConfirmRequestGroup}
            >
              {requestGroupMutation.isPending ? 'Mengirim...' : 'Kirim Request Grup'}
            </Button>
          </div>
        </div>
      </Modal>
    </PageContainer>
  );
}`,
                annotations: [
                  {
                    label: '<Countdown targetTime={group.expires_at} onExpire={() => refetch()} />',
                    text: 'Memakai 1 ticker global dari CountdownContext dan langsung menyegarkan API detail produk ketika hitungan mundur habis.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 4.2a',
          stepTitle: 'Zustand Store Pencegat Guest Berbasis ID (useGuestCheckoutStore.js)',
          narrative:
            'Ketika pengunjung yang belum login menekan tombol Gabung Grup atau Request Grup Baru, pilihannya langsung ditampung sementara ke localStorage oleh useGuestCheckoutStore. Demi keamanan (Tambalan #8), store ini HANYA menyimpan intentMode, productSlug, planId, groupId, dan returnUrl — tidak pernah menyimpan harga atau saldo.',
          file: {
            id: 'd2-step-4-2a-guest-store',
            role: 'FE1',
            taskId: 'FE1-03',
            path: 'frontend/src/store/useGuestCheckoutStore.js',
            connectedWith:
              'ProductDetailPage.jsx, LoginPage.jsx / RegisterPage.jsx, dan CheckoutPage.jsx',
            summary:
              'Zustand store dengan persist middleware (localStorage) yang menyimpan intent checkout tamu hanya berupa ID referensi sehingga aman dari manipulasi harga sisi klien.',
            blocks: [
              {
                id: 'd2-42a-1',
                title: 'Import Zustand Persist & Bentuk State emptyIntent',
                functionName: 'Imports & emptyIntent',
                overview:
                  'Memakai persist dari zustand/middleware agar intent tetap selamat ketika halaman login di-refresh.',
                code: `import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const emptyIntent = {
  intentMode: null, // 'JOIN' | 'REQUEST'
  productSlug: null,
  planId: null,
  groupId: null,
  returnUrl: null,
};`,
                annotations: [
                  {
                    label: "persist dari 'zustand/middleware'",
                    text: 'Menyimpan state secara otomatis ke localStorage key barengan-guest-checkout-intent.',
                  },
                  {
                    label: 'Hanya 5 field referensi (tanpa price/balance)',
                    text: 'Menjamin aturan keamanan Tambalan #8: klien tidak boleh menyentuh atau memodifikasi nominal tagihan.',
                  },
                ],
              },
              {
                id: 'd2-42a-2',
                title: 'Action setPendingIntent, setPendingCheckout & clearPendingIntent',
                functionName: 'useGuestCheckoutStore',
                overview:
                  'Menyimpan intent tamu sebelum redirect ke /login dan menghapusnya bersih setelah checkout berhasil.',
                code: `export const useGuestCheckoutStore = create(
  persist(
    (set) => ({
      ...emptyIntent,
      setPendingIntent: ({
        intentMode,
        mode,
        productSlug = null,
        planId = null,
        groupId = null,
        returnUrl = '/checkout',
      }) =>
        set({
          intentMode: intentMode ?? mode ?? 'JOIN',
          productSlug,
          planId: planId ?? null,
          groupId: groupId ?? null,
          returnUrl,
        }),
      setPendingCheckout: ({
        intentMode,
        mode,
        productSlug = null,
        planId = null,
        groupId = null,
        returnUrl = '/checkout',
      }) =>
        set({
          intentMode: intentMode ?? mode ?? 'JOIN',
          productSlug,
          planId: planId ?? null,
          groupId: groupId ?? null,
          returnUrl,
        }),
      clearPendingIntent: () => set({ ...emptyIntent }),
    }),
    {
      name: 'barengan-guest-checkout-intent',
    }
  )
);`,
                annotations: [
                  {
                    label: 'clearPendingIntent()',
                    text: 'Dipanggil oleh CheckoutPage begitu order berhasil tercipta agar user tidak terus ditarik kembali ke checkout lama.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 4.2b',
          stepTitle: 'Halaman Checkout Live Harga & Saldo dari Server (CheckoutPage.jsx)',
          narrative:
            'Sesudah user login dan otomatis diarahkan ke /checkout, CheckoutPage membaca ID dari URL/Zustand lalu mengambil ulang harga paket terbaru (/public/products/:slug) dan saldo dompet live (/auth/me), menonaktifkan opsi Saldo Dompet bila kurang, mengirim idempotency_key UUID, serta menangani konflik 409 jika slot baru saja penuh.',
          file: {
            id: 'd2-step-4-2b-checkout-page',
            role: 'FE1',
            taskId: 'FE1-03',
            path: 'frontend/src/pages/customer/CheckoutPage.jsx',
            connectedWith:
              'useProductDetail, GET /auth/me, POST /groups/request & POST /checkout (BE-2), dan useGuestCheckoutStore',
            summary:
              'Halaman konfirmasi checkout yang menarik harga & saldo live dari server, mendisable WALLET bila saldo tidak cukup, mewajibkan checkbox refund tanpa withdraw, dan menangani HTTP 409.',
            blocks: [
              {
                id: 'd2-42b-1',
                title: 'Imports, Helper Validasi & fetchCurrentUser()',
                functionName: 'Imports, formatRupiah(), isValidEmail() & fetchCurrentUser()',
                overview:
                  'Mengimpor React Query, komponen UI Clean Flat, hook katalog, store guest, serta helper fetcher /auth/me untuk saldo live.',
                code: `import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AlertCircle, CheckCircle2, ShieldAlert, Wallet } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Countdown,
  EmptyState,
  Input,
  Skeleton,
  StatusBadge,
} from '@/components/ui';
import PageContainer from '@/components/layout/PageContainer';
import { useProductDetail } from '@/features/catalog/hooks';
import { useGuestCheckoutStore } from '@/store/useGuestCheckoutStore';
import apiClient from '@/lib/apiClient';
import { cn } from '@/lib/cn';

function formatRupiah(amount) {
  const num = Number(amount || 0);
  return \`Rp \${num.toLocaleString('id-ID')}\`;
}

function isValidEmail(email) {
  return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(email || '').trim());
}

async function fetchCurrentUser() {
  const response = await apiClient.get('/auth/me');
  return response?.data?.data ?? response?.data ?? null;
}`,
                annotations: [
                  {
                    label: 'fetchCurrentUser() -> GET /auth/me',
                    text: 'Mengambil saldo dompet terbaru dari server sehingga tidak pernah memakai angka saldo basi.',
                  },
                ],
              },
              {
                id: 'd2-42b-2',
                title: 'Sinkronisasi Intent, Live Price/Balance & Mutasi Checkout',
                functionName: 'CheckoutPage() — Queries & useMutation()',
                overview:
                  'Menggabungkan parameter URL + Zustand fallback, menghitung apakah saldo dompet mencukupi, mengirim POST /checkout atau /groups/request, dan menangani error 409 Conflict.',
                code: `export default function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const intentMode = useGuestCheckoutStore((s) => s.intentMode);
  const storedSlug = useGuestCheckoutStore((s) => s.productSlug);
  const storedPlanId = useGuestCheckoutStore((s) => s.planId);
  const storedGroupId = useGuestCheckoutStore((s) => s.groupId);
  const clearPendingIntent = useGuestCheckoutStore((s) => s.clearPendingIntent);

  const productSlug = searchParams.get('product') || storedSlug || '';
  const queryPlanId = searchParams.get('plan');
  const queryGroupId = searchParams.get('group');
  const queryMode = searchParams.get('mode');

  const activeMode = queryMode || intentMode || 'JOIN';
  const targetPlanId = queryPlanId ? Number(queryPlanId) : storedPlanId;
  const targetGroupId = queryGroupId ? Number(queryGroupId) : storedGroupId;

  const {
    data: product,
    isLoading: isProductLoading,
    isError: isProductError,
    error: productError,
    refetch: refetchProduct,
  } = useProductDetail(productSlug);

  const {
    data: currentUser,
    isLoading: isUserLoading,
    isError: isUserError,
  } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: fetchCurrentUser,
    retry: false,
  });

  const plans = useMemo(() => {
    const list = Array.isArray(product?.plans) ? product.plans : [];
    return list.filter((plan) => plan.is_active !== false);
  }, [product]);

  const selectedPlan = useMemo(() => {
    if (!plans.length) return null;
    if (targetPlanId) {
      return plans.find((p) => Number(p.id) === Number(targetPlanId)) || plans[0];
    }
    return plans[0];
  }, [plans, targetPlanId]);

  const selectedGroup = useMemo(() => {
    const groups = Array.isArray(selectedPlan?.groups) ? selectedPlan.groups : [];
    if (!groups.length) return null;
    if (targetGroupId) {
      return groups.find((g) => Number(g.id) === Number(targetGroupId)) || null;
    }
    return groups.find((g) => g.status === 'OPEN' && Number(g.remaining_slots ?? 0) > 0) || null;
  }, [selectedPlan, targetGroupId]);

  const accessType = selectedPlan?.access_type || product?.access_type || 'INVITE';
  const livePrice = Number(selectedPlan?.price_per_slot ?? 0);
  const walletBalance = Number(
    currentUser?.wallet_balance ?? currentUser?.balance ?? currentUser?.wallet?.balance ?? 0
  );
  const isWalletEnough = walletBalance >= livePrice;

  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [inviteEmail, setInviteEmail] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [formError, setFormError] = useState('');

  const activePaymentMethod =
    !isWalletEnough && paymentMethod === 'WALLET' ? 'BANK_TRANSFER' : paymentMethod;

  const checkoutMutation = useMutation({
    mutationFn: async (payload) => {
      const endpoint =
        activeMode === 'REQUEST' ? '/groups/request' : '/checkout';
      const response = await apiClient.post(endpoint, payload);
      return response?.data?.data ?? response?.data;
    },
    onSuccess: async (data) => {
      clearPendingIntent();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['product', productSlug] }),
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
      ]);

      const orderId =
        data?.order?.id ?? data?.order_id ?? data?.id ?? data?.data?.id;

      if (activePaymentMethod === 'BANK_TRANSFER') {
        navigate(orderId ? \`/payment/\${orderId}\` : '/orders');
      } else {
        navigate(orderId ? \`/dashboard/orders/\${orderId}\` : '/dashboard/orders');
      }
    },
    onError: (err) => {
      const status = err?.response?.status;
      if (status === 409) {
        const msg =
          err?.response?.data?.message ||
          'Slot pada grup ini baru saja penuh. Silakan pilih grup lain atau ajukan grup baru.';
        setFormError(msg);
        toast.error(msg);
        refetchProduct();
        return;
      }

      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Gagal memproses checkout. Silakan coba lagi.';
      setFormError(msg);
      toast.error(msg);
    },
  });`,
                annotations: [
                  {
                    label: 'isWalletEnough = walletBalance >= livePrice',
                    text: 'Bila saldo kurang, activePaymentMethod otomatis bertahan di BANK_TRANSFER dan opsi Saldo Dompet dinonaktifkan.',
                  },
                  {
                    label: 'if (status === 409) -> refetchProduct()',
                    text: 'Menangkap penolakan lockForUpdate dari CheckoutService backend saat kursi terakhir direbut peserta lain, lalu menyegarkan slot terbaru.',
                  },
                ],
              },
              {
                id: 'd2-42b-3',
                title: 'Validasi Submit, Idempotency UUID & Loading/Empty Guards',
                functionName: 'handleSubmit() & Guard States',
                overview:
                  'Memvalidasi sisa slot, format invite_email, kecukupan saldo, dan checkbox syarat refund sebelum memanggil checkoutMutation dengan crypto.randomUUID().',
                code: `  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!selectedPlan) {
      setFormError('Paket langganan tidak ditemukan.');
      return;
    }

    if (activeMode === 'JOIN') {
      if (!selectedGroup) {
        setFormError('Grup tidak ditemukan atau sudah tidak tersedia.');
        return;
      }
      if (Number(selectedGroup.remaining_slots ?? 0) <= 0) {
        setFormError('Slot grup sudah penuh. Silakan pilih grup lain atau request grup baru.');
        return;
      }
    }

    if (accessType === 'INVITE' && !isValidEmail(inviteEmail)) {
      setFormError('Masukkan format email undangan (invite_email) yang valid untuk akses INVITE.');
      return;
    }

    if (activePaymentMethod === 'WALLET' && !isWalletEnough) {
      setFormError('Saldo dompet tidak mencukupi untuk harga paket ini.');
      return;
    }

    if (!termsAccepted) {
      setFormError(
        'Centang persetujuan bahwa refund hanya masuk ke saldo dompet (tanpa withdraw) terlebih dahulu.'
      );
      return;
    }

    const payload = {
      product_slug: product.slug,
      plan_id: selectedPlan.id,
      payment_method: activePaymentMethod,
      terms_accepted: true,
      idempotency_key: crypto.randomUUID(),
    };

    if (activeMode === 'JOIN' && selectedGroup) {
      payload.group_id = selectedGroup.id;
    }

    if (accessType === 'INVITE') {
      payload.invite_email = inviteEmail.trim();
    }

    await checkoutMutation.mutateAsync(payload);
  };

  if (isProductLoading || isUserLoading) {
    return (
      <PageContainer className="space-y-6 py-6">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-xl lg:col-span-7" />
          <Skeleton className="h-80 rounded-xl lg:col-span-5" />
        </div>
      </PageContainer>
    );
  }

  if (!productSlug || isProductError || !product || !selectedPlan) {
    return (
      <PageContainer className="py-10">
        <EmptyState
          title="Data checkout tidak tersedia"
          description={
            productError?.response?.data?.message ||
            productError?.message ||
            'Pilih produk dan paket terlebih dahulu dari katalog sebelum melanjutkan checkout.'
          }
          action={
            <Button type="button" onClick={() => navigate('/catalog')}>
              Kembali ke Katalog
            </Button>
          }
        />
      </PageContainer>
    );
  }`,
                annotations: [
                  {
                    label: 'idempotency_key: crypto.randomUUID()',
                    text: 'Menghasilkan kunci unik per upaya checkout sehingga klik ganda atau gangguan jaringan tidak pernah memotong saldo dua kali di backend.',
                  },
                ],
              },
              {
                id: 'd2-42b-4',
                title: 'Render Form Checkout & Ringkasan Harga Live Server',
                functionName: 'return ( <PageContainer> ... )',
                overview:
                  'Menampilkan input email INVITE kondisional, pilihan Transfer Bank vs Saldo Dompet, checkbox kebijakan refund tanpa withdraw, serta ringkasan grup & total tagihan.',
                code: `  return (
    <PageContainer className="space-y-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {activeMode === 'REQUEST' ? 'Checkout Request Grup Baru' : 'Checkout & Reservasi Slot'}
          </h1>
          <p className="text-sm text-slate-600">
            Konfirmasi detail paket, email undangan, dan metode pembayaran sebelum slot dikunci.
          </p>
        </div>
        <Badge>{accessType}</Badge>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Form Detail & Pembayaran */}
        <div className="space-y-6 lg:col-span-7">
          {accessType === 'INVITE' ? (
            <Card className="space-y-3 border border-slate-200 p-5 shadow-none">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Email Undangan (Invite Email)
                </h2>
                <p className="text-xs text-slate-600">
                  Wajib diisi karena paket ini menggunakan metode akses INVITE.
                </p>
              </div>
              <Input
                type="email"
                required
                placeholder="contoh@email.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </Card>
          ) : null}

          <Card className="space-y-4 border border-slate-200 p-5 shadow-none">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Metode Pembayaran</h2>
              <p className="text-xs text-slate-600">
                Pilih salah satu metode pembayaran (tidak mendukung split payment).
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('BANK_TRANSFER')}
                className={cn(
                  'rounded-xl border p-4 text-left transition-colors',
                  activePaymentMethod === 'BANK_TRANSFER'
                    ? 'border-[#023E8A] bg-blue-50/40 ring-2 ring-[#023E8A]/15'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">
                    Transfer Bank Manual
                  </span>
                  {activePaymentMethod === 'BANK_TRANSFER' ? (
                    <CheckCircle2 className="h-4 w-4 text-[#023E8A]" />
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Lanjut ke instruksi transfer pada halaman pembayaran pesanan.
                </p>
              </button>

              <button
                type="button"
                disabled={!isWalletEnough}
                onClick={() => isWalletEnough && setPaymentMethod('WALLET')}
                className={cn(
                  'rounded-xl border p-4 text-left transition-colors',
                  !isWalletEnough
                    ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                    : activePaymentMethod === 'WALLET'
                    ? 'border-[#023E8A] bg-blue-50/40 ring-2 ring-[#023E8A]/15'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Wallet className="h-4 w-4 text-[#023E8A]" />
                    Saldo Dompet
                  </span>
                  {activePaymentMethod === 'WALLET' ? (
                    <CheckCircle2 className="h-4 w-4 text-[#023E8A]" />
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Saldo saat ini:{' '}
                  <span className="font-semibold tabular-nums text-slate-900">
                    {isUserError ? 'Tidak tersedia' : formatRupiah(walletBalance)}
                  </span>
                </p>
                {!isWalletEnough ? (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    Saldo kurang dari harga paket ({formatRupiah(livePrice)})
                  </p>
                ) : null}
              </button>
            </div>
          </Card>

          <Card className="space-y-3 border border-slate-200 p-5 shadow-none">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#023E8A]" />
              <div className="text-xs leading-relaxed text-slate-600">
                Pastikan data sudah sesuai. Jika terjadi pembatalan atau refund sesuai ketentuan,
                dana refund hanya dikreditkan ke saldo dompet di Barengan.id.
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 pt-1">
              <Checkbox
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
              />
              <span className="text-xs font-medium text-slate-800">
                Saya menyetujui kebijakan bahwa refund hanya masuk ke saldo dompet (tanpa withdraw)
              </span>
            </label>
          </Card>

          {formError ? (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{formError}</span>
            </div>
          ) : null}
        </div>

        {/* Kolom Kanan: Ringkasan Harga Terbaru dari Server */}
        <div className="lg:col-span-5">
          <Card className="space-y-4 border border-slate-200 p-5 shadow-none">
            <h2 className="text-base font-semibold text-slate-900">Ringkasan Pesanan</h2>

            <div className="space-y-2 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Produk</span>
                <span className="font-semibold text-slate-900">{product.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Paket</span>
                <span className="font-medium text-slate-800">
                  {selectedPlan.name || \`\${selectedPlan.duration_days} Hari\`}
                </span>
              </div>
              {activeMode === 'JOIN' && selectedGroup ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Grup</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-900">{selectedGroup.code}</span>
                      <StatusBadge status={selectedGroup.status} />
                    </div>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Sisa Slot</span>
                    <span className="font-semibold tabular-nums text-slate-900">
                      {selectedGroup.remaining_slots} slot
                    </span>
                  </div>
                  {selectedGroup.expires_at ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Batas Waktu Grup</span>
                      <Countdown targetTime={selectedGroup.expires_at} onExpire={() => refetchProduct()} />
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Mode</span>
                  <span className="font-medium text-slate-800">Request Grup Baru</span>
                </div>
              )}
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <span className="text-sm font-semibold text-slate-700">Total Tagihan (Server)</span>
              <span className="text-xl font-bold tabular-nums text-[#023E8A]">
                {formatRupiah(livePrice)}
              </span>
            </div>

            <Button
              type="submit"
              disabled={checkoutMutation.isPending}
              className="w-full"
            >
              {checkoutMutation.isPending ? 'Memproses...' : 'Konfirmasi & Lanjutkan'}
            </Button>
          </Card>
        </div>
      </form>
    </PageContainer>
  );
}`,
                annotations: [
                  {
                    label: 'disabled={!isWalletEnough} pada tombol Saldo Dompet',
                    text: 'Secara visual meredupkan opsi Saldo Dompet dan menampilkan selisih kekurangan saldo bila walletBalance < livePrice.',
                  },
                ],
              },
            ],
          },
        },
      ],
    },

    {
      id: 'bab-5-fe2-verifikasi',
      badge: 'Bab 5 • FE-2 (13:00–21:00 WITA)',
      role: 'FE2',
      taskId: 'FE2-02 • FE2-03',
      title: 'Frontend 2 (Lauren): Master CRUD Admin & Antrean Verifikasi FIFO',
      introParagraphs: [
        'Di sisi backpage admin (branch fe2-lauren), Lauren menuntaskan penyambungan halaman Master CRUD (Kategori, Produk, Paket, FAQ, dan Statistik Dashboard) ke REST API BE-1, lalu membangun layar Antrean Verifikasi Bukti Pembayaran FIFO dari API BE-2 lengkap dengan penampil gambar bukti privat via Blob URL.',
      ],
      terminalBlocks: null,
      transitionText:
        'Mari kita bedah dua file penting FE-2 di Hari 2: klien API multipart FormData untuk produk serta halaman antrean verifikasi FIFO admin:',
      steps: [
        {
          stepLabel: 'Langkah 5.1',
          stepTitle: 'Trik _method: PUT Upload Gambar & API Master CRUD (features/admin-master/api.js)',
          narrative:
            'Mengapa pembaruan produk yang membawa berkas gambar thumbnail di Laravel harus dikirim lewat POST dengan field tambahan _method: PUT di dalam FormData? Karena PHP tidak mem-parsing multipart/form-data secara native pada HTTP request PUT/PATCH. Modul api.js ini membungkus trik tersebut dengan rapi.',
          file: {
            id: 'd2-step-5-1-admin-master-api',
            role: 'FE2',
            taskId: 'FE2-02',
            path: 'frontend/src/features/admin-master/api.js',
            connectedWith:
              'apiClient (@/lib/apiClient), features/admin-master/hooks.js, routes/api/admin-master.php (POST /products/{product}), dan AdminProductFormPage.jsx',
            summary:
              'Lapisan komunikasi HTTP untuk seluruh Master CRUD Admin dan Dashboard yang otomatis beralih ke multipart FormData + _method: PUT ketika payload mengandung File/Blob gambar.',
            blocks: [
              {
                id: 'd2-51-1',
                title: 'Import apiClient & Helper Normalisasi Payload + FormData',
                functionName: 'unwrapCollection(), unwrapObject(), toProductFormData(), hasFilePayload()',
                overview:
                  'Menyediakan fungsi pembantu agar pemanggil selalu menerima array/object bersih serta mengubah payload menjadi FormData hanya bila terdapat berkas File/Blob.',
                code: `import apiClient from '@/lib/apiClient';

function unwrapCollection(res) {
  const payload = res?.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

function unwrapObject(res) {
  const payload = res?.data;
  if (payload && typeof payload === 'object' && payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return payload.data;
  }
  return payload || {};
}

function toProductFormData(payload = {}, extraFields = {}) {
  const formData = new FormData();
  const merged = { ...payload, ...extraFields };

  Object.entries(merged).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (value instanceof File || value instanceof Blob) {
      formData.append(key, value);
    } else if (typeof value === 'boolean') {
      formData.append(key, value ? '1' : '0');
    } else {
      formData.append(key, String(value));
    }
  });

  return formData;
}

function hasFilePayload(payload = {}) {
  return Object.values(payload).some(
    (val) => val instanceof File || val instanceof Blob
  );
}`,
                annotations: [
                  {
                    label: 'toProductFormData() boolean -> "1" / "0"',
                    text: 'Di dalam multipart FormData semua nilai terkirim sebagai string; boolean true/false diubah ke "1"/"0" agar lolos aturan validasi boolean Laravel.',
                  },
                ],
              },
              {
                id: 'd2-51-2',
                title: 'Dashboard, Categories & Trik POST _method: PUT Produk',
                functionName: 'fetchDashboardSummary(), Categories & Products API',
                overview:
                  'Mengirim PUT biasa bila edit produk tanpa gambar, atau membungkus FormData dengan _method: PUT lewat POST ketika ada file thumbnail baru.',
                code: `// --- Dashboard Summary ---
export async function fetchDashboardSummary() {
  const res = await apiClient.get('/admin/dashboard');
  return unwrapObject(res);
}

// --- Categories ---
export async function fetchAdminCategories(params = {}) {
  const res = await apiClient.get('/admin/categories', { params });
  return unwrapCollection(res);
}

export async function createAdminCategory(payload) {
  const res = await apiClient.post('/admin/categories', payload);
  return unwrapObject(res);
}

export async function updateAdminCategory(id, payload) {
  const res = await apiClient.put(\`/admin/categories/\${id}\`, payload);
  return unwrapObject(res);
}

export async function deleteAdminCategory(id) {
  const res = await apiClient.delete(\`/admin/categories/\${id}\`);
  return unwrapObject(res);
}

// --- Products ---
export async function fetchAdminProducts(params = {}) {
  const res = await apiClient.get('/admin/products', { params });
  return unwrapCollection(res);
}

export async function createAdminProduct(payload) {
  const body = hasFilePayload(payload) ? toProductFormData(payload) : payload;
  const res = await apiClient.post('/admin/products', body);
  return unwrapObject(res);
}

export async function updateAdminProduct(id, payload) {
  if (hasFilePayload(payload)) {
    const formData = toProductFormData(payload, { _method: 'PUT' });
    const res = await apiClient.post(\`/admin/products/\${id}\`, formData);
    return unwrapObject(res);
  }
  const res = await apiClient.put(\`/admin/products/\${id}\`, payload);
  return unwrapObject(res);
}

export async function publishAdminProduct(id) {
  const res = await apiClient.put(\`/admin/products/\${id}\`, {
    publish_status: 'PUBLISHED',
  });
  return unwrapObject(res);
}

export async function deleteAdminProduct(id) {
  const res = await apiClient.delete(\`/admin/products/\${id}\`);
  return unwrapObject(res);
}`,
                annotations: [
                  {
                    label: "if (hasFilePayload(payload)) -> apiClient.post(..., { _method: 'PUT' })",
                    text: 'Solusi standar Laravel untuk upload file saat update: dikirim via POST dengan method spoofing _method=PUT yang dipetakan di routes/api/admin-master.php.',
                  },
                ],
              },
              {
                id: 'd2-51-3',
                title: 'Endpoints CRUD Plans & FAQs',
                functionName: 'Plans & FAQs API',
                overview:
                  'Menyediakan fungsi fetch, create, update, dan delete untuk master paket langganan (Plans) serta FAQ.',
                code: `// --- Plans ---
export async function fetchAdminPlans(params = {}) {
  const res = await apiClient.get('/admin/plans', { params });
  return unwrapCollection(res);
}

export async function createAdminPlan(payload) {
  const res = await apiClient.post('/admin/plans', payload);
  return unwrapObject(res);
}

export async function updateAdminPlan(id, payload) {
  const res = await apiClient.put(\`/admin/plans/\${id}\`, payload);
  return unwrapObject(res);
}

export async function deleteAdminPlan(id) {
  const res = await apiClient.delete(\`/admin/plans/\${id}\`);
  return unwrapObject(res);
}

// --- FAQs ---
export async function fetchAdminFaqs(params = {}) {
  const res = await apiClient.get('/admin/faqs', { params });
  return unwrapCollection(res);
}

export async function createAdminFaq(payload) {
  const res = await apiClient.post('/admin/faqs', payload);
  return unwrapObject(res);
}

export async function updateAdminFaq(id, payload) {
  const res = await apiClient.put(\`/admin/faqs/\${id}\`, payload);
  return unwrapObject(res);
}

export async function deleteAdminFaq(id) {
  const res = await apiClient.delete(\`/admin/faqs/\${id}\`);
  return unwrapObject(res);
}`,
                annotations: [
                  {
                    label: 'Konsistensi CRUD RESTful',
                    text: 'Seluruh method memanggil apiClient agar Bearer token Sanctum dan interceptor error terpasang otomatis.',
                  },
                ],
              },
            ],
          },
        },
        {
          stepLabel: 'Langkah 5.2',
          stepTitle: 'Antrean Verifikasi FIFO, Preview Blob Privat & Badge Duplikat (AdminVerificationPage.jsx)',
          narrative:
            'Karena bukti transfer disimpan di folder private Laravel, tag <img src> biasa tidak bisa membukanya tanpa header Bearer token. Lauren memuat gambar lewat Axios responseType: blob (fetchPrivateProofImageBlobUrl), menampilkan badge merah DUPLICATE_HASH jika sidik jari SHA-256 struk kembar, menyediakan modal Approve & Reject (termasuk opsi uang kurang sudah masuk rekening), serta menampilkan banner 403 Forbidden jika admin mencoba menyetujui ordernya sendiri.',
          file: {
            id: 'd2-step-5-2-admin-verification',
            role: 'FE2',
            taskId: 'FE2-03',
            path: 'frontend/src/pages/admin/AdminVerificationPage.jsx',
            connectedWith:
              'features/admin-verification/hooks & api (fetchPrivateProofImageBlobUrl), UI Modal/Alert/StatusBadge, dan VerificationController (BE-2)',
            summary:
              'Halaman antrean verifikasi order FIFO bagi Admin dengan streaming Blob URL gambar privat yang di-revoke saat tutup, badge peringatan DUPLICATE_HASH, serta penanganan 403 self-approve.',
            blocks: [
              {
                id: 'd2-52-1',
                title: 'Import UI, Hooks Verifikasi & Helper Sortir Tenggat FIFO',
                functionName: 'Imports, REJECT_REASON_OPTIONS, formatRupiah() & getDeadlineTimestamp()',
                overview:
                  'Mengimpor komponen UI Leader, hook antrean verifikasi, fetcher Blob privat, serta helper pengurut tenggat grup/hold terdekat.',
                code: `import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Card, { CardBody } from '@/components/ui/Card';
import FormField from '@/components/ui/FormField';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Select from '@/components/ui/Select';
import StatusBadge from '@/components/ui/StatusBadge';
import {
  useOrderVerificationQueue,
  useApproveOrderVerification,
  useRejectOrderVerification,
} from '@/features/admin-verification/hooks';
import { fetchPrivateProofImageBlobUrl } from '@/features/admin-verification/api';

const REJECT_REASON_OPTIONS = [
  { value: 'Foto Buram', label: 'Foto Buram' },
  { value: 'Rekening Salah', label: 'Rekening Salah' },
  { value: 'Nominal Kurang', label: 'Nominal Kurang' },
  { value: 'Bukti Tidak Valid', label: 'Bukti Tidak Valid' },
];

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function getDeadlineTimestamp(item) {
  const rawDate =
    item?.deadline_at ||
    item?.hold_expires_at ||
    item?.expires_at ||
    item?.group?.deadline_at ||
    item?.created_at ||
    null;
  if (!rawDate) return Number.MAX_SAFE_INTEGER;
  const ts = new Date(rawDate).getTime();
  return Number.isNaN(ts) ? Number.MAX_SAFE_INTEGER : ts;
}

function formatDeadline(item) {
  const rawDate =
    item?.deadline_at ||
    item?.hold_expires_at ||
    item?.expires_at ||
    item?.group?.deadline_at ||
    null;
  if (!rawDate) return '-';
  const dateObj = new Date(rawDate);
  if (Number.isNaN(dateObj.getTime())) return String(rawDate);
  return dateObj.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}`,
                annotations: [
                  {
                    label: 'fetchPrivateProofImageBlobUrl',
                    text: 'Fungsi di features/admin-verification/api.js yang memanggil GET /admin/proofs/{id}/image dengan responseType: "blob" dan mengembalikan URL.createObjectURL(blob).',
                  },
                ],
              },
              {
                id: 'd2-52-2',
                title: 'State Queue, Pencarian FIFO, Preview Blob Cleanup & Handlers Approve/Reject',
                functionName: 'AdminVerificationPage() — State, Preview Blob & Mutasi',
                overview:
                  'Mengelola pencarian/sortir FIFO, membersihkan ObjectURL gambar privat agar tidak bocor di memori, serta menangkap status HTTP 403 self-approve ke banner Alert merah.',
                code: `export default function AdminVerificationPage() {
  const { data: verifications = [], isLoading } = useOrderVerificationQueue();
  const approveMutation = useApproveOrderVerification();
  const rejectMutation = useRejectOrderVerification();

  const [forbiddenAlert, setForbiddenAlert] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal Preview Bukti Privat (Blob URL)
  const [previewItem, setPreviewItem] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState('');

  // Modal Approve
  const [approveTarget, setApproveTarget] = useState(null);
  const [amountReceived, setAmountReceived] = useState('');

  // Modal Reject
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('Foto Buram');
  const [moneyAlreadyReceived, setMoneyAlreadyReceived] = useState(false);
  const [rejectAmountReceived, setRejectAmountReceived] = useState('');
  const [rejectNote, setRejectNote] = useState('');

  const sortedQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = verifications.filter((item) => {
      if (!q) return true;
      const orderCode = String(item.order_code || item.order?.code || item.id || '').toLowerCase();
      const userName = String(item.user?.name || item.customer_name || '').toLowerCase();
      const groupName = String(item.group?.name || item.plan?.name || '').toLowerCase();
      return orderCode.includes(q) || userName.includes(q) || groupName.includes(q);
    });

    return [...filtered].sort(
      (a, b) => getDeadlineTimestamp(a) - getDeadlineTimestamp(b)
    );
  }, [verifications, searchQuery]);

  function clearPreviewObjectUrl(urlToRevoke) {
    if (urlToRevoke) {
      URL.revokeObjectURL(urlToRevoke);
    }
  }

  useEffect(() => {
    return () => {
      clearPreviewObjectUrl(previewUrl);
    };
  }, [previewUrl]);

  async function handleOpenPreview(item) {
    setForbiddenAlert('');
    setPreviewError('');
    setPreviewItem(item);
    setIsLoadingPreview(true);

    clearPreviewObjectUrl(previewUrl);
    setPreviewUrl('');

    try {
      const proofId = item.proof_id || item.payment_proof_id || item.id;
      const customEndpoint =
        item.proof_image_endpoint || item.image_endpoint || '';
      const objectUrl = await fetchPrivateProofImageBlobUrl(
        proofId,
        customEndpoint
      );
      setPreviewUrl(objectUrl);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 403) {
        const msg =
          err?.response?.data?.message ||
          'Akses ditolak (403 Forbidden): Anda tidak diizinkan mengakses bukti order milik sendiri.';
        setForbiddenAlert(msg);
        setPreviewError(msg);
      } else {
        setPreviewError(
          err?.response?.data?.message ||
            'Gagal memuat gambar bukti transfer privat.'
        );
      }
    } finally {
      setIsLoadingPreview(false);
    }
  }

  function handleClosePreview() {
    clearPreviewObjectUrl(previewUrl);
    setPreviewUrl('');
    setPreviewItem(null);
    setPreviewError('');
    setIsLoadingPreview(false);
  }

  function handleOpenApprove(item) {
    setForbiddenAlert('');
    const expected = Number(
      item.amount_expected ?? item.expected_amount ?? item.amount ?? 0
    );
    setApproveTarget(item);
    setAmountReceived(String(expected));
  }

  function handleCloseApprove() {
    setApproveTarget(null);
    setAmountReceived('');
  }

  async function handleSubmitApprove(event) {
    event.preventDefault();
    if (!approveTarget) return;

    const numericAmount = Number(amountReceived);
    if (Number.isNaN(numericAmount) || numericAmount < 0) return;

    try {
      await approveMutation.mutateAsync({
        id: approveTarget.id,
        payload: {
          amount_received: numericAmount,
        },
      });
      handleCloseApprove();
    } catch (err) {
      if (err?.response?.status === 403) {
        setForbiddenAlert(
          err?.response?.data?.message ||
            '403 Forbidden: Admin tidak diperbolehkan memverifikasi ordernya sendiri.'
        );
        handleCloseApprove();
      }
    }
  }

  function handleOpenReject(item) {
    setForbiddenAlert('');
    setRejectTarget(item);
    setRejectReason('Foto Buram');
    setMoneyAlreadyReceived(false);
    setRejectAmountReceived('');
    setRejectNote('');
  }

  function handleCloseReject() {
    setRejectTarget(null);
    setRejectReason('Foto Buram');
    setMoneyAlreadyReceived(false);
    setRejectAmountReceived('');
    setRejectNote('');
  }

  async function handleSubmitReject(event) {
    event.preventDefault();
    if (!rejectTarget) return;

    const numericReceived = moneyAlreadyReceived
      ? Number(rejectAmountReceived)
      : 0;
    if (
      moneyAlreadyReceived &&
      (Number.isNaN(numericReceived) || numericReceived <= 0)
    ) {
      return;
    }

    try {
      const payload = {
        rejection_reason: rejectReason,
        reason: rejectReason,
        amount_received: numericReceived,
        money_already_received: Boolean(moneyAlreadyReceived),
      };
      if (rejectNote.trim()) {
        payload.note = rejectNote.trim();
      }

      await rejectMutation.mutateAsync({
        id: rejectTarget.id,
        payload,
      });
      handleCloseReject();
    } catch (err) {
      if (err?.response?.status === 403) {
        setForbiddenAlert(
          err?.response?.data?.message ||
            '403 Forbidden: Admin tidak diperbolehkan memverifikasi ordernya sendiri.'
        );
        handleCloseReject();
      }
    }
  }`,
                annotations: [
                  {
                    label: 'URL.revokeObjectURL(urlToRevoke) di cleanup useEffect & handleClosePreview',
                    text: 'Mencegah kebocoran memori browser ketika admin membuka-tutup banyak gambar bukti Blob URL.',
                  },
                  {
                    label: 'if (err?.response?.status === 403) -> setForbiddenAlert(...)',
                    text: 'Sinkron dengan aturan VerificationService BE-2: memunculkan Alert merah 403 Forbidden jika admin mencoba memverifikasi pesanannya sendiri.',
                  },
                ],
              },
              {
                id: 'd2-52-3',
                title: 'Render Tabel Antrean FIFO, Badge DUPLICATE_HASH & 3 Modal Aksi',
                functionName: 'return ( <div className="space-y-6"> ... )',
                overview:
                  'Menampilkan tabel antrean berurutan, tautan ke Antrean Top-Up Saldo, badge merah DUPLICATE_HASH, serta Modal Preview Blob, Modal Approve, dan Modal Reject.',
                code: `  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Antrean Verifikasi Pembayaran Order (FIFO)
          </h1>
          <p className="text-sm text-slate-500">
            Diproses berurutan berdasarkan tenggat grup atau hold terdekat.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Link
            to="/admin/topup-verifications"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#023E8A] hover:bg-slate-50"
          >
            Antrean Top-Up Saldo
          </Link>
          <div className="w-full sm:w-72">
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari kode order, user, atau grup..."
            />
          </div>
        </div>
      </div>

      {forbiddenAlert && (
        <Alert variant="danger" title="403 Forbidden">
          {forbiddenAlert}
        </Alert>
      )}

      <Card className="shadow-none">
        <CardBody>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">Urutan / Tenggat</th>
                  <th className="px-3 py-2.5">Order & User</th>
                  <th className="px-3 py-2.5">Nominal Diharapkan</th>
                  <th className="px-3 py-2.5">Status & Hash</th>
                  <th className="px-3 py-2.5">Bukti</th>
                  <th className="px-3 py-2.5 text-right">Keputusan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-slate-500">
                      Memuat antrean verifikasi order...
                    </td>
                  </tr>
                ) : sortedQueue.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-slate-500">
                      Tidak ada antrean verifikasi order saat ini.
                    </td>
                  </tr>
                ) : (
                  sortedQueue.map((item, idx) => {
                    const expectedAmount = Number(
                      item.amount_expected ?? item.expected_amount ?? item.amount ?? 0
                    );
                    const isDuplicateHash = Boolean(item.is_duplicate_hash);
                    const statusVal = item.status || 'PENDING';

                    return (
                      <tr key={item.id} className="align-top hover:bg-slate-50/80">
                        <td className="px-3 py-3 whitespace-nowrap">
                          <p className="font-semibold text-slate-900">#{idx + 1}</p>
                          <p className="text-xs text-slate-500">{formatDeadline(item)}</p>
                        </td>

                        <td className="px-3 py-3">
                          <p className="font-medium text-slate-900">
                            {item.order_code || item.order?.code || \`Order #\${item.id}\`}
                          </p>
                          <p className="text-xs text-slate-600">
                            {item.user?.name || item.customer_name || '-'}
                          </p>
                          {(item.group?.name || item.plan?.name) && (
                            <p className="text-xs text-slate-500">
                              {item.group?.name || item.plan?.name}
                            </p>
                          )}
                        </td>

                        <td className="px-3 py-3 whitespace-nowrap font-medium text-slate-900">
                          {formatRupiah(expectedAmount)}
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <StatusBadge status={statusVal} />
                            {isDuplicateHash && (
                              <span className="inline-flex items-center rounded-md bg-rose-600 px-2 py-0.5 text-xs font-bold tracking-wide text-white">
                                DUPLICATE_HASH
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-3 py-3 whitespace-nowrap">
                          <Button
                            type="button"
                            variant="secondary"
                            className="shadow-none"
                            onClick={() => handleOpenPreview(item)}
                          >
                            Lihat Bukti
                          </Button>
                        </td>

                        <td className="px-3 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              type="button"
                              className="shadow-none"
                              onClick={() => handleOpenApprove(item)}
                            >
                              Approve
                            </Button>
                            <Button
                              type="button"
                              variant="danger"
                              className="shadow-none"
                              onClick={() => handleOpenReject(item)}
                            >
                              Reject
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      {/* Modal Preview Gambar Bukti Privat */}
      <Modal
        isOpen={Boolean(previewItem)}
        onClose={handleClosePreview}
        title={
          previewItem
            ? \`Preview Bukti Transfer — \${previewItem.order_code || \`Order #\${previewItem.id}\`}\`
            : 'Preview Bukti Transfer'
        }
      >
        <div className="space-y-4">
          {previewItem?.is_duplicate_hash && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 p-3">
              <span className="inline-flex items-center rounded-md bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
                DUPLICATE_HASH
              </span>
              <p className="text-xs font-medium text-rose-800">
                Hash file bukti ini terdeteksi identik dengan unggahan sebelumnya.
              </p>
            </div>
          )}

          {isLoadingPreview ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Memuat gambar bukti transfer privat...
            </p>
          ) : previewError ? (
            <Alert variant="danger" title="Gagal Memuat Bukti">
              {previewError}
            </Alert>
          ) : previewUrl ? (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <img
                src={previewUrl}
                alt="Bukti Transfer Order"
                className="max-h-[420px] w-full object-contain"
              />
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button
              type="button"
              variant="secondary"
              className="shadow-none"
              onClick={handleClosePreview}
            >
              Tutup Preview
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal Approve */}
      <Modal
        isOpen={Boolean(approveTarget)}
        onClose={handleCloseApprove}
        title="Approve Pembayaran Order"
      >
        <form onSubmit={handleSubmitApprove} className="space-y-4">
          <p className="text-xs text-slate-600">
            Nominal diharapkan:{' '}
            <span className="font-semibold text-slate-900">
              {formatRupiah(
                approveTarget?.amount_expected ??
                  approveTarget?.expected_amount ??
                  approveTarget?.amount ??
                  0
              )}
            </span>
            . Jika nominal diterima lebih akan otomatis masuk saldo, atau jika kurang akan dicatat sebagai PAYMENT_CREDIT.
          </p>

          <FormField label="Nominal Diterima (amount_received)">
            <Input
              type="number"
              min={0}
              value={amountReceived}
              onChange={(event) => setAmountReceived(event.target.value)}
              required
            />
          </FormField>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              className="shadow-none"
              onClick={handleCloseApprove}
            >
              Batal
            </Button>
            <Button
              type="submit"
              className="shadow-none"
              disabled={approveMutation.isPending}
            >
              {approveMutation.isPending ? 'Memproses...' : 'Konfirmasi Approve'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Reject */}
      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={handleCloseReject}
        title="Reject Bukti Pembayaran Order"
      >
        <form onSubmit={handleSubmitReject} className="space-y-4">
          <FormField label="Alasan Penolakan Baku">
            <Select
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
              options={REJECT_REASON_OPTIONS}
            />
          </FormField>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(moneyAlreadyReceived)}
              onChange={(event) => {
                const checked = event.target.checked;
                setMoneyAlreadyReceived(checked);
                if (!checked) {
                  setRejectAmountReceived('');
                }
              }}
              className="h-4 w-4 rounded border-slate-300 text-[#023E8A] focus:ring-[#023E8A]"
            />
            <span>Uang kurang telanjur masuk rekening?</span>
          </label>

          {moneyAlreadyReceived && (
            <FormField
              label="Nominal Masuk Rekening (Rp)"
              hint="Nominal ini akan dicatat ke saldo customer sebagai PAYMENT_CREDIT."
            >
              <Input
                type="number"
                min="1"
                step="1"
                required
                value={rejectAmountReceived}
                onChange={(event) => setRejectAmountReceived(event.target.value)}
                placeholder="Contoh: 20000"
              />
            </FormField>
          )}

          <FormField label="Catatan Admin (Opsional)">
            <Input
              value={rejectNote}
              onChange={(event) => setRejectNote(event.target.value)}
              placeholder="Contoh: Transfer masuk Rp 20.000, kurang Rp 5.000."
            />
          </FormField>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              className="shadow-none"
              onClick={handleCloseReject}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="danger"
              className="shadow-none"
              disabled={rejectMutation.isPending}
            >
              {rejectMutation.isPending ? 'Menolak...' : 'Konfirmasi Reject'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}`,
                annotations: [
                  {
                    label: 'Badge merah DUPLICATE_HASH & checkbox moneyAlreadyReceived',
                    text: 'Membantu admin mendeteksi bukti transfer duplikat secara visual dan tetap mengkreditkan dana kurang bayar ke saldo customer jika telanjur masuk rekening.',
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
    id: 'bab-6-penutup',
    badge: 'Penutup Hari 2 • Merge ke dev',
    title: 'Penutup Hari 2: Seluruh Core API, Checkout Lock & Halaman Utama Menyatu di dev',
    narrative:
      'Pada penghujung Hari 2, seluruh mesin utama Barengan.id sudah tersambung end-to-end di branch dev: katalog publik membaca slot real-time, admin bisa mengelola master data & memverifikasi antrean bukti privat FIFO, sementara pembeli dapat memilih grup, melewati pencegatan guest, dan melakukan checkout atomik anti-race-condition. Tim kini siap melangkah ke Hari 3 untuk menuntaskan Credential Vault AES-256, RefundService, 7 Cron Scheduler 1 menit, dan 2 Modul AI.',
    branchesSummary: [
      {
        role: 'BE1',
        branch: 'be1-seputra',
        prTarget: 'Merged → dev',
        deliverable: 'Public Catalog API (CatalogService + Resources) & Admin Master CRUD + Dashboard',
      },
      {
        role: 'BE2',
        branch: 'be2-lesmana',
        prTarget: 'Merged → dev',
        deliverable: 'GroupLifecycleService, CheckoutService (FOR UPDATE), VerificationService (SHA-256), WalletService',
      },
      {
        role: 'LEADER',
        branch: 'dev',
        prTarget: 'Direct / Review',
        deliverable: 'Review seluruh PR ke dev + Infrastruktur LlmAiClient & FakeAiClient (L-04)',
      },
      {
        role: 'FE1',
        branch: 'fe1-dina',
        prTarget: 'Merged → dev',
        deliverable: 'ProductDetailPage (DynamicSeo + Polling 15s), useGuestCheckoutStore & CheckoutPage',
      },
      {
        role: 'FE2',
        branch: 'fe2-lauren',
        prTarget: 'Merged → dev',
        deliverable: 'Master CRUD Hooks (FormData _method: PUT) & AdminVerificationPage (Blob + DUPLICATE_HASH)',
      },
    ],
    syncCommand: `# Sinkronisasi penutup Hari 2 setelah seluruh PR di-merge ke branch dev
git checkout dev
git pull origin dev
cd backend && php artisan migrate:fresh --seed
cd ../frontend && npm run build`,
  },
};
