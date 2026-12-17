/*
 * SINGLE SOURCE OF TRUTH for every fact about each school.
 * The home page (cards, card tiles, "At a glance" table, timeline, footer, enquiry form)
 * renders from this file. Change a fact here and it changes everywhere.
 * `npm run check-content` reports any school fact typed directly into the pages.
 *
 * Wording rules (see scripts/check-content.mjs):
 *   type:   "Fully residential" | "Semi-residential" | "Day school"
 *   grades: en dash, no spaces ("K–10", "6–12")
 *   board:  "CBSE" | "Cambridge" | "CBSE + Aakash"
 *   text may use {name}, {shortName}, {grades}, {campusAcres}, {established}, {location}
 */
(function (root) {
  /* All three schools share one campus address (user, 2026-12-15). "NH 44": no hyphen. */
  var ADDRESS = "NH 44, Pandipadu, Andhra Pradesh 518003";

  /* Google Maps search link for a school: opens a pin for "<full name>, <address>".
     If an exact Google Maps share link is provided later, set `mapsUrl` on that school below:
     it replaces the generated URL. */
  function mapsSearch(name) {
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(name + ", " + ADDRESS);
  }

  var SCHOOLS = [
    {
      id: "indus",
      name: "Montessori Indus Residential School",
      shortName: "Montessori Indus",
      board: "CBSE",
      eyebrowBoard: "CBSE",
      grades: "K–10",
      type: "Fully residential",
      students: 3827,
      location: ADDRESS,
      campusAcres: 13,
      established: 2011,
      tagline: "First Among Equals",
      taglineImage: "assets/indus-tagline-white.png",   /* the tagline is artwork: never typed */
      values: ["Discipline", "Perseverance", "Excellence"],
      description: "A fully residential CBSE school and a second home for boarders. On a {campusAcres}-acre green campus on NH 44, the Montessori method meets strong teaching, with sport, music and the arts beside the classroom.",
      font: "'Hanken Grotesk',sans-serif",
      colours: { header: "#971A14", accent: "#FFCB03", eyebrow: "#FFCB03", button: "#C2410C", buttonText: "#FFFFFF", tile: "#FFF1E3", label: "#971A14" },
      logo: "assets/indus-crest.png",
      url: "montessori-indus.html",
      cta: "Visit Indus",
      timeline: { colour: "#16294d", title: "Our first fully residential school", text: "{name} opens on {campusAcres} green acres on NH 44." }
    },
    {
      id: "minds",
      name: "MINDS",
      shortName: "MINDS",
      board: "CBSE + Aakash",
      eyebrowBoard: "CBSE",
      grades: "6–12",
      type: "Fully residential",
      students: 1669,
      location: ADDRESS,
      campusAcres: null,                                   /* shares the Indus campus */
      established: 2022,
      tagline: "Infinite",
      taglineImage: null,
      values: ["Grades {grades}", "Integrated with Aakash"],
      description: "A fully residential CBSE programme for Grades {grades}, integrated with Aakash for IIT foundation training. Students learn for concepts, not memorised answers, and keep sport and campus life beside their studies.",
      font: "'Hanken Grotesk',sans-serif",
      colours: { header: "#151E34", accent: "#F41067", eyebrow: "#FFFFFF", button: "#D10D58", buttonText: "#FFFFFF", tile: "#FFF1F6", label: "#36444E" },
      logo: "assets/minds-logo.png",
      url: "montessori-indus.html#minds",
      cta: "Visit MINDS",
      timeline: { colour: "#FC850E", title: "MINDS", text: "A fully residential programme for Grades {grades}, integrated with Aakash Education." }
    },
    {
      id: "monte",
      name: "Monté International School",
      shortName: "Monté International",
      board: "Cambridge",
      eyebrowBoard: "Cambridge",
      grades: "K–12",
      type: "Semi-residential",
      students: 1500,
      location: ADDRESS,
      campusAcres: 9,
      established: 2016,
      tagline: "Help the child to help oneself",
      taglineImage: null,
      values: ["Empathy", "Respect", "Discipline"],
      description: "A co-educational, semi-residential Cambridge school on a {campusAcres}-acre green campus on NH 44, Pandipadu, with AI-integrated classrooms, science labs and strong sports facilities.",
      font: "'Hanken Grotesk',sans-serif",
      colours: { header: "#0C0F46", accent: "#F6CF39", eyebrow: "#F6CF39", button: "#0C0F46", buttonText: "#FFFFFF", tile: "#FFF9E8", label: "#0C0F46" },
      logo: "assets/monte-logo-card.png",
      url: "monte-international.html",
      cta: "Visit Monté",
      timeline: { colour: "#F20D0D", title: "Going international", text: "{name} brings the Cambridge curriculum to Kurnool." }
    }
  ];

  function fill(text, s) {
    return String(text).replace(/\{(\w+)\}/g, function (m, k) { return s[k] != null ? String(s[k]) : m; });
  }

  /* Display-ready copy of one school: placeholders filled, numbers formatted, labels composed. */
  function view(s) {
    var c = s.colours;
    return Object.assign({}, s, {
      studentsLabel: s.students.toLocaleString("en-US"),
      gradesLabel: /^\d/.test(s.grades) ? "Grades " + s.grades : s.grades,
      description: fill(s.description, s),
      valuesLine: s.values.map(function (v) { return fill(v, s); }).join(" · "),
      eyebrow: s.type + " · " + s.eyebrowBoard + " · Est. " + s.established,
      mapsUrl: s.mapsUrl || mapsSearch(s.name),
      mapsLabel: "Open " + s.name + " location in Google Maps (opens in a new tab)",
      footerLine: s.type + " · " + s.board + " · " + (/^\d/.test(s.grades) ? "Grades " + s.grades : s.grades) + " · Est. " + s.established,
      logoAlt: s.name + " logo",
      cardStyle: "--hf:" + s.font + ";--hd:" + c.header + ";--ac:" + c.accent + ";--eb:" + c.eyebrow + ";--tile:" + c.tile + ";--lab:" + c.label + ";--btn:" + c.button + ";--btn-ink:" + c.buttonText,
      headStyle: "color:" + c.header + ";--bar:" + c.accent,
      timeline: { colour: s.timeline.colour, title: fill(s.timeline.title, s), text: fill(s.timeline.text, s) }
    });
  }

  var api = { SCHOOLS: SCHOOLS, ADDRESS: ADDRESS, mapsSearch: mapsSearch, view: view, fill: fill };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KNE_SCHOOLS = api;
})(typeof window !== "undefined" ? window : this);
