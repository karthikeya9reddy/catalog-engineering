# Combined V1.1 / V1.2 independent release review
This checklist is for an independent human reviewer, not a declaration of security certification. The founder has conditionally authorized release after the required audit; review sign-off must refer to the exact tested code commit/approved release candidate. Do not include real merchant data or credentials in review artifacts.

## Required reviewer checks
- [ ] Review untrusted CSV, XLSX/ZIP and JSON parsing bounds and failure behavior. Confirm no formula execution, script evaluation, remote recipe references or prototype-pollution pathways.
- [ ] Review exact identity matching, explicit crosswalk consent and stale digest/approval checks. Verify mandatory Guard rules cannot be bypassed using a workflow recipe, history record, custom suite, conflict/batch decision or staging request.
- [ ] Review protected fields and staging semantics: no retail price, inventory, product creation/deletion or store writes. Shopify import must remain disabled without the separate approved disposable-store round trip.
- [ ] Verify browser-local processing, network interception evidence, absence of credentials/telemetry, static CSP/headers and production dependency audit. Check risks of same-origin scripts and local shared-device storage; do not certify confidentiality solely from automated tests.
- [ ] Review history/configuration opt-in, import validation, capacity and transaction rollback, scoped clear and cross-tab lifecycle. Confirm old builds preserve readable settings and separate history/config namespaces.
- [ ] Review remaining limits and test evidence, visual/accessibility regressions and rollback to immutable prior deployment. Investigate any mandatory failure, document its disposition, and retest changed code.
- [ ] Record reviewer identity or accountable review reference, reviewed commit SHA, date, findings/severity, remediation evidence and explicit approval or rejection. Do not mark passed on behalf of the reviewer.

## Release sequence upon verified approval
1. Confirm only the persistent `experiment` and `main` branches exist remotely. Record main's exact current commit and existing production deployment.
2. Confirm CI success and independent sign-off for the candidate; enable Workflow Studio only in the approved production build (all Shopify import features remain disabled).
3. Test that production-mode flag configuration, static export, headers, public routes, V1.1 optional Intelligence and V1.2 Studio all operate together. Promote only the exact verified candidate to `main` through a non-force fast-forward.
4. Verify the hosting provider has completed the deployment of that exact commit. Smoke-test homepage/cinematic hero, scrollbar, all 16 public tools, Studio, local sample reconciliation and generic staging without real merchant data.
5. If any mandatory check fails, keep or restore the prior immutable deployment and document the incident. Do not rewrite Git history or silently delete configuration.
