import {evaluateSuite,type Rule,type Suite} from './suite';
import {qualityChecks,type QualityRule,type QualitySchema,type QualitySuite} from '../quality/schema';
import type {Table} from '../data';
import type {StudioInput,Review,Issue} from '../operations';
import type {FieldLineage} from './lineage';
import type {References} from '../quality/report';
/** One typed policy entry point with explicit evidence scopes. Commerce policies
 * operate on reconciled reviews; quality policies run on an immutable dataset
 * before reconciliation. A dataset check can never replace mandatory Guard checks. */
export type PolicyRule=Rule|QualityRule;
type Commerce={kind:'COMMERCE';suite:Suite;input:StudioInput;reviews:Review[];issues:Issue[];lineage:FieldLineage[]};
type Dataset={kind:'DATASET';table:Table;schema:QualitySchema;suite:QualitySuite;references?:References;detailRule?:string};
export type PolicyRequest=Commerce|Dataset;
export function evaluatePolicies(q:Commerce):ReturnType<typeof evaluateSuite>;
export function evaluatePolicies(q:Dataset):ReturnType<typeof qualityChecks>;
export function evaluatePolicies(q:PolicyRequest){
 return q.kind==='COMMERCE'?evaluateSuite(q.suite,q.input,q.reviews,q.issues,q.lineage):qualityChecks(q.table,q.schema,q.suite,q.references,q.detailRule);
}
