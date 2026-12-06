/** Theme writes are confined to the four painted surfaces, not the entire
 * document tree. The body's non-inherited value is retained for diagnostics. */
const surfaces = '.home-content .story-demonstrations, .home-content .story-gallery-label, .home-content .instrument-gallery, .top .navigation-dock .nav-tile[data-tile="brand"], .top .navigation-dock .nav-tile[data-tile="tools"]';
export function createPriceTheme(body: HTMLElement) {
 const targets = [...body.querySelectorAll<HTMLElement>(surfaces)];
 let active = false;
 const write = (element: HTMLElement, property: string, value: string) => {
  if (element.style.getPropertyValue(property) !== value) element.style.setProperty(property,value);
 };
 return {
  update(value: string, mode: 'manual'|'scroll') {
   if (body.dataset.priceTheme !== mode) body.dataset.priceTheme = mode;
   write(body,'--price-theme',value);
   for (const element of targets) write(element,'--local-price-theme',value);
   active = true;
  },
  clear() {
   if (!active) return;
   body.style.removeProperty('--price-theme');
   delete body.dataset.priceTheme;
   for (const element of targets) element.style.removeProperty('--local-price-theme');
   active = false;
  },
 };
}
