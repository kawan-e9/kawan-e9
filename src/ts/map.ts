// Kawan E9 — peta & modal taksi/region matcher
// Dipisah dari index.html (v1.2) agar modular & mudah dirawat.
// Dimuat berurutan dengan defer: data -> util -> filter -> render -> map -> app -> effects.
    function openTaxiModal(id) {
      const item = NODONGBU_CENTERS.find(c => c.id === id);
      if (!item) return;
      const setTxt = (elId, val) => {
        const el = document.getElementById(elId);
        if (el) el.textContent = val;
      };
      setTxt("taxiModalId", "#" + item.id);
      setTxt("taxiModalKrName", item.nameKr);
      setTxt("taxiModalAddr", item.roadAddr);
      setTxt("taxiModalLatin", item.latinAddr);
      setTxt("taxiModalFloor", item.floor);
      setTxt("taxiModalPhone", item.phone);
      const kakaoBtn = document.getElementById("btnOpenKakaoFromModal");
      if (kakaoBtn) kakaoBtn.href = "https://map.kakao.com/link/search/" + encodeURIComponent(item.roadAddr);
      const modal = document.getElementById("taxiModal");
      if (!modal) return;
      document.body.style.overflow = "hidden";
      modal.classList.remove("hidden");
      const card = modal.querySelector(".sheet-open-120");
      if (card) {
        card.classList.remove("sheet-open-120");
        void card.offsetWidth;
        card.classList.add("sheet-open-120");
      }
    }

    function pickRegionBundle(cityRaw) {
      const city = String(cityRaw || "Eumseong");
      const key = city.toLowerCase();
      const match = (hay) => hay.toLowerCase().includes(key);
      let nd = null, sh = null, mq = null;
      if (city === "GwangjuMetro") {
        nd = NODONGBU_CENTERS.find(c => c.roadAddr.includes("광주광역시"));
        sh = SHELTER_CENTERS.find(s => s.roadAddr.includes("광주광역시"));
        mq = MOSQUES.find(m => m.city.toLowerCase().startsWith("gwangju ·"));
      } else if (city === "GwangjuGyeonggi") {
        nd = NODONGBU_CENTERS.find(c => c.roadAddr.includes("경기도 광주시"));
        sh = SHELTER_CENTERS.find(s => s.roadAddr.includes("경기도 광주시"));
        mq = MOSQUES.find(m => m.city.toLowerCase() === "gyeonggi · gwangju");
      } else {
        nd = NODONGBU_CENTERS.find(c => match(c.nameId + " " + c.area + " " + c.roadAddr));
        sh = SHELTER_CENTERS.find(s => match(s.region + " " + s.nameId + " " + s.roadAddr));
        mq = MOSQUES.find(m => match(m.city + " " + m.name + " " + m.addr));
      }
      return { nd: nd || null, sh: sh || null, mq: mq || null };
    }

    function renderRegionMatcher() {
      const pill = document.getElementById("iosLiveReadinessPill");
      if (pill) {
        pill.textContent = "Tersimpan: " + savedIds.size + "/62";
      }
      const sel = document.getElementById("regionMatcherSelect");
      const out = document.getElementById("regionMatcherOutput");
      if (!sel || !out) return;
      const cityLabel = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent.split("·")[0].trim() : (sel.value || "Eumseong");
      const { nd, sh, mq } = pickRegionBundle(sel.value || "Eumseong");
      const emptyCard = (title, what) => `
        <div class="liquid-subglass rounded-[24px] p-3 space-y-1.5">
          <div class="text-[10px] font-black uppercase text-slate-600">${title}</div>
          <div class="font-extrabold text-slate-900">Belum ada data ${what} untuk ${escapeHtml(cityLabel)}</div>
          <div class="text-[11px] text-slate-700">Lihat daftar lengkapnya di tab terkait, atau hubungi 1577-0071 (Bahasa Indonesia) untuk rujukan terdekat.</div>
        </div>`;

      out.innerHTML = (nd ? `
        <div class="liquid-subglass rounded-[24px] p-3 space-y-1.5">
          <div class="text-[10px] font-black uppercase text-blue-800">Nodongbu Wilayah</div>
          <div class="font-extrabold text-slate-900">${nd.nameId}</div>
          <div class="text-[11px] text-slate-700 select-all">${nd.roadAddr}</div>
          <div class="flex items-center justify-between gap-1.5 pt-1">
            <a href="tel:${nd.phone}" class="font-extrabold text-blue-700 underline">${nd.phone}</a>
            <div class="flex items-center gap-1">
              <button type="button" data-action="copy-text" data-copy="${nd.nameKr} - ${nd.roadAddr} (${nd.phone})" class="px-2 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-bold cursor-pointer">Salin</button>
              <a href="https://map.kakao.com/link/search/${encodeURIComponent(nd.roadAddr)}" target="_blank" rel="noopener noreferrer" class="kakao-btn px-2.5 py-1 rounded-lg text-[10px] font-black">KakaoMap</a>
            </div>
          </div>
        </div>` : emptyCard("Nodongbu Wilayah", "nodongbu")) + (sh ? `
        <div class="liquid-subglass rounded-[24px] p-3 space-y-1.5">
          <div class="text-[10px] font-black uppercase text-emerald-800">Shelter Terdekat</div>
          <div class="font-extrabold text-slate-900">${sh.nameId}</div>
          <div class="text-[11px] text-slate-700 select-all">${sh.roadAddr}</div>
          <div class="flex items-center justify-between gap-1.5 pt-1">
            <a href="tel:${sh.phone}" class="font-extrabold text-emerald-700 underline">${sh.phone}</a>
            <div class="flex items-center gap-1">
              <button type="button" data-action="copy-text" data-copy="${sh.nameKr} - ${sh.roadAddr} (${sh.phone})" class="px-2 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-bold cursor-pointer">Salin</button>
              <a href="https://map.kakao.com/link/search/${encodeURIComponent(sh.roadAddr)}" target="_blank" rel="noopener noreferrer" class="kakao-btn px-2.5 py-1 rounded-lg text-[10px] font-black">KakaoMap</a>
            </div>
          </div>
        </div>` : emptyCard("Shelter Terdekat", "shelter")) + (mq ? `
        <div class="liquid-subglass rounded-[24px] p-3 space-y-1.5">
          <div class="text-[10px] font-black uppercase text-teal-800">Masjid Terdekat</div>
          <div class="font-extrabold text-slate-900">${mq.name}</div>
          <div class="text-[11px] text-slate-700 select-all">${mq.addr}</div>
          <div class="flex items-center justify-end gap-1 pt-1">
            <button type="button" data-action="copy-text" data-copy="${mq.name} - ${mq.addr}" class="px-2 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-bold cursor-pointer">Salin</button>
            <a href="https://map.kakao.com/link/search/${encodeURIComponent(mq.addr)}" target="_blank" rel="noopener noreferrer" class="kakao-btn px-2.5 py-1 rounded-lg text-[10px] font-black">KakaoMap</a>
          </div>
        </div>` : emptyCard("Masjid Terdekat", "masjid"));
    }


    function syncCityPills(btnSelector, queryStr, activeCls, idleCls) {
      const q = (queryStr || "").trim().toLowerCase();
      let matched = false;
      document.querySelectorAll(btnSelector).forEach(b => {
        const val = (b.getAttribute("data-quick-city") ?? b.getAttribute("data-shelter-city") ?? b.getAttribute("data-mosque-city") ?? "").trim().toLowerCase();
        const isActive = q === "" ? val === "" : (val !== "" && q === val);
        if (isActive && val !== "") matched = true;
        b.className = isActive ? activeCls : idleCls;
      });
      if (q !== "" && !matched) {
        document.querySelectorAll(btnSelector).forEach(b => {
          const val = (b.getAttribute("data-quick-city") ?? b.getAttribute("data-shelter-city") ?? b.getAttribute("data-mosque-city") ?? "").trim().toLowerCase();
          b.className = (val !== "" && q.includes(val)) ? activeCls : idleCls;
        });
      }
    }

    function syncAllCityFilterPills() {
      syncCityPills(
        ".quick-city-btn",
        searchQuery,
        "quick-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full text-xs font-extrabold bg-blue-600 text-white shadow-none cursor-pointer",
        "quick-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/25 text-slate-700 hover:bg-white cursor-pointer"
      );
      syncCityPills(
        ".shelter-city-btn",
        shelterQuery,
        "shelter-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full font-extrabold bg-emerald-700 text-white shadow-none cursor-pointer",
        "shelter-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full font-semibold bg-white/25 text-slate-700 hover:bg-white cursor-pointer"
      );
      syncCityPills(
        ".mosque-city-btn",
        mosqueQuery,
        "mosque-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full font-extrabold bg-teal-700 text-white shadow-none cursor-pointer",
        "mosque-city-btn motion-120 shrink-0 px-2.5 py-1 rounded-full font-semibold bg-white/25 text-slate-700 hover:bg-white cursor-pointer"
      );
    }


    // PWA Standalone App Mode & Install Prompt Handler
    let deferredInstallPrompt = null;
