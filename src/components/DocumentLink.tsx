import type {ComponentProps} from 'react';

/**
 * Static full-document navigation intentionally preserves CSP isolation.
 * A Next client-side transition would reuse the previous document's policy
 * and any analytics script already loaded there.
 */
export default function DocumentLink(props:ComponentProps<'a'>){
 return <a {...props}/>;
}
