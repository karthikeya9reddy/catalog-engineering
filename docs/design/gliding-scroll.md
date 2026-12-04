# Full-frame workflow and gliding scroll
Scope: remove the workflow tunnel surface, retain all five photographic stages and interactive fields; preserve the existing visual system, tools, safety and navigation.
Baseline: Chromium 1440×900 controlled full-page scroll; 273 frames, median 16.7ms, p95 33.3ms, 39 intervals >25ms, 898 style recalculations, 80 layouts. Profile identifies redundant offscreen geometry reads, hero mask updates, and multiple animated tunnel layers.
Implementation: full-bleed two-plane photo dissolve with bounded compositor work; cached native scroll geometry and settled/offscreen guards; preserve manual input, responsive layout and reduced motion. No wheel interception, new packages, external assets, or change to processing contracts.
Acceptance: existing V1/V1.1 checks, workflow controls and photo coverage at desktop/mobile, reduced motion; repeat the same controlled scroll trace.

## Controlled before/after trace (same local Chromium, 1440×900, 5.2 seconds)
| Metric | Before | After |
| --- | ---: | ---: |
| Rendered frame intervals | 273 | 287 |
| Intervals >25 ms | 39 | 23 |
| Median interval | 16.7 ms | 16.7 ms |
| p95 interval | 33.3 ms | 33.3 ms |
| Style recalculation time | 418 ms | 298 ms |
| Layout count | 80 | 69 |
| Raster task time (summed) | 1043 ms | 878 ms |
| Main-thread task time | 1187 ms | 1067 ms |

41% fewer slow intervals; remaining tail latency is not eliminated, and device/browser performance varies. Native wheel/touch remains under browser control. The scene-specific damping is finite and stops when settled; no scroll hijacking.
