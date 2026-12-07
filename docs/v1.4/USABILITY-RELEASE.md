# V1.4 usability hardening (no V1.5 functionality)

Scope: V1.4 M01 merchant entry, M02 source mapping, M03–M05 diagnostics/migration, M06 safe workspace handoff, M07 local configuration and M08 verification; inherited V1–V1.3 quick tools, guard, quality and workflow navigation. Preserve existing engines, routes, flags, landing page and animation. No dependencies, tracking, new persistence, or platform compatibility claims.

Plan: task finder in existing directory, per-tool inputs and result actions, plain-language readiness guidance, links to existing local configuration and assistance, permanent future-release rule, automated journey regression. Risks: clutter, hidden required inputs, stale or misleading guidance, incorrect links, migration semantics, visual regression. Keep essential controls visible; disclosures are optional only. Existing raw evidence, confirmations and safety gates remain intact. Rollback: revert this isolated experiment commit, retaining previous production deployment.

## Verification
- Local Node v24.22.3: lint passed; typecheck passed; Vitest 289/289 (36 files), all inherited tests retained; all-flags build passed; static export checked 25 HTML files, 16 tools, canonical URLs, assets, links, unique IDs, no intro markup, Studio noindex and security headers.
- Local Playwright launcher could not start Chromium: /usr/bin/chromium exists as wrapper but /usr/lib/chromium/chromium is missing. No browser journey pass claimed. New automated browser journeys are added to hosted Validate after the V1.4 flagged build. Hosted results to be checked.
- Human usability timing, independent completion and comprehension targets are unmeasured. Do not represent this candidate as verified hassle-free or promote it while mandatory applicable release gates remain open.
- Existing merchant data processing and handoff contracts unchanged. No package or dependency changes, no new network calls, no changes to homepage component, animation assets, styles or geometry; shared footer version follows readiness flag.
