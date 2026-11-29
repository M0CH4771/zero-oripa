import {start,step,cpu} from './engine13.mjs';
import {playerRank} from './early-result.mjs';

// Count the player's cards at the instant each opponent legally finishes.
// Stop when the player's rank is fixed, just like the visible game.
export function closeTrace(deal,policy=0){
 let s=start(deal.hands,deal.starter),plays=0,first=null,second=null,earlyPlays=null;
 while(playerRank(s)===null){const p=s.turn,a=cpu(s,p===0?policy:0);if(p===0&&a.length)plays++;const prev=s.good.length;s=step(s,a);if(p!==0&&s.good.length>prev){if(first===null){first=s.h[0].length;earlyPlays=plays;}else if(second===null)second=s.h[0].length;}}
 return {rank:playerRank(s),first,second,earlyPlays:earlyPlays??plays,remaining:s.h[0].length,penalty:s.bad.includes(0),plays};
}
export function closeEnough(x,r){return x.rank===r&&!x.penalty&&x.first!==null&&x.first<=6&&x.earlyPlays>=2&&(r===2||x.second!==null&&x.second<=3)&&(r===4?x.remaining>=1&&x.remaining<=2:x.remaining===0);}
