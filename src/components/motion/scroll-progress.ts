/** Geometry and smoothing are independent of the DOM and refresh rate. */
// Give the five-stamp transfer enough time to be seen without slowing native scrolling.
export const STORY_TRANSFER_TIME_MS=400;
export function scrollProgress(scrollY: number, top: number, viewport: number, enter: number, exit: number) {
 const span = Math.max(1, viewport * (enter - exit));
 return Math.max(0, Math.min(1, (scrollY - top + viewport * enter) / span));
}
export function settleProgress(current: number, target: number, elapsed: number, timeConstant: number) {
 const next = current + (target - current) * (1 - Math.exp(-Math.min(50, Math.max(0, elapsed)) / timeConstant));
 return Math.abs(target - next) < .001 ? target : next;
}
export function cardFlight(progress: number, index: number) {
 const remaining = (1 - progress) ** 3;
 const sign = index % 2 === 0 ? -1 : 1;
 return {
  '--flight': remaining.toFixed(4),
  '--flight-x': (sign * 22 * remaining).toFixed(3) + 'px',
  '--flight-y': ((56 + index % 2 * 15) * remaining).toFixed(3) + 'px',
  '--flight-angle': (sign * 3 * remaining).toFixed(3) + 'deg',
 };
}

/** A small, reversible scroll threshold starts the whole decorative transfer.
 * Hysteresis avoids repeatedly reversing on fractional wheel/touch jitter. */
export function storyTransferTarget(y:number,start:number,end:number,previous:0|1):0|1{
 const span=Math.max(1,end-start);
 const enter=start+Math.min(72,Math.max(16,span*.18));
 const leave=start+Math.min(24,Math.max(4,span*.05));
 return y>=enter?1:y<=leave?0:previous;
}
