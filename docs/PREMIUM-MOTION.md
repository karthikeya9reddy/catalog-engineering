# Catalog Engineering · premium motion review (2026-12-03)

## Scope and release

F08 / BP01–04 / BP17–18 / BP21, T02. Original Catalog Engineering design, not AuraCalc. All 18 supplied recordings were reviewed through representative frame sequences; source typography, websites, images and code were not reproduced. The requested 200 distinct effects are not delivered: the following is an implemented, bounded motion system, not an inflated feature count.

| Requested motif | Implementation |
|---|---|
| Liquid cursor reveal | Advected, enlarged, fading radial masks reveal an independently generated wirefield. Fluid-like rather than a full Navier–Stokes solver. |
| 3D page fly-through | Scroll-linked perspective data-plane geometry; actual content and navigation remain stable. |
| Object momentum | Three spring-damped field chips react to pointer enter and activation, settle, and change state color. |
| Particle disintegration | WebGL original rectangular data prism, up to 150,000 particles, 24,000 for smaller/lower-capacity devices, CSS fallback. Pointer-local scattering, rotation, reassembly. |
| Genie scroll | Scroll-velocity-based illustration pinch and decay; entry assembly on supporting browsers. |
| 3D product flip | Original two-faced synthetic cost specimen; scroll-tilted entrance and manually controlled 180-degree flip revealing a new label, value and status. |
| Hyperspace tunnel | Five reversible data planes; speed alters perspective lines, depth, pitch and scale. |
| Click path reveal | Explicit full-art reveal from thin line to rectangle, reversible; navigation and semantic content remain exposed. |
| Cylinder carousel | Ten CSS 3D instrument cards; wrapped navigation, direct selection, keyboard and touch swipe. |
| Agentic build | Five illustrative cursor labels progress with scene; no agent/workflow claims, no AI requests. |

Additional interactions: staggered matrix rows, section headline registration, layered card assembly/hover, directional CTA affordances, nav underline, focus feedback, button spring, form focus borders, tool-card underline, stage selection, result metric and table entrance, sticky desktop workflow navigation, dark media theme and reduced-motion controls. Original synthetic artifacts, no external media, no new dependencies.

## Implementation and controls

- `src/components/motion`: independent client islands, deterministic geometry, shader resource disposal, pointer event subscriptions, visibility / viewport tracking, capped canvas dimensions and point budget, demand-driven animation frames, reduced-motion fallbacks.
- `src/app/premium.css`: typography, original palette, accessible focus, motion timelines with feature detection, responsive layout, dark theme. No essential affordance relies on animation.
- `src/engine/shopify.ts`: conservative read-only diagnostic accepts current and legacy simple Shopify headings; identifies mixed headers, blank fields, incomplete/duplicate option tuples, duplicate SKU, malformed costs and XLSX substitution. Complex product layouts remain unsupported. No import file, API, store credentials, store writes, billing or adapter change.
- No external network, catalog file data access or persistence in the motion layer. Staging calculation and fresh-approval gate unchanged. No dependency or lockfile changes.
- Shopify import gate remains closed per founder decision. Production site remains development preview; independent human privacy/security/legal review outstanding.
- Rollback: revert the two release commits; Cloudflare Pages can restore prior deployment. Keep Shopify gate closed.

## Validation

Node 24 toolchain, Next.js 16.5.0. ESLint, strict TypeScript, 28 unit/integration tests, static build (21 generated pages), export audit (15 canonical public URLs, 10 tools, internal links, sitemap, private Studio noindex and security headers), npm production audit (0 reported vulnerabilities). Chromium browser: four passing scenarios, individually run in local constrained browser environment: synthetic Studio/stale approval, all tools/SEO/mobile, premium motion/cursor/scroll forward-back/flip/carousel/keyboard/reduced motion and no external requests/errors, Shopify diagnostic/dark/mobile. Screenshot captures reviewed. Physical device GPU battery/FPS, Safari/Firefox, independent penetration/accessibility/privacy review and Shopify test-store import not verified. Zero audit findings is not a security guarantee.

Approval: founder expressly approved push and deployment to current Cloudflare Pages, and specifically requested that Shopify validator remain on and import closed.

2026-12-03 follow-up: founder requested removal of Particle Prism and Reveal Mapping controls. Homepage now always shows passive liquid cursor reveal, with no visualization switch, full-art reveal button or WebGL canvas. Original particle source and geometry tests remain in the repository for optional future reuse; they are not imported by the homepage. All other published motion and Shopify gates are unchanged.

