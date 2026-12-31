(()=>{
"use strict";
const recordStorage=window.LiteracyProfile?.storage||localStorage;
const isPost=typeof PostData!=="undefined";
const game=isPost?"post":"newspaper",D=isPost?PostData:NewspaperData,E=isPost?PostEngine:NewspaperEngine;
const name=isPost?"마음 우체국":"마을 신문사",SKEY="literacy-arcade-"+game+"-v1";
const $=id=>document.getElementById(id),esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let records={};try{const r=JSON.parse(recordStorage.getItem(SKEY)||"{}");if(r&&typeof r==="object")records=r;}catch{}
let s=null,level=1,index=0,active=null,selected=null,feedback=null,attempts=0,highlight=null,focusLine=null,choices=[],sentenceChoices=[];
const list=()=>D.missions.filter(m=>m.level===level),total=()=>D.missions.filter(m=>Number(records[m.id])>0).length;
const save=id=>{records[id]=1;try{recordStorage.setItem(SKEY,JSON.stringify(records));}catch{}};
const close=()=>{$("studio-result").open&&$("studio-result").close();};
const header=()=>{$("studio-top").innerHTML=(s?'<button class="secondary" data-action="levels">단계 선택</button>':'')+'<span class="total">미션 '+total()+' / '+D.missions.length+'</span><a class="top-link" href="./">놀이터 홈</a>';};
const clean=()=>{feedback=null;highlight=null;focusLine=null;};
const scrollStart=()=>window.scrollTo({top:0,behavior:"instant"});
function shuffled(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function levels(){
 close();s=null;header();
 $("studio-screen").innerHTML='<section class="hero"><div class="hero-copy"><div class="kicker">'+(isPost?"읽고 마음을 잇는 편지 놀이":"읽고 판단하는 신문 놀이")+'</div><h1>'+name+'</h1><p>'+(isPost?'친구들의 편지 속 마음을 읽어요.<br>상대에게 필요한 답장을 전해요.':'마을 소식을 꼼꼼하게 취재해요.<br>사실에 맞는 신문을 발행해요.')+'</p></div></section><div class="section-head"><h2>'+(isPost?"배달할 단계를 골라요":"편집할 단계를 골라요")+'</h2><span>단계마다 '+D.missions.filter(m=>m.level===1).length+'개 미션</span></div><div class="levels">'+D.stages.map(st=>{
  const ms=D.missions.filter(m=>m.level===st.level),done=ms.filter(m=>Number(records[m.id])>0).length;
  return '<button class="level-card" data-action="stage" data-value="'+st.level+'"><img src="assets/stage'+st.level+'.webp" alt=""><h3>'+st.name+'</h3><p><b>'+st.title+'</b>'+st.description+'</p><div class="level-foot"><span>'+done+' / '+ms.length+' 완료</span><span>'+(done===ms.length?"다시 도전":isPost?"답장 보내기":"편집하기")+'</span></div></button>';
 }).join("")+'</div><section class="how"><h2>놀이 방법</h2><p>'+(isPost?'편지를 골라 읽고, 알맞은 말 카드 두 장을 골라 답장지에 놓아요. 두 친구의 답장을 모두 완성한 뒤 배달해요.':'취재 자료를 읽고 잘못된 문장을 지우거나, 필요한 문장을 골라 빈 원고에 배치해요. 숲 단계에서는 핵심 소식과 근거가 자연스럽게 이어지도록 문장 순서도 정해요. 알맞은 제목을 골라 신문을 발행해요.')+'</p></section>';
 scrollStart();
}
function begin(l,i=0){
 close();level=+l;index=+i;const m=list()[index];if(!m)return levels();s=E.start(m);choices=shuffled(isPost?m.cards:m.headlines);sentenceChoices=!isPost&&m.sentenceCards?shuffled(m.sentenceCards):[];active=isPost?m.letters[0].id:null;selected=null;attempts=0;clean();header();render(false);scrollStart();
}
function head(m){
 return '<div class="mission-head"><div class="mission-title"><span class="level-tag">'+D.stages[level-1].name+'</span><h1>'+esc(m.title)+'</h1></div><div class="mission-jumps" aria-label="미션 선택">'+list().map((q,i)=>'<button class="mission-jump'+(i===index?' active':'')+'" data-action="mission" data-value="'+i+'" aria-label="'+(i+1)+'번째 미션" aria-pressed="'+(i===index)+'">'+(i+1)+(Number(records[q.id])>0?' ✓':'')+'</button>').join("")+'</div></div><p class="brief">'+esc(m.brief)+'</p>';
}
function controls(){
 const status=feedback?.text||(isPost?"알맞은 말을 골라 두 친구에게 답장을 완성해요.":s.m.mode==="compose"?"사실과 문장 순서를 모두 확인하고 신문을 발행해요.":s.m.mode==="fill"?"빠진 문장을 모두 채우고 신문을 발행해요.":"원고와 취재 자료를 비교하고 신문을 발행해요.");
 return '<div class="controls"><button class="secondary" data-action="hint" data-key="hint">다시 읽기</button><button class="secondary" data-action="undo" data-key="undo" '+(!s.history.length?"disabled":"")+'>되돌리기</button><button class="secondary" data-action="reset" data-key="reset">처음부터</button></div><div class="submit-row"><p class="status'+(feedback?.ok?" correct":feedback?" wrong":"")+'" role="status" aria-live="polite">'+esc(status)+'</p><button class="primary finish" data-action="'+(feedback?.ok?"result":"check")+'" data-key="check">'+(feedback?.ok?"완성 결과":isPost?"답장 배달하기":"신문 발행하기")+'</button></div>';
}
function renderPost(m){
 const l=m.letters.find(q=>q.id===active),filled=m.letters.filter(q=>s.board[q.id].every(Boolean)).length;
 const used={};for(const q of m.letters)for(const id of s.board[q.id])if(id)used[id]=q.name;
 const tabs=m.letters.map(q=>'<button class="inbox-tab'+(active===q.id?' active':'')+'" data-action="letter" data-value="'+q.id+'" data-key="letter-'+q.id+'" aria-pressed="'+(active===q.id)+'">'+esc(q.name)+' <span>'+s.board[q.id].filter(Boolean).length+'/2</span></button>').join("");
 const slots=["마음을 알아주는 말","다음에 건넬 말"].map((label,i)=>{
  const c=m.cards.find(c=>c.id===s.board[l.id][i]);
  return '<button class="reply-slot'+(c?' filled':'')+(selected?' available':'')+'" data-action="slot" data-value="'+i+'" data-key="slot-'+i+'" aria-label="'+esc(label+(c?' '+c.text:' 빈칸'))+'"><b>'+label+'</b>'+(c?'<span>'+esc(c.text)+'</span><small>'+(selected?"바꾸기":"눌러서 빼기")+'</small>':'<span class="empty">말 카드를 골라 여기에 놓아요.</span>')+'</button>';
 }).join("");
 const cards=choices.map(c=>'<button class="reply-card'+(selected===c.id?' selected':'')+(used[c.id]?' used':'')+'" data-action="card" data-value="'+c.id+'" data-key="card-'+c.id+'" aria-pressed="'+(selected===c.id)+'"><span>'+esc(c.text)+'</span>'+(used[c.id]?'<small>'+esc(used[c.id])+'에게 담음</small>':'')+'</button>').join("");
 return '<div class="post-workspace"><section class="panel"><div class="panel-head"><h2>받은 편지함</h2><span class="muted">'+m.letters.length+'통</span></div><div class="inbox-tabs">'+tabs+'</div><article class="paper-sheet letter'+(highlight===l.id?' hint-highlight':'')+'"><div class="sender"><span>보낸 사람 · '+esc(l.name)+'</span></div><h3>'+esc(l.subject)+'</h3><p>'+esc(l.text)+'</p><div class="signature">'+esc(l.name)+' 올림</div></article></section>'+
 '<section class="panel"><div class="panel-head"><h2>답장지</h2><span class="muted">'+filled+' / '+m.letters.length+'통 완성</span></div><div class="reply-paper paper-sheet"><div class="to">'+esc(l.name)+'에게</div>'+slots+'</div><p class="reply-bottom">'+(selected?'선택한 카드를 답장지의 알맞은 칸에 놓아요.':'말 카드 두 장으로 답장을 완성해요.')+'</p></section>'+
 '<section class="panel card-panel"><div class="panel-head"><h2>말 카드</h2><span class="muted">눌러서 골라요</span></div><div class="reply-cards">'+cards+'</div></section></div><section class="panel post-controls">'+controls()+'</section>';
}
function renderAssembly(m){
 let i=0;const n=s.placed.length;
 const layout=m.layout.map(l=>{
  if(!Array.isArray(l.accept))return '<p class="article-fixed">'+esc(l.text)+'</p>';
  const slot=i++,c=m.sentenceCards.find(q=>q.id===s.placed[slot]),chosen=!!c&&selected===c.id;
  return '<div class="article-slot-row'+(focusLine===String(slot)?" focus-line":"")+'">'+
   '<button class="article-slot'+(c?' filled':'')+(selected?' available':'')+(chosen?' selected':'')+'" data-action="sentence-slot" data-value="'+slot+'" data-key="sentence-slot-'+slot+'" aria-pressed="'+chosen+'" aria-label="'+esc((slot+1)+'번 문장 칸: '+(c?c.text:'빈칸'))+'">'+
   '<span class="article-slot-label">'+(m.mode==="compose"?(slot+1)+'번째 문장':'빠진 문장 '+(slot+1))+'</span><span class="article-slot-text">'+(c?esc(c.text):'문장 카드를 놓아요.')+'</span></button>'+
   (c?'<button class="article-remove" data-action="sentence-remove" data-value="'+slot+'" data-key="sentence-remove-'+slot+'" aria-label="'+(slot+1)+'번 문장 빼기">빼기</button>':'')+'</div>';
 }).join("");
 const cards=sentenceChoices.map(c=>{
  const at=s.placed.indexOf(c.id);
  return '<button class="news-sentence'+(selected===c.id?' selected':'')+(at>=0?' used':'')+'" data-action="sentence-card" data-value="'+c.id+'" data-key="sentence-card-'+c.id+'" aria-pressed="'+(selected===c.id)+'"><span>'+esc(c.text)+'</span>'+(at>=0?'<small>'+(at+1)+'번 칸에 배치</small>':'')+'</button>';
 }).join("");
 return '<div class="article-assembly"><div class="draft"><div class="draft-header"><h4>기사 원고</h4><span class="muted">'+s.placed.filter(Boolean).length+' / '+n+'칸</span></div><div class="article-layout">'+layout+'</div></div>'+
 '<div class="sentence-bank"><div class="draft-header"><h4>문장 카드</h4><span class="muted">'+(selected?"카드 선택 중":"눌러서 선택")+'</span></div><div class="news-sentence-list">'+cards+'</div></div></div>'+
 '<div class="assembly-help"><p>'+esc(selected?'선택한 카드를 넣을 위치를 눌러요. 이미 배치한 카드는 다른 칸으로 옮길 수 있어요.':'문장 카드를 골라 원고의 빈칸을 눌러요. 이미 놓은 문장을 누른 뒤 다른 칸을 누르면 순서를 바꿀 수 있어요.')+'</p>'+(selected?'<button class="secondary cancel-sentence" data-action="sentence-cancel" data-key="sentence-cancel">선택 취소</button>':'')+'</div>';
}
function renderNews(m){
 const sources=m.sources.map(q=>'<article class="source paper-sheet'+(highlight===q.id?' hint-highlight':'')+'"><h3>'+esc(q.title)+'</h3><p>'+esc(q.text)+'</p></article>').join("");
 const headlines=choices.map(q=>'<button class="headline-choice'+(s.headline===q.id?' active':'')+'" data-action="headline" data-value="'+q.id+'" data-key="headline-'+q.id+'" aria-pressed="'+(s.headline===q.id)+'"><i class="radio" aria-hidden="true"></i><span>'+esc(q.text)+'</span></button>').join("");
 const assembly=E.isAssembly(m);
 const lines=assembly?"":m.lines.map(q=>{const removed=s.removed.includes(q.id);return '<button class="draft-line'+(removed?' removed':'')+(focusLine===q.id?' focus-line':'')+'" data-action="line" data-value="'+q.id+'" data-key="line-'+q.id+'" aria-pressed="'+removed+'" aria-label="'+esc((removed?"되살리기: ":"지우기: ")+q.text)+'"><span class="line-text">'+esc(q.text)+'</span><span class="edit-label">'+(removed?"되살리기":"지우기")+'</span></button>';}).join("");
 const instructions=m.mode==="compose"?"기사에 맞는 문장을 골라 순서대로 놓아요.":m.mode==="fill"?"기사 원고에서 빠진 문장을 채워요.":"원고에서 잘못된 문장을 지워요.";
 return '<div class="news-workspace"><section class="panel"><div class="panel-head"><h2>취재 자료</h2><span class="muted">'+m.sources.length+'개</span></div><div class="sources">'+sources+'</div></section><section class="panel"><div class="panel-head"><h2>신문 편집실</h2><span class="muted">'+instructions+'</span></div><section class="print-paper"><div class="masthead"><h3>마을 신문</h3><span>편집 중</span></div><div class="headline-box"><h4>기사 제목 고르기</h4><div class="headlines">'+headlines+'</div></div>'+(assembly?renderAssembly(m):'<div class="draft"><div class="draft-header"><h4>기사 원고</h4><span class="muted">'+(m.lines.length-s.removed.length)+'문장 남음</span></div><div class="draft-lines">'+lines+'</div></div>')+'</section></section></div><div class="news-footer">'+controls()+'</div>';
}
function render(preserve=true){
 if(!s)return;const panes=".news-workspace>.panel,.print-paper,.article-assembly>.draft,.sentence-bank",scrolls=preserve?Array.from(document.querySelectorAll(panes)).map(x=>x.scrollTop):[];const key=document.activeElement?.dataset?.key;
 $("studio-screen").innerHTML=head(s.m)+(isPost?renderPost(s.m):renderNews(s.m));
 Array.from(document.querySelectorAll(panes)).forEach((x,i)=>{if(scrolls[i]!=null)x.scrollTop=scrolls[i]});
 if(key){const b=[...document.querySelectorAll("[data-key]")].find(x=>x.dataset.key===key&&!x.disabled);if(b)b.focus({preventScroll:true});}
}
function result(){
 if(!s)return;const r=isPost?E.check(s.m,s.board):E.check(s.m,s);if(!r.ok)return;
 save(s.m.id);window.LiteracyRewards?.success(game,s.m.id);header();$("studio-next").textContent=index+1<list().length?"다음 미션":"단계 선택";
 $("studio-result-content").innerHTML=isPost?s.m.letters.map(l=>'<article class="result-letter"><header class="postcard-head"><b>'+esc(l.name)+'에게</b><span class="postcard-stamp" aria-hidden="true"></span></header><div class="postcard-message">'+s.board[l.id].map(id=>'<p>'+esc(s.m.cards.find(c=>c.id===id).text)+'</p>').join("")+'</div></article>').join(""):(()=>{const a=E.article(s);return '<article class="published"><div class="masthead"><h3>마을 신문</h3><span>발행 완료</span></div><h3 class="article-headline">'+esc(a.headline)+'</h3>'+a.body.map(t=>'<p>'+esc(t)+'</p>').join("")+'</article>';})();
 if(!$("studio-result").open)$("studio-result").showModal();
}
function evaluate(){
 const r=isPost?E.check(s.m,s.board):E.check(s.m,s);
 if(r.ok){save(s.m.id);header();feedback={ok:true,text:isPost?"두 친구에게 마음이 담긴 답장을 전했어요!":"확인한 사실을 바탕으로 신문을 발행했어요!"};render();result();return;}
 window.LiteracyRewards?.fail(game,s.m.id);attempts++;highlight=null;focusLine=null;
 if(isPost){
  active=r.letter||active;
  feedback={text:r.reason==="missing"?"아직 빈 답장 칸이 있어요. 두 친구에게 두 문장씩 담아 주세요.":r.reason==="empathy"?"편지에 담긴 마음을 더 잘 알아주는 말을 생각해 봐요.":r.reason==="next"?"친구가 바라는 도움과 행동을 다시 생각해 봐요.":r.reason==="plan"?"각 답장은 좋지만 두 친구에게 전한 계획이 서로 맞지 않아요. 두 편지를 함께 다시 읽어 봐요.":"답장에 담긴 말을 다시 확인해요."};
  if(attempts>=2&&r.reason==="plan"){feedback.text+=" "+s.m.planHint;}else if(attempts>=2&&r.reason!=="missing"){highlight=active;feedback.text+=" "+s.m.letters.find(l=>l.id===active).hint;}
 }else{
  feedback={text:r.reason==="noHeadline"?"아직 기사 제목을 고르지 않았어요.":r.reason==="inaccurate"?"취재 자료와 맞지 않거나 확인되지 않은 문장이 남아 있어요.":r.reason==="essential"?"독자에게 꼭 알려야 할 사실이 빠졌어요.":r.reason==="headline"?"고른 제목이 자료의 핵심을 정확하게 담고 있는지 확인해요.":r.reason==="missing"?"아직 빈 기사 칸이 남아 있어요.":r.reason==="sentence"?"취재 자료와 맞지 않거나 확인되지 않은 문장이 있어요.":r.reason==="order"?(s.m.mode==="fill"?"빠진 부분의 앞뒤 문장과 의미가 이어지는지 확인해요.":"문장은 알맞지만 순서가 맞지 않아요. 핵심 소식부터 근거와 이어지는 내용을 다시 살펴봐요."):"원고를 다시 확인해요."};
  if(attempts>=2&&r.ref){highlight=r.ref;focusLine=r.slot!==undefined?String(r.slot):r.line;feedback.text+=" 표시된 취재 자료와 문장을 비교해 보세요.";}
 }
 selected=null;render();
}
document.addEventListener("click",ev=>{
 const b=ev.target.closest("[data-action]");if(!b||b.disabled)return;const a=b.dataset.action,v=b.dataset.value;
 if(a==="levels")return levels();
 if(a==="stage"){const ms=D.missions.filter(m=>m.level===+v),next=ms.findIndex(m=>!Number(records[m.id]));return begin(+v,next<0?0:next);}
 if(a==="review"){close();return;}if(a==="next"){close();return index+1<list().length?begin(level,index+1):levels();}
 if(!s)return;if(a==="mission")return begin(level,+v);if(a==="check")return evaluate();if(a==="result")return result();
 if(a==="letter"&&isPost){active=v;clean();}
 else if(a==="card"&&isPost){selected=selected===v?null:v;clean();}
 else if(a==="slot"&&isPost){if(selected){E.assign(s,active,+v,selected);selected=null;clean();}else if(s.board[active][+v]){E.remove(s,active,+v);clean();}else feedback={text:"먼저 말 카드를 하나 골라 주세요."};}
 else if(a==="line"&&!isPost){E.toggle(s,v);clean();}
 else if(a==="sentence-card"&&!isPost&&E.isAssembly(s.m)){if(s.m.sentenceCards.some(c=>c.id===v)){selected=selected===v?null:v;clean();}}
 else if(a==="sentence-slot"&&!isPost&&E.isAssembly(s.m)){
  const i=+v;if(Number.isInteger(i)&&i>=0&&i<s.placed.length){
   if(selected){E.assign(s,i,selected);selected=null;clean();}
   else if(s.placed[i]){selected=s.placed[i];clean();}
   else feedback={text:"먼저 문장 카드에서 넣을 문장을 골라 주세요."};
  }
 }
 else if(a==="sentence-remove"&&!isPost&&E.isAssembly(s.m)){if(E.remove(s,+v)){selected=null;clean();}}
 else if(a==="sentence-cancel"&&!isPost){selected=null;clean();}
 else if(a==="headline"&&!isPost){E.headline(s,v);clean();}
 else if(a==="undo"){if(E.undo(s)){selected=null;clean();}}
 else if(a==="reset"){E.reset(s);selected=null;attempts=0;clean();}
 else if(a==="hint"){
  if(isPost){const l=s.m.letters.find(l=>l.id===active);highlight=l.id;feedback={text:l.hint};}
  else{const r=E.check(s.m,s);highlight=r.ref||null;focusLine=r.slot!==undefined?String(r.slot):r.line||null;feedback={text:r.ref?"표시된 취재 자료와 원고 문장을 다시 비교해 보세요.":"제목, 날짜, 장소, 수량, 확인된 사실인지 차례로 확인해요."};}
 }
 render();
});
$("studio-result").addEventListener("cancel",e=>{e.preventDefault();close();});levels();
})();
