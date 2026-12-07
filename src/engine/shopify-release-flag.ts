/** BP21 observed-profile direct identity round trip completed, Q16 evidence.
 * Production build also requires an explicit feature flag after release review. */
export const SHOPIFY_ADAPTER_RELEASED=true;
export const SHOPIFY_ADAPTER_ENABLED=SHOPIFY_ADAPTER_RELEASED&&process.env.NEXT_PUBLIC_CE_SHOPIFY_ADAPTER==='true';
export const SHOPIFY_PREFLIGHT_ENABLED=SHOPIFY_ADAPTER_ENABLED||process.env.NEXT_PUBLIC_CE_SHOPIFY_PREFLIGHT==='true';
