import assert from 'node:assert/strict';
import {bank} from './bank13-certified.mjs';
import {eligibleClose,closeCounts} from './close-pool13.mjs';
import {closeTrace,closeEnough} from './close-game13.mjs';
assert.equal(bank.length,8000);
for(let r=1;r<=4;r++){const p=bank.filter(x=>x.target===r);assert.equal(p.length,2000);for(const x of p){const expected=r===1||[0,1,2].every(i=>closeEnough(closeTrace(x,i),r));assert.equal(eligibleClose(x),expected,x.id);if(expected){assert.equal(x.cap.status,'certified');assert.equal(x.strict.matches,100);assert.equal(x.robust.score,1);}}const count=p.filter(eligibleClose).length;assert.equal(count,closeCounts[r-1]);assert(count>0);console.log({r,count});}
