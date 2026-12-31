(()=>{
"use strict";
const recordStorage=window.LiteracyProfile?.storage||localStorage;
const {stages,missions}=CaseData,E=CaseEngine,SKEY="literacy-arcade-case-v1";
const $=id=>document.getElementById(id),esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let records={};try{const r=JSON.parse(recordStorage.getItem(SKEY)||"{}");if(r&&typeof r==="object")records=r;}catch{}
let s=null,level=1,index=0,docId=null,opened=new Set(),feedback=null,attempts=0,highlight=null;
const group=()=>missions.filter(m=>m.level===level);
const count=()=>missions.filter(m=>Number(records[m.id])>0).length;
const save=id=>{records[id]=1;try{recordStorage.setItem(SKEY,JSON.stringify(records));}catch{}};
function header(){ $("case-top").innerHTML=(s?'<button class="secondary" data-action="levels">단계 선택</button>':'')+'<span class="total">미션 '+count()+' / '+missions.length+'</span><a class="top-link" href="./">놀이터 홈</a>'; }
function close(){if($("case-result").open)$("case-result").close();if($("case-brief-dialog").open)$("case-brief-dialog").close();}
function closeBrief(){if($("case-brief-dialog").open)$("case-brief-dialog").close();}
function showBrief(reopen=false){
 if(!s)return;const m=s.m,c=m.commission;
 $("case-brief-heading").textContent=m.title;
 $("case-brief-client").textContent=c.client;
 $("case-brief-story").textContent=c.story;
 $("case-brief-request").textContent=c.request;
 $("case-brief-question").textContent=m.question;
 $("case-brief-art").src="assets/case-art/"+m.image+".webp";
 $("case-brief-start").textContent=reopen?"조사 계속하기":"조사 시작";
 if(!$("case-brief-dialog").open)$("case-brief-dialog").showModal();
}
function scrollStart(){window.scrollTo({top:0,behavior:"instant"});}
function levels(){
 close();s=null;header();
 $("case-screen").innerHTML='<section class="hero"><div class="hero-copy"><div class="kicker">읽고 추리하는 조사 놀이</div><h1>사건 수첩</h1><p>흩어진 기록과 단서를 모아요.<br>확실한 근거를 찾아 사건을 해결해요.</p></div></section><div class="section-head"><h2>조사할 단계를 골라요</h2><span>단계마다 5개 미션</span></div><div class="levels">'+stages.map(st=>{
  const ms=missions.filter(m=>m.level===st.level),done=ms.filter(m=>Number(records[m.id])>0).length;
  return '<button class="level-card" data-action="stage" data-value="'+st.level+'"><img src="assets/'+st.image+'" alt=""><h3>'+st.name+'</h3><p><b>'+st.title+'</b>'+st.description+'</p><div class="level-foot"><span>'+done+' / '+ms.length+' 완료</span><span>'+(done===ms.length?"다시 도전":"조사하기")+'</span></div></button>';
 }).join("")+'</div><section class="how"><h2>놀이 방법</h2><p>사건 의뢰서를 읽고 조사할 목표를 확인해요. 후보를 골라 조사 기록을 읽고, 맞지 않는 단서를 연결해 후보를 제외해요. 모든 근거를 모아 후보를 하나만 남기면 사건을 해결할 수 있어요. 숲 단계에서는 부족한 정보가 무엇인지 생각하고 추가 기록도 요청해요.</p></section>';
 scrollStart();
}
function begin(l,i=0){
 close();level=+l;index=+i;const m=group()[index];if(!m)return levels();
 s=E.start(m);docId=E.availableDocs(s)[0].id;opened=new Set([docId]);feedback=null;attempts=0;highlight=null;header();render(false);scrollStart();showBrief();
}
function clearFeedback(){feedback=null;highlight=null;}
function capture(){return document.activeElement?.dataset?.key||null;}
function restore(k){if(!k)return;const x=[...document.querySelectorAll("[data-key]")].find(x=>x.dataset.key===k&&!x.disabled);if(x)x.focus({preventScroll:true});}
function render(preserve=true, resetEvidence=false){
 if(!s)return;const panes=".workspace>.panel",scrolls=preserve?Array.from(document.querySelectorAll(panes)).map(x=>x.scrollTop):[];const key=capture(),m=s.m,st=stages[level-1],visible=E.availableDocs(s);
 if(!visible.some(d=>d.id===docId)){docId=visible[0].id;opened.add(docId);}
 opened=new Set([...opened].filter(id=>visible.some(d=>d.id===id)));
 const candidate=m.candidates.find(c=>c.id===s.selected),pins=s.pins[s.selected],selectedDoc=visible.find(d=>d.id===docId),list=E.availableEvidence(s),excluded=s.excluded.includes(s.selected),remaining=m.candidates.length-s.excluded.length;
 const tabs=visible.map(d=>'<button class="file-tab'+(d.id===docId?' active':'')+(opened.has(d.id)?' opened':'')+'" data-action="doc" data-key="doc-'+d.id+'" data-value="'+d.id+'" aria-pressed="'+(d.id===docId)+'"><span class="file-type">'+esc(d.type)+'</span><b>'+esc(d.title)+'</b>'+(opened.has(d.id)?'<span class="read-dot" aria-label="열어 봄"></span>':'')+'</button>').join("");
 const lines=selectedDoc.lines.map(l=>{
  const active=pins.includes(l.id);
  return '<button class="clue-line'+(active?' linked':'')+(highlight===l.id?' reread':'')+'" data-action="clue" data-value="'+l.id+'" data-key="clue-'+l.id+'" aria-pressed="'+active+'"><span>'+esc(l.text)+'</span><span class="pin-mark" aria-label="'+(active?"연결 취소":"단서 연결")+'">'+(active?'✓':'+')+'</span></button>';
 }).join("");
 const cards=m.candidates.map(c=>{
  const out=s.excluded.includes(c.id),active=s.selected===c.id;
  return '<button class="candidate'+(active?' current':'')+(out?' excluded':'')+(remaining===1&&!out?' last':'')+'" data-action="candidate" data-value="'+c.id+'" data-key="candidate-'+c.id+'" aria-pressed="'+active+'"><div class="candidate-top"><h3>'+esc(c.title)+'</h3><span class="card-state">'+(out?"제외":remaining===1?"남은 후보":"조사 중")+'</span></div><div class="facts">'+c.facts.map(([k,v])=>'<div class="fact"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join("")+'</div><div class="candidate-foot"><span class="small-pin" aria-hidden="true"></span> 연결한 단서 '+s.pins[c.id].length+'개'+(out?' · 제외 기록':'')+'</div></button>';
 }).join("");
 const connected=pins.map(id=>{const l=list.find(x=>x.id===id);if(!l)return '';return '<div class="pinned"><span class="pinned-source">'+esc(l.source)+'</span><p>'+esc(l.text)+'</p><button class="remove-pin" data-action="clue" data-value="'+id+'" data-key="unpin-'+id+'" aria-label="연결 취소">×</button></div>';}).join("");
 const requests=m.requests?'<section class="request-panel"><div class="request-head"><h3>추가 조사</h3><span class="request-budget">남은 요청 '+(m.requestLimit-s.requested.length)+' / '+m.requestLimit+'회</span></div><p class="request-help">부족한 정보가 무엇인지 생각하고 필요한 기록을 골라요. 요청한 기록은 되돌릴 수 없어요. 처음부터 새로 조사하면 요청 횟수가 돌아와요.</p><div class="request-grid">'+m.requests.map(r=>{
  const d=m.docs.find(d=>d.id===r.id),got=s.requested.includes(r.id),disabled=!got&&s.requested.length>=m.requestLimit;
  return '<button class="request-card'+(got?' requested':'')+(docId===r.id?' active':'')+'" data-action="'+(got?'doc':'request')+'" data-value="'+r.id+'" data-key="request-'+r.id+'" '+(disabled?'disabled':'')+'><b>'+esc(d.title)+'</b><span class="request-description">'+esc(r.detail)+'</span><span class="request-tag">'+(got?"받은 기록 · 다시 읽기":disabled?"요청 횟수 소진":"기록 요청하기")+'</span></button>';
 }).join("")+'</div>'+(s.requested.length>=m.requestLimit?'<p class="request-limit-note">요청을 모두 사용했어요. 기록을 비교해 조사하거나, 필요하다면 처음부터 다시 조사해요.</p>':'')+'</section>':'';
 const status=feedback?.text||(m.requests?"기록을 비교해 필요한 단서를 요청하고 후보를 하나만 남겨요.":"후보를 하나만 남기고 사건 해결을 눌러요.");
 $("case-screen").innerHTML='<div class="mission-head"><div class="mission-title"><span class="level-tag">'+st.name+'</span><h1>'+esc(m.title)+'</h1></div><div class="mission-jumps" aria-label="미션 선택">'+group().map((g,i)=>'<button class="mission-jump'+(i===index?' active':'')+'" data-action="mission" data-value="'+i+'" aria-pressed="'+(i===index)+'" aria-label="'+(i+1)+'번째 미션">'+(i+1)+(Number(records[g.id])>0?' ✓':'')+'</button>').join("")+'</div></div>'+
 '<section class="brief"><img src="assets/case-art/'+m.image+'.webp" alt=""><div class="brief-goal"><p>'+esc(m.brief)+'</p><h2>'+esc(m.question)+'</h2></div><button class="secondary brief-reopen" data-action="brief" data-key="brief">사건 개요 다시 보기</button></section>'+
 '<div class="workspace"><section class="panel evidence-panel"><div class="panel-head"><h2>조사 기록</h2><span class="muted">'+opened.size+' / '+visible.length+'개 열어 봄</span></div><div class="file-tabs">'+tabs+'</div><article class="document"><div class="document-head"><b>'+esc(selectedDoc.title)+'</b><span>'+esc(selectedDoc.type)+'</span></div><p class="document-note">선택한 후보: <strong>'+esc(candidate.title)+'</strong> · 이 후보와 맞지 않는 근거를 눌러 연결해요.</p><div class="clue-lines">'+lines+'</div></article><p class="help-line">여러 기록을 오가며 읽어도 돼요. 같은 단서를 다른 후보에게도 연결할 수 있어요.</p>'+requests+'<button class="secondary reread" data-action="hint" data-key="hint">기록 다시 살펴보기</button></section>'+
 '<section class="panel board-panel"><div class="panel-head"><h2>사건 수첩</h2><span class="remain">'+remaining+'개 후보 남음</span></div><div class="candidate-grid">'+cards+'</div>'+
 '<section class="pin-board"><div class="pin-head"><div><h3>'+esc(candidate.title)+'의 제외 근거</h3><p>'+pins.length+' / '+m.maxPins+'개 연결 · 필요한 근거만 모아요.</p></div><button class="secondary clear-btn" data-action="clear" data-key="clear" '+(!pins.length&&!excluded?'disabled':'')+'>단서 지우기</button></div><div class="pinned-list">'+(connected||'<p class="empty-pins">왼쪽 조사 기록에서 이 후보와 맞지 않는 단서를 눌러 보세요.</p>')+'</div><div class="edit-row"><button class="secondary" data-action="undo" data-key="undo" '+(!s.history.length?'disabled':'')+'>되돌리기</button><button class="secondary" data-action="reset" data-key="reset">처음부터</button><button class="exclude-btn '+(excluded?' restore':'')+'" data-action="'+(excluded?'restore':'exclude')+'" data-key="exclude" '+(!pins.length&&!excluded?'disabled':'')+'>'+(excluded?"제외 취소":"이 후보 제외하기")+'</button></div></section></div>'+
 '<div class="submit-row"><p role="status" aria-live="polite" class="status '+(feedback?.ok?'correct':feedback?'wrong':'')+'">'+esc(status)+'</p><button class="primary solve" data-action="'+(feedback?.ok?'result':'solve')+'" data-key="solve">'+(feedback?.ok?"해결 결과":"사건 해결")+'</button></div>';
 Array.from(document.querySelectorAll(panes)).forEach((x,i)=>{if(scrolls[i]!=null)x.scrollTop=resetEvidence&&i===0?0:scrolls[i]});
 restore(key);
}
function showResult(){
 if(!s||!E.check(s).ok)return;
 save(s.m.id);window.LiteracyRewards?.success("case",s.m.id);header();$("case-answer").textContent=s.m.solved;$("case-next").textContent=index+1<group().length?"다음 미션":"단계 선택";
 if(!$("case-result").open)$("case-result").showModal();
}
function solve(){
 const r=E.check(s);
 if(r.ok){feedback={ok:true,text:"사건 해결! 모든 제외 근거가 맞고 올바른 후보를 찾았어요."};save(s.m.id);header();render();showResult();return;}
 window.LiteracyRewards?.fail("case",s.m.id);
 if(r.reason==="additional")feedback={text:r.remainingRequests>0?"지금까지 확보한 기록만으로는 모든 후보를 판단하기 어려워요. 무엇을 더 알아야 할지 생각하고 추가 기록을 요청해요.":"요청한 기록만으로는 사건을 확정하기 어려워요. 의뢰서를 다시 읽고 처음부터 필요한 기록을 선택해 보세요."};
 else if(r.reason==="remaining")feedback={text:r.remaining===0?"모든 후보를 제외했어요. 기록을 다시 읽고 맞는 후보 하나를 남겨요.":"아직 후보가 여러 개 남았어요. 조사 기록을 읽고 맞지 않는 후보를 더 제외해요."};
 else{attempts++;feedback={text:"연결한 단서 중 후보를 제외하기에 충분하지 않은 근거가 있어요. 추측이 아닌 기록을 서로 비교해 보세요."};if(attempts>=2&&r.weak?.length){E.select(s,r.weak[0]);const p=s.pins[s.selected];if(p.length){const l=E.evidence(s.m).find(x=>x.id===p[0]);docId=l.doc;opened.add(docId);highlight=l.id;}feedback.text+=" 표시된 후보의 연결 근거를 다시 확인해요.";}}
 render();
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b||b.disabled)return;const a=b.dataset.action,v=b.dataset.value;
 if(a==="levels")return levels();
 if(a==="start-investigation"){closeBrief();return;}
 if($("case-brief-dialog").open)return;
 if(a==="stage"){const l=+v,ms=missions.filter(m=>m.level===l),n=ms.findIndex(m=>!Number(records[m.id]));return begin(l,n<0?0:n);}
 if(a==="review"){close();return;}
 if(a==="next"){close();return index+1<group().length?begin(level,index+1):levels();}
 if(!s)return;
 if(a==="mission")return begin(level,+v);
 if(a==="brief")return showBrief(true);
 if(a==="result")return showResult();
 if(a==="solve")return solve();
 if(a==="doc"){if(E.availableDocs(s).some(d=>d.id===v)){docId=v;opened.add(v);}return render(true,true);}
 if(a==="request"){
  const r=E.request(s,v);
  if(r.ok){docId=v;opened.add(v);clearFeedback();}
  else if(r.reason==="requestLimit")feedback={text:"추가 기록 요청 횟수를 모두 사용했어요. 처음부터 다시 조사할 수 있어요."};
  return render(true,true);
 }
 if(a==="candidate"){E.select(s,v);return render();}
 if(a==="clue"){const r=E.toggle(s,v);if(r.ok)clearFeedback();else if(r.reason==="limit")feedback={text:"한 후보에 단서를 "+s.m.maxPins+"개까지 연결할 수 있어요. 덜 필요한 단서를 빼고 다시 연결해요."};else if(r.reason==="locked")feedback={text:"아직 받지 않은 기록이에요. 추가 조사에서 먼저 요청해요."};return render();}
 if(a==="exclude"){if(E.exclude(s))clearFeedback();}
 else if(a==="restore"){if(E.restore(s))clearFeedback();}
 else if(a==="clear"){if(E.clear(s))clearFeedback();}
 else if(a==="undo"){if(E.undo(s))clearFeedback();}
 else if(a==="reset"){E.reset(s);docId=E.availableDocs(s)[0].id;opened=new Set([docId]);clearFeedback();attempts=0;render();return showBrief();}
 else if(a==="hint"){
  const bad=E.check(s);if(bad.reason==="evidence"&&bad.weak?.length){E.select(s,bad.weak[0]);const pins=s.pins[s.selected];if(pins.length){const l=E.evidence(s.m).find(x=>x.id===pins[0]);docId=l.doc;opened.add(docId);highlight=l.id;}}
  feedback={text:bad.reason==="additional"?"의뢰인이 알고 싶어 하는 정보와 이미 알고 있는 정보를 비교해요. 빠진 정보가 적혀 있을 만한 기록의 제목과 설명을 살펴봐요.":"선택한 후보의 특징과 연결한 근거가 정말 서로 맞지 않는지 확인해요. 여러 기록이 필요할 수도 있어요."};
 }
 render();
});
$("case-result").addEventListener("cancel",e=>{e.preventDefault();close();});
$("case-brief-dialog").addEventListener("cancel",e=>{e.preventDefault();closeBrief();});
levels();
})();
