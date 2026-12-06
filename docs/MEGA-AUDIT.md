# Final maintenance audit

Baseline: production commit `80c70be410fff9fe3a215cef0ce0eb2738ffc594`.
Scope: BP01/BP17/BP20, I02/I03/I06, F08/F13. Preserve all public content,
paths, layout, motion choreography, successful tool outputs, and Studio gates.
No new dependencies, network calls or telemetry. Changes target dead stylesheet
selectors, frame scheduling and observer lifecycle, bounded diagnostic output
and repeated data operations. The previous production commit remains the
rollback reference; do not promote an unvalidated candidate.

Release gates: lint, strict TypeScript including unused declarations, unit
regressions, both static export builds, exact desktop/mobile static screenshots
against the immutable current production version, Chromium functional/motion
and Studio review tests, Firefox/WebKit compatibility, dependency audit and
production smoke check. Screenshot parity does not establish dynamic parity;
the existing browser motion and interaction tests separately cover that.
User devices and hosting capacity are not guaranteed by these tests.
