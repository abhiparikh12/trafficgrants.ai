# TrafficGrants.ai — Cohesive site update package (self-contained)

**For the website host: read this first.**

## What this package does

Updates every public HTML page on the site so they share the same top
navigation, brand colors (cream / navy / gold), and typography
(DM Serif Display + DM Sans). Every page now has the navigation bar
shown in the design reference: **About · Active Grants · Transportation
Funding · Caltrans LAPM · Tools (dropdown) · Grant Intelligence (dropdown)**.

**This package is fully self-contained.** Every HTML file has all its
CSS inlined. No external `assets/` folder is required for any page in
this package to render correctly.

**`platform.html` (the old hub) has been removed.** It contained stale
information about city dashboards that are no longer part of the site.
All "Hub" links from page footers have been removed too. The
`hub-gate.js` script has also been removed because nothing in the
package referenced it after `platform.html` was deleted.

## What's in this package

```
trafficgrants-cohesion-package/
├── README-DEPLOY.md                            ← this file
├── CHANGES.md                                  ← detailed changelog
├── index.html                                  ← homepage, fully self-contained
├── about.html
├── transportation-funding.html
├── caltrans_local_assistance_compliance.html
├── countermeasure-selectorv2.html
├── traffic-calming-program-tool.html
├── ATP_Application_Pathway.html                ← password-gated
├── atp-intelligence-module.html                ← password-gated
├── ss4a-intelligence-module.html               ← password-gated
├── hsip-intelligence-module.html               ← password-gated
├── intel-gate.js                               ← password gate (used by 4 pages above)
├── auth-gate.js                                ← per-city password gate (kept; used by cities/ pages on server)
└── sitemap.xml                                 ← refreshed
```

## Password gate on the 4 intelligence pages

These four pages are gated:

- `ATP_Application_Pathway.html`
- `atp-intelligence-module.html`
- `ss4a-intelligence-module.html`
- `hsip-intelligence-module.html`

**Password:** `Abhishek1950!!`

**Behavior:**
- A clean cream-themed modal asks for the password when the user opens any of the 4 pages.
- Once unlocked, the user can navigate between all 4 gated pages without re-entering the password (browser session). Closing the browser re-locks.
- The password is stored as a SHA-256 hash in `intel-gate.js`, not as plaintext. To rotate, run `echo -n 'newpassword' | shasum -a 256` and update `EXPECTED_SHA256_HEX` in `intel-gate.js` AND in the early-unlock inline `<script>` at the top of each gated page's `<head>`.
- This is a **deterrent-only** gate. Anyone with browser dev tools can bypass it. Don't put truly sensitive data behind it.

## How to deploy

```bash
# 1. Back up first (recommended)
cd /path/to/trafficgrants-repo
git checkout main
git checkout -b backup-before-cohesion-update
git checkout main

# 2. Copy every file from this package into the root of the repo,
#    overwriting existing files where they collide.
cp -v /path/to/trafficgrants-cohesion-package/*.html ./
cp -v /path/to/trafficgrants-cohesion-package/*.js   ./
cp -v /path/to/trafficgrants-cohesion-package/sitemap.xml ./

# 3. Delete the old platform.html and hub-gate.js (no longer needed)
rm -f platform.html hub-gate.js

# 4. Commit and deploy
git add -A
git commit -m "Unified top navigation, removed stale platform hub, fully self-contained pages"
git push origin main
```

## What this package does NOT include

A few items live elsewhere on the server and are not in this package:

- **`cities/` folder** — per-city dashboard and brief pages. Out of
  scope for this update. Leave in place on the server. The included
  `auth-gate.js` is used by these pages.
- **Other homepage variants** (`index-enterprise.html`,
  `index-ai-prism.html`, `index-ai-signal.html`) — leave in place if
  they exist.
- **The old `assets/` folder** — your top-level pages no longer
  depend on it. Safe to delete after verifying, or leave alone.
- **`site-disclaimer.js`** — old top-level pages used to load this.
  The new self-contained pages do not. Safe to delete or leave.
