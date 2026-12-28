import type {ReactNode} from 'react';
import type {PublicToolId} from './tool-presentation';

const ink='#4d4940', paper='#fff3d9', green='#8daf88', moss='#577c64', gold='#e5b664', red='#c97d69', blue='#8bb3c4';
function Sheet({x=0,y=0,tilt=0,grid=false,missing=false}:{x?:number;y?:number;tilt?:number;grid?:boolean;missing?:boolean}){
 return <g transform={`translate(${x} ${y}) rotate(${tilt} 37 43)`}>
 <path className="world-paper-shadow" d="M4 5H58L76 23V91H4Z" fill="#9c8a69" opacity=".32" stroke="none"/>
 <path className="diagram-paper world-paper" d="M0 0H55L72 17V86H0Z" fill={paper}/>
 <path d="M55 0V17H72" fill="#e5d3a9"/><path d="M9 12H42" stroke={moss} strokeWidth="3"/>
 {grid?<g stroke="#8d967f" strokeWidth="1.15"><path d="M9 28H63V74H9ZM9 39H63M9 51H63M9 63H63M28 28V74M46 28V74"/><path d="M29 40H45V50H29Z" fill={missing?'none':gold} stroke={missing?red:'none'} strokeDasharray={missing?'3 2':undefined}/></g>:<g stroke="#9d947e" strokeWidth="2"><path d="M9 30H58M9 41H50M9 52H60M9 63H38M9 74H54"/></g>}
 </g>
}
function Tag({x=0,y=0,tilt=0,fill=gold,label='A01'}:{x?:number;y?:number;tilt?:number;fill?:string;label?:string}){
 return <g transform={`translate(${x} ${y}) rotate(${tilt} 33 18)`}><path d="M0 5Q0 1 5 1H46L66 18 46 35H5Q0 35 0 30Z" fill={fill}/><circle cx="53" cy="18" r="4" fill={paper}/><path d="M57 17Q78 0 76 26" fill="none" stroke={ink} strokeWidth="1.4"/><text x="23" y="22" fontSize="13" textAnchor="middle" fill={ink} stroke="none" fontWeight="700">{label}</text></g>
}
function Parcel({x=0,y=0,fill=gold}:{x?:number;y?:number;fill?:string}){
 return <g transform={`translate(${x} ${y})`}><path d="M0 17 29 1 62 17 33 34Z" fill="#eed29a"/><path d="M0 17 33 34V69L0 51Z" fill={fill}/><path d="M33 34 62 17V51L33 69Z" fill="#bc9262"/><path d="M16 9 47 25V42L55 38V21L25 4" fill="#f5e6c5" strokeWidth="1.2"/><path d="M9 36 24 44V53L9 45Z" fill={paper}/><path d="m12 41 8 4m-8 0 8 4" strokeWidth="1"/></g>
}
function Lens({x=0,y=0}:{x?:number;y?:number}){
 return <g transform={`translate(${x} ${y})`}><path d="m34 34 28 28" stroke={ink} strokeWidth="12"/><path d="m35 35 27 27" stroke={gold} strokeWidth="8"/><circle cx="23" cy="23" r="23" fill="#bce0df" fillOpacity=".8" stroke={ink} strokeWidth="3"/><circle cx="23" cy="23" r="18" stroke="#6f8f8b" strokeWidth="1.3" fill="none"/><path d="M9 23Q9 11 21 9" stroke="white" strokeWidth="3" opacity=".85" fill="none"/></g>
}
function Spark({x,y,size=1}:{x:number;y:number;size?:number}){
 return <path className="world-spark" transform={`translate(${x} ${y}) scale(${size})`} d="M0 -7Q1 -1 7 0Q1 1 0 7Q-1 1 -7 0Q-1 -1 0 -7Z" fill="#fff4ba" stroke="#bd955b" strokeWidth=".8"/>
}
function Check({x,y,fill=green}:{x:number;y:number;fill?:string}){
 return <g transform={`translate(${x} ${y})`}><circle r="15" fill={fill} stroke={ink}/><path d="m-7 0 5 5 10-11" stroke={paper} strokeWidth="3.4" fill="none"/></g>
}
function Arrow({x,y}:{x:number;y:number}){
 return <g transform={`translate(${x} ${y})`} fill="none" stroke={moss} strokeWidth="4"><path d="M0 0H29M19 -9 29 0 19 9"/></g>
}
function Branch({x,y,flip=false}:{x:number;y:number;flip?:boolean}){
 return <g transform={`translate(${x} ${y}) scale(${flip?-1:1} 1)`} fill="none" stroke="#6d8a65" strokeWidth="1.6"><path d="M0 0Q-2 -22 14 -43"/><path d="M4 -14Q-16 -11 -12 -29Q3 -28 4 -14ZM7 -23Q21 -33 29 -24Q20 -13 7 -23ZM13 -37Q4 -50 17 -53Q25 -47 13 -37Z" fill="#92ad7f" stroke="#718b64"/></g>
}
type Pose={motion:string;scene:ReactNode};
function illustration(id:PublicToolId):Pose{
 switch(id){
 case 'csv-inspector':return {motion:'inspect',scene:<><Sheet x={69} y={20} tilt={-8} grid/><g className="world-actor"><Lens x={118} y={54}/></g><Spark x={175} y={29}/></>};
 case 'shopify-csv-validator':return {motion:'stamp',scene:<><Parcel x={76} y={43} fill={green}/><Sheet x={126} y={25} tilt={8}/><g className="world-actor"><Check x={158} y={68}/></g><Spark x={190} y={35}/></>};
 case 'duplicate-sku-finder':return {motion:'match',scene:<><Tag x={48} y={37} tilt={-12} fill={gold}/><g className="world-actor"><Tag x={121} y={72} tilt={9} fill={red}/></g><path d="M112 59q22 -16 36 2" stroke={moss} strokeDasharray="4 4" strokeWidth="2" fill="none"/><Spark x={119} y={49}/></>};
 case 'barcode-validator':return {motion:'scan',scene:<><g transform="translate(49 43) rotate(-5 70 40)"><rect x="0" y="0" width="142" height="70" rx="8" fill={paper}/>{[13,18,26,36,42,52,57,68,78,87,96,100,111,119,127].map((x,i)=><path key={x} d={`M${x} 13V48`} stroke={ink} strokeWidth={i%3===0?4:2}/>)}<path className="diagram-scan" d="M5 30H137" stroke="#e27766" strokeWidth="3"/><text x="71" y="62" fontSize="9" textAnchor="middle" fill={ink} stroke="none">4006381333931</text></g><g className="world-actor"><path d="M151 24 172 13 188 25 167 42 157 40 145 50 137 40Z" fill={blue}/><path d="m151 24 16 15" stroke={paper} strokeWidth="3"/></g><Spark x={202} y={27}/></>};
 case 'csv-cleaner':return {motion:'sweep',scene:<><Sheet x={70} y={25} tilt={-8} grid/><g className="world-actor"><path d="M159 12 166 15 129 76 123 73Z" fill="#ad835d"/><path d="M120 68 141 79 132 115 96 96Z" fill={gold}/><path d="m117 83-12 18m19-15-12 20m19-16-10 22" stroke="#9d774e"/><path d="m119 68 22 11-4 9-22-11Z" fill={red}/></g><g className="world-dust" fill="#b9996d" stroke="none"><circle cx="163" cy="98" r="3"/><circle cx="174" cy="107" r="2"/><circle cx="183" cy="90" r="2.5"/></g><Spark x={187} y={53}/></>};
 case 'csv-merger':return {motion:'merge',scene:<>
  <Sheet x={36} y={18} tilt={-10} grid/><Sheet x={52} y={31} tilt={-4} grid/>
  <g className="world-actor"><Arrow x={124} y={71}/><Sheet x={154} y={24} tilt={6} grid/></g>
 </>};
 case 'csv-splitter':return {motion:'split',scene:<>
  <Sheet x={37} y={22} grid/><path stroke={moss} strokeDasharray="4 4" d="M45 71H118"/>
  <g className="world-actor" fill={paper}><rect x="139" y="21" width="65" height="39" rx="4"/><rect x="139" y="75" width="65" height="39" rx="4"/>
  <path stroke={moss} d="M148 33H192M148 43H180M148 87H192M148 97H180"/></g>
 </>};
 case 'csv-column-mapper':return {motion:'remap',scene:<>
  <Sheet x={42} y={25} grid/><Sheet x={130} y={25} grid/>
  <g className="world-actor" stroke={moss} strokeWidth="3"><path d="M84 60C125 60 117 91 162 91L154 83M162 91L154 99"/><path stroke={red} d="M84 90C119 90 125 59 162 59L154 51M162 59L154 67"/></g>
 </>};
 case 'csv-to-excel':return {motion:'workbook',scene:<>
  <Sheet x={57} y={20} tilt={-5}/><Sheet x={95} y={24} tilt={4} grid/>
  <g className="world-actor"><path fill={green} d="M94 39H166V53H94Z"/><path d="M85 54V111Q85 118 93 118H173"/><Spark x={182} y={36}/></g>
 </>};
 case 'xlsx-to-csv':return {motion:'convert',scene:<><Sheet x={40} y={23} tilt={-9} grid/><g className="world-actor"><Sheet x={134} y={37} tilt={8}/></g><Arrow x={104} y={73}/><Spark x={128} y={35}/></>};
 case 'catalog-comparison':return {motion:'compare',scene:<><Sheet x={44} y={27} tilt={-8} grid/><g className="world-actor"><Sheet x={122} y={27} tilt={7} grid/></g><path d="M91 95Q119 115 149 94" stroke={moss} strokeWidth="2.6" fill="none" strokeDasharray="4 3"/><Check x={119} y={73}/><Spark x={199} y={25}/></>};
 case 'supplier-price-comparator':return {motion:'balance',scene:<><path d="M116 27H124V107H116Z" fill="#ac835d"/><path d="M94 107H147L155 116H86Z" fill={gold}/><circle cx="120" cy="29" r="8" fill={gold}/><g className="world-actor"><path d="M59 39Q120 24 181 39" fill="none" stroke={ink} strokeWidth="4"/><path d="m64 40-21 43h43Zm112 0-22 43h44Z" fill="none" stroke={ink} strokeWidth="1.4"/><path d="M42 83Q65 104 88 83M153 83Q176 104 199 83" fill={gold}/><g className="diagram-bar"><ellipse cx="64" cy="78" rx="13" ry="5" fill={green}/><path d="M51 72V78Q64 85 77 78V72Z" fill={green}/><ellipse cx="64" cy="72" rx="13" ry="5" fill="#c0d5a4"/></g><g className="diagram-bar"><path d="M163 61V78Q176 85 189 78V61Z" fill={gold}/><ellipse cx="176" cy="61" rx="13" ry="5" fill="#ffe0a2"/><path d="M163 70Q176 77 189 70" stroke="#bd925b"/></g></g><Spark x={196} y={33}/></>};
 case 'missing-data-detector':return {motion:'discover',scene:<><Sheet x={72} y={22} tilt={-7} grid missing/><g className="world-actor"><Lens x={119} y={49}/><path d="M137 65V75M137 81V82" stroke={red} strokeWidth="4"/></g><Spark x={181} y={33}/></>};
 case 'variant-checker':return {motion:'branch',scene:<><path d="M120 37V59M120 59H63V81M120 59H178V81" fill="none" stroke={moss} strokeWidth="2.5"/><Parcel x={91} y={8}/><g className="world-actor"><Tag x={34} y={77} tilt={-8} label="M" fill={blue}/><Tag x={145} y={78} tilt={8} label="L" fill={red}/></g><Spark x={199} y={54}/></>};
 case 'schema-drift-comparator':return {motion:'shift',scene:<><Sheet x={46} y={27} tilt={-6} grid/><g className="world-actor"><Sheet x={126} y={27} tilt={8} grid/><path d="M151 69 184 73 180 85 149 81Z" fill={green}/></g><Arrow x={108} y={64}/><Spark x={199} y={33}/></>};
 case 'product-identity-inspector':return {motion:'identity',scene:<><Parcel x={58} y={39}/><Tag x={116} y={31} tilt={8} fill={green}/><g className="world-actor"><Lens x={125} y={65}/></g><Spark x={191} y={32}/></>};
 case 'supplier-conflict-analyzer':return {motion:'conflict',scene:<><g transform="rotate(-12 74 71)"><Tag x={39} y={49} fill={blue} label="22"/></g><g className="world-actor"><Tag x={128} y={53} fill={red} label="24"/></g><path d="M114 41 105 66 121 62 113 88 138 56 120 60 130 41Z" fill={gold}/><Spark x={120} y={28}/></>};
 case 'cost-change-risk-scanner':return {motion:'risk',scene:<><g transform="translate(54 24)"><path className="diagram-paper world-paper" d="M0 0H129V91H0Z" fill={paper}/><path d="M14 70H115M14 70V15" stroke="#a8a08b" fill="none"/><path d="M14 33H115" stroke={red} strokeDasharray="5 4"/><path d="M20 63 44 51 64 54 88 35 113 15" stroke={moss} strokeWidth="3.5" fill="none"/></g><g className="world-actor"><path d="M169 19Q173 13 177 19L195 50Q198 55 191 55H155Q148 55 151 50Z" fill={gold}/><path d="M173 28V38M173 45V46" stroke={ink} strokeWidth="3"/></g><Spark x={202} y={74}/></>};
 case 'variant-relationship-inspector':return {motion:'connect',scene:<><path d="M120 33V57M120 57H51V81M120 57V81M120 57H188V81" stroke={moss} strokeWidth="2.5" fill="none"/><Tag x={87} y={12} fill={green} label="SKU"/><g className="world-actor"><Tag x={23} y={76} tilt={-5} fill={blue} label="S"/><Tag x={87} y={78} fill={gold} label="M"/><Tag x={151} y={76} tilt={5} fill={red} label="L"/></g><Spark x={195} y={46}/></>};
 case 'catalog-quality-report':return {motion:'report',scene:<><Sheet x={81} y={20} tilt={-6}/><path d="M83 47H112M83 58H119M83 69H111" stroke={moss} strokeWidth="2" fill="none"/><g className="world-actor"><path d="m155 69 8 38 15-11 16 8-13-38" fill={red}/><circle cx="171" cy="66" r="25" fill={gold}/><circle cx="171" cy="66" r="20" fill="#f4db9a" stroke="#a67e4c" strokeDasharray="2 3"/><path d="m159 66 8 8 15-17" stroke={moss} strokeWidth="4" fill="none"/></g><Spark x={203} y={29}/></>};
 }
}

/** Original, hand-drawn miniature scenes. No external assets, raster filters or running JS loops. */
export default function IllustratedTool({id}:{id:PublicToolId}){
 const {motion,scene}=illustration(id);
 return <svg data-illustrated-tool={id} data-world-motion={motion} className="world-svg" viewBox="0 0 240 140" fill="none" stroke={ink} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
  <g className="world-backdrop" stroke="none"><path d="M15 112Q9 80 27 53Q50 22 77 27Q104 5 139 25Q175 10 207 43Q234 71 224 111Z" fill="#fff7dd" opacity=".62"/><path d="M11 115Q51 100 103 111Q155 101 230 115V140H11Z" fill="#536d54" opacity=".10"/><ellipse cx="120" cy="117" rx="77" ry="9" fill="#645a46" opacity=".14"/></g>
  <g className="world-leaves"><Branch x={32} y={113}/><Branch x={211} y={116} flip/></g>
  <g className="diagram-object world-object">{scene}</g>
  <g className="world-grain" fill="#665847" stroke="none" opacity=".22">{Array.from({length:28},(_,i)=><circle key={i} cx={15+(i*73)%210} cy={10+(i*41)%120} r={i%4===0?.8:.4}/>)}</g>
 </svg>
}
