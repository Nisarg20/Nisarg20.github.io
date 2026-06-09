// ============================================================
// THEME — light/dark toggle, persisted in localStorage,
// falls back to the visitor's system preference.
// ============================================================

(function () {
  const stored = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initial = stored || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", initial);

  function updateIcon() {
    const btn = document.querySelector(".theme-toggle");
    if (!btn) return;
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    btn.textContent = dark ? "\u2600\uFE0E" : "\u263E"; // sun / moon
    btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  }

  window.toggleTheme = function () {
    const html = document.documentElement;
    html.classList.add("theme-transition");
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    updateIcon();
    // Tell the globe to recolor for the new theme
    window.dispatchEvent(new CustomEvent("themechange", { detail: next }));
    setTimeout(() => html.classList.remove("theme-transition"), 350);
  };

  document.addEventListener("DOMContentLoaded", updateIcon);
})();
