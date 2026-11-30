import {bank} from './bank13-certified.mjs';
import {closeAdditions} from './close-pool13.mjs';
import {openingQualified} from './opening13.mjs';
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
const dir=process.argv[2],goal=Number(process.argv[3]||3000),pattern=x=>x.hands[0].map(c=>c>>2).join(',');
for(let r=1;r<=4;r++){
 const out=`${dir}/selected-${r}.json`;if(existsSync(out)){console.log({r,locked:JSON.parse(readFileSync(out)).length});continue;}
 const base=[...bank,...closeAdditions].filter(x=>x.target===r&&openingQualified(x,true)),pool=[...base,...readdirSync(dir).filter(n=>new RegExp(`^${r}-[0-9]+\\.json$`).test(n)).flatMap(n=>JSON.parse(readFileSync(`${dir}/${n}`)))],unique=[...new Map(pool.map(x=>[x.family,x])).values()];
 console.log({r,available:unique.length,patterns:new Set(unique.map(pattern)).size});if(unique.length<goal)continue;
 const buckets=new Map(),rows=[],counts=new Map();for(const x of unique){const p=pattern(x);if(!buckets.has(p))buckets.set(p,[]);buckets.get(p).push(x);}for(const a of buckets.values())a.sort((a,b)=>b.stress-a.stress);
 while(rows.length<goal){const p=[...buckets.keys()].filter(k=>buckets.get(k).length).sort((a,b)=>(counts.get(a)||0)-(counts.get(b)||0)||buckets.get(b)[0].stress-buckets.get(a)[0].stress)[0];rows.push(buckets.get(p).shift());counts.set(p,(counts.get(p)||0)+1);}
 writeFileSync(out,JSON.stringify(rows));console.log({r,selected:rows.length,patterns:counts.size});
}
