/**
 * Data Task Lengkap untuk Role: BE-1 (Backend Developer 1)
 * Fokus: Auth Sanctum, Master Data, Public Catalog, Complaints (Rebalance), AuditLog, AdminDashboard
 */
window.BARENGAN_TASKS = window.BARENGAN_TASKS || {};

window.BARENGAN_TASKS.BE1 = [
  {
    id: "BE1-01",
    role: "BE1",
    phase: "Hari 1 — Fondasi, Migrations & Models Master",
    dayIndex: 1,
    startAt: "2026-11-28T14:00:00+08:00",
    deadline: "2026-11-28T18:00:00+08:00",
    title: "Terima Undangan Collaborator, Clone Repo Pusat & Buat Branch be1-seputra",
    summary: "Menerima undangan Collaborator, melakukan clone repo pusat, menyambungkan MySQL lokal, lalu membuat file migration, Eloquent Model beserta relasinya, dan seeder untuk 6 tabel milik BE-1 di branch be1-seputra.",
    dependsOn: [
      { taskId: "L-03", owner: "LEADER", label: "Tunggu Leader merilis Base Laravel + docs/erd.md di branch dev (tag v0.1.0-base)" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/database/migrations/2026_12_01_000001_create_audit_logs_table.php",
        action: "CREATE",
        mustContain: [
          "id, user_id (FK nullable ke users), action (varchar 100), entity_type (varchar 100), entity_id (varchar 50)",
          "old_values (json nullable), new_values (json nullable), reason (text nullable), ip_address (varchar 45 nullable), created_at",
          "Index pada (entity_type, entity_id) dan user_id"
        ]
      },
      {
        path: "backend/database/migrations/2026_12_01_000002_create_categories_table.php",
        action: "CREATE",
        mustContain: [
          "id, name (varchar 100), slug (varchar 120 unique), icon (varchar 100 nullable), timestamps"
        ]
      },
      {
        path: "backend/database/migrations/2026_12_01_000003_create_products_table.php",
        action: "CREATE",
        mustContain: [
          "id, category_id (FK ke categories), name, slug (unique), thumbnail_path (nullable)",
          "short_description, description (longText), usage_guide (longText nullable)",
          "publish_status ENUM/varchar ('DRAFT', 'PUBLISHED') default 'DRAFT'",
          "meta_title, meta_description, reviewed_by (FK nullable ke users), softDeletes() & timestamps"
        ]
      },
      {
        path: "backend/database/migrations/2026_12_01_000004_create_plans_table.php",
        action: "CREATE",
        mustContain: [
          "id, product_id (FK ke products cascade), name (misal '1 Bulan'), duration_days (int), capacity (int), price_per_slot (decimal 12,2 unsigned)",
          "open_duration_hours (int default 72), access_type ('INVITE' | 'SHARED_LOGIN'), is_active (boolean default true), timestamps"
        ]
      },
      {
        path: "backend/database/migrations/2026_12_01_000005_create_faqs_table.php",
        action: "CREATE",
        mustContain: [
          "id, product_id (FK nullable ke products — null artinya FAQ kebijakan umum platform), question, answer (text), sort_order (int default 0), timestamps"
        ]
      },
      {
        path: "backend/database/migrations/2026_12_01_000012_create_complaints_table.php",
        action: "CREATE",
        mustContain: [
          "id, user_id (FK ke users), order_id (unsignedBigInteger — FK ditambah atau pakai index ke orders sesuai urutan 000012), group_id (unsignedBigInteger)",
          "subject (varchar 150), description (text), status ('OPEN','IN_PROGRESS','RESOLVED','CLOSED') default 'OPEN'",
          "admin_reply (text nullable), resolved_by (FK nullable ke users), resolved_at (timestamp nullable), timestamps"
        ]
      },
      {
        path: "backend/app/Models/Category.php, Product.php, Plan.php, Faq.php, Complaint.php, AuditLog.php",
        action: "CREATE",
        mustContain: [
          "Category hasMany Product; Product belongsTo Category, hasMany Plan, hasMany Faq",
          "Plan belongsTo Product, hasMany Group; Complaint belongsTo User, Order, Group",
          "Product & Plan wajib memakai casts() Laravel 12 untuk enum AccessType & ProductStatus"
        ]
      },
      {
        path: "backend/database/seeders/CategorySeeder.php & ProductPlanFaqSeeder.php",
        action: "CREATE",
        mustContain: [
          "Minimal 4 kategori (Desain, Streaming, Musik, AI Productivity)",
          "Minimal 4 produk PUBLISHED: Canva Pro Team (INVITE, 5 slot), Spotify Family (INVITE, 6 slot), Netflix UHD (SHARED_LOGIN, 4 slot), CapCut Pro (SHARED_LOGIN, 4 slot) + FAQ resmi"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Terima Undangan Collaborator, Clone Repo Pusat & Buat Branch be1-seputra",
        explanation: "Terima undangan Collaborator di GitHub Notifications lalu langsung clone repo pusat dan buat branch tetap be1-seputra. Panduan lengkap beserta screenshot tersedia di halaman ./tutorial1.html.",
        code: "git clone https://github.com/sumestawsome/barengan.id.git\ncd barengan.id\ngit checkout -b be1-seputra"
      },
      {
        step: 2,
        heading: "Setup Backend Lokal (.env & MySQL)",
        explanation: "Masuk ke folder backend, salin .env.example ke .env, isi nama database MySQL lokalmu (misal barengan_db), lalu jalankan composer install.",
        code: "cd backend\ncp .env.example .env\ncomposer install\nphp artisan key:generate"
      },
      {
        step: 3,
        heading: "Buat 6 Migration Sesuai Nomor Urut docs/erd.md",
        explanation: "Perhatikan nomor timestamp pada nama file migration (000001 s/d 000005, dan 000012 untuk complaints karena complaints mereferensi orders milik BE-2). Jangan sampai salah urutan!",
        code: "# Buat file migration dengan nama persis seperti daftar file di atas\n# Pastikan create_complaints_table memakai nomor 2026_12_01_000012 agar jalan SETELAH tabel orders (000007) dibuat BE-2!"
      },
      {
        step: 4,
        heading: "Uji Migration & Seeder di Database Lokal",
        explanation: "Jalankan migrasi. Catatan: Untuk complaints yang memakai FK ke orders sementara BE-2 belum merge, pakai unsignedBigInteger dulu atau tes setelah merge PR BE2-01.",
        code: "php artisan migrate:fresh --seed"
      }
    ],
    githubDeliverable: {
      branch: "be1-seputra",
      prTarget: "dev",
      commitExample: "feat(be1): add master, complaints, audit_logs migrations, models, and seeders",
      definitionOfDone: [
        "Seluruh 6 migration dan 6 Model milik BE-1 lengkap dengan relasi Eloquent",
        "CategorySeeder dan ProductPlanFaqSeeder berhasil mengisi data produk INVITE & SHARED_LOGIN",
        "Tidak ada perubahan pada file [SHARED-LOCKED]"
      ]
    },
    antiMistake: [
      "DILARANG mengedit DatabaseSeeder.php atau create_users_table.php!",
      "Nomor urut migration create_complaints_table WAJIB lebih besar dari create_orders_table milik BE-2."
    ]
  },
  {
    id: "BE1-02",
    role: "BE1",
    phase: "Hari 1 — Auth Sanctum, Role Middleware & AuditLogger",
    dayIndex: 1,
    startAt: "2026-11-28T18:00:00+08:00",
    deadline: "2026-11-28T22:00:00+08:00",
    title: "Implementasi Auth API (Sanctum), EnsureRole Middleware & DatabaseAuditLogger",
    summary: "Membangun autentikasi Bearer Token (Register, Login, Me, Logout), middleware otorisasi role customer/admin, dan implementasi nyata interface AuditLogger.",
    dependsOn: [
      { taskId: "BE1-01", owner: "BE1", label: "Migration & Model BE-1 selesai" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/app/Http/Controllers/Api/Auth/AuthController.php",
        action: "CREATE",
        mustContain: [
          "register(): validasi nama, email unik, password min 8, role paksa 'customer' (cegah privilege escalation!), return token + UserResource",
          "login(): cek Hash::check, buat token Sanctum personal_access_tokens, return token + UserResource",
          "me(): return UserResource user yang sedang login (termasuk balance terkini)",
          "logout(): hapus currentAccessToken()->delete()"
        ]
      },
      {
        path: "backend/app/Http/Requests/Auth/RegisterRequest.php & LoginRequest.php & UserResource.php",
        action: "CREATE",
        mustContain: [
          "UserResource mengembalikan: id, name, email, role, balance, created_at (jangan pernah expose password!)"
        ]
      },
      {
        path: "backend/app/Http/Middleware/EnsureRole.php",
        action: "CREATE",
        mustContain: [
          "handle($request, Closure $next, string $role): cek $request->user()->role->value === $role, jika bukan lempar JSON 403 Forbidden"
        ]
      },
      {
        path: "backend/app/Services/Audit/DatabaseAuditLogger.php & MasterServiceProvider.php",
        action: "CREATE",
        mustContain: [
          "Implementasi interface Contracts/AuditLogger: menyimpan ke tabel audit_logs plus request()->ip()",
          "Bind AuditLogger::class -> DatabaseAuditLogger::class di ServiceProvider"
        ]
      },
      {
        path: "backend/routes/api/auth.php",
        action: "EDIT",
        mustContain: [
          "POST /auth/register, POST /auth/login (public)",
          "GET /auth/me, POST /auth/logout (middleware auth:sanctum)"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Tulis AuthController & Requests",
        explanation: "Saat register, JANGAN pernah mengambil field 'role' dari input request user. Hardcode role = UserRole::CUSTOMER agar tidak ada hacker mendaftar sebagai admin.",
        code: "$user = User::create([\n  'name' => $request->name,\n  'email' => $request->email,\n  'password' => Hash::make($request->password),\n  'role' => UserRole::CUSTOMER,\n  'balance' => 0,\n]);"
      },
      {
        step: 2,
        heading: "Implementasi DatabaseAuditLogger",
        explanation: "Timpa stub AuditLogger dengan class nyata yang menulis ke model AuditLog. Ini akan langsung dipakai oleh BE-2 saat verifikasi pembayaran dan pembatalan grup.",
        code: "AuditLog::create([\n  'user_id' => $adminId,\n  'action' => $action,\n  'entity_type' => $entityType,\n  'entity_id' => (string) $entityId,\n  'old_values' => $old,\n  'new_values' => $new,\n  'reason' => $reason,\n  'ip_address' => request()?->ip(),\n]);"
      },
      {
        step: 3,
        heading: "Tes via Postman & Buka PR #1 ke dev",
        explanation: "Uji register, login (simpan token), akses /me pakai Bearer token, dan cek error 401 jika tanpa token. Jika aman, push & buka PR #1 ke branch dev.",
        code: "git add .\ngit commit -m \"feat(be1): implement sanctum auth, EnsureRole middleware, and DatabaseAuditLogger\"\ngit push -u origin be1-seputra"
      }
    ],
    githubDeliverable: {
      branch: "be1-seputra",
      prTarget: "dev",
      commitExample: "feat(be1): implement sanctum auth, EnsureRole middleware, and DatabaseAuditLogger",
      definitionOfDone: [
        "Register, Login, Me, Logout berjalan sukses di Postman dengan format ApiResponse",
        "Customer yang mengakses route admin ditolak dengan HTTP 403 JSON",
        "PR #1 sudah dibuka menuju branch dev"
      ]
    },
    antiMistake: [
      "Jangan lupa daftarkan EnsureRole di file yang disiapkan Leader tanpa mengubah struktur bootstrap/app.php secara sembarangan.",
      "Pastikan /api/v1/auth/me selalu mengembalikan balance bertipe number/string konsisten."
    ]
  },
  {
    id: "BE1-03",
    role: "BE1",
    phase: "Hari 2 — Public Catalog & Slot Availability API",
    dayIndex: 2,
    startAt: "2026-11-29T09:00:00+08:00",
    deadline: "2026-11-29T13:00:00+08:00",
    title: "Bangun Public Catalog API (Search, Filter, Pagination & Sisa Slot via SlotCounter)",
    summary: "Menyediakan endpoint katalog publik yang menampilkan produk PUBLISHED, daftar paket, FAQ resmi, dan jumlah sisa slot grup OPEN secara real-time menggunakan kontrak SlotCounter.",
    dependsOn: [
      { taskId: "BE1-02", owner: "BE1", label: "PR #1 sudah di-merge" },
      { taskId: "BE2-01", owner: "BE2", label: "Tarik update dev yang sudah berisi tabel groups & DatabaseSlotCounter dari BE-2" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/app/Http/Controllers/Api/Public/CatalogController.php",
        action: "CREATE",
        mustContain: [
          "categories(): daftar semua kategori + jumlah produk PUBLISHED",
          "products(Request $request): filter ?category=, ?search=, ?access_type=, hanya tampilkan publish_status = 'PUBLISHED', paginate(12)",
          "show(string $slug): detail produk + plans aktif + faqs produk + grup berstatus OPEN beserta used_slots & remaining_slots dari SlotCounter",
          "availability(): endpoint /api/v1/public/catalog/availability khusus untuk AI Chatbot & polling slot cepat"
        ]
      },
      {
        path: "backend/app/Services/Catalog/CatalogService.php",
        action: "CREATE",
        mustContain: [
          "Method getPublicSummaryWithSlots() yang langsung bisa dipanggil oleh AiChatbot Leader di Hari 3",
          "Hitung jumlah slot terpakai HANYA melalui Contracts/SlotCounter (jangan query raw manual di controller)"
        ]
      },
      {
        path: "backend/app/Http/Resources/CategoryResource.php, ProductResource.php, PlanResource.php, FaqResource.php",
        action: "CREATE",
        mustContain: [
          "ProductResource menyertakan full thumbnail_url (asset('storage/' . $this->thumbnail_path)), meta_title, meta_description, usage_guide",
          "Grup pada detail produk menampilkan: id, code, status, capacity, paid_count, locked_count, remaining_slots, expires_at"
        ]
      },
      {
        path: "backend/routes/api/catalog.php",
        action: "EDIT",
        mustContain: [
          "GET /public/categories, GET /public/products, GET /public/products/{slug}, GET /public/faqs, GET /public/catalog/availability"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Tarik Update Branch dev Terbaru (berisi DatabaseSlotCounter BE-2)",
        explanation: "Tetap berada di branch be1-seputra, tarik update terbaru dari dev lalu jalankan migrate:fresh --seed agar model Group, DatabaseSlotCounter, dan struktur tabel terbaru langsung sinkron di lokalmu.",
        code: "git pull origin dev\ncd backend\nphp artisan migrate:fresh --seed"
      },
      {
        step: 2,
        heading: "Gunakan Dependency Injection SlotCounter",
        explanation: "Jangan menghitung slot dengan query acak. Inject interface SlotCounter di constructor CatalogService agar perhitungannya 100% seragam dengan Checkout milik BE-2.",
        code: "public function __construct(private SlotCounter $slotCounter) {}"
      },
      {
        step: 3,
        heading: "Uji Filter, Search, & Pagination di Postman",
        explanation: "Cek apakah produk berstatus DRAFT tersembunyi dari endpoint publik, dan pastikan field meta_title serta server_time ikut terkirim.",
        code: "# Test URL di Postman:\nGET http://localhost:8000/api/v1/public/products?search=canva&category=desain&page=1"
      }
    ],
    githubDeliverable: {
      branch: "be1-seputra",
      prTarget: "dev",
      commitExample: "feat(be1): add public catalog API with search, pagination, and real-time slot counter",
      definitionOfDone: [
        "Produk berstatus DRAFT tidak muncul di /public/products",
        "Endpoint /public/products/{slug} menampilkan grup OPEN dengan remaining_slots akurat",
        "Endpoint /public/catalog/availability siap dipakai modul AI Chatbot"
      ]
    },
    antiMistake: [
      "Selalu jalankan 'php artisan migrate:fresh --seed' di folder backend/ setiap habis menarik update dev agar seluruh tabel dan seeder terbaru langsung sinkron!",
      "Jangan tampilkan grup berstatus DRAFT (hasil request user) di endpoint katalog publik!",
      "Pastikan thumbnail_url menggunakan Storage::disk('public')->url() agar gambar muncul di Vite React."
    ]
  },
  {
    id: "BE1-04",
    role: "BE1",
    phase: "Hari 2 — Admin Master CRUD, Complaints & Dashboard Stats",
    dayIndex: 2,
    startAt: "2026-11-29T13:00:00+08:00",
    deadline: "2026-11-29T17:00:00+08:00",
    title: "Bangun Admin Master CRUD, Upload Gambar Publik, Complaints & AdminDashboardController",
    summary: "Menyelesaikan seluruh CRUD admin (Category, Product + gambar, Plan, Faq), modul keluhan (Complaints) untuk customer & admin, Audit Log viewer, serta statistik dashboard admin.",
    dependsOn: [
      { taskId: "BE1-03", owner: "BE1", label: "Public catalog selesai" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/app/Http/Controllers/Api/Admin/CategoryController.php, ProductController.php, PlanController.php, FaqController.php",
        action: "CREATE",
        mustContain: [
          "CRUD lengkap (index, store, show, update, destroy/softDelete)",
          "ProductController mendukung upload thumbnail ke disk 'public' (validasi mimes:jpg,png,webp max:2048)",
          "Setiap aksi store/update/publish/delete wajib mencatat via AuditLogger"
        ]
      },
      {
        path: "backend/app/Http/Controllers/Api/ComplaintController.php",
        action: "CREATE",
        mustContain: [
          "Customer: index (hanya miliknya), store (validasi order milik user & status ACTIVE/COMPLETED)",
          "Admin: index (semua komplain + filter status), replyAndResolve (update status & admin_reply + catat AuditLogger)"
        ]
      },
      {
        path: "backend/app/Http/Controllers/Api/Admin/DashboardController.php & AuditLogController.php",
        action: "CREATE",
        mustContain: [
          "DashboardController::summary(): menghitung pending_proofs_count, pending_topups_count, closing_groups_count, waiting_credentials_count, sla_warning_groups_count, open_complaints_count, total_revenue_posted",
          "AuditLogController::index(): daftar audit log terbaru beserta filter ?action= dan ?user_id= (read-only pagination)"
        ]
      },
      {
        path: "backend/routes/api/admin-master.php & docs/postman/be1-auth-master.postman_collection.json",
        action: "EDIT",
        mustContain: [
          "Semua route admin dilindungi middleware ['auth:sanctum', 'role:admin']",
          "Route customer complaints dilindungi ['auth:sanctum', 'role:customer']"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Implementasi Upload Gambar ke Disk Public",
        explanation: "Simpan file thumbnail produk di storage/app/public/products menggunakan nama unik agar tidak tertimpa, dan hapus gambar lama saat update.",
        code: "if ($request->hasFile('thumbnail')) {\n  $path = $request->file('thumbnail')->store('products', 'public');\n}"
      },
      {
        step: 2,
        heading: "Bangun AdminDashboardController (Rebalance Beban)",
        explanation: "Hitung jumlah grup CLOSING dan WAITING_CREDENTIALS yang mendekati batas waktu agar FE-2 bisa langsung menampilkan Banner Alert Merah di dashboard admin.",
        code: "$closingGroups = Group::where('status', GroupStatus::CLOSING)->count();\n$slaAlertGroups = Group::where('status', GroupStatus::WAITING_CREDENTIALS)\n  ->where('credential_due_at', '<=', now()->addHours(24))->count();"
      },
      {
        step: 3,
        heading: "Export Postman Collection BE-1 & Buka PR #2 ke dev",
        explanation: "Export koleksi Postman untuk Auth, Catalog, Master CRUD, Complaints, Audit, dan Dashboard. Buka PR #2 sebelum pukul 17:00 WITA agar FE-2 bisa langsung menyambungkan API.",
        code: "git add .\ngit commit -m \"feat(be1): add admin master CRUD, complaints, audit logs, and dashboard summary API\"\ngit push -u origin be1-seputra"
      }
    ],
    githubDeliverable: {
      branch: "be1-seputra",
      prTarget: "dev",
      commitExample: "feat(be1): add admin master CRUD, complaints, audit logs, and dashboard summary API",
      definitionOfDone: [
        "Admin bisa buat produk DRAFT lalu mengklik publish menjadi PUBLISHED",
        "Customer bisa membuat komplain dan admin bisa membalasnya",
        "Dashboard summary mengembalikan angka statistik & alert CLOSING/SLA akurat",
        "Postman Collection BE-1 sudah di-commit ke docs/postman/"
      ]
    },
    antiMistake: [
      "Jangan izinkan menghapus produk yang masih memiliki grup OPEN/ACTIVE (gunakan softDelete / nonaktifkan plan saja!).",
      "Pastikan admin non-pemilik tidak mendapat error pada route complaints dan audit."
    ]
  },
  {
    id: "BE1-05",
    role: "BE1",
    phase: "Hari 3 — Feature Testing, Postman Gabungan & Support FE",
    dayIndex: 3,
    startAt: "2026-11-30T10:00:00+08:00",
    deadline: "2026-11-30T18:00:00+08:00",
    title: "Tulis Feature Test Auth/Catalog/Master & Dampingi Integrasi CORS/API dengan FE-1 & FE-2",
    summary: "Memastikan seluruh API BE-1 berjalan mulus ketika diakses dari frontend React (mengatasi masalah CORS, format FormData upload, dan pagination) serta menulis automated tests.",
    dependsOn: [
      { taskId: "BE1-04", owner: "BE1", label: "PR #2 BE-1 selesai" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/tests/Feature/Auth/AuthTest.php & Master/ProductCatalogTest.php",
        action: "CREATE",
        mustContain: [
          "Test register, login, proteksi 403 jika customer akses route admin",
          "Test produk DRAFT tidak bocor ke endpoint publik",
          "Test upload thumbnail produk & audit log tercatat"
        ]
      },
      {
        path: "docs/postman/be1-auth-master.postman_collection.json",
        action: "EDIT",
        mustContain: [
          "Tambahkan contoh saved response (200, 403, 422) pada setiap request di Postman"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Jalankan & Perbaiki PHPUnit Feature Tests",
        explanation: "Tulis test otomatis agar saat BE-2 atau Leader melakukan perubahan kode, kita yakin fitur Auth dan Katalog tidak rusak.",
        code: "php artisan test --filter=AuthTest\nphp artisan test --filter=ProductCatalogTest"
      },
      {
        step: 2,
        heading: "Bantu FE-1 & FE-2 Cek Network Tab Browser",
        explanation: "Jika FE-2 gagal update produk dengan upload gambar di Laravel (masalah klasik method PUT dengan FormData di PHP), arahkan FE-2 memakai POST + _method=PUT.",
        code: "# Catatan penting untuk FE-2 saat upload gambar update produk:\n# Laravel/PHP tidak mem-parse file pada HTTP PUT asli.\n# Gunakan POST /api/v1/admin/products/{id} dengan field _method='PUT'!"
      }
    ],
    githubDeliverable: {
      branch: "be1-seputra",
      prTarget: "dev",
      commitExample: "test(be1): add feature tests for auth, catalog, and admin master endpoints",
      definitionOfDone: [
        "Semua Feature Test BE-1 lulus hijau (PASS)",
        "Integrasi FE-1 Katalog/Detail & FE-2 Master CRUD berjalan tanpa error CORS atau 500"
      ]
    },
    antiMistake: [
      "Ingatkan FE-2 soal trik _method: 'PUT' saat mengirim multipart/form-data di PHP/Laravel!"
    ]
  },
  {
    id: "BE1-06",
    role: "BE1",
    phase: "Hari 4 — QA 8 Skenario Demo & Finalisasi Dokumentasi",
    dayIndex: 4,
    startAt: "2026-12-01T09:00:00+08:00",
    deadline: "2026-12-01T20:00:00+08:00",
    title: "QA Bersama 8 Skenario Demo, Perbaikan Bug & Finalisasi Postman Collection",
    summary: "Mengikuti pengujian menyeluruh 8 skenario demo UAS, membereskan bug integrasi atau query N+1 pada katalog/dashboard, dan memastikan dokumentasi Postman lengkap.",
    dependsOn: [
      { taskId: "L-07", owner: "LEADER", label: "Pengujian 8 skenario demo dipimpin Leader" }
    ],
    filesToCreateOrEdit: [
      {
        path: "docs/postman/be1-auth-master.postman_collection.json",
        action: "EDIT",
        mustContain: [
          "Seluruh variable {{base_url}} dan {{token}} rapi dan siap didemokan atau diserahkan ke dosen"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Tarik dev Terbaru & Uji Flow Lengkap",
        explanation: "Tetap di branch be1-seputra, tarik update dev terbaru, pastikan endpoint katalog tetap cepat tanpa N+1 query (gunakan ->with(['category', 'plans'])) dan dashboard menghitung tepat.",
        code: "git pull origin dev\nphp artisan test"
      }
    ],
    githubDeliverable: {
      branch: "be1-seputra",
      prTarget: "dev",
      commitExample: "fix(be1): optimize catalog eager loading and finalize postman collection",
      definitionOfDone: [
        "0 error pada endpoint BE-1 selama simulasi 8 skenario demo",
        "Postman Collection tervalidasi dan siap dinilai dosen"
      ]
    },
    antiMistake: [
      "Jangan lupa test endpoint /public/catalog/availability yang dipakai AI Chatbot!"
    ]
  }
];
