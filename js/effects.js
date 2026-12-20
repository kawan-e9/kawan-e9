// Kawan E9 — efek langit/cuaca/tema (dibatasi fps di aplikasi Android)
// Dipisah dari index.html (v1.2) agar modular & mudah dirawat.
// Dimuat berurutan dengan defer: data -> util -> filter -> render -> map -> app -> effects.
(function () {
    const sky = document.createElement("div");
    sky.id = "sky";
    sky.innerHTML = '<div class="orb" id="sky-orb"></div><canvas id="sky-cv"></canvas>';
    document.body.prepend(sky);
    const cv = document.getElementById("sky-cv"), ctx = cv.getContext("2d");
    let mode = "clear", parts = [];
    function size() { cv.width = innerWidth; cv.height = innerHeight; }
    size();
    addEventListener("resize", size);
    function seed() {
        parts = [];
        const n = mode === "snow" ? 130 : mode === "rain" ? 170 : mode === "cloud" ? 26 : 70;
        for (let i = 0; i < n; i++)
            parts.push({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: Math.random() * 2.4 + .7, s: Math.random() * 1.6 + .5, o: Math.random() * .7 + .25 });
    }
    function draw() {
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (const p of parts) {
            if (mode === "rain") {
                ctx.strokeStyle = "rgba(190,215,240," + p.o + ")";
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x - 3, p.y + 16);
                ctx.stroke();
                p.y += 9 * p.s;
                p.x -= 1.2;
            }
            else if (mode === "snow") {
                ctx.fillStyle = "rgba(255,255,255," + (p.o + .2) + ")";
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r + 1, 0, 7);
                ctx.fill();
                p.y += p.s;
                p.x += Math.sin(p.y / 40) * .6;
            }
            else if (mode === "cloud") {
                ctx.fillStyle = "rgba(255,255,255," + (p.o * .35) + ")";
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, 70 * p.r, 20 * p.r, 0, 0, 7);
                ctx.fill();
                p.x += p.s * .25;
            }
            else {
                const night = document.body.dataset.sky === "night";
                ctx.fillStyle = night ? "rgba(255,246,200," + p.o + ")" : "rgba(255,255,255," + (p.o * .5) + ")";
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r * .8, 0, 7);
                ctx.fill();
                p.y -= p.s * .12;
            }
            if (p.y > cv.height + 20) {
                p.y = -20;
                p.x = Math.random() * cv.width;
            }
            if (p.y < -20)
                p.y = cv.height + 10;
            if (p.x > cv.width + 90)
                p.x = -90;
        }
        window.__kawanFrame(draw);
    }
    function apply(code) {
        const h = new Date().getHours();
        const monP = new Date().getMonth() + 1, setP = monP >= 11 || monP <= 2 ? 17.3 : monP >= 5 && monP <= 8 ? 19.8 : 18.2, riseP = monP >= 11 || monP <= 2 ? 7.6 : monP >= 5 && monP <= 8 ? 5.2 : 6.3, phase = h < riseP - 1 || h >= setP ? "night" : h < riseP + 1 ? "dawn" : h >= setP - 1.2 ? "dusk" : "day";
        document.body.dataset.sky = phase;
        mode = [71, 73, 75, 77, 85, 86].includes(code) ? "snow" : [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code) ? "rain" : [2, 3, 45, 48].includes(code) ? "cloud" : "clear";
        const bg = { dawn: "linear-gradient(180deg,#f6c9a8,#f9e8d8 55%,#fdf6ec)", day: "linear-gradient(180deg,#a8d4f0,#dff1fb 55%,#fdf8ee)", dusk: "linear-gradient(180deg,#e8907c,#f6c39a 55%,#fdf0e2)", night: "linear-gradient(180deg,#16233d,#2b3d5c 55%,#3d4a63)" };
        sky.style.background = mode === "rain" ? "linear-gradient(180deg,#5d6f82,#93a5b5 60%,#c3ccd2)" : mode === "snow" ? "linear-gradient(180deg,#b9c9d9,#e6eef5 60%,#fbfcfe)" : bg[phase];
        const orb = document.getElementById("sky-orb"), mon = new Date().getMonth() + 1, rise = mon >= 11 || mon <= 2 ? 7.6 : mon >= 5 && mon <= 8 ? 5.2 : 6.3, set = mon >= 11 || mon <= 2 ? 17.3 : mon >= 5 && mon <= 8 ? 19.8 : 18.2, t = Math.min(1, Math.max(0, (h + new Date().getMinutes() / 60 - rise) / (set - rise)));
        orb.style.left = (8 + t * 76) + "%";
        orb.style.top = (phase === "night" ? 9 : 26 - Math.sin(t * Math.PI) * 16) + "%";
        orb.style.background = phase === "night" ? "radial-gradient(circle at 38% 38%,#fdf6d8,#e8ddae)" : "radial-gradient(circle at 40% 40%,#fff3b0,#f7b731)";
        orb.style.boxShadow = phase === "night" ? "0 0 40px 10px rgba(250,240,190,.45)" : "0 0 60px 22px rgba(247,183,49,.5)";
        orb.style.opacity = String((mode === "rain" || mode === "cloud") ? .25 : 1);
        seed();
    }
    apply(0);
    draw();
    function cuacaDi(lat, lon) {
        fetch("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=weather_code")
            .then(r => r.json()).then(d => apply((d.current && d.current.weather_code) || 0)).catch(() => { });
    }
    if (navigator.geolocation && !/KawanE9App/.test(navigator.userAgent)) {
        navigator.geolocation.getCurrentPosition(pos => cuacaDi(pos.coords.latitude.toFixed(3), pos.coords.longitude.toFixed(3)), () => cuacaDi(36.94, 127.69), { timeout: 6000, maximumAge: 600000 });
    }
    else
        cuacaDi(36.94, 127.69);
    setInterval(() => apply(mode === "snow" ? 71 : mode === "rain" ? 61 : mode === "cloud" ? 3 : 0), 600000);
})();
(function () {
    if (document.getElementById("fs-btn"))
        return;
    const btn = document.createElement("button");
    btn.id = "fs-btn";
    btn.type = "button";
    btn.title = "Layar penuh";
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    document.body.appendChild(btn);
    function fsOn() { const el = document.documentElement; const req = el.requestFullscreen || el.webkitRequestFullscreen; if (req && !document.fullscreenElement)
        req.call(el).catch(() => { }); }
    if (/KawanE9App|ColdWmsApp|wv/i.test(navigator.userAgent))
        btn.style.display = "none";
    btn.addEventListener("click", e => { e.stopPropagation(); if (document.fullscreenElement)
        document.exitFullscreen();
    else
        fsOn(); });
    const menu = document.getElementById("moreMenuPopover");
    const modal = document.getElementById("consultSheetModal");
    let lastY = window.scrollY, scrollTimer = null;
    function overlayOpen() { return (menu && !menu.classList.contains("hidden")) || (modal && !modal.classList.contains("hidden")); }
    function syncFsBtn() { btn.classList.toggle("fs-hidden", overlayOpen()); }
    [menu, modal].forEach(el => { if (el)
        new MutationObserver(syncFsBtn).observe(el, { attributes: true, attributeFilter: ["class"] }); });
    syncFsBtn();
    window.addEventListener("scroll", () => { const y = window.scrollY; if (Math.abs(y - lastY) > 8)
        btn.classList.add("fs-hidden"); lastY = y; clearTimeout(scrollTimer); scrollTimer = setTimeout(syncFsBtn, 700); }, { passive: true });
})();
(function () {
    const heads = [document.getElementById("jp-masthead") || document.querySelector("h1,h2")].filter(Boolean);
    if (!heads.length)
        return;
    let card = heads[0];
    if (!document.getElementById("jp-masthead"))
        for (let i = 0; i < 6 && card.parentElement; i++) {
            card = card.parentElement;
            if (card.getBoundingClientRect().height > 220)
                break;
        }
    if (getComputedStyle(card).position === "static")
        card.style.position = "relative";
    const old = document.getElementById("hero-weather");
    if (old)
        old.remove();
    const box = document.createElement("div");
    box.id = "hero-weather";
    box.innerHTML = '<canvas id="hero-cv"></canvas>';
    card.prepend(box);
    [...card.children].forEach(c => { if (c !== box) {
        c.style.position = "relative";
        c.style.zIndex = "1";
    } });
    const cv = document.getElementById("hero-cv"), x = cv.getContext("2d");
    let mode = "clear", t = 0;
    const m = new Date().getMonth() + 1;
    const musim = m >= 3 && m <= 5 ? "semi" : m >= 6 && m <= 8 ? "panas" : m >= 9 && m <= 11 ? "gugur" : "dingin";
    const drops = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * 4 + 4 }));
    const fall = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * .0016 + .0008, a: Math.random() * 6 }));
    function size() { cv.width = card.clientWidth; cv.height = card.clientHeight; }
    size();
    addEventListener("resize", size);
    function flower(px, py, r, col) { x.fillStyle = col; for (let i = 0; i < 5; i++) {
        const a = i / 5 * 6.28;
        x.beginPath();
        x.arc(px + Math.cos(a) * r * .6, py + Math.sin(a) * r * .6, r * .55, 0, 7);
        x.fill();
    } x.fillStyle = "#fff3c4"; x.beginPath(); x.arc(px, py, r * .3, 0, 7); x.fill(); }
    function cloud(cx, cy, s, alpha) {
        x.fillStyle = "rgba(255,255,255," + alpha + ")";
        x.beginPath();
        x.ellipse(cx, cy, 54 * s, 21 * s, 0, 0, 7);
        x.ellipse(cx + 36 * s, cy + 6 * s, 40 * s, 17 * s, 0, 0, 7);
        x.ellipse(cx - 38 * s, cy + 7 * s, 38 * s, 16 * s, 0, 0, 7);
        x.ellipse(cx + 8 * s, cy - 13 * s, 36 * s, 18 * s, 0, 0, 7);
        x.fill();
    }
    function draw() {
        t++;
        const W = cv.width, H = cv.height;
        if (!W || !H) {
            window.__kawanFrame(draw);
            return;
        }
        const hr = new Date().getHours(), mon2 = new Date().getMonth() + 1, setH = mon2 >= 11 || mon2 <= 2 ? 17.3 : mon2 >= 5 && mon2 <= 8 ? 19.8 : 18.2, riseH = mon2 >= 11 || mon2 <= 2 ? 7.6 : mon2 >= 5 && mon2 <= 8 ? 5.2 : 6.3, night = hr < riseH || hr >= setH, dusk = hr >= setH - 1.2 && hr < setH;
        const skies = mode === "rain" ? ["#4a6076", "#93a9bc"] : mode === "snow" ? ["#7e97ad", "#dbe7f0"] : mode === "cloud" ? ["#7e97ad", "#cfdde8"] : night ? ["#0d1830", "#2a3d66"] : dusk ? ["#7a6bb5", "#f2a65a"] : ["#2f9be8", "#a8ddf7"];
        const g = x.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, skies[0]);
        g.addColorStop(1, skies[1]);
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
        const nowH = hr + new Date().getMinutes() / 60, mon = new Date().getMonth() + 1;
        const rise = mon >= 11 || mon <= 2 ? 7.6 : mon >= 5 && mon <= 8 ? 5.2 : 6.3, set = mon >= 11 || mon <= 2 ? 17.3 : mon >= 5 && mon <= 8 ? 19.8 : 18.2;
        const prog = Math.min(1, Math.max(0, (nowH - rise) / (set - rise)));
        const sx = night ? W * .82 : W * (.08 + prog * .84), sy = night ? H * .18 : H * (.52 - Math.sin(prog * Math.PI) * .38);
        const glow = x.createRadialGradient(sx, sy, 4, sx, sy, H * .34);
        glow.addColorStop(0, night ? "rgba(253,246,216,.8)" : "rgba(255,225,130,.95)");
        glow.addColorStop(1, "rgba(255,225,130,0)");
        x.fillStyle = glow;
        x.beginPath();
        x.arc(sx, sy, H * .34, 0, 7);
        x.fill();
        x.fillStyle = night ? "#fdf6d8" : "#ffd94d";
        x.beginPath();
        x.arc(sx, sy, H * .09, 0, 7);
        x.fill();
        if (night) {
            x.fillStyle = skies[0];
            x.beginPath();
            x.arc(sx + H * .035, sy - H * .025, H * .075, 0, 7);
            x.fill();
            for (let i = 0; i < 60; i++) {
                x.fillStyle = "rgba(255,255,255," + (.3 + .7 * Math.abs(Math.sin(t / 26 + i))) + ")";
                x.fillRect((i * 97) % W, (i * 53) % (H * .6), 2, 2);
            }
        }
        cloud(((t * .5) % (W + 240)) - 120, H * .2, Math.max(.5, W / 640), .95);
        cloud(((t * .34 + W * .55) % (W + 240)) - 120, H * .36, Math.max(.4, W / 820), .82);
        if (mode === "cloud" || mode === "rain")
            cloud(((t * .42 + W * .3) % (W + 240)) - 120, H * .48, Math.max(.45, W / 720), .75);
        if (mode === "rain") {
            x.strokeStyle = "rgba(220,238,255,.85)";
            x.lineWidth = 2.2;
            x.lineCap = "round";
            for (const d of drops) {
                const dx = d.x * W, dy = d.y * H;
                x.beginPath();
                x.moveTo(dx, dy);
                x.lineTo(dx - 3, dy + 15);
                x.stroke();
                d.y += d.s * .004;
                if (d.y > 1.04) {
                    d.y = -.04;
                    d.x = Math.random();
                }
            }
        }
        if (mode === "snow") {
            x.fillStyle = "rgba(255,255,255,.92)";
            for (const d of drops) {
                x.beginPath();
                x.arc(d.x * W, d.y * H, 2.6, 0, 7);
                x.fill();
                d.y += d.s * .0016;
                d.x += Math.sin(d.y * 30) * .0006;
                if (d.y > 1.04) {
                    d.y = -.04;
                    d.x = Math.random();
                }
            }
        }
        window.__kawanFrame(draw);
    }
    draw();
    function apply(code) { mode = [71, 73, 75, 77, 85, 86].includes(code) ? "snow" : [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code) ? "rain" : [2, 3, 45, 48].includes(code) ? "cloud" : "clear"; }
    function cuaca(lat, lon) { fetch("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=weather_code").then(r => r.json()).then(d => apply((d.current && d.current.weather_code) || 0)).catch(() => { }); }
    if (navigator.geolocation && !/KawanE9App/.test(navigator.userAgent))
        navigator.geolocation.getCurrentPosition(p => cuaca(p.coords.latitude.toFixed(3), p.coords.longitude.toFixed(3)), () => cuaca(36.94, 127.69), { timeout: 6000, maximumAge: 600000 });
    else
        cuaca(36.94, 127.69);
})();
(function () {
    var HOLIDAYS = {
        "2026-01-01": ["신정", "#2563eb"], "2026-02-16": ["설날", "#dc2626"], "2026-02-17": ["설날", "#dc2626"], "2026-02-18": ["설날", "#dc2626"],
        "2026-03-01": ["삼일절", "#1d4ed8"], "2026-03-02": ["삼일절 대체", "#1d4ed8"], "2026-05-01": ["노동절", "#ea580c"], "2026-05-05": ["어린이날", "#db2777"],
        "2026-05-24": ["부처님오신날", "#d97706"], "2026-05-25": ["부처님오신날 대체", "#d97706"], "2026-06-06": ["현충일", "#475569"], "2026-07-17": ["제헌절", "#1d4ed8"],
        "2026-08-15": ["광복절", "#1d4ed8"], "2026-08-17": ["광복절 대체", "#1d4ed8"], "2026-09-24": ["추석", "#b45309"], "2026-09-25": ["추석", "#b45309"], "2026-09-26": ["추석", "#b45309"],
        "2026-10-03": ["개천절", "#1d4ed8"], "2026-10-05": ["개천절 대체", "#1d4ed8"], "2026-10-09": ["한글날", "#7c3aed"], "2026-12-25": ["성탄절", "#15803d"],
        "2027-01-01": ["신정", "#2563eb"], "2027-02-06": ["설날", "#dc2626"], "2027-02-07": ["설날", "#dc2626"], "2027-02-08": ["설날", "#dc2626"], "2027-02-09": ["설날 대체", "#dc2626"],
        "2027-03-01": ["삼일절", "#1d4ed8"], "2027-05-01": ["노동절", "#ea580c"], "2027-05-03": ["노동절 대체", "#ea580c"], "2027-05-05": ["어린이날", "#db2777"],
        "2027-05-13": ["부처님오신날", "#d97706"], "2027-06-06": ["현충일", "#475569"], "2027-07-17": ["제헌절", "#1d4ed8"], "2027-07-19": ["제헌절 대체", "#1d4ed8"],
        "2027-08-15": ["광복절", "#1d4ed8"], "2027-08-16": ["광복절 대체", "#1d4ed8"], "2027-09-14": ["추석", "#b45309"], "2027-09-15": ["추석", "#b45309"], "2027-09-16": ["추석", "#b45309"],
        "2027-10-03": ["개천절", "#1d4ed8"], "2027-10-04": ["개천절 대체", "#1d4ed8"], "2027-10-09": ["한글날", "#7c3aed"], "2027-10-11": ["한글날 대체", "#7c3aed"],
        "2027-12-25": ["성탄절", "#15803d"], "2027-12-27": ["성탄절 대체", "#15803d"],
        "2028-01-01": ["신정", "#2563eb"], "2028-01-26": ["설날", "#dc2626"], "2028-01-27": ["설날", "#dc2626"], "2028-01-28": ["설날", "#dc2626"],
        "2028-03-01": ["삼일절", "#1d4ed8"], "2028-05-01": ["노동절", "#ea580c"], "2028-05-02": ["부처님오신날", "#d97706"], "2028-05-05": ["어린이날", "#db2777"],
        "2028-06-06": ["현충일", "#475569"], "2028-07-17": ["제헌절", "#1d4ed8"], "2028-08-15": ["광복절", "#1d4ed8"],
        "2028-10-02": ["추석", "#b45309"], "2028-10-03": ["추석 · 개천절", "#b45309"], "2028-10-04": ["추석", "#b45309"], "2028-10-05": ["추석 대체", "#b45309"],
        "2028-10-09": ["한글날", "#7c3aed"], "2028-12-25": ["성탄절", "#15803d"],
        "2026-03-03": ["납세자의 날", "#0f766e"],
        "2026-04-05": ["식목일", "#16a34a"],
        "2026-04-19": ["4·19혁명", "#1d4ed8"],
        "2026-05-08": ["어버이날", "#e11d48"],
        "2026-05-15": ["스승의 날", "#7c3aed"],
        "2026-05-18": ["5·18민주화운동", "#1d4ed8"],
        "2026-06-05": ["환경의 날", "#16a34a"],
        "2026-06-25": ["6·25전쟁", "#475569"],
        "2026-10-01": ["국군의 날", "#334155"],
        "2026-11-11": ["빼빼로데이", "#db2777"],
        "2027-03-03": ["납세자의 날", "#0f766e"],
        "2027-04-05": ["식목일", "#16a34a"],
        "2027-04-19": ["4·19혁명", "#1d4ed8"],
        "2027-05-08": ["어버이날", "#e11d48"],
        "2027-05-15": ["스승의 날", "#7c3aed"],
        "2027-05-18": ["5·18민주화운동", "#1d4ed8"],
        "2027-06-05": ["환경의 날", "#16a34a"],
        "2027-06-25": ["6·25전쟁", "#475569"],
        "2027-10-01": ["국군의 날", "#334155"],
        "2027-11-11": ["빼빼로데이", "#db2777"],
        "2028-03-03": ["납세자의 날", "#0f766e"],
        "2028-04-05": ["식목일", "#16a34a"],
        "2028-04-19": ["4·19혁명", "#1d4ed8"],
        "2028-05-08": ["어버이날", "#e11d48"],
        "2028-05-15": ["스승의 날", "#7c3aed"],
        "2028-05-18": ["5·18민주화운동", "#1d4ed8"],
        "2028-06-05": ["환경의 날", "#16a34a"],
        "2028-06-25": ["6·25전쟁", "#475569"],
        "2028-10-01": ["국군의 날", "#334155"],
        "2028-11-11": ["빼빼로데이", "#db2777"]
    };
    function seasonColor(m) { if (m >= 3 && m <= 5)
        return "#ec4899"; if (m >= 6 && m <= 8)
        return "#f97316"; if (m >= 9 && m <= 11)
        return "#dc2626"; return "#2563eb"; }
    function apply() {
        var now = new Date(), key = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
        var hol = HOLIDAYS[key], color = hol ? hol[1] : seasonColor(now.getMonth() + 1);
        var tint = document.getElementById("theme-tint");
        if (!tint) {
            tint = document.createElement("div");
            tint.id = "theme-tint";
            document.body.prepend(tint);
        }
        tint.style.background = "linear-gradient(180deg," + color + "2e,transparent 55%)";
        document.documentElement.style.setProperty("--theme-accent", color);
        if (hol)
            document.title = "Kawan E9 · " + hol[0];
    }
    apply();
    setInterval(apply, 3600000);
})();
(function () {
    var ART = {
        "성탄절": '<path d="M60 220 L110 90 L160 220 Z M95 220 L140 130 L185 220 Z" fill="#14532d"/><circle cx="110" cy="80" r="8" fill="#fbbf24"/><circle cx="90" cy="150" r="5" fill="#ef4444"/><circle cx="130" cy="180" r="5" fill="#f59e0b"/>',
        "설날": '<circle cx="330" cy="70" r="34" fill="#dc2626"/><path d="M40 220 Q120 150 200 220 T360 220 V260 H40Z" fill="#7f1d1d"/><path d="M70 190 l18-26 18 26M150 190 l18-26 18 26" stroke="#fbbf24" stroke-width="5" fill="none"/>',
        "추석": '<circle cx="320" cy="64" r="30" fill="#f59e0b"/><path d="M0 230 Q90 180 180 230 T400 230 V270 H0Z" fill="#92400e"/><path d="M60 230 v-50M60 190 q-16-12-24-28M60 190 q16-12 24-28M120 230 v-44M120 196 q-14-10-20-24M120 196 q14-10 20-24" stroke="#d97706" stroke-width="5" fill="none"/>',
        "어린이날": '<circle cx="80" cy="80" r="26" fill="#ec4899"/><circle cx="150" cy="55" r="20" fill="#f59e0b"/><circle cx="220" cy="85" r="24" fill="#38bdf8"/><path d="M80 106 q-8 40 6 70M150 75 q6 36-4 66M220 109 q-6 34 4 62" stroke="#64748b" stroke-width="2" fill="none"/>',
        "어버이날": '<circle cx="110" cy="120" r="22" fill="#e11d48"/><circle cx="140" cy="100" r="18" fill="#fb7185"/><circle cx="85" cy="95" r="16" fill="#fda4af"/><path d="M110 142 v80M110 180 q-26-6-36-26M110 196 q26-6 36-26" stroke="#15803d" stroke-width="5" fill="none"/>',
        "스승의 날": '<rect x="70" y="150" width="120" height="16" rx="3" fill="#7c3aed"/><rect x="82" y="130" width="100" height="16" rx="3" fill="#a78bfa"/><rect x="94" y="110" width="80" height="16" rx="3" fill="#5b21b6"/><circle cx="260" cy="110" r="18" fill="#e11d48"/><path d="M260 128 v60" stroke="#15803d" stroke-width="5"/>',
        "한글날": '<text x="36" y="210" font-size="120" font-weight="900" fill="#7c3aed" opacity=".55">한글</text>',
        "광복절": '<circle cx="200" cy="110" r="52" fill="#fff"/><path d="M148 110 a52 52 0 0 1 104 0 a26 26 0 0 1-52 0 a26 26 0 0 0-52 0Z" fill="#dc2626"/><path d="M148 110 a52 52 0 0 0 104 0 a26 26 0 0 1-52 0 a26 26 0 0 0-52 0Z" fill="#2563eb"/>',
        "삼일절": '<circle cx="200" cy="110" r="52" fill="#fff"/><path d="M148 110 a52 52 0 0 1 104 0 a26 26 0 0 1-52 0 a26 26 0 0 0-52 0Z" fill="#dc2626"/><path d="M148 110 a52 52 0 0 0 104 0 a26 26 0 0 1-52 0 a26 26 0 0 0-52 0Z" fill="#2563eb"/>',
        "개천절": '<circle cx="200" cy="110" r="52" fill="#fff"/><path d="M148 110 a52 52 0 0 1 104 0 a26 26 0 0 1-52 0 a26 26 0 0 0-52 0Z" fill="#dc2626"/><path d="M148 110 a52 52 0 0 0 104 0 a26 26 0 0 1-52 0 a26 26 0 0 0-52 0Z" fill="#2563eb"/>',
        "부처님오신날": '<ellipse cx="200" cy="120" rx="34" ry="46" fill="#f59e0b"/><ellipse cx="200" cy="120" rx="20" ry="34" fill="#fbbf24"/><path d="M200 74 v-22M186 60 h28" stroke="#92400e" stroke-width="5"/>',
        "현충일": '<path d="M0 240 Q120 190 240 240 T480 240 V280 H0Z" fill="#334155"/><rect x="188" y="120" width="24" height="110" fill="#475569"/><path d="M176 120 h48 l-24-26Z" fill="#64748b"/>'
    };
    function keyFor(title) { for (var k in ART) {
        if (title.indexOf(k) === 0)
            return k;
    } return null; }
    function apply() {
        var t = document.title.replace("Kawan E9 · ", ""), k = keyFor(t);
        var old = document.getElementById("theme-art");
        if (old)
            old.remove();
        if (!k)
            return;
        var d = document.createElement("div");
        d.id = "theme-art";
        d.innerHTML = '<svg><defs><pattern id="tp" width="92" height="92" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><g transform="translate(-154,-94) scale(0.32)">' + ART[k] + '</g></pattern></defs><rect width="100%" height="100%" fill="url(#tp)"/></svg>';
        document.body.prepend(d);
    }
    apply();
    setInterval(apply, 3600000);
})();
