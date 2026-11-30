import {start,legal,step,cpu,label,rank,shape,VERSION,CPU_VERSION} from './engine13.mjs?v=24';
import {bank} from './bank13-certified.mjs?v=24';
import {drawReward,RTP} from './reward.mjs?v=5';
import {shouldAutoPass,canManualPass} from './auto-pass.mjs?v=34';
import {playerRank,revivalOrder} from './early-result.mjs?v=28';
import {playableCards,actionLog} from './presentation.mjs?v=30';
import {sound,unlockSound,isMuted,setMuted} from './sound.mjs?v=30';
import {eligibleClose,closeCounts,closeAdditions} from './close-pool13.mjs?v=33';
const $=s=>document.querySelector(s),names=['あなた','レオン','ルビー','セレーネ'],suits=['♠','♥','♦','♣'],ranks=['3','4','5','6','7','8','9','10','J','Q','K','A','2'];
let state=null,scenario=null,reward=null,selected=new Set(),busy=false,autoPassing=false,history=[],ticket=0,settled=false,bet=1000,credits=100000,transitioning=false,speed=1;
try{const v=Number(localStorage.getItem('df-speed'));if([1,1.5,2].includes(v))speed=v}catch{}
const storyImages=['comic-leon10.webp','comic-ruby10.webp','comic-selene10.webp','decree7.webp'].map(src=>{const img=new Image();img.src='./'+src;return img});
const certified=[...bank,...closeAdditions].filter(x=>x.cap?.status==='certified'&&x.version===VERSION&&x.cpu===CPU_VERSION&&x.strict?.runs===100&&x.strict?.matches===100&&x.strict?.seed===48871&&x.strict?.deviation===.25&&x.robust?.score===1&&x.robust?.policies?.length===3&&x.robust.policies.every(Boolean));const allowed=certified.filter(eligibleClose);const ready=bank.length===8000&&[1,2,3,4].every(r=>closeCounts[r-1]===3000&&allowed.filter(x=>x.target===r).length===3000);
const pause=ms=>new Promise(r=>setTimeout(r,ms/speed)),fmt=n=>n.toLocaleString('ja-JP'),random=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
const settings=document.createElement('div');settings.className='settings';settings.innerHTML='<button type="button" id="soundToggle" aria-label="効果音切替"></button><button type="button" id="speedToggle" aria-label="演出速度切替"></button>';$('.summary').after(settings);
function refreshSettings(){$('#soundToggle').textContent=isMuted()?'音 OFF':'音 ON';$('#soundToggle').setAttribute('aria-pressed',String(!isMuted()));$('#speedToggle').textContent='速度 ×'+speed;document.documentElement.style.setProperty('--speed',speed);}
$('#soundToggle').onclick=()=>{setMuted(!isMuted());refreshSettings();sound('select')};$('#speedToggle').onclick=()=>{speed=[1,1.5,2][([1,1.5,2].indexOf(speed)+1)%3];try{localStorage.setItem('df-speed',String(speed))}catch{}refreshSettings()};refreshSettings();document.addEventListener('pointerdown',unlockSound,{once:true});
const recent=document.createElement('div');recent.className='recent-log';recent.setAttribute('aria-label','直近の対戦履歴');$('#last').after(recent);
const standings=document.createElement('ol');standings.className='standings';standings.setAttribute('aria-label','最終順位');$('.result-grid').after(standings);const standingsNote=document.createElement('p');standingsNote.className='standings-note';standingsNote.textContent='残りのCPU順位は自動集計';standings.after(standingsNote);
function showStandings(){const order=revivalOrder(state);standings.replaceChildren(...order.map((p,i)=>{const li=document.createElement('li');li.className=p===0?'self':'';li.textContent=(i+1)+'着　'+names[p];return li}));sound('result');}
// Presentation only: game state and certified CPU policy are unchanged.
const helper=document.createElement('div');helper.className='hand-helper';helper.innerHTML='<span id="handMessage" aria-live="polite">カードを選択してください</span><span class="selection-count" id="selectionCount">0枚選択</span><button type="button" id="clearSelection">解除</button>';$('#hand').before(helper);
const owner=document.createElement('div');owner.className='field-owner';owner.id='fieldOwner';$('#field').before(owner);
$('#clearSelection').onclick=()=>{if(!busy&&state?.turn===0){selected.clear();draw()}};
function updateTableUI(can,moves,match,done){for(let i=1;i<=3;i++){const p=$('#cpu'+i);p.dataset.status=state.passed&(1<<i)?'pass':'';}$('#revolution').classList.toggle('is-active',state.rev);$('#binding').classList.toggle('is-active',!!state.lock);owner.textContent=state.field?names[state.field.owner]+'の出札 ・ '+(state.field.type==='run'?'階段':state.field.n===1?'単体':state.field.n+'枚組'):'場が空いています';$('#selectionCount').textContent=selected.size+'枚選択';$('#clearSelection').disabled=!can||!selected.size;$('#handMessage').textContent=done?'対戦終了':autoPassing?'出せる札なし・自動パス':transitioning?'場の更新中':state.passed&1?'パス済み・場流し待ち':!can?'対戦相手のターン':match?'出札できます':selected.size?'組み合わせを確認してください':moves.some(a=>a.length)?'カードを選択してください':'出せるカードがありません';$('#play').textContent=match?selected.size+'枚出す':'カードを出す';}
$('#rtp').textContent=(RTP*100).toFixed(2)+'%';$('#balance').textContent=fmt(credits);
function card(c,interactive=false){let b=document.createElement(interactive?'button':'div');b.dataset.card=String(c);b.className='card'+([1,2].includes(c%4)?' red':'');b.innerHTML='<span class="corner">'+ranks[rank(c)]+'<small>'+suits[c%4]+'</small></span><strong><span>'+ranks[rank(c)]+'</span>'+suits[c%4]+'</strong><span class="corner bottom">'+ranks[rank(c)]+'<small>'+suits[c%4]+'</small></span>';if(interactive){b.setAttribute('aria-label',label(c));b.classList.toggle('selected',selected.has(c));b.setAttribute('aria-pressed',String(selected.has(c)));b.onclick=()=>{if(busy||state.turn!==0)return;selected.has(c)?selected.delete(c):selected.add(c);sound('select');draw()};}return b}
let cueTimer;function clearCue(){clearTimeout(cueTimer);const c=$('#cue');c.classList.remove('show');c.querySelector('strong').textContent='';c.querySelector('small').textContent='';delete c.dataset.kind;}
function cue(title,sub=''){clearCue();let c=$('#cue');c.querySelector('strong').textContent=title;c.querySelector('small').textContent=sub;void c.offsetWidth;c.dataset.kind=title==='革命'?'revolution':title==='8 CUT'?'eight':title==='縛り'?'lock':title==='PASS'?'pass':title==='場流れ'?'flow':'rank';c.classList.add('show');cueTimer=setTimeout(clearCue,1250/speed);}
function draw(){if(!state)return;let done=playerRank(state)!==null;$('#turn').textContent=done?'対戦終了':transitioning?'場の更新中':autoPassing?'あなた：自動パス':state.turn===0?'あなたのターン':names[state.turn]+'のターン';$('#turn').classList.toggle('your-turn',!done&&!transitioning&&state.turn===0);$('#revolution').textContent=state.rev?'革命中：3が最強':'通常：2が最強';$('#binding').textContent=state.lock?'縛り '+suits.filter((_,i)=>state.lock&(1<<i)).join(''):'縛りなし';let fieldKey=state.field?state.field.cards.join(','):'empty';if($('#field').dataset.key!==fieldKey){$('#field').dataset.key=fieldKey;$('#field').replaceChildren(...(state.field?state.field.cards.map(c=>card(c)):[Object.assign(document.createElement('span'),{className:'empty',textContent:'新しい場'})]));$('#field').classList.remove('land');void $('#field').offsetWidth;$('#field').classList.add('land');}for(let i=1;i<=3;i++){let p=$('#cpu'+i),finished=state.finish.length===4?state.finish.indexOf(i):state.good.includes(i)?state.good.indexOf(i):state.bad.includes(i)?3-state.bad.indexOf(i):-1;p.classList.toggle('active',!done&&!transitioning&&state.turn===i);p.classList.toggle('finished',finished>=0);p.querySelector('.count').textContent=finished>=0?(finished+1)+'着':state.h[i].length+' 枚';p.querySelector('.backs').replaceChildren(...Array.from({length:Math.min(state.h[i].length,13)},()=>Object.assign(document.createElement('i'),{className:'back'})));}
let can=state.turn===0&&!busy&&!done,moves=can?legal(state):[],match=moves.some(a=>a.length&&a.length===selected.size&&a.every(c=>selected.has(c)));const available=playableCards(moves,selected);let h=[...state.h[0]];if($('#sort').checked)h.sort((a,b)=>(a%4)-(b%4)||a-b);
$('#hand').replaceChildren(...h.map(c=>{let b=card(c,true);b.disabled=!can;if(can&&available.has(c))b.classList.add('possible');return b}));$('#hcount').textContent=h.length+' 枚';$('#play').disabled=!can||!match;$('#pass').disabled=!can||!canManualPass(state,moves,busy);$('#pass').title=state.field?'出せるカードがあってもパスできます':'場が空いているため出札が必要です';updateTableUI(can,moves,match,done);$('#log').textContent=history.join('\n');$('#start').disabled=!done;$('#base').disabled=!done;if(done&&!settled){settled=true;finish(ticket)}}
function act(a){clearCue();const prev=state,p=prev.turn;state=step(prev,a);const event=actionLog(names,prev,state,a,autoPassing);history.push(...event.rows);$('#last').textContent=event.flow?'場流れ：'+event.flow:event.rows[0];recent.textContent=history.slice(-3).join(' ／ ');if(event.flow){cue(event.flow==='8切り'?'8 CUT':'場流れ',event.flow);sound('flow');}else if(!a.length){if(!autoPassing)cue('PASS',names[p]);sound('pass');}else if(prev.rev!==state.rev){cue('革命','カードの強さが逆転');sound('revolution');}else if(state.lastPenalty===p){cue('反則上がり',names[p]);sound('penalty');}else if(!prev.lock&&state.lock){cue('縛り','マークを制限');sound('revolution');}else if(state.good.includes(p)){cue((state.good.indexOf(p)+1)+'位',names[p]);sound('rank');}else{sound('play');if(state.h[p].length===1)cue('LAST ONE',names[p]);}transitioning=$('#cue').classList.contains('show');selected.clear();}
async function advance(t){busy=true;draw();while(state&&!settled&&playerRank(state)===null){if(transitioning){await pause(1250);if(ticket!==t)return;clearCue();transitioning=false;if(!state.field)$('#last').textContent='新しい場';draw();}if(state.turn===0){if(!shouldAutoPass(state,legal(state)))break;autoPassing=true;selected.clear();draw();cue('PASS','あなた・出せるカードがありません');sound('pass');await pause(1000);if(ticket!==t)return;act([]);autoPassing=false;draw();continue;}await pause(650);if(ticket!==t)return;act(cpu(state));draw();}if(ticket===t){autoPassing=false;transitioning=false;clearCue();busy=false;draw()}}
async function finish(t){showStandings();let actual=playerRank(state);$('#result').dataset.actual=String(actual);$('#wheel').hidden=true;if(actual<reward.rank){credits+=bet;$('#balance').textContent=fmt(credits);$('#actual').textContent=actual+'着';$('#rewardRank').textContent=reward.rank+'着相当';$('#rewardValue').textContent='返却';$('#resultText').textContent='検証不整合：テスト消費Cを返却。';$('#again').disabled=false;$('#result').showModal();return;}let amount=Math.round(bet*reward.mult);$('#actual').textContent=actual+'着';$('#rewardRank').textContent=reward.rank+'着相当';$('#resultText').textContent=actual!==reward.rank?'事前抽選の報酬を適用します。対戦順位はそのままです。':'対戦結果と事前報酬ランクが一致しました。';$('#rewardValue').textContent='—';$('#wheel').hidden=reward.rank!==1;$('#again').disabled=true;if(actual>reward.rank){await royalDecree(actual,reward.rank);if(ticket!==t)return;}$('#result').showModal();if(reward.rank===1){await spinRewardReel(reward.mult);if(ticket!==t)return;}credits+=amount;$('#balance').textContent=fmt(credits);$('#rewardValue').textContent=fmt(amount)+' C（×'+reward.mult+'）';$('#again').disabled=false;}
$('#start').onclick=()=>{if(state&&!settled)return;if(!ready){$('#notice').textContent='全着順の検証が完了していません。対戦開始できません。';return;}bet=Number($('#base').value);if(credits<bet){$('#notice').textContent='テスト残高不足。補充を押してください。';return}reward=drawReward(random);let pool=allowed.filter(x=>x.target===reward.rank);if(!pool.length){$('#notice').textContent='検証済みシナリオがありません';return}ticket++;scenario=pool[Math.floor(random()*pool.length)];state=start(scenario.hands,scenario.starter);credits-=bet;settled=false;transitioning=false;autoPassing=false;clearCue();selected.clear();history=[];recent.textContent='';unlockSound();$('#balance').textContent=fmt(credits);$('#assigned').textContent=reward.rank+'着相当';$('#notice').textContent='事前抽選済み・全合法手で上振れなしを検証済み';$('#last').textContent='配札完了';$('#intro').hidden=true;$('#table').hidden=false;document.body.classList.add('in-match');$('#table').classList.remove('deal');void $('#table').offsetWidth;$('#table').classList.add('deal');setTimeout(()=>$('#table').classList.remove('deal'),400);advance(ticket)};
$('#play').onclick=()=>{if(!busy&&state?.turn===0){try{act([...selected]);advance(ticket)}catch(e){$('#notice').textContent=e.message}}};
$('#pass').onclick=()=>{if(state&&!settled&&canManualPass(state,legal(state),busy)){act([]);advance(ticket)}};
$('#sort').onchange=draw;$('#again').onclick=()=>{$('#result').close();$('#assigned').textContent='未抽選';$('#notice').textContent='対戦開始時に報酬を抽選します';$('#start').disabled=false;$('#base').disabled=false;$('#intro').hidden=false;$('#table').hidden=true;document.body.classList.remove('in-match')};
$('#refill').onclick=()=>{if(!state||settled){credits+=100000;$('#balance').textContent=fmt(credits);$('#notice').textContent='無料テストコインを補充しました'}};
$('#info').onclick=()=>$('#rules').showModal();$('#closeRules').onclick=()=>$('#rules').close();

