import type {ExistingReview} from '../engine/operations-review/existing-review';
export const existingReviewEvent='ce-existing-review-offered';
let pending:ExistingReview|null=null;
/** One-use synchronous in-document handle. No payload in URL, event, storage or history. */
export function takeExistingReview(){const value=pending;pending=null;return value}
export function offerExistingReview(value:ExistingReview){
 if(pending)throw Error('A local review handoff is already active');
 pending=value;
 try{window.dispatchEvent(new Event(existingReviewEvent));if(pending)throw Error('Review workspace unavailable. Rerun checks in the original workspace.');location.hash='#operations-review'}
 finally{pending=null}
}
