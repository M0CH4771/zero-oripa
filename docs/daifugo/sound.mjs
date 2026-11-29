let ctx=null,muted=false;
try{muted=localStorage.getItem('df-muted')==='1'}catch{}
export function isMuted(){return muted;}
export function setMuted(value){muted=value;try{localStorage.setItem('df-muted',value?'1':'0')}catch{}if(!muted)unlockSound();}
export function unlockSound(){if(muted)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx??=new AC();if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}}
export function sound(type){if(muted||!ctx||ctx.state!=='running')return;const patterns={play:[440,660],pass:[270],flow:[520,780],revolution:[330,440,660],rank:[523,659,784],result:[523,659,784,1047],penalty:[220,165],select:[700]};const notes=patterns[type]||patterns.play;try{notes.forEach((f,i)=>{const t=ctx.currentTime+i*.075,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(type==='select'?.035:.075,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.14);});}catch{}}
