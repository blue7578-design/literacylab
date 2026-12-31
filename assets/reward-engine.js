(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./reward-data.js"));else root.LiteracyRewardEngine=factory(root.LiteracyRewardData);})(globalThis,function(data){
"use strict";
const {games,catalog}=data,KEY="literacy-arcade-badges-v1";
const valid=new Map(games.flatMap(g=>g.stages.flat().map(id=>[g.id+":"+id,g.id])));
const recognized=new Set(catalog.map(b=>b.id)),stageSuffix=["sprout","bronze","silver","gold"];
const read=(storage,key)=>{try{const value=JSON.parse(storage.getItem(key)||"{}");return value&&typeof value==="object"&&!Array.isArray(value)?value:{}}catch{return {}}};
const day=(date=new Date())=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
const growthId=(gameIndex,stage)=>"game"+String(gameIndex+1).padStart(2,"0")+"-"+stageSuffix[stage];
function getLedger(storage){
 const raw=read(storage,KEY);
 return {earned:Object.fromEntries(Object.entries(raw.earned||{}).filter(([id])=>recognized.has(id))),days:[...new Set((Array.isArray(raw.days)?raw.days:[]).filter(x=>typeof x==="string"))],pending:[...new Set((Array.isArray(raw.pending)?raw.pending:[]).filter(x=>valid.has(x)))],retries:[...new Set((Array.isArray(raw.retries)?raw.retries:[]).filter(x=>valid.has(x)))]};
}
function stats(storage,ledger){
 let all=0,played=0,finishedGames=0,finishedStages=0,stageCounts=[0,0,0,0],stageCompleted=[0,0,0,0];
 const rows=games.map(g=>{
  const r=read(storage,"literacy-arcade-"+g.id+"-v1");
  const counts=g.stages.map((ids,i)=>{const n=ids.filter(id=>Number(r[id])>0).length;stageCounts[i]+=n;if(n===ids.length){finishedStages++;stageCompleted[i]++;}return n;});
  const total=counts.reduce((a,b)=>a+b,0);all+=total;if(total)played++;if(total===20)finishedGames++;return {id:g.id,name:g.name,color:g.color,counts,total};
 });
 const retry=ledger.retries.length,days=ledger.days.length;
 const pairs=[[all,1],[played,3],[played,6],[played,10],[stageCounts.filter(n=>n>0).length,4],[all,10],[all,30],[all,50],[all,100],[all,150],[stageCounts[2],1],[stageCounts[3],1],[retry,1],[retry,5],[stageCounts[3],10],[days,3],[days,7],[days,15],[days,30],[finishedStages,1],[finishedGames,1],[finishedGames,3],[stageCompleted[0],10],[stageCompleted[3],10],[all,200]];
 const progress={};
 rows.forEach((g,i)=>g.counts.forEach((n,j)=>progress[growthId(i,j)]=[n,5]));
 pairs.forEach((pair,i)=>progress["special"+String(i+1).padStart(2,"0")]=pair);
 return {rows,all,played,finishedGames,finishedStages,stageCounts,stageCompleted,progress};
}
function update(storage,{type="sync",game,id,date=new Date()}={}){
 const ledger=getLedger(storage),mission=game+":"+id;
 if(type!=="sync"&&!valid.has(mission))return {ledger,added:[],stats:stats(storage,ledger)};
 // Only an explicitly checked failure or successful completion counts.
 if(type==="fail"&&!ledger.retries.includes(mission)&&!ledger.pending.includes(mission))ledger.pending.push(mission);
 if(type==="success"&&Number(read(storage,"literacy-arcade-"+game+"-v1")[id])>0){
  const d=day(date);if(!ledger.days.includes(d))ledger.days.push(d);
  if(ledger.pending.includes(mission)){ledger.pending=ledger.pending.filter(x=>x!==mission);if(!ledger.retries.includes(mission))ledger.retries.push(mission);}
 }
 const report=stats(storage,ledger),added=[];
 for(const b of catalog){const [current,target]=report.progress[b.id];if(current>=target&&!Object.hasOwn(ledger.earned,b.id)){ledger.earned[b.id]=type==="success"?day(date):null;added.push(b.id);}}
 let stored=true;try{storage.setItem(KEY,JSON.stringify(ledger))}catch{stored=false;}
 return {ledger,stats:report,added,stored};
}
return {KEY,growthId,day,getLedger,stats,update};
});
