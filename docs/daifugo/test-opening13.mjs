import assert from 'node:assert/strict';
import {openingBank,openingCounts} from './opening-pool13.mjs';
import {openingQualified,openingTrace} from './opening13.mjs';
import {validate,VERSION,CPU_VERSION} from './engine13.mjs';
assert.equal(new Set(openingBank.map(x=>x.id)).size,openingBank.length);
for(let r=1;r<=4;r++){
 const rows=openingBank.filter(x=>x.target===r);assert.equal(rows.length,openingCounts[r-1]);assert.equal(rows.length,3000);assert.equal(new Set(rows.map(x=>x.family)).size,rows.length);
 for(const x of rows){validate(x.hands);assert.equal(x.version,VERSION);assert.equal(x.cpu,CPU_VERSION);assert.equal(x.cap.status,'certified');assert.equal(x.strict.matches,100);assert.equal(x.robust.score,1);assert(openingQualified(x),x.id);}
 for(const x of rows.slice(0,10))for(let p=0;p<3;p++)assert.deepEqual(openingTrace(x,p,true),openingTrace(x,p));
 console.log({r,count:rows.length});
}
