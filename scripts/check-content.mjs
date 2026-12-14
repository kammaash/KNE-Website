#!/usr/bin/env node
/*
 * Content consistency check.   npm run check-content            (trust site: index.html + data)
 *                              npm run check-content -- --all   (also the individual school pages)
 *
 * Scans visible text (text nodes, alt/title/aria-label/placeholder/label/meta content) and the
 * prose strings in scripts, and reports:
 *   1. grade ranges written with a hyphen (or spaced dash) instead of an en dash
 *   2. "residential" not preceded by "Fully" / "Semi-" (school names excepted)
 *   3. "Monte" without the accent
 *   4. school facts (students, grades, years, acres) typed into the HTML instead of data/schools.js
 *   5. American spellings (color, program, center …)
 * Exit code 1 when anything is found.
 */
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const { SCHOOLS, fill } = require(join(ROOT, "data/schools.js"));

const ALL = process.argv.includes("--all");
const PAGES = ["index.html"].concat(ALL ? ["montessori-indus.html", "monte-international.html", "monte-subpage.html"] : []);
const DATA = ["data/schools.js"];

/* ---------- facts that may only live in data/schools.js ---------- */
const factRules = [];
for (const s of SCHOOLS) {
  const who = s.shortName;
  factRules.push({ re: new RegExp("\\b" + s.students.toLocaleString("en-US") + "\\b"), what: `${who} student count` });
  factRules.push({ re: new RegExp("\\b" + s.students + "\\b"), what: `${who} student count` });
  factRules.push({ re: new RegExp("(^|[^\\w–-])" + s.grades.replace("–", "[–-]") + "(?![\\w–-])"), what: `${who} grades` });
  factRules.push({ re: new RegExp("\\b" + s.established + "\\b"), what: `${who} founding year` });
  if (s.campusAcres) factRules.push({ re: new RegExp("\\b" + s.campusAcres + "(-acre|\\s+(green\\s+)?acres)\\b", "i"), what: `${who} campus size` });
}
factRules.push({ re: /\bGrades?\s+\d+\s+to\s+\d+\b/i, what: "grade range in words" });

/* ---------- wording rules (apply to page text and data strings) ---------- */
const NAME_WITH_RESIDENTIAL = /Indus\s+Residential\s+School/g;
const wordingRules = [
  { re: /(?<![\w-])(K|\d{1,2})\s*-\s*(\d{1,2})(?![\w-])/g, msg: "grade range with a hyphen — use an en dash (K–10)" },
  { re: /(?<![\w-])(K|\d{1,2})(\s+–\s*|\s*–\s+)(\d{1,2})(?![\w-])/g, msg: "grade range with spaces around the en dash" },
  { re: /\bresidential\b/gi, msg: '"residential" on its own — use "Fully residential", "Semi-residential" or "Day school"',
    skip: (t, i) => /(fully\s+|semi-)$/i.test(t.slice(Math.max(0, i - 8), i)) },
  { re: /(?<![\w\/.-])Monte(?![\wé́-])/g, msg: '"Monte" without the accent — write "Monté"' },
  { re: /\b(colou?rs?|colored|coloring|programs?|programmed|centers?|centered|organization|organize[ds]?|behavior|favorite|honor)\b/gi,
    msg: "American spelling", only: (w) => /^(color|colors|colored|coloring|program|programs|center|centers|centered|organization|organize|organized|organizes|behavior|favorite|honor)$/i.test(w) },
];

/* ---------- text extraction ---------- */
function lineOf(src, idx) { return src.slice(0, idx).split("\n").length; }

