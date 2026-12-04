# Stability and performance hardening — 2026-12-05

Founder explicitly requests normal document navigation, smoother interactive animation, code hygiene, security and regression validation, and deployment after checks. Existing V1 scope and all sixteen tools remain. No new dependency, network processing, paid feature, tracking, store write or Shopify import gate change.

## Scope and traceability
- F08/F13/BP17: remove obsolete route masks and page-load choreography. Preserve cursor-driven liquid hero, train, timeline, gallery, artwork and accessible normal scrolling. Speed up damped physics and stop hidden simulation. Batch pointer/nav reads and cancel stale scroll work.
- F06/F10/BP01/BP20: terminate workers on every settlement path, including malformed responses, cancellation, postMessage error, crash and a two-minute runaway ceiling. Reject empty XLSX header, count padded cells, verify local ZIP header against central directory and bound XML text.
- F07/F10/BP24: read-only CI token; concurrency and timeouts, production dependency audit, static export asset/link and ID checks, cross-browser smoke. Existing strict tool security gates remain.

Tests: existing full unit and Chromium suite; targeted malicious ZIP, worker lifetime, numerical latency, normal navigation and browser compatibility tests. Benchmark fixture already tests 100k combined rows. Exact results are CI evidence; this document does not claim success before validation.

Risks: cross-browser animation differences; parser intentionally rejects malformed archives and over-budget padded tables; 120s timeout may affect unusually slow devices. Rollback by reverting the release commit to prior tested production revision. Never force push. No unrelated CSS consolidation without visual/regression evidence. Independent security/accessibility/privacy review, real-device performance and million-user production capacity testing remain separate open gates; static hosting is not proof of a particular traffic capacity.

- BP17/BP20: public tool result pagination now derives each visible page's schema once; fields introduced by later rows are never hidden by first-page headers. CSV Inspector counts blanks in one pass without creating two temporary arrays per column. Added real-file comparison pagination regression.
