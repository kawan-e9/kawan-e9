// Kawan E9 — navigasi tab, region matcher, mode aplikasi, init, showcase, statistik kunjungan
// Dipisah dari index.html (v1.2) agar modular & mudah dirawat.
// Dimuat berurutan dengan defer: data -> util -> filter -> render -> map -> app -> effects.
function switchMainTab(targetId) {
    document.body.style.overflow = "";
    document.getElementById("consultSheetModal")?.classList.add("hidden");
    document.getElementById("taxiModal")?.classList.add("hidden");
    document.querySelectorAll("[id^='view_TAB_']").forEach(el => el.classList.add("hidden"));
    const target = document.getElementById("view_" + targetId);
    if (target) {
        target.classList.remove("hidden");
        target.classList.remove("tab-panel-enter");
        void target.offsetWidth;
        target.classList.add("tab-panel-enter");
        setTimeout(() => {
            const y = target.getBoundingClientRect().top + window.scrollY - 14;
            window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        }, 40);
    }
    document.querySelectorAll(".main-nav-tab").forEach(btn => {
        const active = btn.getAttribute("data-main-tab") === targetId;
        btn.classList.toggle("tab-pill-active", active);
        btn.classList.toggle("tab-pill-inactive", !active);
    });
    document.querySelectorAll(".ig-nav-btn").forEach(btn => {
        btn.classList.toggle("ig-active", btn.getAttribute("data-main-tab") === targetId);
    });
    if (targetId === "TAB_DIREKTORI" && isAppleShelf) {
        requestAnimationFrame(() => updateAppleShelfCounter());
    }
    refreshIcons();
}
function setupAppMode() {
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    const isHttp = /^https?:/i.test(window.location.href);
    if ("serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
        navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(function () { });
    }
    const banner = document.getElementById("appInstallBanner");
    const hint = document.getElementById("appInstallHintText");
    const dismissed = safeGetStorage("direktori_app_banner_dismissed_v1", false);
    if (!isStandalone && !dismissed && banner) {
        banner.classList.remove("hidden");
        if (hint) {
            hint.textContent = isHttp
                ? "Pasang ke layar utama agar tampil seperti APK"
                : "Buka lewat link GitHub Pages -> Tambahkan ke Layar Utama";
        }
    }
    window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        if (banner && !isStandalone)
            banner.classList.remove("hidden");
    });
}
const TEX_KEY = "direktori_surface_texture_v1";
const SURFACE_TEXTURES = [
    { id: "glass", label: "Kaca", cls: "", toast: "Permukaan Kaca aktif" },
    { id: "matte", label: "Matte", cls: "tex-matte", toast: "Permukaan Matte aktif" },
    { id: "grid", label: "Kotak", cls: "tex-grid", toast: "Tekstur Kotak aktif" },
    { id: "linen", label: "Linen", cls: "tex-linen", toast: "Tekstur Linen aktif" }
];
let currentTexIdx = 0;
function applySurfaceTexture(idx, notify) {
    currentTexIdx = ((idx % SURFACE_TEXTURES.length) + SURFACE_TEXTURES.length) % SURFACE_TEXTURES.length;
    const spec = SURFACE_TEXTURES[currentTexIdx];
    const root = document.documentElement;
    SURFACE_TEXTURES.forEach(t => { if (t.cls)
        root.classList.remove(t.cls); });
    if (spec.cls)
        root.classList.add(spec.cls);
    const lbl = document.getElementById("surfaceTextureLabel");
    if (lbl)
        lbl.textContent = spec.label;
    safeSetStorage(TEX_KEY, spec.id);
    if (notify)
        showToast(spec.toast);
}
function getFullscreenRequester() {
    const docEl = document.documentElement;
    return docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen || null;
}
function isCurrentlyFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);
}
function syncFullscreenButtonUi() {
    const btn = document.getElementById("btnToggleFullscreen");
    if (!btn)
        return;
    const active = isCurrentlyFullscreen();
    btn.setAttribute("aria-pressed", String(active));
    btn.classList.toggle("bg-emerald-500/25", active);
    btn.classList.toggle("text-emerald-200", active);
    btn.classList.toggle("bg-white/10", !active);
    btn.classList.toggle("text-emerald-300", !active);
    const lbl = btn.querySelector("span");
    if (lbl)
        lbl.textContent = active ? "Keluar FS" : "Full Screen";
}
function toggleFullscreenMode() {
    const docEl = document.documentElement;
    if (!isCurrentlyFullscreen()) {
        const reqFs = getFullscreenRequester();
        if (!reqFs) {
            showToast("Perangkat tidak mendukung mode Full Screen");
            return;
        }
        try {
            const p = reqFs.call(docEl, { navigationUI: "hide" });
            if (p && typeof p.then === "function") {
                p.then(() => { syncFullscreenButtonUi(); showToast("Mode Full Screen aktif"); }).catch(() => {
                    try {
                        const p2 = reqFs.call(docEl);
                        if (p2 && typeof p2.then === "function") {
                            p2.then(() => { syncFullscreenButtonUi(); showToast("Mode Full Screen aktif"); }).catch(() => showToast("Full Screen diblokir browser"));
                        }
                    }
                    catch (e2) {
                        showToast("Full Screen diblokir browser");
                    }
                });
            }
            else {
                syncFullscreenButtonUi();
                showToast("Mode Full Screen aktif");
            }
        }
        catch (e) {
            showToast("Full Screen diblokir browser");
        }
    }
    else {
        const exitFs = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
        if (exitFs) {
            try {
                const p = exitFs.call(document);
                if (p && typeof p.then === "function")
                    p.then(() => { syncFullscreenButtonUi(); showToast("Keluar dari mode Full Screen"); }).catch(() => { });
                else
                    syncFullscreenButtonUi();
            }
            catch (e) { }
        }
    }
}
function initApp() {
    const savedTexId = safeGetStorage(TEX_KEY, "glass");
    const foundTexIdx = SURFACE_TEXTURES.findIndex(t => t.id === savedTexId);
    applySurfaceTexture(foundTexIdx >= 0 ? foundTexIdx : 0, false);
    savedIds = new Set(safeGetStorage(STORAGE_KEY, []).filter(x => typeof x === "number"));
    checkedDocs = new Set(safeGetStorage(DOC_KEY, []).filter(x => typeof x === "number"));
    setupAppMode();
    updateKstClock();
    setInterval(updateKstClock, 30000);
    const steps = [
        renderRegionMatcher,
        renderCenters,
        renderRecentSearchChips,
        renderShelters,
        renderMosques,
        renderMfg,
        renderKamus,
        renderDocChecklist,
        updateQuotaOutput,
        updateZoningOutput,
        updateReqJobText,
        updateFxCalc,
        () => fetchLiveKrwRate(false),
        syncAllCityFilterPills,
        updateVisitCounters,
        syncShowcaseCounter,
        startShowcaseAutoplay,
        refreshIcons
    ];
    steps.forEach(fn => {
        try {
            fn();
        }
        catch (err) { }
    });
    document.addEventListener("click", (e) => {
        const popEl = document.getElementById("moreMenuPopover");
        if (popEl && !popEl.classList.contains("hidden") && !e.target.closest("#moreMenuPopover") && !e.target.closest("#btnToggleMoreMenu")) {
            popEl.classList.add("hidden");
            document.getElementById("btnToggleMoreMenu")?.classList.remove("is-open");
        }
        const iosSegBtn = e.target.closest("[data-ios-status]");
        if (iosSegBtn) {
            currentStatus = iosSegBtn.getAttribute("data-ios-status") || "ALL";
            syncIosStatusSeg();
            renderCenters();
            return;
        }
        const shCityBtn = e.target.closest("[data-shelter-city]");
        if (shCityBtn) {
            const val = shCityBtn.getAttribute("data-shelter-city") || "";
            shelterQuery = val;
            const inp = document.getElementById("shelterSearchInput");
            if (inp)
                inp.value = String(val);
            document.getElementById("btnClearShelterSearch")?.classList.toggle("hidden", !val.trim());
            syncAllCityFilterPills();
            renderShelters();
            return;
        }
        const mqProvBtn = e.target.closest("[data-mosque-prov]");
        if (mqProvBtn) {
            const val = mqProvBtn.getAttribute("data-mosque-prov") || "";
            mosqueProv = val;
            mosqueQuery = "";
            const inp = document.getElementById("mosqueSearchInput");
            if (inp)
                inp.value = "";
            document.getElementById("btnClearMosqueSearch")?.classList.add("hidden");
            document.querySelectorAll(".mosque-prov-btn").forEach(b => {
                const active = (b.getAttribute("data-mosque-prov") || "") === val;
                b.className = active
                    ? "mosque-prov-btn motion-120 shrink-0 px-2.5 py-1 rounded-full font-bold bg-emerald-700 text-white cursor-pointer"
                    : "mosque-prov-btn motion-120 shrink-0 px-2.5 py-1 rounded-full font-semibold bg-white/25 text-slate-700 hover:bg-white cursor-pointer";
            });
            renderMosques();
            return;
        }
        const mqCityBtn = e.target.closest("[data-mosque-city]");
        if (mqCityBtn) {
            const val = mqCityBtn.getAttribute("data-mosque-city") || "";
            mosqueQuery = val;
            const inp = document.getElementById("mosqueSearchInput");
            if (inp)
                inp.value = String(val);
            document.getElementById("btnClearMosqueSearch")?.classList.toggle("hidden", !val.trim());
            renderMosques();
            return;
        }
        const moreBtn = e.target.closest("#btnToggleMoreMenu");
        if (moreBtn) {
            const pop = document.getElementById("moreMenuPopover");
            if (pop) {
                const willOpen = pop.classList.contains("hidden");
                pop.classList.toggle("hidden", !willOpen);
                moreBtn.classList.toggle("is-open", willOpen);
                moreBtn.setAttribute("aria-expanded", String(willOpen));
                if (willOpen) {
                    pop.classList.remove("sheet-open-120");
                    void pop.offsetWidth;
                    pop.classList.add("sheet-open-120");
                    refreshIcons();
                }
            }
            return;
        }
        if (e.target.closest("#btnCloseMoreMenu")) {
            document.getElementById("moreMenuPopover")?.classList.add("hidden");
            document.getElementById("consultSheetModal")?.classList.add("hidden");
            document.getElementById("btnToggleMoreMenu")?.classList.remove("is-open");
            return;
        }
        const jumpZoneBtn = e.target.closest("[data-jump-zone]");
        if (jumpZoneBtn) {
            const z = jumpZoneBtn.getAttribute("data-jump-zone") || "ALL";
            currentZone = z;
            document.querySelectorAll(".zone-tab").forEach(b => {
                const active = (b.getAttribute("data-zone") || "ALL") === z;
                b.className = active
                    ? "zone-tab motion-120 px-2 py-1.5 rounded-[18px] text-[11px] sm:text-xs font-bold bg-slate-900 text-white cursor-pointer"
                    : "zone-tab motion-120 px-2 py-1.5 rounded-[18px] text-[11px] sm:text-xs font-semibold bg-white/25 text-slate-700 hover:bg-white cursor-pointer";
            });
            renderCenters();
            switchMainTab("TAB_DIREKTORI");
            return;
        }
        const tabBtn = e.target.closest("[data-main-tab]");
        if (tabBtn) {
            switchMainTab(tabBtn.getAttribute("data-main-tab"));
            document.getElementById("moreMenuPopover")?.classList.add("hidden");
            document.getElementById("btnToggleMoreMenu")?.classList.remove("is-open");
            return;
        }
        const zoneBtn = e.target.closest(".zone-tab");
        if (zoneBtn) {
            currentZone = zoneBtn.getAttribute("data-zone") || "ALL";
            document.querySelectorAll(".zone-tab").forEach(b => {
                const active = b === zoneBtn;
                b.className = active
                    ? "zone-tab motion-120 px-2 py-1.5 rounded-[18px] text-[11px] sm:text-xs font-bold bg-slate-900 text-white cursor-pointer"
                    : "zone-tab motion-120 px-2 py-1.5 rounded-[18px] text-[11px] sm:text-xs font-semibold bg-white/25 text-slate-700 hover:bg-white cursor-pointer";
            });
            renderCenters();
            return;
        }
        const qcBtn = e.target.closest("[data-quick-city]");
        if (qcBtn) {
            const city = qcBtn.getAttribute("data-quick-city") || "";
            document.querySelectorAll(".quick-city-btn").forEach(b => {
                const isSel = b === qcBtn;
                b.className = isSel
                    ? "quick-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full text-xs font-extrabold bg-blue-600 text-white shadow-none cursor-pointer"
                    : "quick-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/25 text-slate-700 hover:bg-white cursor-pointer";
            });
            searchQuery = city;
            pushSearchHistory(city);
            const inp = document.getElementById("searchInput");
            if (inp)
                inp.value = city;
            document.getElementById("btnClearSearch")?.classList.toggle("hidden", !city.trim());
            renderCenters();
            return;
        }
        const kcatBtn = e.target.closest(".kamus-cat-btn");
        if (kcatBtn) {
            kamusCat = kcatBtn.getAttribute("data-kcat") || "ALL";
            document.querySelectorAll(".kamus-cat-btn").forEach(b => {
                const active = b === kcatBtn;
                b.className = active
                    ? "kamus-cat-btn motion-120 px-3 py-1.5 rounded-[18px] text-xs font-extrabold bg-slate-900 text-white cursor-pointer"
                    : "kamus-cat-btn motion-120 px-3 py-1.5 rounded-[18px] text-xs font-bold bg-white/25 text-slate-700 cursor-pointer";
            });
            renderKamus();
            return;
        }
        const kamusQuick = e.target.closest("[data-kamus-quick]");
        if (kamusQuick) {
            const kw = kamusQuick.getAttribute("data-kamus-quick") || "";
            kamusCat = "ALL";
            document.querySelectorAll(".kamus-cat-btn").forEach((b, i) => {
                b.className = i === 0
                    ? "kamus-cat-btn motion-120 px-3 py-1.5 rounded-[18px] text-xs font-extrabold bg-slate-900 text-white cursor-pointer"
                    : "kamus-cat-btn motion-120 px-3 py-1.5 rounded-[18px] text-xs font-bold bg-white/25 text-slate-700 cursor-pointer";
            });
            kamusQuery = kw;
            const kInp = document.getElementById("kamusSearchInput");
            if (kInp)
                kInp.value = kw;
            renderKamus();
            return;
        }
        const actionEl = e.target.closest("[data-action]");
        if (actionEl) {
            const act = actionEl.getAttribute("data-action");
            const id = Number(actionEl.getAttribute("data-id"));
            if (act === "toggle-save") {
                if (savedIds.has(id)) {
                    savedIds.delete(id);
                    showToast("Tanda simpan dihapus");
                }
                else {
                    savedIds.add(id);
                    showToast("Ditandai tersimpan di KakaoMap");
                }
                safeSetStorage(STORAGE_KEY, Array.from(savedIds));
                renderCenters();
            }
            else if (act === "open-kakao") {
                if (!savedIds.has(id)) {
                    savedIds.add(id);
                    safeSetStorage(STORAGE_KEY, Array.from(savedIds));
                    renderCenters();
                }
            }
            else if (act === "copy-addr") {
                const item = NODONGBU_CENTERS.find(c => c.id === id);
                if (item)
                    copyText(item.nameKr + " | " + item.roadAddr, "Alamat Korea berhasil disalin!");
            }
            else if (act === "share-center") {
                const item = NODONGBU_CENTERS.find(c => c.id === id);
                if (item) {
                    const txt = item.nameId + " (" + item.nameKr + ")\nAlamat: " + item.roadAddr + "\nLoket: " + item.floor + "\nTelp: " + item.phone;
                    copyText(txt, "Info kantor disalin untuk dibagikan!");
                }
            }
            else if (act === "show-taxi") {
                openTaxiModal(id);
            }
            else if (act === "copy-text") {
                copyText(actionEl.getAttribute("data-copy") || "", "Berhasil disalin!");
            }
            else if (act === "speak-kr") {
                speakKorean(actionEl.getAttribute("data-kr") || "");
            }
            else if (act === "toggle-doc") {
                const docIdx = Number(actionEl.getAttribute("data-doc-idx"));
                if (checkedDocs.has(docIdx))
                    checkedDocs.delete(docIdx);
                else
                    checkedDocs.add(docIdx);
                safeSetStorage(DOC_KEY, Array.from(checkedDocs));
                renderDocChecklist();
            }
            return;
        }
        if (e.target.closest("#btnToggleCompactCard")) {
            isCompactCard = !isCompactCard;
            const cBtn = document.getElementById("btnToggleCompactCard");
            if (cBtn) {
                cBtn.className = isCompactCard
                    ? "motion-120 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-[18px] text-xs font-extrabold bg-blue-600 text-white border border-blue-700 cursor-pointer"
                    : "motion-120 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-[18px] text-xs font-bold bg-white/35 hover:bg-white text-slate-800 border border-slate-900/15 cursor-pointer";
            }
            renderCenters();
            showToast(isCompactCard ? "Mode fokus alamat aktif" : "Mode detail lengkap aktif");
        }
        else if (e.target.closest("[data-hist-q]")) {
            const hq = e.target.closest("[data-hist-q]").getAttribute("data-hist-q") || "";
            searchQuery = hq;
            const sInp = document.getElementById("searchInput");
            if (sInp)
                sInp.value = hq;
            document.getElementById("btnClearSearch")?.classList.toggle("hidden", !hq.trim());
            syncAllCityFilterPills();
            renderCenters();
        }
        else if (e.target.closest("#btnToggleAppleShelf")) {
            isAppleShelf = !isAppleShelf;
            const btn = document.getElementById("btnToggleAppleShelf");
            if (btn) {
                btn.className = isAppleShelf
                    ? "motion-120 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-[18px] text-xs font-extrabold bg-slate-900 text-white cursor-pointer"
                    : "motion-120 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-[18px] text-xs font-extrabold bg-white/30 text-slate-800 cursor-pointer";
                btn.innerHTML = isAppleShelf
                    ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 text-amber-300 shrink-0"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg><span>Mode Geser</span>'
                    : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 text-blue-700 shrink-0"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg><span>Mode Grid</span>';
            }
            renderCenters();
            showToast(isAppleShelf ? "Mode geser kiri/kanan aktif" : "Mode grid vertikal aktif");
        }
        else if (e.target.closest("#btnShelfPrev")) {
            scrollAppleShelfBy(-1);
        }
        else if (e.target.closest("#btnShelfNext")) {
            scrollAppleShelfBy(1);
        }
        else if (e.target.closest("#btnToggleFullscreen")) {
            toggleFullscreenMode();
        }
        else if (e.target.closest("#btnToggleGlassTone")) {
            const isTinted = document.documentElement.classList.toggle("tinted-glass");
            showToast(isTinted ? "Mode kaca kontras aktif" : "Mode kaca bening aktif");
        }
        else if (e.target.closest("#btnCycleSurfaceTexture")) {
            applySurfaceTexture(currentTexIdx + 1, true);
        }
        else if (e.target.closest("#btnToggleFont")) {
            const isLarge = document.documentElement.classList.toggle("large-font");
            const fontBtn = document.getElementById("btnToggleFont");
            if (fontBtn) {
                fontBtn.classList.toggle("bg-amber-400/25", isLarge);
                fontBtn.classList.toggle("bg-white/10", !isLarge);
            }
            showToast(isLarge ? "Ukuran huruf diperbesar" : "Ukuran huruf normal");
        }
        else if (e.target.closest("#btnCopyScheduleSummary")) {
            const { hh, mm, isoToday } = getSeoulTimeParts();
            const nextHol = KR_HOLIDAYS.find(h => h.date >= isoToday) || null;
            copyText("Jam Loket Nodongbu: Sen–Jum 09.00–18.00 KST (Istirahat 12.00–13.00 KST) | Waktu KST: " + hh + ":" + mm + (nextHol ? " | Libur Terdekat: " + nextHol.date + " (" + nextHol.name + ")" : ""), "Ringkasan jadwal & hari libur disalin!");
        }
        else if (e.target.closest("#btnToggleTopScheduleDetail")) {
            const btn = document.getElementById("btnToggleTopScheduleDetail");
            const panel = document.getElementById("topScheduleDetailPanel");
            const chev = document.getElementById("topScheduleChevron");
            const preview = document.getElementById("topUpcomingHolidaysPreview");
            if (panel && btn) {
                const willOpen = panel.classList.contains("hidden");
                panel.classList.toggle("hidden", !willOpen);
                btn.setAttribute("aria-expanded", String(willOpen));
                if (chev)
                    chev.style.transform = willOpen ? "rotate(180deg)" : "";
                if (willOpen && preview) {
                    const { isoToday } = getSeoulTimeParts();
                    const up = KR_HOLIDAYS.filter(h => h.date >= isoToday).slice(0, 4);
                    preview.innerHTML = up.length ? "<strong class='text-slate-900'>Libur Nasional Korea Berikutnya:</strong> " + up.map(h => h.date + " (" + h.name.split(" (")[0] + ")").join(" · ") : "Data hari libur perlu diperbarui.";
                }
                refreshIcons();
            }
        }
        else if (e.target.closest("#btnCycleTopHoliday")) {
            const { isoToday } = getSeoulTimeParts();
            const up = KR_HOLIDAYS.filter(h => h.date >= isoToday);
            if (up.length > 0) {
                window.__topHolOffset = ((window.__topHolOffset || 0) + 1) % Math.min(up.length, 5);
                const chosen = up[window.__topHolOffset];
                const el = document.getElementById("topNextHolidayText");
                const prefix = window.__topHolOffset === 0 ? "Libur Terdekat: " : "Libur #" + (window.__topHolOffset + 1) + ": ";
                if (el)
                    el.textContent = prefix + chosen.date + " (" + chosen.name.split(" (")[0] + ")";
                const preview = document.getElementById("topUpcomingHolidaysPreview");
                if (preview) {
                    const rotated = up.slice(window.__topHolOffset, window.__topHolOffset + 4);
                    preview.innerHTML = "<strong class='text-slate-900'>Libur Nasional Korea Berikutnya:</strong> " + rotated.map(h => h.date + " (" + h.name.split(" (")[0] + ")").join(" · ");
                }
                showToast(chosen.date + " · " + chosen.name);
            }
        }
        else if (e.target.closest("#btnQuickCopyTopInfo")) {
            const { hh, mm, isoToday } = getSeoulTimeParts();
            const nextHol = KR_HOLIDAYS.find(h => h.date >= isoToday) || null;
            copyText("Jam Loket Nodongbu: Sen–Jum 09.00–18.00 KST (Istirahat 12.00–13.00 KST) | Waktu KST: " + hh + ":" + mm + (nextHol ? " | Libur Terdekat: " + nextHol.date + " (" + nextHol.name + ")" : ""), "Ringkasan jadwal & hari libur disalin!");
        }
        else if (e.target.closest("#btnDismissAppBanner")) {
            document.getElementById("appInstallBanner")?.classList.add("hidden");
            safeSetStorage("direktori_app_banner_dismissed_v1", true);
        }
        else if (e.target.closest("#btnTriggerAppInstall")) {
            if (deferredInstallPrompt) {
                deferredInstallPrompt.prompt();
                deferredInstallPrompt.userChoice.finally(() => {
                    deferredInstallPrompt = null;
                    document.getElementById("appInstallBanner")?.classList.add("hidden");
                });
            }
            else {
                const isHttp = /^https?:/i.test(window.location.href);
                if (isHttp) {
                    showToast("Ketuk menu ⋮ pojok kanan atas Chrome -> Tambahkan ke layar utama (Install app)");
                }
                else {
                    showToast("Upload ke GitHub Pages dulu, lalu buka linknya di Chrome -> Tambahkan ke layar utama");
                }
            }
        }
        else if (e.target.closest("#btnCopySiteUrl")) {
            const isWeb = /^https?:/i.test(window.location.href);
            if (isWeb) {
                const cleanUrl = window.location.origin + window.location.pathname;
                copyText(cleanUrl, "Tautan web disalin!");
            }
            else {
                showToast("Buka lewat link GitHub Pages untuk menyalin URL web");
            }
        }
        else if (e.target.closest("#btnCopyDocChecklist")) {
            const lines = DOC_CHECKLIST.map((item, idx) => (checkedDocs.has(idx) ? "[x] " : "[ ] ") + item).join("\n");
            copyText(lines, "Checklist dokumen disalin!");
        }
        else if (e.target.closest("#btnSharePortal")) {
            const shareTitle = "Direktori Tempat & Panduan Umum";
            const shareText = "Direktori Tempat & Panduan Umum (62 Nodongbu, 18 Shelter & 45 Masjid)";
            const isWeb = /^https?:/i.test(window.location.href);
            const cleanUrl = isWeb ? (window.location.origin + window.location.pathname) : "";
            if (isWeb && navigator.share) {
                navigator.share({ title: shareTitle, text: shareText, url: cleanUrl }).catch((err) => {
                    if (err && err.name === "AbortError")
                        return;
                    copyText(shareText + " — " + cleanUrl, "Tautan direktori disalin!");
                });
            }
            else if (isWeb) {
                copyText(shareText + " — " + cleanUrl, "Tautan direktori disalin!");
            }
            else {
                copyText(shareText, "Ringkasan direktori disalin!");
            }
        }
        else if (e.target.closest("#btnCloseTaxiModal")) {
            document.body.style.overflow = "";
            document.getElementById("taxiModal")?.classList.add("hidden");
        }
        else if (e.target.closest("#btnCopyFullFromModal")) {
            const krName = document.getElementById("taxiModalKrName")?.textContent || "";
            const addr = document.getElementById("taxiModalAddr")?.textContent || "";
            copyText((krName + " - " + addr).trim(), "Nama & alamat Korea disalin!");
        }
        else if (e.target.closest("#btnCopyFromModal")) {
            const addr = document.getElementById("taxiModalAddr")?.textContent || "";
            copyText(addr, "Alamat Korea disalin!");
        }
        else if (e.target.closest("#btnClearSearch")) {
            searchQuery = "";
            document.querySelectorAll(".quick-city-btn").forEach(b => {
                b.className = "quick-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/25 text-slate-700 hover:bg-white cursor-pointer";
            });
            const inp = document.getElementById("searchInput");
            if (inp)
                inp.value = "";
            document.getElementById("btnClearSearch")?.classList.add("hidden");
            renderCenters();
        }
        else if (e.target.closest("#btnResetSaved")) {
            const resetBtn = e.target.closest("#btnResetSaved");
            if (savedIds.size === 0) {
                showToast("Belum ada tanda tersimpan untuk direset");
                return;
            }
            if (resetBtn.getAttribute("data-confirm-reset") !== "1") {
                resetBtn.setAttribute("data-confirm-reset", "1");
                const span = resetBtn.querySelector("span");
                if (span)
                    span.textContent = "Yakin Reset?";
                showToast("Ketuk Reset sekali lagi untuk menghapus " + savedIds.size + " tanda");
                setTimeout(() => {
                    resetBtn.removeAttribute("data-confirm-reset");
                    const sp = resetBtn.querySelector("span");
                    if (sp)
                        sp.textContent = "Reset";
                }, 3500);
                return;
            }
            resetBtn.removeAttribute("data-confirm-reset");
            const sp = resetBtn.querySelector("span");
            if (sp)
                sp.textContent = "Reset";
            savedIds.clear();
            safeSetStorage(STORAGE_KEY, []);
            renderCenters();
            showToast("Progres simpan direset");
        }
        else if (e.target.closest("#btnCopyFiltered")) {
            const lines = getFilteredCenters().map(c => "#" + c.id + " " + c.nameId + " | " + c.roadAddr + " (" + c.phone + ")").join("\n");
            copyText(lines, "Daftar hasil filter disalin!");
        }
        else if (e.target.closest("#btnCopySaved")) {
            const savedList = NODONGBU_CENTERS.filter(c => savedIds.has(c.id));
            if (savedList.length === 0) {
                showToast("Belum ada kantor yang ditandai tersimpan");
            }
            else {
                const lines = savedList.map(c => "#" + c.id + " " + c.nameId + " (" + c.nameKr + ") | " + c.roadAddr + " | Telp: " + c.phone).join("\n");
                copyText(lines, savedList.length + " kantor tersimpan disalin!");
            }
        }
        else if (e.target.closest("#btnExportCsv")) {
            const rows = [["ID", "Zona", "Nama_ID", "Nama_KR", "Alamat_KR", "Alamat_Latin", "Loket", "Telepon"]];
            getFilteredCenters().forEach(c => rows.push([String(c.id), c.zoneLabel, c.nameId, c.nameKr, c.roadAddr, c.latinAddr, c.floor, c.phone]));
            const csv = "\uFEFF" + rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "Direktori_Nodongbu.csv";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast("File CSV diunduh!");
        }
        else if (e.target.closest("#btnSpeakReqJob")) {
            speakKorean(document.getElementById("reqJobKrText")?.textContent || "");
        }
        else if (e.target.closest("#btnCopyReqJob")) {
            copyText(document.getElementById("reqJobKrText")?.textContent || "", "Kalimat permintaan disalin!");
        }
        else if (e.target.closest("#btnCalcPesangon")) {
            const wage = Math.max(0, Number(document.getElementById("pesangonAvgWage")?.value || 0));
            const yrs = Math.min(50, Math.max(0, Math.floor(Number(document.getElementById("pesangonYears")?.value || 0))));
            const mos = Math.min(11, Math.max(0, Math.floor(Number(document.getElementById("pesangonMonths")?.value || 0))));
            const totalMonths = yrs * 12 + mos;
            const res = document.getElementById("pesangonResult");
            if (res) {
                res.classList.remove("hidden");
                if (!(wage > 0)) {
                    res.innerHTML = "<strong class='text-rose-700'>Isi gaji rata-rata per bulan terlebih dahulu.</strong>";
                }
                else if (totalMonths < 12) {
                    res.innerHTML = "<strong class='text-rose-700'>Belum memenuhi syarat minimal 12 bulan (1 tahun penuh) di tempat kerja yang sama.</strong>";
                }
                else {
                    const est = Math.round(wage * (totalMonths / 12));
                    res.innerHTML = "<strong class='text-emerald-950 text-sm'>Perkiraan Pesangon: " + est.toLocaleString("id-ID") + " KRW</strong><p class='text-slate-600'>Untuk masa kerja " + yrs + " tahun " + mos + " bulan.</p>";
                }
            }
        }
        else if (e.target.closest("#btnCalcOvertime")) {
            const hr = Math.max(0, Number(document.getElementById("otHourly")?.value || 0));
            const ot = Math.max(0, Number(document.getElementById("otHours")?.value || 0));
            const hol = Math.max(0, Number(document.getElementById("holidayHours")?.value || 0));
            const night = Math.max(0, Number(document.getElementById("nightHours")?.value || 0));
            const base = Math.round(hr * 209);
            const extra = Math.round(hr * 1.5 * (ot + hol) + hr * 0.5 * night);
            const total = base + extra;
            const res = document.getElementById("overtimeResult");
            if (res && !(hr > 0)) {
                res.classList.remove("hidden");
                res.innerHTML = "<strong class='text-rose-700'>Isi upah per jam (KRW) terlebih dahulu.</strong>";
            }
            else if (res) {
                res.classList.remove("hidden");
                res.innerHTML = "<strong class='text-blue-950 text-sm'>Total Gaji Kotor: " + total.toLocaleString("id-ID") + " KRW</strong><p class='text-slate-600'>Pokok (209 jam): " + base.toLocaleString("id-ID") + " KRW + Tunjangan Lembur/Libur/Malam: " + extra.toLocaleString("id-ID") + " KRW.</p>";
            }
        }
        else if (e.target.closest("#btnCalcMove14")) {
            const val = document.getElementById("moveDateInput")?.value;
            const res = document.getElementById("move14Result");
            if (res) {
                if (!val) {
                    res.classList.remove("hidden");
                    res.innerHTML = "<span class='text-rose-700'>Pilih tanggal pindah terlebih dahulu.</span>";
                }
                else {
                    const [y, m, d] = val.split("-").map(Number);
                    const dt = new Date(Date.UTC(y, m - 1, d + 14));
                    const iso = dt.getUTCFullYear() + "-" + String(dt.getUTCMonth() + 1).padStart(2, "0") + "-" + String(dt.getUTCDate()).padStart(2, "0");
                    const [ty, tm, td] = getSeoulTimeParts().isoToday.split("-").map(Number);
                    const todayUtc = Date.UTC(ty, tm - 1, td);
                    const diffDays = Math.round((dt.getTime() - todayUtc) / 86400000);
                    const statusTxt = diffDays > 0
                        ? "(Sisa " + diffDays + " hari kalender dari hari ini KST)"
                        : diffDays === 0
                            ? "(Batas terakhir hari ini KST)"
                            : "(Sudah lewat " + Math.abs(diffDays) + " hari kalender dari hari ini KST)";
                    res.classList.remove("hidden");
                    res.innerHTML = "Perkiraan batas 14 hari kalender sejak tanggal pindah: <strong>" + iso + "</strong> " + statusTxt + " · Cek aturan resmi di 주민센터 / HiKorea.";
                }
            }
        }
        else if (e.target.closest("#btnRefreshFx")) {
            fetchLiveKrwRate(true);
        }
        else if (e.target.closest("[data-fx-preset]")) {
            const val = Number(e.target.closest("[data-fx-preset]").getAttribute("data-fx-preset") || 2500000);
            const inp = document.getElementById("fxWonInput");
            if (inp)
                inp.value = String(val);
            updateFxCalc();
        }
        else if (e.target.closest("[data-today-target]")) {
            const targetId = e.target.closest("[data-today-target]").getAttribute("data-today-target");
            const inp = document.getElementById(targetId);
            if (inp) {
                inp.value = getSeoulTimeParts().isoToday;
                inp.dispatchEvent(new Event("change"));
                showToast("Diisi tanggal hari ini (KST)");
            }
        }
        else if (e.target.closest("#btnCopyRegionBundle")) {
            const selEl = document.getElementById("regionMatcherSelect");
            const city = selEl?.value || "Eumseong";
            const cityLabel = selEl && selEl.options[selEl.selectedIndex] ? selEl.options[selEl.selectedIndex].textContent.split("·")[0].trim() : city;
            const { nd, sh, mq } = pickRegionBundle(city);
            const bundle = [
                "=== PAKET WILAYAH (" + cityLabel + ") ===",
                nd ? "Nodongbu: " + nd.nameId + " | " + nd.roadAddr + " | Telp: " + nd.phone : "Nodongbu: belum ada data untuk wilayah ini",
                sh ? "Shelter: " + sh.nameId + " | " + sh.roadAddr + " | Telp: " + sh.phone : "Shelter: belum ada data untuk wilayah ini (hubungi 1577-0071)",
                mq ? "Masjid: " + mq.name + " | " + mq.addr : "Masjid: belum ada data untuk wilayah ini"
            ].join("\n");
            copyText(bundle, "Paket wilayah " + cityLabel + " disalin!");
        }
        else if (e.target.closest("#btnResetMosqueFilter")) {
            mosqueProv = "";
            mosqueQuery = "";
            const inp = document.getElementById("mosqueSearchInput");
            if (inp)
                inp.value = "";
            document.getElementById("btnClearMosqueSearch")?.classList.add("hidden");
            document.querySelectorAll(".mosque-prov-btn").forEach(b => {
                const active = (b.getAttribute("data-mosque-prov") || "") === "";
                b.className = active
                    ? "mosque-prov-btn motion-120 shrink-0 px-2.5 py-1 rounded-full font-bold bg-emerald-700 text-white cursor-pointer"
                    : "mosque-prov-btn motion-120 shrink-0 px-2.5 py-1 rounded-full font-semibold bg-white/25 text-slate-700 hover:bg-white cursor-pointer";
            });
            renderMosques();
            showToast("Filter masjid direset");
        }
        else if (e.target.closest("#btnOpenConsultFromTile")) {
            const cm = document.getElementById("consultSheetModal");
            if (cm) {
                document.body.style.overflow = "hidden";
                cm.classList.remove("hidden");
                const inner = cm.querySelector(".sheet-open-120");
                if (inner) {
                    inner.classList.remove("sheet-open-120");
                    void inner.offsetWidth;
                    inner.classList.add("sheet-open-120");
                }
                refreshIcons();
            }
        }
        else if (e.target.closest("#btnCloseConsultSheet")) {
            document.body.style.overflow = "";
            document.getElementById("consultSheetModal")?.classList.add("hidden");
        }
        else if (e.target.closest("#btnGoAllSheltersFromConsult")) {
            document.getElementById("consultSheetModal")?.classList.add("hidden");
            switchMainTab("TAB_SHELTER");
        }
        else if (e.target.closest("#btnCopyCommonShelters")) {
            copyText("Shelter Ansan: 1577-0071 | Shelter Cheonan: 041-622-9314 / 041-622-7955", "Nomor shelter umum (Ansan & Cheonan) disalin!");
        }
        else if (e.target.closest("#btnClearShelterSearch")) {
            shelterQuery = "";
            const inp = document.getElementById("shelterSearchInput");
            if (inp)
                inp.value = "";
            document.getElementById("btnClearShelterSearch")?.classList.add("hidden");
            syncAllCityFilterPills();
            renderShelters();
        }
        else if (e.target.closest("#btnClearMosqueSearch")) {
            mosqueQuery = "";
            const inp = document.getElementById("mosqueSearchInput");
            if (inp)
                inp.value = "";
            document.getElementById("btnClearMosqueSearch")?.classList.add("hidden");
            syncAllCityFilterPills();
            renderMosques();
        }
        else if (e.target.closest("#btnResetVisitStats")) {
            try {
                localStorage.removeItem(VISIT_KEY);
                sessionStorage.removeItem(VISIT_SESSION_KEY);
            }
            catch (err) { }
            updateVisitCounters();
            showToast("Statistik kunjungan perangkat ini direset");
        }
        else if (e.target.closest("#btnBackToTop")) {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    });
    document.getElementById("searchInput")?.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        syncAllCityFilterPills();
        document.getElementById("btnClearSearch")?.classList.toggle("hidden", !searchQuery.trim());
        renderCenters();
    });
    document.getElementById("searchInput")?.addEventListener("change", (e) => {
        pushSearchHistory(e.target.value);
    });
    document.getElementById("shelterSearchInput")?.addEventListener("input", (e) => {
        shelterQuery = e.target.value;
        document.getElementById("btnClearShelterSearch")?.classList.toggle("hidden", !shelterQuery.trim());
        syncAllCityFilterPills();
        renderShelters();
    });
    document.getElementById("mosqueSearchInput")?.addEventListener("input", (e) => {
        mosqueQuery = e.target.value;
        document.getElementById("btnClearMosqueSearch")?.classList.toggle("hidden", !mosqueQuery.trim());
        syncAllCityFilterPills();
        renderMosques();
    });
    document.getElementById("kamusSearchInput")?.addEventListener("input", (e) => {
        kamusQuery = e.target.value;
        renderKamus();
    });
    document.getElementById("regionMatcherSelect")?.addEventListener("change", renderRegionMatcher);
    document.getElementById("taxiModal")?.addEventListener("click", (e) => {
        if (e.target.id === "taxiModal") {
            document.body.style.overflow = "";
            document.getElementById("taxiModal")?.classList.add("hidden");
        }
    });
    document.getElementById("consultSheetModal")?.addEventListener("click", (e) => {
        if (e.target.id === "consultSheetModal") {
            document.body.style.overflow = "";
            document.getElementById("consultSheetModal")?.classList.add("hidden");
        }
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            document.body.style.overflow = "";
            document.getElementById("consultSheetModal")?.classList.add("hidden");
            document.getElementById("taxiModal")?.classList.add("hidden");
            document.getElementById("moreMenuPopover")?.classList.add("hidden");
            document.getElementById("btnToggleMoreMenu")?.classList.remove("is-open");
        }
    });
    ["selectLeaveReason", "selectContractStage", "selectUsedQuota"].forEach(id => {
        document.getElementById(id)?.addEventListener("change", updateQuotaOutput);
    });
    ["selectEntryPeriod", "selectInitialZone", "selectTargetZone"].forEach(id => {
        document.getElementById(id)?.addEventListener("change", updateZoningOutput);
    });
    ["reqFieldSelect", "reqCondSelect"].forEach(id => document.getElementById(id)?.addEventListener("change", updateReqJobText));
    document.getElementById("reqAreaInput")?.addEventListener("input", updateReqJobText);
    ["fxWonInput", "fxRateInput"].forEach(id => document.getElementById(id)?.addEventListener("input", updateFxCalc));
    ["pesangonAvgWage", "pesangonYears", "pesangonMonths"].forEach(id => {
        document.getElementById(id)?.addEventListener("input", () => {
            if (!document.getElementById("pesangonResult")?.classList.contains("hidden")) {
                document.getElementById("btnCalcPesangon")?.click();
            }
        });
    });
    ["otHourly", "otHours", "holidayHours", "nightHours"].forEach(id => {
        document.getElementById(id)?.addEventListener("input", () => {
            if (!document.getElementById("overtimeResult")?.classList.contains("hidden")) {
                document.getElementById("btnCalcOvertime")?.click();
            }
        });
    });
    const centersGridEl = document.getElementById("centersGrid");
    centersGridEl?.addEventListener("scroll", () => {
        if (isAppleShelf)
            updateAppleShelfCounter();
    }, { passive: true });
    centersGridEl?.addEventListener("scrollend", () => {
        if (isAppleShelf)
            updateAppleShelfCounter();
    }, { passive: true });
    ["fullscreenchange", "webkitfullscreenchange", "mozfullscreenchange", "MSFullscreenChange"].forEach(ev => {
        document.addEventListener(ev, syncFullscreenButtonUi);
    });
    window.addEventListener("scroll", () => {
        const btn = document.getElementById("btnBackToTop");
        if (!btn)
            return;
        if (window.scrollY > 360) {
            btn.classList.remove("hidden");
            btn.classList.add("inline-flex");
        }
        else {
            btn.classList.add("hidden");
            btn.classList.remove("inline-flex");
        }
    });
}
const SHOWCASE_TOTAL = 4;
let showcaseIdx = 0;
let showcasePlaying = true;
let showcaseTimer = null;
function getShowcaseStep() {
    const track = document.getElementById("showcaseTrack");
    if (!track)
        return 1;
    return (track.clientWidth || 1) + 12;
}
function syncShowcaseCounter() {
    const track = document.getElementById("showcaseTrack");
    const counter = document.getElementById("showcaseSlideCounter");
    if (!track || !counter)
        return;
    const step = getShowcaseStep();
    const idx = Math.min(SHOWCASE_TOTAL - 1, Math.max(0, Math.round(track.scrollLeft / step)));
    showcaseIdx = idx;
    counter.textContent = (idx + 1) + " / " + SHOWCASE_TOTAL;
}
function goToShowcaseSlide(idx) {
    const track = document.getElementById("showcaseTrack");
    if (!track)
        return;
    showcaseIdx = ((idx % SHOWCASE_TOTAL) + SHOWCASE_TOTAL) % SHOWCASE_TOTAL;
    track.scrollTo({ left: showcaseIdx * getShowcaseStep(), behavior: "smooth" });
    syncShowcaseCounter();
}
function startShowcaseAutoplay() {
    if (showcaseTimer)
        clearInterval(showcaseTimer);
    if (!showcasePlaying)
        return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
    showcaseTimer = setInterval(() => {
        goToShowcaseSlide(showcaseIdx + 1);
    }, 6500);
}
document.addEventListener("click", (e) => {
    if (e.target.closest("#btnShowcasePrev")) {
        goToShowcaseSlide(showcaseIdx - 1);
        startShowcaseAutoplay();
    }
    else if (e.target.closest("#btnShowcaseNext")) {
        goToShowcaseSlide(showcaseIdx + 1);
        startShowcaseAutoplay();
    }
    else if (e.target.closest("#btnShowcasePlay")) {
        showcasePlaying = !showcasePlaying;
        const playBtn = document.getElementById("btnShowcasePlay");
        if (playBtn) {
            playBtn.innerHTML = '<i data-lucide="' + (showcasePlaying ? 'pause' : 'play') + '" class="w-3.5 h-3.5"></i>';
        }
        startShowcaseAutoplay();
        refreshIcons();
    }
});
document.addEventListener("DOMContentLoaded", () => {
    const track = document.getElementById("showcaseTrack");
    if (track) {
        track.addEventListener("scroll", syncShowcaseCounter, { passive: true });
        track.addEventListener("scrollend", syncShowcaseCounter, { passive: true });
        track.addEventListener("touchend", () => setTimeout(syncShowcaseCounter, 120), { passive: true });
        window.addEventListener("resize", syncShowcaseCounter, { passive: true });
        let isDragging = false;
        let startX = 0;
        let startScrollLeft = 0;
        track.addEventListener("pointerdown", (e) => {
            if (e.pointerType !== "mouse")
                return;
            isDragging = true;
            startX = e.clientX;
            startScrollLeft = track.scrollLeft;
        });
        window.addEventListener("pointermove", (e) => {
            if (!isDragging)
                return;
            track.scrollLeft = startScrollLeft - (e.clientX - startX);
        });
        window.addEventListener("pointerup", () => {
            if (!isDragging)
                return;
            isDragging = false;
            syncShowcaseCounter();
        });
    }
});
const VISIT_KEY = "direktori_umum_visit_stats_v1";
const VISIT_SESSION_KEY = "direktori_umum_visit_counted_session_v1";
function updateVisitCounters() {
    const { isoToday } = getSeoulTimeParts();
    const [yy, mm] = isoToday.split("-");
    const ym = yy + "-" + mm;
    const stats = safeGetStorage(VISIT_KEY, {
        dayKey: isoToday,
        daily: 0,
        monthKey: ym,
        monthly: 0,
        yearKey: yy,
        yearly: 0
    });
    if (!stats || typeof stats !== "object" || Array.isArray(stats))
        return;
    if (stats.dayKey !== isoToday) {
        stats.dayKey = isoToday;
        stats.daily = 0;
    }
    if (stats.monthKey !== ym) {
        stats.monthKey = ym;
        stats.monthly = 0;
    }
    if (stats.yearKey !== yy) {
        stats.yearKey = yy;
        stats.yearly = 0;
    }
    let countedThisLoad = false;
    try {
        countedThisLoad = sessionStorage.getItem(VISIT_SESSION_KEY) === "1";
    }
    catch (e) { }
    if (!countedThisLoad) {
        stats.daily = Number(stats.daily || 0) + 1;
        stats.monthly = Number(stats.monthly || 0) + 1;
        stats.yearly = Number(stats.yearly || 0) + 1;
        safeSetStorage(VISIT_KEY, stats);
        try {
            sessionStorage.setItem(VISIT_SESSION_KEY, "1");
        }
        catch (e) { }
    }
    const dEl = document.getElementById("visitDailyCount");
    const mEl = document.getElementById("visitMonthlyCount");
    const yEl = document.getElementById("visitYearlyCount");
    if (dEl)
        dEl.textContent = Number(stats.daily || 0).toLocaleString("id-ID");
    if (mEl)
        mEl.textContent = Number(stats.monthly || 0).toLocaleString("id-ID");
    if (yEl)
        yEl.textContent = Number(stats.yearly || 0).toLocaleString("id-ID");
}
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
}
else {
    initApp();
}
