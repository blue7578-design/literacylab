"use strict";
const PostEngine=(()=>{
 const copy=b=>Object.fromEntries(Object.entries(b).map(([k,v])=>[k,[...v]]));
 const start=m=>({m,board:Object.fromEntries(m.letters.map(l=>[l.id,[null,null]])),history:[]});
 const keep=s=>{s.history.push(copy(s.board));if(s.history.length>80)s.history.shift();};
 function assign(s,letter,slot,card){
  if(!s.board[letter]||![0,1].includes(slot)||!s.m.cards.some(c=>c.id===card))return false;
  if(s.board[letter][slot]===card)return true;
  keep(s);
  for(const v of Object.values(s.board))for(let i=0;i<2;i++)if(v[i]===card)v[i]=null;
  s.board[letter][slot]=card;return true;
 }
 function remove(s,letter,slot){if(!s.board[letter]?.[slot])return false;keep(s);s.board[letter][slot]=null;return true;}
 function undo(s){const b=s.history.pop();if(!b)return false;s.board=b;return true;}
 function reset(s){keep(s);s.board=start(s.m).board;}
 function check(m,b){
  const all=[];
  for(const l of m.letters){
   const v=b[l.id];
   if(!Array.isArray(v)||v.length!==2||v.some(c=>!c))return {ok:false,reason:"missing",letter:l.id};
   for(let i=0;i<2;i++){if(all.includes(v[i])||!m.cards.some(c=>c.id===v[i]))return {ok:false,reason:"invalid",letter:l.id};all.push(v[i]);}
  }
  for(const l of m.letters)for(let i=0;i<2;i++)if(!l.accept[i].includes(b[l.id][i]))return {ok:false,reason:i===0?"empathy":"next",letter:l.id,slot:i};
  if(m.compatiblePlans&&!m.compatiblePlans.some(plan=>plan.length===m.letters.length&&plan.every((id,i)=>id===b[m.letters[i].id][1])))return {ok:false,reason:"plan"};
  return {ok:true};
 }
 return {start,assign,remove,undo,reset,check};
})();
if(typeof module!=="undefined")module.exports=PostEngine;
