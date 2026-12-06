import {describe,it,expect} from 'vitest';
import {clamp,ease,sceneProgress,cylinderOffset,wrapIndex,prismPoints,trainCurve} from '../src/components/motion/geometry';
describe('bounded cinematic math',()=>{
 it('keeps scroll progress reversible and bounded',()=>{expect(sceneProgress(900,300,800)).toBe(0);expect(sceneProgress(-400,300,800)).toBe(1);expect(sceneProgress(250,300,800)).toBe(.5);expect(ease(.5)).toBe(.5);expect(clamp(-1)).toBe(0)});
 it('wraps tool selection in both directions',()=>{expect(wrapIndex(-1,10)).toBe(9);expect(wrapIndex(10,10)).toBe(0);expect(cylinderOffset(9,0,10)).toBe(-1);expect(cylinderOffset(0,9,10)).toBe(1)});
 it('generates exactly 150k bounded deterministic points on a closed prism',()=>{const a=prismPoints(150000),b=prismPoints(150000);expect(a.length).toBe(450000);expect(a.slice(0,300)).toEqual(b.slice(0,300));for(let i=0;i<a.length;i+=3){if(!(Math.abs(a[i])<=.851&&Math.abs(a[i+1])<=.526&&Math.abs(a[i+2])<=.376))throw Error('Unbounded coordinate')}})
});

 describe('tool train path',()=>{it('is a reversible S curve with neutral endpoints and bounded tangent tilt',()=>{const a=trainCurve(.25,80,1440),b=trainCurve(.75,80,1440);expect(a.y).toBeGreaterThan(50);expect(b.y).toBeLessThan(-50);expect(a.y).toBeCloseTo(-b.y,8);expect(trainCurve(0,80,1440)).toEqual({y:0,angle:0});expect(trainCurve(1,80,1440)).toEqual({y:0,angle:0});expect(Math.abs(trainCurve(.5,80,900).angle)).toBeLessThanOrEqual(11);expect(trainCurve(.001,80,1440).y).toBeLessThan(.01)})});

describe('unified tool train timeline',()=>{
 it('keeps endpoints outside opposite edges and follows a continuous reversible diagonal',async()=>{
  const {trainPose,trainWindow}=await import('../src/components/motion/ToolTrainMotion');
  const g={top:900,height:990,viewport:900,width:1440,railLeft:46,railHeight:390,headingLeft:46,headingWidth:735,headingHeight:80,firstLeft:0,lastRight:1576,tailHeight:65,centers:[180,586,992,1398],tailCenter:1680};
  const {start,end}=trainWindow(g),a=trainPose(g,start),b=trainPose(g,end);
  expect(g.railLeft+a.x).toBeGreaterThan(g.width);
  expect(g.headingLeft+a.titleX+g.headingWidth).toBeLessThan(0);
  expect(g.railLeft+b.x+g.lastRight).toBeLessThan(0);
  expect(trainPose(g,start-200)).toEqual(a);expect(trainPose(g,end+200)).toEqual(b);
  let prior=a;
  for(let i=1;i<=20;i++){const scroll=start+(end-start)*i/20,pose=trainPose(g,scroll);expect(pose.x).toBeLessThan(prior.x);expect(pose.titleX).toBeGreaterThan(prior.titleX);expect(pose.y+g.top-scroll).toBeLessThan(prior.y+g.top-(scroll-(end-start)/20));expect(trainPose(g,scroll)).toEqual(pose);prior=pose}
 });
});

describe('stamp transfer temporal follow-through',()=>{
 it('reaches the same intermediate pose at 30, 60, 90, 120 and 160 Hz',async()=>{
  const {settleProgress,storyTransferTarget,STORY_TRANSFER_TIME_MS}=await import('../src/components/motion/scroll-progress');
  expect(storyTransferTarget(1150,1000,1500,0)).toBe(1);
  expect(storyTransferTarget(1040,1000,1500,1)).toBe(1);
  expect(storyTransferTarget(1040,1000,1500,0)).toBe(0);
  expect(storyTransferTarget(1010,1000,1500,1)).toBe(0);
  for(const hz of [30,60,90,120,160]){
   let p=0;
   for(let i=0;i<hz/2;i++)p=settleProgress(p,1,1000/hz,STORY_TRANSFER_TIME_MS);
   expect(p).toBeGreaterThan(.65);expect(p).toBeLessThan(.75);
   expect(p).toBeCloseTo(1-Math.exp(-500/400),5);
   let prior=p;
   for(let i=0;i<hz*3;i++){p=settleProgress(p,0,1000/hz,STORY_TRANSFER_TIME_MS);expect(p).toBeLessThanOrEqual(prior);expect(p).toBeGreaterThanOrEqual(0);prior=p}
   expect(p).toBe(0);
  }
 });
});
