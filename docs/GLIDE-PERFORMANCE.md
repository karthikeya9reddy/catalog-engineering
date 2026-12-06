# Native glide hardening (BP17; F08/F13; V1)

Scope: public homepage decorative motion, native scrollbar, and regression tests. No catalog engine, workflow, data/security policy, routing, or visual assets change. No new dependencies. Preserve native scrolling, responsive layout, reversible scenes, reduced motion and the existing palette.

Stage plan:
- Share a demand-driven frame clock across controllers; deduplicate scrollbar writes.
- Replace the ScrollTrigger decorative scrub with bounded, reversible native scroll progress; preserve scene ranges, cubic card easing, static fallback and desktop train.
- Isolate the price-scene color updates from unrelated page descendants; maintain manual transition and body diagnostic.
- Test cancellation, idle behavior, frame pacing, visual state, motion preferences and the complete existing tool/browser suite before promotion.

Risk: scene geometry after resize, responsive breakpoint transitions, scroll anchoring and color interpolation. Compare against existing acceptance tests and add explicit regression checks. Rollback: revert this scoped commit on experiment; never promote a failed candidate. Production maintains the previous verified commit until checks pass.
