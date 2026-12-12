# CHANGES.md — TrafficGrants.ai Changelog

## December 12, 2026 — Visual Redesign, 50-Program Directory & CSV Award Explorers

- **Unified California Civic-Infrastructure Design System (`theme.css` + `bay.svg`)**:
  - Redesigned all 12 pages with a high-contrast Pacific Harbor Teal (`#0b3339` / `#10434a`), California Amber Gold (`#f4b752` / `#ffca70`), International Bridge Coral (`#e45a33`), and Cool Alabaster Paper (`#f3f6f5` / `#ffffff`) palette paired with `DM Sans` and tabular `JetBrains Mono`.
  - Created custom multi-layered California Bay suspension bridge, regional rail, zero-emission transit coach, and protected Class IV bikeway artwork (`bay.svg`).
  - Added unified responsive mobile drawer navigation (`#menuButton` / `#mainNav`) and harmonized `#tg-intel-gate-overlay` across every page.
- **Interactive 50-Program Grant Directory (`programs.js` + `desk.js` + `directory.html`)**:
  - Expanded verified grant database to **50 programs** (`13` Open, `3` Upcoming, `1` Milestone, `6` Awards Out, `11` Closed, `16` Formula/Reference), including **MTC P-TAP 27** (due Dec 18, 2026), **CA State Parks SPP Round 5** (due Dec 17, 2026), **FHWA Congestion Relief Program** (extended to Jan 19, 2027), **FTA Accelerating Innovative Mobility** (due Feb 9, 2027), **FHWA Great American Digital Corridors** (due Jan 25, 2027), and **NHTSA ITSE** (due Mar 1 / Sep 1, 2027).
  - Added explicit **Local Agency Open** filtering and applicant-eligibility scope tags (flagging State-DMV-only or pre-selected federal cooperative agreements), `America/Los_Angeles` automatic deadline expiration, days-left urgency badges, `localStorage` saved-grant shortlist (`tg-favorites`), one-click CSV view export, and an executive printable table (`directory.html`).
- **Grant Intelligence Module Upgrades (`awards.js`)**:
  - `atp-intelligence-module.html`: Added interactive **Cycle 8 Adopted Projects Explorer & CSV Download** covering all 25 adopted Statewide & Small Urban/Rural awards summing to exact **`$371,592,000`** (CTC Res. G-26-75, Dec 3, 2026).
  - `ss4a-intelligence-module.html`: Reconciled 5-year USDOT cumulative count to **`2,659` awards** (`511` FY22 + `620` FY23 + `710` FY24 + `521` FY25 + `297` FY26) and added interactive **FY2026 California Awards Explorer & CSV Download** (`12` awards, **`$31,669,256`**).
  - Reconciled **CalSTA TIRCP Cycle 8** (Nov 10, 2026) to **`$549,399,000`** in Cycle 8 awards plus **`$650,000,000`** in multi-year funding agreements across 19 projects.

---

## Prior Structural Unification Summary

This package brings every public TrafficGrants.ai page in line with one
unified design: same top navigation, same brand colors, same typography,
all CSS inlined so each page is self-contained.

A handful of additional structural bugs were uncovered and fixed during
the work — see "Issues found" below.

## Issues found in the original site

A full audit of all 11 HTML pages found these problems:

### 1. Three different navigation patterns
- 7 pages had the right nav (`<header class="site-header">`).
- `atp-intelligence-module.html` had completely wrong links
  (Platform / Programs / Insights / About — none of those pages exist).
- `index.html`, `traffic-calming-program-tool.html`, and `platform.html`
  used a different sidebar+topbar shell.

### 2. Dead `active-grants.html` links on every page
14 broken links across 7 pages. "Active Grants" is a section *inside*
`index.html` (`#active-grants`), not a separate file.

### 3. Mixed color systems on one page
`traffic-calming-program-tool.html` still had the old dark-theme tokens
even though the inventory claimed it was light-theme.

### 4. Pre-existing structural HTML bugs
`atp-intelligence-module.html` and `ss4a-intelligence-module.html` had
3 orphan closing `</div>` tags each at the end. A "site-footer" with
dead links to `/programs`, `/insights`, `/about`, `/contact` appeared
on six pages.

