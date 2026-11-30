import * as e from './engine13.mjs';
import * as f from './offline13.mjs';
import {playerRank} from './early-result.mjs';
import {closeEnough} from './close-game13.mjs';
export function openingTrace(x,policy=0,fast=false){
 const cpu=fast?f.cpuFast:e.cpu,legal=fast?f.legalFast:e.legal,step=fast?f.stepKnownLegal:e.step;
 let s=e.start(x.hands,x.starter),turns=0,firstTurn=null,firstFive=0,streak=0,maxStreak=0,plays=0,first=null,second=null,earlyPlays=null;
 while(playerRank(s)===null){const p=s.turn,a=cpu(s,p===0?policy:0);if(p===0){turns++;if(a.length){plays++;firstTurn??=turns;if(turns<=5)firstFive++;}if(!a.length&&!legal(s).some(m=>m.length)){maxStreak=Math.max(maxStreak,++streak);}else streak=0;}const prev=s.good.length;s=step(s,a);if(p!==0&&s.good.length>prev){if(first===null){first=s.h[0].length;earlyPlays=plays;}else if(second===null)second=s.h[0].length;}}
 return {rank:playerRank(s),first,second,earlyPlays:earlyPlays??plays,remaining:s.h[0].length,penalty:s.bad.includes(0),plays,firstTurn,firstFive,maxStreak};
}
export function openingEnough(t,r){return t.rank===r&&!t.penalty&&t.firstTurn!==null&&t.firstTurn<=3&&t.firstFive>=2&&t.maxStreak<=3&&(r===1||closeEnough(t,r));}
export const openingQualified=(x,fast=false)=>[0,1,2].every(p=>openingEnough(openingTrace(x,p,fast),x.target));
