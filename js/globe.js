// ============================================================
// GLOBE — 3D visitor globe built on globe.gl (Three.js).
// Dots mark where visitors came from; dot size scales with
// visit count. Recolors itself when the theme is toggled.
// ============================================================

(function () {
  const container = document.getElementById("globe-container");
  if (!container) return;

  function themeColors() {
    const css = getComputedStyle(document.documentElement);
    return {
      bg: css.getPropertyValue("--globe-bg").trim(),
      atmosphere: css.getPropertyValue("--globe-atmosphere").trim(),
      dot: css.getPropertyValue("--rose").trim(),
      land: document.documentElement.getAttribute("data-theme") === "dark"
        ? "rgba(240, 140, 173, 0.22)"
        : "rgba(178, 58, 101, 0.18)",
    };
  }

  let globe;

  async function build() {
    const points = await window.VisitorStats.init();
    const colors = themeColors();
    container.querySelector(".globe-loading")?.remove();

    globe = Globe()(container)
      .width(container.clientWidth)
      .height(container.clientHeight)
      .backgroundColor(colors.bg)
      .showGlobe(true)
      .globeImageUrl(null)
      .showAtmosphere(true)
      .atmosphereColor(colors.atmosphere)
      .atmosphereAltitude(0.18)
      .pointsData(points)
      .pointLat("lat")
      .pointLng("lng")
      .pointColor(() => colors.dot)
      .pointAltitude((d) => 0.01 + Math.min(0.12, d.count * 0.01))
      .pointRadius((d) => 0.4 + Math.min(1.4, Math.sqrt(d.count) * 0.25))
      .pointLabel((d) => `${d.country}: ${d.count} visit${d.count > 1 ? "s" : ""}`);

    // Land outlines from a lightweight GeoJSON
    fetch("https://unpkg.com/world-atlas@2.0.2/countries-110m.json")
      .then((r) => r.json())
      .then((topo) => {
        const land = topojson.feature(topo, topo.objects.countries).features;
        globe
          .polygonsData(land)
          .polygonCapColor(() => themeColors().land)
          .polygonSideColor(() => "rgba(0,0,0,0)")
          .polygonStrokeColor(() => themeColors().atmosphere)
          .polygonAltitude(0.005);
      })
      .catch(() => {}); // Globe still works as a plain sphere

    // Material color of the sphere itself
    paintSphere();

    // Gentle auto-rotation
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    globe.controls().autoRotate = !reduced;
    globe.controls().autoRotateSpeed = 0.6;
    globe.controls().enableZoom = false;

    window.addEventListener("resize", () => {
      globe.width(container.clientWidth).height(container.clientHeight);
    });

    window.addEventListener("themechange", () => {
      const c = themeColors();
      globe
        .backgroundColor(c.bg)
        .atmosphereColor(c.atmosphere)
        .pointColor(() => c.dot)
        .polygonCapColor(() => c.land)
        .polygonStrokeColor(() => c.atmosphere);
      paintSphere();
    });
  }

  function paintSphere() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    const mat = globe.globeMaterial();
    mat.color.set(dark ? "#2d2128" : "#fdeef3");
    mat.emissive.set(dark ? "#1b1418" : "#ffffff");
    mat.emissiveIntensity = 0.1;
    mat.shininess = 0.2;
  }

  document.addEventListener("DOMContentLoaded", build);
})();
