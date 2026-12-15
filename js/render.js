// Kawan E9 — render daftar nodongbu/shelter/masjid/manufaktur/kamus/dokumen/kalkulator
// Dipisah dari index.html (v1.2) agar modular & mudah dirawat.
// Dimuat berurutan dengan defer: data -> util -> filter -> render -> map -> app -> effects.
function renderCenters() {
    updateProgress();
    syncIosStatusSeg();
    const pill = document.getElementById('iosLiveReadinessPill');
    if (pill && !pill.textContent.startsWith('D-'))
        pill.textContent = 'Tersimpan: ' + savedIds.size + '/62';
    const grid = document.getElementById("centersGrid");
    const summary = document.getElementById("resultSummary");
    const list = getFilteredCenters();
    if (summary)
        summary.textContent = "Menampilkan " + list.length + " dari " + NODONGBU_CENTERS.length + " kantor Nodongbu";
    if (!grid)
        return;
    if (list.length === 0) {
        grid.classList.remove("apple-shelf");
        grid.classList.add("grid", "grid-cols-1", "gap-4");
        const shelfBarEmpty = document.getElementById("appleShelfBar");
        if (shelfBarEmpty)
            shelfBarEmpty.classList.add("hidden");
        grid.innerHTML = '<div class="col-span-full liquid-glass squircle p-8 text-center space-y-1"><p class="text-sm font-bold text-slate-800">Tidak ditemukan kantor Nodongbu yang sesuai.</p><p class="text-xs text-slate-600">Coba kata kunci kota lain atau pilih Semua Wilayah (62).</p></div>';
        return;
    }
    grid.classList.toggle("apple-shelf", isAppleShelf);
    grid.classList.toggle("grid", !isAppleShelf);
    grid.classList.toggle("grid-cols-1", !isAppleShelf);
    grid.classList.toggle("md:grid-cols-2", !isAppleShelf);
    grid.classList.toggle("gap-4", !isAppleShelf);
    const shelfBar = document.getElementById("appleShelfBar");
    if (shelfBar)
        shelfBar.classList.toggle("hidden", !isAppleShelf || list.length === 0);
    const prevScrollLeft = grid.scrollLeft;
    grid.innerHTML = list.map(item => {
        const isSaved = savedIds.has(item.id);
        const enc = encodeURIComponent(item.roadAddr);
        const kakaoUrl = "https://map.kakao.com/link/search/" + enc;
        const naverUrl = "https://m.map.naver.com/search2/search.naver?query=" + enc;
        const badgeNew = item.isUpdated ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-700 text-white">GEDUNG LT. 1</span>' : '';
        return `
          <article class="liquid-glass motion-120 squircle p-4 sm:p-5 flex flex-col justify-between gap-3.5 ${isSaved ? 'card-saved' : ''}">
            <div class="space-y-2.5">
              <div class="flex items-start justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-slate-900 text-white">#${item.id}</span>
                  <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50/90 text-blue-900">${item.zoneLabel}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800">Cek Nov 2026</span>
                  ${badgeNew}
                </div>
                <button type="button" data-action="toggle-save" data-id="${item.id}" class="motion-120 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0 cursor-pointer ${isSaved ? 'bg-emerald-600 text-white' : 'bg-white/30 text-slate-700 hover:bg-white'}">
                  ${isSaved ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>' : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>'}
                  <span>${isSaved ? 'Tersimpan' : 'Tandai'}</span>
                </button>
              </div>

              <div class="pb-2">
                <h3 class="text-base font-extrabold text-slate-900 leading-snug">${item.nameId}</h3>
                <p class="text-xs sm:text-sm font-bold text-blue-900 mt-0.5">${item.nameKr}</p>
              </div>

              <div class="liquid-subglass rounded-[24px] p-3 space-y-2 text-xs">
                <div>
                  <div class="text-xs sm:text-sm font-extrabold text-slate-900 select-all">${item.roadAddr}</div>
                  <div class="text-[11px] text-slate-600 select-all">${item.latinAddr}</div>
                </div>
                ${isCompactCard ? '' : `<div class="font-semibold text-amber-950 bg-amber-100/35 px-2.5 py-1.5 rounded-[18px]">
                  <strong>Lokasi Loket:</strong> ${item.floor} <span class="text-[11px] font-bold text-amber-800 block sm:inline sm:ml-1">(Sen–Jum 09:00–18:00 · Istirahat 12:00–13:00 KST)</span>
                </div>
                <div class="text-slate-700 leading-relaxed">
                  <strong>Wilayah Yurisdiksi:</strong> ${item.area}
                </div>`}
                <div class="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                  <a href="tel:${item.phone}" class="tactile-press motion-120 inline-flex items-center gap-1 text-blue-700 font-extrabold underline">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    <span>${item.phone}</span>
                  </a>
                  <div class="flex items-center gap-1.5">
                    <button type="button" data-action="show-taxi" data-id="${item.id}" class="motion-120 inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-800 bg-white/30 hover:bg-white px-2.5 py-1 rounded-lg cursor-pointer">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3 shrink-0"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>
                      <span>Kartu Tujuan</span>
                    </button>
                    <button type="button" data-action="share-center" data-id="${item.id}" class="motion-120 inline-flex items-center gap-1 text-[11px] font-extrabold text-blue-800 bg-blue-50/90 hover:bg-blue-100 px-2.5 py-1 rounded-lg cursor-pointer">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3 shrink-0"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                      <span>Bagikan</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2">
              <a href="${kakaoUrl}" target="_blank" rel="noopener noreferrer" data-action="open-kakao" data-id="${item.id}" class="kakao-btn tactile-press motion-120 px-2 py-2.5 rounded-[18px] text-[11px] sm:text-xs font-black text-center flex items-center justify-center gap-1 whitespace-nowrap">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
                <span>KakaoMap</span>
              </a>
              <a href="${naverUrl}" target="_blank" rel="noopener noreferrer" class="naver-btn tactile-press motion-120 px-2 py-2.5 rounded-[18px] text-[11px] sm:text-xs font-bold text-center flex items-center justify-center gap-1 whitespace-nowrap">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                <span>Naver Map</span>
              </a>
              <button type="button" data-action="copy-addr" data-id="${item.id}" class="motion-120 px-2.5 py-2.5 rounded-[18px] text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-1 cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                <span>Salin</span>
              </button>
            </div>
          </article>
        `;
    }).join("");
    if (isAppleShelf) {
        grid.scrollLeft = prevScrollLeft;
        updateAppleShelfCounter(list.length);
    }
    refreshIcons();
}
function renderShelters() {
    const grid = document.getElementById("sheltersGrid");
    const badge = document.getElementById("shelterCountBadge");
    const list = SHELTER_CENTERS.filter(s => {
        if (!shelterQuery.trim())
            return true;
        const tokens = shelterQuery.toLowerCase().trim().split(/\s+/);
        const hay = (s.region + " " + s.nameId + " " + s.nameKr + " " + s.roadAddr + " " + s.latinAddr + " " + s.phone + " " + (s.altPhone || "") + " " + s.note).toLowerCase();
        return tokens.every(t => matchesToken(hay, t));
    });
    if (badge)
        badge.textContent = list.length + " dari " + SHELTER_CENTERS.length + " Pusat";
    if (!grid)
        return;
    if (list.length === 0) {
        grid.innerHTML = '<div class="col-span-full liquid-glass squircle p-8 text-center space-y-1"><p class="text-sm font-bold text-slate-800">Tidak ditemukan shelter atau pusat bantuan yang sesuai.</p><p class="text-xs text-slate-600">Coba kata kunci kota lain seperti Ansan, Cheonan, Incheon, atau Gimhae.</p></div>';
        return;
    }
    grid.innerHTML = list.map(s => {
        const enc = encodeURIComponent(s.roadAddr);
        return `
          <article class="liquid-glass motion-120 squircle p-4 sm:p-5 flex flex-col justify-between gap-3 ${s.highlight ? 'border border-emerald-500/45 bg-emerald-50/20' : ''}">
            <div class="space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-800 text-white">${s.region}</span>
                <div class="flex items-center gap-1.5">
                  <a href="tel:${s.phone}" class="tactile-press motion-120 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3 shrink-0"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    <span>${s.phone}</span>
                  </a>
                  ${s.altPhone ? '<a href="tel:' + s.altPhone + '" class="tactile-press motion-120 px-2.5 py-1 rounded-full bg-white/25 text-slate-800 text-xs font-bold">' + s.altPhone + '</a>' : ''}
                </div>
              </div>
              <div class="pb-2">
                <h3 class="text-base font-extrabold text-slate-900">${s.nameId}</h3>
                <p class="text-xs font-bold text-emerald-900 mt-0.5">${s.nameKr}</p>
              </div>
              <div class="liquid-subglass rounded-[24px] p-3 space-y-1.5 text-xs">
                <div class="font-extrabold text-slate-900 select-all">${s.roadAddr}</div>
                <div class="text-[11px] text-slate-600 select-all">${s.latinAddr}</div>
                <p class="text-slate-700 pt-1 leading-relaxed">${s.note}</p>
              </div>
            </div>
            <div class="grid grid-cols-3 gap-2">
              <a href="https://map.kakao.com/link/search/${enc}" target="_blank" rel="noopener noreferrer" class="kakao-btn tactile-press motion-120 py-2.5 rounded-[18px] text-xs font-black text-center flex items-center justify-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
                <span>KakaoMap</span>
              </a>
              <a href="https://m.map.naver.com/search2/search.naver?query=${enc}" target="_blank" rel="noopener noreferrer" class="naver-btn tactile-press motion-120 py-2.5 rounded-[18px] text-xs font-bold text-center flex items-center justify-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                <span>Naver Map</span>
              </a>
              <button type="button" data-action="copy-text" data-copy="${s.nameKr} - ${s.roadAddr}" class="motion-120 py-2.5 rounded-[18px] text-xs font-bold bg-slate-900 text-white flex items-center justify-center gap-1 cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                <span>Salin</span>
              </button>
            </div>
          </article>
        `;
    }).join("");
    refreshIcons();
}
function renderMosqueCityChips() {
    const row = document.getElementById("mosqueCityChipsRow");
    if (!row)
        return;
    const sourceList = mosqueProv
        ? MOSQUES.filter(m => (m.city + " " + m.addr).toLowerCase().includes(mosqueProv.toLowerCase()))
        : MOSQUES;
    const cityNames = [];
    const seen = new Set();
    sourceList.forEach(m => {
        const parts = m.city.split("·");
        const rawCity = (parts.length > 1 ? parts[1] : parts[0]).trim();
        if (rawCity && !seen.has(rawCity.toLowerCase())) {
            seen.add(rawCity.toLowerCase());
            cityNames.push(rawCity);
        }
    });
    const currentQ = (mosqueQuery || "").trim().toLowerCase();
    const allActive = currentQ === "";
    let html = '<span class="text-[11px] font-extrabold text-slate-700 mr-0.5 shrink-0">Kota:</span>';
    html += '<button type="button" data-mosque-city="" class="mosque-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full ' + (allActive ? 'font-bold bg-slate-900 text-white' : 'font-semibold bg-white/25 text-slate-700 hover:bg-white') + ' cursor-pointer">Semua</button>';
    cityNames.forEach(cName => {
        const isSel = currentQ !== "" && cName.toLowerCase().includes(currentQ);
        html += '<button type="button" data-mosque-city="' + cName + '" class="mosque-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full ' + (isSel ? 'font-bold bg-slate-900 text-white' : 'font-semibold bg-white/25 text-slate-700 hover:bg-white') + ' cursor-pointer">' + cName + '</button>';
    });
    row.innerHTML = html;
}
function renderMosques() {
    const totalMosques = MOSQUES.length;
    const scBadge = document.getElementById("showcaseMosqueBadge");
    const scSub = document.getElementById("showcaseMosqueSub");
    if (scBadge)
        scBadge.textContent = totalMosques + " MASJID";
    if (scSub)
        scSub.textContent = totalMosques + " Lokasi Masjid · Alamat Korea · KakaoMap & Naver Map";
    const grid = document.getElementById("mosquesGrid");
    const summary = document.getElementById("mosqueSummary");
    const list = MOSQUES.filter(m => {
        if (mosqueProv) {
            const prov = m.city.split("·")[0].trim().toLowerCase();
            if (prov !== mosqueProv.toLowerCase())
                return false;
        }
        if (!mosqueQuery.trim())
            return true;
        const tokens = mosqueQuery.toLowerCase().trim().split(/\s+/);
        const hay = (m.city + " " + m.name + " " + m.addr + " " + (m.phone || "")).toLowerCase();
        return tokens.every(t => {
            const syns = expandSearchToken(t);
            return syns.some(s => matchesToken(hay, s));
        });
    });
    const activeBar = document.getElementById("mosqueActiveFilterBar");
    const activeTxt = document.getElementById("mosqueActiveFilterText");
    const hasActiveFilter = Boolean(mosqueProv || mosqueQuery.trim());
    if (activeBar && activeTxt) {
        activeBar.classList.toggle("hidden", !hasActiveFilter);
        if (hasActiveFilter) {
            const parts = [];
            if (mosqueProv)
                parts.push("Provinsi: " + mosqueProv);
            if (mosqueQuery.trim())
                parts.push("Cari/Kota: '" + mosqueQuery.trim() + "'");
            activeTxt.textContent = "Filter aktif · " + parts.join(" · ");
        }
    }
    if (summary)
        summary.textContent = list.length + " dari " + totalMosques + " Masjid";
    renderMosqueCityChips();
    if (!grid)
        return;
    if (list.length === 0) {
        grid.innerHTML = '<div class="col-span-full liquid-subglass rounded-[24px] p-8 text-center space-y-1"><p class="text-sm font-bold text-slate-800">Tidak ditemukan masjid yang sesuai.</p><p class="text-xs text-slate-600">Coba cari nama kota seperti Ansan, Hwaseong, Pyeongtaek, Eumseong, atau Busan.</p></div>';
        return;
    }
    grid.innerHTML = list.map(m => {
        const enc = encodeURIComponent(m.addr);
        return `
          <div class="liquid-subglass motion-120 rounded-[24px] p-3.5 flex flex-col justify-between gap-2.5">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-teal-100 text-teal-900">${m.city}</span>
                ${m.phone ? '<a href="tel:' + m.phone + '" class="text-[11px] font-extrabold text-blue-700 underline">' + m.phone + '</a>' : '<span class="text-[10px] font-semibold text-slate-500">Komunitas / Cek Peta</span>'}
              </div>
              <div class="font-extrabold text-sm text-slate-900 mt-1.5">${m.name}</div>
              <div class="text-xs text-slate-700 font-semibold mt-0.5 select-all">${m.addr}</div>
            </div>
            <div class="grid grid-cols-3 gap-1.5 pt-1">
              <a href="https://map.kakao.com/link/search/${enc}" target="_blank" rel="noopener noreferrer" class="kakao-btn tactile-press motion-120 py-2 px-1.5 rounded-[18px] text-[11px] font-black text-center inline-flex items-center justify-center gap-1 whitespace-nowrap">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3 shrink-0"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
                <span>KakaoMap</span>
              </a>
              <a href="https://m.map.naver.com/search2/search.naver?query=${enc}" target="_blank" rel="noopener noreferrer" class="naver-btn tactile-press motion-120 py-2 px-1.5 rounded-[18px] text-[11px] font-bold text-center inline-flex items-center justify-center gap-1 whitespace-nowrap">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3 shrink-0"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                <span>Naver Map</span>
              </a>
              <button type="button" data-action="copy-text" data-copy="${m.name} - ${m.addr}" class="motion-120 py-2 px-1.5 rounded-[18px] text-[11px] font-bold bg-slate-900 text-white inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3 shrink-0"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                <span>Salin</span>
              </button>
            </div>
          </div>
        `;
    }).join("");
    refreshIcons();
}
function renderMfg() {
    const grid = document.getElementById("mfgGrid");
    if (!grid)
        return;
    grid.innerHTML = MANUFACTURING_SECTORS.map(m => `
        <div class="liquid-subglass motion-120 rounded-[24px] p-4 space-y-1.5 text-xs">
          <div class="flex items-center justify-between">
            <span class="px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-black text-[11px]">Kode ${m.code}</span>
            ${m.popular ? '<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold text-[10px]">KUOTA BESAR</span>' : ''}
          </div>
          <div class="font-extrabold text-sm text-slate-900">${m.idName}</div>
          <div class="font-bold text-blue-900">${m.kr} <span class="font-normal text-slate-600">(${m.pron})</span></div>
          <p class="text-slate-600 leading-relaxed">${m.desc}</p>
        </div>
      `).join("");
}
function renderKamus() {
    const grid = document.getElementById("kamusGrid");
    if (!grid)
        return;
    const list = KAMUS_DATA.filter(k => {
        if (kamusCat !== "ALL" && k.cat !== kamusCat)
            return false;
        if (!kamusQuery.trim())
            return true;
        const hay = (k.cat + " " + k.kr + " " + k.pron + " " + k.id).toLowerCase();
        return kamusQuery.toLowerCase().trim().split(/\s+/).every(t => hay.includes(t));
    });
    if (list.length === 0) {
        grid.innerHTML = '<div class="col-span-full liquid-subglass rounded-[24px] p-8 text-center space-y-1"><p class="text-sm font-bold text-slate-800">Tidak ditemukan frasa yang sesuai.</p><p class="text-xs text-slate-600">Coba kata kunci lain seperti mesin, lembur, gaji, atau terluka.</p></div>';
        return;
    }
    grid.innerHTML = list.map(k => `
        <div class="liquid-subglass motion-120 rounded-[24px] p-3.5 flex flex-col justify-between gap-2.5 text-xs">
          <div class="space-y-1">
            <span class="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 font-extrabold text-[10px]">${k.cat}</span>
            <div class="text-sm font-black text-slate-900 leading-snug select-all">${k.kr}</div>
            <div class="text-[11px] font-semibold text-blue-800">${k.pron}</div>
            <div class="text-slate-700">${k.id}</div>
          </div>
          <div class="flex items-center gap-2 pt-1">
            <button type="button" data-action="speak-kr" data-kr="${k.kr}" class="motion-120 inline-flex items-center gap-1 px-3 py-1.5 rounded-[18px] bg-blue-50/90 hover:bg-blue-100 text-blue-900 font-bold cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/></svg>
              <span>Suara</span>
            </button>
            <button type="button" data-action="copy-text" data-copy="${k.kr}" class="motion-120 inline-flex items-center gap-1 px-3 py-1.5 rounded-[18px] bg-slate-900 text-white font-bold cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
              <span>Salin</span>
            </button>
          </div>
        </div>
      `).join("");
    refreshIcons();
}
function renderDocChecklist() {
    const box = document.getElementById("docChecklistBox");
    if (!box)
        return;
    box.innerHTML = DOC_CHECKLIST.map((label, idx) => {
        const done = checkedDocs.has(idx);
        return `
          <button type="button" data-action="toggle-doc" data-doc-idx="${idx}" class="motion-120 text-left rounded-[24px] p-3 flex items-start gap-2.5 cursor-pointer ${done ? 'bg-emerald-50/90 text-emerald-950' : 'liquid-subglass text-slate-800'}">
            <i data-lucide="${done ? 'check-square' : 'square'}" class="w-4 h-4 shrink-0 mt-0.5 ${done ? 'text-emerald-600' : 'text-slate-400'}"></i>
            <span class="${done ? 'line-through opacity-80 font-semibold' : 'font-semibold'} leading-snug">${label}</span>
          </button>
        `;
    }).join("");
    refreshIcons();
}
function updateQuotaOutput() {
    const reason = document.getElementById("selectLeaveReason")?.value || "MUTUAL_OR_EXPIRED";
    const stage = document.getElementById("selectContractStage")?.value || "INITIAL_3Y";
    const used = Number(document.getElementById("selectUsedQuota")?.value || 0);
    const max = stage === "INITIAL_3Y" ? 3 : 2;
    const out = document.getElementById("quotaCheckerOutput");
    if (!out)
        return;
    if (reason !== "MUTUAL_OR_EXPIRED") {
        out.innerHTML = '<div class="font-extrabold text-emerald-900">TIDAK MEMOTONG KUOTA PINDAH PABRIK</div><p class="text-slate-700">Keluar akibat kesalahan perusahaan (gaji macet, pabrik tutup, kekerasan, pelanggaran mess) atau kecelakaan kerja/sakit tidak mengurangi kuota normal Anda.</p>';
    }
    else {
        const rem = Math.max(0, max - used);
        out.innerHTML = '<div class="font-extrabold text-purple-950">Sisa Kuota Normal Anda: ' + rem + ' dari ' + max + ' Kali</div><p class="text-slate-700">' + (rem > 0 ? 'Anda masih memiliki jatah pindah kerja reguler dengan laporan pelepasan kerja.' : 'Kuota pindah kerja normal Anda sudah habis. Pindah pabrik berikutnya hanya dimungkinkan bila terjadi kesalahan perusahaan/alasan sah.') + '</p>';
    }
}
function updateZoningOutput() {
    const period = document.getElementById("selectEntryPeriod")?.value || "AFTER_OCT2023";
    const zone = document.getElementById("selectInitialZone")?.value || "ZONA_1";
    const target = document.getElementById("selectTargetZone")?.value || "ZONA_1";
    const out = document.getElementById("zoningCheckerOutput");
    if (!out)
        return;
    const sameZone = zone === target;
    const zoneLabel = zone.replace("_", " ");
    const targetLabel = target.replace("_", " ");
    if (period === "BEFORE_OCT2023") {
        out.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-extrabold text-emerald-950 text-sm">DIIZINKAN (Izin Awal Sebelum 19 Okt 2023)</span>
            <button type="button" data-jump-zone="${target}" class="motion-120 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold cursor-pointer">Lihat Nodongbu ${targetLabel}</button>
          </div>
          <p class="text-slate-700 leading-relaxed">Untuk izin kerja awal sebelum 19 Oktober 2023, perpindahan tempat kerja ke <strong>${targetLabel}</strong> umumnya tidak dibatasi zonasi ketat selama kuota &amp; syarat kerja sesuai.</p>
          <p class="text-[11px] text-slate-600"><strong>Catatan:</strong> Perpanjangan kontrak di tempat kerja yang sama tetap mengikuti ketentuan perusahaan &amp; masa tinggal aktif.</p>
        `;
    }
    else if (sameZone) {
        out.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-extrabold text-emerald-950 text-sm">SESUAI ATURAN ZONASI (${zoneLabel} &rarr; ${targetLabel})</span>
            <button type="button" data-jump-zone="${target}" class="motion-120 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold cursor-pointer">Lihat Nodongbu ${targetLabel}</button>
          </div>
          <p class="text-slate-700 leading-relaxed">Pindah tempat kerja di dalam <strong>${zoneLabel}</strong> sesuai dengan aturan zonasi mulai 19 Oktober 2023.</p>
          <p class="text-[11px] text-slate-600"><strong>Catatan:</strong> Pastikan alamat pabrik baru dan pelaporan jadwal pelaporan tercatat rapi di Nodongbu &amp; Imigrasi.</p>
        `;
    }
    else {
        out.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-extrabold text-amber-950 text-sm">BEDA ZONA (${zoneLabel} &rarr; ${targetLabel}) — PERLU CEK KETENTUAN</span>
            <button type="button" data-jump-zone="${zone}" class="motion-120 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold cursor-pointer">Lihat Nodongbu ${zoneLabel}</button>
          </div>
          <p class="text-slate-700 leading-relaxed">Untuk izin kerja awal mulai 19 Oktober 2023, pindah tempat kerja secara umum dibatasi di dalam <strong>${zoneLabel}</strong>. Pindah ke <strong>${targetLabel}</strong> biasanya hanya terbuka pada kondisi/kebijakan tertentu yang ditetapkan otoritas.</p>
          <p class="text-[11px] text-slate-600"><strong>Saran:</strong> Tanyakan langsung ke petugas loket Nodongbu atau hubungi <strong>1350</strong> sebelum mengambil penempatan di luar zona.</p>
        `;
    }
}
function updateReqJobText() {
    const field = document.getElementById("reqFieldSelect")?.value || "제조업 전체";
    const area = document.getElementById("reqAreaInput")?.value || "현재 지역 근처";
    const cond = document.getElementById("reqCondSelect")?.value || "기숙사가 있고 잔업이 있는 곳";
    const kr = "안녕하세요. 구직 알선 희망 조건 말씀드립니다. 업종은 " + field + ", 지역은 " + area + ", 조건은 " + cond + "으로 추천 부탁드립니다.";
    const id = "Halo, saya ingin menyampaikan kriteria pabrik harapan: bidang " + field + ", area " + area + ", dengan syarat " + cond + ".";
    const krEl = document.getElementById("reqJobKrText");
    const idEl = document.getElementById("reqJobIdText");
    if (krEl)
        krEl.textContent = kr;
    if (idEl)
        idEl.textContent = id;
}
const FX_KEY = "direktori_umum_fx_v1";
function updateFxCalc() {
    const won = Math.max(0, Number(document.getElementById("fxWonInput")?.value || 0));
    const rateRaw = document.getElementById("fxRateInput")?.value;
    const rate = Math.max(0, Number(rateRaw || 0));
    const box = document.getElementById("fxResultBox");
    if (!box)
        return;
    box.textContent = rate > 0
        ? won.toLocaleString("id-ID") + " KRW ≈ Rp " + Math.round(won * rate).toLocaleString("id-ID")
        : "Isi kurs 1 KRW (IDR) untuk melihat hasil konversi.";
}
async function fetchLiveKrwRate(forceNotify) {
    const rateInp = document.getElementById("fxRateInput");
    const metaEl = document.getElementById("fxStatusMeta");
    const cached = safeGetStorage(FX_KEY, null);
    if (cached && typeof cached === "object" && Number(cached.rate) > 0 && rateInp && !forceNotify) {
        rateInp.value = Number(cached.rate).toFixed(2);
        updateFxCalc();
        if (metaEl)
            metaEl.textContent = "Kurs tersimpan: 1 KRW = Rp " + Number(cached.rate).toFixed(2) + " (" + cached.updatedAt + ")";
    }
    try {
        let rate = null;
        const ctrl1 = typeof AbortController !== "undefined" ? new AbortController() : null;
        const t1 = ctrl1 ? setTimeout(() => ctrl1.abort(), 6000) : null;
        try {
            const r1 = await fetch("https://open.er-api.com/v6/latest/KRW", { cache: "no-store", signal: ctrl1?.signal });
            if (r1.ok) {
                const j1 = await r1.json();
                if (j1 && j1.rates && typeof j1.rates.IDR === "number")
                    rate = j1.rates.IDR;
            }
        }
        catch (e1) { }
        if (t1)
            clearTimeout(t1);
        if (!rate) {
            const ctrl2 = typeof AbortController !== "undefined" ? new AbortController() : null;
            const t2 = ctrl2 ? setTimeout(() => ctrl2.abort(), 6000) : null;
            const r2 = await fetch("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/krw.json", { cache: "no-store", signal: ctrl2?.signal });
            if (t2)
                clearTimeout(t2);
            if (r2.ok) {
                const j2 = await r2.json();
                if (j2 && j2.krw && typeof j2.krw.idr === "number")
                    rate = j2.krw.idr;
            }
        }
        if (rate && rate > 1) {
            const cleanRate = Number(rate.toFixed(2));
            const { isoToday, hh, mm } = getSeoulTimeParts();
            const stamp = isoToday + " " + hh + ":" + mm + " KST";
            safeSetStorage(FX_KEY, { rate: cleanRate, updatedAt: stamp });
            if (rateInp)
                rateInp.value = cleanRate.toFixed(2);
            updateFxCalc();
            if (metaEl)
                metaEl.textContent = "Feed API aktif: 1 KRW = Rp " + cleanRate.toFixed(2) + " · Diperbarui " + stamp + " (bisa berbeda tipis dari Google/Bank/Remitansi)";
            if (forceNotify)
                showToast("Kurs feed diperbarui: Rp " + cleanRate.toFixed(2));
        }
        else if (metaEl && !cached) {
            metaEl.textContent = "Mode offline · Menggunakan kurs patokan 11.30 IDR (bisa diubah manual)";
        }
    }
    catch (err) {
        if (metaEl && !cached) {
            metaEl.textContent = "Mode offline · Menggunakan kurs patokan 11.30 IDR (bisa diubah manual)";
        }
    }
}