$('#result').addEventListener('cancel',e=>e.preventDefault());

function royalDecree(actual,assigned){
const d=$('#revival'),art=$('#revivalArt'),b=$('#revivalContinue'),order=revivalOrder(state),first=order[0],target=order[assigned-1];
let panel=0,timer;
$('#comicWinner').textContent=names[first];$('#comicTarget').textContent=names[target];
$('#revivalActual').textContent=actual+'着';$('#revivalRank').textContent=assigned+'着相当';$('#promotionRank').textContent=assigned+'着';
return new Promise(resolve=>{
function paint(){
clearTimeout(timer);
const promotion=panel===4;
art.dataset.actor=String(panel===0?first:target);art.dataset.panel=String(panel);d.classList.toggle('promotion-mode',promotion);d.classList.toggle('cinematic-mode',!promotion);
$('#comicNumber').textContent=promotion?'恩賞確定':(panel+1)+' / 4';
$('#revivalTitle').textContent=promotion?'報酬ランク昇格':'漫画の物語演出';
$('#revivalRanks').hidden=!promotion;$('#promotionArt').hidden=!promotion;
$('#revivalDisclosure').textContent=promotion?'実際の対戦順位は'+actual+'着のままです。報酬は対戦開始時に確定しています。':'フィクション演出・実際の対戦に不正はありません。';
b.textContent=promotion?'報酬を確認':'次へ';
art.classList.remove('comic-enter');void art.offsetWidth;art.classList.add('comic-enter');
if(!promotion)timer=setTimeout(next,[1350,1550,1600,1600][panel]/speed);
}
function next(){clearTimeout(timer);if(panel<4){panel++;paint();return}b.onclick=null;d.close();resolve();}
b.onclick=next;paint();d.showModal();b.focus();
});
}
async function spinRewardReel(mult){
const strip=$('#reelStrip'),status=$('#reelStatus'),windowEl=$('.reel-window');
const values=[2,3,4,5];const stop=24+values.indexOf(mult);
strip.replaceChildren(...Array.from({length:stop+3},(_,i)=>{const el=document.createElement('div');el.className='reel-cell';el.textContent='×'+values[i%4];return el}));
strip.style.transition='none';strip.style.transform='translateY(0)';$('#wheel').classList.remove('reel-stopped');status.textContent='事前抽選済み倍率を表示中';
const height=windowEl.clientHeight;void strip.offsetHeight;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
strip.style.transition=reduced?'none':'transform '+(2.7/speed)+'s cubic-bezier(.12,.68,.14,1)';
strip.style.transform='translateY(-'+(stop*height)+'px)';
if(!reduced)await pause(2750);
$('#wheel').classList.add('reel-stopped');status.textContent='倍率確定';
}
$('#revival').addEventListener('cancel',e=>e.preventDefault());
