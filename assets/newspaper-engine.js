"use strict";
const NewspaperEngine=(()=>{
 const slots=m=>(m.layout||[]).filter(l=>Array.isArray(l.accept));
 const isAssembly=m=>Array.isArray(m.layout);
 const start=m=>({m,removed:[],headline:null,placed:slots(m).map(()=>null),history:[]});
 const keep=s=>{s.history.push({removed:[...s.removed],headline:s.headline,placed:[...s.placed]});if(s.history.length>80)s.history.shift();};
 function toggle(s,id){if(isAssembly(s.m)||!s.m.lines.some(l=>l.id===id))return false;keep(s);s.removed=s.removed.includes(id)?s.removed.filter(x=>x!==id):[...s.removed,id];return true;}
 function headline(s,id){if(!s.m.headlines.some(h=>h.id===id))return false;if(s.headline===id)return true;keep(s);s.headline=id;return true;}
 function assign(s,i,id){
  if(!isAssembly(s.m)||!Number.isInteger(i)||i<0||i>=s.placed.length||!s.m.sentenceCards.some(c=>c.id===id))return false;
  if(s.placed[i]===id)return true;
  keep(s);const old=s.placed.indexOf(id);
  if(old>=0)s.placed[old]=s.placed[i];
  s.placed[i]=id;return true;
 }
 function remove(s,i){if(!Number.isInteger(i)||i<0||!s.placed[i])return false;keep(s);s.placed[i]=null;return true;}
 function undo(s){const p=s.history.pop();if(!p)return false;Object.assign(s,p);return true;}
 function reset(s){keep(s);s.removed=[];s.headline=null;s.placed=slots(s.m).map(()=>null);}
 function check(m,s){
  if(!m.headlines.some(h=>h.id===s.headline))return {ok:false,reason:"noHeadline"};
  if(isAssembly(m)){
   const list=slots(m),used=s.placed;
   if(!Array.isArray(used)||used.length!==list.length)return {ok:false,reason:"invalid"};
   if(used.some(c=>!c))return {ok:false,reason:"missing"};
   if(new Set(used).size!==used.length||used.some(c=>!m.sentenceCards.some(q=>q.id===c)))return {ok:false,reason:"invalid"};
   for(let i=0;i<list.length;i++)if(!list.some(l=>l.accept.includes(used[i])))return {ok:false,reason:"sentence",slot:i,ref:list[i].ref};
   for(let i=0;i<list.length;i++)if(!list[i].accept.includes(used[i]))return {ok:false,reason:"order",slot:i,ref:list[i].ref};
  }else{
   if(s.removed.some(id=>!m.lines.some(l=>l.id===id))||new Set(s.removed).size!==s.removed.length)return {ok:false,reason:"invalid"};
   for(const l of m.lines){if(l.kind==="remove"&&!s.removed.includes(l.id))return {ok:false,reason:"inaccurate",line:l.id,ref:l.ref};if(l.kind==="keep"&&s.removed.includes(l.id))return {ok:false,reason:"essential",line:l.id,ref:l.ref};}
  }
  if(!m.headlines.some(h=>h.id===s.headline&&h.ok))return {ok:false,reason:"headline"};
  return {ok:true};
 }
 function article(s){
  let i=0;const body=isAssembly(s.m)?s.m.layout.map(l=>{if(!Array.isArray(l.accept))return l.text;const id=s.placed[i++];return s.m.sentenceCards.find(c=>c.id===id)?.text||"";}).filter(Boolean):s.m.lines.filter(l=>!s.removed.includes(l.id)).map(l=>l.text);
  return {headline:s.m.headlines.find(h=>h.id===s.headline)?.text||"",body};
 }
 return {start,toggle,headline,assign,remove,undo,reset,check,article,slots,isAssembly};
})();
if(typeof module!=="undefined")module.exports=NewspaperEngine;
