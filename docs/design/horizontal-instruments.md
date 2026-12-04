# Horizontal instrument gallery
BP17/BP19, F08/F10/F13. Founder requests replacing the instrument carousel and controls with horizontal scrolling. Preserve headings and theme, 16 registry-derived direct links, original diagram artwork, all other pages and workflows. No dependencies or engine changes. Native horizontally scrollable rail with mouse wheel conversion only when hovered and space remains, mouse drag with activation suppression, native touch/trackpad scrolling, focusable direct links and keyboard navigation. Noninteractive progress indicator; no selection state, arrows, dots or open-selected button. Risks: scroll trapping at ends, accidental drag activation, clipped focus, missing records, 360px reflow, reduced-motion and no-JS use. Verify browser tests and rollback by ordinary Git revert.

## Verification
- Lint, exact TypeScript checks, 106 Vitest unit tests, production build and static export canonical/sitemap/security-header validation passed.
- All 25 Playwright browser scenarios passed individually with Chromium 158, including actual V1 migration/rollback and 100k-row acceptance.
- Gallery-specific evidence: 16 unique direct links; no buttons or selects; wheel, mouse drag, end boundary release, keyboard Home/End/Arrow, progress and direct navigation; 360, 390, 768, 1280 and 1920px without page overflow. Separate 390px CDP touch swipe moved the rail 304px without activating a link. Desktop/mobile visual review completed.
- No dependency, data processing, tracking, Shopify gate or other route changes.
