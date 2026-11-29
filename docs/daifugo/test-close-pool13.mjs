import assert from 'node:assert/strict';
import {bank} from './bank13-certified.mjs';
import {eligibleClose,closeCounts,closeAdditions} from './close-pool13.mjs';
import {closeTrace,closeEnough} from './close-game13.mjs';
assert.equal(bank.length,8000);
const all=[...bank,...closeAdditions];assert.equal(new Set(all.map(x=>x.id)).size,all.length);
for(let r=1;r<=4;r++){const p=all.filter(x=>x.target===r&&eligibleClose(x));assert.equal(p.length,1000);assert.equal(new Set(p.map(x=>x.family)).size,1000);for(const x of p){assert(r===1||[0,1,2].every(i=>closeEnough(closeTrace(x,i),r)),x.id);assert.equal(x.cap.status,'certified');assert.equal(x.strict.matches,100);assert.equal(x.robust.score,1);}assert.equal(p.length,closeCounts[r-1]);console.log({r,count:p.length});}
