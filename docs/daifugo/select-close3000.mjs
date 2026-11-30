import {bank} from './bank13-certified.mjs';
import {closeAdditions,eligibleClose} from './close-pool13.mjs';
import {closeTrace,closeEnough} from './close-game13.mjs';
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir=process.argv[2],previous=process.argv[3],target=3000;
const all=[...bank,...closeAdditions],pattern=x=>x.hands[0].map(c=>c>>2).join(',');
for(let r=1;r<=4;r++){
 if(existsSync(`${dir}/selected-${r}.json`)){console.log({r,selected:JSON.parse(readFileSync(`${dir}/selected-${r}.json`,'utf8')).length,locked:true});continue;}
 const base=all.filter(x=>x.target===r&&(r===1||[0,1,2].every(p=>closeEnough(closeTrace(x,p),r))));
 const rows=base.filter(eligibleClose),seen=new Set(rows.map(x=>x.family)),counts=new Map();
 for(const x of rows)counts.set(pattern(x),(counts.get(pattern(x))||0)+1);
 const pool=[...base,...[previous,dir].flatMap(d=>readdirSync(d).filter(n=>new RegExp(`^${r}-[0-9]+\\.json$`).test(n)).flatMap(n=>JSON.parse(readFileSync(`${d}/${n}`))))];
 const buckets=new Map();
 for(const x of pool){if(seen.has(x.family))continue;seen.add(x.family);const p=pattern(x);if(!buckets.has(p))buckets.set(p,[]);buckets.get(p).push(x);}
 console.log({r,available:seen.size});
 if(seen.size<target)continue;
 for(const b of buckets.values())b.sort((a,b)=>b.stress-a.stress);
 while(rows.length<target){const p=[...buckets.keys()].filter(k=>buckets.get(k).length).sort((a,b)=>(counts.get(a)||0)-(counts.get(b)||0)||buckets.get(b)[0].stress-buckets.get(a)[0].stress)[0];rows.push(buckets.get(p).shift());counts.set(p,(counts.get(p)||0)+1);}
 assert.equal(new Set(rows.map(x=>x.family)).size,target);writeFileSync(`${dir}/selected-${r}.json`,JSON.stringify(rows));console.log({r,selected:rows.length,patterns:counts.size});
}
