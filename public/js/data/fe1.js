/**
 * Data Task Lengkap untuk Role: FE-1 (Frontend Developer 1)
 * Fokus: Frontpage Customer (Katalog, Detail + DynamicSeo, Guest Intercept, Checkout, Payment, Dashboard User)
 */
window.BARENGAN_TASKS = window.BARENGAN_TASKS || {};

window.BARENGAN_TASKS.FE1 = [
  {
    id: "FE1-01",
    role: "FE1",
    phase: "Hari 1 — Collaborator Clone, Pelajari /dev/ui, Auth & Katalog Awal",
    dayIndex: 1,
    startAt: "2026-11-28T14:00:00+08:00",
    deadline: "2026-11-28T22:00:00+08:00",
    title: "Terima Undangan Collaborator, Clone Repo Pusat & Buat Branch fe1-dina",
    summary: "Menerima undangan Collaborator, clone repo pusat, membuat branch tetap fe1-dina, memahami seluruh 27 komponen Clean Flat & Friendly Rounded (warna utama #023E8A + font Sora) di halaman /dev/ui, membangun rute customer, halaman Login/Register dengan AuthContext, serta halaman awal Katalog.",
    dependsOn: [
      { taskId: "L-03", owner: "LEADER", label: "Tunggu Leader merilis Base Vite React + 27 komponen UI Clean Flat (#023E8A) di branch dev (tag v0.1.0-base)" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/routes/customer.routes.jsx & config/publicMenu.js",
        action: "CREATE",
        mustContain: [
          "Rute publik: /, /catalog, /products/:slug, /login, /register",
          "Rute terproteksi (ProtectedRoute): /checkout, /payment/:orderId, /dashboard/orders, /dashboard/orders/:id, /dashboard/wallet, /dashboard/vault, /dashboard/complaints"
        ]
      },
      {
        path: "frontend/src/pages/public/LoginPage.jsx & RegisterPage.jsx",
        action: "CREATE",
        mustContain: [
          "Memakai AuthLayout, Card, FormField, Input, PasswordInput, Button dari components/ui/",
          "Memanggil fungsi login() dari useAuth() (AuthContext)",
          "LOGIKA REDIRECT GUEST INTERCEPT: setelah login berhasil, cek useGuestCheckoutStore; jika ada pilihan paket tersimpan, langsung arahkan ke /checkout!"
        ]
      },
      {
        path: "frontend/src/store/useCatalogFilterStore.js",
        action: "CREATE",
        mustContain: [
          "Zustand store berisi: search, categorySlug, accessType, page, serta setter & resetFilters()"
        ]
      },
      {
        path: "frontend/src/pages/public/HomePage.jsx & CatalogPage.jsx",
        action: "CREATE",
        mustContain: [
          "Hero section Clean Flat & Friendly Rounded (#023E8A + border-slate-200 + shadow-none) + penjelasan alur 3 langkah patungan aman",
          "SearchInput (pakai useDebounce 400ms), filter kategori & tipe akses (INVITE/SHARED_LOGIN), Grid ProductCard, dan Pagination",
          "Memasang <DynamicSeo title='...' description='...' />"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Terima Undangan Collaborator, Clone Repo Pusat & Buat Branch fe1-dina",
        explanation: "Terima undangan Collaborator di GitHub Notifications, clone langsung repo pusat, buat branch tetap fe1-dina, lalu jalankan Vite React dan buka http://localhost:5173/dev/ui untuk melihat contekan komponen Leader. Lihat panduan bergambar di ./tutorial1.html.",
        code: "git clone https://github.com/sumestawsome/barengan.id.git\ncd barengan.id\ngit checkout -b fe1-dina\ncd frontend\nnpm install && npm run dev\n# Buka browser: http://localhost:5173/dev/ui"
      },
      {
        step: 2,
        heading: "Pastikan Aktif di Branch fe1-dina & Rakit Halaman Pakai Komponen Leader",
        explanation: "Jangan pernah buat CSS border atau tombol <button> sendiri! Selalu import { Button, Card, Input, StatusBadge } dari '@/components/ui'.",
        code: "git checkout fe1-dina\n// Contoh import yang wajib dipakai:\nimport { Button, Card, FormField, Input } from '@/components/ui';"
      },
      {
        step: 3,
        heading: "Tes Register & Login ke API BE-1 (jika sudah ready) atau Mock Sementara",
        explanation: "Pastikan LoginPage membaca AuthContext dan mengarahkan admin ke /admin serta customer ke / atau /checkout jika ada pending draft.",
        code: "npm run build"
      }
    ],
    githubDeliverable: {
      branch: "fe1-dina",
      prTarget: "dev",
      commitExample: "feat(fe1): build customer routes, login/register, homepage, and catalog page",
      definitionOfDone: [
        "Seluruh tampilan memakai komponen Design System Leader (0 komponen custom CSS di luar theme)",
        "Login dan Register terhubung ke AuthContext dan token tersimpan rapi",
        "npm run build sukses tanpa error"
      ]
    },
    antiMistake: [
      "DILARANG mengedit App.jsx, main.jsx, AppRoutes.jsx, atau file di components/ui/!",
      "Jika butuh varian komponen UI baru, kabari Leader lewat WA/Issue, jangan membuat file CSS sendiri."
    ]
  },
  {
    id: "FE1-02",
    role: "FE1",
    phase: "Hari 2 — Detail Produk, Dynamic SEO & Polling Grup",
    dayIndex: 2,
    startAt: "2026-11-29T09:00:00+08:00",
    deadline: "2026-11-29T15:00:00+08:00",
    title: "Bangun ProductDetailPage (DynamicSeo, Pilihan Plan, Grup OPEN Polling 15s & Request Grup)",
    summary: "Menampilkan detail produk lengkap dengan Dynamic SEO per slug, selector durasi paket, daftar grup OPEN yang auto-refresh tiap 15 detik, tombol Request Grup Baru, dan accordion FAQ.",
    dependsOn: [
      { taskId: "FE1-01", owner: "FE1", label: "Halaman katalog selesai" },
      { taskId: "BE1-03", owner: "BE1", label: "Endpoint /public/products/{slug} siap disambungkan" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/features/catalog/api.js & hooks.js",
        action: "CREATE",
        mustContain: [
          "React Query hook useProductDetail(slug) dengan refetchInterval: 15000 (15 detik) agar sisa slot & countdown grup selalu up-to-date"
        ]
      },
      {
        path: "frontend/src/pages/public/ProductDetailPage.jsx",
        action: "CREATE",
        mustContain: [
          "WAJIB render <DynamicSeo title={product.meta_title || product.name} description={product.meta_description || product.short_description} image={product.thumbnail_url} slug={product.slug} />",
          "Tampilkan usage_guide & badge tipe akses (INVITE vs SHARED_LOGIN)",
          "Selector Plan: menampilkan durasi, harga per slot, dan kapasitas grup",
          "Daftar Grup OPEN: tampilkan kode grup, ProgressBar rasio terbayar vs sedang direservasi, Countdown expires_at, tombol 'Gabung Grup'",
          "Tombol 'Request Grup Baru' jika tidak ada grup OPEN (atau grup penuh)",
          "Bagian FAQ produk dari database faqs"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Tarik Update dev & Sinkronkan Database Lokal (Wajib!)",
        explanation: "Meskipun FE-1 mengerjakan frontend, database MySQL lokal di backend/ wajib di-migrate & seed ulang setiap ada PR backend masuk ke dev agar tabel baru dan akun/produk dummy muncul.",
        code: "git pull origin dev\ncd backend\nphp artisan migrate:fresh --seed\nphp artisan serve"
      },
      {
        step: 2,
        heading: "Pasang DynamicSeo.jsx dari Leader",
        explanation: "Saat pengguna membuka /products/canva-pro-team, tab browser (document.title) dan meta description harus langsung berubah sesuai data produk dari API.",
        code: "<DynamicSeo\n  title={product.meta_title || `${product.name} - Patungan Mulai Rp ${selectedPlan?.price_per_slot}`}\n  description={product.meta_description || product.short_description}\n  image={product.thumbnail_url}\n  slug={product.slug}\n/>"
      },
      {
        step: 3,
        heading: "Aktifkan Polling Sisa Slot 15 Detik di React Query",
        explanation: "Gunakan refetchInterval: 15000 pada hook detail produk agar jika ada orang lain checkout, indikator slot di browser ikut ter-update tanpa perlu F5.",
        code: "useQuery({\n  queryKey: ['product', slug],\n  queryFn: () => fetchProductBySlug(slug),\n  refetchInterval: 15000,\n});"
      }
    ],
    githubDeliverable: {
      branch: "fe1-dina",
      prTarget: "dev",
      commitExample: "feat(fe1): build ProductDetailPage with DynamicSeo, live slot polling, and FAQ",
      definitionOfDone: [
        "Inspect element <head> membuktikan title dan meta description berubah dinamis saat pindah produk",
        "Perbedaan tampilan antara slot lunas (PAID) dan slot sedang di-hold (locked) jelas terlihat di ProgressBar"
      ]
    },
    antiMistake: [
      "Wajib jalankan 'php artisan migrate:fresh --seed' di folder backend/ setiap habis 'git pull origin dev', kalau tidak API akan error 500 (Base table or view not found)!",
      "Jangan hitung sisa slot di frontend secara manual jika backend sudah mengirimkan field remaining_slots!"
    ]
  },
  {
    id: "FE1-03",
    role: "FE1",
    phase: "Hari 2 — Pencegatan Guest (Zustand) & Halaman Checkout",
    dayIndex: 2,
    startAt: "2026-11-29T15:00:00+08:00",
    deadline: "2026-11-29T21:00:00+08:00",
    title: "Implementasi Guest Interception (Zustand) & CheckoutPage + Integrasi API Katalog",
    summary: "Menyimpan pilihan ID paket/grup tamu ke Zustand saat dicegat login, membangun CheckoutPage (form invite_email kondisional, pilih Transfer vs Saldo, checkbox refund) dan membuka PR #1 ke dev.",
    dependsOn: [
      { taskId: "FE1-02", owner: "FE1", label: "ProductDetailPage selesai" },
      { taskId: "BE2-02", owner: "BE2", label: "Endpoint /orders/checkout & /orders/request-group siap" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/store/useGuestCheckoutStore.js",
        action: "CREATE",
        mustContain: [
          "Zustand persist store yang HANYA menyimpan ID: { intentMode: 'JOIN'|'REQUEST', productSlug, planId, groupId, returnUrl }",
          "DILARANG keras menyimpan harga, saldo, atau sisa slot di Zustand!"
        ]
      },
      {
        path: "frontend/src/pages/customer/CheckoutPage.jsx",
        action: "CREATE",
        mustContain: [
          "Mengambil data terbaru plan/group dari API server (jangan pakai harga statis)",
          "Jika access_type === 'INVITE', tampilkan input wajib invite_email dengan validasi format email",
          "Pilihan 1 metode pembayaran: Transfer Bank Manual ATAU Saldo Dompet (tampilkan saldo user saat ini dari /auth/me; disable opsi saldo jika saldo < harga, tanpa split payment)",
          "Checkbox wajib: 'Saya menyetujui kebijakan bahwa refund hanya masuk ke saldo dompet (tanpa withdraw)'",
          "Submit -> panggil mutation checkout -> invalidate query grup & auth/me -> jika BANK_TRANSFER redirect ke /payment/:orderId, jika WALLET redirect ke /dashboard/orders/:orderId"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Tarik Update Endpoint Checkout BE-2 & Reset Database Lokal",
        explanation: "Sebelum menyambungkan CheckoutPage ke API BE-2, tarik update dev terbaru lalu jalankan migrate:fresh --seed di backend/ agar tabel groups, orders, dan wallet_transactions terbaru terbentuk di MySQL lokal.",
        code: "git pull origin dev\ncd backend\nphp artisan migrate:fresh --seed\nphp artisan serve"
      },
      {
        step: 2,
        heading: "Simpan Hanya ID ke useGuestCheckoutStore",
        explanation: "Saat tamu (belum login) klik 'Gabung Grup' atau 'Request Grup Baru', panggil setPendingCheckout({ intentMode, productSlug, planId, groupId }) lalu navigate('/login').",
        code: "const setPendingIntent = useGuestCheckoutStore((s) => s.setPendingIntent);\nif (!isAuthenticated) {\n  setPendingIntent({ mode: 'JOIN', productSlug: product.slug, planId: plan.id, groupId: group.id });\n  toast('Silakan login terlebih dahulu untuk mengamankan slot');\n  navigate('/login');\n  return;\n}"
      },
      {
        step: 3,
        heading: "Uji Alur Guest -> Login -> Checkout & Buka PR #1 ke dev",
        explanation: "Pastikan tombol checkout disabled saat mutasi isPending agar tidak terjadi double-click, dan tangkap error 409 Conflict (slot penuh) dengan toast error yang ramah.",
        code: "git add . && git commit -m \"feat(fe1): implement guest checkout Zustand interception and CheckoutPage\"\ngit push -u origin fe1-dina"
      }
    ],
    githubDeliverable: {
      branch: "fe1-dina",
      prTarget: "dev",
      commitExample: "feat(fe1): implement guest checkout Zustand interception and CheckoutPage",
      definitionOfDone: [
        "Alur Guest pilih paket -> cegat Login -> Login -> otomatis lanjut Checkout bekerja mulus",
        "Form invite_email muncul hanya untuk produk bertipe INVITE",
        "PR #1 FE-1 dibuka ke branch dev"
      ]
    },
    antiMistake: [
      "Jangan simpan harga atau balance di Zustand! Jika admin mengubah harga saat tamu login, halaman CheckoutPage harus menampilkan harga terbaru dari API."
    ]
  },
  {
    id: "FE1-04",
    role: "FE1",
    phase: "Hari 3 — Payment Countdown, Upload Bukti & Tracking Order",
    dayIndex: 3,
    startAt: "2026-11-30T09:00:00+08:00",
    deadline: "2026-11-30T15:00:00+08:00",
    title: "Bangun PaymentPage (Countdown Server, Upload/Revisi, Batal Terbatas) & OrdersPage",
    summary: "Membangun halaman pembayaran dengan timer countdown berbasis server_time, form unggah/revisi bukti transfer, tombol batal khusus AWAITING_PAYMENT/REVISION_REQUIRED, dan daftar pesanan dengan banner H-3.",
    dependsOn: [
      { taskId: "FE1-03", owner: "FE1", label: "PR #1 FE-1 selesai" },
      { taskId: "BE2-03", owner: "BE2", label: "Endpoint upload bukti & order tersedia" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/pages/customer/PaymentPage.jsx",
        action: "CREATE",
        mustContain: [
          "Menampilkan instruksi rekening bank tujuan + CopyField nominal transfer tepat",
          "Menggunakan <Countdown targetDate={order.hold_expires_at || order.revision_expires_at} /> yang tersinkron dengan CountdownContext",
          "Jika order.status === 'REVISION_REQUIRED': tampilkan Alert merah berisi alasan penolakan admin + sisa kesempatan revisi (3 - rejection_count)",
          "Komponen FileUpload untuk upload gambar struk (JPG/PNG/PDF max 2MB) + input nominal yang ditransfer",
          "Tombol 'Ganti ke Bayar via Saldo' (jika saldo cukup) dan 'Batalkan Pesanan' (HANYA muncul jika status AWAITING_PAYMENT atau REVISION_REQUIRED!)"
        ]
      },
      {
        path: "frontend/src/pages/customer/OrdersPage.jsx & OrderDetailPage.jsx",
        action: "CREATE",
        mustContain: [
          "Filter tabs status order + StatusBadge untuk 8 status order",
          "Banner alert dinamis (pengganti tabel notifications): jika grup ACTIVE dan sisa <= 3 hari -> tampilkan Alert kuning 'Masa aktif akan berakhir dalam X hari'",
          "OrderDetailPage: menampilkan timeline progres grup (status grup, jumlah PAID/capacity, daftar anggota terkonfirmasi anonim)"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Gunakan CountdownContext Agar Timer Akurat",
        explanation: "Jangan buat setInterval manual di PaymentPage. Pakai komponen <Countdown /> dari Design System yang sudah menyinkronkan selisih jam lokal dengan server_time UTC.",
        code: "<Countdown targetIso={order.status === 'REVISION_REQUIRED' ? order.revision_expires_at : order.hold_expires_at} onExpire={() => queryClient.invalidateQueries(['order', order.id])} />"
      },
      {
        step: 2,
        heading: "Sembunyikan Tombol Batal Jika Order Sudah PAID",
        explanation: "Pastikan tombol 'Batalkan Pesanan' hanya dirender untuk status AWAITING_PAYMENT dan REVISION_REQUIRED sesuai aturan final llmfix.md.",
        code: "const canSelfCancel = ['AWAITING_PAYMENT', 'REVISION_REQUIRED'].includes(order.status);"
      }
    ],
    githubDeliverable: {
      branch: "fe1-dina",
      prTarget: "dev",
      commitExample: "feat(fe1): build PaymentPage with live countdown, proof revision, and OrderDetailPage",
      definitionOfDone: [
        "Upload bukti bayar sukses memindahkan UI order menjadi PENDING_VERIFICATION",
        "Saat bukti ditolak admin, alasan penolakan tampil jelas dan form upload ulang terbuka",
        "Banner pengingat H-3 tampil otomatis tanpa perlu tabel notifikasi"
      ]
    },
    antiMistake: [
      "Jangan tampilkan tombol 'Batal Pesanan' pada order berstatus PAID atau PENDING_VERIFICATION!"
    ]
  },
  {
    id: "FE1-05",
    role: "FE1",
    phase: "Hari 3 — Wallet Ledger, Credential Vault & Complaints",
    dayIndex: 3,
    startAt: "2026-11-30T15:00:00+08:00",
    deadline: "2026-11-30T21:00:00+08:00",
    title: "Bangun WalletPage, VaultPage (gcTime: 0, INVITE vs SHARED_LOGIN) & ComplaintsPage",
    summary: "Menyelesaikan dasbor dompet (saldo, mutasi ledger, Top-Up), halaman Credential Vault super aman (gcTime: 0, dekripsi dari server), serta form pengajuan komplain, lalu membuka PR #2 ke dev.",
    dependsOn: [
      { taskId: "FE1-04", owner: "FE1", label: "PaymentPage & OrdersPage selesai" },
      { taskId: "BE2-04", owner: "BE2", label: "Endpoint Vault & Wallet tersedia" },
      { taskId: "BE1-04", owner: "BE1", label: "Endpoint Complaints tersedia" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/pages/customer/WalletPage.jsx",
        action: "CREATE",
        mustContain: [
          "StatCard saldo dompet saat ini + Alert kebijakan 'Saldo hanya untuk kredit belanja di Barengan.id (tanpa withdraw)'",
          "Modal / Form Top-Up Saldo: input nominal + FileUpload bukti transfer",
          "Table riwayat mutasi ledger lengkap dengan badge jenis (TOPUP, CHECKOUT_DEBIT, REFUND, PAYMENT_CREDIT, ADJUSTMENT) dan status (PENDING, POSTED, REJECTED)"
        ]
      },
      {
        path: "frontend/src/pages/customer/VaultPage.jsx",
        action: "CREATE",
        mustContain: [
          "React Query WAJIB memakai gcTime: 0 dan staleTime: 0 agar password plaintext tidak di-cache di memori/browser",
          "DILARANG menyimpan kredensial di Zustand atau localStorage!",
          "Jika grup masih WAITING_CREDENTIALS: tampilkan kotak terkunci dengan info SLA 24-48 jam",
          "Jika grup ACTIVE & tipe SHARED_LOGIN: tampilkan Email, Password (masking default + tombol Reveal + <CopyField />), label profil milik user, dan larangan ubah password",
          "Jika grup ACTIVE & tipe INVITE: tampilkan invite_email user, status pengiriman undangan (PENDING/SENT), dan panduan aktivasi"
        ]
      },
      {
        path: "frontend/src/pages/customer/ComplaintsPage.jsx",
        action: "CREATE",
        mustContain: [
          "Form pengaduan masalah untuk order yang ACTIVE/COMPLETED (misal password diganti / invite belum masuk) + riwayat balasan admin"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Konfigurasi Keamanan Ekstra pada Hook Vault",
        explanation: "Sesuai tambalan #5 di brainstorminggeminifinal.md: password didekripsi oleh server Laravel dan di frontend kita wajib mematikan cache memori React Query dengan gcTime: 0.",
        code: "const { data: vault } = useQuery({\n  queryKey: ['vault', orderId],\n  queryFn: () => fetchOrderVault(orderId),\n  enabled: isRevealed,\n  gcTime: 0,\n  staleTime: 0,\n});"
      },
      {
        step: 2,
        heading: "Sambungkan Seluruh API BE-1 & BE-2 lalu Buka PR #2 ke dev",
        explanation: "Uji seluruh alur end-to-end customer dari Katalog sampai Vault dan Komplain, lalu ajukan Pull Request #2 ke dev.",
        code: "git add . && git commit -m \"feat(fe1): build WalletPage, secure VaultPage (gcTime 0), and ComplaintsPage\"\ngit push -u origin fe1-dina"
      }
    ],
    githubDeliverable: {
      branch: "fe1-dina",
      prTarget: "dev",
      commitExample: "feat(fe1): build WalletPage, secure VaultPage (gcTime 0), and ComplaintsPage",
      definitionOfDone: [
        "Top-Up saldo muncul berstatus PENDING dan langsung bertambah saat admin approve",
        "Vault terkunci sebelum grup ACTIVE, dan menampilkan kredensial sesuai tipe akses saat ACTIVE",
        "PR #2 FE-1 masuk ke branch dev"
      ]
    },
    antiMistake: [
      "Jangan sekali-kali melakukan localStorage.setItem untuk data Credential Vault!",
      "Pastikan invalidasi query ['auth-me'] dan ['wallet'] dipanggil setiap kali checkout saldo atau top-up berhasil."
    ]
  },
  {
    id: "FE1-06",
    role: "FE1",
    phase: "Hari 4 — QA 8 Skenario Demo & Polish Responsif",
    dayIndex: 4,
    startAt: "2026-12-01T09:00:00+08:00",
    deadline: "2026-12-01T20:00:00+08:00",
    title: "QA Bersama 8 Skenario Demo, Perbaikan Responsif Mobile & 0 Console Error",
    summary: "Melakukan uji coba bersama seluruh tim (khususnya skenario rebutan slot 2 browser dan countdown menit), memburu 0 error di console browser, dan merapikan tampilan mobile.",
    dependsOn: [
      { taskId: "L-07", owner: "LEADER", label: "Skenario demo dijalankan bersama Leader" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/pages/public/* & customer/*",
        action: "EDIT",
        mustContain: [
          "Perbaikan layout responsif di layar HP (375px) dan Desktop",
          "Pesan error toast informatif untuk semua status 409, 422, dan 403"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Uji 2 Browser Bersamaan (Incognito + Normal)",
        explanation: "Buka halaman produk yang sisa kuotanya 1 slot di 2 browser berbeda, klik checkout hampir bersamaan, dan pastikan browser kedua langsung mendapat pesan error rapi tanpa crash UI.",
        code: "npm run build"
      }
    ],
    githubDeliverable: {
      branch: "fe1-dina",
      prTarget: "dev",
      commitExample: "fix(fe1): resolve responsive UI and edge-case error handling after QA",
      definitionOfDone: [
        "0 error & 0 warning merah di DevTools Console pada semua halaman customer",
        "ChatWidget AI dari Leader tampil dan berfungsi mulus di CustomerLayout"
      ]
    },
    antiMistake: [
      "Periksa ulang agar seluruh tampilan memakai komponen Clean Flat & Friendly Rounded (#023E8A, shadow-none, border-slate-200) dan tidak ada sisa style neo-brutalist!"
    ]
  }
];
