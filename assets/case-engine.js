"use strict";
const CaseEngine=(()=>{
 const evidence=m=>m.docs.flatMap(d=>d.lines.map(l=>({...l,doc:d.id,source:d.title})));
 const availableDocs=s=>s.m.docs.filter(d=>!s.m.requests?.some(r=>r.id===d.id)||s.requested.includes(d.id));
 const availableEvidence=s=>availableDocs(s).flatMap(d=>d.lines.map(l=>({...l,doc:d.id,source:d.title})));
 const start=m=>({m,selected:m.candidates[0].id,pins:Object.fromEntries(m.candidates.map(c=>[c.id,[]])),excluded:[],requested:[],history:[]});
 const copy=s=>({selected:s.selected,pins:Object.fromEntries(Object.entries(s.pins).map(([id,a])=>[id,[...a]])),excluded:[...s.excluded]});
 function keep(s){s.history.push(copy(s));if(s.history.length>60)s.history.shift();}
 const hasCandidate=(s,id)=>s.m.candidates.some(c=>c.id===id);
 function select(s,id){if(!hasCandidate(s,id))return false;s.selected=id;return true;}
 function request(s,id){
  if(!s.m.requests?.some(r=>r.id===id)||!s.m.docs.some(d=>d.id===id))return {ok:false,reason:"unknown"};
  if(s.requested.includes(id))return {ok:true};
  if(s.requested.length>=s.m.requestLimit)return {ok:false,reason:"requestLimit"};
  s.requested.push(id);return {ok:true};
 }
 function toggle(s,id){
  if(!evidence(s.m).some(l=>l.id===id))return {ok:false,reason:"unknown"};
  if(!availableEvidence(s).some(l=>l.id===id))return {ok:false,reason:"locked"};
  const p=s.pins[s.selected];if(!p)return {ok:false,reason:"unknown"};
  const i=p.indexOf(id);
  if(i<0&&p.length>=s.m.maxPins)return {ok:false,reason:"limit"};
  keep(s);if(i>=0)p.splice(i,1);else p.push(id);
  s.excluded=s.excluded.filter(c=>c!==s.selected);
  return {ok:true};
 }
 function exclude(s){
  if(!s.pins[s.selected]?.length||s.excluded.includes(s.selected))return false;
  keep(s);s.excluded.push(s.selected);return true;
 }
 function restore(s,id=s.selected){
  if(!hasCandidate(s,id)||!s.excluded.includes(id))return false;
  keep(s);s.excluded=s.excluded.filter(c=>c!==id);return true;
 }
 function clear(s){if(!s.pins[s.selected]?.length&&!s.excluded.includes(s.selected))return false;keep(s);s.pins[s.selected]=[];s.excluded=s.excluded.filter(x=>x!==s.selected);return true;}
 function undo(s){const h=s.history.pop();if(!h)return false;Object.assign(s,h);return true;}
 function reset(s){const initial=start(s.m);s.selected=initial.selected;s.pins=initial.pins;s.excluded=initial.excluded;s.requested=initial.requested;s.history=[];return true;}
 function validProof(m,id,pins){
  if(!Array.isArray(pins)||!pins.length||pins.length>m.maxPins||new Set(pins).size!==pins.length)return false;
  const groups=m.proof[id]||[];
  const complete=groups.filter(g=>g.every(k=>pins.includes(k)));
  // All pinned notes must belong to one or more complete valid reasons: extra guesses are rejected.
  return complete.length>0&&pins.every(k=>complete.some(g=>g.includes(k)));
 }
 function enoughEvidence(s){
  const available=new Set(availableEvidence(s).map(l=>l.id));
  return s.m.candidates.filter(c=>c.id!==s.m.answer).every(c=>s.m.proof[c.id]?.some(g=>g.every(id=>available.has(id))));
 }
 function check(s){
  const {m}=s;
  if(!Array.isArray(s.requested)||new Set(s.requested).size!==s.requested.length||s.requested.some(id=>!m.requests?.some(r=>r.id===id))||s.requested.length>(m.requestLimit||0))return {ok:false,reason:"invalid"};
  if(!Array.isArray(s.excluded)||new Set(s.excluded).size!==s.excluded.length||s.excluded.some(x=>!hasCandidate(s,x)))return {ok:false,reason:"invalid"};
  if(m.requests&&!enoughEvidence(s))return {ok:false,reason:"additional",remainingRequests:m.requestLimit-s.requested.length};
  const left=m.candidates.filter(c=>!s.excluded.includes(c.id));
  if(left.length!==1)return {ok:false,reason:"remaining",remaining:left.length};
  const ids=new Set(availableEvidence(s).map(l=>l.id));
  const weak=s.excluded.filter(id=>!validProof(m,id,s.pins[id])||s.pins[id].some(p=>!ids.has(p)));
  if(weak.length||left[0].id!==m.answer)return {ok:false,reason:"evidence",weak};
  return {ok:true,reason:"success",answer:left[0].id};
 }
 return {evidence,availableDocs,availableEvidence,start,select,request,toggle,exclude,restore,clear,undo,reset,validProof,enoughEvidence,check};
})();
if(typeof module!== "undefined")module.exports=CaseEngine;
