# Editorial restoration — V1.1
This design supersedes D01–D10's green desk presentation per founder feedback on 4 December 2026. The D01–D10 records remain as historical evidence, not current design requirements.

- Baseline: pre-D01 commit `60eeb020`, restored in `398fdb7`.
- Reference: Table Tales recording 2026-11-23 212448, opening blue/ivory/gold composition, printed editorial typography, ivory section and blue closing scene. No reference logo, art, layout or assets copied.
- Scope: restore prior homepage, chapter navigation, pointer example, comparison slider, specimen flip, carousel, cover gallery and all existing workflow controls. Preserve six checkpoint shortcuts and nonvisual workbench accessibility changes from D01–D10. No change to engines, data contracts, gates, routes, CSP, canonical URLs, dependencies or accountless model.
- Colors: navy #103653; ivory #FFFDF7 and #F6F1E7; brass #DCB973; readable tinted diagnostic colors. Explicit light color scheme in all OS preferences; previous automatic dark theme removed.
- Typography: unchanged Latin Modern Roman 17 regular and 12 italic, served locally with upstream license and notice. Sans-serif and monospace remain for controls and numerical data; no external requests or font CDN.
- Risk: narrow heading wrapping, foreground contrast, font-loading failures and reduced-motion behavior. Existing 200-detail register remains intact.
- Verification: lint, typecheck, 106 unit assertions, static export checks, existing browser acceptance scenarios plus 1920×1080 dark/light parity and locally served font checks. The environment's single-process Chromium exits between contexts; failed context launches were retried as isolated runs. See release commit for results.
- Rollback: normal Git revert of restoration release; never rewrite history. Shopify import remains closed; local diagnostic validator and generic staging unchanged.
