import {bank} from './bank13-certified.mjs';
import {closeTrace,closeEnough} from './close-game13.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const ids=bank.filter(x=>x.target!==1&&[0,1,2].every(p=>closeEnough(closeTrace(x,p),x.target))).map(x=>x.id);
assert.equal(new Set(ids).size,ids.length);
const set=new Set(ids),counts=[1,2,3,4].map(r=>bank.filter(x=>x.target===r&&(r===1||set.has(x.id))).length);
assert(counts.every(n=>n>0));
// Candidate report only: the curated live pool is promoted separately after proof validation.
writeFileSync(new URL('./close-candidates13.json',import.meta.url),JSON.stringify({ids,counts},null,2)+'\n');
console.log({counts,archive:bank.length});
