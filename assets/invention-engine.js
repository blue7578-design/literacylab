"use strict";
const InventEngine=(()=>{
 const {parts}=typeof InventData!=="undefined"?InventData:require("./invention-data.js");
 const v=[[-1,0],[0,1],[1,0],[0,-1]];
 const copy=b=>Object.fromEntries(Object.entries(b||{}).map(([p,x])=>[p,{...x}]));
 const ports=(piece)=>parts[piece.part].ports.map(d=>(d+piece.rot)%4);
 const opposite=d=>(d+2)%4;
 const neighbor=(pos,d)=>{const [r,c]=pos.split(",").map(Number);return (r+v[d][0])+","+(c+v[d][1]);};
 const inBounds=(m,pos)=>{const [r,c]=pos.split(",").map(Number);return Number.isInteger(r)&&Number.isInteger(c)&&r>=1&&r<=m.rows&&c>=1&&c<=m.cols;};
 const endpoint=(m,pos)=>m.source.pos===pos||m.goals.some(g=>g.pos===pos);
 const isEditable=(m,pos)=>inBounds(m,pos)&&!endpoint(m,pos)&&!m.fixed?.[pos]&&!m.blocked?.includes(pos);
 const start=m=>({m,board:copy(m.initial),history:[]});
 const remaining=(s,part)=>Math.max(0,(s.m.stock[part]||0)-Object.values(s.board).filter(p=>p.part===part).length);
 function keep(s){s.history.push(copy(s.board));if(s.history.length>60)s.history.shift();}
 function place(s,pos,part,rot=0){
  if(!isEditable(s.m,pos)||!parts[part]||!s.m.stock[part])return false;
  const old=s.board[pos];const r=((rot%4)+4)%4;
  if(old?.part===part&&old.rot===r)return false;
  if(remaining(s,part)===0&&old?.part!==part)return false;
  keep(s);s.board[pos]={part,rot:r};return true;
 }
 function remove(s,pos){if(!isEditable(s.m,pos)||!s.board[pos])return false;keep(s);delete s.board[pos];return true;}
 function rotate(s,pos){if(!isEditable(s.m,pos)||!s.board[pos])return false;keep(s);s.board[pos].rot=(s.board[pos].rot+1)%4;return true;}
 function move(s,from,to){if(from===to||!isEditable(s.m,from)||!isEditable(s.m,to)||!s.board[from])return false;keep(s);const other=s.board[to];s.board[to]=s.board[from];if(other)s.board[from]=other;else delete s.board[from];return true;}
 function undo(s){if(!s.history.length)return false;s.board=s.history.pop();return true;}
 function reset(s){keep(s);s.board=copy(s.m.initial);return true;}
 function boardValid(m,board){
  const count={};for(const [pos,p] of Object.entries(board)){
   if(!isEditable(m,pos)||!parts[p.part]||!Number.isInteger(p.rot)||p.rot<0||p.rot>3)return false;
   count[p.part]=(count[p.part]||0)+1;if(count[p.part]>(m.stock[p.part]||0))return false;
  }return true;
 }
 function trace(m,board,on=true){
  const all={...m.fixed,...board},reached={},lit=new Set([m.source.pos]),issues=[],depth={[m.source.pos]:0};
  const report=(code,pos)=>{if(!issues.some(x=>x.code===code&&x.pos===pos))issues.push({code,pos});};
  function pass(pos,from,route,trail){
   if(!inBounds(m,pos)||pos===m.source.pos){report("connection",pos);return;}
   if(trail.has(pos)){report("connection",pos);return;}
   const dest=m.goals.find(g=>g.pos===pos);
   if(dest){if(dest.port!==from){report("connection",pos);return;}if(reached[pos]){report("connection",pos);return;}reached[pos]=route;lit.add(pos);depth[pos]=route.length+1;return;}
   const q=all[pos];if(!q||!ports(q).includes(from)){report("connection",pos);return;}
   if(lit.has(pos)){report("connection",pos);return;}
   const p=parts[q.part];
   lit.add(pos);depth[pos]=route.length+1;
   if(p.input!==undefined&&(p.input+q.rot)%4!==from){report("direction",pos);return;}
   if(q.part==="switch"&&!on)return;
   const nextTrail=new Set(trail);nextTrail.add(pos);
   const nextRoute=[...route,q.part];
   const exits=p.output!==undefined?[(p.output+q.rot)%4]:ports(q).filter(d=>d!==from);
   for(const d of exits)pass(neighbor(pos,d),opposite(d),nextRoute,nextTrail);
  }
  pass(neighbor(m.source.pos,m.source.port),opposite(m.source.port),[],new Set([m.source.pos]));
  return {reached,lit:[...lit],issues,depth,on};
 }
 function check(m,board){
  if(m.maxPieces&&Object.keys(board).length+Object.keys(m.fixed||{}).length>m.maxPieces)return {ok:false,reason:"budget",runs:[]};
  if(!boardValid(m,board))return {ok:false,reason:"stock",runs:[]};
  const cases=m.cases||[{on:true,expect:m.goals.map(g=>g.pos),label:"시험 작동"}];
  const runs=cases.map(c=>({...trace(m,board,c.on),expect:c.expect,label:c.label}));
  for(const run of runs){
   if(run.issues.length)return {ok:false,reason:run.issues.some(x=>x.code==="direction")?"direction":"connection",runs};
   if(run.expect.some(pos=>!Object.hasOwn(run.reached,pos))||Object.keys(run.reached).some(pos=>!run.expect.includes(pos)))return {ok:false,reason:m.cases?"condition":"goal",runs};
   for(const g of m.goals){
    if(!Object.hasOwn(run.reached,g.pos))continue;
    const route=run.reached[g.pos];
    if((g.required||[]).some(p=>!route.includes(p))||(g.forbidden||[]).some(p=>route.includes(p)))return {ok:false,reason:"condition",runs};
    if(g.ordered){let last=-1;for(const p of g.ordered){let i=route.indexOf(p,last+1);if(i<0)return {ok:false,reason:"condition",runs};last=i;}}
   }
   if(run.on&&Object.keys({...m.fixed,...board}).some(p=>!run.lit.includes(p)))return {ok:false,reason:"extra",runs};
  }
  const all={...m.fixed,...board};
  for(const rule of m.rules||[]){
   const piece=all[rule.pos];
   if(!piece||piece.part!==rule.part||(rule.rot!==undefined&&piece.rot!==rule.rot)||(rule.ports&&!rule.ports.every(d=>ports(piece).includes(d))))return {ok:false,reason:"layout",runs};
  }
  return {ok:true,reason:"success",runs};
 }
 return {ports,remaining,start,place,remove,rotate,move,undo,reset,trace,check,copy,isEditable};
})();
if(typeof module!=="undefined")module.exports=InventEngine;
