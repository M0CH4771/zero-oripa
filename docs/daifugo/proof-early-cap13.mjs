import * as e from './engine13.mjs';
import * as f from './offline13.mjs';

// Independent check using the live rules engine. Once target-1 opponents have
// legally finished ahead of the player, every possible continuation satisfies
// the cap. A whole subtree can be certified at that point without sampling.
export function proofEarlyCap(h,starter,target,limit=200000,fast=false){
 e.validate(h);if(![1,2,3,4].includes(target))throw Error('invalid target');
 if(target===1)return {status:'certified',nodes:0};
 let visited=new Set(),nodes=0;
 function walk(s){
  if(s.finish.length===4)return s.finish.indexOf(0)+1>=target;
  if(s.good.includes(0))return s.good.indexOf(0)+1>=target;
  if(s.bad.includes(0))return 4-s.bad.indexOf(0)>=target;
  if(s.good.length>=target-1)return true;
  const k=[s.h.map(a=>a.join('.')).join('/'),s.turn,+s.rev,s.field?[s.field.type,s.field.r,s.field.hi,s.field.n,s.field.m,s.field.owner].join('.'):'-',s.lock,s.passed,s.good.join('.'),s.bad.join('.')].join('|');
  if(visited.has(k))return true;if(++nodes>limit)throw Error('budget');
  for(const a of s.turn===0?(fast?f.legalFast(s):e.legal(s)):[fast?f.cpuFast(s):e.cpu(s)])if(!walk(fast?f.stepKnownLegal(s,a):e.step(s,a)))return false;
  visited.add(k);return true;
 }
 try{return {status:walk(e.start(h,starter))?'certified':'counterexample',nodes};}catch(x){if(x.message!=='budget')throw x;return {status:'incomplete',nodes};}
}
