(function () {
  "use strict";

  function validateHeroEntry(h) {
    if (!Array.isArray(h) || h.length < 13) {
      return { ok: false, reason: "Format array hero kurang lengkap" };
    }
    const name = String(h[0] || "").trim();
    const s1Cd = h[7];
    const s2Cd = h[9];
    const ultCd = h[11];
    if (!name) return { ok: false, reason: "Nama hero kosong" };
    if (!Array.isArray(s1Cd) || s1Cd.length < 5) return { ok: false, reason: `CD S1 ${name} tidak valid` };
    if (!Array.isArray(s2Cd) || s2Cd.length < 5) return { ok: false, reason: `CD S2 ${name} tidak valid` };
    if (!Array.isArray(ultCd) || ultCd.length < 3) return { ok: false, reason: `CD Ult ${name} tidak valid` };
    return { ok: true };
  }

  function runUnifiedCheck() {
    const heroes = Array.isArray(window.HEROES_DB) ? window.HEROES_DB : [];
    const items = Array.isArray(window.ITEMS_DB) ? window.ITEMS_DB : [];
    const emblems = Array.isArray(window.EMBLEMS_DB) ? window.EMBLEMS_DB : [];
    const spells = Array.isArray(window.SPELLS_DB) ? window.SPELLS_DB : [];
    const patches = Array.isArray(window.PATCH_DB) ? window.PATCH_DB : [];

    const seenNames = new Set();
    const duplicateHeroes = [];
    heroes.forEach((hero) => {
      const key = String(hero.name || "").toLowerCase();
      if (seenNames.has(key)) duplicateHeroes.push(hero.name);
      seenNames.add(key);
    });

    const report = {
      checkedAt: new Date().toISOString(),
      counts: {
        heroes: heroes.length,
        items: items.length,
        emblems: emblems.length,
        spells: spells.length,
        patches: patches.length
      },
      duplicateHeroes,
      isHealthy: duplicateHeroes.length === 0
    };

    window.__ZANNHUB_UNIFIED_AUDIT__ = report;
    try {
      localStorage.setItem("zannhub_auto_verify_state_v1", JSON.stringify(report));
    } catch (_) {}

    return report;
  }

  window.ZannHubUnifiedVerifier = {
    validateHeroEntry,
    run: runUnifiedCheck
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runUnifiedCheck);
  } else {
    runUnifiedCheck();
  }
})();
