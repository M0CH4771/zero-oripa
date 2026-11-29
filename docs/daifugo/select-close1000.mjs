import {bank} from './bank13-certified.mjs';
import {closeTrace,closeEnough} from './close-game13.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const r=Number(process.argv[2]),out=process.argv[3],paths=process.argv.slice(4),base=bank.filter(x=>x.target===r&&(r===1||[0,1,2].every(p=>closeEnough(closeTrace(x,p),r)))),pool=[...base,...paths.flatMap(p=>JSON.parse(readFileSync(p,'utf8')))],unique=[...new Map(pool.map(x=>[x.family,x])).values()];assert(unique.length>=1000,`rank ${r}: ${unique.length}`);
const counts=new Map(),rows=[],pattern=x=>x.hands[0].map(c=>c>>2).join(',');const buckets=new Map();for(const x of unique){const p=pattern(x);if(!buckets.has(p))buckets.set(p,[]);buckets.get(p).push(x);}
for(const p of buckets.values())p.sort((a,b)=>b.stress-a.stress);
while(rows.length<1000){const p=[...buckets.keys()].filter(p=>buckets.get(p).length).sort((a,b)=>(counts.get(a)||0)-(counts.get(b)||0)||buckets.get(b)[0].stress-buckets.get(a)[0].stress)[0];rows.push(buckets.get(p).shift());counts.set(p,(counts.get(p)||0)+1);}
writeFileSync(out,JSON.stringify(rows));console.log({rank:r,count:rows.length,patterns:counts.size,newCount:rows.filter(x=>!base.some(y=>y.id===x.id)).length});
