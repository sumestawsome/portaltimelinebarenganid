/**
 * Data Task Lengkap untuk Role: FE-2 (Frontend Developer 2)
 * Fokus: Backpage Admin (Dashboard, Master CRUD + Mount AI Panel, Verifikasi FIFO, Provisioning, Complaints, Audit)
 */
window.BARENGAN_TASKS = window.BARENGAN_TASKS || {};

window.BARENGAN_TASKS.FE2 = [
  {
    id: "FE2-01",
    role: "FE2",
    phase: "Hari 1 — Collaborator Clone, /dev/ui, Dashboard Admin & Produk (+ Slot AI)",
    dayIndex: 1,
    startAt: "2026-11-28T14:00:00+08:00",
    deadline: "2026-11-28T22:00:00+08:00",
    title: "Terima Undangan Collaborator, Clone Repo Pusat & Buat Branch fe2-lauren",
    summary: "Menerima undangan Collaborator, clone repo pusat, membuat branch tetap fe2-lauren, membangun admin.routes.jsx dengan AdminRoute, Dashboard statistik + alert CLOSING/SLA, CRUD Kategori, dan form Produk yang sudah memasang slot AiProductGeneratorPanel milik Leader.",
    dependsOn: [
      { taskId: "L-03", owner: "LEADER", label: "Tunggu Leader merilis Base Vite React + 27 komponen UI Clean Flat (#023E8A) di branch dev (tag v0.1.0-base)" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/routes/admin.routes.jsx & config/adminMenu.js",
        action: "CREATE",
        mustContain: [
          "Semua rute dibungkus AdminRoute + AdminLayout",
          "Menu sidebar: Dashboard, Verifikasi Bayar, Verifikasi Top-Up, Grup & Provisioning, Produk, Paket, Kategori, FAQ, Komplain, Audit Log"
        ]
      },
      {
        path: "frontend/src/store/useAdminUIStore.js",
        action: "CREATE",
        mustContain: [
          "Zustand store untuk UI admin: sidebarCollapsed, activeVerificationTab, groupStatusFilter"
        ]
      },
      {
        path: "frontend/src/pages/admin/AdminDashboardPage.jsx",
        action: "CREATE",
        mustContain: [
          "StatCard untuk antrean verifikasi pending, top-up pending, grup menunggu kredensial, komplain terbuka",
          "Alert Merah Prioritas jika closing_groups_count > 0 atau sla_warning_groups_count > 0"
        ]
      },
      {
        path: "frontend/src/pages/admin/AdminCategoriesPage.jsx & AdminProductsPage.jsx & AdminProductFormPage.jsx",
        action: "CREATE",
        mustContain: [
          "Table daftar kategori & modal form tambah/edit kategori",
          "Table produk dengan badge DRAFT vs PUBLISHED + filter",
          "AdminProductFormPage: form nama, kategori, slug, short_description, description, usage_guide, meta_title, meta_description, FileUpload thumbnail, dan WAJIB pasang <AiProductGeneratorPanel onApplyDraft={handleApplyDraft} />"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Terima Undangan Collaborator, Clone Repo Pusat & Buat Branch fe2-lauren",
        explanation: "Terima undangan Collaborator di GitHub Notifications, clone repo pusat, buat branch tetap fe2-lauren, lalu jalankan frontend dan buka /dev/ui untuk menyalin komponen Design System Leader. Panduan lengkap dengan screenshot tersedia di ./tutorial1.html.",
        code: "git clone https://github.com/sumestawsome/barengan.id.git\ncd barengan.id\ngit checkout -b fe2-lauren\ncd frontend\nnpm install && npm run dev"
      },
      {
        step: 2,
        heading: "Pasang Slot Kontrak AI Product Generator di AdminProductFormPage",
        explanation: "Import stub <AiProductGeneratorPanel /> dari components/ai/. Sediakan fungsi handleApplyDraft(draft) untuk mengisi field form saat Leader menempelkan AI aslinya di Hari 3.",
        code: "const handleApplyDraft = (draft) => {\n  setForm((prev) => ({\n    ...prev,\n    name: draft.name ?? prev.name,\n    slug: draft.slug ?? prev.slug,\n    short_description: draft.short_description ?? prev.short_description,\n    description: draft.description ?? prev.description,\n    usage_guide: draft.usage_guide ?? prev.usage_guide,\n    meta_title: draft.meta_title ?? prev.meta_title,\n    meta_description: draft.meta_description ?? prev.meta_description,\n  }));\n};"
      }
    ],
    githubDeliverable: {
      branch: "fe2-lauren",
      prTarget: "dev",
      commitExample: "feat(fe2): build admin routes, dashboard layout, categories, and product form with AI slot",
      definitionOfDone: [
        "AdminRoute memblokir user biasa (role customer) mengakses /admin",
        "AdminProductFormPage menampilkan stub AiProductGeneratorPanel dengan rapi",
        "npm run build sukses 0 error"
      ]
    },
    antiMistake: [
      "DILARANG mengedit AppRoutes.jsx, AdminLayout.jsx, atau file di components/ui/!",
      "Ingat: AI Product Generator tidak pernah mengisi harga/kapasitas/access_type, dan itu diatur pada menu Paket (Plans)."
    ]
  },
  {
    id: "FE2-02",
    role: "FE2",
    phase: "Hari 2 — Plans, FAQs & Sambung Master CRUD ke API BE-1",
    dayIndex: 2,
    startAt: "2026-11-29T09:00:00+08:00",
    deadline: "2026-11-29T14:00:00+08:00",
    title: "Bangun AdminPlansPage & AdminFaqsPage + Integrasi Penuh API Master BE-1",
    summary: "Melengkapi halaman CRUD Paket Langganan (harga, kapasitas, durasi, access_type) dan FAQ resmi, lalu menyambungkan seluruh Master CRUD & Dashboard ke REST API BE-1.",
    dependsOn: [
      { taskId: "FE2-01", owner: "FE2", label: "Halaman Produk & Kategori siap" },
      { taskId: "BE1-04", owner: "BE1", label: "API Master CRUD BE-1 tersedia di dev" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/pages/admin/AdminPlansPage.jsx & AdminFaqsPage.jsx",
        action: "CREATE",
        mustContain: [
          "AdminPlansPage: pilih produk, atur nama paket, duration_days, capacity, price_per_slot, open_duration_hours, access_type (Select: INVITE | SHARED_LOGIN), toggle is_active",
          "AdminFaqsPage: CRUD pertanyaan & jawaban FAQ (bisa dikaitkan ke produk spesifik atau FAQ umum platform)"
        ]
      },
      {
        path: "frontend/src/features/admin-master/api.js & hooks.js",
        action: "CREATE",
        mustContain: [
          "React Query hooks untuk Categories, Products (pakai FormData + trik _method: 'PUT' saat update gambar di Laravel!), Plans, FAQs, dan Dashboard summary",
          "Invalidate query otomatis dan tampilkan toast sukses/gagal setelah setiap mutasi"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Tarik Update dev & Sinkronkan Database Lokal (Wajib!)",
        explanation: "Sebelum menyambungkan halaman Admin Master CRUD ke API BE-1, tarik update dev terbaru dan jalankan migrate:fresh --seed di backend/ agar tabel master dan akun admin dummy langsung tersedia di MySQL lokal.",
        code: "git pull origin dev\ncd backend\nphp artisan migrate:fresh --seed"
      },
      {
        step: 2,
        heading: "Kirim FormData Update Produk dengan _method: PUT",
        explanation: "PHP/Laravel tidak membaca file gambar dari HTTP PUT murni. Untuk mengedit produk beserta thumbnail baru, kirim POST dengan field tambahan _method = 'PUT'.",
        code: "const fd = new FormData();\nfd.append('_method', 'PUT');\nfd.append('name', form.name);\nif (form.thumbnailFile) fd.append('thumbnail', form.thumbnailFile);\napiClient.post(`/admin/products/${id}`, fd);"
      },
      {
        step: 3,
        heading: "Uji Tombol Publish Produk",
        explanation: "Pastikan admin bisa membuat produk berstatus DRAFT, melengkapi Paket (Plans) untuk produk tersebut, lalu mempublikasikannya agar muncul di Frontpage FE-1.",
        code: "npm run build"
      }
    ],
    githubDeliverable: {
      branch: "fe2-lauren",
      prTarget: "dev",
      commitExample: "feat(fe2): build AdminPlansPage, AdminFaqsPage, and connect Master CRUD to BE-1 API",
      definitionOfDone: [
        "Admin bisa tambah/edit/hapus Kategori, Produk (dengan gambar), Paket, dan FAQ langsung ke MySQL via API BE-1",
        "StatCard di AdminDashboardPage menampilkan angka nyata dari database"
      ]
    },
    antiMistake: [
      "Setiap habis 'git pull origin dev', wajib jalankan 'php artisan migrate:fresh --seed' di folder backend/ supaya tabel terbaru dan akun admin dummy (admin@ftk.ac.id) selalu sinkron di laptopmu!",
      "Jangan lupa set header atau biarkan Axios otomatis men-set boundary multipart/form-data saat mengirim FormData!"
    ]
  },
  {
    id: "FE2-03",
    role: "FE2",
    phase: "Hari 2 — Antrean Verifikasi FIFO & Penanganan Duplikat/Nominal",
    dayIndex: 2,
    startAt: "2026-11-29T14:00:00+08:00",
    deadline: "2026-11-29T21:00:00+08:00",
    title: "Bangun AdminVerificationPage & TopupVerificationPage (FIFO, Badge DUPLICATE_HASH, Approve/Reject)",
    summary: "Membangun antrean verifikasi bukti transfer Order & Top-Up urut tenggat, modal preview gambar bukti privat, badge peringatan merah jika hash duplikat, dan aksi Approve (input amount_received) / Reject alasan baku, lalu PR #1 ke dev.",
    dependsOn: [
      { taskId: "FE2-02", owner: "FE2", label: "Master CRUD & Hooks selesai" },
      { taskId: "BE2-03", owner: "BE2", label: "Endpoint verifikasi bukti & image stream privat siap" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/pages/admin/AdminVerificationPage.jsx & AdminTopupVerificationPage.jsx",
        action: "CREATE",
        mustContain: [
          "Tabel antrean FIFO diurutkan berdasarkan tenggat grup/hold terdekat",
          "Tampilkan StatusBadge + BADGE MERAH TEGAS 'DUPLICATE_HASH' jika is_duplicate_hash === true",
          "Modal Preview Bukti Transfer: memuat gambar terproteksi via Axios blob (karena butuh Bearer token, bukan <img src> biasa!)",
          "Form Approve: input amount_received (default = amount_expected) untuk mengakomodasi nominal lebih (otomatis saldo) atau kurang (PAYMENT_CREDIT)",
          "Form Reject: Select alasan baku (Foto Buram, Rekening Salah, Nominal Kurang, Bukti Tidak Valid) + opsi 'Uang kurang telanjur masuk rekening?'",
          "Tangani error 403 Forbidden dengan Alert jelas jika admin mencoba memverifikasi ordernya sendiri"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Tarik Update Endpoint Verifikasi BE-2 & Reset Database Lokal",
        explanation: "Sebelum menyambungkan antrean verifikasi bukti transfer & top-up, pastikan sudah menarik update dev terbaru lalu jalankan migrate:fresh --seed di backend/ agar tabel payment_proofs dan wallet_transactions terbaru sinkron.",
        code: "git pull origin dev\ncd backend\nphp artisan migrate:fresh --seed"
      },
      {
        step: 2,
        heading: "Muat Gambar Bukti Privat dengan Blob URL (Bearer Token)",
        explanation: "Karena gambar bukti disimpan di disk private, tag <img src='/api/...'> biasa tidak membawa header Authorization Bearer. Ambil gambarnya memakai apiClient dengan responseType: 'blob' lalu buat URL.createObjectURL(blob).",
        code: "const res = await apiClient.get(`/admin/proofs/${proofId}/image`, { responseType: 'blob' });\nconst imageUrl = URL.createObjectURL(res.data);"
      },
      {
        step: 3,
        heading: "Tes Alur Verifikasi & Buka PR #1 ke dev",
        explanation: "Uji approve biasa, uji reject (pastikan muncul input revisi di sisi FE-1), uji badge DUPLICATE_HASH, dan uji self-approve 403. Buka PR #1 FE-2 ke dev.",
        code: "git add . && git commit -m \"feat(fe2): build FIFO payment & topup verification queues with private image viewer\"\ngit push -u origin fe2-lauren"
      }
    ],
    githubDeliverable: {
      branch: "fe2-lauren",
      prTarget: "dev",
      commitExample: "feat(fe2): build FIFO payment & topup verification queues with private image viewer",
      definitionOfDone: [
        "Gambar bukti transfer privat tampil sempurna di modal admin tanpa bisa dibuka oleh guest",
        "Badge DUPLICATE_HASH tampil mencolok jika hash bukti terdeteksi pernah diunggah sebelumnya",
        "PR #1 FE-2 masuk ke branch dev"
      ]
    },
    antiMistake: [
      "Jangan lupa panggil URL.revokeObjectURL(imageUrl) saat modal preview ditutup agar tidak terjadi memory leak!"
    ]
  },
  {
    id: "FE2-04",
    role: "FE2",
    phase: "Hari 3 — Manajemen Grup & Provisioning Kredensial/Invite",
    dayIndex: 3,
    startAt: "2026-11-30T09:00:00+08:00",
    deadline: "2026-11-30T15:00:00+08:00",
    title: "Bangun AdminGroupsPage & AdminGroupDetailPage (Buat Grup, Provisioning, Aktivasi & Batal Darurat)",
    summary: "Membangun pengelolaan seluruh grup patungan, pembuatan grup OPEN manual, halaman detail anggota & provisioning (SHARED_LOGIN vs INVITE), tombol aktivasi terkunci sebelum lengkap, dan pembatalan darurat.",
    dependsOn: [
      { taskId: "FE2-03", owner: "FE2", label: "PR #1 FE-2 selesai" },
      { taskId: "BE2-04", owner: "BE2", label: "Endpoint Group & Provisioning tersedia" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/pages/admin/AdminGroupsPage.jsx",
        action: "CREATE",
        mustContain: [
          "Tabs filter 8 status grup (Semua, OPEN, CLOSING, WAITING_CREDENTIALS, ACTIVE, dll)",
          "Modal 'Buat Grup Baru' (pilih Plan -> langsung buat grup berstatus OPEN)",
          "Countdown SLA pada grup WAITING_CREDENTIALS dan grace_ends_at pada grup CLOSING"
        ]
      },
      {
        path: "frontend/src/pages/admin/AdminGroupDetailPage.jsx",
        action: "CREATE",
        mustContain: [
          "Daftar seluruh order peserta dalam grup tersebut beserta statusnya",
          "Panel Provisioning dinamis berdasarkan access_type:",
          "- Jika SHARED_LOGIN: form input email akun, password baru, notes, dan input profile_label untuk masing-masing peserta PAID",
          "- Jika INVITE: daftar invite_email peserta + tombol 'Tandai Undangan Terkirim (SENT)' per baris order",
          "Tombol 'Aktivasi Grup (Set ACTIVE)' WAJIB DISABLED sampai data kredensial tersimpan / seluruh invite berstatus SENT",
          "Tombol 'Batalkan Grup Darurat' memakai ConfirmDialog dengan input alasan wajib"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Kunci Tombol Aktivasi Sampai Data Akses Lengkap",
        explanation: "Sesuai Invariant #8 llmfix.md: pastikan admin tidak bisa menekan 'Aktivasi Grup' jika belum menyimpan kredensial Shared Login atau masih ada anggota yang belum dikirim undangannya.",
        code: "const canActivate = group.status === 'WAITING_CREDENTIALS' && (group.access_type === 'SHARED_LOGIN' ? Boolean(group.has_credentials) : group.orders.every(o => o.status !== 'PAID' || o.invite_status === 'SENT'));"
      },
      {
        step: 2,
        heading: "Gunakan ConfirmDialog untuk Aksi Sensitif",
        explanation: "Aksi aktivasi dan pembatalan grup darurat (yang memicu auto-refund) wajib melalui modal ConfirmDialog agar admin tidak salah klik.",
        code: "// Gunakan komponen <ConfirmDialog /> dari Design System Leader"
      }
    ],
    githubDeliverable: {
      branch: "fe2-lauren",
      prTarget: "dev",
      commitExample: "feat(fe2): build AdminGroupsPage and AdminGroupDetailPage with provisioning & activation lock",
      definitionOfDone: [
        "Admin bisa membedakan alur provisioning produk INVITE vs SHARED_LOGIN",
        "Tombol Aktivasi terkunci sebelum data akses lengkap, dan sukses memindahkan grup & order menjadi ACTIVE"
      ]
    },
    antiMistake: [
      "Jangan tampilkan form email/password akun bersama untuk produk yang bertipe INVITE!"
    ]
  },
  {
    id: "FE2-05",
    role: "FE2",
    phase: "Hari 3 — Complaints Admin, Audit Logs & Integrasi Penuh",
    dayIndex: 3,
    startAt: "2026-11-30T15:00:00+08:00",
    deadline: "2026-11-30T21:00:00+08:00",
    title: "Bangun AdminComplaintsPage & AdminAuditLogsPage + Sambung Penuh API Operations & PR #2",
    summary: "Menyelesaikan halaman penanganan tiket komplain customer, penampil Audit Log read-only untuk pengawasan admin, memastikan seluruh mutasi meng-invalidate dashboard, dan membuka PR #2 ke dev.",
    dependsOn: [
      { taskId: "FE2-04", owner: "FE2", label: "Manajemen grup & provisioning selesai" },
      { taskId: "BE1-04", owner: "BE1", label: "Endpoint Complaints & Audit Logs tersedia" },
      { taskId: "BE2-05", owner: "BE2", label: "Endpoint operasi BE-2 lengkap" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/pages/admin/AdminComplaintsPage.jsx",
        action: "CREATE",
        mustContain: [
          "Tabel tiket komplain + filter status (OPEN, IN_PROGRESS, RESOLVED, CLOSED)",
          "Modal detail komplain dengan form input admin_reply & ubah status ke RESOLVED"
        ]
      },
      {
        path: "frontend/src/pages/admin/AdminAuditLogsPage.jsx",
        action: "CREATE",
        mustContain: [
          "Tabel READ-ONLY (tanpa tombol edit atau delete!) menampilkan timestamp UTC/WITA, nama admin pelaku, action, entity, reason, IP address, serta modal preview diff old_values vs new_values JSON"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Pastikan Audit Log Murni Read-Only",
        explanation: "Jangan sediakan tombol edit atau hapus di AdminAuditLogsPage karena Audit Log adalah bukti integritas sistem saat diperiksa dosen.",
        code: "// Tampilkan diff JSON secara rapi menggunakan <pre className='code-block-pre'>{JSON.stringify(log.new_values, null, 2)}</pre>"
      },
      {
        step: 2,
        heading: "Uji Penuh Seluruh Backpage & Buka PR #2 ke dev",
        explanation: "Pastikan ketika admin menyetujui pembayaran atau mengaktifkan grup, angka statistik di Dashboard dan badge antrean langsung ikut ter-update via invalidateQueries.",
        code: "git add . && git commit -m \"feat(fe2): build AdminComplaintsPage, read-only AuditLogsPage, and full API integration\"\ngit push -u origin fe2-lauren"
      }
    ],
    githubDeliverable: {
      branch: "fe2-lauren",
      prTarget: "dev",
      commitExample: "feat(fe2): build AdminComplaintsPage, read-only AuditLogsPage, and full API integration",
      definitionOfDone: [
        "Admin bisa membalas komplain dan melihat perubahan status langsung di dashboard customer FE-1",
        "Audit Log merekam setiap approve/reject, edit produk, provisioning, dan aksi pembatalan",
        "PR #2 FE-2 masuk ke dev"
      ]
    },
    antiMistake: [
      "Pastikan saat handleApplyDraft dari AI Generator Leader diuji nanti, seluruh field form produk di AdminProductFormPage terisi akurat tanpa error state undefined."
    ]
  },
  {
    id: "FE2-06",
    role: "FE2",
    phase: "Hari 4 — QA 8 Skenario Demo & Uji AI Product Generator",
    dayIndex: 4,
    startAt: "2026-12-01T09:00:00+08:00",
    deadline: "2026-12-01T20:00:00+08:00",
    title: "QA Bersama 8 Skenario Demo, Uji Panel AI Product Generator & Polish Backpage",
    summary: "Melakukan uji penuh backpage admin bersama tim, mengetes integrasi AI Product Generator (teks/suara) dari Leader ke form produk, dan membereskan 0 console error.",
    dependsOn: [
      { taskId: "L-07", owner: "LEADER", label: "Skenario demo dijalankan bersama Leader" },
      { taskId: "L-06", owner: "LEADER", label: "Panel AI Generator sudah aktif di dev" }
    ],
    filesToCreateOrEdit: [
      {
        path: "frontend/src/pages/admin/*",
        action: "EDIT",
        mustContain: [
          "Perbaikan tampilan tabel responsif pada layar laptop standar (1280px & 1366px)",
          "Pastikan 0 console error saat memicu error 403 self-approve"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Uji Integrasi AI Product Generator (Teks & Suara)",
        explanation: "Tarik branch dev terbaru yang sudah berisi AiProductGeneratorPanel dari Leader, buka halaman Tambah Produk, tes generate draft dengan suara/teks, lalu lengkapi harga di menu Plans dan Publish.",
        code: "git pull origin dev\nnpm run build"
      }
    ],
    githubDeliverable: {
      branch: "fe2-lauren",
      prTarget: "dev",
      commitExample: "fix(fe2): polish admin tables, verify AI draft apply flow, and ensure 0 console errors",
      definitionOfDone: [
        "Admin bisa mempraktekkan demo AI Product Generator -> Draft -> Isi Plan -> Publish -> Muncul di Frontpage",
        "0 error pada Console & Network 500 di seluruh halaman Backpage"
      ]
    },
    antiMistake: [
      "Pastikan admin menguji skenario 8 (mencoba approve order miliknya sendiri) dan melihat pesan penolakan 403 tampil jelas di modal!"
    ]
  }
];
