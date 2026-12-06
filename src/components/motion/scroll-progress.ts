/** Geometry and smoothing are independent of the DOM and refresh rate. */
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
