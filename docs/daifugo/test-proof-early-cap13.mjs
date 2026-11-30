import assert from 'node:assert/strict';
import {bank} from './bank13-certified.mjs';
import {closeAdditions} from './close-pool13.mjs';
import {proofEarlyCap} from './proof-early-cap13.mjs';
import {proof} from './proof13.mjs';
for(const r of [2,3,4]){
 const rows=[...bank,...closeAdditions].filter(x=>x.target===r&&x.cap.status==='certified').slice(0,3);
 for(const x of rows){const original=proof(x.hands,x.starter,r,200000),early=proofEarlyCap(x.hands,x.starter,r),fast=proofEarlyCap(x.hands,x.starter,r,200000,true);assert.equal(original.status,'certified');assert.equal(early.status,original.status);assert(early.nodes<=original.nodes);assert.deepEqual(fast,early);}
}
const winning=bank.find(x=>x.target===1);
assert.equal(proofEarlyCap(winning.hands,winning.starter,2).status,'counterexample');
console.log('early-cap proof: certified and counterexample checks passed');
