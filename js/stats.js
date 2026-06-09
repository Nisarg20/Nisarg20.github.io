// ============================================================
// STATS — visitor logging and counters
//
// How it works on GitHub Pages (which has no server):
//   1. The visitor's country + approximate coordinates come
//      from a free IP-geolocation API (country-level only).
//      Three providers are tried in order, because ad blockers
//      often block one or another.
//   2. The visit is stored in your Firebase Realtime Database
//      through its plain REST endpoint — no SDK needed.
//   3. All visits are fetched back, and monthly / yearly /
//      all-time counts are computed in the browser.
//
// If SITE_CONFIG.firebaseDbUrl is empty, the page runs in
// DEMO MODE with sample data so everything still renders.
//
// DEBUGGING: open the browser console (F12). Every step logs
// with a [gub-stats] prefix. You can also force a test write
// from the console with:   VisitorStats.testWrite()
// ============================================================

window.VisitorStats = (function () {
  const C = window.SITE_CONFIG;
  const root = document.body.dataset.root || ".";
  const dbUrl = (C.firebaseDbUrl || "").replace(/\/$/, "");
  const DEDUPE_KEY = "visit-logged";

  const log = (...args) => console.info("[gub-stats]", ...args);

  function countedToday() {
    return localStorage.getItem(DEDUPE_KEY) === new Date().toISOString().slice(0, 10);
  }

  function markCountedToday() {
    localStorage.setItem(DEDUPE_KEY, new Date().toISOString().slice(0, 10));
  }

  // ---- Geolocation: try three providers, ad blockers permitting ----
  async function getGeo() {
    const providers = [
      {
        name: "ipwho.is",
        url: "https://ipwho.is/",
        parse: (d) => d.success !== false && {
          country: d.country, code: d.country_code,
          lat: d.latitude, lng: d.longitude,
        },
      },
      {
        name: "ipapi.co",
        url: "https://ipapi.co/json/",
        parse: (d) => !d.error && {
          country: d.country_name, code: d.country_code,
          lat: d.latitude, lng: d.longitude,
        },
      },
      {
        name: "geojs.io",
        url: "https://get.geojs.io/v1/ip/geo.json",
        parse: (d) => d.country && {
          country: d.country, code: d.country_code,
          lat: parseFloat(d.latitude), lng: parseFloat(d.longitude),
        },
      },
    ];

    for (const p of providers) {
      try {
        const d = await fetch(p.url).then((r) => r.json());
        const geo = p.parse(d);
        if (geo && typeof geo.lat === "number" && !isNaN(geo.lat)) {
          log(`geolocation OK via ${p.name}:`, geo.country);
          return geo;
        }
        log(`geolocation provider ${p.name} returned unusable data, trying next`);
      } catch (e) {
        log(`geolocation provider ${p.name} failed (often an ad blocker), trying next`);
      }
    }
    return null;
  }

  // ---- Logging a visit ----
  async function logVisit() {
    if (!dbUrl) { log("demo mode (no firebaseDbUrl in config.js) — not logging"); return; }
    if (countedToday()) { log("already counted a visit today on this browser — skipping"); return; }

    const geo = await getGeo();
    if (!geo) {
      log("all geolocation providers failed — visit NOT logged (will retry on next page load)");
      return;
    }

    const visit = {
      country: geo.country || "Unknown",
      code: geo.code || "??",
      lat: Math.round(geo.lat * 10) / 10, // ~10 km precision, nothing exact
      lng: Math.round(geo.lng * 10) / 10,
      ts: Date.now(),
    };

    try {
      const res = await fetch(`${dbUrl}/visits.json`, {
        method: "POST",
        body: JSON.stringify(visit),
      });
      if (!res.ok) {
        const body = await res.text();
        log(`Firebase write REJECTED (HTTP ${res.status}):`, body, "— check the database rules");
        return;
      }
      // Only mark the day as counted after a confirmed success,
      // so a failed attempt doesn't block retries.
      markCountedToday();
      log("visit logged to Firebase ✓", visit.country);
    } catch (e) {
      log("Firebase write failed (network error):", e.message, "— will retry on next page load");
    }
  }

  // ---- Reading visits ----
  async function fetchVisits() {
    if (!dbUrl) {
      document.querySelector(".demo-badge")?.classList.add("visible");
      const demo = await fetch(`${root}/data/demo-visits.json`).then((r) => r.json());
      log(`demo mode: loaded ${demo.length} sample visits`);
      return demo;
    }
    const data = await fetch(`${dbUrl}/visits.json`).then((r) => r.json());
    const visits = data ? Object.values(data) : [];
    log(`loaded ${visits.length} visit(s) from Firebase`);
    return visits;
  }

  function computeCounts(visits) {
    const now = new Date();
    const m = now.getMonth();
    const y = now.getFullYear();
    let month = 0, year = 0;
    for (const v of visits) {
      const d = new Date(v.ts);
      if (d.getFullYear() === y) {
        year++;
        if (d.getMonth() === m) month++;
      }
    }
    return { month, year, all: visits.length };
  }

  function toPoints(visits) {
    const map = new Map();
    for (const v of visits) {
      if (typeof v.lat !== "number") continue;
      const key = `${v.lat},${v.lng}`;
      const p = map.get(key) || { lat: v.lat, lng: v.lng, count: 0, country: v.country };
      p.count++;
      map.set(key, p);
    }
    return [...map.values()];
  }

  function animateValue(el, target) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || target < 10) {
      el.textContent = target.toLocaleString();
      return;
    }
    const start = performance.now();
    const dur = 900;
    function tick(t) {
      const k = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString();
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  async function init() {
    await logVisit();
    let visits = [];
    try {
      visits = await fetchVisits();
    } catch (e) {
      log("could not load visit data:", e.message);
    }
    const counts = computeCounts(visits);
    const ids = { month: "stat-month", year: "stat-year", all: "stat-all" };
    for (const [k, id] of Object.entries(ids)) {
      const el = document.getElementById(id);
      if (el) animateValue(el, counts[k]);
    }
    return toPoints(visits);
  }

  // ---- Console helper: force a write right now, ignoring dedupe ----
  async function testWrite() {
    if (!dbUrl) { log("set firebaseDbUrl in config.js first"); return; }
    localStorage.removeItem(DEDUPE_KEY);
    await logVisit();
    log("testWrite finished — check the Data tab in the Firebase console");
  }

  return { init, testWrite };
})();