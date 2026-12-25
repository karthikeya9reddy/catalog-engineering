# Engineering notes: architecture and safe catalog processing

This maintainer reference summarizes the V1.6 experiment candidate at `c59283e`, not a claim that its code has been promoted to production. It is not a new specification. The binding contracts and approved blueprints take precedence.

## Architecture at a glance

- Next.js static pages and React components provide the public tool directory, individual tools, Studio and Guard. Static delivery is not a commercial processing backend.
- `src/components/client.ts` owns the local worker lifecycle. `src/engine/worker.ts` dispatches explicit operations to the typed engine. Use the shared engine rather than duplicating validation in individual tool screens.
- `src/engine/data.ts` and `xlsx.ts` handle the file boundary; `operations.ts` contains core catalog operations. The intelligence, workflow, quality, readiness and operations-review directories extend the shared processing model.
- `src/components/ToolDirectory.tsx`, `merchant-guidance.ts` and the verified-example modules support task discovery and bounded synthetic previews. A preview must not silently replace selected merchant files.

## Data journey

1. Choose a supported local file and an explicit sheet or delimiter where applicable. Check resource bounds before allocating or parsing.
2. Preserve the original identifiers, source row locations and immutable inputs. Distinguish a blank cell, a missing field and invalid data.
3. Map columns explicitly, then resolve identities using verified SKU namespaces, crosswalks or valid exact GTINs. Duplicate or contradictory matches are review issues, not permission to guess.
4. Keep supplier offers distinct and require an explicit choice for conflicting proposals. Represent money in exact scaled integer units with a declared currency.
5. Calculate proposed changes, lineage and diagnostics; validate protected fields and policy rules.
6. Review the current revision and digest before producing staging output. An upstream change invalidates previous review and approvals.

The domain contract uses the conceptual state sequence EMPTY, IMPORTED, MAPPED, RECONCILED, TESTED, REVIEWED, EXPORTED. A missing supplier row is never authorization to remove an existing product.

## Engineering review questions

- Can the same inputs and decisions produce the same meaningful outputs?
- Are identifier leading zeros, source coordinates and exact amounts preserved?
- Does a stale or canceled worker message leave the current UI unchanged?
- Is the result clearly identified as a report, staging output or separately authorized import artifact?

References: [F06 data engineering](../frameworks/F06-DATA-ENGINEERING.md), [F07 architecture](../frameworks/F07-ARCHITECTURE.md), [domain contract](../contracts/DOMAIN.md), [worker contract](../contracts/API-PERSISTENCE.md), [V1.6 audit](https://github.com/karthikeya9reddy/catalog-engineering/blob/c59283e1400f29f245c6583d360e4028ebaa1e1c/docs/v1.6/audit.md).
