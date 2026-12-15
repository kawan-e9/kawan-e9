// Kawan E9 — util: storage, pencarian riwayat, toast, salin, suara, ikon, jam KST
// Dipisah dari index.html (v1.2) agar modular & mudah dirawat.
// Dimuat berurutan dengan defer: data -> util -> filter -> render -> map -> app -> effects.
    const STORAGE_KEY = "direktori_umum_saved_v3";
    const DOC_KEY = "direktori_umum_docs_v1";
    let savedIds = new Set();
    let checkedDocs = new Set();
    let currentZone = "ALL";
    let currentStatus = "ALL";
    let searchQuery = "";
    let shelterQuery = "";
    let mosqueQuery = "";
    let mosqueProv = "";
    let kamusCat = "ALL";
    let kamusQuery = "";
    let isAppleShelf = true;
    let isCompactCard = false;
    const SEARCH_HIST_KEY = "direktori_umum_search_hist_v1";

    function pushSearchHistory(q) {
      const clean = (q || "").trim();
      if (clean.length < 2) return;
      const list = safeGetStorage(SEARCH_HIST_KEY, []).filter(x => typeof x === "string" && x.toLowerCase() !== clean.toLowerCase());
      list.unshift(clean);
      safeSetStorage(SEARCH_HIST_KEY, list.slice(0, 5));
      renderRecentSearchChips();
    }

    function renderRecentSearchChips() {
      const row = document.getElementById("recentSearchRow");
      if (!row) return;
      const list = safeGetStorage(SEARCH_HIST_KEY, []).filter(x => typeof x === "string");
      if (!list.length) {
        row.classList.add("hidden");
        row.innerHTML = "";
        return;
      }
      row.classList.remove("hidden");
      row.innerHTML = '<span class="font-bold text-slate-600 shrink-0">Terakhir:</span>' +
        list.map(term => '<button type="button" data-hist-q="' + escapeHtml(term) + '" class="motion-120 shrink-0 px-2.5 py-0.5 rounded-full bg-white/55 hover:bg-white border border-slate-900/15 text-slate-800 font-semibold cursor-pointer">' + escapeHtml(term) + '</button>').join("");
    }
    let toastTimer = null;

    function safeGetStorage(key: string, fallback: any): any {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const val = JSON.parse(raw);
        if (Array.isArray(fallback)) return Array.isArray(val) ? val : fallback;
        if (fallback && typeof fallback === "object") return (val && typeof val === "object" && !Array.isArray(val)) ? val : fallback;
        return val;
      } catch (e) {
        return fallback;
      }
    }

    function escapeHtml(s: unknown): string {
      return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    // Token latin dicocokkan di awal kata: "incheon" tidak kena "Jincheon",
    // "ansan" tidak kena "Wansan-gu"; pencarian sebagian ("ans") tetap jalan.
    function matchesToken(hay: string, tok: string): boolean {
      if (!tok) return true;
      if (/^[a-z0-9][a-z0-9._-]*$/.test(tok)) {
        const esc = tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp("(^|[^a-z0-9])" + esc).test(hay);
      }
      return hay.includes(tok);
    }

    function safeSetStorage(key: string, val: unknown): void {
      try {
        localStorage.setItem(key, JSON.stringify(val));
      } catch (e) {}
    }

    function showToast(msg: string): void {
      const box = document.getElementById("toastBox");
      const txt = document.getElementById("toastText");
      if (!box || !txt) return;
      txt.textContent = msg;
      box.classList.remove("hidden");
      if (toastTimer) clearTimeout(toastTimer);
      const dur = Math.min(4800, Math.max(2400, 1800 + String(msg || "").length * 32));
      toastTimer = setTimeout(() => box.classList.add("hidden"), dur);
    }

    function copyText(text: string, label?: string): void {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => fallbackCopy(text, label));
      } else {
        fallbackCopy(text, label);
      }
    }

    function fallbackCopy(text, label) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        const ok = document.execCommand("copy");
        showToast(ok ? label : "Gagal menyalin teks");
      } catch (e) {
        showToast("Gagal menyalin teks");
      }
      document.body.removeChild(ta);
    }

    function speakKorean(text) {
      try {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = "ko-KR";
          u.rate = 0.95;
          window.speechSynthesis.speak(u);
          showToast("Memutar audio bahasa Korea...");
          return;
        }
      } catch (e) {}
      copyText(text, "Teks Korea disalin");
    }

    const FALLBACK_ICON_PATHS = {
      "bell": '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
      "chevron-down": '<path d="m6 9 6 6 6-6"/>',
      "info": '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
      "maximize-2": '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/>',
      "smartphone": '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
      "alert-triangle": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
      "arrow-left-right": '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
      "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
      "arrow-up": '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
      "badge-check": '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
      "bar-chart-3": '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
      "bookmark-check": '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/><path d="m9 10 2 2 4-4"/>',
      "bot": '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
      "briefcase": '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
      "building": '<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
      "building-2": '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
      "calculator": '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
      "calendar": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
      "car": '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
      "check-square": '<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
      "chevron-left": '<path d="m15 18-6-6 6-6"/>',
      "chevron-right": '<path d="m9 18 6-6-6-6"/>',
      "clipboard-copy": '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="M16 4h2a2 2 0 0 1 2 2v4"/><path d="M21 14H11"/><path d="m15 10-4 4 4 4"/>',
      "clipboard-list": '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
      "clock": '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      "compass": '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
      "copy": '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
      "credit-card": '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
      "download": '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
      "external-link": '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
      "factory": '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/>',
      "file-check-2": '<path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m3 15 2 2 4-4"/>',
      "globe": '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
      "help-circle": '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
      "home": '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      "hospital": '<path d="M12 6v4"/><path d="M14 14h-4"/><path d="M14 18h-4"/><path d="M14 8h-4"/><path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"/>',
      "landmark": '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
      "languages": '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
      "layout-grid": '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
      "life-buoy": '<circle cx="12" cy="12" r="10"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/><circle cx="12" cy="12" r="4"/>',
      "link": '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
      "list-checks": '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
      "map": '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
      "map-pin": '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
      "message-square-text": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M13 8H7"/><path d="M17 12H7"/>',
      "moon-star": '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
      "more-horizontal": '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
      "move-horizontal": '<path d="m18 8 4 4-4 4"/><path d="M2 12h20"/><path d="m6 8-4 4 4 4"/>',
      "package": '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"/><path d="m7.5 4.27 9 5.15"/>',
      "pause": '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
      "phone": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
      "phone-call": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/><path d="M14.05 2a9 9 0 0 1 8 7.94"/><path d="M14.05 6A5 5 0 0 1 18 10"/>',
      "pill": '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
      "play": '<polygon points="6 3 20 12 6 21 6 3"/>',
      "plus": '<path d="M5 12h14"/><path d="M12 5v14"/>',
      "refresh-cw": '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
      "rotate-ccw": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
      "scale": '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
      "search": '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
      "send": '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
      "share-2": '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
      "shopping-bag": '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
      "sparkles": '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
      "square": '<rect width="18" height="18" x="3" y="3" rx="2"/>',
      "timer": '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
      "type": '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>',
      "upload": '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
      "volume-2": '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
      "x": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
    };

    function applyIconFallbacks() {
      document.querySelectorAll("[data-lucide]").forEach(el => {
        if (el.tagName.toLowerCase() === "svg" || el.querySelector("svg")) return;
        const name = el.getAttribute("data-lucide") || "";
        const inner = FALLBACK_ICON_PATHS[name];
        if (!inner) return;
        const cls = el.getAttribute("class") || "w-4 h-4";
        const elId = el.getAttribute("id");
        el.outerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (elId ? ' id="' + escapeHtml(elId) + '"' : '') + ' class="' + escapeHtml(cls) + '">' + inner + '</svg>';
      });
    }

    function refreshIcons() {
      try {
        if (window.lucide && typeof window.lucide.createIcons === "function") {
          window.lucide.createIcons({ attrs: { "stroke-width": 2 } });
        }
        applyIconFallbacks();
        requestAnimationFrame(() => {
          try {
            if (window.lucide && typeof window.lucide.createIcons === "function") {
              window.lucide.createIcons({ attrs: { "stroke-width": 2 } });
            }
          } catch (e) {}
          applyIconFallbacks();
        });
      } catch (e) {
        applyIconFallbacks();
      }
    }

    let lastHolidayRendered = "";

    function getSeoulTimeParts() {
      const now = new Date();
      try {
        const fmt = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Seoul",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          weekday: "short",
          hour12: false
        });
        const parts: Record<string, string> = {};
        fmt.formatToParts(now).forEach(p => { parts[p.type] = p.value; });
        const hourNum = Number(parts.hour === "24" ? 0 : parts.hour);
        const minNum = Number(parts.minute || 0);
        const isWeekend = parts.weekday === "Sat" || parts.weekday === "Sun";
        const isoToday = parts.year + "-" + parts.month + "-" + parts.day;
        return {
          hh: String(hourNum).padStart(2, "0"),
          mm: String(minNum).padStart(2, "0"),
          mins: hourNum * 60 + minNum,
          isWeekend,
          isoToday
        };
      } catch (e) {
        const utc = now.getTime() + now.getTimezoneOffset() * 60000;
        const kst = new Date(utc + 9 * 3600000);
        const day = kst.getDay();
        return {
          hh: String(kst.getHours()).padStart(2, "0"),
          mm: String(kst.getMinutes()).padStart(2, "0"),
          mins: kst.getHours() * 60 + kst.getMinutes(),
          isWeekend: day === 0 || day === 6,
          isoToday: kst.getFullYear() + "-" + String(kst.getMonth() + 1).padStart(2, "0") + "-" + String(kst.getDate()).padStart(2, "0")
        };
      }
    }

    function updateKstClock() {
      try {
        const { hh, mm, mins, isWeekend, isoToday } = getSeoulTimeParts();

        const clockText = document.getElementById("islandClockText");
        if (clockText) clockText.textContent = hh + ":" + mm + " KST";


        const todayHoliday = KR_HOLIDAYS.find(h => h.date === isoToday);
        const isLunch = !isWeekend && !todayHoliday && mins >= 720 && mins < 780;
        const isOpen = !isWeekend && !todayHoliday && mins >= 540 && mins < 1080 && !isLunch;
        const upcomingList = KR_HOLIDAYS.filter(h => h.date >= isoToday).slice(0, 3);
        const nextHol = upcomingList[0] || null;

        const topHeadline = document.getElementById("topKstStatusHeadline");
        const topIconBadge = document.getElementById("topKstIconBadge");
        const topBigClock = document.getElementById("topIosBigClock");
        const topHolidayEl = document.getElementById("topNextHolidayText");
        if (topBigClock) {
          topBigClock.textContent = hh + ":" + mm;
        }
        if (topHeadline && topIconBadge) {
          if (isOpen) {
            topHeadline.textContent = "Loket Nodongbu BUKA";
            topIconBadge.className = "w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-700 flex items-center justify-center shrink-0";
          } else if (todayHoliday) {
            topHeadline.textContent = "Libur Nasional · Loket Tutup";
            topIconBadge.className = "w-7 h-7 rounded-full bg-rose-500/20 text-rose-700 flex items-center justify-center shrink-0";
          } else if (isLunch) {
            topHeadline.textContent = "Istirahat Siang (12–13)";
            topIconBadge.className = "w-7 h-7 rounded-full bg-amber-400/25 text-amber-800 flex items-center justify-center shrink-0";
          } else {
            topHeadline.textContent = "Di Luar Jam Loket";
            topIconBadge.className = "w-7 h-7 rounded-full bg-slate-900/10 text-slate-700 flex items-center justify-center shrink-0";
          }
        }
        if (topHolidayEl) {
          const holLabel = nextHol ? "Libur Terdekat: " + nextHol.date + " (" + nextHol.name.split(" (")[0] + ")" : "Data libur perlu diperbarui";
          if (holLabel !== lastHolidayRendered) {
            lastHolidayRendered = holLabel;
            topHolidayEl.textContent = holLabel;
          }
        }
      } catch (e) {}
    }

        function syncIosStatusSeg() {
      document.querySelectorAll(".ios-seg-btn").forEach(btn => {
        const val = btn.getAttribute("data-ios-status") || "ALL";
        const active = val === currentStatus;
        btn.className = active
          ? "ios-seg-btn py-2 rounded-[14px] bg-slate-900 text-white cursor-pointer"
          : "ios-seg-btn py-2 rounded-[14px] text-slate-700 hover:bg-white/50 cursor-pointer";
      });
    }

    function updateProgress() {
      const c = document.getElementById("progressCount");
      const hm = document.getElementById("heroMosqueCount");
      const savedBtnSpan = document.querySelector("#btnCopySaved span");
      const savedCount = savedIds.size;
      if (c) c.textContent = String(savedCount);
      if (hm) hm.textContent = String(MOSQUES.length);
      const scBadge = document.getElementById("showcaseMosqueBadge");
      const scSub = document.getElementById("showcaseMosqueSub");
      if (scBadge) scBadge.textContent = MOSQUES.length + " MASJID";
      if (scSub) scSub.textContent = MOSQUES.length + " Lokasi Masjid · Alamat Korea · KakaoMap & Naver Map";
      if (savedBtnSpan) savedBtnSpan.textContent = "Salin Tersimpan (" + savedCount + ")";
    }

