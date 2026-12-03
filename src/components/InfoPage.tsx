import type {ReactNode} from 'react';
type InfoSection={title:string;body:ReactNode};
export default function InfoPage({eyebrow,title,lead,sections}:{eyebrow:string;title:string;lead:string;sections:InfoSection[]}){
 return <article className="info-page">
  <header className="page-head"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="lead">{lead}</p></header>
  <nav className="info-index" aria-label="On this page"><strong>On this page</strong>{sections.map(({title},i)=><a key={title} href={'#info-'+(i+1)}><span>{String(i+1).padStart(2,'0')}</span>{title}<b aria-hidden="true">↘</b></a>)}</nav><div className="info-grid">{sections.map(({title,body},i)=><section key={title} className="panel info-section" id={'info-'+(i+1)}><span className="info-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div>
 </article>
}
