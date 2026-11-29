import assert from 'node:assert/strict';
import {playableCards,actionLog,fieldFlow} from './presentation.mjs';
import {bank} from './bank13-certified.mjs';
import {start,step,cpu,legal} from './engine13.mjs';
import {playerRank,revivalOrder} from './early-result.mjs';
assert.deepEqual([...playableCards([[1],[2,3],[]],new Set())].sort(),[1,2,3]);
assert.deepEqual([...playableCards([[1],[2,3],[]],new Set([2]))],[2,3]);
assert.equal(playableCards([[1],[2,3],[]],new Set([1,2])).size,0);
let flow=0,eight=0,rows=0,results=0;
const names=['あなた','レオン','ルビー','セレーネ'];
for(let r=1;r<=4;r++)for(const x of bank.filter(x=>x.target===r).slice(0,25)){
 let s=start(x.hands,x.starter);while(playerRank(s)===null){const a=cpu(s),next=step(s,a),ev=actionLog(names,s,next,a,s.turn===0&&!a.length&&legal(s).length===1);assert(ev.rows.length>0);rows+=ev.rows.length;if(ev.flow){assert.equal(next.field,null);assert(ev.rows.some(line=>line.startsWith('場流れ：')));flow++;if(ev.flow==='8切り')eight++;}s=next;}
 const order=revivalOrder(s);assert.equal(new Set(order).size,4);assert.equal(order.indexOf(0)+1,playerRank(s));results++;
}
assert(flow>0&&eight>0);console.log({games:results,flow,eight,rows});
