# V1.4 independent security review handoff

Status: **AWAITING INDEPENDENT HUMAN REVIEW**. This is a review checklist, not review evidence or approval. Founder authorization to proceed has been received; release remains blocked by the mandatory independent security review.

Candidate code: `9a41b60558a26d0d6e6f8b77be848ef42061f2f7` (code tree `92dc8cd110d718bae155ebc4fefbb332a574748e`); subsequent experiment commits document evidence only. Hosted validation: [run 47868051355](https://github.com/karthikeya9reddy/catalog-engineering/actions/runs/47868051355), successful, 35/35 steps. Local 98/98 acceptance expectations and 287/287 tests are documented in [M08](../M08-hardening.md) and [execution register](../verification/EXECUTION.csv). Visual baseline, feature-flag rollback and browser compatibility verified by CI. No claim of independent review, physical screen-reader testing, or universal merchant/platform compatibility.

## Review scope
- Inspect input boundaries: CSV/XLSX/schema/plan parsing, size and quota limits, hostile strings/links, formula rejection, serialization and error disclosure.
- Inspect worker isolation, cancellation, stale approvals, source/revision binding, identity ambiguity, exact monetary semantics, and explicit quality handoff. Confirm fail-closed behavior where evidence is incomplete.
- Inspect browser-local data lifecycle, outbound requests, local persistence opt-in, multi-tab interactions, and no merchant data in logs. Check production headers and dependency/lockfile evidence.
- Confirm only supported exports are enabled; prior separately verified Shopify cost-only adapter must remain gated. No direct store write or new paid infrastructure.
- Review the actual code diff and test evidence; run or reproduce relevant checks independently. Record findings and require correction/retest of unresolved blocking issues.

## Independent sign-off (to be completed by an actual human reviewer)
- Reviewer name / relationship or affiliation:
- Review date and exact candidate commit:
- Scope, methods, commands and evidence:
- Findings and severity / resolution:
- Decision: PASS / FAIL / BLOCKED:
- Explicit confirmation of independent review and release recommendation:

A completed, genuine review is required before promoting the approved candidate to main. After sign-off, recheck the branch and evidence, retain the previous deploy for rollback, enable only validated production flags, smoke-test the deployed routes and tools, and record the actual deploy outcome. Do not represent an AI self-audit or founder authorization alone as independent review.
