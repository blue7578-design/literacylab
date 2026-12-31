(()=>{
"use strict";
const D=window.LiteracyRewardData,E=window.LiteracyRewardEngine;if(!D||!E)return;
const storage=window.LiteracyProfile?.storage||window.localStorage,byId=id=>document.getElementById(id),catalog=new Map(D.catalog.map(b=>[b.id,b]));
const stages=["씨앗","새싹","나무","숲"],sections=[["탐험과 발견",0,5],["차곡차곡 성장",5,10],["도전과 끈기",10,15],["꾸준한 놀이 습관",15,19],["특별 성취",19,25]];
let current=E.update(storage),tab="growth",selected=null,queue=[],scheduled=false,recordDialog,awardDialog;
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const earned=id=>Object.hasOwn(current.ledger.earned,id);
const img=(b,cls="")=>'<img class="'+cls+'" src="assets/badges/'+esc(b.file)+'" alt="" draggable="false" loading="'+(cls?"eager":"lazy")+'">';
const closeBtn='<button type="button" class="lr-close" data-lr="close" aria-label="닫기">×</button>';
const badge=(id,caption)=>{const b=catalog.get(id),[n,target]=current.stats.progress[id];return '<button type="button" class="lr-badge '+(earned(id)?"lr-earned":"lr-locked")+(selected===id?" lr-selected":"")+'" data-lr-badge="'+id+'" aria-label="'+esc(b.name)+', '+(earned(id)?"획득 완료":n+" / "+target)+'" aria-pressed="'+(selected===id)+'">'+img(b)+'<strong>'+esc(caption||b.name)+'</strong><span>'+ (earned(id)?"획득 완료":Math.min(n,target)+" / "+target)+'</span></button>'};
function ensure(){
 if(recordDialog)return;
 recordDialog=document.createElement("dialog");recordDialog.id="lr-record";recordDialog.className="lr-dialog";recordDialog.setAttribute("aria-labelledby","lr-title");
 awardDialog=document.createElement("dialog");awardDialog.id="lr-award";awardDialog.className="lr-dialog";awardDialog.setAttribute("aria-labelledby","lr-award-title");
 document.body.append(recordDialog,awardDialog);
 for(const dialog of [recordDialog,awardDialog]){
  dialog.addEventListener("click",e=>{const button=e.target.closest("[data-lr],[data-lr-badge]");if(!button)return;const a=button.dataset.lr;if(a==="close"){dialog.close();return}
   if(a==="record"){awardDialog.close();openRecord();return}
   if(a==="growth"||a==="special"){tab=a;selected=null;renderRecord(true);return}
   if(button.dataset.lrBadge){selected=button.dataset.lrBadge;renderDetail();for(const node of recordDialog.querySelectorAll("[data-lr-badge]")){const active=node.dataset.lrBadge===selected;node.classList.toggle("lr-selected",active);node.setAttribute("aria-pressed",active);}return;}
  });
  dialog.addEventListener("cancel",e=>{e.preventDefault();dialog.close();});
 }
 awardDialog.addEventListener("close",()=>{if(queue.length)schedule()});
}
function renderDetail(){
 const target=byId("lr-detail");if(!target)return;
 if(!selected){target.innerHTML='<span>배지를 누르면 획득 조건과 달성 상태를 볼 수 있어요.</span>';return}
 const b=catalog.get(selected),[n,total]=current.stats.progress[selected],date=current.ledger.earned[selected];
 target.innerHTML=img(b,'lr-detail-img')+'<div><strong>'+esc(b.name)+'</strong><p>'+esc(b.condition)+'</p><small>'+ (earned(selected)?'획득 완료'+(date?' · '+esc(date):''):'진행 중 · '+Math.min(n,total)+' / '+total)+'</small></div>';
}
function renderRecord(restoreFocus=false){
 const growthCount=D.catalog.slice(0,40).filter(b=>earned(b.id)).length,specialCount=D.catalog.slice(40).filter(b=>earned(b.id)).length,total=growthCount+specialCount,done=current.stats.all;
 const body=tab==="growth"?'<div class="lr-table"><div class="lr-row lr-heading"><span>놀이</span>'+stages.map(s=>'<span>'+s+'</span>').join("")+'</div>'+current.stats.rows.map((g,i)=>'<div class="lr-row" style="--lr-accent:'+g.color[2]+'"><div class="lr-game"><strong>'+esc(g.name)+'</strong><span>'+g.total+' / 20</span><div class="lr-mini"><i style="width:'+g.total*5+'%"></i></div></div>'+stages.map((s,j)=>badge(E.growthId(i,j),s)).join("")+'</div>').join("")+'</div>':sections.map(([name,start,end])=>'<section class="lr-group"><h3>'+name+'</h3><div class="lr-special-grid">'+D.catalog.slice(40+start,40+end).map(b=>badge(b.id)).join("")+'</div></section>').join("");
 recordDialog.innerHTML='<header class="lr-header"><div><h2 id="lr-title">나의 문해력</h2><p>'+(window.LiteracyProfile?.name?esc(window.LiteracyProfile.name)+"님의 성장 기록":"읽고 생각하며 모은 나의 성장 기록")+'</p></div>'+closeBtn+'</header><div class="lr-stats"><div><span>완료 미션</span><strong>'+done+'<small> / 200</small></strong></div><div><span>전체 달성률</span><strong>'+done/2+'<small>%</small></strong></div><div><span>획득 배지</span><strong>'+total+'<small> / 65</small></strong></div></div><div class="lr-progress" role="progressbar" aria-label="미션 달성률" aria-valuenow="'+done+'" aria-valuemax="200"><i style="width:'+done/2+'%"></i></div><nav class="lr-tabs" aria-label="배지 종류"><button data-lr="growth" aria-pressed="'+(tab==="growth")+'">성장 배지 <span>'+growthCount+'/40</span></button><button data-lr="special" aria-pressed="'+(tab==="special")+'">특별 성취 배지 <span>'+specialCount+'/25</span></button></nav><div id="lr-detail" class="lr-detail" aria-live="polite"></div><div class="lr-scroll">'+body+'</div>';
 renderDetail();if(restoreFocus)recordDialog.querySelector('[data-lr="'+tab+'"]').focus({preventScroll:true});
}
function openRecord(){ensure();current=E.update(storage);selected=null;renderRecord();if(!recordDialog.open)recordDialog.showModal();}
function showAwards(){
 scheduled=false;ensure();if(awardDialog.open||!queue.length)return;
 const list=queue.splice(0).map(id=>catalog.get(id)).filter(Boolean);
 awardDialog.innerHTML='<header class="lr-header"><div><h2 id="lr-award-title">새로운 배지를 받았어요!</h2><p>차근차근 쌓아 온 노력의 선물이에요.</p></div>'+closeBtn+'</header><div class="lr-award-list">'+list.map(b=>'<div class="lr-award-item">'+img(b,'lr-award-img')+'<strong>'+esc(b.name)+'</strong><p>'+esc(b.condition)+'</p></div>').join("")+'</div><footer class="lr-footer"><button data-lr="record" class="lr-secondary">나의 문해력</button><button data-lr="close" class="lr-primary">계속 놀이하기</button></footer>';
 scheduled=true;
 Promise.race([Promise.allSettled([...awardDialog.querySelectorAll("img")].map(i=>i.decode())),new Promise(resolve=>setTimeout(resolve,350))]).then(()=>{scheduled=false;if(!awardDialog.open)awardDialog.showModal();});
}
function schedule(){if(scheduled)return;scheduled=true;setTimeout(showAwards,0);}
function refresh(){current=E.update(storage);}
window.LiteracyRewards={fail(game,id){current=E.update(storage,{type:"fail",game,id});},success(game,id,defer=false){current=E.update(storage,{type:"success",game,id});for(const b of current.added)if(!queue.includes(b))queue.push(b);if(queue.length&&!defer)schedule();},flush(){if(queue.length)schedule();},open:openRecord};
function init(){ensure();const b=byId("literacy-record-button");if(b)b.addEventListener("click",openRecord);window.addEventListener("storage",e=>{if(window.LiteracyProfile?window.LiteracyProfile.isRecordKey(e.key):e.key?.startsWith("literacy-arcade-")){refresh();if(recordDialog.open)renderRecord();}});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
