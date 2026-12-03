# Reference interaction ledger

200 individually identifiable visual and interaction details. Each identifier maps to a CSS rule in `src/app/reference.css`; the source column identifies observed recording motifs that informed the original implementation, not claims that each exact CSS rule appeared in the recording. Existing effects are retained where appropriate. No artwork or source code from another website is included.

## Feature register

| ID | Reference motif (recording time) | Implemented detail | Selector |
|---|---|---|---|
| CE-R001 | GSAP · 00:02–00:06; Umoh Samuel · 00:03 | Hero opening title registers from a horizontal mask | `.hero-line:first-child` |
| CE-R002 | GSAP · 00:02–00:06; Umoh Samuel · 00:03 | Second line follows on a separate cadence | `.hero-line:last-child` |
| CE-R003 | GSAP · 00:02–00:06; Umoh Samuel · 00:03 | Chapter label arrives with letter spacing contraction | `.home-page .chapter-label` |
| CE-R004 | GSAP · 00:02–00:06; Umoh Samuel · 00:03 | Hero description rises after the title | `.hero-aside p` |
| CE-R005 | GSAP · 00:02–00:06; Umoh Samuel · 00:03 | Hero action group enters on a later beat | `.hero-aside .actions` |
| CE-R006 | GSAP · 00:02–00:06; Umoh Samuel · 00:03 | Hero instrument tilts into its resting plane | `.hero-instrument` |
| CE-R007 | GSAP · 00:02–00:06; Umoh Samuel · 00:03 | Header wordmark tracks tightly without shifting its target | `.brand-name` |
| CE-R008 | GSAP · 00:02–00:06; Umoh Samuel · 00:03 | Brand hover slightly expands lettering | `.brand:hover .brand-name` |
| CE-R009 | GSAP · 00:02–00:06; Umoh Samuel · 00:03 | Section heading has a measured short lead line | `.home-page .chapter-heading h2` |
| CE-R010 | GSAP · 00:02–00:06; Umoh Samuel · 00:03 | Editorial number labels register in mono type | `.home-page .chapter-label>span:last-child` |
| CE-R011 | Free Agency · 00:05; Sidejob · 00:10; Lusion · 00:05 | Primary controls reveal an inner edge on hover | `.button:not(.secondary):hover,button:not(.secondary):not(:disabled):hover` |
| CE-R012 | Free Agency · 00:05; Sidejob · 00:10; Lusion · 00:05 | Primary action has a tactile pressed state | `.button:active,button:not(:disabled):active` |
| CE-R013 | Free Agency · 00:05; Sidejob · 00:10; Lusion · 00:05 | Secondary action uses a sliding inset rule | `.button.secondary,button.secondary` |
| CE-R014 | Free Agency · 00:05; Sidejob · 00:10; Lusion · 00:05 | Secondary hover traces the left edge | `.button.secondary:hover,button.secondary:not(:disabled):hover` |
| CE-R015 | Free Agency · 00:05; Sidejob · 00:10; Lusion · 00:05 | Secondary focus preserves edge and visible ring | `.button.secondary:focus-visible,button.secondary:focus-visible` |
| CE-R016 | Free Agency · 00:05; Sidejob · 00:10; Lusion · 00:05 | Arrow icon builds from diagonal and offset tip | `.arrow-ne::before` |
| CE-R017 | Free Agency · 00:05; Sidejob · 00:10; Lusion · 00:05 | Arrow tip rotates as the link opens | `a:hover .arrow-ne::before,button:hover .arrow-ne::before` |
| CE-R018 | Free Agency · 00:05; Sidejob · 00:10; Lusion · 00:05 | Text link changes underline length using origin | `.text-link` |
| CE-R019 | Free Agency · 00:05; Sidejob · 00:10; Lusion · 00:05 | Text link hover brings underline closer | `.text-link:is(:hover,:focus-visible)` |
| CE-R020 | Free Agency · 00:05; Sidejob · 00:10; Lusion · 00:05 | Header call to action holds a distinct accent register | `.top nav .button` |
| CE-R021 | Table Tales · 00:10–00:45; Lusion · 00:05 | Hero stage uses a fine contrasting keyline | `.hero-stage` |
| CE-R022 | Table Tales · 00:10–00:45; Lusion · 00:05 | Hero has a vertical editorial divider | `.hero-composition` |
| CE-R023 | Table Tales · 00:10–00:45; Lusion · 00:05 | Large matrix sits against a calibrated seam | `.hero-instrument` |
| CE-R024 | Table Tales · 00:10–00:45; Lusion · 00:05 | Instrument label adds a drawn status marker | `.instrument-label span:first-child::before` |
| CE-R025 | Table Tales · 00:10–00:45; Lusion · 00:05 | Instrument caption aligns endpoints to a ruled baseline | `.instrument-caption` |
| CE-R026 | Table Tales · 00:10–00:45; Lusion · 00:05 | Hero lower navigation gains an offset rule | `.hero-footline a` |
| CE-R027 | Table Tales · 00:10–00:45; Lusion · 00:05 | Hero stage CTA has compact outside corners | `.hero-stage .button` |
| CE-R028 | Table Tales · 00:10–00:45; Lusion · 00:05 | Hero link arrow pushes on hover with no label motion | `.hero-stage .text-link:hover` |
| CE-R029 | Table Tales · 00:10–00:45; Lusion · 00:05 | Hero turns warm headline into the active accent | `.hero-title-layout h1 em` |
| CE-R030 | Table Tales · 00:10–00:45; Lusion · 00:05 | Hero status mark animates once like an editorial asterisk | `.hero-stage .status-light` |
| CE-R031 | Revelatio · 00:16; Keltic · 00:04; Table Tales · 01:30 | Matrix receives a double registration frame | `.reveal-surface::after` |
| CE-R032 | Revelatio · 00:16; Keltic · 00:04; Table Tales · 01:30 | Matrix grid separates major and minor rules | `.surface-grid` |
| CE-R033 | Revelatio · 00:16; Keltic · 00:04; Table Tales · 01:30 | Orbit dashes describe the path without glow | `.instrument-orbit` |
| CE-R034 | Revelatio · 00:16; Keltic · 00:04; Table Tales · 01:30 | Matrix sheet has a precise second plane offset | `.data-plane` |
| CE-R035 | Revelatio · 00:16; Keltic · 00:04; Table Tales · 01:30 | Table header has a contrasting field rule | `.sample-head` |
| CE-R036 | Revelatio · 00:16; Keltic · 00:04; Table Tales · 01:30 | Identity column has a reference-colored first value | `.sample-row span:first-child` |
| CE-R037 | Revelatio · 00:16; Keltic · 00:04; Table Tales · 01:30 | Exact identifiers are independently tracked | `.sample-row span:nth-child(2)` |
| CE-R038 | Revelatio · 00:16; Keltic · 00:04; Table Tales · 01:30 | Baseline values align at the right for comparison | `.sample-row span:nth-child(3),.sample-head span:nth-child(3)` |
| CE-R039 | Revelatio · 00:16; Keltic · 00:04; Table Tales · 01:30 | Offer values align under the offer column | `.sample-row span:last-child,.sample-head span:last-child` |
| CE-R040 | Revelatio · 00:16; Keltic · 00:04; Table Tales · 01:30 | Caption draws a thin gold registration bar | `.plane-caption::before` |
| CE-R041 | Butter · 00:06–00:24; Yannice Berthault · 00:39 | Quick tasks have a compact index heading with a leading rule | `.quick-start-head h2` |
| CE-R042 | Butter · 00:06–00:24; Yannice Berthault · 00:39 | Task shortcuts separate with a precise internal frame | `.quick-grid` |
| CE-R043 | Butter · 00:06–00:24; Yannice Berthault · 00:39 | Task shortcut marker slides in on hover | `.quick-card::before` |
| CE-R044 | Butter · 00:06–00:24; Yannice Berthault · 00:39 | Task shortcut hover reveals its marker from the base | `.quick-card:is(:hover,:focus-visible)::before` |
| CE-R045 | Butter · 00:06–00:24; Yannice Berthault · 00:39 | Task symbol fills with category color instead of gradient | `.quick-card:is(:hover,:focus-visible) .quick-symbol` |
| CE-R046 | Butter · 00:06–00:24; Yannice Berthault · 00:39 | Task title underline grows on selection | `.quick-card strong` |
| CE-R047 | Butter · 00:06–00:24; Yannice Berthault · 00:39 | Task title gains a custom accent underline | `.quick-card:is(:hover,:focus-visible) strong` |
| CE-R048 | Butter · 00:06–00:24; Yannice Berthault · 00:39 | Task description retains its muted hierarchy during selection | `.quick-card:is(:hover,:focus-visible) small` |
| CE-R049 | Butter · 00:06–00:24; Yannice Berthault · 00:39 | Quick card arrow slides farther than surrounding content | `.quick-card:is(:hover,:focus-visible) .arrow-ne` |
| CE-R050 | Butter · 00:06–00:24; Yannice Berthault · 00:39 | Quick card press has a local inset shadow | `.quick-card:active` |
| CE-R051 | Lusion · 00:05; Templates That Move · 00:28; Sidejob · 01:30 | Chapter index becomes a five-part ruled editorial band | `.chapter-nav` |
| CE-R052 | Lusion · 00:05; Templates That Move · 00:28; Sidejob · 01:30 | Chapter index masthead carries the publication code | `.chapter-nav-label` |
| CE-R053 | Lusion · 00:05; Templates That Move · 00:28; Sidejob · 01:30 | Chapter masthead code uses uppercase signal type | `.chapter-nav-label span` |
| CE-R054 | Lusion · 00:05; Templates That Move · 00:28; Sidejob · 01:30 | Chapter masthead helper sits beneath in a quieter hierarchy | `.chapter-nav-label small` |
| CE-R055 | Lusion · 00:05; Templates That Move · 00:28; Sidejob · 01:30 | Chapter link cell keeps a stable three-column arrangement | `.chapter-nav a` |
| CE-R056 | Lusion · 00:05; Templates That Move · 00:28; Sidejob · 01:30 | Chapter number is a fixed-width monospaced counter | `.chapter-nav a>span` |
| CE-R057 | Lusion · 00:05; Templates That Move · 00:28; Sidejob · 01:30 | Chapter link uses a diagonal directional arrow | `.chapter-nav a i` |
| CE-R058 | Lusion · 00:05; Templates That Move · 00:28; Sidejob · 01:30 | Chapter hover changes the fill without reflow | `.chapter-nav a:is(:hover,:focus-visible)` |
| CE-R059 | Lusion · 00:05; Templates That Move · 00:28; Sidejob · 01:30 | Chapter active selection draws a bottom rule | `.chapter-nav a[aria-current=location]` |
| CE-R060 | Lusion · 00:05; Templates That Move · 00:28; Sidejob · 01:30 | Chapter arrow glides down toward its destination | `.chapter-nav a:is(:hover,:focus-visible) i` |
| CE-R061 | Gionatan Nese · 00:18–00:54; Table Tales · 00:10; Yannice Berthault · 00:39 | Pillar title group shares a consistent alignment | `.premium-pillars` |
| CE-R062 | Gionatan Nese · 00:18–00:54; Table Tales · 00:10; Yannice Berthault · 00:39 | Pillar card uses square printed-stock corners | `.pillar-card` |
| CE-R063 | Gionatan Nese · 00:18–00:54; Table Tales · 00:10; Yannice Berthault · 00:39 | Pillar illustration carries a fine inset printing registration | `.pillar-illustration::after` |
| CE-R064 | Gionatan Nese · 00:18–00:54; Table Tales · 00:10; Yannice Berthault · 00:39 | Pillar graphic reveals a corner fold on hover | `.pillar-illustration::before` |
| CE-R065 | Gionatan Nese · 00:18–00:54; Table Tales · 00:10; Yannice Berthault · 00:39 | Pillar corner fold expands during focus or hover | `.pillar-card:is(:hover,:focus-visible) .pillar-illustration::before` |
| CE-R066 | Gionatan Nese · 00:18–00:54; Table Tales · 00:10; Yannice Berthault · 00:39 | Pillar sheet layers have a material edge | `.pillar-illustration i` |
| CE-R067 | Gionatan Nese · 00:18–00:54; Table Tales · 00:10; Yannice Berthault · 00:39 | Pillar layers cascade their fan opening | `.pillar-illustration i:nth-child(2n)` |
| CE-R068 | Gionatan Nese · 00:18–00:54; Table Tales · 00:10; Yannice Berthault · 00:39 | Pillar footer arrow slides horizontally | `.pillar-footer b` |
| CE-R069 | Gionatan Nese · 00:18–00:54; Table Tales · 00:10; Yannice Berthault · 00:39 | Pillar footer arrow advances on hover | `.pillar-card:is(:hover,:focus-visible) .pillar-footer b` |
| CE-R070 | Gionatan Nese · 00:18–00:54; Table Tales · 00:10; Yannice Berthault · 00:39 | Pillar title gains a category ink on hover | `.pillar-card:is(:hover,:focus-visible) h3` |
| CE-R071 | Pixidimworld · 00:02–00:22; Autopilot · 00:12–00:48; Keltic · 00:18 | Data tunnel receives an inset camera frame | `.workflow-stage::before` |
| CE-R072 | Pixidimworld · 00:02–00:22; Autopilot · 00:12–00:48; Keltic · 00:18 | Reticle positions four registration corners | `.tunnel-reticle` |
| CE-R073 | Pixidimworld · 00:02–00:22; Autopilot · 00:12–00:48; Keltic · 00:18 | Reticle corners are fine ochre rules | `.tunnel-reticle i` |
| CE-R074 | Pixidimworld · 00:02–00:22; Autopilot · 00:12–00:48; Keltic · 00:18 | Upper-left reticle traces the top and left sides | `.tunnel-reticle i:nth-child(1)` |
| CE-R075 | Pixidimworld · 00:02–00:22; Autopilot · 00:12–00:48; Keltic · 00:18 | Upper-right reticle traces the top and right sides | `.tunnel-reticle i:nth-child(2)` |
| CE-R076 | Pixidimworld · 00:02–00:22; Autopilot · 00:12–00:48; Keltic · 00:18 | Lower-left reticle traces the lower and left sides | `.tunnel-reticle i:nth-child(3)` |
| CE-R077 | Pixidimworld · 00:02–00:22; Autopilot · 00:12–00:48; Keltic · 00:18 | Lower-right reticle traces the lower and right sides | `.tunnel-reticle i:nth-child(4)` |
| CE-R078 | Pixidimworld · 00:02–00:22; Autopilot · 00:12–00:48; Keltic · 00:18 | Current plane receives a moving direction marker | `.tunnel-panel.current>span::before` |
| CE-R079 | Pixidimworld · 00:02–00:22; Autopilot · 00:12–00:48; Keltic · 00:18 | Layer cells draw a short alternating ruled diagram | `.layer-grid i:nth-child(odd)` |
| CE-R080 | Pixidimworld · 00:02–00:22; Autopilot · 00:12–00:48; Keltic · 00:18 | Momentum controls get a precise square-corner tag on hover | `.momentum-chip:is(:hover,:focus-visible)` |
| CE-R081 | Sidejob · 00:35–00:42; Revelatio · 00:52; Templates That Move · 02:06 | Workflow controls form a stationary ruled list | `.workflow-index` |
| CE-R082 | Sidejob · 00:35–00:42; Revelatio · 00:52; Templates That Move · 02:06 | Workflow row corners meet as a compact list | `.workflow-item` |
| CE-R083 | Sidejob · 00:35–00:42; Revelatio · 00:52; Templates That Move · 02:06 | Workflow active number shifts to a colored field | `.workflow-item[aria-pressed=true]>span:first-child` |
| CE-R084 | Sidejob · 00:35–00:42; Revelatio · 00:52; Templates That Move · 02:06 | Inactive stage number remains left aligned | `.workflow-item:not([aria-pressed=true])>span:first-child` |
| CE-R085 | Sidejob · 00:35–00:42; Revelatio · 00:52; Templates That Move · 02:06 | Stage name registers with an offset rule | `.workflow-item[aria-pressed=true] strong` |
| CE-R086 | Sidejob · 00:35–00:42; Revelatio · 00:52; Templates That Move · 02:06 | Workflow row hover reveals a traveling arrow | `.workflow-item:is(:hover,:focus-visible) .arrow-ne` |
| CE-R087 | Sidejob · 00:35–00:42; Revelatio · 00:52; Templates That Move · 02:06 | Progress strip represents five equal stage cells | `.workflow-progress` |
| CE-R088 | Sidejob · 00:35–00:42; Revelatio · 00:52; Templates That Move · 02:06 | Incomplete stage cells have a neutral line | `.workflow-progress i` |
| CE-R089 | Sidejob · 00:35–00:42; Revelatio · 00:52; Templates That Move · 02:06 | Completed stage cells use the signal color | `.workflow-progress i[data-complete=true]` |
| CE-R090 | Sidejob · 00:35–00:42; Revelatio · 00:52; Templates That Move · 02:06 | Selected narrative updates with a directional text wipe | `.workflow-detail` |
| CE-R091 | Horned Hare · 00:20–00:52; Table Tales · 00:45; Gionatan Nese · 00:18 | Specimen stage resembles an engraved plate backing | `.specimen-stage` |
| CE-R092 | Horned Hare · 00:20–00:52; Table Tales · 00:45; Gionatan Nese · 00:18 | Registration label anchors above the rotating specimen | `.specimen-registration` |
| CE-R093 | Horned Hare · 00:20–00:52; Table Tales · 00:45; Gionatan Nese · 00:18 | Specimen creates a fine corner index | `.specimen-stage::before` |
| CE-R094 | Horned Hare · 00:20–00:52; Table Tales · 00:45; Gionatan Nese · 00:18 | Specimen front receives a second inner line | `.specimen-face::before` |
| CE-R095 | Horned Hare · 00:20–00:52; Table Tales · 00:45; Gionatan Nese · 00:18 | Specimen amount has sharp tabular glyphs | `.specimen-face strong` |
| CE-R096 | Horned Hare · 00:20–00:52; Table Tales · 00:45; Gionatan Nese · 00:18 | Specimen ruler is a five-cell construction bar | `.specimen-ruler` |
| CE-R097 | Horned Hare · 00:20–00:52; Table Tales · 00:45; Gionatan Nese · 00:18 | Specimen ruler cells emphasize alternating lengths | `.specimen-ruler i` |
| CE-R098 | Horned Hare · 00:20–00:52; Table Tales · 00:45; Gionatan Nese · 00:18 | Specimen baseline starts with the first marker illuminated | `.specimen-face:not(.specimen-back) .specimen-ruler i:first-child` |
| CE-R099 | Horned Hare · 00:20–00:52; Table Tales · 00:45; Gionatan Nese · 00:18 | Proposed specimen illuminates the final marker | `.specimen-back .specimen-ruler i:last-child` |
| CE-R100 | Horned Hare · 00:20–00:52; Table Tales · 00:45; Gionatan Nese · 00:18 | Flip state feedback reads like a printed label | `.specimen-status` |
| CE-R101 | A24 collection · 00:03–00:30; Lil Yachty · 00:50; Yannice Berthault · 00:03 | Instrument selection has a fixed guide caption | `.cylinder-guide` |
| CE-R102 | A24 collection · 00:03–00:30; Lil Yachty · 00:50; Yannice Berthault · 00:03 | Cylinder background has a precise inner frame | `.cylinder-stage::before` |
| CE-R103 | A24 collection · 00:03–00:30; Lil Yachty · 00:50; Yannice Berthault · 00:03 | Cylinder axis is an engraved dashed curve | `.cylinder-axis` |
| CE-R104 | A24 collection · 00:03–00:30; Lil Yachty · 00:50; Yannice Berthault · 00:03 | Carrousel center card gains an internal keyline | `.cylinder-card.selected::after` |
| CE-R105 | A24 collection · 00:03–00:30; Lil Yachty · 00:50; Yannice Berthault · 00:03 | Card identifiers mark the outer edge | `.cylinder-card>span` |
| CE-R106 | A24 collection · 00:03–00:30; Lil Yachty · 00:50; Yannice Berthault · 00:03 | Card category forms a bottom caption band | `.cylinder-card>small` |
| CE-R107 | A24 collection · 00:03–00:30; Lil Yachty · 00:50; Yannice Berthault · 00:03 | Selected carousel name registers when switched | `.cylinder-controls h3` |
| CE-R108 | A24 collection · 00:03–00:30; Lil Yachty · 00:50; Yannice Berthault · 00:03 | Carousel navigation buttons give precise travel feedback | `.orbital-button` |
| CE-R109 | A24 collection · 00:03–00:30; Lil Yachty · 00:50; Yannice Berthault · 00:03 | Carousel previous arrow tilts toward travel | `.orbital-button:first-child:is(:hover,:focus-visible)` |
| CE-R110 | A24 collection · 00:03–00:30; Lil Yachty · 00:50; Yannice Berthault · 00:03 | Carousel next arrow tilts toward travel | `.orbital-button:last-child:is(:hover,:focus-visible)` |
| CE-R111 | Butter · 00:24; Templates That Move · 01:17; Sidejob · 00:35 | Directory heading gains a numbered publication note | `.directory-head .eyebrow` |
| CE-R112 | Butter · 00:24; Templates That Move · 01:17; Sidejob · 00:35 | Directory filters use a native compact segmented structure | `.directory-controls` |
| CE-R113 | Butter · 00:24; Templates That Move · 01:17; Sidejob · 00:35 | Directory search stretches to the full available rail | `.directory-search` |
| CE-R114 | Butter · 00:24; Templates That Move · 01:17; Sidejob · 00:35 | Search field has a distinct leading icon compartment | `.search-box>span` |
| CE-R115 | Butter · 00:24; Templates That Move · 01:17; Sidejob · 00:35 | Search focus highlights the compartment | `.search-box:focus-within>span` |
| CE-R116 | Butter · 00:24; Templates That Move · 01:17; Sidejob · 00:35 | Search field focus has a precise flat border | `.search-box:focus-within` |
| CE-R117 | Butter · 00:24; Templates That Move · 01:17; Sidejob · 00:35 | Filter buttons carry a subtle moving inner rule | `.filter-group button` |
| CE-R118 | Butter · 00:24; Templates That Move · 01:17; Sidejob · 00:35 | Filter selection retains an inset contrasting underline | `.filter-group button[aria-pressed=true]` |
| CE-R119 | Butter · 00:24; Templates That Move · 01:17; Sidejob · 00:35 | Filter hover marks the button with a blue inner line | `.filter-group button:not([aria-pressed=true]):hover` |
| CE-R120 | Butter · 00:24; Templates That Move · 01:17; Sidejob · 00:35 | Directory count sits on a distinct ruled baseline | `.directory-result` |
| CE-R121 | Sidejob · 00:35–00:42; Revelatio · 00:52; Horned Hare · 00:40 | Directory adopts a split list and preview arrangement | `.directory-spread` |
| CE-R122 | Sidejob · 00:35–00:42; Revelatio · 00:52; Horned Hare · 00:40 | Tool list is one continuous ruled index on wide pages | `.directory-spread .directory-cards` |
| CE-R123 | Sidejob · 00:35–00:42; Revelatio · 00:52; Horned Hare · 00:40 | Tool rows compress the icon and description into one visual unit | `.directory-spread .tool-card` |
| CE-R124 | Sidejob · 00:35–00:42; Revelatio · 00:52; Horned Hare · 00:40 | Selected row gains a fixed accent edge | `.tool-card[data-selected=true]` |
| CE-R125 | Sidejob · 00:35–00:42; Revelatio · 00:52; Horned Hare · 00:40 | Selected row icon adopts its semantic color | `.tool-card[data-selected=true] .tool-symbol` |
| CE-R126 | Sidejob · 00:35–00:42; Revelatio · 00:52; Horned Hare · 00:40 | Selected row title takes the same accent | `.tool-card[data-selected=true] h3` |
| CE-R127 | Sidejob · 00:35–00:42; Revelatio · 00:52; Horned Hare · 00:40 | Tool cards stay stable on hover rather than shifting the target | `.directory-spread .tool-card:is(:hover,:focus-visible)` |
| CE-R128 | Sidejob · 00:35–00:42; Revelatio · 00:52; Horned Hare · 00:40 | Tool card pressed state is visible without needing hover | `.tool-card:active` |
| CE-R129 | Sidejob · 00:35–00:42; Revelatio · 00:52; Horned Hare · 00:40 | Tool card open action uses a flowing arrow | `.tool-card:is(:hover,:focus-visible) .tool-card-end .arrow-ne` |
| CE-R130 | Sidejob · 00:35–00:42; Revelatio · 00:52; Horned Hare · 00:40 | Category tags present a quiet outline instead of solid candy fill | `.tool-card .category-tag` |
| CE-R131 | Horned Hare · 00:40–00:52; Butter · 00:24–00:48; Sidejob · 00:35 | Preview anchors beside the active tool throughout the list | `.index-preview` |
| CE-R132 | Horned Hare · 00:40–00:52; Butter · 00:24–00:48; Sidejob · 00:35 | Preview label spans a ruled top rail | `.preview-top` |
| CE-R133 | Horned Hare · 00:40–00:52; Butter · 00:24–00:48; Sidejob · 00:35 | Synthetic tag includes a status lozenge | `.preview-live i` |
| CE-R134 | Horned Hare · 00:40–00:52; Butter · 00:24–00:48; Sidejob · 00:35 | Selected preview enters via a compact vertical registration | `.preview-body` |
| CE-R135 | Horned Hare · 00:40–00:52; Butter · 00:24–00:48; Sidejob · 00:35 | Preview title pairs the tool glyph and name | `.preview-title` |
| CE-R136 | Horned Hare · 00:40–00:52; Butter · 00:24–00:48; Sidejob · 00:35 | Preview glyph is a distinct large specimen tile | `.preview-title>span` |
| CE-R137 | Horned Hare · 00:40–00:52; Butter · 00:24–00:48; Sidejob · 00:35 | Preview title is tightly sized to a fixed reading slot | `.preview-title h2` |
| CE-R138 | Horned Hare · 00:40–00:52; Butter · 00:24–00:48; Sidejob · 00:35 | Preview workflow separates the input and output into a mini flow | `.preview-flow` |
| CE-R139 | Horned Hare · 00:40–00:52; Butter · 00:24–00:48; Sidejob · 00:35 | Preview flow arrow takes the category accent | `.preview-flow b` |
| CE-R140 | Horned Hare · 00:40–00:52; Butter · 00:24–00:48; Sidejob · 00:35 | Preview action stretches across the entire panel | `.preview-open` |
| CE-R141 | Autopilot · 01:00; Table Tales · 00:45–01:30; CRZ Studio · 00:20 | Preview artwork is a bounded navy inspection plate | `.preview-art` |
| CE-R142 | Autopilot · 01:00; Table Tales · 00:45–01:30; CRZ Studio · 00:20 | Artwork top labels align along a technical header | `.preview-art-top` |
| CE-R143 | Autopilot · 01:00; Table Tales · 00:45–01:30; CRZ Studio · 00:20 | Preview table uses a stable layout and exact field spacing | `.preview-art table` |
| CE-R144 | Autopilot · 01:00; Table Tales · 00:45–01:30; CRZ Studio · 00:20 | Artwork header labels are cream-muted on the dark plate | `.preview-art th` |
| CE-R145 | Autopilot · 01:00; Table Tales · 00:45–01:30; CRZ Studio · 00:20 | Artwork data cells use smaller monospace numerals | `.preview-art td` |
| CE-R146 | Autopilot · 01:00; Table Tales · 00:45–01:30; CRZ Studio · 00:20 | Artwork alternates physical row colors | `.preview-art tbody tr:nth-child(even)` |
| CE-R147 | Autopilot · 01:00; Table Tales · 00:45–01:30; CRZ Studio · 00:20 | Marked specimen field uses a gold inset border | `.preview-art tr[data-marked=true]` |
| CE-R148 | Autopilot · 01:00; Table Tales · 00:45–01:30; CRZ Studio · 00:20 | Marked preview value highlights the final output field | `.preview-art tr[data-marked=true] td:last-child` |
| CE-R149 | Autopilot · 01:00; Table Tales · 00:45–01:30; CRZ Studio · 00:20 | Artwork caption has a separate tiny registration mark | `.preview-art-bottom` |
| CE-R150 | Autopilot · 01:00; Table Tales · 00:45–01:30; CRZ Studio · 00:20 | Artwork registration mark provides a labeled color cue | `.preview-art-bottom i` |
| CE-R151 | Butter · 00:24–00:36; Umoh Samuel · 00:57; Free Agency · 01:30 | Workbench header is a precise flat segmented navigation | `.tool-progress` |
| CE-R152 | Butter · 00:24–00:36; Umoh Samuel · 00:57; Free Agency · 01:30 | Tool progress step uses a compact flat surface | `.tool-progress>span` |
| CE-R153 | Butter · 00:24–00:36; Umoh Samuel · 00:57; Free Agency · 01:30 | Active tool step gets a horizontal reading mark | `.tool-progress [data-current=true]` |
| CE-R154 | Butter · 00:24–00:36; Umoh Samuel · 00:57; Free Agency · 01:30 | Example card uses a solid left edge like a selected panel | `.sample-callout,.studio-starter` |
| CE-R155 | Butter · 00:24–00:36; Umoh Samuel · 00:57; Free Agency · 01:30 | Field labels retain a visible receiving highlight | `.form-grid label` |
| CE-R156 | Butter · 00:24–00:36; Umoh Samuel · 00:57; Free Agency · 01:30 | Focused input highlights its attached label | `.form-grid label:focus-within` |
| CE-R157 | Butter · 00:24–00:36; Umoh Samuel · 00:57; Free Agency · 01:30 | File selector button has its own crisp internal border | `input[type=file]::file-selector-button` |
| CE-R158 | Butter · 00:24–00:36; Umoh Samuel · 00:57; Free Agency · 01:30 | Checkbox state has a marked but unintrusive field background | `.check:has(input:checked)` |
| CE-R159 | Butter · 00:24–00:36; Umoh Samuel · 00:57; Free Agency · 01:30 | Tool workbench heading number has a squared field badge | `.tool-step-heading>span` |
| CE-R160 | Butter · 00:24–00:36; Umoh Samuel · 00:57; Free Agency · 01:30 | Tool workbench target number registers a small directional rule | `.tool-step-heading` |
| CE-R161 | Revelatio · 01:12; Umoh Samuel · 00:57; Free Agency · 01:30 | Results status heading is bounded by a contrast rule | `.tool-workbench h2[role=status]` |
| CE-R162 | Revelatio · 01:12; Umoh Samuel · 00:57; Free Agency · 01:30 | Result tables preserve a transparent ruled structure | `.tool-workbench .table-wrap,.workspace .table-wrap` |
| CE-R163 | Revelatio · 01:12; Umoh Samuel · 00:57; Free Agency · 01:30 | Results table header uses a distinct pinned surface | `.tool-workbench thead th,.workspace thead th` |
| CE-R164 | Revelatio · 01:12; Umoh Samuel · 00:57; Free Agency · 01:30 | Results header typography keeps source field names legible | `.tool-workbench th,.workspace th` |
| CE-R165 | Revelatio · 01:12; Umoh Samuel · 00:57; Free Agency · 01:30 | Data rows preserve tabular positions | `.tool-workbench td,.workspace td` |
| CE-R166 | Revelatio · 01:12; Umoh Samuel · 00:57; Free Agency · 01:30 | Hovered result rows have a visible leading line | `.tool-workbench tbody tr:hover,.workspace tbody tr:hover` |
| CE-R167 | Revelatio · 01:12; Umoh Samuel · 00:57; Free Agency · 01:30 | Result metric numbers receive distinct editorial weight | `.metric strong` |
| CE-R168 | Revelatio · 01:12; Umoh Samuel · 00:57; Free Agency · 01:30 | Result metric captions use lower emphasis and exact alignment | `.metric` |
| CE-R169 | Revelatio · 01:12; Umoh Samuel · 00:57; Free Agency · 01:30 | Result metric hover changes only the top accent line | `.metric:hover` |
| CE-R170 | Revelatio · 01:12; Umoh Samuel · 00:57; Free Agency · 01:30 | Metrics are bordered on a shared baseline | `.metrics` |
| CE-R171 | Horned Hare · 00:40; Butter · 00:36; Sidejob · 01:30 | Studio section has a compact anchor offset | `.studio-section` |
| CE-R172 | Horned Hare · 00:40; Butter · 00:36; Sidejob · 01:30 | Studio section anchor selection traces the active section | `.studio-section:target` |
| CE-R173 | Horned Hare · 00:40; Butter · 00:36; Sidejob · 01:30 | Studio section label aligns with the top panel border | `.workspace .studio-section h2` |
| CE-R174 | Horned Hare · 00:40; Butter · 00:36; Sidejob · 01:30 | Studio step list is a ruled vertical index | `.workspace .step` |
| CE-R175 | Horned Hare · 00:40; Butter · 00:36; Sidejob · 01:30 | Studio selected step has a filled number and text band | `.workspace .step.active` |
| CE-R176 | Horned Hare · 00:40; Butter · 00:36; Sidejob · 01:30 | Studio step hover changes its inner surface rather than position | `.workspace a.step:hover` |
| CE-R177 | Horned Hare · 00:40; Butter · 00:36; Sidejob · 01:30 | Studio unavailable steps stay distinguishable by a dashed marker | `.workspace .step-pending` |
| CE-R178 | Horned Hare · 00:40; Butter · 00:36; Sidejob · 01:30 | Studio file metadata aligns data in a two-part label | `.workspace .notice .inline` |
| CE-R179 | Horned Hare · 00:40; Butter · 00:36; Sidejob · 01:30 | Studio review amount columns align along decimals | `.workspace #review td:nth-child(2),.workspace #review td:nth-child(3)` |
| CE-R180 | Horned Hare · 00:40; Butter · 00:36; Sidejob · 01:30 | Studio approval heading is separated by a ruled release threshold | `.workspace #approval` |
| CE-R181 | Sidejob · 01:30; CRZ Studio · 00:12; Umoh Samuel · 00:57 | Information section index is a ruled question list | `.info-index` |
| CE-R182 | Sidejob · 01:30; CRZ Studio · 00:12; Umoh Samuel · 00:57 | Information index has a compact title rail | `.info-index>strong` |
| CE-R183 | Sidejob · 01:30; CRZ Studio · 00:12; Umoh Samuel · 00:57 | Information anchor uses a three-part row | `.info-index a` |
| CE-R184 | Sidejob · 01:30; CRZ Studio · 00:12; Umoh Samuel · 00:57 | Information index counters hold alignment | `.info-index a span` |
| CE-R185 | Sidejob · 01:30; CRZ Studio · 00:12; Umoh Samuel · 00:57 | Information index arrow is an animated direction cue | `.info-index a b` |
| CE-R186 | Sidejob · 01:30; CRZ Studio · 00:12; Umoh Samuel · 00:57 | Information index row hover reveals a subtle selection surface | `.info-index a:is(:hover,:focus-visible)` |
| CE-R187 | Sidejob · 01:30; CRZ Studio · 00:12; Umoh Samuel · 00:57 | Information index arrow moves diagonally on focus | `.info-index a:is(:hover,:focus-visible) b` |
| CE-R188 | Sidejob · 01:30; CRZ Studio · 00:12; Umoh Samuel · 00:57 | Information target section receives a precise selection keyline | `.info-section:target` |
| CE-R189 | Sidejob · 01:30; CRZ Studio · 00:12; Umoh Samuel · 00:57 | Information numbered marker matches the section counter | `.info-section:target .info-number` |
| CE-R190 | Sidejob · 01:30; CRZ Studio · 00:12; Umoh Samuel · 00:57 | Information title anchors with a consistent offset | `.info-section` |
| CE-R191 | Lusion · 00:45–01:05; Free Agency · 00:30; Lil Yachty · 00:05–00:15 | Section headings receive a chapter-specific contrast rule | `.chapter-heading` |
| CE-R192 | Lusion · 00:45–01:05; Free Agency · 00:30; Lil Yachty · 00:05–00:15 | Chapter heading rule changes on hover without moving text | `.chapter-heading:hover` |
| CE-R193 | Lusion · 00:45–01:05; Free Agency · 00:30; Lil Yachty · 00:05–00:15 | Pillar chapter starts with a short visible index rail | `.pillar-chapter .chapter-label::before` |
| CE-R194 | Lusion · 00:45–01:05; Free Agency · 00:30; Lil Yachty · 00:05–00:15 | Method chapter uses an independent ochre rule | `.workflow-chapter .chapter-label::before` |
| CE-R195 | Lusion · 00:45–01:05; Free Agency · 00:30; Lil Yachty · 00:05–00:15 | Instruments chapter starts with a double rule | `.distribution-chapter .chapter-label::before` |
| CE-R196 | Lusion · 00:45–01:05; Free Agency · 00:30; Lil Yachty · 00:05–00:15 | Release section uses a dark typographic end field | `.safety-chapter` |
| CE-R197 | Lusion · 00:45–01:05; Free Agency · 00:30; Lil Yachty · 00:05–00:15 | Release accent uses ochre instead of blue on navy | `.safety-chapter h2 em` |
| CE-R198 | Lusion · 00:45–01:05; Free Agency · 00:30; Lil Yachty · 00:05–00:15 | Release body type remains cream-muted | `.safety-chapter p,.safety-chapter .chapter-label` |
| CE-R199 | Lusion · 00:45–01:05; Free Agency · 00:30; Lil Yachty · 00:05–00:15 | Release links retain a cream contrast underline | `.safety-chapter .text-link` |
| CE-R200 | Lusion · 00:45–01:05; Free Agency · 00:30; Lil Yachty · 00:05–00:15 | Release primary action has the same gold control language as the hero | `.safety-chapter .button` |

