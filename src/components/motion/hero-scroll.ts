import {ease} from './geometry';

/** Same smoothstep as the legacy hero. Dense samples bound the interpolation
 * error to below one subpixel while letting the browser move the layers. */
export function heroTravelFrames(kind:'material'|'type'):Keyframe[]{
 return Array.from({length:65},(_,i)=>{
  const offset=i/64,q=ease(offset);
  return {offset,transform:kind==='material'
   ?`translate3d(0,${q*2.4}%,0) scale(${1+q*.035})`
   :`translate3d(0,${q*-5}vh,0) scale(${1-q*.09})`};
 });
}
export function wordTravelFrames(second:boolean):Keyframe[]{
 return [{transform:'translateY(0vh) scaleY(1)'},{transform:second?'translateY(-5vh) scaleY(1.055)':'translateY(-8vh) scaleY(1.075)'}];
}
export function echoTravelFrames(after:boolean):Keyframe[]{
 return [{transform:'translateY(0em)',opacity:0},{transform:after?'translateY(1.9em)':'translateY(1.1em)',opacity:after?.4:.75}];
}

/** Native scroll effects own only transform/opacity. The CSS opening continues
 * to own individual scale and translate; the liquid mask is independent. */
export function installHeroScroll(hero:HTMLElement,top:number,height:number,viewport:number):(()=>void)|undefined{
 if(typeof ScrollTimeline!=='function'||!CSS.supports('animation-range','0px 100px'))return;
 const animations:Animation[]=[];
 const dispose=()=>animations.forEach(animation=>animation.cancel());
 try{
  const timeline=new ScrollTimeline({source:document.scrollingElement??document.documentElement,axis:'block'});
  const add=(element:Element,frames:Keyframe[],end:number,pseudoElement?:string)=>{
   const animation=element.animate(frames,{id:'catalog-hero-scroll',timeline,duration:'auto',fill:'both',easing:'linear',rangeStart:top+'px',rangeEnd:end+'px',...(pseudoElement?{pseudoElement}:{})});
   animations.push(animation);
   if(animation.timeline!==timeline||('pseudoElement' in (animation.effect as KeyframeEffect)&&pseudoElement&&(animation.effect as KeyframeEffect).pseudoElement!==pseudoElement))throw Error('Unsupported scroll effect');
  };
  if(!('pseudoElement' in KeyframeEffect.prototype))return;
  hero.querySelectorAll('.signature-art').forEach(element=>add(element,heroTravelFrames('material'),top+height));
  hero.querySelectorAll('.signature-type').forEach(element=>add(element,heroTravelFrames('type'),top+height));
  const end=top+Math.max(1,height-viewport*.2);
  hero.querySelectorAll('.signature-word').forEach(element=>{
   add(element,wordTravelFrames(Boolean(element.previousElementSibling)),end);
   add(element,echoTravelFrames(false),end,'::before');
   add(element,echoTravelFrames(true),end,'::after');
  });
  return dispose;
 }catch{dispose();return undefined}
}
