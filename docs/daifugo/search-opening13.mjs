import * as e from './engine13.mjs';
import * as f from './offline13.mjs';
import {bank} from './bank13-certified.mjs';
import {closeAdditions} from './close-pool13.mjs';
import {openingQualified} from './opening13.mjs';
import {proofEarlyCap} from './proof-early-cap13.mjs';
import {writeFileSync,readFileSync,existsSync,renameSync,readdirSync} from 'node:fs';
import {dirname} from 'node:path';
const [r,seed0]=process.argv.slice(2,4).map(Number),out=process.argv[4],goal=Number(process.argv[5]||1000),mode=process.argv[6]||'mixed';
let seed=seed0;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)],num=n=>Math.floor(rand()*n);
const all=[...bank,...closeAdditions].filter(x=>x.target===r),peers=process.env.DAIFUGO_OPENING_PEERS==='1'?readdirSync(dirname(out)).filter(n=>new RegExp(`^${r}-[0-9]+\\.json$`).test(n)&&`${dirname(out)}/${n}`!==out).flatMap(n=>JSON.parse(readFileSync(`${dirname(out)}/${n}`))):[],base=[...new Map([...all.filter(x=>openingQualified(x,true)),...peers].map(x=>[x.family,x])).values()],used=new Set(base.map(x=>x.family)),rows=existsSync(out)?JSON.parse(readFileSync(out,'utf8')):[],seen=new Set(rows.map(x=>x.family)),attempted=new Set();
const pattern=x=>x.hands[0].map(c=>c>>2).join(','),counts=new Map();for(const x of [...base,...rows])counts.set(pattern(x),(counts.get(pattern(x))||0)+1);
const near=[],save=()=>{writeFileSync(out+'.tmp',JSON.stringify(rows));renameSync(out+'.tmp',out);};
function consider(hands,starter,i){hands.forEach(h=>h.sort((a,b)=>a-b));const family=hands[0].join(','),pat=hands[0].map(c=>c>>2).join(',');if(used.has(family)||seen.has(family)||(counts.get(pat)||0)>=500)return;const key=hands.flat().join(',')+'|'+starter;if(attempted.has(key))return;attempted.add(key);if(attempted.size>500000)attempted.clear();const t={id:`opening-${r}-${seed0}-${i}`,hands,starter,family,target:r,version:e.VERSION,cpu:e.CPU_VERSION};if(!openingQualified(t,true))return;const s=f.simulate(hands,starter);if(s.rank!==r||s.penalties)return;t.samples=[s];if(near.length<2000)near.push(t);else near[num(near.length)]=t;if(f.varied(t,{runs:12,seed:48871,deviation:.25})!==12)return;const m=f.robustness(t);if(m.score!==1||!m.policies.every(Boolean)||f.varied(t,{runs:100,seed:48871,deviation:.25})!==100)return;const cap={...proofEarlyCap(hands,starter,r,200000,true),method:'early-cap'};if(cap.status!=='certified')return;const x={...t,cap,robust:m,stress:f.varied(t),strict:{runs:100,matches:100,seed:48871,deviation:.25}};seen.add(family);counts.set(pat,(counts.get(pat)||0)+1);rows.push(x);save();if(rows.length%10===0)console.log({r,added:rows.length,attempt:i,patterns:counts.size});}
console.log({r,base:base.length,mode});
for(let i=0;i<2000000&&rows.length<goal;i++){
 const pool=[...base,...rows],x= i%9===0?pick(all):mode==='near'&&near.length&&i%3===0?pick(near):pick(pool.length?pool:all),hands=x.hands.map(h=>h.slice());let starter=x.starter;
 if(i%13===0){starter=num(4);}
 else if(i%7===0){let m=[0,1,2,3];for(let j=3;j>0;j--){const k=num(j+1);[m[j],m[k]]=[m[k],m[j]];}for(let p=0;p<4;p++)hands[p]=hands[p].map(c=>(c&~3)|m[c&3]);}
 else if(mode==='suit'&&i%3!==0){let u=num(13),c=(hands[0][u]&~3)|num(4);if(hands[0].includes(c))continue;const p=hands.findIndex(h=>h.includes(c)),v=hands[p].indexOf(c);[hands[0][u],hands[p][v]]=[hands[p][v],hands[0][u]];}
 else if(mode==='neighbor'&&i%2===0){let u=num(13),c=hands[0][u]+pick([-8,-4,4,8]);if(c<0||c>=52||hands[0].includes(c))continue;const p=hands.findIndex(h=>h.includes(c)),v=hands[p].indexOf(c);[hands[0][u],hands[p][v]]=[hands[p][v],hands[0][u]];}
 else{for(let j=0;j<(i%11===0?2:1);j++){const p=i%3===0?num(4):0,q=(p+1+num(3))%4,u=num(13),v=num(13);[hands[p][u],hands[q][v]]=[hands[q][v],hands[p][u]];}}consider(hands,starter,i);
}
console.log({r,added:rows.length,patterns:counts.size});
