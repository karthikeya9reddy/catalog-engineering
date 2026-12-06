/** Demand-driven frame multiplexing. One host callback for all pending motion
 * controllers; work scheduled while flushing belongs to the next frame. */
export function createFrameClock(
 request: (callback: FrameRequestCallback) => number,
 cancel: (id: number) => void,
 report: (error: unknown) => void = error => queueMicrotask(() => { throw error; }),
) {
 let nextId = 0;
 let host: number | undefined;
 const pending = new Map<number, FrameRequestCallback>();
 function flush(time: number) {
  host = undefined;
  const batch = [...pending.keys()];
  for (const id of batch) {
   const callback = pending.get(id);
   if (!callback) continue;
   pending.delete(id);
   try { callback(time); } catch (error) { report(error); }
  }
 }
 return {
  request(callback: FrameRequestCallback) {
   const id = ++nextId;
   pending.set(id, callback);
   if (host === undefined) host = request(flush);
   return id;
  },
  cancel(id: number) {
   pending.delete(id);
   if (!pending.size && host !== undefined) {
    cancel(host);
    host = undefined;
   }
  },
 };
}
const clock = createFrameClock(callback => requestAnimationFrame(callback), id => cancelAnimationFrame(id));
export const requestMotionFrame = clock.request;
export const cancelMotionFrame = clock.cancel;
