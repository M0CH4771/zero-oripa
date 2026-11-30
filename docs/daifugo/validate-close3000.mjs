import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {bank} from './bank13-certified.mjs';
import {closeAdditions} from './close-pool13.mjs';
import {closeTrace,closeEnough} from './close-game13.mjs';
import {validate,simulate,VERSION,CPU_VERSION} from './engine13.mjs';
import {proofEarlyCap} from './proof-early-cap13.mjs';
import {robustness,varied} from './robust13.mjs';
const r=Number(process.argv[2]),shard=Number(process.argv[3]),dir=process.argv[4],rows=JSON.parse(readFileSync(`${dir}/selected-${r}.json`,'utf8')).slice(shard*100,(shard+1)*100);
if(existsSync(`${dir}/validated-${r}-${shard}.json`))process.exit(0);
assert.equal(rows.length,100);const old=new Map([...bank,...closeAdditions].map(x=>[x.id,x]));let nodes=0,newCount=0;
for(const x of rows){validate(x.hands);assert.equal(x.family,x.hands[0].join(','));assert.equal(x.version,VERSION);assert.equal(x.cpu,CPU_VERSION);assert.equal(x.target,r);assert.equal(x.strict.matches,100);assert.equal(x.strict.runs,100);assert.equal(x.strict.seed,48871);assert.equal(x.strict.deviation,.25);assert.equal(x.robust.score,1);assert(x.robust.policies.every(Boolean));assert.equal(x.cap.status,'certified');if(r!==1)assert([0,1,2].every(p=>closeEnough(closeTrace(x,p),r)),x.id);if(old.has(x.id)){assert.deepEqual(x,old.get(x.id));}else{const s=simulate(x.hands,x.starter);assert.equal(s.rank,r);assert.equal(s.penalties,0);const m=robustness(x);assert.equal(m.score,1);assert(m.policies.every(Boolean));assert.equal(varied(x,{runs:100,seed:48871,deviation:.25}),100);const cap=proofEarlyCap(x.hands,x.starter,r,200000);assert.equal(cap.status,'certified');assert(cap.nodes<=x.cap.nodes);if(x.cap.method==='early-cap')assert.equal(cap.nodes,x.cap.nodes);nodes+=cap.nodes;newCount++;}}
writeFileSync(`${dir}/validated-${r}-${shard}.json`,JSON.stringify({r,shard,count:rows.length,nodes,newCount}));
