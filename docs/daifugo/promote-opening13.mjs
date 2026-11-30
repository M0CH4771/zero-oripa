import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {bank} from './bank13-certified.mjs';
import {closeAdditions} from './close-pool13.mjs';
const dir=process.argv[2],goal=Number(process.argv[3]||3000),old=new Set([...bank,...closeAdditions].map(x=>x.id)),ids=[],report=[],imports=[],arrays=[];
for(let r=1;r<=4;r++){
 const rows=JSON.parse(readFileSync(`${dir}/selected-${r}.json`)),reports=Array.from({length:Math.ceil(goal/100)},(_,s)=>JSON.parse(readFileSync(`${dir}/validated-${r}-${s}.json`)));assert.equal(rows.length,goal);assert.equal(new Set(rows.map(x=>x.family)).size,goal);
 for(const [i,x] of reports.entries())assert(x.r===r&&x.shard===i&&x.count===Math.min(100,goal-i*100));const adds=rows.filter(x=>!old.has(x.id));assert.equal(reports.reduce((a,x)=>a+x.newCount,0),adds.length);ids.push(...rows.map(x=>x.id));
 for(let i=0;i<Math.ceil(rows.length/500);i++){const name=`opening-active-r${r}-${i}.mjs`,alias=`r${r}_${i}`;writeFileSync(new URL(`./${name}`,import.meta.url),'export const rows='+JSON.stringify(rows.slice(i*500,(i+1)*500))+';\n');imports.push(`import {rows as ${alias}} from './${name}?v=35';`);arrays.push('...'+alias);}
 report.push({rank:r,count:goal,newCount:adds.length,patterns:new Set(rows.map(x=>x.hands[0].map(c=>c>>2).join(','))).size,nodes:reports.reduce((a,x)=>a+x.nodes,0)});
}
assert.equal(new Set(ids).size,goal*4);writeFileSync(new URL('./opening-pool13.mjs',import.meta.url),imports.join('\n')+'\nexport const openingBank=['+arrays.join(',')+'];\nexport const openingCounts='+JSON.stringify(Array(4).fill(goal))+';\n');writeFileSync(new URL('./opening-report.json',import.meta.url),JSON.stringify(report,null,2)+'\n');console.log(report);
