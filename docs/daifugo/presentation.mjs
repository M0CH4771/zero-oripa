import {shape,rank,label} from './engine13.mjs?v=24';
export function fieldFlow(before,after,action){
  if(after.field||after.finish.length===4)return null;
  if(action.length&&shape(action).type==='group'&&rank(action[0])===5)return '8切り';
  if(before.field||action.length)return '全員パス・場流し';
  return null;
}
export function playableCards(moves,selected){
  const compatible=moves.filter(a=>a.length&&[...selected].every(c=>a.includes(c)));
  return new Set(compatible.flat());
}
export function actionLog(names,before,after,action,auto=false){
  const rows=[names[before.turn]+'：'+(action.length?action.map(label).join(' '):auto?'自動パス':'パス')];
  if(before.rev!==after.rev)rows.push(after.rev?'革命：強さが逆転':'革命返し：通常に戻る');
  if(!before.lock&&after.lock)rows.push('縛り成立');
  const flow=fieldFlow(before,after,action);if(flow)rows.push('場流れ：'+flow);
  if(after.lastPenalty===before.turn)rows.push(names[before.turn]+'：反則上がり');
  else if(after.good.includes(before.turn)&&!before.good.includes(before.turn))rows.push(names[before.turn]+'：'+(after.good.indexOf(before.turn)+1)+'着確定');
  return {rows,flow};
}