### 5. Hidden CSS corruption on the LAPM page
`caltrans_local_assistance_compliance.html` had **12 orphan `}`
characters** scattered through its inline CSS. These were breaking CSS
parsing in browsers — the most visible symptom was that the dropdown
menus rendered as expanded vertical bulleted lists instead of as proper
hover-reveal dropdowns. The same corruption had also leaked
`.site-header { display:none }` outside its `@media print` block,
silently hiding the unified site nav on the page.

### 6. Hidden deployment fragility
`index.html`, `platform.html`, and `traffic-calming-program-tool.html`
referenced external CSS/JS files that were not in the source bundle.
Made them all self-contained with inlined CSS.

### 7. Stale hub page
`platform.html` referenced city dashboards that have been removed
from the site. The user requested its removal.

## Per-page changelog

#### `index.html`
- Added unified site-header at the very top of `<body>`.
- Removed the old four-link topbar (Active Grants / Tools / Intelligence / Open Hub).
- Removed `hub-gate.js` loader script and the `data-tg-hub-gate="platform"` attribute on `<html>`.
- Removed `tg-gated` class from the 3 intelligence-module cards
  (those cards now navigate directly to the intel pages without prompting
  for a password — consistent with how the nav links work).
- Inlined ~600 lines of cream-theme CSS covering hero with grid background
  and dashboard preview, how-it-works steps, three feature cards,
  Active Grants section with filter buttons and grant cards, full directory
  with category sections, Local Agency Tools and Intelligence Hub module
  cards, signup form, footer, and responsive breakpoints.
- Removed all external CSS and JS references (no longer depends on
  `assets/css/index-home.css`, `assets/css/tg-theme.css`, `assets/js/*`,
  `site-disclaimer.js`).
- **Section order, IDs, and content are unchanged.**

#### `about.html`
- Normalized header markup from `<header>` + `.header-inner` + `.logo`
  to canonical `<header class="site-header">` + `.site-header-inner` +
  `.site-logo`.
- Fixed dead `active-grants.html` link.

#### `transportation-funding.html`, `countermeasure-selectorv2.html`, `ATP_Application_Pathway.html`, `ss4a-intelligence-module.html`, `hsip-intelligence-module.html`
- Replaced existing site-header block with the canonical version.
- Active state set on the appropriate link/dropdown.
- Dead `active-grants.html` links fixed.
- Replaced the broken site-footer (which had dead links to `/programs`,
  `/about`, `/contact`) with a clean unified footer.
- "Hub" footer link removed (platform.html no longer exists).

#### `caltrans_local_assistance_compliance.html`
- Site-header replaced. Three dead `active-grants.html` links fixed.
- **CSS bug fix #1:** removed the leaked
  `.site-header, .tab-bar, .site-footer { display:none }` rule that
  had escaped its `@media print` block. The site nav is now visible
  on this page in normal browsing.
- **CSS bug fix #2:** removed all 12 orphan `}` characters scattered
  through the inline CSS. These had been breaking CSS parsing —
  most visibly, the dropdown menus were rendering as expanded vertical
  bulleted lists. Now they hover-reveal correctly.
- **Style consistency:** the LAPM tool's internal `<header class="app-header">`
  was solid navy with white text. First step rewrote it to use the cream
  surface; second step **removed it entirely** because the title was
  redundant with the page-hero. The two functional elements
  (`#version-indicator` populated by JS, and the `#open-changes` button
  that opens the change-log modal) were moved into the breadcrumb row.
- Removed last external CSS reference. Page is now fully self-contained.

#### `traffic-calming-program-tool.html`
- Removed the old `<div class="tg-index-root app-shell">` + sidebar +
  `.main` + `.topbar` shell.
- Wrapped the tool's existing inner structure in a simple `.tg-tool-shell`
  flex container.
- Inlined the unified site-header CSS.
- Removed the `initTgSiteShell(...)` script call and references to
  `assets/js/site-sidebar.js`, `assets/js/site-theme.js`,
  `assets/js/tg-theme-boot.js`, `site-disclaimer.js`.

