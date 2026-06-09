# Academic Website

A pink-themed academic personal site with light/dark modes, a publications page driven
by a single JSON file, a personal page, and a 3D globe on the home page that shows
where visitors came from with monthly / yearly / all-time counts.

## Folder structure

```
/
├── index.html                  Home (globe + stats)
├── config.js                   ← edit name, bio, links here (one place)
├── pages/
│   ├── publications.html
│   └── personal.html
├── css/
│   ├── themes.css              light + dark palettes
│   ├── base.css                typography, shared elements
│   ├── layout.css              nav, sidebar, grid
│   └── components.css          globe, stats, publication cards, gallery
├── js/
│   ├── theme.js                light/dark toggle
│   ├── site.js                 renders nav/sidebar/footer from config.js
│   ├── stats.js                visitor logging + counters
│   ├── globe.js                3D globe (globe.gl)
│   └── publications.js         renders the publications list
├── data/
│   ├── publications.json       ← add papers here
│   └── demo-visits.json        sample data used until Firebase is connected
└── assets/
    ├── pdf/                    ← paper PDFs go here
    ├── icons/
    └── images/
        ├── profile/profile.jpg ← her photo (this exact name)
        └── personal/           ← trip photos
```

## Deploy on GitHub Pages (5 minutes)

1. Create a repository named `<username>.github.io` (site will live at that URL),
   or any repo name (site will live at `<username>.github.io/<repo>`).
2. Push this folder's contents to the repo root on the `main` branch.
3. In the repo: **Settings → Pages → Source: Deploy from a branch → main / (root)**.
4. Wait a minute, then open the URL GitHub shows you.

All paths in the site are relative, so it works at either kind of URL with no changes.

## Edit her details

Open `config.js` — name, tagline, university, bio, and all sidebar links live there.
Every page reads from it, so you edit one file. Drop her photo at
`assets/images/profile/profile.jpg` (a square image looks best).

## Add a publication

1. Put the PDF in `assets/pdf/`, e.g. `assets/pdf/smith-2026-fatigue.pdf`
2. Add an entry to `data/publications.json`:

```json
{
  "title": "Paper title",
  "authors": "Her Name, Co-Author",
  "venue": "Journal of X, Vol. 12",
  "year": 2026,
  "type": "Journal",
  "pdf": "assets/pdf/smith-2026-fatigue.pdf",
  "doi": "10.1234/abcd",
  "code": "",
  "slides": ""
}
```

Leave any field as `""` to hide that button. The page groups by year automatically.
Her last name (from `config.js`) is automatically bolded in author lists.

## Make the visitor globe live

Out of the box the globe shows **demo data** (with a visible "demo data" badge).
GitHub Pages cannot store anything, so real visit tracking uses a free Firebase
Realtime Database — no SDK, no build step, just a URL:

1. Go to https://console.firebase.google.com → **Add project** (any name, free Spark plan).
2. In the project: **Build → Realtime Database → Create database** (any region, start
   in *locked* mode).
3. Open the **Rules** tab and set:

```json
{
  "rules": {
    "visits": {
      ".read": true,
      ".write": true,
      "$visit": {
        ".validate": "newData.hasChildren(['country','code','lat','lng','ts'])"
      }
    }
  }
}
```

4. Copy the database URL shown at the top (looks like
   `https://your-project-default-rtdb.firebaseio.com`).
5. Paste it into `config.js` as `firebaseDbUrl` and push. Done — the demo badge
   disappears and real visits start counting.

What gets stored per visit: country, country code, coordinates rounded to roughly
city level, and a timestamp. Nothing personally identifying. Each browser is counted
at most once per day. The free tier is far beyond what a personal site will use.

(Heads-up: with these rules anyone could technically write to the `visits` node.
For a personal site that is a normal trade-off; if it ever gets spammed, wipe the
node in the Firebase console.)

## Add trip photos

Drop images into `assets/images/personal/` and duplicate a `<figure>` block in
`pages/personal.html`. Keep each image under ~500 KB so pages load fast
(https://squoosh.app is handy for compressing).

## Preview locally

Browsers block `fetch()` on `file://` pages, so run a tiny server from the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Theme

Light and dark palettes live in `css/themes.css` as CSS variables — raspberry rose
primary, blush backgrounds, and a muted teal as the complementary accent for links.
The toggle in the nav persists the choice and follows the system preference by default.