function htmlTexts(src) {
  const out = [];
  const blank = (s, from, to) => s.slice(0, from) + s.slice(from, to).replace(/[^\n]/g, " ") + s.slice(to);
  let work = src;
  // style blocks and svg drawings are never prose
  for (const re of [/<style[\s\S]*?<\/style>/gi, /<svg[\s\S]*?<\/svg>/gi, /<!--[\s\S]*?-->/g]) {
    work = work.replace(re, (m) => m.replace(/[^\n]/g, " "));
  }
  // scripts: keep prose-like string literals only
  work = work.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (m, attrs, body, off) => {
    const bodyOff = off + m.indexOf(body);
    const isJson = /ld\+json/.test(attrs);
    const strRe = isJson ? /"((?:[^"\\]|\\.)*)"/g : /(["'`])((?:(?!\1)[^\\\n]|\\.)*)\1/g;
    let k;
    while ((k = strRe.exec(body))) {
      const str = isJson ? k[1] : k[2];
      if (/\s/.test(str) && /^[\p{L}\p{N} ,.'’"“”—–·+&()!?:%\/-]+$/u.test(str) && !/[;{}<>=]/.test(str) && /[a-z]{3}/i.test(str) && !/\b(ease|linear|cubic-bezier)\b|\d(px|ms|s|em|rem|%)\b/.test(str)) {
        out.push({ text: str, line: lineOf(src, bodyOff + k.index), where: "script string" });
      }
    }
    return m.replace(/[^\n]/g, " ");
  });
  // attributes people read
  const attrRe = /\b(alt|title|aria-label|placeholder|label|content)\s*=\s*"([^"]*)"/gi;
  let a;
  while ((a = attrRe.exec(work))) {
    if (a[1].toLowerCase() === "content" && !/\s/.test(a[2])) continue;   // meta tokens like "width=device-width"
    out.push({ text: a[2], line: lineOf(src, a.index), where: a[1] });
  }
  // text between tags
  const tagRe = />([^<]+)</g;
  let t;
  while ((t = tagRe.exec(work))) {
    const text = t[1].replace(/\{\{[\s\S]*?\}\}/g, " ");
    if (text.trim()) out.push({ text, line: lineOf(src, t.index), where: "text" });
  }
  return out;
}

function dataTexts(src) {
  const out = [];
  const re = /"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(src))) {
    const str = m[1];
    if (/\s/.test(str) && /[a-z]{3}/i.test(str) && !/^[\w-]+\s*\(/.test(str)) out.push({ text: str, line: lineOf(src, m.index), where: "data string" });
  }
  // filled descriptions, so wording is checked on what visitors read
  for (const s of SCHOOLS) {
    for (const field of ["description"]) out.push({ text: fill(s[field], s), line: 0, where: `${s.id}.${field} (filled)` });
    out.push({ text: fill(s.timeline.text, s), line: 0, where: `${s.id}.timeline.text (filled)` });
  }
  return out;
}

/* ---------- run ---------- */
const problems = [];
function check(file, texts, isData) {
  for (const { text, line, where } of texts) {
    const prose = text.replace(NAME_WITH_RESIDENTIAL, "Indus School");   // the school's own name is allowed
    for (const r of wordingRules) {
      r.re.lastIndex = 0;
      let m;
      while ((m = r.re.exec(prose))) {
        if (r.skip && r.skip(prose, m.index)) continue;
        if (r.only && !r.only(m[0])) continue;
        problems.push({ file, line, where, msg: r.msg, found: m[0], context: text.trim().slice(0, 90) });
      }
    }
    if (!isData) {
      for (const f of factRules) {
        if (f.re.test(text)) problems.push({ file, line, where, msg: `hard-coded ${f.what} — render it from data/schools.js`, found: (text.match(f.re) || [""])[0].trim(), context: text.trim().slice(0, 90) });
      }
    }
  }
}

for (const f of PAGES) {
  const p = join(ROOT, f);
  if (existsSync(p)) check(f, htmlTexts(readFileSync(p, "utf8")), false);
}
for (const f of DATA) check(f, dataTexts(readFileSync(join(ROOT, f), "utf8")), true);

if (!problems.length) {
  console.log(`✓ content check passed (${PAGES.concat(DATA).join(", ")})`);
  process.exit(0);
}
const byFile = {};
for (const p of problems) (byFile[p.file] ||= []).push(p);
for (const [file, list] of Object.entries(byFile)) {
  console.log(`\n${file}  (${list.length})`);
  for (const p of list) console.log(`  ${p.line ? "line " + p.line : p.where}: ${p.msg}\n      found "${p.found}" in: ${p.context}`);
}
console.log(`\n✗ ${problems.length} issue(s)`);
process.exit(1);
