# pelagica.io

The Pelagica website. Plain HTML and CSS, no build step, served by GitHub Pages from this repository (see `CNAME`).

## Pages

| Path | File |
|---|---|
| `/` | `index.html` |
| `/open-data/` | `open-data/index.html` |
| `/about/` | `about/index.html` |
| any missing page | `404.html` |

Shared styles are in `assets/site.css`, shared behaviour (theme toggle, mobile menu, scroll reveal) in `assets/site.js`, and the ground-truth map in `assets/map.js`. Header and footer are repeated in each page, so change all of them together.

## Preview locally

Links are root-relative (`/assets/...`), so open the site through a local server rather than by double-clicking the file:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Before you push

```bash
./scripts/check.sh
```

It fails if any `TODO` placeholder is still on a page or if a local link points at a file that does not exist. Placeholders are shown on the page with an amber dashed outline, so they are easy to spot in the preview too.

## Rules for content

- Every number on the site is either real and sourced, or labelled as an example.
- Name a partner only with a one-line description of what the partnership is, and with their permission to use their name or logo.
