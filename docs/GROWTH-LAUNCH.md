# Catalog Engineering — first 100 genuine users

Founder-approved design freeze, December 7, 2026 (IST). This is a growth plan, not a new visual release. Website: https://catalog-engineering.pages.dev/. Current V1.2 production reference `ce73cfc09c95267f751c999c8081ae482eddbb3f`; Cloudflare deployment `f50191fa-ad1e-4eb9-98b3-143dd781a127`. Preserve all visual and motion design; future releases should focus on proven customer needs, bug fixes, security and functionality. No accounts, paid features, advertising spend, or new application tracking. Shopify-ready export stays disabled; independent review remains outstanding. Early pilots use synthetic/redacted non-sensitive data and explicit consent for feedback.

## Day-zero actual evidence

- Full production CI run 47700040917 / job 146241860779 succeeded: 182 unit, 86 Chromium, 6 Firefox/WebKit compatibility, 6 preflight, 10 flag-on workflow, 2 experience checks; 44 exact static screenshot comparisons and zero known npm vulnerabilities. The final artwork plays through flight, landing and reverse. No code changes or redeployment for this growth stage.
- Search Console property already verified. Google reported homepage indexed; last crawl Dec 3, Googlebot smartphone, fetch successful, crawling/indexing allowed, canonical correct. Duplicate SKU Finder not indexed, URL unknown to Google. Attempted request Dec 7: daily quota exceeded; wait before a retry, no repeated requests.
- Public `robots.txt` permits crawling and references the live sitemap. `/sitemap.xml` loaded in a browser with 21 public URLs, all 16 tool pages and no Studio route. Search Console accepted sitemap resubmission Dec 7 but its report still says Couldn't fetch / Sitemap could not be read, zero discovered URLs; homepage inspection says temporary processing error. Recheck after processing; if persistent use URL Inspection live test, verify response and crawler access, inspect host security and Google reporting. Do not claim all pages indexed or sitemap fetch resolved.
- Search Console overview: 0 total web search clicks (dashboard period). Cloudflare existing Web Analytics, site filter exact hostname, last 7 days: 1 visit, 1 page view; last 24 hours 0/0. This is recorded traffic, not proof of genuine external users, activation or retention; exclude known founder/QA visits when possible. No tracking changes were made.

## Target users and positioning

Shopify merchants and catalog operators importing supplier CSV/XLSX, e-commerce agencies and virtual assistants cleaning client product lists, inventory/catalog specialists. Positioning: free, browser-based product-catalog diagnostics and review, no signup, no catalog upload endpoint. Not an automated Shopify importer; do not promise accuracy beyond supported checks or independent review.

Lead with problems people actually have, not the homepage design. Direct links:
- Find duplicate SKU / preserve leading zeros — https://catalog-engineering.pages.dev/tools/duplicate-sku-finder/
- Validate Shopify CSV structure — https://catalog-engineering.pages.dev/tools/shopify-csv-validator/
- Inspect CSV columns and rows — https://catalog-engineering.pages.dev/tools/csv-inspector/
- Compare supplier pricing — https://catalog-engineering.pages.dev/tools/supplier-price-comparator/
- Clean CSV — https://catalog-engineering.pages.dev/tools/csv-cleaner/
- XLSX to CSV — https://catalog-engineering.pages.dev/tools/xlsx-to-csv/

## Four-week worklist (targets, not forecasts)

| Phase | Goal | Action | Evidence |
|---|---|---|---|
| Day 1–3 | 5 genuine pilots | Founder invites consenting merchants/agency operators; test a synthetic task in one call | Confirmed completions and feedback, no raw inputs |
| Week 1 | 10 activated users | Share a short founder demo and targeted problem-focused posts where permitted; ask what workflow users repeat | Voluntary confirmation, aggregate visits |
| Week 2 | 25 activated users | Publish useful original tutorials or demonstration videos on the founder’s chosen channels; follow up only with permission | Search impressions/clicks, confirmed activations |
| Week 3 | 50 activated users | Use best-performing tool and channel, build genuine relationships with relevant communities; invite consenting pilots back | Feedback and repeat task confirmations |
| Week 4 | 100 activated users (stretch) | Iterate outreach based on feedback, not redesign; consider product listing once credible | 100 distinct voluntarily confirmed users, not just hits |

Publish only with founder authorization and check each channel’s rules. Shopify Community rules restrict website/product promotion to Ask and Offer, require disclosure, contextual human-authored contributions, and prohibit generic/AI-generated posts; do not post templated messages there or contact members privately without consent. No bulk DMs, bought traffic, review manipulation, scraped contacts or spam. No spending. Other channels: founder's LinkedIn, personal network, relevant forums with explicit self-promotion days/threads, useful free-resource listings where permitted. First reach genuine operators and ask them to test a task; search visibility takes time.

## Founder launch copy (draft, not posted)

I built Catalog Engineering to make messy product CSVs easier to inspect before they cause problems in an e-commerce catalog. It includes 16 free browser-based tools for duplicate SKUs, CSV validation, supplier price comparisons and other catalog checks. No signup or catalog upload endpoint. Start with the built-in practice files and tell me which check would save the most time in your own workflow. This is a diagnostic/review tool, not an approved Shopify import service.

https://catalog-engineering.pages.dev/

## Measurement and retention

Weekly record date, Cloudflare visits/page views, GSC impressions/clicks/indexed pages, source/channel, distinct consenting pilot activations, verified repeat task users and qualitative issues. A genuine activated user is a distinct consenting person who reports completing at least one real diagnostic task (synthetic/redacted files allowed), not a click, bot, founder visit or test. A returning activated user confirms another task on a different day; target 20 of the first 100 returning within 14 days as a learning goal, not a prediction. No user identifier tracking added; record anonymous pilot IDs manually with permission and avoid sensitive files/details. Actual funnel and retention are unknown until users volunteer feedback. Questions: Which tool did you use? Did you get an understandable result? Would you use it again, and for what? What was confusing or wrong? Never ask for raw catalog/supplier information.

## Next indexing actions

1. Recheck sitemap processing and Google quota on the next day; no repeated submission of identical sitemap in the same session. Verify crawl eligibility and request indexing of the most valuable unknown tools after quota is available: duplicate SKU, Shopify CSV validator, CSV inspector, supplier comparator. Check homepage and tools directory first; avoid unnecessary repeated requests of already indexed pages.
2. Track Search Console Pages and Performance weekly; allow time for Google to discover and process URLs. Sitemap submission is not a guarantee.
3. If sitemap remains unreadable after processing, investigate Google live URL diagnostics and host access logs/settings without weakening security or exposing private data. Keep canonical URLs and private Studio noindex intact. No visual edits.

Sources: Google Search Central sitemap submission https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap ; recrawl guidance https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl ; SEO Starter Guide https://developers.google.com/search/docs/fundamentals/seo-starter-guide ; Shopify Community Guidelines https://community.shopify.com/guidelines .
