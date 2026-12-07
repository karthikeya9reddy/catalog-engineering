# MBP10 — Migration rehearsal
Stage: M05
Implementation: Two explicit snapshots or structural one-file mode. Exact agreed namespace; distinguish ambiguity/incompleteness.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP10-AC01: Fixture without confirmed shared key namespace → No cross-store match.
- MBP10-AC02: 001 vs 1 → Distinct matched records; 001 +1 USD delta, 1 identical.
- MBP10-AC03: A02 differing currencies → Matched incomplete; no price comparison/currency conversion.
- MBP10-AC04: A03 source-only and A99 destination-only → Snapshot-only statuses, no create/delete recommendation.
- MBP10-AC05: DUP duplicated in source → Ambiguous, all 3 participant rows identified.
- MBP10-AC06: One file mode → Field coverage only, no destination existence claims.
- MBP10-AC07: Missing compared field → Unknown rather than inferred equality/difference.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
