// ============================================================
// SITE CONFIGURATION
// Edit this file only — every page reads from it.
// ============================================================

window.SITE_CONFIG = {
  // Identity
  name: "Supraja Garnaik",
  tagline: "PhD Candidate, Mechanical Engineering",
  affiliation: "University of Texas at Dallas",
  location: "Dallas, TX, USA",
  bio: "Short two-line biography for the sidebar. Research interests, one sentence about you.",

  // Sidebar links (set any to "" to hide it)
  links: {
    email: "mailto:supraja.garnaik@utdallas.edu",
    scholar: "https://scholar.google.com/citations?user=2UzDTyEAAAAJ&hl=en&oi=sra",
    orcid: "https://orcid.org/0000-0000-0000-0000",
    github: "https://github.com/yourusername",
    linkedin: "https://www.linkedin.com/in/suprajagarnaik/",
  },

  // Profile photo (drop your photo at this path)
  profilePhoto: "assets/images/profile/profile.jpg",

  // ----------------------------------------------------------
  // Visitor globe + stats backend (Firebase Realtime Database)
  //
  // Leave "" to run in DEMO MODE (sample data, clearly labeled).
  // To go live: create a free Firebase project, enable a
  // Realtime Database, and paste its URL here, e.g.
  //   "https://your-project-default-rtdb.firebaseio.com"
  // Full instructions are in README.md.
  // ----------------------------------------------------------
  firebaseDbUrl: "https://supraja-academic-webpage-default-rtdb.firebaseio.com",
};