2026-12-03 usability refinement: a multi-accent palette, four direct homepage task shortcuts, searchable/category-filtered directory, three-stage tool guidance, ten local synthetic examples, and Studio workflow navigation. All 38 engine tests, lint, strict TypeScript, static build/export audit and six Chromium browser scenarios passed, including all ten examples, actual file upload, mobile, dark mode, reduced motion, analytics isolation and Shopify gate regression. Desktop and mobile captures reviewed. No additional dependency or processing-data telemetry; existing animation controls remain removed. Revert this UI commit to restore the preceding visual theme.

## Craft refinement (2026-12-03)

Builds on the previously reviewed recording motifs without reproducing another site's interface or assets. Layered mint/violet canvas background, scroll-linked orbit and light sweep, sticky desktop reading-progress rail, restrained staggered entrances, pointer-local card spotlight and icon spring, tactile button states, stronger 3D surfaces and typography. The existing reversible tunnel, liquid reveal, momentum chips, genie illustration pinch, specimen flip and cylinder carousel are preserved. Removed Particle Prism/Reveal Mapping controls remain absent. Only decorative elements move with scroll; forms and result targets remain stable. Shared motion cancels on preference change, hidden document or unmount; pointer lighting is delegated and frame-bounded, scroll pinch is viewport-gated. The static full-document link boundary remains mandatory for processing isolation.

All 16 routes audited at 360px light, 1440px light and 640px dark (48 route/viewport checks). Six representative core semantic color pairs per theme meet 4.5:1; lowest checked pair 6.61:1. Representative desktop, mobile, dark, information page, Studio and active motion screenshots visually reviewed; fixed mobile headline wrapping, arrow rendering and Studio upload spacing. This is not a full WCAG certification or physical-device performance benchmark. No new dependencies and no engine, export, telemetry or indexing changes. Node 24.22.3; lint, typecheck, 38 unit/integration tests, build, static export audit, seven independently run Chromium scenarios passed. Production npm audit reported zero vulnerabilities. Safari/Firefox, field performance, independent accessibility/privacy/security review and Shopify import test store remain unverified. Roll back by reverting the craft commit.

## Market visual system (2026-12-04 IST)

Founder rejected the glow-led visual palette. Replaced it with a coherent, original ink/paper system: navy `#152b3a`, warm paper `#f4f2ed`, cream `#f8f3e5`, action cobalt `#204eaa`, and stage ochre `#e6bc68`. Adapted principles documented in the recovered 18-recording research report: Table Tales' grounded navy/blue/ochre and cream, Lusion's dark-to-light editorial staging, Sidejob's ruled index, Butter's close pairing of controls and examples. The report was consulted; raw videos were not rewatched in this revision. No external source assets or exact site layout reproduced.

- Dark editorial hero with an illustrative synthetic matrix; accessible direct Studio and tool links, four popular tasks, and discrete section labels.
- Compact ruled two-column utility index, solid inputs and controls, explicit navigation and category labels, consistent typography and reduced radii. Responsive single-column directory and stacked Studio.
- Removed the superseded colorful stylesheet and pointer glow logic. Solid surfaces and meaningful color roles, not ambient glows or glossy gradients. Motion retained in bounded illustration scenes, with still forms and textual content.
- Eight semantic contrast pairs in both themes meet 4.5:1, including cream/navy (13.17:1), ochre/navy (8.17:1) and white/cobalt (7.69:1) in light theme. Verified directory label/action non-overlap.
- Lint, strict typecheck, 38 engine tests, static build (21 pages), export check (15 canonical public URLs, 10 tools, links, sitemap and Studio noindex/headers), seven Chromium scenarios passed independently. 48 route/viewport checks; no unexpected network requests or page errors in the audited scenarios. Desktop, mobile, dark, Studio, tool and privacy screenshots reviewed.
- No dependencies, domain logic, analytics boundary, SEO routing or Shopify release gate changed. Remaining physical-device, independent human review and test-store gates unchanged. Roll back by reverting this visual-system commit.

## Reference interaction program (2026-12-04 IST)
See [the 200-detail reference ledger](REFERENCE-DETAILS.md). Inspected representative decoded frames from all 18 original recordings and the existing research notes. Implemented the original feature adaptations across editorial text registration, CTA/hover states, framed scenes, stable selected-row previews, chapter navigation, scroll tracing, form and data presentation, Studio and informational pages. Additional scene-level changes include decorative-only pointer parallax and a native full-document route mask transition; full document navigation is mandatory for CSP isolation. No source artwork/code copied, no dependence on external visual assets, no dependencies or domain logic changes. Existing Shopify validator remains diagnostic only and removed visualization switches remain absent.