#### `atp-intelligence-module.html`
- Removed the wildly wrong nav (Platform / Programs / Insights / About)
  and replaced with the canonical site-header.
- Marked "ATP Intelligence Module" as active inside the Grant
  Intelligence dropdown.
- Removed 3 orphan closing `</div>` tags at the end of the page.
- Replaced broken site-footer with the clean unified footer.
- "Hub" footer link removed.

#### `ss4a-intelligence-module.html`, `hsip-intelligence-module.html`
- Replaced existing site-header. Removed orphan closing divs.
- Replaced broken site-footer. "Hub" footer link removed.

#### `platform.html` — REMOVED
- The page contained stale content (city dashboards no longer on the
  site). All 7 pages that linked to it have had their "Hub" footer
  link removed. The page is no longer in the package.

#### `hub-gate.js` — REMOVED
- After `platform.html` was removed and the homepage's `tg-gated`
  scaffolding was cleaned up, no page in the package referenced
  `hub-gate.js`. Removed from the package.

#### `intel-gate.js` — NEW
- Fresh password gate built specifically for the four pages the user
  wanted protected: `ATP_Application_Pathway.html`,
  `atp-intelligence-module.html`, `ss4a-intelligence-module.html`,
  `hsip-intelligence-module.html`.
- Uses Web Crypto API (`crypto.subtle.digest`) to SHA-256 the entered
  password on submit and compare against the stored hash. Password
  is **never stored as plaintext** in source.
- Once unlocked, persists across the four pages via `sessionStorage`
  (same browser session). Closing the browser re-locks.
- The overlay is a clean cream-themed modal matching the site brand:
  TrafficGrants logo, eyebrow line, "Password required" heading,
  password input with focus styling, error message slot, "Unlock"
  button, and a "← Back to TrafficGrants.ai" link.
- An inline early-unlock script in each gated page's `<head>` removes
  the `data-tg-intel-gate` attribute before paint if the user is
  already unlocked — avoiding any flash of the overlay on return
  visits.
- An inline `<style>` block in each gated page hides body content
  while locked (via `html[data-tg-intel-gate] body > *:not(#tg-intel-gate-overlay)`)
  so partial content can never leak before the overlay appears.

#### `auth-gate.js` — KEPT
- Still used by `cities/` pages on the server (which are NOT part of
  this package). Leave in place.

#### `sitemap.xml`
- Added URLs for: `about.html`, `caltrans_local_assistance_compliance.html`,
  `countermeasure-selectorv2.html`, `traffic-calming-program-tool.html`,
  `ATP_Application_Pathway.html`.
- Removed URL for `platform.html` (page deleted).
- Removed URLs for `index-enterprise.html`, `index-ai-prism.html`,
  `index-ai-signal.html` (these may exist on the server but aren't in
  this package; restore if they do).

## Brand color tokens (consistent on every page)

```css
:root {
  --navy: #003F7F;     /* primary brand */
  --gold: #FFC72C;     /* accent */
  --bg:   #faf8f3;     /* warm cream paper */
  --paper:#ffffff;
  --ink:  #142037;     /* primary text */
  --ink-soft: #3b4a66; /* secondary, nav links */
  --muted:#7a8497;
  --rule: #e8e2d1;     /* warm divider */
}
```

## Active state map

| Page | Active item in nav |
|------|--------------------|
| `index.html` | (none — home page) |
| `about.html` | About |
| `transportation-funding.html` | Transportation Funding |
| `caltrans_local_assistance_compliance.html` | Caltrans LAPM |
| `countermeasure-selectorv2.html` | Tools ▾ → Countermeasure Selector |
| `traffic-calming-program-tool.html` | Tools ▾ → Traffic Calming |
| `ATP_Application_Pathway.html` | Grant Intelligence ▾ → ATP Application Pathway |
| `atp-intelligence-module.html` | Grant Intelligence ▾ → ATP Intelligence Module |
| `ss4a-intelligence-module.html` | Grant Intelligence ▾ → SS4A Intelligence Module |
| `hsip-intelligence-module.html` | Grant Intelligence ▾ → HSIP Intelligence Module |
