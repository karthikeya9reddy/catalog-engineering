import {requestMotionFrame,cancelMotionFrame} from './frame-clock';
import {clamp,lerp,trainCurve} from './geometry';

/** A single native-scroll scene. The panel is never pinned, and every point
 * has a monotonic upward screen trajectory while the document moves normally. */
export type TrainScene={
 top:number;height:number;viewport:number;width:number;railLeft:number;railHeight:number;
 headingLeft:number;headingWidth:number;headingHeight:number;firstLeft:number;
 lastRight:number;tailHeight:number;centers:number[];tailCenter:number;
};
export function trainWindow(g:TrainScene){
 const start=g.top-g.viewport*.72;
 const landing=Math.max(20,g.viewport*.035);
 const lowerClearance=Math.max(g.viewport*.33,landing+g.railHeight/2+g.tailHeight/2+24);
 const end=Math.max(start+1,g.top+g.height-lowerClearance);
 return {start,end,landing};
}
export function trainPose(g:TrainScene,scroll:number){
 const {start,end,landing}=trainWindow(g);
 const p=clamp((scroll-start)/(end-start));
 const panelTop=g.top-lerp(start,end,p);
 const railTop=lerp(g.viewport*.98,landing,p+.30*p*(1-p));
 const x=lerp(g.width-g.railLeft-g.firstLeft+12,-g.railLeft-g.lastRight-12,p);
 // The headline enters from outside the left boundary, reaches readable
 // alignment early, then continues right as the procession moves left.
 const titleP=1-Math.pow(1-p,1.85);
 const titleX=lerp(-g.headingLeft-g.headingWidth-12,Math.max(0,g.width-g.headingLeft-g.headingWidth-g.railLeft),titleP);
 const titleTop=lerp(g.viewport*.72+Math.min(28,g.viewport*.03),-g.headingHeight-18,p+.48*p*(1-p));
 const amplitude=clamp(g.viewport*.067,32,74);
 const cards=g.centers.map(center=>trainCurve((g.railLeft+x+center)/g.width,amplitude,g.width));
 const tail=trainCurve((g.railLeft+x+g.tailCenter)/g.width,amplitude*.35,g.width);
 return {p,x,y:railTop-panelTop,titleX,titleY:titleTop-panelTop,cards,tailY:tail.y*(1-p)};
}

export function installToolTrain(stage:HTMLElement,rail:HTMLElement,heading:HTMLElement,cards:HTMLElement[]){
 const tailNode=rail.querySelector<HTMLElement>('.quick-train-tail');
 const first=cards[0],last=cards.at(-1);
 if(!tailNode||!first||!last)return ()=>{};
 const tail=tailNode;
 let geometry:TrainScene|undefined,frame=0,measurePending=true,lastScroll=NaN,lastProgress=NaN;
 let keyboard=stage.matches(':has(:focus-visible)');
 const windowProgress=()=>{if(!geometry)return NaN;const {start,end}=trainWindow(geometry);return clamp((scrollY-start)/(end-start))};
 const focus=()=>{keyboard=stage.matches(':has(:focus-visible)');measurePending=true;schedule()};
 const read=():TrainScene=>({
  top:stage.getBoundingClientRect().top+scrollY,height:stage.offsetHeight,viewport:innerHeight,width:stage.clientWidth,
  railLeft:rail.offsetLeft,railHeight:rail.offsetHeight,headingLeft:heading.offsetLeft,headingWidth:heading.offsetWidth,headingHeight:heading.offsetHeight,
  firstLeft:first.offsetLeft,lastRight:last.offsetLeft+last.offsetWidth,tailHeight:tail.offsetHeight,
  centers:cards.map(card=>card.offsetLeft+card.offsetWidth/2),tailCenter:tail.offsetLeft+tail.offsetWidth/2
 });
 const shift=(element:HTMLElement,x:number,y:number,angle=0)=>{const transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${angle.toFixed(3)}deg)`;if(element.style.transform!==transform)element.style.transform=transform};
 function render(){
  frame=0;if(document.hidden||keyboard){measurePending=true;return}
  if(measurePending||!geometry){geometry=read();measurePending=false;lastScroll=lastProgress=NaN}
  if(scrollY===lastScroll)return;lastScroll=scrollY;
  const {start,end}=trainWindow(geometry);
  const progress=clamp((scrollY-start)/(end-start));
  if(progress===lastProgress)return;lastProgress=progress;
  const pose=trainPose(geometry,scrollY);
  shift(rail,pose.x,pose.y);shift(heading,pose.titleX,pose.titleY);
  cards.forEach((card,i)=>{const {y,angle}=pose.cards[i];shift(card,0,y,angle)});
  shift(tail,0,pose.tailY);
 }
 const schedule=()=>{if(frame||document.hidden||keyboard)return;if(!measurePending&&geometry&&windowProgress()===lastProgress)return;frame=requestMotionFrame(render)};
 const resize=()=>{measurePending=true;schedule()};
 const observer=new ResizeObserver(resize);observer.observe(stage);observer.observe(rail);observer.observe(heading);observer.observe(document.body);
 const viewportObserver=new IntersectionObserver(([entry])=>{stage.dataset.trainVisible=entry.isIntersecting?'true':'false'},{rootMargin:'120px'});viewportObserver.observe(stage);
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',resize,{passive:true});
 stage.addEventListener('focusin',focus);stage.addEventListener('focusout',focus);document.addEventListener('visibilitychange',resize);
 render();
 return()=>{cancelMotionFrame(frame);observer.disconnect();viewportObserver.disconnect();delete stage.dataset.trainVisible;window.removeEventListener('scroll',schedule);window.removeEventListener('resize',resize);stage.removeEventListener('focusin',focus);stage.removeEventListener('focusout',focus);document.removeEventListener('visibilitychange',resize);[rail,heading,tail,...cards].forEach(el=>el.style.removeProperty('transform'))};
}
