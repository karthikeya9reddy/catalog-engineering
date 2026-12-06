import {expect,it} from 'vitest';
import {validateHandoff} from '../src/components/workflow-handoff';
import {readCSV} from '../src/engine/data';
it('compatible local table handoff validates bounds and explicit column references',async()=>{
 const t=await readCSV(new TextEncoder().encode('sku,cost\nA,20.00').buffer,',',false);
 const input={kind:'CE_WORKFLOW_HANDOFF',tables:[t,t],mapping:{baselineKey:'sku',supplierKey:'sku',baselineCost:'cost',supplierCost:'cost',currency:'USD'}};
 expect(validateHandoff(input)).toEqual(input);
 expect(()=>validateHandoff({...input,mapping:{...input.mapping,baselineCost:'missing'}})).toThrow('Unsupported');
 expect(()=>validateHandoff({...input,tables:[{...t,byteLength:20*1024*1024},t]})).toThrow('Unsupported');
 expect(()=>validateHandoff({...input,tables:[{...t,rows:[['A']]},t]})).toThrow('Unsupported');
});
