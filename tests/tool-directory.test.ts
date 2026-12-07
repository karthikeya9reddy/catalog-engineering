import {describe,expect,it} from 'vitest';
import {categoryToolLink,directoryFragment,publicToolIds,readDirectoryFragment,toolCategories,toolPresentation,toolTasks} from '../src/components/tool-presentation';
describe('categorized public tool directory',()=>{
 it('assigns every public route exactly once and provides a plain-language task',()=>{
  expect(publicToolIds).toHaveLength(16);expect(new Set(publicToolIds).size).toBe(16);
  expect(Object.keys(toolTasks).sort()).toEqual([...publicToolIds].sort());
  expect(new Set(Object.values(toolTasks)).size).toBe(16);
  expect(toolCategories.slice(1).map(category=>publicToolIds.filter(id=>toolPresentation[id].category===category).length)).toEqual([3,5,3,2,3]);
 });
 it('round trips only stable public category and display values, with safe defaults',()=>{
  for(const category of toolCategories)for(const view of ['gallery','compact'] as const)expect(readDirectoryFragment(directoryFragment(category,view))).toEqual({category,view});
  expect(readDirectoryFragment('#tools=invalid&view=unknown&search=private')).toEqual({category:'All tools',view:'compact'});
  for(const id of publicToolIds)expect(readDirectoryFragment(new URL(categoryToolLink(id),'https://example.test').hash)).toEqual({category:toolPresentation[id].category,view:'compact'});
 });
});