- **`platform.html` and `hub-gate.js`** — explicitly removed.
  Run `rm -f platform.html hub-gate.js` after deploying this package
  (see step 3 above).

## What changed page-by-page

| Page | Change |
|------|--------|
| `index.html` | Added unified site-header. Removed old four-link topbar. Removed the `hub-gate.js` loader and `tg-gated` classes (the cards now navigate directly to intel pages without a password prompt). Inlined all CSS so the page is fully self-contained. **Section order unchanged.** |
| `about.html` | Normalized header markup. Fixed dead `active-grants.html` link. |
| `transportation-funding.html` | Replaced site-header. Fixed dead link. Replaced broken site-footer. Removed Hub footer link. |
| `caltrans_local_assistance_compliance.html` | Replaced site-header. Fixed three dead links. **Fixed major CSS bug** (12 orphan `}` characters that were breaking dropdown rendering and hiding the nav). **Replaced navy `.app-header`** with cream theme, then **removed the redundant app-header bar entirely** — moved version pill and "What changed →" button into the breadcrumb row. Self-contained. |
| `countermeasure-selectorv2.html` | Replaced site-header. Fixed dead link. Replaced broken site-footer. Removed Hub footer link. |
| `traffic-calming-program-tool.html` | **Major:** removed sidebar+topbar shell, replaced with unified site-header. Removed all external script references. |
| `ATP_Application_Pathway.html` | Replaced site-header. Fixed two dead links. Replaced broken site-footer. Removed Hub footer link. |
| `atp-intelligence-module.html` | **Critical:** replaced wildly wrong navigation (`Platform / Programs / Insights`) with correct unified nav. Removed orphan closing divs. Replaced broken site-footer. Removed Hub footer link. |
| `ss4a-intelligence-module.html` | Replaced site-header. Removed orphan closing divs. Replaced broken site-footer. Removed Hub footer link. |
| `hsip-intelligence-module.html` | Replaced site-header. Replaced broken site-footer. Removed Hub footer link. |
| ~~`platform.html`~~ | **Removed.** Stale content (referenced city dashboards no longer on the site). All 7 pages that linked to it have had their "Hub" footer links removed. |
| ~~`hub-gate.js`~~ | **Removed.** Was loaded only by `platform.html` and `index.html`'s gated cards — no longer referenced after `platform.html` removal and `index.html` cleanup. |
| `sitemap.xml` | Added missing pages. Removed `platform.html` entry. |

## What did not change

- The order of sections on the homepage
- The order of items in the navigation
- The brand colors, fonts, or visual identity
- Page content (headlines, copy, grant program links, etc.)
- The `cities/` folder (not touched)
- `auth-gate.js` (kept — used by city pages)

## Verification checklist after deploy

Open `https://trafficgrants.ai/` in a fresh incognito window:

1. **Homepage renders correctly** — hero, "How it works," feature cards, Active Grants, full directory, Local Agency Tools, Intelligence Hub, signup, footer.
2. **Top nav** reads: `About · Active Grants · Transportation Funding · Caltrans LAPM · Tools ▾ · Grant Intelligence ▾` and is the same on every page.
3. **Click each nav item** — every link reaches a page (no 404s).
4. **No "Hub" link** in any page footer (removed along with platform.html).
5. **Active Grants link** scrolls to the open-grants section on the homepage from every page.
6. **Tools and Grant Intelligence dropdowns** open on hover and show the correct items. The currently-open tool/intel page is highlighted with the gold underline / cream background.
7. **`atp-intelligence-module.html`** has the correct nav.
8. **`caltrans_local_assistance_compliance.html`** — top nav is visible, blue app-header bar is gone, version pill + "What changed →" sit in the breadcrumb row, dropdown menus open correctly on hover (the orphan `}` CSS bug is fixed).
9. **Cream theme** is consistent across all pages.
10. **`/platform.html` returns 404** (file removed) — make sure no public-facing link still tries to reach it.

## Rollback

```bash
git revert HEAD
git push origin main
```
