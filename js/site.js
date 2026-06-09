// ============================================================
// SITE — renders the nav brand, sidebar profile, and footer
// from config.js so they stay consistent on every page.
// Each page sets <body data-root="."> or data-root=".." so
// links resolve correctly from subfolders on GitHub Pages.
// ============================================================

(function () {
  const C = window.SITE_CONFIG;
  const root = document.body.dataset.root || ".";

  // --- Nav brand ---
  const brand = document.querySelector(".brand");
  if (brand) {
    const parts = C.name.split(" ");
    brand.innerHTML =
      parts.length > 1
        ? `${parts.slice(0, -1).join(" ")} <em>${parts.at(-1)}</em>`
        : C.name;
  }

  // --- Active nav link ---
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    if (a.getAttribute("href").endsWith(path)) a.classList.add("active");
  });

  // --- Mobile burger ---
  const burger = document.querySelector(".nav-burger");
  if (burger) {
    burger.addEventListener("click", () =>
      document.querySelector(".nav-links").classList.toggle("open")
    );
  }

  // --- Sidebar ---
  const sidebar = document.querySelector(".sidebar");
  if (sidebar) {
    const icons = {
      email:
        '<svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5Z"/></svg>',
      scholar:
        '<svg viewBox="0 0 24 24"><path d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3Zm-6 9.7V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.3l-6 3.3-6-3.3Z"/></svg>',
      orcid:
        '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM8.2 7.1a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Zm.8 3h1.5v7H9v-7Zm3 0h2.9c2.8 0 4.1 1.6 4.1 3.5 0 2-1.5 3.5-4.1 3.5H12v-7Zm1.5 1.3v4.4h1.4c1.8 0 2.6-1 2.6-2.2 0-1.3-.9-2.2-2.6-2.2h-1.4Z"/></svg>',
      github:
        '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.4-3.4-1.4-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.9-.3 2.8 1a9.5 9.5 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.3.2 2.3.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.8V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z"/></svg>',
      linkedin:
        '<svg viewBox="0 0 24 24"><path d="M6.5 8.5H3.7V21h2.8V8.5ZM5.1 7.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM21 13.9c0-3.2-1.7-4.7-4-4.7a3.5 3.5 0 0 0-3.1 1.7V8.5H11V21h2.8v-6.2c0-1.6.7-2.6 2-2.6s1.9.9 1.9 2.6V21H21v-7.1Z"/></svg>',
    };

    const labels = {
      email: "supraja.garnaik@utdallas.edu",
      scholar: "Google Scholar",
      orcid: "ORCID",
      github: "GitHub",
      linkedin: "LinkedIn",
    };

    const linkItems = Object.entries(C.links)
      .filter(([, url]) => url)
      .map(
        ([key, url]) =>
          `<li><a href="${url}" target="_blank" rel="noopener">${icons[key] || ""}${labels[key] || key}</a></li>`
      )
      .join("");

    const initials = C.name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase();

    sidebar.innerHTML = `
      <img class="avatar" src="${root}/${C.profilePhoto}" alt="${C.name}"
           onerror="this.outerHTML='<div class=&quot;avatar-fallback&quot;>${initials}</div>'">
      <div>
        <h2>${C.name}</h2>
        <div class="role">${C.tagline}</div>
        <div class="bio">${C.bio}</div>
      </div>
      <ul class="side-links">
        <li><a><svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z"/></svg>${C.location}</a></li>
        <li><a><svg viewBox="0 0 24 24"><path d="M12 3 1 9l4 2.2V17c0 1.7 3.1 3 7 3s7-1.3 7-3v-5.8L21 10v6h2V9L12 3Z"/></svg>${C.affiliation}</a></li>
        ${linkItems}
      </ul>`;
  }

  // --- Footer ---
  const footer = document.querySelector(".site-footer");
  if (footer) {
    footer.textContent = `\u00A9 ${new Date().getFullYear()} ${C.name} \u00B7 built with care`;
  }
})();
