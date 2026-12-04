# High-refresh scroll frame pacing (BP17/BP19/BP24)
Scope: site-wide rendering, no changes to the approved train, settlement keyframes, page layout, tools or controls. F00/F07/F10/F13; no new packages or external requests. Prior motion optimization left a 33.3 ms median and 50.1 ms p95 scroll interval at 1920×1080.
Controlled 38 native-wheel steps from top to footer after finishing the entrance: 170 intervals, median 33.3 ms, p95 50.1 ms; 105 intervals over 25 ms. Temporarily disabling field motion alone gave 16.7 ms median and p95, proving the full-screen overlapping moving translucent layers were the dominant bottleneck. A shared compositor layer prototype retained both original textures at rest, translated them as one and produced 16.7 ms median, 16.8 ms p95, 9 slow intervals. Rotating one translucent full-screen bitmap was particularly expensive.
Implementation: precompose the two existing decorative surfaces in one transparent compositor layer, keep original opening-scale/opacity tracks on their original children, remove costly micro-rotation and independent counter-motion while scrolling, preserve pointer drift and reversible colored tide travel. Native compositor ScrollTimeline where available, finite time-based RAF fallback. Native wheel/touch unaffected. No hard-coded refresh cap or page scroll engine.
Risks: edge coverage, resize, short/non-scrollable routes, reduced-motion and fallback; verify actual transforms, opening keyframes, screenshots, all route controls and full-page native-wheel frame pacing. Rollback: revert checkpoint.

## Production implementation and measurements
The native ScrollTimeline drives 49 continuous transform keyframes on the shared layer. The fallback uses a finite time-based spring-like exponential approach at the host refresh rate. Both textures retain their original resting scale, artwork, and individual settlement keyframes. Their scroll travel is unified rather than counter-rotating; pointer travel is applied to the shared surface without creating another translucent full-screen compositor layer. Offset limits account for the original image bleed at each viewport size. The decorative browsing surfaces suppress accidental text selection; workbench instructions, controls, and results remain selectable.

Controlled native wheel sequence on Chromium 1920×1080 (60 Hz test environment):
| Metric | Previous release | Final build |
| --- | ---: | ---: |
| Median frame interval | 33.3 ms | 16.7 ms |
| Intervals over 25 ms | 105 of 170 | 12 of 214 |
| p95 frame interval | 50.1 ms | 33.3 ms |
| Full-scroll longest interval | 116.7 ms | 100.1 ms |

A repeat of the shared-layer release before the selection/reduced-motion CSS adjustment measured 220 intervals, five over 25 ms, median 16.7 ms and p95 16.8 ms. Measurements vary by machine and transient raster/startup load; no claim of a measured 90 Hz/90 FPS on this 60 Hz test host. Native scroll and native animation timelines do not impose an application frame-rate cap.
