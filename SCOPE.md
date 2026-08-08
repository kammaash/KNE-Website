# Scope — `Monte-Website` branch

This branch is the working area for **Monté International School** only. It carries the
full site so cross-links resolve and pages stay previewable, but edits here are limited
to the Monté surface.

## In scope

| File | Notes |
| --- | --- |
| `monte-international.html` | Monté International School — main page |
| `monte-subpage.html` | Monté detail pages (hash-routed: `#core-values`, `#igcse`, `#library`, …) |
| `assets/monte-logo.png` | Monté mark, also the favicon for both pages above |
| `assets/monte-logo-light.png` | Light-background variant |

## Out of scope

| File | Why |
| --- | --- |
| `index.html` | Montessori Group parent landing |
| `montessori-indus.html` | Montessori Indus (residential, incl. `#minds`) |
| `assets/group-logo.png` | Group mark, used by the two pages above |
| `CNAME` | Points at the group domain (`kneducationalsociety.net`) |

These files are present so the Monté pages' outbound links (`index.html`,
`montessori-indus.html`, `montessori-indus.html#minds`) don't break during local preview.
Leave them as they are; changes to them belong on `main`.

## Shared runtime

`support.js` and `cursor.js` are generated runtimes shared by all four pages —
`support.js` is built from `dc-runtime/src/*.ts` and carries no school-specific data.
They are editable, but any change affects the group and Indus pages too, so treat it as a
cross-cutting decision rather than a Monté-local one.

## Merging back

Keep commits on this branch confined to the in-scope files. A merge into `main` should
then touch nothing the group pages depend on.
