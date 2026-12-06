import {fail} from '../data';
import {compileRecipe,type Recipe} from './recipe';
import type {WorkflowResult} from './runner';
export type JobState='QUEUED'|'RUNNING'|'WAITING_INPUT'|'WAITING_REVIEW'|'BLOCKED'|'FAILED'|'CANCELLED'|'COMPLETED';
export type JobSummary={id:string;ordinal:number;attempt:number;state:JobState;issues?:number;digest?:string;message?:string};
export type BatchJob<T>={id:string;files:readonly File[];binding:T};
type Job<T>={summary:JobSummary;input:BatchJob<T>|null};
export type BatchSnapshot={jobs:JobSummary[];active:WorkflowResult|null;activeId:string|null;running:boolean};
/** Session-only queue; finished details are replaced, not retained on every job. */
export class BatchQueue<T>{
 readonly recipe:Readonly<Recipe>;
 private jobs:Job<T>[]=[];
 private generation=0;private active:WorkflowResult|null=null;private activeId:string|null=null;private running=false;private reviewId:string|null=null;
 constructor(recipe:Recipe,private execute:(job:BatchJob<T>,recipe:Readonly<Recipe>)=>Promise<WorkflowResult>,private abort:()=>void,private notify:(s:BatchSnapshot)=>void){this.recipe=compileRecipe(recipe)}
 private emit(){this.notify(this.snapshot())}
 snapshot():BatchSnapshot{return {jobs:this.jobs.map(j=>({...j.summary})),active:this.active,activeId:this.activeId,running:this.running}}
 enqueue(input:BatchJob<T>){
  if(this.running)fail('BATCH','Stop the queue before adding inputs');
  if(this.jobs.length>=10||this.jobs.some(j=>j.summary.id===input.id))fail('BATCH','At most 10 unique jobs');
  const files=new Set([...this.jobs.flatMap(j=>j.input?.files??[]),...input.files]);
  if([...files].reduce((n,f)=>n+f.size,0)>60*1024*1024)fail('BATCH','Unique selected files exceed 60 MiB');
  this.jobs.push({summary:{id:input.id,ordinal:this.jobs.length+1,attempt:1,state:'QUEUED'},input:{...input,files:[...input.files]}});this.emit()
 }
 async start(){
  if(this.running)return;this.reviewId=null;this.running=true;const generation=++this.generation;this.emit();
  for(const job of this.jobs){
   if(generation!==this.generation)break;
   if(job.summary.state!=='QUEUED'||!job.input)continue;
   const input=job.input;job.summary.state='RUNNING';this.active=null;this.activeId=job.summary.id;this.emit();
   try{
    const result=await this.execute(input,this.recipe);
    if(generation!==this.generation)break;
    job.summary.state=result.state==='WAITING_MAPPING'?'WAITING_INPUT':result.state;
    job.summary.issues=result.result?.issues.length;job.summary.digest=result.digest;job.summary.message=result.message;
    this.active=result;
   }catch{
    if(generation!==this.generation)break;
    job.summary.state='FAILED';job.summary.message='Job failed; rebind and retry.';
   }finally{
    // Each attempt owns its input references until the attempt finishes.
    if(generation===this.generation)job.input=null;
   }
   this.emit();
  }
  if(generation===this.generation){this.running=false;this.emit()}
 }
 stop(){
  ++this.generation;this.abort();this.running=false;this.reviewId=null;
  for(const job of this.jobs)if(job.summary.state==='QUEUED'||job.summary.state==='RUNNING'){job.summary.state='CANCELLED';job.input=null}
  this.active=null;this.activeId=null;this.emit();
 }
 retry(id:string,input:BatchJob<T>){
  if(this.running)fail('BATCH','Stop queue before retry');this.reviewId=null;
  const job=this.jobs.find(j=>j.summary.id===id);
  if(!job||input.id!==id||job.summary.state==='QUEUED'||job.summary.state==='RUNNING')fail('BATCH','Select a finished attempt to rebind');
  const files=new Set([...this.jobs.flatMap(j=>j.input?.files??[]),...input.files]);
  if([...files].reduce((n,f)=>n+f.size,0)>60*1024*1024)fail('BATCH','Unique selected files exceed 60 MiB');
  job.summary={id,ordinal:job.summary.ordinal,attempt:job.summary.attempt+1,state:'QUEUED'};job.input={...input,files:[...input.files]};this.active=null;this.activeId=null;this.emit();
 }
 releaseDetail(){this.active=null;this.activeId=null;this.reviewId=null;this.emit()}
 /** A user-selected job is rebound and recomputed in the individual review session. */
 rebindForReview(id:string,result:WorkflowResult){
  if(this.running)fail('BATCH','Stop the queue before reviewing');
  const job=this.jobs.find(j=>j.summary.id===id);
  if(!job||job.summary.state==='QUEUED'||job.summary.state==='RUNNING')fail('BATCH','Choose a processed job');
  this.active=null;this.activeId=null;
  job.summary={id,ordinal:job.summary.ordinal,attempt:job.summary.attempt+1,state:result.state==='WAITING_MAPPING'?'WAITING_INPUT':result.state,issues:result.result?.issues.length,digest:result.digest,message:result.message};
  this.reviewId=result.state==='WAITING_REVIEW'?id:null;this.emit();
 }
 confirmReviewed(id:string,digest:string){
  const job=this.jobs.find(j=>j.summary.id===id);
  if(this.running||this.reviewId!==id||job?.summary.state!=='WAITING_REVIEW'||!digest||job.summary.digest!==digest)fail('BATCH','Current selected job review required');
  job.summary.state='COMPLETED';this.reviewId=null;this.emit();
 }

}
