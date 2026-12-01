/**
 * Data Task Lengkap untuk Role: BE-2 (Backend Developer 2)
 * Fokus: Core Transaction Engine (Groups, Checkout Lock, PaymentProof, Ledger, Vault AES-256, 7 Cron)
 */
window.BARENGAN_TASKS = window.BARENGAN_TASKS || {};

window.BARENGAN_TASKS.BE2 = [
  {
    id: "BE2-01",
    role: "BE2",
    phase: "Hari 1 — Fondasi Transaksi, Migrations & SlotCounter",
    dayIndex: 1,
    startAt: "2026-11-28T14:00:00+08:00",
    deadline: "2026-11-28T22:00:00+08:00",
    title: "Terima Undangan Collaborator, Clone Repo Pusat & Buat Branch be2-lesmana",
    summary: "Menerima undangan Collaborator, clone repo pusat, membuat 6 migration inti transaksi sesuai 9 tambalan (draft_key, active_slot_key, payment_proofs dual-FK, idempotency_key), Model + Relasi, dan DatabaseSlotCounter di branch be2-lesmana.",
    dependsOn: [
      { taskId: "L-03", owner: "LEADER", label: "Tunggu Leader merilis Base Laravel + docs/erd.md di branch dev (tag v0.1.0-base)" },
      { taskId: "BE1-01", owner: "BE1", label: "Pastikan struktur tabel plans di docs/erd.md sesuai sebelum jalankan foreign key" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/database/migrations/2026_12_01_000006_create_groups_table.php",
        action: "CREATE",
        mustContain: [
          "id, code (varchar 30 unique), plan_id (FK ke plans), creator_user_id (FK ke users), status (8 status enum/varchar)",
          "Snapshot: price_snapshot (decimal 12,2), capacity_snapshot (int), duration_days_snapshot (int), access_type_snapshot",
          "Generated Column Nullable: draft_key VARCHAR(100) GENERATED ALWAYS AS (IF(status = 'DRAFT', CONCAT(creator_user_id, ':', plan_id), NULL)) STORED UNIQUE",
          "Timestamps: opened_at, expires_at, grace_ends_at, full_at, credential_due_at, starts_at, ends_at, cancel_reason, timestamps"
        ]
      },
      {
        path: "backend/database/migrations/2026_12_01_000007_create_orders_table.php",
        action: "CREATE",
        mustContain: [
          "id, order_code (unique), group_id (FK ke groups), user_id (FK ke users), status (8 status), payment_method ('BANK_TRANSFER'|'WALLET')",
          "price_snapshot (decimal 12,2), idempotency_key (varchar 100 unique), terms_accepted_at (timestamp)",
          "Generated Column Nullable: active_slot_key VARCHAR(100) GENERATED ALWAYS AS (IF(status IN ('AWAITING_PAYMENT','PENDING_VERIFICATION','REVISION_REQUIRED','PAID','ACTIVE'), CONCAT(group_id, ':', user_id), NULL)) STORED UNIQUE",
          "hold_expires_at, revision_expires_at, rejection_count (tinyint default 0), invite_email (nullable), invite_status (nullable), profile_label (nullable), cancel_reason (nullable)"
        ]
      },
      {
        path: "backend/database/migrations/2026_12_01_000008_create_wallet_transactions_table.php",
        action: "CREATE",
        mustContain: [
          "id, user_id (FK ke users), order_id (FK nullable ke orders), type ('TOPUP','CHECKOUT_DEBIT','REFUND','PAYMENT_CREDIT','ADJUSTMENT')",
          "status ('PENDING','POSTED','REJECTED'), amount (decimal 12,2 unsigned), direction ('CREDIT'|'DEBIT'), balance_after (decimal 12,2 unsigned)",
          "idempotency_key (varchar 120 unique) — wajib untuk anti-refund ganda & payment_credit",
          "note (varchar 255 nullable), verified_by (FK nullable ke users), verified_at (timestamp nullable)"
        ]
      },
      {
        path: "backend/database/migrations/2026_12_01_000009_create_payment_proofs_table.php",
        action: "CREATE",
        mustContain: [
          "id, order_id (FK nullable ke orders), wallet_transaction_id (FK nullable ke wallet_transactions) — DUAL-FK NULLABLE!",
          "user_id (FK ke users), file_path (varchar 255), file_hash (varchar 64 index), is_duplicate_hash (boolean default false)",
          "amount_declared (decimal 12,2), amount_received (decimal 12,2 nullable), status ('PENDING','APPROVED','REJECTED')",
          "rejection_reason (varchar 255 nullable), reviewed_by (FK nullable ke users), reviewed_at (timestamp nullable)"
        ]
      },
      {
        path: "backend/database/migrations/2026_12_01_000010_create_credentials_table.php & ...000011_create_credential_access_logs_table.php",
        action: "CREATE",
        mustContain: [
          "credentials: id, group_id (FK unique ke groups), account_email (varchar 255), encrypted_password (text), notes (text nullable), version (int default 1), updated_by",
          "credential_access_logs: id, credential_id (FK), user_id (FK), order_id (FK), ip_address, user_agent, accessed_at"
        ]
      },
      {
        path: "backend/app/Services/Group/DatabaseSlotCounter.php & TransactionServiceProvider.php",
        action: "CREATE",
        mustContain: [
          "Implementasi interface Contracts/SlotCounter: menghitung order pada grup berstatus (AWAITING_PAYMENT, PENDING_VERIFICATION, REVISION_REQUIRED, PAID, ACTIVE)",
          "Bind SlotCounter::class -> DatabaseSlotCounter::class"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Terima Undangan Collaborator, Clone Repo Pusat & Buat Branch be2-lesmana",
        explanation: "Terima undangan Collaborator di GitHub Notifications, langsung clone repo pusat, dan buat branch tetap be2-lesmana. Panduan lengkap dengan screenshot tersedia di ./tutorial1.html.",
        code: "git clone https://github.com/sumestawsome/barengan.id.git\ncd barengan.id\ngit checkout -b be2-lesmana"
      },
      {
        step: 2,
        heading: "Tulis Generated Column MySQL dengan DB::statement / storedAs()",
        explanation: "Di Laravel 12, gunakan ->storedAs(...) pada migration agar MySQL hanya mengunci uniqueness saat statusnya DRAFT atau aktif, sehingga user tetap boleh punya banyak riwayat grup/order CANCELLED.",
        code: "$table->string('active_slot_key', 100)\n  ->nullable()\n  ->storedAs(\"IF(status IN ('AWAITING_PAYMENT','PENDING_VERIFICATION','REVISION_REQUIRED','PAID','ACTIVE'), CONCAT(group_id, ':', user_id), NULL)\")\n  ->unique();"
      },
      {
        step: 3,
        heading: "Tarik PR BE1-01 (jika sudah merge) & Tes Migrate + Buka PR #1",
        explanation: "Pastikan seluruh 13 tabel terbentuk mulus di MySQL tanpa error foreign key, lalu buka PR #1 ke dev.",
        code: "php artisan migrate:fresh --seed\ngit add . && git commit -m \"feat(be2): add transaction migrations, models, and DatabaseSlotCounter\"\ngit push -u origin be2-lesmana"
      }
    ],
    githubDeliverable: {
      branch: "be2-lesmana",
      prTarget: "dev",
      commitExample: "feat(be2): add transaction migrations, models, and DatabaseSlotCounter",
      definitionOfDone: [
        "Generated column draft_key dan active_slot_key berhasil diuji di MySQL (bisa buat 2 order CANCELLED, tapi ditolak jika 2 order aktif di grup sama)",
        "DatabaseSlotCounter terhubung ke kontrak SlotCounter dan siap dipakai BE-1",
        "PR #1 dibuka ke dev"
      ]
    },
    antiMistake: [
      "JANGAN membuat unique index (order_id, type) di wallet_transactions! Gunakan kolom idempotency_key UNIQUE.",
      "Pastikan payment_proofs memiliki order_id NULLABLE dan wallet_transaction_id NULLABLE."
    ]
  },
  {
    id: "BE2-02",
    role: "BE2",
    phase: "Hari 2 — Engine Grup & Checkout Atomic Lock",
    dayIndex: 2,
    startAt: "2026-11-29T09:00:00+08:00",
    deadline: "2026-11-29T15:00:00+08:00",
    title: "Engine Grup (DRAFT/OPEN) & Checkout Atomic Lock (SELECT ... FOR UPDATE)",
    summary: "Mengimplementasikan Request Grup Baru (langsung DRAFT), Gabung Grup OPEN, Checkout atomik anti-race-condition (lockForUpdate), pemangkasan timer hold, batal mandiri terbatas, dan ganti metode bayar.",
    dependsOn: [
      { taskId: "BE2-01", owner: "BE2", label: "Migration & Model BE-2 selesai" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/app/Services/Group/GroupLifecycleService.php",
        action: "CREATE",
        mustContain: [
          "requestNewGroup(User $user, Plan $plan): langsung buat grup status DRAFT (tanpa approval admin!), tangkap exception duplicate draft_key -> lempar 409",
          "activateDraftToOpen(Group $group): dipanggil saat order peserta #1 PAID, ubah DRAFT -> OPEN dan set expires_at = now() + open_duration_hours",
          "checkAndMarkFull(Group $group): jika jumlah order PAID == capacity_snapshot -> ubah ke WAITING_CREDENTIALS dan set credential_due_at"
        ]
      },
      {
        path: "backend/app/Services/Order/CheckoutService.php",
        action: "CREATE",
        mustContain: [
          "Bungkus seluruh checkout dalam DB::transaction()",
          "Kunci baris grup dengan Group::where('id', $groupId)->lockForUpdate()->firstOrFail()",
          "Validasi: grup OPEN atau DRAFT milik creator, belum lewat expires_at, usedSlots < capacity_snapshot, user belum punya active_slot_key, terms_accepted = true, dan invite_email wajib ada jika access_type === INVITE",
          "Jika payment_method === WALLET: kunci baris users WHERE id FOR UPDATE, validasi balance >= price, langsung debit via WalletService dan set order = PAID",
          "Jika BANK_TRANSFER: set hold_expires_at = min(now()->addMinutes(holdMinutes), $group->expires_at ?? now()->addMinutes(holdMinutes)), status = AWAITING_PAYMENT",
          "cancelOrder(Order $order, User $user): HANYA boleh jika status IN [AWAITING_PAYMENT, REVISION_REQUIRED]! Jika PAID lempar 403/422. Jika order #1 grup DRAFT batal -> grup DRAFT ikut CANCELLED",
          "switchToWallet(Order $order, User $user): boleh selama AWAITING_PAYMENT atau REVISION_REQUIRED, TANPA memperpanjang timer"
        ]
      },
      {
        path: "backend/app/Http/Controllers/Api/Customer/CheckoutController.php & OrderController.php",
        action: "CREATE",
        mustContain: [
          "POST /orders/request-group, POST /orders/checkout, GET /orders, GET /orders/{id}, POST /orders/{id}/cancel, POST /orders/{id}/switch-to-wallet"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Tarik Update dev & Sinkronkan Database Lokal",
        explanation: "Sebelum mulai membangun engine grup dan CheckoutService di Hari 2, tarik update dev terbaru lalu jalankan migrate:fresh --seed agar seluruh migration, model, dan service provider terbaru dari BE-1 dan Leader langsung sinkron.",
        code: "git pull origin dev\ncd backend\nphp artisan migrate:fresh --seed"
      },
      {
        step: 2,
        heading: "Tulis Atomic Lock CheckoutService dengan Benar",
        explanation: "Urutan lock dalam DB::transaction sangat krusial untuk mencegah deadlock dan overselling: selalu kunci Group dulu, baru hitung slot dari database, lalu jika pakai WALLET kunci baris User.",
        code: "return DB::transaction(function () use ($user, $dto) {\n  $group = Group::where('id', $dto['group_id'])->lockForUpdate()->firstOrFail();\n  if ($this->slotCounter->countUsedSlots($group->id) >= $group->capacity_snapshot) {\n    throw new SlotFullException('Maaf, kuota grup baru saja penuh.');\n  }\n  // Lanjut buat order...\n});"
      },
      {
        step: 3,
        heading: "Terapkan Pembatalan Mandiri Terbatas",
        explanation: "Sesuai keputusan final llmfix.md: user TIDAK BOLEH membatalkan order yang sudah PAID. Tolak dengan pesan jelas jika status order adalah PAID atau PENDING_VERIFICATION.",
        code: "if (!in_array($order->status, [OrderStatus::AWAITING_PAYMENT, OrderStatus::REVISION_REQUIRED])) {\n  throw new BusinessException('Order yang sudah dibayar atau sedang diverifikasi tidak dapat dibatalkan mandiri.', 422);\n}"
      }
    ],
    githubDeliverable: {
      branch: "be2-lesmana",
      prTarget: "dev",
      commitExample: "feat(be2): implement group engine and atomic lockForUpdate checkout service",
      definitionOfDone: [
        "Checkout paralel tidak pernah melebihi kapasitas grup",
        "Request grup baru langsung membuat DRAFT dan otomatis menjadi OPEN saat peserta #1 PAID via saldo",
        "Tombol batal mandiri hanya bekerja untuk AWAITING_PAYMENT & REVISION_REQUIRED"
      ]
    },
    antiMistake: [
      "Selalu jalankan 'php artisan migrate:fresh --seed' di folder backend/ setiap habis 'git pull origin dev' agar migration dan provider terbaru dari BE-1 serta Leader langsung sinkron di MySQL lokal!",
      "Jangan pernah percaya harga atau sisa slot yang dikirim dari frontend! Selalu baca dari tabel plans/groups di server.",
      "Jangan lupa: jika grup masih DRAFT (belum punya expires_at), hold_expires_at = now + 30 menit!"
    ]
  },
  {
    id: "BE2-03",
    role: "BE2",
    phase: "Hari 2 — Upload Bukti Privat, Verifikasi Admin & Ledger",
    dayIndex: 2,
    startAt: "2026-11-29T15:00:00+08:00",
    deadline: "2026-11-29T21:00:00+08:00",
    title: "Upload Bukti Bayar Privat (SHA-256), Verifikasi Admin (Anti Self-Approve) & Wallet Ledger",
    summary: "Mengimplementasikan upload bukti transfer privat untuk Order & Top-Up, antrean review admin FIFO (blokir self-approve 403, kurang/lebih bayar, revisi 2 jam maks 3x), dan buku besar saldo immutable.",
    dependsOn: [
      { taskId: "BE2-02", owner: "BE2", label: "Checkout & Order sudah tersedia" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/app/Services/Wallet/WalletService.php",
        action: "CREATE",
        mustContain: [
          "requestTopup(User $user, $amount, UploadedFile $file): buat WalletTransaction status PENDING + PaymentProof dengan wallet_transaction_id terisi & order_id=null",
          "postLedgerCredit(User $user, float $amount, WalletTransactionType $type, string $idempotencyKey, ?int $orderId, string $note): kunci user FOR UPDATE, cek idempotencyKey, tambah balance, simpan ledger status POSTED",
          "debitForCheckout(User $user, float $amount, int $orderId): kunci user FOR UPDATE, pastikan balance >= amount (lempar InsufficientBalanceException jika kurang), kurangi balance, catat CHECKOUT_DEBIT POSTED",
          "verifyTopup(WalletTransaction $tx, User $admin, bool $approve, ?string $reason): HANYA boleh jika status === PENDING (ubah sekali ke POSTED/REJECTED, blokir jika sudah POSTED!)"
        ]
      },
      {
        path: "backend/app/Services/Order/VerificationService.php",
        action: "CREATE",
        mustContain: [
          "uploadOrderProof(Order $order, User $user, UploadedFile $file, float $amountDeclared): simpan ke disk 'private', hitung hash_file('sha256'), cek apakah hash sudah ada -> set is_duplicate_hash = true (JANGAN tolak upload!), ubah order ke PENDING_VERIFICATION",
          "verifyOrderProof(PaymentProof $proof, User $admin, array $payload): WAJIB cek $order->user_id !== $admin->id (jika sama lempar 403 Forbidden + catat AuditLogger!)",
          "Jika APPROVE: terima amount_received. Jika grup sudah EXPIRED/final -> kreditkan ke saldo sebagai PAYMENT_CREDIT (idempoten payment_credit:proof:{id}) & order REFUNDED. Jika masih OPEN/DRAFT/CLOSING -> order PAID, jika amount_received > price -> kelebihan masuk PAYMENT_CREDIT ke dompet, lalu panggil GroupLifecycleService (DRAFT->OPEN atau checkFull)",
          "Jika REJECT: jika group status CLOSING atau rejection_count >= 2 (penolakan ke-3) -> order CANCELLED permanen (jika CLOSING evaluasi apakah grup jadi mustahil penuh -> EXPIRED). Jika masih OPEN/DRAFT & rejection_count < 2 -> order REVISION_REQUIRED + revision_expires_at = now + 2 jam, jika uang kurang terlanjur masuk (amount_received > 0) -> kreditkan ke PAYMENT_CREDIT!",
          "Setiap aksi admin WAJIB memanggil AuditLogger::log()"
        ]
      },
      {
        path: "backend/app/Http/Controllers/Api/Customer/PaymentProofController.php & WalletController.php",
        action: "CREATE",
        mustContain: [
          "POST /orders/{id}/proof, GET /wallet, POST /wallet/topup"
        ]
      },
      {
        path: "backend/app/Http/Controllers/Api/Admin/VerificationController.php",
        action: "CREATE",
        mustContain: [
          "GET /admin/verifications/orders (urut FIFO tenggat terdekat), GET /admin/verifications/topups",
          "GET /admin/proofs/{id}/image (stream file dari disk 'private' hanya untuk admin yang terautentikasi)",
          "POST /admin/verifications/orders/{proofId}, POST /admin/verifications/topups/{txId}"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Amankan Bukti Transfer di Disk Private",
        explanation: "Jangan pernah simpan bukti transfer di disk public agar tidak bisa dibuka orang lain via URL. Simpan di disk private dan buat endpoint khusus admin untuk men-stream gambar tersebut.",
        code: "$path = $file->store('payment-proofs', 'private');\n$hash = hash_file('sha256', Storage::disk('private')->path($path));\n$isDuplicate = PaymentProof::where('file_hash', $hash)->exists();"
      },
      {
        step: 2,
        heading: "Kunci Aturan Self-Approve 403 & Dual-FK Ledger",
        explanation: "Pastikan blokir 403 berjalan saat admin mencoba approve ordernya sendiri, dan pastikan baris ledger yang sudah POSTED tidak bisa dimodifikasi lagi.",
        code: "if ($order->user_id === $admin->id) {\n  $this->auditLogger->log($admin->id, 'SELF_APPROVE_ATTEMPT', 'order', $order->id, null, null, 'Diblokir sistem');\n  throw new BusinessException('Admin dilarang memverifikasi order miliknya sendiri.', 403);\n}"
      },
      {
        step: 3,
        heading: "Tes di Postman & Buka PR #2 ke dev (Target 21:00)",
        explanation: "Uji upload bukti, lihat badge is_duplicate_hash saat hash sama diunggah lagi, uji kurang bayar/lebih bayar, dan uji admin self-approve 403. Buka PR #2 ke dev.",
        code: "git add . && git commit -m \"feat(be2): add private proof upload, FIFO verification, and immutable wallet ledger\"\ngit push -u origin be2-lesmana"
      }
    ],
    githubDeliverable: {
      branch: "be2-lesmana",
      prTarget: "dev",
      commitExample: "feat(be2): add private proof upload, FIFO verification, and immutable wallet ledger",
      definitionOfDone: [
        "Admin melihat gambar bukti transfer dari disk private via endpoint terproteksi",
        "Admin tidak bisa menyetujui pesanannya sendiri (HTTP 403)",
        "Nominal lebih otomatis masuk saldo, nominal kurang jadi PAYMENT_CREDIT, dan duplikat file_hash memicu flag peringatan"
      ]
    },
    antiMistake: [
      "Jangan tolak upload bukti hanya karena file_hash duplikat! Simpan is_duplicate_hash = true agar admin yang memverifikasi.",
      "Pastikan tidak ada Role Superadmin: koreksi salah approve cukup dicek $approver->id !== $originalAdminId."
    ]
  },
  {
    id: "BE2-04",
    role: "BE2",
    phase: "Hari 3 — Credential Vault AES-256 & Provisioning Admin",
    dayIndex: 3,
    startAt: "2026-11-30T09:00:00+08:00",
    deadline: "2026-11-30T12:30:00+08:00",
    title: "Implementasi Credential Vault (Server-Side Decrypt AES-256) & Admin Provisioning",
    summary: "Membangun enkripsi & dekripsi kredensial di server (tanpa membocorkan kunci ke browser), pencatatan credential_access_logs, serta workflow provisioning INVITE vs SHARED_LOGIN dan aktivasi grup.",
    dependsOn: [
      { taskId: "BE2-03", owner: "BE2", label: "PR #2 BE-2 sudah di-merge" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/app/Services/Vault/CredentialService.php",
        action: "CREATE",
        mustContain: [
          "storeSharedCredential(Group $group, User $admin, string $email, string $plainPassword, array $orderProfileLabels): enkripsi password dengan Crypt::encryptString($plainPassword), naikkan version jika rotasi insiden, simpan profile_label di tiap order",
          "updateInviteStatus(Order $order, User $admin, InviteStatus $status): update invite_status (PENDING -> SENT) untuk tipe INVITE",
          "activateGroup(Group $group, User $admin): VALIDASI KERAS: jika SHARED_LOGIN wajib ada record credentials; jika INVITE wajib semua order PAID sudah invite_status === SENT! Baru ubah grup & order ke ACTIVE, set starts_at = now(), ends_at = now()->addDays(duration_days_snapshot)",
          "revealForCustomer(Order $order, User $user, Request $request): HANYA jika $order->user_id === $user->id DAN $order->status === ACTIVE! Dekripsi di server via Crypt::decryptString(), catat baris baru ke credential_access_logs"
        ]
      },
      {
        path: "backend/app/Http/Controllers/Api/Customer/VaultController.php & Admin/GroupController.php & ProvisioningController.php",
        action: "CREATE",
        mustContain: [
          "GET /vault/orders/{orderId} (customer melihat akses Vault atau status invite)",
          "GET /admin/groups, POST /admin/groups (admin buat grup OPEN manual), GET /admin/groups/{id}, POST /admin/groups/{id}/credentials, POST /admin/groups/{id}/activate, POST /admin/groups/{id}/cancel"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Enkripsi & Dekripsi Wajib di Server (Laravel Crypt)",
        explanation: "Sesuai tambalan #5 di brainstorminggeminifinal.md: JANGAN kirim ciphertext dan key ke React! Seluruh dekripsi dilakukan di server Laravel menggunakan APP_KEY (AES-256-CBC).",
        code: "// Saat admin simpan:\n'encrypted_password' => Crypt::encryptString($plainPassword),\n// Saat customer buka Vault (order harus ACTIVE!):\n'password' => Crypt::decryptString($credential->encrypted_password),"
      },
      {
        step: 2,
        heading: "Kunci Syarat Aktivasi Grup",
        explanation: "Jangan biarkan grup berubah ke ACTIVE sebelum semua data akses terisi lengkap. Untuk produk SHARED_LOGIN cek tabel credentials; untuk INVITE cek semua order PAID sudah berstatus invite SENT.",
        code: "if ($group->access_type_snapshot === AccessType::INVITE) {\n  $pendingInvites = $group->orders()->where('status', OrderStatus::PAID)->where('invite_status', '!=', InviteStatus::SENT)->count();\n  if ($pendingInvites > 0) throw new BusinessException('Masih ada undangan email yang belum dikirim!', 422);\n}"
      }
    ],
    githubDeliverable: {
      branch: "be2-lesmana",
      prTarget: "dev",
      commitExample: "feat(be2): implement server-decrypted AES-256 Credential Vault and admin provisioning",
      definitionOfDone: [
        "Customer dengan order WAITING_CREDENTIALS ditolak (403/422) saat hit endpoint Vault",
        "Customer dengan order ACTIVE mendapat password plaintext terdekripsi dan tercatat di credential_access_logs"
      ]
    },
    antiMistake: [
      "Jangan pernah menaruh password akun vendor ke dalam Laravel Log (Log::info) atau response API selain endpoint Vault!"
    ]
  },
  {
    id: "BE2-05",
    role: "BE2",
    phase: "Hari 3 — Idempotent Auto-Refund, 7 Cron Commands & Lazy Validation",
    dayIndex: 3,
    startAt: "2026-11-30T12:30:00+08:00",
    deadline: "2026-11-30T16:00:00+08:00",
    title: "Implementasi RefundService Idempoten, 7 Cron Scheduler 1 Menit & Lazy API Validation",
    summary: "Mengisi 7 Artisan Command jadwal 1 menit (timeout, closing 12j, auto-refund idempoten, SLA 48j, masa aktif) plus middleware pengecekan tenggat pasif di API.",
    dependsOn: [
      { taskId: "BE2-04", owner: "BE2", label: "Vault & Group Controller selesai" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/app/Services/Wallet/RefundService.php",
        action: "CREATE",
        mustContain: [
          "refundGroupOrders(Group $group, string $reason): loop semua order berstatus PAID (atau ACTIVE jika force majeure)",
          "Gunakan DB::transaction(): kunci order, pastikan status masih PAID/ACTIVE, ubah ke REFUNDED, panggil WalletService::postLedgerCredit dengan idempotency_key = 'refund:order:' . $order->id",
          "Tangkap UniqueConstraintViolationException jika dieksekusi bersamaan oleh Cron kedua -> aman tanpa error/double saldo!"
        ]
      },
      {
        path: "backend/app/Console/Commands/* (7 Commands)",
        action: "EDIT",
        mustContain: [
          "1. ExpirePaymentHolds: AWAITING_PAYMENT lewat hold_expires_at -> CANCELLED (plus jika grup DRAFT -> grup CANCELLED)",
          "2. ExpireRevisions: REVISION_REQUIRED lewat revision_expires_at -> CANCELLED",
          "3. EvaluateGroupExpiry: OPEN lewat expires_at -> hitung (PAID + PENDING_VERIFICATION >= capacity) -> CLOSING (set grace_ends_at) atau langsung EXPIRED",
          "4. EvaluateClosingGrace: CLOSING lewat grace_ends_at -> EXPIRED",
          "5. ProcessRefunds: cari grup EXPIRED/CANCELLED yang masih punya order PAID -> jalankan RefundService",
          "6. EnforceCredentialSla: WAITING_CREDENTIALS lewat credential_due_at (48 jam) -> grup CANCELLED",
          "7. ProcessSubscriptionLifecycle: ACTIVE lewat ends_at -> grup & semua order ACTIVE menjadi COMPLETED"
        ]
      },
      {
        path: "backend/app/Http/Middleware/LazyDeadlineEvaluation.php",
        action: "CREATE",
        mustContain: [
          "Sebelum endpoint checkout/upload bukti memproses, cek cepat jika hold_expires_at / expires_at grup sudah lewat -> eksekusi timeout/expiry seketika di request itu agar tidak tergantung cron jika cron sempat mati"
        ]
      },
      {
        path: "backend/routes/api/transactions.php & admin-ops.php & docs/postman/be2-transaction.postman_collection.json",
        action: "EDIT",
        mustContain: [
          "Seluruh route BE-2 lengkap dan koleksi Postman diexport ke docs/postman/"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Pastikan Cron Aman Dijalankan Berulang (Idempoten)",
        explanation: "Saat menguji ProcessRefunds, jalankan command-nya dua kali berturut-turut di terminal. Saldo user hanya boleh bertambah satu kali karena ada idempotency_key.",
        code: "php artisan barengan:process-refunds\nphp artisan barengan:process-refunds\n# Cek di MySQL tabel wallet_transactions: hanya ada 1 baris refund:order:{id}!"
      },
      {
        step: 2,
        heading: "Uji Semua Scheduler dengan schedule:work",
        explanation: "Jalankan worker scheduler lokal Laravel untuk memastikan ke-7 command jalan tiap 1 menit tanpa crash.",
        code: "php artisan schedule:list\nphp artisan schedule:work"
      },
      {
        step: 3,
        heading: "Export Postman BE-2 & Buka PR #3 ke dev (Target 16:00)",
        explanation: "Kirim PR #3 ke branch dev agar FE-1 dan FE-2 bisa menguji seluruh siklus lengkap sampai Vault dan Auto-Refund hari ini juga.",
        code: "git add . && git commit -m \"feat(be2): implement idempotent RefundService, 7 cron commands, and lazy validation\"\ngit push -u origin be2-lesmana"
      }
    ],
    githubDeliverable: {
      branch: "be2-lesmana",
      prTarget: "dev",
      commitExample: "feat(be2): implement idempotent RefundService, 7 cron commands, and lazy validation",
      definitionOfDone: [
        "Seluruh 7 Artisan Command berjalan sukses via php artisan schedule:run",
        "Auto-refund terbukti idempoten saat dipanggil berulang kali",
        "Grup dengan PAID + PENDING < capacity langsung EXPIRED tanpa mampir ke CLOSING",
        "PR #3 + Postman BE-2 masuk ke dev"
      ]
    },
    antiMistake: [
      "Order yang masih PENDING_VERIFICATION saat grup EXPIRED TIDAK BOLEH langsung di-refund otomatis! Biarkan di antrean admin agar dicek mutasi banknya dulu."
    ]
  },
  {
    id: "BE2-06",
    role: "BE2",
    phase: "Hari 4 — QA 8 Skenario Demo & Uji Concurrency",
    dayIndex: 4,
    startAt: "2026-12-01T09:00:00+08:00",
    deadline: "2026-12-01T20:00:00+08:00",
    title: "QA Bersama 8 Skenario Demo (Race Condition, CLOSING, Auto-Refund, Vault, 403)",
    summary: "Memastikan seluruh engine transaksi lolos uji ekstrem (2 request checkout paralel di slot terakhir, timeout menit demo, idempoten refund, dan blokir self-approve) serta menulis feature test.",
    dependsOn: [
      { taskId: "L-07", owner: "LEADER", label: "Skenario demo dijalankan bersama Leader" }
    ],
    filesToCreateOrEdit: [
      {
        path: "backend/tests/Feature/Transaction/CheckoutAndRefundTest.php",
        action: "CREATE",
        mustContain: [
          "Test blokir self-approve admin 403",
          "Test idempoten refund dijalankan 2x",
          "Test evaluasi OPEN -> CLOSING vs langsung EXPIRED"
        ]
      }
    ],
    tutorialSteps: [
      {
        step: 1,
        heading: "Uji Race Condition & Cron di Mode Demo Menit",
        explanation: "Jalankan php artisan test dan lakukan simulasi demo bersama FE-1 & FE-2 menggunakan DemoScenarioSeeder.",
        code: "php artisan test --filter=CheckoutAndRefundTest"
      }
    ],
    githubDeliverable: {
      branch: "be2-lesmana",
      prTarget: "dev",
      commitExample: "test(be2): add transaction feature tests and polish edge cases",
      definitionOfDone: [
        "Semua test BE-2 hijau dan 8 skenario demo wajib berjalan mulus",
        "Postman Collection BE-2 terupdate lengkap"
      ]
    },
    antiMistake: [
      "Pastikan saat mode demo berakhir atau diuji ulang, storage/app/private tetap bersih dan tidak ada error file missing."
    ]
  }
];
