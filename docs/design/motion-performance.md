# Site-wide motion performance (BP17/BP19/BP24)
F00/F07/F10/F13; performance-only pass. Preserve all settlement keyframes, duration, easing, typography, imagery, native train geometry, controls, field pigments, and reduced-motion behavior. No new packages, wheel interception, telemetry or changes to processing.
Baseline: Chromium at 1920×1080, same controlled opening/pointer/wheel sequence. Median opening and scroll interval 33.3 ms, pointer p95 83.3 ms; 153 layouts over the sequence. Optimize painting and eliminate redundant work on inactive scroll ranges, defer hidden background paint, cache pointer geometry, and avoid redundant workflow writes. Risk: reveal alignment, resize, keyboard/reduced-motion, background visibility; verify exact opening properties and real scroll/hover across home and tools. Rollback: revert performance commit.

## Final implementation and comparison
- Kept all opening keyframes, delay, 6.52-second shared track, and spring geometry. Cache opening compositor layers only during the cinematic track; do not paint the fixed field while the opaque hero entirely covers it during opening.
- Pre-rendered the original four translucent glow gradients into a 640×360 WebP (39 KB). Original CSS source: `radial-gradient(ellipse at 14% 24%,#ffffffdc 0%,transparent 46%),radial-gradient(ellipse at 74% 25%,#84b9f26e 0%,transparent 47%),radial-gradient(ellipse at 88% 83%,#f4c9829c 0%,transparent 43%),radial-gradient(ellipse at 28% 83%,#c3dcf4a8 0%,transparent 55%)`. Chromium rendered the normalized gradient at 960×540 with transparent background; LANCZOS downsample and WebP quality 94. Composited comparison over cool stock mean absolute RGB error 0.71/0.64/0.75 out of 255. Motion transforms, colors and opacity tracks remain unchanged.
- Stop redundant train endpoint updates, remove overridden pinch writes, cache liquid pointer geometry and angle constants, coalesce scroll writes, and avoid resetting already-hidden workflow photos. Directory gallery art uses viewport-aware rendering in stable, explicit boxes.

Controlled local Chromium 1920×1080 before/after sequence (same wheel and pointer steps, software-rendered environment; timings vary):
| Phase/metric | Before | Final |
| --- | ---: | ---: |
| Opening median frame interval | 33.3 ms | 16.7 ms |
| Opening p95 | 50.1 ms | 16.8 ms |
| Opening intervals >25 ms | 54 | 5 |
| Liquid pointer p95 | 83.3 ms | 50.0 ms |
| Scroll p95 | 50.0 ms | 50.1 ms |
| Scroll longest interval | 133.4 ms | 116.6 ms |
| Total main-thread task time | 1.970 s | 1.826 s |

The opening improves significantly; scroll tail stalls are not eliminated and the median scroll interval remains 33.3 ms in this constrained browser. No claim of universal 60 FPS. Native wheel/touch are not intercepted or throttled. No new package, analytics or functionality change.
