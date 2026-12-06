import {compileRecipe} from '../engine/workflow/recipe';
import type {WorkflowRequest,WorkflowResult} from '../engine/workflow/runner';
import {LocalWorker} from './client';
type Phase='DRAFT'|'VALIDATING'|'RUNNING'|'CANCELLED'|WorkflowResult['state'];
export type SessionSnapshot={phase:Phase;revision:number;result?:WorkflowResult;message?:string};
type Driver=Pick<LocalWorker,'run'|'cancel'>;
/** A single computation owner. Editing/cancellation tears down work and discards late results. */
export class WorkflowSession{
 private revision=0;
 private snapshot:SessionSnapshot={phase:'DRAFT',revision:0};
 constructor(private publish:(s:SessionSnapshot)=>void,private worker:Driver=new LocalWorker()){}
 private update(s:SessionSnapshot){this.snapshot=s;this.publish(s)}
 current(){return this.snapshot}
 edit(){this.worker.cancel();this.update({phase:'DRAFT',revision:++this.revision})}
 cancel(){this.worker.cancel();this.update({phase:'CANCELLED',revision:++this.revision})}
 async run(input:Omit<WorkflowRequest,'revision'>){
  this.worker.cancel();const revision=++this.revision;
  this.update({phase:'VALIDATING',revision});
  try{
   const recipe=compileRecipe(input.recipe);
   this.update({phase:'RUNNING',revision});
   const result=await this.worker.run<WorkflowResult>('workflow-run',{...input,recipe,revision});
   if(revision!==this.revision)return;
   if(result.revision!==revision)throw Error('Stale response');
   this.update({phase:result.state,revision,result});
  }catch{
   if(revision===this.revision)this.update({phase:'FAILED',revision,message:'Workflow could not finish. Review inputs and settings before retrying.'});
  }
 }
}
