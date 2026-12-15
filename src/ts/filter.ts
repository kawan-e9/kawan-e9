// Kawan E9 — filter & alias pencarian
// Dipisah dari index.html (v1.2) agar modular & mudah dirawat.
// Dimuat berurutan dengan defer: data -> util -> filter -> render -> map -> app -> effects.
    function getFilteredCenters() {
      return NODONGBU_CENTERS.filter(item => {
        if (currentZone !== "ALL" && item.zone !== currentZone) return false;
        const isSaved = savedIds.has(item.id);
        if (currentStatus === "SAVED" && !isSaved) return false;
        if (currentStatus === "UNSAVED" && isSaved) return false;
        if (searchQuery.trim() !== "") {
          const tokens = searchQuery.toLowerCase().trim().split(/\s+/);
          const hay = (item.id + " " + item.zone + " " + item.zoneLabel + " " + item.nameId + " " + item.nameKr + " " + item.roadAddr + " " + item.latinAddr + " " + item.floor + " " + item.area + " " + item.phone).toLowerCase();
          if (!tokens.every(t => matchesToken(hay, t))) return false;
        }
        return true;
      });
    }

    function updateAppleShelfCounter(totalCount?: number) {
      const counterEl = document.getElementById("appleShelfCounter");
      const grid = document.getElementById("centersGrid");
      const total = typeof totalCount === "number" ? totalCount : getFilteredCenters().length;
      if (!counterEl || !grid || total === 0) return;
      const firstCard = grid.querySelector("article");
      const cardW = firstCard ? firstCard.offsetWidth : 0;
      const step = cardW > 40 ? (cardW + 14) : Math.min(420, Math.max(260, Math.round((window.innerWidth || 360) * 0.88)) + 14);
      const idx = Math.min(total, Math.max(1, Math.round(grid.scrollLeft / Math.max(1, step)) + 1));
      counterEl.textContent = "Geser kiri/kanan · Kartu " + idx + " / " + total;
    }

    function scrollAppleShelfBy(dir) {
      const grid = document.getElementById("centersGrid");
      if (!grid) return;
      const firstCard = grid.querySelector("article");
      const cardW = firstCard ? firstCard.offsetWidth : 0;
      const step = cardW > 40 ? (cardW + 14) : Math.min(420, Math.max(260, Math.round((window.innerWidth || 360) * 0.88)) + 14);
      grid.scrollBy({ left: dir * step, behavior: "smooth" });
    }

    const SEARCH_ALIASES = {
      "seoul": ["seoul", "itaewon", "서울"],
      "gyeonggi": ["gyeonggi", "경기도", "ansan", "hwaseong", "pyeongtaek", "siheung", "yongin", "gimpo", "uijeongbu", "gwangju"],
      "gyeongnam": ["gyeongnam", "경상남도", "경남", "gimhae", "changwon", "haman", "jinju", "yangsan", "sacheon"],
      "gyeongbuk": ["gyeongbuk", "경상북도", "경북", "gumi", "pohang", "gimcheon", "gyeongju"],
      "chungnam": ["chungnam", "충청남도", "충남", "cheonan", "asan", "boryeong"],
      "chungbuk": ["chungbuk", "충청북도", "충북", "eumseong", "geumwang", "mugeuk", "chungju", "cheongju"],
      "busan": ["busan", "부산", "jangnim", "nampo", "geumjeong", "gangseo", "gijang"],
      "incheon": ["incheon", "인천", "bupyeong", "michuhol", "seogu"],
      "gwangju": ["gwangju", "광주", "gwangsan", "wolgok", "pyeongdong"],
      "daegu": ["daegu", "대구", "dalseo", "seongseo"],
      "daejeon": ["daejeon", "대전", "dong-gu"],
      "jeonbuk": ["jeonbuk", "전북", "jeonju"]
    };

    function expandSearchToken(tok) {
      const t = (tok || "").toLowerCase().trim();
      if (!t) return [];
      const set = new Set([t]);
      // Hanya token persis nama provinsi yang mengembang ke kota-kotanya.
      // Token kota (ansan, gwangju, ...) tidak boleh melebar ke se-provinsi.
      if (Object.prototype.hasOwnProperty.call(SEARCH_ALIASES, t)) {
        SEARCH_ALIASES[t].forEach(a => set.add(a));
      }
      return Array.from(set);
    }

