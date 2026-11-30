// Forced pass only. A legal, nonempty move always remains a player decision.
export function shouldAutoPass(state,moves){
  return !!state&&state.turn===0&&state.finish.length<4&&moves.some(a=>a.length===0)&&!moves.some(a=>a.length>0);
}
// Passing is a choice whenever the rules list it, regardless of playable cards.
export function canManualPass(state,moves,busy=false){
  return !!state&&!busy&&state.turn===0&&state.finish.length<4&&moves.some(a=>a.length===0);
}
