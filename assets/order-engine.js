"use strict";
const CafeEngine=(()=>{
 const createTray=()=>({bread:null,toast:null,fillings:[],drink:null,ice:null});
 const copyTray=t=>({...t,fillings:[...t.fillings]});
 const sameSet=(a,b)=>a.length===b.length && new Set(a).size===a.length && a.every(x=>b.includes(x));
 const key=t=>JSON.stringify([t.bread,t.toast,[...t.fillings].sort(),t.drink,t.ice]);
 function apply(t,action,soldOut=[]){
  const n=copyTray(t);
  if(["bread","filling","drink"].includes(action.kind) && soldOut.includes(action.value))return n;
  switch(action.kind){
   case "bread":if(!["white","wheat"].includes(action.value))return n;if(n.bread!==action.value){n.bread=action.value;n.toast=null;}break;
   case "toast":if(n.bread&&typeof action.value==="boolean")n.toast=action.value;break;
   case "filling":if(!["lettuce","ham","cheese","tomato","cucumber","egg"].includes(action.value))return n;n.fillings=n.fillings.includes(action.value)?n.fillings.filter(x=>x!==action.value):[...n.fillings,action.value];break;
   case "drink":if(!["apple","grape","milk"].includes(action.value))return n;if(n.drink!==action.value){n.drink=action.value;n.ice=n.drink==="milk"?false:null;}break;
   case "ice":if(n.drink&&n.drink!=="milk"&&typeof action.value==="boolean")n.ice=action.value;break;
  }
  return n;
 }
 function mismatches(t,a){
  const errors=[];
  if(t.bread!==a.bread||t.toast!==a.toast)errors.push("bread");
  if(!sameSet(t.fillings,a.fillings))errors.push("fillings");
  if(t.drink!==a.drink||t.ice!==a.ice)errors.push("drink");
  return errors;
 }
 function evaluate(t,order,soldOut=[]){
  const missing=[];
  if(!t.bread||typeof t.toast!=="boolean")missing.push("bread");
  if(!t.fillings.length)missing.push("fillings");
  if(!t.drink||typeof t.ice!=="boolean")missing.push("drink");
  if(missing.length)return {status:"incomplete",fields:missing};
  if([t.bread,...t.fillings,t.drink].some(x=>soldOut.includes(x)))return {status:"wrong",fields:["fillings"]};
  const candidates=order.accept.map(a=>mismatches(t,a)).sort((a,b)=>a.length-b.length);
  const best=candidates[0]||["bread","fillings","drink"];
  return {status:best.length?"wrong":"correct",fields:best};
 }
 function createSession(mission){
  return {mission,active:0,orders:mission.orders.map(o=>({tray:copyTray(o.initial||createTray()),history:[],served:false,lastAttempt:null,errors:0,feedback:null}))};
 }
 function remainingStock(session,id){
  const total=session.mission.stock?.[id];
  if(total===undefined)return Infinity;
  return Math.max(0,total-session.orders.filter(o=>o.served&&o.tray.fillings.includes(id)).length);
 }
 function available(session,id){return !session.mission.soldOut.includes(id)&&remainingStock(session,id)>0;}
 function edit(session,action){
  const o=session.orders[session.active];if(o.served)return false;
  const removing=action.kind==="filling"&&o.tray.fillings.includes(action.value);
  if(["bread","filling","drink"].includes(action.kind)&&!removing&&!available(session,action.value))return false;
  const n=apply(o.tray,action,removing?[]:session.mission.soldOut);
  if(key(n)===key(o.tray))return false;
  o.history.push(copyTray(o.tray));o.tray=n;return true;
 }
 function undo(session){
  const o=session.orders[session.active];if(o.served||!o.history.length)return false;
  o.tray=o.history.pop();return true;
 }
 function reset(session){
  const o=session.orders[session.active];if(o.served)return false;
  const original=copyTray(session.mission.orders[session.active].initial||createTray());
  if(key(o.tray)===key(original))return false;
  o.history.push(copyTray(o.tray));o.tray=original;o.feedback=null;return true;
 }
 function serve(session){
  const o=session.orders[session.active];if(o.served)return {status:"served",all:session.orders.every(x=>x.served)};
  let result=evaluate(o.tray,session.mission.orders[session.active],session.mission.soldOut);
  const shortage=o.tray.fillings.filter(id=>remainingStock(session,id)===0);
  if(result.status!=="incomplete"&&shortage.length)result={status:"wrong",fields:["fillings"],shortage};
  if(result.status==="correct"){o.served=true;o.feedback=result;return {...result,all:session.orders.every(x=>x.served)};}
  if(result.status==="wrong"){
   const k=key(o.tray);
   if(k!==o.lastAttempt){o.errors++;o.lastAttempt=k;}
  }
  o.feedback=result;return result;
 }
 return {createTray,copyTray,key,sameSet,apply,evaluate,createSession,remainingStock,available,edit,undo,reset,serve};
})();
if(typeof module!=="undefined")module.exports=CafeEngine;
