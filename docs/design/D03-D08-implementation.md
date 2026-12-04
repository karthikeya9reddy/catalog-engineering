# Implementation matrix and old section disposition
| Surface | Change | Reusable layer / verification |
|---|---|---|
| Homepage | Compact dark editorial intro; four direct task links; search/filter on same page; three functional workflow links; privacy notice | desk.css, page.tsx, ToolDirectory |
| Homepage chapter line and labels | Removed, no animated chapter navigator | no chapter DOM; preserved #pillars, #method, #instruments and #release |
| Reveal surface, 3D specimen and cost slider | Removed, replaced by actual tool previews and supplier comparator link | direct tool routes, data visibly synthetic |
| Rotating carousel | Replaced by all 16 searchable cards plus index/gallery and inline preview | ToolDirectory; keyboard and touch |
| Tools Hub | Search, counts, filters, gallery/index; fixed preview; selected feedback | shared directory on both routes, unchanged IDs |
| Each of 16 tools | Consistent header, input/step progression, sample data, bounded result table, instructions rail, cancel | Tool and IntelligenceTool, canonical routes |
| Studio | Broad reconciliation surface, four-step stepper, local projects sidebar, separate tool links opening new tabs | Studio.tsx; all prior state/worker paths untouched |
| Guard | Color plus labels for ready/blocked/conflict, count tiles, exact before/after numbers, review status, explicit staging restriction | unchanged engine, fresh approval and warnings retained |
| Help/legal/security | Clear section index, readable stacked contents | InfoPage and shared CSS |
| Motion | 180ms press, 220ms state feedback, 360ms viewport-based introduction; CSS 160–200ms hover; no decorative continuous loop | MotionDirector; visibility, cancellation, reduced motion |
| Accessibility | Native input labels, visible focus, tab-focus table regions, matching preview text/accessible name, coarse pointer touch sizing | Playwright and axe scans |
Historical 200-rule ledger in reference.css and older reference CSS are preserved for provenance but are no longer loaded, and are not claimed to be active features. Their decorative scene tests were replaced by removal/discovery tests explicitly required by the new directive; functional engine, safety and data-lifecycle tests remain.
