import type {PublicToolId} from './tool-presentation';
import {merchantGuidance} from './merchant-guidance';

export function ToolInputGuide({id}:{id:PublicToolId}){
 const guide=merchantGuidance[id];
 return <div className="notice merchant-tool-guide"><strong>Before you start</strong><p>{guide.inputs}</p><p>Not sure? Try the synthetic example below first. It uses practice data, not your catalog.</p></div>
}
export function ToolResultGuide({id}:{id:PublicToolId}){
 return <div className="notice merchant-tool-guide"><strong>What to do next</strong><p>{merchantGuidance[id].next}</p><p>Reports describe the checks actually performed; a result without listed issues is not a guarantee that all catalog data is correct.</p></div>
}
