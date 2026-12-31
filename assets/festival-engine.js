"use strict";
const FestivalEngine=(()=>{
 const copy=b=>Object.fromEntries(Object.entries(b||{}).map(([k,v])=>[k,v.map(p=>({...p}))]));
 const start=m=>({m,board:copy(m.initial),history:[]});
 const event=(m,id)=>m.events.find(e=>e.id===id);
 const closed=(m,venue,slot)=>m.closed?.find(c=>c.venue===venue&&c.slot===slot);
 const same=(a,b)=>a?.venue===b?.venue&&a?.slot===b?.slot;
 const sorted=cells=>[...cells].sort((a,b)=>a.slot-b.slot||a.venue.localeCompare(b.venue));
 const first=cells=>sorted(cells)[0],end=cells=>Math.max(...cells.map(c=>c.slot))+1;
 const occupied=(board,p,excludeId,excludeCell)=>Object.entries(board).some(([id,cells])=>cells.some(c=>same(c,p)&&!(id===excludeId&&same(c,excludeCell))));
 function physical(m,board,id,p,excludeCell){
  if(!event(m,id)||!m.venues.some(v=>v.id===p?.venue)||!Number.isInteger(p.slot)||p.slot<0||p.slot>=m.slots)return {ok:false,reason:"bounds"};
  if(closed(m,p.venue,p.slot))return {ok:false,reason:"closed"};
  if(occupied(board,p,id,excludeCell))return {ok:false,reason:"overlap"};
  return {ok:true};
 }
 function keep(s){s.history.push(copy(s.board));if(s.history.length>80)s.history.shift();}
 function place(s,id,venue,slot){
  if(s.m.locked?.includes(id))return {ok:false,reason:"locked"};
  const e=event(s.m,id),cells=s.board[id]||[];
  if(!e)return {ok:false,reason:"bounds"};
  if(cells.length>=e.duration)return {ok:false,reason:"full"};
  const p={venue,slot:+slot},r=physical(s.m,s.board,id,p);if(!r.ok)return r;
  keep(s);s.board[id]=[...cells,p];return {ok:true};
 }
 function move(s,id,fromVenue,fromSlot,toVenue,toSlot){
  if(s.m.locked?.includes(id))return {ok:false,reason:"locked"};
  const cells=s.board[id],from={venue:fromVenue,slot:+fromSlot},p={venue:toVenue,slot:+toSlot};
  if(!cells?.some(c=>same(c,from)))return {ok:false,reason:"missing"};
  if(same(from,p))return {ok:true};
  const r=physical(s.m,s.board,id,p,from);if(!r.ok)return r;
  keep(s);s.board[id]=cells.map(c=>same(c,from)?p:c);return {ok:true};
 }
 function remove(s,id,venue,slot){
  const p={venue,slot:+slot},cells=s.board[id];
  if(s.m.locked?.includes(id)||!cells?.some(c=>same(c,p)))return false;
  keep(s);s.board[id]=cells.filter(c=>!same(c,p));if(!s.board[id].length)delete s.board[id];return true;
 }
 function undo(s){const b=s.history.pop();if(!b)return false;s.board=b;return true;}
 function reset(s){keep(s);s.board=copy(s.m.initial);return true;}
 function ruleOK(m,b,r){
  const cells=b[r.event],a=b[r.first]||b[r.a],z=b[r.second]||b[r.b];
  switch(r.kind){
   case "time":return first(cells).slot===r.slot;
   case "venue":return cells.every(c=>c.venue===r.venue);
   case "window":return first(cells).slot>=r.earliest&&end(cells)<=r.latestEnd;
   case "sameStart":return first(a).slot===first(z).slot;
   case "sameVenue":return first(a).venue===first(z).venue;
   case "venueChoice":return cells.every(c=>r.venues.includes(c.venue));
   case "next":return end(a)===first(z).slot;
   case "before":return end(a)<=first(z).slot;
   case "exactGap":return end(a)+r.gap===first(z).slot;
   case "minGap":return end(a)+r.gap<=first(z).slot;
   case "separate":return end(a)+r.gap<=first(z).slot||end(z)+r.gap<=first(a).slot;
   default:return false;
  }
 }
 function check(m,b){
  for(const id of Object.keys(b))if(!event(m,id)||!Array.isArray(b[id]))return {ok:false,reason:"bounds"};
  for(const id of m.locked||[]){const p=b[id],q=m.initial?.[id];if(!p||p.length!==q.length||!q.every(c=>p.some(d=>same(c,d))))return {ok:false,reason:"locked"};}
  const seen=[];
  for(const e of m.events){
   const cells=b[e.id]||[];
   if(cells.length!==e.duration)return {ok:false,reason:cells.length>e.duration?"full":"missing"};
   for(const p of cells){
    const r=physical(m,{},e.id,p);if(!r.ok)return r;
    if(seen.some(c=>same(c,p)))return {ok:false,reason:"overlap"};seen.push(p);
   }
   const a=sorted(cells),p=a[0],note=e.patternNote||m.rules.find(r=>r.event===e.id||r.first===e.id||r.second===e.id)?.note;
   if(!a.every(c=>c.venue===p.venue))return {ok:false,reason:"splitVenue",note};
   const offsets=e.offsets||Array.from({length:e.duration},(_,i)=>i);
   if(!a.every((c,i)=>c.slot===p.slot+offsets[i]))return {ok:false,reason:e.offsets?"pause":"continuous",note};
   if(e.emptyBreak){
    for(let i=p.slot;i<end(a);i++)if(!a.some(c=>c.slot===i)&&occupied(b,{venue:p.venue,slot:i}))return {ok:false,reason:"breakOccupied",note};
   }
  }
  const fail=m.rules.find(r=>!ruleOK(m,b,r));
  if(fail)return {ok:false,reason:fail.kind,note:fail.note};
  return {ok:true,reason:"success"};
 }
 return {start,copy,event,closed,physical,place,move,remove,undo,reset,check,ruleOK};
})();
if(typeof module!=="undefined")module.exports=FestivalEngine;
