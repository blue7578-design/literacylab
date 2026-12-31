(()=>{
"use strict";
const recordStorage=window.LiteracyProfile?.storage||localStorage;
const STORAGE_KEY="literacy-arcade-order-v1";
const $=id=>document.getElementById(id);
const item=id=>CAFE_ITEMS.find(x=>x.id===id);
const itemName=id=>item(id)?.name||"";
const esc=s=>String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
let record={};
try{const saved=JSON.parse(recordStorage.getItem(STORAGE_KEY)||"{}");if(saved&&typeof saved==="object")record=saved;}catch{}
let stage=0,missionIndex=0,session=null,showingGame=false;
const completed=()=>CAFE_MISSIONS.filter(m=>Number(record[m.id])>0).length;
function saveMission(id){record[id]=1;try{recordStorage.setItem(STORAGE_KEY,JSON.stringify(record));}catch{}}
const flow=()=>CAFE_MISSIONS.filter(m=>m.level===stage);
function sprite(id,classes="",extra=""){
 const a=item(id)?.art;
 if(a===undefined)return "";
 return '<span class="food-art '+classes+'" aria-hidden="true" style="--x:'+((a%4)*100/3)+'%;--y:'+Math.floor(a/4)*50+'%;'+extra+'"></span>';
}
function renderTopBar(){
 $("top-actions").innerHTML=(showingGame?'<button class="secondary" data-action="levels" data-key="levels">단계 선택</button>':'')+'<span class="total">미션 '+completed()+' / '+CAFE_MISSIONS.length+'</span><a class="top-link" href="./">놀이터 홈</a>';
}
function showLevels(){
 showingGame=false;session=null;renderTopBar();
 $("screen").innerHTML='<section class="hero"><div class="hero-copy"><div class="kicker">읽고 만드는 요리 놀이</div><h1>주문이 밀렸어요!</h1><p>손님의 주문을 꼼꼼히 읽고<br>맛있는 샌드위치와 음료를 만들어요.</p></div></section>'+
 '<div class="section-head"><h2>요리할 단계를 골라요</h2><span>단계마다 5개 미션</span></div><div class="levels">'+CAFE_STAGES.map(s=>{
  const list=CAFE_MISSIONS.filter(m=>m.level===s.level),done=list.filter(m=>Number(record[m.id])>0).length;
  return '<button class="level-card" data-action="stage" data-value="'+s.level+'"><img src="assets/'+s.image+'" alt=""><h3>'+s.name+'</h3><p><b>'+s.title+'</b>'+s.description+'</p><div class="level-foot"><span>'+done+' / '+list.length+' 완료</span><span>'+(done===list.length?"다시 도전":"요리하기")+'</span></div></button>';
 }).join("")+'</div><section class="how"><h2>놀이 방법</h2><p>주문서를 읽고 요청한 재료만 넣어 샌드위치를 만들어요. 빵과 음료도 주문대로 준비한 뒤 손님에게 전달해요.</p></section>';
 window.scrollTo({top:0,behavior:"instant"});
}
function start(level,index=0){
 stage=Number(level);const list=flow();
 if(!list.length)return showLevels();
 missionIndex=Math.max(0,Math.min(Number(index)||0,list.length-1));
 session=CafeEngine.createSession(list[missionIndex]);showingGame=true;
 // An individual customer can ask for a reread hint, without losing any reward.
 session.orders.forEach(o=>{o.highlight=[];o.hint=false;});
 renderTopBar();renderGame();window.scrollTo({top:0,behavior:"instant"});
}
function foodChoice(id,kind,selected,disabled,sold){
 const n=itemName(id);
 const value=esc(id);
 return '<button type="button" class="food-choice'+(selected?' selected':'')+(sold?' sold-out':'')+'" data-action="'+kind+'" data-value="'+value+'" data-key="'+kind+'-'+value+'" aria-pressed="'+selected+'" aria-label="'+esc(n+(sold?" (품절)":""))+'" '+(disabled||sold?"disabled":"")+'>'+sprite(id)+'<span>'+esc(n)+'</span>'+(sold?'<span class="sold-label">품절</span>':'')+'</button>';
}
function toggle(kind,val,label,selected,disabled){
 return '<button type="button" class="toggle'+(selected?' selected':'')+'" data-action="'+kind+'" data-value="'+val+'" data-key="'+kind+'-'+val+'" aria-pressed="'+selected+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
}
function focusKey(){const a=document.activeElement;return a?.dataset?.key||null;}
function restoreFocus(key){if(!key)return;const e=[...document.querySelectorAll("[data-key]")].find(x=>x.dataset.key===key&&!x.disabled);if(e)e.focus({preventScroll:true});}
function renderGame(){
 if(!session||!showingGame)return;
 const oldFocus=focusKey(),m=session.mission,order=m.orders[session.active],state=session.orders[session.active],t=state.tray,doneCount=session.orders.filter(o=>o.served).length,stageInfo=CAFE_STAGES[stage-1],sold=m.soldOut;
 const unavailable=id=>!CafeEngine.available(session,id);
 const serveDisabled=state.served;
 const tabs=m.orders.map((o,i)=>'<button class="customer-tab'+(i===session.active?' active':'')+(session.orders[i].served?' done':'')+'" data-action="customer" data-value="'+i+'" data-key="customer-'+i+'" aria-pressed="'+(i===session.active)+'"><span>'+esc(o.name)+' 손님</span><small>'+(session.orders[i].served?'전달 완료':i===session.active?'만드는 중':'주문 보기')+'</small></button>').join("");
 const lines=order.lines.map(l=>'<p class="ticket-line'+(l.changed?' changed':'')+((state.highlight.includes(l.k)||l.changed&&state.highlight.some(k=>k==="fillings"||k==="drink"))?' highlight':'')+'">'+(l.changed?'<span class="change-label">추가 요청</span>':'')+esc(l.text)+'</p>').join("");
 const stock=(sold.length?'<div class="stock-note"><strong>오늘 품절:</strong> '+sold.map(itemName).join(", ")+'</div>':'')+
  (m.stock?'<div class="stock-note"><strong>남은 재료:</strong> '+Object.keys(m.stock).map(id=>esc(itemName(id))+' '+CafeEngine.remainingStock(session,id)+'개 분량').join(" · ")+'<small> (전달한 주문 기준)</small></div>':'');
 const jumps=flow().map((q,i)=>'<button class="mission-jump'+(i===missionIndex?' active':'')+'" data-action="mission" data-value="'+i+'" data-key="mission-'+i+'" aria-label="'+(i+1)+'번째 미션 '+esc(q.name)+'" aria-pressed="'+(i===missionIndex)+'">'+(i+1)+(record[q.id]?' ✓':'')+'</button>').join("");
 const notice=(m.brief?'<p class="ticket-note">'+esc(m.brief)+'</p>':'')+(m.orders.length>1?'<p class="ticket-note">다른 손님의 주문서도 언제든 다시 읽을 수 있어요.</p>':'');
 const stateHtml=state.served?'<div class="handoff-note">이 손님에게 주문을 전달했어요.</div>':'';
 const breadButtons=CAFE_ITEMS.filter(x=>x.kind==="bread").map(x=>foodChoice(x.id,"bread",t.bread===x.id,serveDisabled,unavailable(x.id))).join("");
 const fillingButtons=CAFE_ITEMS.filter(x=>x.kind==="filling").map(x=>foodChoice(x.id,"filling",t.fillings.includes(x.id),serveDisabled,unavailable(x.id)&&!t.fillings.includes(x.id))).join("");
 const drinkButtons=CAFE_ITEMS.filter(x=>x.kind==="drink").map(x=>foodChoice(x.id,"drink",t.drink===x.id,serveDisabled,unavailable(x.id))).join("");
 const iceButtons=t.drink==="milk"?'<div class="ticket-note" style="margin-top:6px">우유에는 얼음을 넣지 않아요.</div>':'<div class="toggle-row">'+toggle("ice",false,"얼음 없이",t.ice===false,serveDisabled||!t.drink)+toggle("ice",true,"얼음 넣기",t.ice===true,serveDisabled||!t.drink)+'</div>';
 const breadState=t.bread?itemName(t.bread)+(t.toast===null?" · 굽기 미정":t.toast?" · 살짝 구움":" · 굽지 않음"):"아직 고르지 않았어요";
 const drinkState=t.drink?itemName(t.drink)+(t.ice===null?" · 얼음 미정":t.drink==="milk"?"":t.ice?" · 얼음 있음":" · 얼음 없음"):"아직 고르지 않았어요";
 let layers="";
 if(t.bread)layers+=sprite(t.bread,"layer "+(t.toast?"toasted":""),"--layer:0;z-index:1;");
 t.fillings.forEach((f,i)=>{layers+=sprite(f,"layer","--layer:"+(i+1)+";z-index:"+(i+2)+";");});
 if(t.bread&&t.fillings.length)layers+=sprite(t.bread,"layer bread-top "+(t.toast?"toasted":""),"--layer:"+(t.fillings.length+1)+";z-index:"+(t.fillings.length+3)+";");
 const glass=t.drink?sprite(t.drink)+(t.ice?sprite("ice","ice-art"):""):'<span class="glass-empty">음료</span>';
 const fillChips=t.fillings.length?t.fillings.map(f=>'<button class="chip" data-action="filling" data-value="'+f+'" data-key="remove-'+f+'" aria-label="'+esc(itemName(f)+" 빼기")+'" '+(serveDisabled?'disabled':'')+'>'+esc(itemName(f))+(serveDisabled?'':' ×')+'</button>').join(""):"<span>아직 재료를 넣지 않았어요</span>";
 let feedback=feedbackText(state);
 let mainAction=state.served?(session.orders.every(o=>o.served)?'<button class="primary" data-action="show-result">완성 확인</button>':'<button class="primary" data-action="next-customer" data-key="next-customer">다음 손님</button>'):'<button class="primary" data-action="serve" data-key="serve">주문 전달</button>';
 $("screen").innerHTML=
 '<div class="mission-head"><div class="mission-title"><span class="level-tag">'+stageInfo.name+'</span><h1>'+esc(m.name)+'</h1></div><span class="mission-index">'+(missionIndex+1)+' / '+flow().length+'번째 미션 · 주문 '+doneCount+'/'+m.orders.length+'</span><div class="mission-jumps" aria-label="미션 선택">'+jumps+'</div></div>'+
 '<div class="workspace"><section class="panel ticket-panel" aria-label="손님 주문서"><h2 class="panel-title"><span class="receipt-icon" aria-hidden="true"></span>주문서</h2><div class="customer-tabs">'+tabs+'</div>'+stock+notice+'<article class="receipt"><h3>'+esc(order.name)+' 손님의 주문</h3>' +lines+'</article>'+stateHtml+
 '<button class="secondary" data-action="hint" data-key="hint" '+(state.served?'disabled':'')+'>단서 다시 읽기</button></section>'+
 '<section class="panel workbench" aria-label="조리대"><div class="work-header"><h2 class="panel-title">조리대</h2><div class="work-actions"><button class="secondary" data-action="undo" data-key="undo" '+(!state.history.length||state.served?'disabled':'')+'>한 번 되돌리기</button><button class="secondary" data-action="reset" data-key="reset" '+(state.served?'disabled':'')+'>'+(m.format==="repair"?"처음 상태로":"다시 만들기")+'</button></div></div>'+
 '<div class="prep-layout"><div class="controls"><section class="control-group"><h3 class="control-title">빵 고르기</h3><div class="choice-grid">'+breadButtons+'</div><div class="toggle-row">'+toggle("toast",false,"굽지 않기",t.toast===false,!t.bread||state.served)+toggle("toast",true,"살짝 굽기",t.toast===true,!t.bread||state.served)+'</div></section>'+
 '<section class="control-group"><h3 class="control-title">속재료 넣기 <small>한 번 더 누르면 빼요</small></h3><div class="choice-grid ingredients">'+fillingButtons+'</div></section>'+
 '<section class="control-group"><h3 class="control-title">음료 준비하기</h3><div class="choice-grid drinks">'+drinkButtons+'</div>'+iceButtons+'</section></div>'+
 '<aside class="tray-panel"><h3>'+esc(order.name)+' 손님의 쟁반</h3><div class="visual-tray" aria-hidden="true"><div class="plate">'+(layers?'<div class="stack">'+layers+'</div>':'<span class="plate-empty">샌드위치</span>')+'</div><div class="drink-scene">'+glass+'</div></div>'+
 '<div class="tray-summary"><div class="summary-row"><b>빵</b><span>'+esc(breadState)+'</span></div><div class="summary-row"><b>속재료</b><span class="fill-list">'+fillChips+'</span></div><div class="summary-row"><b>음료</b><span>'+esc(drinkState)+'</span></div></div><div class="tray-actions">'+mainAction+'</div></aside></div>'+
 '<div class="status '+feedback.cls+'" role="status" aria-live="polite">'+esc(feedback.text)+'</div></section></div>';
 restoreFocus(oldFocus);
}
const fieldNames={bread:"빵과 굽기",fillings:"속재료",drink:"음료와 얼음"};
function feedbackText(s){
 if(s.served)return {cls:"correct",text:"주문대로 잘 만들었어요! 손님에게 음식을 전달했어요."};
 if(s.hint)return {cls:"",text:"표시된 주문을 다시 읽고, 쟁반에 준비한 음식과 비교해 봐요."};
 const f=s.feedback;
 if(!f)return {cls:"",text:"주문서를 읽고 손님의 샌드위치와 음료를 완성해요."};
 if(f.status==="incomplete")return {cls:"incomplete",text:(f.fields.map(k=>fieldNames[k]).join(", "))+" 준비를 마친 뒤 주문을 전달해 주세요."};
 if(f.shortage?.length)return {cls:"wrong",text:"이미 전달한 주문에서 "+f.shortage.map(itemName).join(", ")+" 재료를 모두 사용했어요. 남은 재료와 주문을 함께 확인해요."};
 if(f.status==="wrong")return {cls:"wrong",text:"아직 주문과 다른 부분이 있어요. "+fieldNames[f.fields[0]]+"에 관한 주문을 다시 읽고 확인해 봐요."};
 return {cls:"",text:"준비한 음식을 주문서와 비교해 봐요."};
}
function showResult(){
 if(!session||!session.orders.every(o=>o.served))return;
 saveMission(session.mission.id);window.LiteracyRewards?.success("order",session.mission.id);renderTopBar();
 $("result-title").textContent="주문 완성!";
 $("result-message").textContent=session.orders.length===1?"손님이 요청한 음식을 정확하게 만들었어요!":session.orders.length+"명 손님의 주문을 모두 정확하게 전달했어요!";
 $("next-button").textContent=missionIndex+1<flow().length?"다음 미션":"단계 선택";
 if(!$("result").open)$("result").showModal();
}
function hint(){
 if(!session)return;
 const s=session.orders[session.active];if(s.served)return;
 // If a tray has been checked, point to the relevant receipt paragraph; otherwise ask for a complete reread.
 if(s.feedback?.status==="wrong")s.highlight=[s.feedback.fields[0]];
 else if(s.feedback?.status==="incomplete")s.highlight=[s.feedback.fields[0]];
 else s.highlight=["bread","fillings","drink"];
 s.hint=true;renderGame();
}
function newEdit(kind,value){
 if(!session)return;
 const s=session.orders[session.active];
 if(CafeEngine.edit(session,{kind,value})){s.hint=false;s.feedback=null;renderGame();}
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b||b.disabled)return;
 const a=b.dataset.action,v=b.dataset.value;
 if(a==="stage"){start(+v);return;}
 if(a==="levels"){if($("result").open)$("result").close();showLevels();return;}
 if(a==="next"){if($("result").open)$("result").close();if(missionIndex+1<flow().length)start(stage,missionIndex+1);else showLevels();return;}
 if(!session||!showingGame)return;
 if(a==="mission"){if(+v!==missionIndex)start(stage,+v);return;}
 if(a==="customer"){session.active=+v;renderGame();return;}
 if(a==="next-customer"){const next=session.orders.findIndex(o=>!o.served);if(next>=0){session.active=next;renderGame();}return;}
 if(a==="show-result"){showResult();return;}
 if(a==="hint"){hint();return;}
 if(a==="undo"||a==="reset"){const s=session.orders[session.active];if(CafeEngine[a](session)){s.hint=false;s.feedback=null;if(a==="reset")s.highlight=[];renderGame();}return;}
 if(a==="serve"){
  const s=session.orders[session.active];s.hint=false;
  const r=CafeEngine.serve(session);
  if(r.status==="wrong"||r.status==="incomplete")window.LiteracyRewards?.fail("order",session.mission.id);
  if(r.status==="correct")s.highlight=[];
  else if(r.status==="wrong"&&s.errors>=2)s.highlight=[r.fields[0]];
  else s.highlight=[];
  renderGame();
  if(r.status==="correct"&&r.all)showResult();
  return;
 }
 if(["bread","filling","drink","toast","ice"].includes(a))newEdit(a,["toast","ice"].includes(a)?v==="true":v);
});
$("result").addEventListener("cancel",e=>{e.preventDefault();$("result").close();if(session)renderGame();});
showLevels();

})();
