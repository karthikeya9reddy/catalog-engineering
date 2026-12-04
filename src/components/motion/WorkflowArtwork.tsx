/** Original synthetic data illustrations. Each stage has independent layered
 * vector objects, so the drawing can assemble without a video or image request. */
const artwork=[
  <g key="import">
   <g className="art-part art-part-one">
    <path className="art-depth" d="M25 29h148l17 17v141H25z"/>
    <path className="art-paper" d="M15 19h148l17 17v141H15z"/>
    <path className="art-stroke" d="M163 19v20h17"/>
    <text className="art-label" x="30" y="43">SUPPLIER FILE</text>
    <path className="art-muted" d="M30 56h135M30 79h135M30 103h135M30 127h135M30 151h135M77 56v95M119 56v95"/>
    {[67,91,115,139].map((y,i)=><g key={y}><path className="art-stroke" d={`M36 ${y}h${i%2?25:32}m18 0h18m23 0h20`}/></g>)}
    <rect className="art-accent-fill" x="79" y="80" width="38" height="22" rx="3"/>
   </g>
   <g className="art-part art-part-two">
    <path className="art-connector" d="M178 108h31m-8-7 8 7-8 7"/>
    <rect className="art-glass" x="201" y="62" width="92" height="111" rx="10"/>
    <rect className="art-accent-fill" x="213" y="74" width="68" height="23" rx="5"/>
    <text className="art-label" x="225" y="89">CSV</text>
    <path className="art-stroke" d="M214 111h31m-31 15h51m-51 15h36"/>
    <circle className="art-status" cx="270" cy="151" r="10"/>
    <path className="art-check" d="m265 151 4 4 6-8"/>
   </g>
  </g>,
  <g key="match">
   <g className="art-part art-part-one">
    <rect className="art-depth" x="16" y="46" width="112" height="138" rx="10"/>
    <rect className="art-paper" x="10" y="39" width="112" height="138" rx="10"/>
    <text className="art-label" x="23" y="59">SUPPLIER</text>
    {[80,115,150].map((y,i)=><g key={y}><rect className={i===1?'art-accent-fill':'art-cell'} x="22" y={y-12} width="86" height="25" rx="4"/><text className="art-code" x="31" y={y+4}>SKU A00{i+1}</text></g>)}
   </g>
   <g className="art-part art-part-two">
    <rect className="art-depth" x="192" y="46" width="112" height="138" rx="10"/>
    <rect className="art-paper" x="184" y="39" width="112" height="138" rx="10"/>
    <text className="art-label" x="197" y="59">BASELINE</text>
    {[80,115,150].map((y,i)=><g key={y}><rect className={i===1?'art-accent-fill':'art-cell'} x="197" y={y-12} width="86" height="25" rx="4"/><text className="art-code" x="205" y={y+4}>SKU A00{i+1}</text></g>)}
   </g>
   <g className="art-part art-part-three">
    <path className="art-muted" d="M122 80h62M122 150h62"/>
    <path className="art-connector" d="M122 115h62"/>
    <circle className="art-status" cx="153" cy="115" r="12"/>
    <path className="art-check" d="m147 115 4 4 8-9"/>
   </g>
  </g>,
  <g key="compare">
   <g className="art-part art-part-one">
    <rect className="art-depth" x="24" y="23" width="275" height="177" rx="12"/>
    <rect className="art-glass" x="16" y="15" width="275" height="177" rx="12"/>
    <text className="art-label" x="31" y="36">COST COMPARISON</text>
    <path className="art-muted" d="M32 64h242M32 95h242M32 126h242M32 157h242"/>
    <path className="art-stroke" d="M32 57v100h242"/>
   </g>
   <g className="art-part art-part-two art-bars">
    <rect className="art-bar-before" x="61" y="77" width="71" height="80" rx="5"/>
    <rect className="art-bar-after" x="167" y="65" width="71" height="92" rx="5"/>
    <text className="art-value" x="76" y="69">20.00</text><text className="art-value" x="181" y="57">23.00</text>
    <text className="art-label-small" x="80" y="174">BEFORE</text><text className="art-label-small" x="187" y="174">AFTER</text>
   </g>
   <g className="art-part art-part-three">
    <rect className="art-accent-fill" x="211" y="24" width="65" height="21" rx="10"/>
    <text className="art-code" x="224" y="38">+15%</text>
    <path className="art-connector" d="M134 85l28-12m-10-1 10 1-6 8"/>
   </g>
  </g>,
  <g key="guard">
   <g className="art-part art-part-one">
    <rect className="art-depth" x="24" y="29" width="275" height="173" rx="12"/>
    <rect className="art-paper" x="16" y="20" width="275" height="173" rx="12"/>
    <text className="art-label" x="30" y="42">POLICY CHECK</text>
    {[68,106,144].map((y,i)=><g key={y}><rect className={i===2?'art-accent-fill':'art-cell'} x="30" y={y-12} width="247" height="30" rx="5"/><text className="art-code" x="42" y={y+6}>{['Identity','Currency','Cost increase'][i]}</text><text className="art-label-small" x="221" y={y+6}>{i===2?'REVIEW':'OK'}</text></g>)}
   </g>
   <g className="art-part art-part-two">
    <g transform="translate(134 7) scale(.54)"><path className="art-accent-fill" d="m240 5 35 13v32c0 23-17 36-35 47-18-11-35-24-35-47V18z"/>
    <path className="art-stroke" d="m240 15 25 9v26c0 16-11 27-25 35-14-8-25-19-25-35V24z"/>
    <path className="art-connector" d="M240 36v17m0 8v1"/></g>
   </g>
  </g>,
  <g key="review">
   <g className="art-part art-part-one">
    <rect className="art-depth" x="31" y="23" width="238" height="177" rx="12"/>
    <rect className="art-paper" x="21" y="15" width="238" height="177" rx="12"/>
    <text className="art-label" x="35" y="37">STAGING REVIEW</text>
    {[61,97,133].map((y,i)=><g key={y}><rect className="art-cell" x="35" y={y-10} width="207" height="28" rx="5"/><text className="art-code" x="48" y={y+7}>{['Source recorded','Changes reviewed','Staging only'][i]}</text><circle className="art-status" cx="227" cy={y+4} r="8"/><path className="art-check" d={`m223 ${y+4} 3 3 5-6`}/></g>)}
   </g>
   <g className="art-part art-part-two">
    <rect className="art-glass" x="176" y="153" width="119" height="42" rx="8"/>
    <text className="art-label" x="190" y="169">STAGING.CSV</text>
    <text className="art-label-small" x="190" y="184">NOT AN IMPORT</text>
    <path className="art-connector" d="M279 160v17m-5-6 5 6 5-6"/>
   </g>
  </g>
 ];
export default function WorkflowArtwork({stage}:{stage:number}){
 return <svg className="workflow-drawing" viewBox="0 0 310 210" fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{artwork[stage]}</svg>
}
