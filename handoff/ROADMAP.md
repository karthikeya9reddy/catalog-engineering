# V1 implementation roadmap — free-first
Eight internal stages, one public release. Autonomously execute S01–S08, with small commits and stage reports. Stop affected work on blocking failures; continue independent work. No production launch authorized.

| Stage | Scope / blueprint IDs | Exit |
|---|---|---|
| S01 Foundation | static scaffold, ADR, contracts, CI, fixtures, worker/XLSX spike; begin BP20 | G0 |
| S02 Processing | BP01–03, BP07, BP20 | G1 |
| S03 Core | BP04–06, BP08–10, BP12 | G2 |
| S04 Workflows | BP11, BP13–16, BP23 (real-file accountless workspace) | G3 |
| S05 Shopify | BP21; adapter OFF until verified | G4 |
| S06 Tools/site | BP17, BP19, T01–T10 (T02 supported-profile diagnostics) | G5 |
| S07 Local lifecycle | BP18, BP22; reset, project isolation, recovery and privacy controls | G6 |
| S08 Readiness | BP24; integration, security, performance, static deploy/rollback review | G7 |

If no test-store access, develop BP21 against synthetic fixtures only; G4 remains blocked, adapter flag off; independent work continues. T02 must label unsupported profiles, no promise of Shopify acceptance. No live deployment, spending or provider setup. All coding and tests by Codex.
