import {publicToolCount} from '../../components/tool-presentation';
import ToolDirectory from '../../components/ToolDirectory';

export const metadata={alternates:{canonical:'/tools/'},title:'Free catalog tools',description:'Free catalog engineering tools for CSV, XLSX, identity, supplier costs, schema drift, catalog quality and product variants.'};
export default function Page(){return <><header className="page-head directory-head"><p className="eyebrow">TOOLS HUB · {publicToolCount} FREE UTILITIES</p><h1>Find your next tool.</h1><p className="lead">Inspect, validate, clean, compare and evaluate catalog risk. Choose a task to get started—no account required.</p><div className="trust-row"><span>✓ Free to use</span><span>✓ Runs in your browser</span><span>✓ Synthetic examples included</span></div></header><ToolDirectory/></>}