## Further scene-level adaptations (not included in the core 200 register)

- Lusion 00:45–01:05: original source/identity/evidence trace connects chapters as a reversible scroll-drawn blue SVG line.
- Gionatan Nese 00:18, Table Tales 00:10 and Lil Yachty 00:50: pointer parallax on only the decorative card face, varying inter-layer displacement, stable clickable geometry, eased return.
- Lusion 00:05 and Revelatio 00:16: cross-document transition clip opens from a narrow horizontal mask; original document boundaries remain intact. Native view transitions are progressive enhancement, disabled for reduced motion.
- Horned Hare 00:40 and Sidejob 00:35: tool detail preview is anchored and reserved, switches on card hover or keyboard focus, and follows search/filter results.
- Table Tales 00:45: ten original synthetic illustrations use data-appropriate field emphasis (e.g. duplicate identifiers, missing cells, aligned costs, variable-length barcodes).
- Pixidimworld 00:06 and Templates That Move 01:45: chapter marker follows document scroll; current stage shows progress and corresponding detail, manual controls remain accessible.

## Evidence and verification

All 18 original MP4 uploads were retrieved in this revision. Representative decoded timeline frames were inspected alongside the previously written recording report (104 frame samples: 15 clips with six frames, two with five and one with four; later decoder seeks on three clips failed, so those clips were reviewed from available frames). The recording times above are anchors into the supplied footage. Easing, dimensions and CSS mechanisms are original implementation decisions and are not claimed to match the source code. The 200 rows enumerate discrete UI details, including minor visual/hover states; they are not 200 independent software features or a claim that all 200 were individually observed verbatim in the videos.

The Vitest ledger test checks 200 unique IDs/descriptions and corresponding code selectors. The browser suite checks representative behavioral paths (not a separate visual assertion for every ledger row): fixed list geometry under hover, focus and search-linked previews, chapter navigation, stage progress, specimen label, information index, responsive reflow and reduced motion, plus existing motion, data, privacy and Shopify safety regressions. Native CSS view-transition and scroll-timeline enhancements depend on browser support; ordinary navigation and static illustrations remain available.

Final local release checks: 39 Vitest tests (including the ledger correspondence check); ESLint and strict TypeScript passed. Chromium parsed all 200 rule snippets as CSSStyleRules with supported declarations, and all eight browser scenarios passed separately. This includes 48 route/viewport checks, existing contrast-token checks, real CSV upload, all ten synthetic tool examples, reduced motion, keyboard-focused preview, stable hover geometry, the Shopify gate and document isolation. Static export check confirmed 15 canonical public URLs, all ten tools, internal links, sitemap, private Studio noindex and security headers. Review captures cover desktop and mobile; no Safari/Firefox or physical-device performance benchmark was performed. No dependency/lockfile changes; independent security/privacy/accessibility review and Shopify test-store verification remain outstanding.
