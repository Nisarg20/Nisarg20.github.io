// ============================================================
// PUBLICATIONS — renders data/publications.json grouped by
// year, newest first. To add a paper, edit the JSON file and
// drop its PDF in assets/pdf/ — no HTML changes needed.
// ============================================================

(function () {
  const list = document.getElementById("pub-list");
  if (!list) return;

  const root = document.body.dataset.root || ".";
  const C = window.SITE_CONFIG;

  function highlightMe(authors) {
    // Bolds the site owner's name in the author string
    const last = C.name.split(" ").at(-1);
    return authors.replace(
      new RegExp(`([A-Z]\\.\\s*)*${last}|${C.name}`, "g"),
      (m) => `<span class="me">${m}</span>`
    );
  }

  function linkChips(pub) {
    const chips = [];
    if (pub.pdf) chips.push(`<a href="${root}/${pub.pdf}" target="_blank" rel="noopener">PDF</a>`);
    if (pub.doi) chips.push(`<a href="https://doi.org/${pub.doi}" target="_blank" rel="noopener">DOI</a>`);
    if (pub.code) chips.push(`<a href="${pub.code}" target="_blank" rel="noopener">Code</a>`);
    if (pub.slides) chips.push(`<a href="${root}/${pub.slides}" target="_blank" rel="noopener">Slides</a>`);
    return chips.join("");
  }

  fetch(`${root}/data/publications.json`)
    .then((r) => r.json())
    .then((pubs) => {
      pubs.sort((a, b) => b.year - a.year);
      let currentYear = null;
      let html = "";
      for (const p of pubs) {
        if (p.year !== currentYear) {
          currentYear = p.year;
          html += `<div class="pub-year">${p.year} \u2014</div>`;
        }
        html += `
          <article class="pub-item">
            <p class="pub-title">${p.title}</p>
            <p class="pub-authors">${highlightMe(p.authors)}</p>
            <p class="pub-venue">${p.venue}${p.type ? ` \u00B7 <span class="tag">${p.type}</span>` : ""}</p>
            <div class="pub-links">${linkChips(p)}</div>
          </article>`;
      }
      list.innerHTML = html || "<p>Publications coming soon.</p>";
    })
    .catch(() => {
      list.innerHTML = "<p>Could not load publications. If you opened this file directly, serve the folder with a local server (see README).</p>";
    });
})();
