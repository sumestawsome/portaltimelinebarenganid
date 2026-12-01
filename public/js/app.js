/**
 * Barengan.id — Portal Timeline, To-Do List & Tutorial Step-by-Step
 * Pure Vanilla JS + Tailwind CDN + Lucide Icons CDN (Cloudflare Pages & file:// ready)
 */
(function () {
  "use strict";

  const STORAGE_SESSION_KEY = "barengan_portal_session_v1";
  const STORAGE_DONE_KEY = "barengan_portal_done_tasks_v1";
  const STORAGE_DOD_KEY = "barengan_portal_dod_checks_v1";
  const STORAGE_SYNCED_DEPS_KEY = "barengan_portal_synced_deps_v1";

  const state = {
    sessionRole: null,      // Role akun yang login: LEADER | BE1 | BE2 | FE1 | FE2
    viewRole: null,         // Role yang sedang ditampilkan (untuk LEADER Audit View)
    activeTab: "todo",      // todo | master | github | patches
    dayFilter: "ALL",       // ALL | 1 | 2 | 3 | 4 | 5
    statusFilter: "ALL",    // ALL | OVERDUE | SOON | READY | WAITING | DONE
    selectedTaskId: null,   // Task ID yang sedang dibuka di Modal
    modalTab: "flow",       // flow | files | tutorial | github
    simulatedNowIso: "LIVE",// LIVE atau timestamp simulasi untuk audit LEADER
    completed: {},          // Map: { "L-01": { done: true, updatedBy: "LEADER", updatedAt: "..." } }
    syncStatus: "idle",     // idle | syncing | saving | synced | error
    lastSyncedAt: null,     // Date object sinkronisasi terakhir
    pendingWrites: 0,       // Jumlah request POST yang sedang berjalan
    lastWriteAt: 0,         // Timestamp write terakhir (mencegah stale polling menimpa)
    isFetchingCloud: false  // Cegah polling GET bertumpuk
  };

  // =========================================================================
  // UTILITIES
  // =========================================================================
  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.error("LocalStorage error:", e);
    }
  }

  function getSyncedDepsMap() {
    return loadJson(STORAGE_SYNCED_DEPS_KEY, {});
  }

  function getDodMap() {
    return loadJson(STORAGE_DOD_KEY, {});
  }

  function isTaskCompleted(taskId) {
    const entry = state.completed[taskId];
    return typeof entry === "object" && entry !== null ? Boolean(entry.done) : Boolean(entry);
  }

  function isTaskDone(taskId) {
    return isTaskCompleted(taskId);
  }

  function isDependencySatisfied(depTaskId) {
    const synced = getSyncedDepsMap();
    return Boolean(isTaskCompleted(depTaskId) || synced[depTaskId]);
  }

  function getAllTasksFlat() {
    const all = [];
    const roles = ["LEADER", "BE1", "BE2", "FE1", "FE2"];
    roles.forEach((r) => {
      const list = window.BARENGAN_TASKS[r] || [];
      list.forEach((t) => all.push(t));
    });
    return all;
  }

  function findTaskById(taskId) {
    return getAllTasksFlat().find((t) => t.id === taskId) || null;
  }

  function getNowDate() {
    if (state.simulatedNowIso !== "LIVE") {
      return new Date(state.simulatedNowIso);
    }
    return new Date();
  }

  function formatWitaDateTime(dateObj) {
    try {
      return new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Makassar",
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(dateObj) + " WITA";
    } catch {
      return dateObj.toLocaleString("id-ID") + " WITA";
    }
  }

  function formatShortWitaTime(isoStr) {
    try {
      const d = new Date(isoStr);
      const dayPart = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Makassar",
        day: "2-digit",
        month: "short"
      }).format(d);
      const timePart = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Makassar",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(d);
      return `${dayPart}, ${timePart} WITA`;
    } catch {
      return isoStr;
    }
  }

  function computeTaskStatus(task) {
    if (isTaskDone(task.id)) {
      return {
        code: "DONE",
        label: "Selesai",
        badgeClass: "bg-emerald-50 text-emerald-700",
        cardAccent: "border-l-4 border-l-emerald-500"
      };
    }

    const nowMs = getNowDate().getTime();
    const deadlineMs = new Date(task.deadline).getTime();
    const diffMs = deadlineMs - nowMs;
    const threeHoursMs = 3 * 60 * 60 * 1000;

    const unmetDeps = (task.dependsOn || []).filter((d) => !isDependencySatisfied(d.taskId));

    if (diffMs < 0) {
      return {
        code: "OVERDUE",
        label: "Terlambat / Overdue",
        badgeClass: "bg-red-50 text-red-700",
        cardAccent: "border-l-4 border-l-red-500",
        unmetDeps
      };
    }

    if (diffMs <= threeHoursMs) {
      return {
        code: "SOON",
        label: "Mepet (< 3 Jam)",
        badgeClass: "bg-amber-50 text-amber-700",
        cardAccent: "border-l-4 border-l-amber-500",
        unmetDeps
      };
    }

    if (unmetDeps.length > 0) {
      return {
        code: "WAITING",
        label: "Menunggu Prasyarat",
        badgeClass: "bg-slate-100 text-slate-600",
        cardAccent: "border-l-4 border-l-slate-300",
        unmetDeps
      };
    }

    return {
      code: "READY",
      label: "Siap Dikerjakan",
      badgeClass: "bg-[#EFF6FF] text-[#023E8A]",
      cardAccent: "border-l-4 border-l-[#023E8A]",
      unmetDeps: []
    };
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const colors = {
      success: "bg-white border-emerald-200 text-emerald-800",
      error: "bg-white border-red-200 text-red-800",
      warning: "bg-white border-amber-200 text-amber-800",
      info: "bg-white border-slate-200 text-slate-900"
    };

    const dotColors = {
      success: "bg-emerald-500",
      error: "bg-red-500",
      warning: "bg-amber-500",
      info: "bg-[#023E8A]"
    };

    const toast = document.createElement("div");
    toast.className = `pointer-events-auto rounded-lg border shadow-sm px-4 py-3 text-sm font-medium flex items-center gap-2.5 ${colors[type] || colors.info}`;
    toast.innerHTML = `<span class="w-2 h-2 rounded-full shrink-0 ${dotColors[type] || dotColors.info}"></span><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function copyToClipboard(text, successMsg = "Berhasil disalin ke clipboard!") {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg, "success")).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg, "success");
    } catch {
      showToast("Gagal menyalin teks, silakan salin manual.", "error");
    }
    ta.remove();
  }

  // =========================================================================
  // ACTIONS
  // =========================================================================
  function resolveRoleCode(input) {
    const normalized = (input || "").trim().toLowerCase();
    if (!normalized) return null;
    const roles = window.BARENGAN_CONFIG.roles;
    for (const code of Object.keys(roles)) {
      const r = roles[code];
      if (
        code.toLowerCase() === normalized ||
        (r.username && r.username.toLowerCase() === normalized) ||
        (r.personName && r.personName.toLowerCase() === normalized)
      ) {
        return code;
      }
    }
    return null;
  }

  function login(usernameInput, passwordInput) {
    const resolvedRole = resolveRoleCode(usernameInput);
    const cleanPass = (passwordInput || "").trim();
    const roles = window.BARENGAN_CONFIG.roles;

    if (!resolvedRole || !roles[resolvedRole]) {
      showToast("Username tidak dikenal! Gunakan kode role (LEADER, BE1, BE2, FE1, FE2) atau nama (SeputraUtama, LesmanaBren, Dina, Lauren).", "error");
      return false;
    }
    if (cleanPass !== window.BARENGAN_CONFIG.defaultPassword) {
      showToast("Password salah! Password baku tim adalah: barengan.id", "error");
      return false;
    }

    state.sessionRole = resolvedRole;
    state.viewRole = resolvedRole;
    state.activeTab = resolvedRole === "LEADER" ? "master" : "todo";
    state.dayFilter = "ALL";
    state.statusFilter = "ALL";
    saveJson(STORAGE_SESSION_KEY, { role: resolvedRole });
    showToast(`Selamat datang, ${roles[resolvedRole].name}!`, "success");
    render();
    return true;
  }

  function logout() {
    state.sessionRole = null;
    state.viewRole = null;
    state.selectedTaskId = null;
    state.simulatedNowIso = "LIVE";
    localStorage.removeItem(STORAGE_SESSION_KEY);
    render();
  }

  // =========================================================================
  // CLOUD SYNC (SUPABASE REST API)
  // =========================================================================
  function getSupabaseConfig() {
    if (
      typeof window.BARENGAN_CONFIG !== "object" ||
      !window.BARENGAN_CONFIG.SUPABASE_URL ||
      !window.BARENGAN_CONFIG.SUPABASE_ANON_KEY
    ) {
      throw new Error("Konfigurasi BARENGAN_CONFIG.SUPABASE_URL atau SUPABASE_ANON_KEY tidak ditemukan di config.js.");
    }
    const url = String(window.BARENGAN_CONFIG.SUPABASE_URL).trim().replace(/\/+$/, "");
    const anonKey = String(window.BARENGAN_CONFIG.SUPABASE_ANON_KEY).trim();
    return {
      url,
      anonKey,
      headers: {
        "apikey": anonKey,
        "Authorization": `Bearer ${anonKey}`
      }
    };
  }

  function normalizeCompletedMap(raw) {
    const clean = {};
    if (!raw) return clean;

    if (Array.isArray(raw)) {
      raw.forEach((row) => {
        if (!row || !row.task_id) return;
        clean[row.task_id] = {
          done: Boolean(row.done),
          updatedBy: row.updated_by || null,
          updatedAt: row.updated_at || null
        };
      });
      return clean;
    }

    if (typeof raw === "object") {
      Object.keys(raw).forEach((key) => {
        const val = raw[key];
        if (typeof val === "object" && val !== null) {
          clean[key] = {
            done: Boolean(val.done),
            updatedBy: val.updatedBy || val.updated_by || null,
            updatedAt: val.updatedAt || val.updated_at || null
          };
        } else {
          clean[key] = {
            done: val === true || val === "true" || val === 1,
            updatedBy: null,
            updatedAt: null
          };
        }
      });
    }
    return clean;
  }

  function areDoneMapsEqual(a, b) {
    const isEntryDone = (m, k) => {
      const e = m[k];
      return typeof e === "object" && e !== null ? Boolean(e.done) : Boolean(e);
    };
    const keysA = Object.keys(a).filter((k) => isEntryDone(a, k)).sort();
    const keysB = Object.keys(b).filter((k) => isEntryDone(b, k)).sort();
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k, idx) => k === keysB[idx]);
  }

  function getSyncBadgeMeta() {
    if (state.syncStatus === "saving") {
      return {
        label: "Menyimpan...",
        badgeClass: "bg-amber-50 text-amber-700",
        icon: "loader-2",
        spin: true
      };
    }
    if (state.syncStatus === "syncing") {
      return {
        label: "Menyinkronkan...",
        badgeClass: "bg-[#EFF6FF] text-[#023E8A]",
        icon: "refresh-cw",
        spin: true
      };
    }
    if (state.syncStatus === "error") {
      return {
        label: "Offline / Gagal Sync",
        badgeClass: "bg-red-50 text-red-700",
        icon: "cloud-off",
        spin: false
      };
    }
    if (state.syncStatus === "synced") {
      const timeStr = state.lastSyncedAt
        ? new Intl.DateTimeFormat("id-ID", {
            timeZone: "Asia/Makassar",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
          }).format(state.lastSyncedAt)
        : "";
      return {
        label: timeStr ? `Tersinkronisasi Supabase (${timeStr})` : "Tersinkronisasi Supabase",
        badgeClass: "bg-emerald-50 text-emerald-700",
        icon: "cloud-check",
        spin: false
      };
    }
    return {
      label: "Menghubungkan Supabase...",
      badgeClass: "bg-slate-100 text-slate-600",
      icon: "cloud",
      spin: false
    };
  }

  function updateSyncBadgeInDom() {
    const badgeEl = document.getElementById("cloud-sync-badge");
    const syncBtn = document.getElementById("btn-sync-now");
    if (!badgeEl) return;

    const meta = getSyncBadgeMeta();
    badgeEl.className = `rounded-full text-xs font-semibold px-3 py-1 tabular-nums inline-flex items-center gap-1.5 ${meta.badgeClass}`;
    badgeEl.innerHTML = `<i data-lucide="${meta.icon}" class="w-3.5 h-3.5 ${meta.spin ? "animate-spin" : ""}"></i><span>${escapeHtml(meta.label)}</span>`;

    if (syncBtn) {
      const iconEl = syncBtn.querySelector("svg, i");
      if (iconEl) {
        if (state.syncStatus === "syncing" || state.syncStatus === "saving") {
          iconEl.classList.add("animate-spin");
        } else {
          iconEl.classList.remove("animate-spin");
        }
      }
    }
    if (window.lucide) window.lucide.createIcons();
  }

  async function fetchCloudProgress(isManual = false) {
    if (state.isFetchingCloud) return;

    if (!isManual && (state.pendingWrites > 0 || Date.now() - state.lastWriteAt < 3000)) {
      return;
    }

    state.isFetchingCloud = true;
    const prevStatus = state.syncStatus;
    if (state.pendingWrites === 0) {
      state.syncStatus = "syncing";
      updateSyncBadgeInDom();
    }

    try {
      const { url, headers } = getSupabaseConfig();
      const endpoint = `${url}/rest/v1/task_progress?select=*`;
      const res = await fetch(endpoint, {
        method: "GET",
        cache: "no-store",
        headers
      });
      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`HTTP ${res.status}: ${errBody}`);
      }

      const rows = await res.json();
      if (!Array.isArray(rows)) {
        throw new Error("Response Supabase bukan array.");
      }

      const serverMap = normalizeCompletedMap(rows);
      state.lastSyncedAt = new Date();

      if (state.pendingWrites === 0 && (isManual || Date.now() - state.lastWriteAt >= 3000)) {
        state.syncStatus = "synced";
        const hasChanges = !areDoneMapsEqual(state.completed, serverMap);
        state.completed = serverMap;
        saveJson(STORAGE_DONE_KEY, serverMap);

        if (hasChanges && state.sessionRole) {
          const openModalId = state.selectedTaskId;
          render();
          if (openModalId) renderModal();
        } else {
          updateSyncBadgeInDom();
        }
      } else {
        state.syncStatus = prevStatus;
      }

      if (isManual) {
        showToast("Status task terbaru berhasil disinkronkan dari Supabase!", "success");
      }
    } catch (err) {
      console.error("Supabase GET error:", err);
      if (state.pendingWrites === 0) {
        state.syncStatus = "error";
        updateSyncBadgeInDom();
      }
      if (isManual) {
        showToast("Gagal sinkronisasi Supabase. Menampilkan data cadangan lokal.", "warning");
      }
    } finally {
      state.isFetchingCloud = false;
    }
  }

  async function toggleTaskDone(taskId) {
    const nextDone = !isTaskCompleted(taskId);
    const currentRole = state.sessionRole || state.viewRole || "UNKNOWN";
    const nowIso = new Date().toISOString();

    state.completed[taskId] = {
      done: nextDone,
      updatedBy: currentRole,
      updatedAt: nowIso
    };
    saveJson(STORAGE_DONE_KEY, state.completed);

    showToast(
      nextDone ? `Task ${taskId} ditandai SELESAI! Menyimpan ke Supabase...` : `Status selesai ${taskId} dibatalkan. Menyimpan ke Supabase...`,
      nextDone ? "success" : "info"
    );

    state.pendingWrites += 1;
    state.lastWriteAt = Date.now();
    state.syncStatus = "saving";
    render();
    if (state.selectedTaskId === taskId) {
      renderModal();
    }

    try {
      const { url, headers } = getSupabaseConfig();
      const endpoint = `${url}/rest/v1/task_progress?on_conflict=task_id`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
          "Prefer": "resolution=merge-duplicates,return=representation"
        },
        body: JSON.stringify({
          task_id: taskId,
          done: nextDone,
          updated_by: currentRole,
          updated_at: nowIso
        })
      });

      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`HTTP ${res.status}: ${errBody}`);
      }
      const rows = await res.json();

      state.pendingWrites = Math.max(0, state.pendingWrites - 1);
      state.lastSyncedAt = new Date();
      state.syncStatus = state.pendingWrites > 0 ? "saving" : "synced";

      if (Array.isArray(rows) && rows.length > 0) {
        rows.forEach((row) => {
          if (row && row.task_id) {
            state.completed[row.task_id] = {
              done: Boolean(row.done),
              updatedBy: row.updated_by || currentRole,
              updatedAt: row.updated_at || nowIso
            };
          }
        });
        saveJson(STORAGE_DONE_KEY, state.completed);
      }

      if (state.pendingWrites === 0) {
        const openModalId = state.selectedTaskId;
        render();
        if (openModalId) renderModal();
      } else {
        updateSyncBadgeInDom();
      }
    } catch (err) {
      console.error("Supabase POST upsert error:", err);
      state.pendingWrites = Math.max(0, state.pendingWrites - 1);
      state.syncStatus = "error";
      updateSyncBadgeInDom();
      showToast("Perubahan tersimpan lokal (Supabase gagal sementara, coba Sync ulang).", "warning");
    }
  }

  function toggleSyncedDep(depTaskId) {
    const map = getSyncedDepsMap();
    map[depTaskId] = !map[depTaskId];
    saveJson(STORAGE_SYNCED_DEPS_KEY, map);
    showToast(
      map[depTaskId]
        ? `Prasyarat ${depTaskId} ditandai sudah masuk di branch dev.`
        : `Status sinkronisasi ${depTaskId} dikembalikan.`,
      "success"
    );
    render();
    if (state.selectedTaskId) {
      renderModal();
    }
  }

  function toggleDodCheck(taskId, index) {
    const map = getDodMap();
    const key = `${taskId}::${index}`;
    map[key] = !map[key];
    saveJson(STORAGE_DOD_KEY, map);
    renderModal();
  }

  function generateWhatsAppReport() {
    const roleCode = state.viewRole;
    const roleInfo = window.BARENGAN_CONFIG.roles[roleCode];
    const tasks = window.BARENGAN_TASKS[roleCode] || [];
    const nowFormatted = formatWitaDateTime(getNowDate());

    let doneList = [];
    let activeList = [];
    let overdueCount = 0;

    tasks.forEach((t) => {
      const st = computeTaskStatus(t);
      if (st.code === "DONE") {
        doneList.push(`✅ [${t.id}] ${t.title}`);
      } else {
        if (st.code === "OVERDUE") overdueCount++;
        activeList.push(`${st.code === "OVERDUE" ? "🔴 OVERDUE" : st.code === "SOON" ? "🟠 MEPET" : "🔵 PROGRES"} [${t.id}] ${t.title} (DL: ${formatShortWitaTime(t.deadline)})`);
      }
    });

    const teamSummaryLines = ["LEADER", "BE1", "BE2", "FE1", "FE2"].map((code) => {
      const r = window.BARENGAN_CONFIG.roles[code];
      const rTasks = window.BARENGAN_TASKS[code] || [];
      const rDone = rTasks.filter((t) => computeTaskStatus(t).code === "DONE").length;
      return `- ${code} — ${r.name}: *${rDone}/${rTasks.length}*`;
    });

    const lines = [
      `*LAPORAN PROGRES BARENGAN.ID*`,
      `Role: *${roleCode} — ${roleInfo.name}*`,
      `Waktu: ${nowFormatted}`,
      `Progres: *${doneList.length}/${tasks.length} Task Selesai*${overdueCount > 0 ? ` (⚠️ ${overdueCount} Terlambat)` : ""}`,
      ``,
      `*Selesai:*`,
      doneList.length ? doneList.join("\n") : "- Belum ada",
      ``,
      `*Belum Selesai / Target Berikutnya:*`,
      activeList.length ? activeList.join("\n") : "- Semua task selesai! 🎉",
      ``,
      `*Ringkasan Progres Tim:*`,
      ...teamSummaryLines
    ];

    copyToClipboard(lines.join("\n"), "Laporan progres WA berhasil disalin! Tinggal paste ke grup.");
  }

  function formatWitaHourMinute(isoStr) {
    try {
      const timePart = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Makassar",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(new Date(isoStr));
      return `${timePart} WITA`;
    } catch {
      return isoStr;
    }
  }

  function buildDailyProgressReport(dayIndex) {
    const cfg = window.BARENGAN_CONFIG;
    const dayObj = cfg.days.find((d) => d.dayIndex === Number(dayIndex));
    const dayTitle = dayObj
      ? `${dayObj.dayIndex <= 4 ? `Hari ${dayObj.dayIndex}` : "Buffer"} — ${dayObj.dateLabel}`
      : `Hari ${dayIndex}`;
    const summaryLabel = dayObj
      ? (dayObj.dayIndex <= 4 ? `Hari ${dayObj.dayIndex}` : "Buffer (2–3 Des)")
      : `Hari ${dayIndex}`;

    const roleMeta = [
      { code: "LEADER", heading: "*1. Project Leader (Agus)*", shortName: "Agus" },
      { code: "BE1", heading: "*2. Backend 1 (Seputra)*", shortName: "Seputra" },
      { code: "BE2", heading: "*3. Backend 2 (Lesmana)*", shortName: "Lesmana" },
      { code: "FE1", heading: "*4. Frontend 1 (Dina)*", shortName: "Dina" },
      { code: "FE2", heading: "*5. Frontend 2 (Lauren)*", shortName: "Lauren" }
    ];

    let totalTasks = 0;
    let totalDone = 0;
    const sections = [];

    roleMeta.forEach((member) => {
      const dayTasks = (window.BARENGAN_TASKS[member.code] || []).filter(
        (t) => t.dayIndex === Number(dayIndex)
      );
      const memberLines = [member.heading];

      if (dayTasks.length === 0) {
        memberLines.push("  ℹ️ Tidak ada task baru (fokus buffer QA & revisi minor jika ada).");
      } else {
        dayTasks.forEach((t) => {
          totalTasks++;
          const st = computeTaskStatus(t);
          const dlText = Number(dayIndex) === 5
            ? formatShortWitaTime(t.deadline)
            : formatWitaHourMinute(t.deadline);
          memberLines.push(`• [${t.id}] ${t.title} (DL: ${dlText})`);

          if (st.code === "DONE") {
            totalDone++;
            memberLines.push(`  ✅ Sudah dikerjakan dengan baik oleh ${member.shortName}. Terima kasih!`);
          } else if (st.code === "OVERDUE") {
            memberLines.push("  ⚠️ Belum selesai (melewati deadline) — catatan: tolong segera dipercepat pengerjaannya ya.");
          } else {
            memberLines.push("  ⏳ Belum selesai — catatan: tolong dipercepat pengerjaannya ya.");
          }
        });
      }

      sections.push(memberLines.join("\n"));
    });

    return [
      `*Rekap Progres Barengan.id — ${dayTitle}*`,
      "",
      ...sections.flatMap((block, idx) => (idx < sections.length - 1 ? [block, ""] : [block])),
      "",
      `Ringkasan ${summaryLabel}: ${totalDone} / ${totalTasks} task selesai.`,
      "Terima kasih buat yang sudah beres! Untuk task yang belum selesai, tolong dipercepat ya supaya jadwal integrasi tetap aman 🙌"
    ].join("\n");
  }

  // =========================================================================
  // RENDER LOGIN
  // =========================================================================
  function renderLoginView() {
    const cfg = window.BARENGAN_CONFIG;
    const rolesList = Object.values(cfg.roles);

    return `
      <div class="min-h-screen bg-[#F4F6F9] flex flex-col justify-center items-center p-4 sm:p-8">
        <div class="w-full max-w-2xl">
          <!-- Brand Banner -->
          <div class="surface-card p-6 sm:p-8 mb-6">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5 mb-6">
              <div>
                <div class="inline-flex items-center rounded-full bg-[#EFF6FF] text-[#023E8A] text-xs font-semibold px-3 py-1 mb-2.5">
                  ${escapeHtml(cfg.brandName)} • Sprint Tracker
                </div>
                <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  Portal Timeline &amp; Tutorial ${escapeHtml(cfg.projectName)}
                </h1>
              </div>
              <div class="text-right">
                <div class="text-xs font-medium text-slate-500">Tenggat Keras</div>
                <div class="mt-1 inline-flex items-center rounded-full text-xs font-semibold text-red-700 bg-red-50 px-3 py-1 tabular-nums">
                  Kam, 3 Des 2026
                </div>
              </div>
            </div>

            <p class="text-sm text-slate-600 mb-6 leading-relaxed">
              Masuk sesuai peran Anda untuk melihat jadwal harian (<strong class="text-slate-900 tabular-nums">28 Nov – 3 Des 2026 WITA</strong>), daftar file yang wajib dibuat beserta ketentuan isinya, panduan kolaborasi GitHub ke branch <code class="bg-slate-100 text-[#023E8A] rounded px-1.5 py-0.5 font-semibold">dev</code>, dan tutorial step-by-step.
            </p>

            <form id="login-form" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5" for="login-username">
                  Username Role / Nama Anggota
                </label>
                <input
                  id="login-username"
                  type="text"
                  placeholder="BE1 / SeputraUtama / LesmanaBren / Dina / Lauren / LEADER"
                  required
                  class="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#023E8A] focus:ring-2 focus:ring-[#023E8A]/15 transition-colors duration-150"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5" for="login-password">
                  Password Tim
                </label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="barengan.id"
                  required
                  class="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#023E8A] focus:ring-2 focus:ring-[#023E8A]/15 transition-colors duration-150"
                />
              </div>

              <button
                type="submit"
                class="w-full clean-btn h-11 bg-[#023E8A] hover:bg-[#0353A4] text-white font-semibold px-4 text-sm flex items-center justify-center gap-2"
              >
                <i data-lucide="log-in" class="w-4 h-4"></i>
                <span>Masuk ke Portal Tim</span>
              </button>
            </form>

            <!-- Quick Fill Chips -->
            <div class="mt-6 pt-5 border-t border-slate-200">
              <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                <span class="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <i data-lucide="zap" class="w-3.5 h-3.5 text-[#023E8A]"></i>
                  Quick Fill Audit (Password: <code class="text-slate-900 font-semibold">barengan.id</code>)
                </span>
                <span class="text-xs text-slate-400">Klik chip untuk langsung isi &amp; tes role</span>
              </div>
              <div class="flex flex-wrap gap-2">
                ${rolesList
                  .map((r) => {
                    const hasSeparateRole = r.roleTitle && r.roleTitle !== r.personName;
                    return `
                  <button
                    type="button"
                    data-quick-role="${r.code}"
                    class="quick-fill-btn clean-btn rounded-full px-3 py-1.5 text-xs font-semibold ${r.badgeClass} hover:opacity-90 flex items-center gap-1.5"
                  >
                    <span>${r.code}</span>
                    <span class="font-semibold">— ${escapeHtml(r.personName || r.name)}</span>
                    ${hasSeparateRole ? `<span class="font-normal opacity-80 hidden sm:inline">• ${escapeHtml(r.roleTitle)}</span>` : ""}
                  </button>
                `;
                  })
                  .join("")}
              </div>
            </div>
          </div>

          <div class="surface-card p-4 mt-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700">
                <span class="rounded-full bg-[#EBF3FE] text-[#023E8A] px-2.5 py-0.5 text-xs font-semibold">Progres Tim</span>
                <span>Progres gabungan proyek saat ini: <strong class="text-slate-900 tabular-nums">59,4% (19 / 32 Task Selesai)</strong></span>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <a
                  href="./progress.html"
                  class="clean-btn inline-flex items-center gap-1.5 bg-[#023E8A] hover:bg-[#022F6B] text-white text-xs font-semibold px-3.5 py-2 shrink-0"
                >
                  <i data-lucide="bar-chart-3" class="w-3.5 h-3.5"></i>
                  <span>Progres &amp; Hasil Tes (59,4%)</span>
                </a>
                <a
                  href="./tutorial1.html"
                  class="clean-btn inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-2 shrink-0"
                >
                  <span>Panduan Kolaborasi Tim</span>
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                </a>
              </div>
            </div>
            <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full rounded-full bg-[#023E8A]" style="width: 59.4%"></div>
            </div>
          </div>

          <div class="text-center text-xs text-slate-500 font-medium mt-4">
            Sinkron dengan <code>brainstorminggeminifinal.md</code> &amp; <code>revisidesainsistem.md</code> • Real-Time Supabase Sync • Siap Deploy Cloudflare Pages
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // RENDER HEADER & NAVIGATION
  // =========================================================================
  function renderHeader() {
    const cfg = window.BARENGAN_CONFIG;
    const isLeaderSession = state.sessionRole === "LEADER";
    const viewRoleInfo = cfg.roles[state.viewRole];
    const tasks = window.BARENGAN_TASKS[state.viewRole] || [];

    let doneCount = 0;
    let overdueCount = 0;
    let soonCount = 0;

    tasks.forEach((t) => {
      const st = computeTaskStatus(t);
      if (st.code === "DONE") doneCount++;
      if (st.code === "OVERDUE") overdueCount++;
      if (st.code === "SOON") soonCount++;
    });

    const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;
    const nowText = formatWitaDateTime(getNowDate());

    return `
      <header class="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-30">
        <div class="max-w-[1440px] mx-auto px-4 lg:px-6 pt-2 pb-1.5">
          <!-- Top Bar -->
          <div class="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-lg bg-[#023E8A] text-white flex items-center justify-center font-extrabold text-base shrink-0">
                B
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 whitespace-nowrap">
                    Barengan<span class="text-[#023E8A]">.id</span> Portal
                  </span>
                  <span class="rounded-full text-xs font-semibold px-2.5 py-0.5 ${viewRoleInfo.badgeClass} whitespace-nowrap">
                    ${viewRoleInfo.code}${viewRoleInfo.personName && viewRoleInfo.personName !== viewRoleInfo.roleTitle ? ` — ${escapeHtml(viewRoleInfo.personName)}` : ""}
                  </span>
                  ${
                    isLeaderSession && state.viewRole !== "LEADER"
                      ? `<span class="rounded-full text-xs font-semibold px-2.5 py-0.5 bg-amber-50 text-amber-700 whitespace-nowrap">Mode Audit Leader</span>`
                      : ""
                  }
                </div>
                <div class="text-[11px] text-slate-500 font-medium truncate max-w-[260px] sm:max-w-[360px] xl:max-w-[440px]">${escapeHtml(viewRoleInfo.name)} • ${escapeHtml(viewRoleInfo.stack)}</div>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-1.5">
              <!-- Live Clock WITA -->
              <div class="bg-slate-50 border border-slate-200 rounded-lg px-2.5 text-xs font-semibold tabular-nums text-slate-700 inline-flex items-center gap-1.5 h-9 whitespace-nowrap">
                <span class="w-2 h-2 rounded-full ${state.simulatedNowIso === "LIVE" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"} inline-block shrink-0"></span>
                <span id="live-wita-clock">${escapeHtml(nowText)}</span>
              </div>

              ${
                isLeaderSession
                  ? `
                <!-- Audit View Switcher for Leader -->
                <div class="inline-flex items-center gap-1.5 bg-[#EFF6FF] border border-blue-200 rounded-lg px-2.5 h-9 text-xs">
                  <label for="audit-role-select" class="text-xs font-semibold text-[#023E8A] whitespace-nowrap">Audit View:</label>
                  <select id="audit-role-select" class="bg-transparent text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer h-full max-w-[165px]">
                    <option value="LEADER" ${state.viewRole === "LEADER" ? "selected" : ""}>LEADER — Project Leader (Master)</option>
                    <option value="BE1" ${state.viewRole === "BE1" ? "selected" : ""}>BE1 — SeputraUtama (Auth &amp; Master)</option>
                    <option value="BE2" ${state.viewRole === "BE2" ? "selected" : ""}>BE2 — LesmanaBren (Core Engine)</option>
                    <option value="FE1" ${state.viewRole === "FE1" ? "selected" : ""}>FE1 — Dina (Customer)</option>
                    <option value="FE2" ${state.viewRole === "FE2" ? "selected" : ""}>FE2 — Lauren (Admin)</option>
                  </select>
                </div>

                <!-- Time Simulation Dropdown for Leader Audit -->
                <div class="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 h-9 text-xs">
                  <label for="sim-time-select" class="text-xs font-medium text-slate-600 whitespace-nowrap">Simulasi Jam:</label>
                  <select id="sim-time-select" class="bg-transparent text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer tabular-nums h-full">
                    <option value="LIVE" ${state.simulatedNowIso === "LIVE" ? "selected" : ""}>Live WITA</option>
                    <option value="2026-11-28T15:00:00+08:00" ${state.simulatedNowIso === "2026-11-28T15:00:00+08:00" ? "selected" : ""}>28 Nov 15:00</option>
                    <option value="2026-11-29T16:00:00+08:00" ${state.simulatedNowIso === "2026-11-29T16:00:00+08:00" ? "selected" : ""}>29 Nov 16:00</option>
                    <option value="2026-11-30T17:00:00+08:00" ${state.simulatedNowIso === "2026-11-30T17:00:00+08:00" ? "selected" : ""}>30 Nov 17:00</option>
                    <option value="2026-12-01T18:30:00+08:00" ${state.simulatedNowIso === "2026-12-01T18:30:00+08:00" ? "selected" : ""}>1 Des 18:30</option>
                  </select>
                </div>
              `
                  : ""
              }

              <a
                href="./progress.html"
                class="clean-btn h-9 bg-[#023E8A] hover:bg-[#022F6B] text-white px-3 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <i data-lucide="bar-chart-3" class="w-3.5 h-3.5 shrink-0"></i>
                <span class="hidden md:inline">Progres &amp; Hasil Tes (59,4%)</span>
                <span class="md:hidden">Progres 59,4%</span>
              </a>

              <button id="btn-copy-wa" class="clean-btn h-9 bg-emerald-600 hover:bg-emerald-700 text-white px-3 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
                <i data-lucide="share-2" class="w-3.5 h-3.5 shrink-0"></i>
                <span class="hidden md:inline">Salin Laporan Progres ke WA</span>
                <span class="md:hidden">Lapor WA</span>
              </button>

              <button id="btn-logout" class="clean-btn h-9 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-3 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
                <i data-lucide="log-out" class="w-3.5 h-3.5 shrink-0"></i>
                <span>Keluar</span>
              </button>
            </div>
          </div>

          <!-- Navigation Tabs (Compact Sticky Bar) -->
          <div class="flex flex-wrap items-center gap-1.5 pt-1.5">
            ${
              state.viewRole === "LEADER"
                ? `
              <button data-tab="master" class="tab-btn clean-btn h-8 px-3 text-xs font-semibold inline-flex items-center gap-1.5 ${state.activeTab === "master" ? "bg-[#023E8A] text-white" : "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"}">
                <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
                <span>Master Timeline 5 Orang (28 Nov – 3 Des)</span>
              </button>
            `
                : ""
            }
            <button data-tab="todo" class="tab-btn clean-btn h-8 px-3 text-xs font-semibold inline-flex items-center gap-1.5 ${state.activeTab === "todo" ? "bg-[#023E8A] text-white" : "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"}">
              <i data-lucide="check-square" class="w-3.5 h-3.5"></i>
              <span>To-Do List &amp; Timeline ${state.viewRole === "LEADER" ? "Leader" : escapeHtml(viewRoleInfo.personName || viewRoleInfo.code)}</span>
            </button>
            <button data-tab="github" class="tab-btn clean-btn h-8 px-3 text-xs font-semibold inline-flex items-center gap-1.5 ${state.activeTab === "github" ? "bg-[#023E8A] text-white" : "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"}">
              <i data-lucide="git-branch" class="w-3.5 h-3.5"></i>
              <span>Panduan Kolaborasi</span>
            </button>
            <button data-tab="patches" class="tab-btn clean-btn h-8 px-3 text-xs font-semibold inline-flex items-center gap-1.5 ${state.activeTab === "patches" ? "bg-[#023E8A] text-white" : "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"}">
              <i data-lucide="shield-alert" class="w-3.5 h-3.5"></i>
              <span>9 Tambalan &amp; File Terkunci</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Progress & Cloud Sync Strip (Non-Sticky agar area matriks maksimal saat scroll) -->
      <div class="bg-white border-b border-slate-200">
        <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex flex-wrap items-center gap-x-5 gap-y-2 flex-1 min-w-[260px]">
            <div class="flex items-center gap-3 flex-1 min-w-[240px]">
              <span class="text-xs font-semibold text-slate-700 whitespace-nowrap">
                Progres ${viewRoleInfo.code}${viewRoleInfo.personName && viewRoleInfo.personName !== viewRoleInfo.roleTitle ? ` — ${escapeHtml(viewRoleInfo.personName)}` : ""}:
                <span class="tabular-nums text-slate-900">${doneCount} / ${tasks.length}</span> Task
              </span>
              <div class="flex-1 max-w-xs h-2 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full rounded-full ${pct === 100 ? "bg-emerald-600" : "bg-[#023E8A]"} transition-all duration-300" style="width: ${pct}%"></div>
              </div>
              <span class="tabular-nums text-xs text-[#023E8A] font-bold">${pct}%</span>
            </div>

            <a
              href="./progress.html"
              class="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-blue-100/70 text-[#023E8A] px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap"
              title="Buka laporan visual progres gabungan seluruh tim"
            >
              <i data-lucide="bar-chart-3" class="w-3.5 h-3.5"></i>
              <span class="tabular-nums">Gabungan Proyek: 59,4% (19 / 32 Task Selesai)</span>
            </a>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            ${(() => {
              const sm = getSyncBadgeMeta();
              return `
                <span id="cloud-sync-badge" class="rounded-full text-xs font-semibold px-2.5 py-0.5 tabular-nums inline-flex items-center gap-1.5 ${sm.badgeClass}">
                  <i data-lucide="${sm.icon}" class="w-3.5 h-3.5 ${sm.spin ? "animate-spin" : ""}"></i>
                  <span>${escapeHtml(sm.label)}</span>
                </span>
                <button id="btn-sync-now" type="button" class="clean-btn h-7 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-2.5 text-xs font-semibold inline-flex items-center gap-1.5" title="Ambil status terbaru dari Supabase">
                  <i data-lucide="refresh-cw" class="w-3 h-3 ${state.syncStatus === "syncing" || state.syncStatus === "saving" ? "animate-spin" : ""}"></i>
                  <span>Sync Sekarang</span>
                </button>
              `;
            })()}
            ${
              overdueCount > 0
                ? `<span class="rounded-full bg-red-50 text-red-700 text-xs font-semibold px-2.5 py-0.5 tabular-nums inline-flex items-center gap-1.5">
                    <i data-lucide="alert-octagon" class="w-3.5 h-3.5"></i> ${overdueCount} Task Terlambat
                  </span>`
                : ""
            }
            ${
              soonCount > 0
                ? `<span class="rounded-full bg-amber-50 text-amber-700 text-xs font-semibold px-2.5 py-0.5 tabular-nums inline-flex items-center gap-1.5">
                    <i data-lucide="clock" class="w-3.5 h-3.5"></i> ${soonCount} Task Mepet (&lt; 3 Jam)
                  </span>`
                : ""
            }
            ${
              overdueCount === 0 && soonCount === 0
                ? `<span class="rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-0.5 inline-flex items-center gap-1.5">
                    <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i> Jadwal Terkendali
                  </span>`
                : ""
            }
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // RENDER TAB: TO-DO LIST & TIMELINE ROLE
  // =========================================================================
  function renderTodoTab() {
    const cfg = window.BARENGAN_CONFIG;
    const roleInfo = cfg.roles[state.viewRole];
    const tasks = window.BARENGAN_TASKS[state.viewRole] || [];

    const filteredTasks = tasks.filter((t) => {
      if (state.dayFilter !== "ALL" && String(t.dayIndex) !== String(state.dayFilter)) return false;
      const st = computeTaskStatus(t);
      if (state.statusFilter !== "ALL" && st.code !== state.statusFilter) return false;
      return true;
    });

    const dayFiltersHtml = `
      <div class="surface-card p-5 mb-6">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-2 mb-1.5">
              <span class="rounded-full text-xs font-semibold px-2.5 py-0.5 ${roleInfo.badgeClass}">${roleInfo.code}</span>
              <span class="text-sm sm:text-base font-bold text-slate-900">${escapeHtml(roleInfo.personName || roleInfo.name)}</span>
              ${roleInfo.roleTitle && roleInfo.roleTitle !== roleInfo.personName ? `<span class="text-xs font-semibold text-slate-500">• ${escapeHtml(roleInfo.roleTitle)}</span>` : ""}
            </div>
            <div class="text-xs font-semibold text-[#023E8A] mb-1">Cakupan Tanggung Jawab ${roleInfo.code}</div>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${escapeHtml(roleInfo.scopeSummary)}</p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <select id="filter-day" class="h-10 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 bg-white focus:border-[#023E8A] focus:outline-none cursor-pointer">
              <option value="ALL" ${state.dayFilter === "ALL" ? "selected" : ""}>Semua Hari (28 Nov – 3 Des)</option>
              ${cfg.days.map((d) => `<option value="${d.dayIndex}" ${String(state.dayFilter) === String(d.dayIndex) ? "selected" : ""}>${escapeHtml(d.shortLabel)}</option>`).join("")}
            </select>
            <select id="filter-status" class="h-10 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 bg-white focus:border-[#023E8A] focus:outline-none cursor-pointer">
              <option value="ALL" ${state.statusFilter === "ALL" ? "selected" : ""}>Semua Status</option>
              <option value="OVERDUE" ${state.statusFilter === "OVERDUE" ? "selected" : ""}>Terlambat / Overdue</option>
              <option value="SOON" ${state.statusFilter === "SOON" ? "selected" : ""}>Mepet (&lt; 3 Jam)</option>
              <option value="READY" ${state.statusFilter === "READY" ? "selected" : ""}>Siap Dikerjakan</option>
              <option value="WAITING" ${state.statusFilter === "WAITING" ? "selected" : ""}>Menunggu Prasyarat</option>
              <option value="DONE" ${state.statusFilter === "DONE" ? "selected" : ""}>Selesai</option>
            </select>
          </div>
        </div>
      </div>
    `;

    let daysHtml = "";
    cfg.days.forEach((dayObj) => {
      const dayTasks = filteredTasks.filter((t) => t.dayIndex === dayObj.dayIndex);
      if (dayTasks.length === 0) return;

      const cardsHtml = dayTasks
        .map((task) => {
          const st = computeTaskStatus(task);
          const checked = isTaskDone(task.id);
          const deps = task.dependsOn || [];

          return `
            <div class="surface-card surface-card-hover p-5 ${st.cardAccent} flex flex-col justify-between gap-4">
              <div>
                <div class="flex flex-wrap items-start justify-between gap-3 mb-2.5">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="rounded-full bg-[#EFF6FF] text-[#023E8A] text-xs font-bold tabular-nums px-2.5 py-0.5">${escapeHtml(task.id)}</span>
                    <span class="rounded-full text-xs font-semibold px-2.5 py-0.5 ${st.badgeClass}">${st.label}</span>
                    <span class="text-xs text-slate-500 font-medium tabular-nums flex items-center gap-1">
                      <i data-lucide="calendar-clock" class="w-3.5 h-3.5 text-slate-400"></i>
                      ${formatShortWitaTime(task.startAt)} &rarr; ${formatShortWitaTime(task.deadline)}
                    </span>
                  </div>
                  <label class="flex items-center gap-2 cursor-pointer select-none rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors duration-150">
                    <input type="checkbox" class="clean-checkbox task-toggle-done" data-task-id="${escapeHtml(task.id)}" ${checked ? "checked" : ""} />
                    <span>${checked ? "Selesai" : "Tandai Selesai"}</span>
                  </label>
                </div>

                <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-1.5 cursor-pointer hover:text-[#023E8A] transition-colors duration-150 open-task-modal" data-task-id="${escapeHtml(task.id)}">
                  ${escapeHtml(task.title)}
                </h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                  ${escapeHtml(task.summary)}
                </p>

                ${
                  deps.length > 0
                    ? `
                  <div class="flex flex-wrap gap-1.5 mb-2">
                    ${deps
                      .map((d) => {
                        const ok = isDependencySatisfied(d.taskId);
                        return `
                        <span class="inline-flex items-center gap-1 rounded-full text-xs font-semibold px-2.5 py-0.5 ${
                          ok ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                        }">
                          <i data-lucide="${ok ? "check" : "hourglass"}" class="w-3 h-3"></i>
                          Prasyarat: ${escapeHtml(d.taskId)} (${escapeHtml(d.owner)})
                        </span>
                      `;
                      })
                      .join("")}
                  </div>
                `
                    : ""
                }
              </div>

              <div class="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-3 text-xs font-medium text-slate-500 tabular-nums">
                  <span class="flex items-center gap-1"><i data-lucide="file-code-2" class="w-3.5 h-3.5 text-slate-400"></i> ${task.filesToCreateOrEdit.length} File Target</span>
                  <span class="flex items-center gap-1"><i data-lucide="list-ordered" class="w-3.5 h-3.5 text-slate-400"></i> ${task.tutorialSteps.length} Langkah Tutorial</span>
                  <span class="hidden sm:inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-semibold">
                    PR &rarr; ${escapeHtml(task.githubDeliverable.prTarget)}
                  </span>
                </div>
                <button type="button" class="open-task-modal clean-btn h-9 bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#023E8A] px-3.5 text-xs font-semibold inline-flex items-center gap-1.5" data-task-id="${escapeHtml(task.id)}">
                  <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
                  <span>Buka Detail &amp; Tutorial</span>
                </button>
              </div>
            </div>
          `;
        })
        .join("");

      daysHtml += `
        <section class="mb-8">
          <div class="surface-card bg-white px-5 py-4 mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-sm sm:text-base font-bold text-slate-900">${escapeHtml(dayObj.title)}</h2>
              <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(dayObj.description)}</p>
            </div>
            <span class="rounded-full text-xs font-semibold tabular-nums bg-[#EFF6FF] text-[#023E8A] px-3 py-1">
              ${escapeHtml(dayObj.dateLabel)}
            </span>
          </div>
          <div class="grid grid-cols-1 gap-4">
            ${cardsHtml}
          </div>
        </section>
      `;
    });

    if (!daysHtml) {
      daysHtml = `
        <div class="surface-card p-10 text-center">
          <span class="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-slate-100 text-slate-400 mb-3">
            <i data-lucide="inbox" class="w-6 h-6"></i>
          </span>
          <h3 class="font-bold text-base text-slate-900 mb-1">Tidak ada task yang cocok dengan filter</h3>
          <p class="text-xs text-slate-500">Coba ubah filter hari atau status di atas.</p>
        </div>
      `;
    }

    return dayFiltersHtml + daysHtml;
  }

  // =========================================================================
  // RENDER TAB: MASTER TIMELINE 5 ORANG (KHUSUS LEADER)
  // =========================================================================
  function renderMasterTimelineTab() {
    const cfg = window.BARENGAN_CONFIG;
    const roleOrder = ["LEADER", "BE1", "BE2", "FE1", "FE2"];

    const headerCols = cfg.days
      .map(
        (d) => `
      <th class="border-b border-r border-slate-200 last:border-r-0 bg-slate-50 text-slate-800 px-3 py-2 text-left min-w-[215px]">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-xs font-bold">${escapeHtml(d.shortLabel)}</div>
            <div class="text-[11px] font-normal text-slate-500 tabular-nums">${escapeHtml(d.dateLabel)}</div>
          </div>
          <button
            type="button"
            class="copy-day-report-btn shrink-0 inline-flex items-center gap-1 border border-slate-200 bg-slate-50 hover:bg-[#023E8A] hover:text-white hover:border-[#023E8A] text-slate-600 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors duration-150 cursor-pointer"
            data-day-index="${d.dayIndex}"
            title="Salin rekap progres ${escapeHtml(d.shortLabel)} ke WA"
          >
            <i data-lucide="copy" class="w-3 h-3 shrink-0"></i>
            <span>Salin</span>
          </button>
        </div>
      </th>
    `
      )
      .join("");

    const rowsHtml = roleOrder
      .map((roleCode) => {
        const rInfo = cfg.roles[roleCode];
        const rTasks = window.BARENGAN_TASKS[roleCode] || [];

        const dayCells = cfg.days
          .map((d) => {
            const cellTasks = rTasks.filter((t) => t.dayIndex === d.dayIndex);
            if (cellTasks.length === 0) {
              return `<td class="border-t border-r border-slate-200 last:border-r-0 bg-slate-50/40 p-2 align-top text-xs text-slate-400 italic">Tidak ada task baru</td>`;
            }

            const items = cellTasks
              .map((t) => {
                const st = computeTaskStatus(t);
                const depList = t.dependsOn || [];
                const fullDeps = depList.map((dep) => dep.taskId).join(", ");
                const depsLabel = depList.length > 2 ? `Tunggu ${depList.length} prasyarat` : `Tunggu: ${fullDeps}`;
                return `
                  <div class="open-task-modal rounded-lg border border-slate-200 bg-white p-2 mb-1.5 last:mb-0 cursor-pointer hover:border-[#023E8A] hover:bg-[#EFF6FF]/40 transition-colors duration-150" data-task-id="${escapeHtml(t.id)}">
                    <div class="flex items-center justify-between gap-1 mb-1">
                      <span class="rounded-full text-[11px] font-bold tabular-nums bg-[#EFF6FF] text-[#023E8A] px-2 py-0.5 whitespace-nowrap shrink-0">${escapeHtml(t.id)}</span>
                      <span class="rounded-full text-[10px] font-semibold px-1.5 py-0.5 whitespace-nowrap shrink-0 ${st.badgeClass}">${st.label}</span>
                    </div>
                    <div class="text-xs font-semibold text-slate-900 leading-snug mb-1 line-clamp-2" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</div>
                    <div class="text-[11px] text-slate-500 tabular-nums">DL: ${formatShortWitaTime(t.deadline)}</div>
                    ${depList.length > 0 ? `<div class="text-[11px] font-semibold text-[#023E8A] mt-1 truncate" title="Prasyarat: ${escapeHtml(fullDeps)}">&larr; ${escapeHtml(depsLabel)}</div>` : ""}
                  </div>
                `;
              })
              .join("");

            return `<td class="border-t border-r border-slate-200 last:border-r-0 bg-slate-50/30 p-1.5 align-top">${items}</td>`;
          })
          .join("");

        return `
          <tr>
            <td class="border-t border-r border-slate-200 bg-white p-2.5 align-top min-w-[160px] w-[160px] lg:min-w-[180px] lg:w-[180px] sticky left-0 z-10">
              <span class="inline-flex rounded-full text-xs font-semibold px-2.5 py-0.5 ${rInfo.badgeClass} mb-1.5">${rInfo.code}</span>
              <div class="text-sm font-bold text-slate-900 leading-tight">${escapeHtml(rInfo.personName || rInfo.name)}</div>
              ${rInfo.roleTitle && rInfo.roleTitle !== rInfo.personName ? `<div class="text-[11px] font-semibold text-slate-700 mt-0.5">${escapeHtml(rInfo.roleTitle)}</div>` : ""}
              <div class="text-[11px] text-slate-500 mt-1 leading-relaxed">${escapeHtml(rInfo.stack)}</div>
            </td>
            ${dayCells}
          </tr>
        `;
      })
      .join("");

    return `
      <div class="surface-card p-3.5 sm:p-4 mb-6">
        <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 mb-3">
          <div>
            <h2 class="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <i data-lucide="calendar-range" class="w-5 h-5 text-[#023E8A] shrink-0"></i>
              <span>Matriks Sinkronisasi 5 Orang (28 Nov – 3 Des 2026 WITA)</span>
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Klik kartu task mana pun untuk langsung membuka modal Detail, Ketentuan File, dan Tutorial Step-by-Step anggota tersebut.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 text-xs font-semibold shrink-0">
            <span class="rounded-full px-2.5 py-0.5 bg-emerald-50 text-emerald-700">Selesai</span>
            <span class="rounded-full px-2.5 py-0.5 bg-[#EFF6FF] text-[#023E8A]">Siap Dikerjakan</span>
            <span class="rounded-full px-2.5 py-0.5 bg-slate-100 text-slate-600">Menunggu</span>
            <span class="rounded-full px-2.5 py-0.5 bg-amber-50 text-amber-700">Mepet (&lt;3j)</span>
            <span class="rounded-full px-2.5 py-0.5 bg-red-50 text-red-700">Terlambat</span>
          </div>
        </div>

        <div class="overflow-x-auto rounded-xl border border-slate-200">
          <table class="w-full border-collapse">
            <thead>
              <tr>
                <th class="border-b border-r border-slate-200 bg-slate-50 text-slate-800 px-3 py-2 text-left text-xs font-bold sticky left-0 z-20 min-w-[160px] w-[160px] lg:min-w-[180px] lg:w-[180px]">Role Tim</th>
                ${headerCols}
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // RENDER TAB: PANDUAN KOLABORASI TIM (LINK KE TUTORIAL1.HTML)
  // =========================================================================
  function renderGithubTab() {
    const cfg = window.BARENGAN_CONFIG;
    return `
      <div class="surface-card p-6 sm:p-8 max-w-4xl mx-auto">
        <div class="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FE] text-[#023E8A] px-3 py-1 text-xs font-semibold mb-4">
          <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
          <span>Pembaruan Alur Kolaborasi GitHub</span>
        </div>

        <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mb-3">
          Panduan Kolaborasi Tim Sudah Diperbarui
        </h2>

        <p class="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
          Agar lebih simpel dan tidak membingungkan, tim <strong>${escapeHtml(cfg.projectName)}</strong> sekarang langsung memakai akses <strong>Collaborator</strong> di repositori
          <code class="bg-slate-100 text-[#023E8A] rounded px-1.5 py-0.5 text-xs sm:text-sm font-semibold">${escapeHtml(cfg.repoName)}</code>
          (tidak perlu Fork atau setting <code>upstream</code> lagi). Ikuti panduan bergambar langkah demi langkah mulai dari menerima undangan hingga mengirim Pull Request ke branch <code class="bg-slate-100 text-[#023E8A] rounded px-1.5 py-0.5 text-xs sm:text-sm font-semibold">dev</code>.
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <div class="rounded-xl bg-[#F4F6F9] border border-slate-200 p-4">
            <div class="text-xs font-semibold text-slate-500 mb-2">Nama Branch Pribadi per Anggota</div>
            <div class="flex flex-wrap gap-1.5 text-xs font-semibold">
              <span class="rounded-full bg-sky-50 text-sky-700 px-2.5 py-1">BE1: be1-seputra</span>
              <span class="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1">BE2: be2-lesmana</span>
              <span class="rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-1">FE1: fe1-dina</span>
              <span class="rounded-full bg-amber-50 text-amber-700 px-2.5 py-1">FE2: fe2-lauren</span>
            </div>
          </div>
          <div class="rounded-xl bg-[#EBF3FE] p-4 flex flex-col justify-center">
            <div class="text-xs font-semibold text-[#023E8A] mb-1">Target Integrasi Harian</div>
            <p class="text-xs sm:text-sm text-[#023E8A]/90 leading-relaxed">
              Semua Pull Request diarahkan ke branch <strong><code>dev</code></strong>, dan sebelum mulai ngoding harian cukup jalankan <code>git pull origin dev</code>.
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <a
            href="./tutorial1.html"
            class="clean-btn inline-flex items-center justify-center gap-2 bg-[#023E8A] hover:bg-[#022F6B] text-white h-11 px-5 text-sm sm:text-base font-semibold"
          >
            <span>Buka Panduan Lengkap Kolaborasi Tim</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </a>
          <a
            href="./progress.html"
            class="clean-btn inline-flex items-center justify-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 h-11 px-5 text-sm sm:text-base font-semibold"
          >
            <i data-lucide="bar-chart-3" class="w-4 h-4 text-[#023E8A]"></i>
            <span>Progres &amp; Hasil Tes (59,4%)</span>
          </a>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // RENDER TAB: 9 TAMBALAN & SHARED-LOCKED FILES
  // =========================================================================
  function renderPatchesTab() {
    const cfg = window.BARENGAN_CONFIG;

    const lockedHtml = cfg.sharedLockedFiles
      .map(
        (f) => `
      <li class="flex items-center gap-2 text-xs sm:text-sm bg-red-50/70 border border-red-200 rounded-lg px-3 py-2 text-red-900 font-medium">
        <i data-lucide="lock" class="w-4 h-4 text-red-600 shrink-0"></i>
        <span class="break-all">${escapeHtml(f)}</span>
      </li>
    `
      )
      .join("");

    const patchesHtml = cfg.ninePatches
      .map(
        (p) => `
      <div class="surface-card p-4 sm:p-5">
        <div class="flex items-center gap-2.5 mb-1.5 flex-wrap">
          <span class="rounded-full bg-[#EFF6FF] text-[#023E8A] text-xs font-bold tabular-nums px-2.5 py-0.5">Tambalan #${p.no}</span>
          <h3 class="font-bold text-sm text-slate-900">${escapeHtml(p.title)}</h3>
        </div>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${escapeHtml(p.rule)}</p>
      </div>
    `
      )
      .join("");

    return `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-1">
          <div class="surface-card p-5 sticky top-28">
            <h2 class="text-base font-bold flex items-center gap-2 text-red-700 mb-2">
              <i data-lucide="shield-ban" class="w-5 h-5"></i>
              <span>Daftar File [SHARED-LOCKED]</span>
            </h2>
            <p class="text-xs text-slate-600 mb-4 leading-relaxed">
              Anggota tim (BE-1, BE-2, FE-1, FE-2) <strong>DILARANG KERAS</strong> mengedit file di bawah ini agar 0 merge conflict saat PR ke <code class="font-semibold">dev</code>:
            </p>
            <ul class="space-y-2">${lockedHtml}</ul>
          </div>
        </div>
        <div class="lg:col-span-2 space-y-4">
          <div class="rounded-xl bg-[#EFF6FF] border border-blue-200 p-4 sm:p-5">
            <h2 class="text-base font-bold text-[#023E8A] flex items-center gap-2">
              <i data-lucide="wrench" class="w-5 h-5"></i>
              <span>9 Tambalan Teknis Wajib (Acuan brainstorminggeminifinal.md)</span>
            </h2>
            <p class="text-xs sm:text-sm text-slate-700 mt-1">
              Seluruh anggota tim wajib mematuhi 9 keputusan arsitektur ini agar migration MySQL dan keamanan browser bebas bug.
            </p>
          </div>
          ${patchesHtml}
        </div>
      </div>
    `;
  }

  // =========================================================================
  // RENDER MODAL DETAIL TASK (4 TAB)
  // =========================================================================
  function renderModal() {
    const modalRoot = document.getElementById("modal-root");
    if (!modalRoot) return;

    if (!state.selectedTaskId) {
      modalRoot.classList.add("hidden");
      modalRoot.innerHTML = "";
      return;
    }

    const task = findTaskById(state.selectedTaskId);
    if (!task) return;

    const st = computeTaskStatus(task);
    const checked = isTaskDone(task.id);
    const dodMap = getDodMap();

    let tabBody = "";

    if (state.modalTab === "flow") {
      const depsHtml =
        (task.dependsOn || []).length === 0
          ? `<div class="text-xs text-emerald-800 bg-emerald-50 rounded-xl p-3.5 font-semibold">Tidak ada prasyarat eksternal. Task ini bisa langsung dikerjakan!</div>`
          : (task.dependsOn || [])
              .map((d) => {
                const ok = isDependencySatisfied(d.taskId);
                return `
                  <div class="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl border border-slate-200 ${ok ? "bg-emerald-50/60" : "bg-slate-50"} mb-2">
                    <div>
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="rounded-full text-xs font-bold tabular-nums bg-[#EFF6FF] text-[#023E8A] px-2.5 py-0.5">${escapeHtml(d.taskId)}</span>
                        <span class="text-xs font-semibold text-slate-700">${escapeHtml(d.owner)}</span>
                        <span class="rounded-full text-[11px] font-semibold px-2.5 py-0.5 ${ok ? "bg-emerald-100 text-emerald-800" : "bg-amber-50 text-amber-700"}">
                          ${ok ? "Terpenuhi / Sudah di dev" : "Belum Ditandai Selesai"}
                        </span>
                      </div>
                      <p class="text-xs text-slate-600 mt-1">${escapeHtml(d.label)}</p>
                    </div>
                    <button type="button" class="toggle-sync-dep clean-btn px-3 py-1.5 text-xs font-semibold ${ok ? "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50" : "bg-[#023E8A] hover:bg-[#0353A4] text-white"}" data-dep-id="${escapeHtml(d.taskId)}">
                      ${ok ? "Batalkan Sync" : "Tandai Sudah Ada di dev"}
                    </button>
                  </div>
                `;
              })
              .join("");

      const antiHtml = (task.antiMistake || [])
        .map((m) => `<li class="flex items-start gap-2 text-xs sm:text-sm text-red-900 font-medium"><i data-lucide="alert-triangle" class="w-4 h-4 text-red-600 shrink-0 mt-0.5"></i><span>${escapeHtml(m)}</span></li>`)
        .join("");

      tabBody = `
        <div class="space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70">
              <div class="text-xs font-medium text-slate-500">Target Waktu Mulai</div>
              <div class="text-sm font-bold tabular-nums text-slate-900 mt-0.5">${formatShortWitaTime(task.startAt)}</div>
            </div>
            <div class="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70">
              <div class="text-xs font-medium text-slate-500">Tenggat Wajib (Deadline)</div>
              <div class="text-sm font-bold tabular-nums text-red-600 mt-0.5">${formatShortWitaTime(task.deadline)}</div>
            </div>
          </div>

          <div>
            <h4 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Tujuan Task</h4>
            <p class="text-sm text-slate-700 leading-relaxed bg-white rounded-xl border border-slate-200 p-3.5">${escapeHtml(task.summary)}</p>
          </div>

          <div>
            <h4 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Prasyarat &amp; Dependensi Lintas Tim</h4>
            ${depsHtml}
          </div>

          <div class="bg-red-50 rounded-xl p-4">
            <h4 class="text-xs font-bold uppercase tracking-wider text-red-700 mb-2 flex items-center gap-1.5">
              <i data-lucide="shield-alert" class="w-4 h-4"></i>
              <span>Larangan Keras &amp; Anti-Mistake</span>
            </h4>
            <ul class="space-y-2">${antiHtml}</ul>
          </div>
        </div>
      `;
    } else if (state.modalTab === "files") {
      tabBody = `
        <div class="space-y-4">
          <p class="text-xs text-slate-500">Daftar eksak file yang wajib dibuat atau diubah pada task ini beserta ketentuan isi yang diperiksa saat Code Review:</p>
          ${task.filesToCreateOrEdit
            .map(
              (f) => `
            <div class="rounded-xl border border-slate-200 bg-white p-4">
              <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100">
                <code class="text-xs sm:text-sm font-semibold text-[#023E8A] break-all">${escapeHtml(f.path)}</code>
                <span class="rounded-full text-[11px] font-semibold px-2.5 py-0.5 ${f.action === "CREATE" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}">
                  ${escapeHtml(f.action)}
                </span>
              </div>
              <ul class="space-y-1.5 list-disc pl-5 text-xs sm:text-sm text-slate-700">
                ${f.mustContain.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}
              </ul>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    } else if (state.modalTab === "tutorial") {
      tabBody = `
        <div class="space-y-4">
          <div class="rounded-xl bg-[#EBF3FE] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#023E8A]">
              <i data-lucide="book-open" class="w-4 h-4 shrink-0"></i>
              <span>Panduan Git lengkap tersedia langkah demi langkah beserta gambar.</span>
            </div>
            <a
              href="./tutorial1.html"
              target="_blank"
              rel="noopener noreferrer"
              class="text-xs sm:text-sm font-bold text-[#023E8A] hover:underline underline-offset-2 inline-flex items-center gap-1"
            >
              Bingung langkah Git? Baca Panduan Kolaborasi Bergambar (tutorial1.html) &#8599;
            </a>
          </div>
          ${task.tutorialSteps
            .map(
              (s) => `
            <div class="rounded-xl border border-slate-200 bg-white p-4">
              <div class="flex items-start justify-between gap-2 mb-2">
                <div class="flex items-center gap-2.5">
                  <span class="w-6 h-6 rounded-lg bg-[#EFF6FF] text-[#023E8A] tabular-nums text-xs font-bold flex items-center justify-center shrink-0">${s.step}</span>
                  <h4 class="font-bold text-sm text-slate-900">${escapeHtml(s.heading)}</h4>
                </div>
                ${
                  s.code
                    ? `<button type="button" class="copy-btn clean-btn bg-white border border-slate-300 hover:bg-[#EFF6FF] text-[#023E8A] px-2.5 py-1 text-xs font-semibold inline-flex items-center gap-1 shrink-0" data-copy="${escapeHtml(s.code)}">
                        <i data-lucide="copy" class="w-3 h-3"></i> Salin
                      </button>`
                    : ""
                }
              </div>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">${escapeHtml(s.explanation)}</p>
              ${s.code ? `<pre class="code-block-pre"><code>${escapeHtml(s.code)}</code></pre>` : ""}
            </div>
          `
            )
            .join("")}
        </div>
      `;
    } else if (state.modalTab === "github") {
      const g = task.githubDeliverable;
      const dodHtml = g.definitionOfDone
        .map((item, idx) => {
          const isDodChecked = Boolean(dodMap[`${task.id}::${idx}`]);
          return `
            <label class="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors duration-150">
              <input type="checkbox" class="clean-checkbox dod-toggle" data-task-id="${escapeHtml(task.id)}" data-dod-idx="${idx}" ${isDodChecked ? "checked" : ""} />
              <span class="text-xs sm:text-sm ${isDodChecked ? "line-through text-slate-400" : "text-slate-700 font-medium"}">${escapeHtml(item)}</span>
            </label>
          `;
        })
        .join("");

      tabBody = `
        <div class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="rounded-xl border border-slate-200 p-3.5 bg-white">
              <div class="text-xs font-medium text-slate-500 mb-1">Nama Branch Fitur</div>
              <div class="flex items-center justify-between gap-2">
                <code class="text-xs font-semibold text-[#023E8A]">${escapeHtml(g.branch)}</code>
                <button type="button" class="copy-btn clean-btn bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 text-xs font-semibold" data-copy="${escapeHtml(g.branch)}">Salin</button>
              </div>
            </div>
            <div class="rounded-xl border border-slate-200 p-3.5 bg-white">
              <div class="text-xs font-medium text-slate-500 mb-1">Target Pull Request</div>
              <span class="inline-flex rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5">${escapeHtml(g.prTarget)}</span>
            </div>
          </div>

          <div class="rounded-xl border border-slate-200 p-3.5 bg-white">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-xs font-medium text-slate-500">Contoh Pesan Commit Standar</span>
              <button type="button" class="copy-btn clean-btn bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#023E8A] px-2.5 py-1 text-xs font-semibold" data-copy="${escapeHtml(g.commitExample)}">Salin Commit</button>
            </div>
            <pre class="code-block-pre"><code>git commit -m "${escapeHtml(g.commitExample)}"</code></pre>
          </div>

          <div>
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Checklist Definition of Done (Sebelum Buka PR)</h4>
            <div class="space-y-2">${dodHtml}</div>
          </div>
        </div>
      `;
    }

    modalRoot.classList.remove("hidden");
    modalRoot.innerHTML = `
      <div class="bg-[#F4F6F9] border border-slate-200 rounded-xl shadow-sm w-full max-w-4xl max-h-[92vh] flex flex-col my-auto overflow-hidden">
        <!-- Modal Header -->
        <div class="bg-white border-b border-slate-200 p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <div class="flex flex-wrap items-center gap-2 mb-1.5">
              <span class="rounded-full bg-[#EFF6FF] text-[#023E8A] tabular-nums text-xs font-bold px-2.5 py-0.5">${escapeHtml(task.id)}</span>
              <span class="rounded-full text-xs font-semibold px-2.5 py-0.5 ${st.badgeClass}">${st.label}</span>
              <span class="text-xs font-medium text-slate-500">${escapeHtml(task.phase)}</span>
            </div>
            <h2 class="text-base sm:text-xl font-bold text-slate-900">${escapeHtml(task.title)}</h2>
          </div>
          <button id="close-modal-btn" class="clean-btn bg-white hover:bg-slate-100 p-2 text-slate-400 hover:text-slate-700 shrink-0" title="Tutup">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <!-- Modal Tabs -->
        <div class="bg-white border-b border-slate-200 px-4 py-2 flex flex-wrap gap-1.5">
          <button data-modal-tab="flow" class="modal-tab-btn clean-btn px-3 py-1.5 text-xs font-semibold ${state.modalTab === "flow" ? "bg-[#EFF6FF] text-[#023E8A]" : "bg-transparent text-slate-600 hover:bg-slate-100"}">
            1. Alur &amp; Dependensi
          </button>
          <button data-modal-tab="files" class="modal-tab-btn clean-btn px-3 py-1.5 text-xs font-semibold ${state.modalTab === "files" ? "bg-[#EFF6FF] text-[#023E8A]" : "bg-transparent text-slate-600 hover:bg-slate-100"}">
            2. Daftar File (${task.filesToCreateOrEdit.length})
          </button>
          <button data-modal-tab="tutorial" class="modal-tab-btn clean-btn px-3 py-1.5 text-xs font-semibold ${state.modalTab === "tutorial" ? "bg-[#EFF6FF] text-[#023E8A]" : "bg-transparent text-slate-600 hover:bg-slate-100"}">
            3. Tutorial Step-by-Step (${task.tutorialSteps.length})
          </button>
          <button data-modal-tab="github" class="modal-tab-btn clean-btn px-3 py-1.5 text-xs font-semibold ${state.modalTab === "github" ? "bg-[#EFF6FF] text-[#023E8A]" : "bg-transparent text-slate-600 hover:bg-slate-100"}">
            4. Luaran GitHub &amp; DoD
          </button>
        </div>

        <!-- Modal Content -->
        <div class="p-4 sm:p-6 overflow-y-auto flex-1">
          ${tabBody}
        </div>

        <!-- Modal Footer -->
        <div class="bg-white border-t border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <label class="flex items-center gap-2 cursor-pointer select-none font-semibold text-xs sm:text-sm text-slate-700">
            <input type="checkbox" class="clean-checkbox task-toggle-done" data-task-id="${escapeHtml(task.id)}" ${checked ? "checked" : ""} />
            <span>${checked ? "Task Ini Sudah Selesai" : "Tandai Task Ini Selesai"}</span>
          </label>
          <button id="close-modal-footer-btn" class="clean-btn bg-[#023E8A] hover:bg-[#0353A4] text-white px-4 py-2 text-xs font-semibold">
            Tutup Panel
          </button>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();
    attachModalEvents();
  }

  // =========================================================================
  // MAIN RENDER & EVENT BINDING
  // =========================================================================
  function render() {
    const app = document.getElementById("app");
    if (!app) return;

    if (!state.sessionRole) {
      app.innerHTML = renderLoginView();
      if (window.lucide) window.lucide.createIcons();
      attachLoginEvents();
      renderModal();
      return;
    }

    let mainContent = "";
    if (state.activeTab === "master" && state.viewRole === "LEADER") {
      mainContent = renderMasterTimelineTab();
    } else if (state.activeTab === "github") {
      mainContent = renderGithubTab();
    } else if (state.activeTab === "patches") {
      mainContent = renderPatchesTab();
    } else {
      mainContent = renderTodoTab();
    }

    app.innerHTML = `
      ${renderHeader()}
      <main class="max-w-[1440px] w-full mx-auto px-4 lg:px-6 py-3 sm:py-4 flex-1">
        ${mainContent}
      </main>
      <footer class="border-t border-slate-200 bg-white py-4 px-4 text-center text-xs text-slate-500 font-medium">
        <strong class="text-slate-800">Barengan.id</strong> (Sumestawsome) • Target Freeze &amp; Presentasi: <strong class="text-slate-800">Kamis, 3 Desember 2026</strong> • Branch Integrasi: <code class="text-[#023E8A] font-semibold">dev</code>
      </footer>
    `;

    if (window.lucide) window.lucide.createIcons();
    attachDashboardEvents();
    renderModal();
  }

  function attachLoginEvents() {
    const form = document.getElementById("login-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const u = document.getElementById("login-username").value;
        const p = document.getElementById("login-password").value;
        login(u, p);
      });
    }

    document.querySelectorAll(".quick-fill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const role = btn.getAttribute("data-quick-role");
        const roleInfo = window.BARENGAN_CONFIG.roles[role];
        document.getElementById("login-username").value = role;
        document.getElementById("login-password").value = window.BARENGAN_CONFIG.defaultPassword;
        const label = roleInfo && roleInfo.personName && roleInfo.personName !== roleInfo.roleTitle
          ? `${role} (${roleInfo.personName})`
          : role;
        showToast(`Form diisi akun ${label}. Klik MASUK atau tekan Enter.`, "info");
      });
    });
  }

  function attachDashboardEvents() {
    const btnLogout = document.getElementById("btn-logout");
    if (btnLogout) btnLogout.addEventListener("click", logout);

    const btnWa = document.getElementById("btn-copy-wa");
    if (btnWa) btnWa.addEventListener("click", generateWhatsAppReport);

    const btnSyncNow = document.getElementById("btn-sync-now");
    if (btnSyncNow) btnSyncNow.addEventListener("click", () => fetchCloudProgress(true));

    const auditSelect = document.getElementById("audit-role-select");
    if (auditSelect) {
      auditSelect.addEventListener("change", (e) => {
        state.viewRole = e.target.value;
        state.activeTab = state.viewRole === "LEADER" ? "master" : "todo";
        state.dayFilter = "ALL";
        state.statusFilter = "ALL";
        render();
      });
    }

    const simSelect = document.getElementById("sim-time-select");
    if (simSelect) {
      simSelect.addEventListener("change", (e) => {
        state.simulatedNowIso = e.target.value;
        render();
      });
    }

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeTab = btn.getAttribute("data-tab");
        render();
      });
    });

    const fDay = document.getElementById("filter-day");
    if (fDay) {
      fDay.addEventListener("change", (e) => {
        state.dayFilter = e.target.value;
        render();
      });
    }

    const fStatus = document.getElementById("filter-status");
    if (fStatus) {
      fStatus.addEventListener("change", (e) => {
        state.statusFilter = e.target.value;
        render();
      });
    }

    document.querySelectorAll(".task-toggle-done").forEach((cb) => {
      cb.addEventListener("change", () => {
        toggleTaskDone(cb.getAttribute("data-task-id"));
      });
    });

    document.querySelectorAll(".open-task-modal").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedTaskId = el.getAttribute("data-task-id");
        state.modalTab = "flow";
        renderModal();
      });
    });

    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyToClipboard(btn.getAttribute("data-copy"));
      });
    });

    document.querySelectorAll(".copy-day-report-btn").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const dayIndex = Number(btn.getAttribute("data-day-index"));
        const dayObj = window.BARENGAN_CONFIG.days.find((d) => d.dayIndex === dayIndex);
        const dayToastName = dayObj
          ? (dayObj.dayIndex <= 4 ? `Hari ${dayObj.dayIndex}` : "Buffer 2–3 Des")
          : `Hari ${dayIndex}`;

        const reportText = buildDailyProgressReport(dayIndex);
        copyToClipboard(reportText, `Rekap progres ${dayToastName} berhasil disalin!`);

        if (!btn.dataset.originalHtml) {
          btn.dataset.originalHtml = btn.innerHTML;
        }
        if (btn._copyTimer) {
          clearTimeout(btn._copyTimer);
        }
        btn.textContent = "Tersalin ✓";
        btn._copyTimer = setTimeout(() => {
          btn.innerHTML = btn.dataset.originalHtml;
          btn._copyTimer = null;
        }, 1800);
      });
    });
  }

  function attachModalEvents() {
    const close1 = document.getElementById("close-modal-btn");
    const close2 = document.getElementById("close-modal-footer-btn");
    const closeModal = () => {
      state.selectedTaskId = null;
      renderModal();
    };
    if (close1) close1.addEventListener("click", closeModal);
    if (close2) close2.addEventListener("click", closeModal);

    const modalRoot = document.getElementById("modal-root");
    if (modalRoot) {
      modalRoot.onclick = (e) => {
        if (e.target === modalRoot) closeModal();
      };
    }

    document.querySelectorAll(".modal-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.modalTab = btn.getAttribute("data-modal-tab");
        renderModal();
      });
    });

    document.querySelectorAll("#modal-root .task-toggle-done").forEach((cb) => {
      cb.addEventListener("change", () => {
        toggleTaskDone(cb.getAttribute("data-task-id"));
      });
    });

    document.querySelectorAll(".toggle-sync-dep").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleSyncedDep(btn.getAttribute("data-dep-id"));
      });
    });

    document.querySelectorAll(".dod-toggle").forEach((cb) => {
      cb.addEventListener("change", () => {
        toggleDodCheck(cb.getAttribute("data-task-id"), cb.getAttribute("data-dod-idx"));
      });
    });

    document.querySelectorAll("#modal-root .copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyToClipboard(btn.getAttribute("data-copy"));
      });
    });
  }

  // =========================================================================
  // BOOTSTRAP & LIVE CLOCK
  // =========================================================================
  function init() {
    // Hydrate cache lokal secara instan sambil menunggu sync Supabase
    state.completed = normalizeCompletedMap(loadJson(STORAGE_DONE_KEY, {}));

    const savedSession = loadJson(STORAGE_SESSION_KEY, null);
    if (savedSession && savedSession.role && window.BARENGAN_CONFIG.roles[savedSession.role]) {
      state.sessionRole = savedSession.role;
      state.viewRole = savedSession.role;
      state.activeTab = savedSession.role === "LEADER" ? "master" : "todo";
    }

    render();

    // Fetch awal status checklist dari Supabase REST API + Polling latar belakang tiap 10 detik
    fetchCloudProgress(false);
    setInterval(() => {
      fetchCloudProgress(false);
    }, 10000);

    // Update live WITA clock every 1 second without re-rendering full DOM
    setInterval(() => {
      const clockEl = document.getElementById("live-wita-clock");
      if (clockEl && state.sessionRole) {
        clockEl.textContent = formatWitaDateTime(getNowDate());
      }
    }, 1000);

    // Keyboard Escape to close modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.selectedTaskId) {
        state.selectedTaskId = null;
        renderModal();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
