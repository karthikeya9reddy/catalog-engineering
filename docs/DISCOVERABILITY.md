# Search discovery and first real users — 2026-12-23

## Observed baseline (not estimates)
- Public production hostname: https://catalog-engineering.pages.dev/
- Search Console Performance through Dec 20: 3 impressions, 0 clicks, 0% CTR. These are Google organic search metrics, not a site-visitor count.
- Page Indexing report last updated Dec 18: 1 indexed, 0 reported excluded. Tools directory inspection said "URL is unknown to Google". The live sitemap contains 25 distinct public URLs including all 20 tools; Google has not discovered all of them.
- Sitemap detail last read Dec 9: "Sitemap could not be read", 0 discovered URLs. Browser parsed the XML. Today's Google live test fetched it successfully, with crawling and indexing allowed. The sitemap was resubmitted Dec 23; Google accepted the submission, but the report still showed "Couldn't fetch" and 0 discovered pages at the time checked.
- Verified owner; robots.txt valid. Crawl stats through Dec 21: 24 requests, 64 ms average response, host reported healthy. 3 failed requests, displayed examples were /favicon.ico (404). Live HTTP confirmed the 404.
- Links report: 0 external and 0 internal links reported (not proof no external links exist). An existing Shopify community announcement was found: https://community.shopify.com/t/catalog-engineering-16-completely-free-tools/729650
- Public HTTP audit of the 20-tool V1.5 production release passed all 25 public routes and Studio; canonical, metadata, security headers and robots checked. It detected an injected static.cloudflareinsights.com script tag. The same-origin-only CSP intentionally disallows that script; don't weaken privacy to make a legacy analytics dashboard nonzero.
- Manual request to index /tools/ was rejected by Google's daily quota. Do not automate quota circumvention.

## Remediation in this candidate
1. Add original-brand 16/32/48/64px favicon ICO alongside existing SVG.
2. Provide both XML and alternate plain-text sitemaps from one canonical public registry. Keep Studio noindex.
3. Add existing catalog artwork as an accurate share image, clear homepage title/description and WebSite identity. No fake structured reviews, ratings or unsupported import claims.
4. Correct stale 16-tool wording by deriving displayed counts from the actual registry. Preserve layouts, design, motion, worker code and existing routes.
5. Link live priority tools from the public GitHub repository README; assert both sitemaps, favicon, site identity, share metadata and counts at export. No new application telemetry, dependencies, paid service or outreach automation.
6. After validated deployment, run CE_LIVE_EXPECTED_TOOLS=20 CE_LIVE_DISCOVERY_EXPECTED=1 python3 scripts/check-live.py. Submit /sitemap.txt once in verified Search Console if /sitemap.xml remains unread; do not remove the original. Recheck success and discovered URL count, page coverage and link report. Request index for the tools hub and priority pages only within Google's quota. Do not request the sitemap XML/TXT itself as a search landing page.

## Acquisition: first 30 days, free and permission-based
- Days 1–7: confirm sitemap retrieval, request indexing of the hub and the Shopify CSV validator, duplicate SKU finder, and CSV/Excel converter if quota allows. Record actual verified indexing and crawl status. Ensure the GitHub repository points to the live site; the existing community announcement is genuine but dated (16 tools). With founder approval, update that same conversation with a useful synthetic example and new tool count, not duplicate promotion.
- Days 8–14: use synthetic records to demonstrate three real tasks: find duplicate SKUs without stripping zeroes; diagnose a supported Shopify CSV structure issue; compare two supplier price lists. Produce short original tutorials that users can reproduce. Share only where relevant and allowed, e.g., Shopify community answers to genuine questions. Direct readers to the exact matching tool. No unsolicited bulk posting, fake links, incentives for reviews, purchased links, or claimed usage.
- Days 15–30: request voluntary feedback from a small number of merchants and agencies, with founder's permission. Offer the relevant free tool and synthetic demo; learn which problem they repeat and where they get stuck. Use Search Console query data to adjust truthful existing page titles/descriptions where evidence supports it. Consider a distinct guide only if it solves a real task and founder approves any new public route.
- Initial measurement: weekly indexed count out of 25, sitemap success/URL count, organic impressions/clicks, actual query data, and voluntary merchant feedback. Cloudflare built-in edge invocation totals are requests (bots/reloads included), not unique visitors. Do not infer unique visitors or conversion rates without a separately approved privacy-preserving design. Never claim guaranteed ranking or visitors; Google controls indexing and serving.

Useful official references: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap and https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl


## Follow-up validation — 2026-12-23
GitHub Actions run 51151134332 completed unsuccessfully: the original engineered-controls test selected a single `link[rel="icon"]` although the intended release includes both the existing SVG and the new ICO. Chromium reported 95 passed, 1 failed, and 32 conditional skips. The follow-up requires both distinct formats and hrefs, retains all existing control assertions, and additionally verifies SVG retention at export and both icons/social metadata on live public pages. No production behavior or test gates are removed. The follow-up must pass the entire validation workflow before production promotion; independent usability/security review remains separate.
