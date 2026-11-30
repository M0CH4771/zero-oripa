import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {bank} from './bank13-certified.mjs';
import {closeAdditions,closeIds} from './close-pool13.mjs';
const dir=process.argv[2],old=new Set([...bank,...closeAdditions].map(x=>x.id)),ids=[],report=[],imports=[],arrays=[];
const oldImports=readFileSync(new URL('./close-pool13.mjs',import.meta.url),'utf8').split('\n').filter(l=>l.startsWith('import '));
imports.push(...oldImports);for(const line of oldImports)arrays.push('...'+line.match(/rows as (\w+)/)[1]);
for(let r=1;r<=4;r++){
 const rows=JSON.parse(readFileSync(`${dir}/selected-${r}.json`,'utf8')),reports=Array.from({length:30},(_,s)=>JSON.parse(readFileSync(`${dir}/validated-${r}-${s}.json`,'utf8')));
 assert.equal(rows.length,3000);assert.equal(new Set(rows.map(x=>x.family)).size,3000);
 for(let s=0;s<30;s++)assert(reports[s].r===r&&reports[s].shard===s&&reports[s].count===100);
 const additions=rows.filter(x=>!old.has(x.id));assert.equal(reports.reduce((a,x)=>a+x.newCount,0),additions.length);ids.push(...rows.map(x=>x.id));
 for(let i=0;i<Math.ceil(additions.length/500);i++){const name=`close3000-add-r${r}-${i}.mjs`,alias=`n${r}_${i}`;writeFileSync(new URL(`./${name}`,import.meta.url),'export const rows='+JSON.stringify(additions.slice(i*500,(i+1)*500))+';\n');imports.push(`import {rows as ${alias}} from './${name}?v=33';`);arrays.push('...'+alias);}
 report.push({rank:r,count:3000,newCount:additions.length,patterns:new Set(rows.map(x=>x.hands[0].map(c=>c>>2).join(','))).size,searchProofNodes:additions.reduce((a,x)=>a+x.cap.nodes,0),earlyCapCount:additions.filter(x=>x.cap.method==='early-cap').length,independentProofNodes:reports.reduce((a,x)=>a+x.nodes,0)});
}
assert.equal(new Set(ids).size,12000);assert([...closeIds].every(x=>ids.includes(x)));
writeFileSync(new URL('./close-pool13.mjs',import.meta.url),imports.join('\n')+'\nexport const closeAdditions=['+arrays.join(',')+'];\nexport const closeIds=new Set('+JSON.stringify(ids)+');\nexport const closeCounts=[3000,3000,3000,3000];\nexport const eligibleClose=x=>closeIds.has(x.id);\n');
writeFileSync(new URL('./close3000-report.json',import.meta.url),JSON.stringify(report,null,2)+'\n');console.log(report);
