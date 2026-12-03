import Link from 'next/link';
import {content} from '../../engine/tool-content';
export const metadata={alternates:{canonical:'/tools/'},title:'Free catalog tools',description:'Ten free catalog engineering tools for CSV, XLSX, SKU, barcode, prices and product variants.'};
export default function Page(){return <><header className="page-head"><p className="eyebrow">TOOLS HUB</p><h1>Free catalog tools</h1><p className="lead">Inspect, compare and prepare supplier data without an account.</p></header><div className="cards">{Object.entries(content).map(([id,v],i)=><Link href={'/tools/'+id+'/'} className="panel feature" key={id}><span className="num">{String(i+1).padStart(2,'0')}</span><h3>{v.title}</h3><p>{v.description}</p><span className="accent">Open tool →</span></Link>)}</div></>}
