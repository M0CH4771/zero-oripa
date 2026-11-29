import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {bank} from './bank13-certified.mjs';
import {closeTrace,closeEnough} from './close-game13.mjs';
import {validate,simulate,VERSION,CPU_VERSION} from './engine13.mjs';
import {proof} from './proof13.mjs';
import {robustness,varied} from './robust13.mjs';
const r=Number(process.argv[2]),shard=Number(process.argv[3]),input=process.argv[4],out=process.argv[5],rows=JSON.parse(readFileSync(input,'utf8')).slice(shard*100,(shard+1)*100);assert.equal(rows.length,100);const old=new Map(bank.map(x=>[x.id,x]));let nodes=0,newCount=0;
for(const [i,x] of rows.entries()){validate(x.hands);assert.equal(x.family,x.hands[0].join(','));assert.equal(x.version,VERSION);assert.equal(x.cpu,CPU_VERSION);assert.equal(x.target,r);if(r!==1)assert([0,1,2].every(p=>closeEnough(closeTrace(x,p),r)),x.id);if(old.has(x.id)){assert.deepEqual(x,old.get(x.id));}else{const s=simulate(x.hands,x.starter);assert.equal(s.rank,r);assert.equal(s.penalties,0);const m=robustness(x);assert.equal(m.score,1);assert(m.policies.every(Boolean));assert.equal(varied(x,{runs:100,seed:48871,deviation:.25}),100);const cap=proof(x.hands,x.starter,r,200000);assert.equal(cap.status,'certified');assert.deepEqual(cap,x.cap);nodes+=cap.nodes;newCount++;}if((i+1)%25===0)console.log({r,shard,checked:i+1,nodes});}
writeFileSync(out,JSON.stringify({r,shard,count:rows.length,nodes,newCount}));
