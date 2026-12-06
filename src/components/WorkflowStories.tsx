import Link from './DocumentLink';
import {ChapterMarker} from './HomeStory';

export default function WorkflowStories({workflow}:{workflow:boolean}){
 return <>
  <section className="story-chapter story-recipes" id="repeat-work" aria-labelledby="repeat-heading">
   <ChapterMarker number="06" title="Make it repeatable" note={workflow?'Reusable workflows':'Reusable settings'}/>
   <div className="feature-story-split">
    <div className="feature-story-copy"><span className="feature-story-kicker">ONE SETUP / FRESH FILES</span><h2 id="repeat-heading">Do the work once.<br/><em>Keep the method.</em></h2><p>{workflow?'Turn a recurring supplier update into a reusable recipe. Bring fresh files, check the mappings, and review every run.':'Keep reusable mapping and policy settings on this device. Bring fresh files and review every run.'} Your source files and approvals are not saved in the configuration.</p><Link className="feature-story-link" href={workflow?'/studio/#workflow-studio':'/studio/'}>{workflow?'Explore Workflow Studio':'Open Engineering Studio'} <span aria-hidden>↗</span></Link></div>
    <div className="feature-scene recipe-scene" data-feature-scene="recipe" aria-hidden="true">
     <div className="recipe-desk"><div className="story-instrument-top"><span>REUSABLE CATALOG METHOD</span><span>LOCAL / DRAFT</span></div>
      <div className="recipe-source"><div className="recipe-file"><b>01</b><span>Current catalog</span><small>CSV / XLSX</small></div><div className="recipe-file"><b>02</b><span>Supplier offer</span><small>Fresh source</small></div></div>
      <div className="recipe-connector"><span/><span/><span/></div>
      <div className="recipe-machine"><div className="recipe-machine-top"><span>Recipe / settings</span><span>↻</span></div><div className="recipe-token" data-order="0"><span>01</span><b>Column mapping</b><small>SKU → SKU</small></div><div className="recipe-token" data-order="1"><span>02</span><b>Cost policy</b><small>+15% limit</small></div><div className="recipe-token" data-order="2"><span>03</span><b>Fresh review</b><small>Required</small></div></div>
      <div className="recipe-output"><span>RESULT</span><strong>Ready to review</strong><b>⇢</b></div>
     </div>
     <div className="feature-scene-note"><span>01 / BIND</span><span>02 / CHECK</span><span>03 / REVIEW</span></div>
    </div>
   </div>
  </section>
  <section className="story-chapter story-evidence" id="trace-finding" aria-labelledby="evidence-heading">
   <ChapterMarker number="07" title="Follow the evidence" note="Catalog quality and traceability"/>
   <div className="evidence-intro"><h2 id="evidence-heading">Don&apos;t just find an issue.<br/><em>Find its source.</em></h2><p>Identify repeated product codes, missing fields and risky cost changes. Inspect the original records and use diagnostics to decide what to fix before exporting.</p></div>
   <div className="feature-scene evidence-scene" data-feature-scene="evidence" aria-hidden="true">
    <div className="evidence-sheet"><div className="story-instrument-top"><span>CATALOG.CSV</span><span>03 RECORDS</span></div><div className="evidence-row evidence-head"><span>Row</span><span>SKU</span><span>Title</span><span>Cost</span></div><div className="evidence-row"><span>02</span><span>A001</span><span>Cable</span><span>20.00</span></div><div className="evidence-row evidence-flagged"><span>03</span><span>A001</span><span>Cable</span><span>23.00</span></div><div className="evidence-row"><span>04</span><span>A002</span><span>Hat</span><span>12.00</span></div><div className="evidence-scan"/></div>
    <div className="evidence-trace"><span>TRACE</span><i/><b>↘</b></div>
    <div className="evidence-finding"><div className="story-instrument-top"><span>QUALITY FINDING</span><span>01</span></div><div className="evidence-alert"><span>!</span><small>Duplicate SKU</small></div><strong>A001</strong><p>Rows 2 and 3 share this identifier.</p><div className="evidence-remedy"><span>NEXT ACTION</span><b>Verify the original product codes.</b></div></div>
    <div className="evidence-caption">SYNTHETIC EXAMPLE · NO SOURCE FILE CHANGES</div>
   </div>
   <div className="feature-story-actions"><Link className="feature-story-link" href="/tools/catalog-quality-report/">Check catalog quality <span aria-hidden>↗</span></Link><Link className="feature-story-link" href="/tools/duplicate-sku-finder/">Inspect duplicate product codes <span aria-hidden>↗</span></Link></div>
  </section>
 </>
}
