(function () {
  "use strict";

  const CUSTOM_STORAGE_KEY = "zannhub_mlbb_s42_custom_v1";

  function applyPatchBundle(bundle) {
    if (!bundle || typeof bundle !== "object") return false;

    let currentCustom = { heroes: [], items: [], emblems: [], spells: [], patches: [] };
    try {
      const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.data && typeof parsed.data === "object") {
          currentCustom = { ...currentCustom, ...parsed.data };
        } else if (parsed && typeof parsed === "object") {
          currentCustom = { ...currentCustom, ...parsed };
        }
      }
    } catch (_) {}

    const mergeUnique = (baseArr, incomingArr, keyFn) => {
      const map = new Map();
      (Array.isArray(baseArr) ? baseArr : []).forEach((item) => map.set(keyFn(item), item));
      (Array.isArray(incomingArr) ? incomingArr : []).forEach((item) => map.set(keyFn(item), item));
      return Array.from(map.values());
    };

    const nextCustom = {
      heroes: mergeUnique(
        currentCustom.heroes,
        bundle.heroes,
        (h) => String(Array.isArray(h) ? h[0] : h?.name || "").toLowerCase()
      ),
      items: mergeUnique(currentCustom.items, bundle.items, (i) => String(i?.name || "").toLowerCase()),
      emblems: mergeUnique(currentCustom.emblems, bundle.emblems, (e) => String(e?.name || "").toLowerCase()),
      spells: mergeUnique(currentCustom.spells, bundle.spells, (s) => String(s?.name || "").toLowerCase()),
      patches: mergeUnique(currentCustom.patches, bundle.patches, (p) => String(p?.title || "").toLowerCase())
    };

    try {
      localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(nextCustom));
    } catch (_) {}

    if (typeof window.loadCustomData === "function") window.loadCustomData();
    if (typeof window.populateHeroDropdowns === "function") window.populateHeroDropdowns();
    if (typeof window.refreshAllViews === "function") window.refreshAllViews();
    if (window.ZannHubUnifiedVerifier && typeof window.ZannHubUnifiedVerifier.run === "function") {
      window.ZannHubUnifiedVerifier.run();
    }

    return true;
  }

  window.addEventListener("zannhub:patch-synced", (event) => {
    const payload = event?.detail?.data;
    if (payload) applyPatchBundle(payload);
  });

  window.ZannHubPatchEngine = {
    applyBundle: applyPatchBundle
  };
})();
