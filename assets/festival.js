(()=>{
"use strict";
const recordStorage=window.LiteracyProfile?.storage||localStorage;
const {stages,missions}=FestivalData,E=FestivalEngine,SKEY="literacy-arcade-festival-v1";
const $=id=>document.getElementById(id),esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let records={};try{const r=JSON.parse(recordStorage.getItem(SKEY)||"{}");if(r&&typeof r==="object")records=r;}catch{}
let s=null,level=1,index=0,selected=null,selectedCell=null,feedback=null,attempts=0,highlight=null;
const list=()=>missions.filter(m=>m.level===level);
const count=()=>missions.filter(m=>Number(records[m.id])>0).length;
const save=id=>{records[id]=1;try{recordStorage.setItem(SKEY,JSON.stringify(records));}catch{}};
function header(){$("festival-top").innerHTML=(s?'<button class="secondary" data-action="levels">단계 선택</button>':'')+'<span class="total">미션 '+count()+' / '+missions.length+'</span><a class="top-link" href="./">놀이터 홈</a>';}
function close(){if($("festival-result").open)$("festival-result").close();}
const scrollStart=()=>window.scrollTo({top:0,behavior:"instant"});
function min(m,i){return m.start+i*30;}
function clock(m,i){const t=min(m,i),h=Math.floor(t/60);return {period:h<12?"오전":"오후",time:(h%12||12)+":"+String(t%60).padStart(2,"0")};}
function time(m,i){const c=clock(m,i);return c.period+" "+c.time;}
const duration=e=>e.duration===2?"1시간":(e.duration*30+"분");
function levels(){
 close();s=null;header();$("festival-screen").innerHTML='<section class="hero"><div class="hero-copy"><div class="kicker">읽고 계획하는 축제 놀이</div><h1>오늘은 축제날</h1><p>안내문을 읽고 축제 일정을 짜요.<br>모두가 즐길 수 있는 축제를 열어 봐요.</p></div></section><div class="section-head"><h2>기획할 단계를 골라요</h2><span>단계마다 5개 미션</span></div><div class="levels">'+stages.map(st=>{
 const ms=missions.filter(m=>m.level===st.level),done=ms.filter(m=>Number(records[m.id])>0).length;
 return '<button class="level-card" data-action="stage" data-value="'+st.level+'"><img src="assets/'+st.image+'" alt=""><h3>'+st.name+'</h3><p><b>'+st.title+'</b>'+st.description+'</p><div class="level-foot"><span>'+done+' / '+ms.length+' 완료</span><span>'+(done===ms.length?"다시 도전":"기획하기")+'</span></div></button>';
 }).join("")+'</div><section class="how"><h2>놀이 방법</h2><p>안내문을 읽고 행사를 골라 30분씩 직접 배치해요. 한 시간짜리 행사는 두 칸을 눌러요. 쉬는 시간은 비워 두고, 장소와 순서를 맞춘 뒤 축제 준비 완료를 눌러요.</p></section>';scrollStart();
}
function begin(l,i=0){close();level=+l;index=+i;const m=list()[index];if(!m)return levels();s=E.start(m);selected=null;selectedCell=null;feedback=null;attempts=0;highlight=null;header();render();scrollStart();}
function clean(){feedback=null;highlight=null;}
const messages={bounds:"일정표의 장소와 시간 칸을 확인해요.",closed:"사용할 수 없는 장소나 시간이에요. 다른 빈 칸을 찾아요.",overlap:"이미 행사가 예정된 칸이에요. 다른 빈 칸을 골라요.",locked:"확정된 행사는 옮길 수 없어요.",missing:"아직 필요한 시간만큼 놓지 않은 행사가 있어요. 행사 카드의 칸 수를 확인해요.",time:"안내문에 적힌 시작 시각과 다른 행사가 있어요. 시간을 다시 읽어 봐요.",venue:"안내문에 적힌 장소와 다른 행사가 있어요. 장소를 다시 비교해 봐요.",sameStart:"두 행사의 시작 시각이 같아야 해요. 안내문을 다시 읽어 봐요.",sameVenue:"두 행사는 같은 장소에서 열어야 해요.",venueChoice:"안내문에 나온 장소 중 하나를 골라요.",window:"행사를 시작하거나 끝내야 하는 시간을 다시 확인해요.",next:"앞 행사가 끝나자마자 다음 행사가 시작해야 해요. 행사 길이와 순서를 확인해요.",before:"두 행사의 순서를 다시 확인해요.",exactGap:"정해진 쉬는 시간이 맞지 않아요. 앞 행사가 끝나는 시각을 살펴봐요.",minGap:"다음 행사까지 준비하거나 이동할 시간이 부족해요.",separate:"같은 사람이나 모둠이 참여하는 행사의 시간 또는 이동 시간이 맞지 않아요.",full:"이 행사는 필요한 칸을 모두 채웠어요. 일정표에서 옮길 칸을 먼저 골라요.",continuous:"한 행사에 필요한 시간 칸이 이어지는지 확인해요.",pause:"같은 행사 안의 쉬는 시간이 안내문과 맞지 않아요.",splitVenue:"같은 행사의 장소가 달라요. 안내문을 확인해요.",breakOccupied:"쉬는 시간에는 이 장소를 비워 두어야 해요."};
function capture(){return document.activeElement?.dataset?.key||null;}
function restore(k){if(!k)return;const b=[...document.querySelectorAll("[data-key]")].find(x=>x.dataset.key===k&&!x.disabled);if(b)b.focus({preventScroll:true});}
function render(){
 if(!s)return;const fk=capture(),m=s.m,st=stages[level-1],placed=m.events.filter(ev=>s.board[ev.id]?.length===ev.duration).length,e=selected?E.event(m,selected):null,remaining=e?e.duration-(s.board[e.id]?.length||0):0;
 const noteHTML=m.notes.map(n=>'<article class="notice'+(n.changed?' changed':'')+(highlight===n.id?' reread':'')+'"><h3>'+esc(n.title)+(n.changed?'<span class="change-mark">수정</span>':'')+'</h3><p>'+esc(n.text)+'</p></article>').join("");
 const timeRow='<div class="schedule-row time-row"><div class="venue-label time-label">장소 / 시간</div>'+Array.from({length:m.slots},(_,i)=>{const t=clock(m,i);return '<div class="time-cell"><small>'+t.period+'</small><b>'+t.time+'</b></div>';}).join("")+'</div>';
 const rows=m.venues.map(v=>{
  let cells='<div class="venue-label"><img src="assets/festival-art/'+v.icon+'.webp" alt=""><b>'+esc(v.name)+'</b></div>';
  for(let i=0;i<m.slots;i++){
   const active=m.events.find(ev=>s.board[ev.id]?.some(p=>p.venue===v.id&&p.slot===i));
   if(active){
    const locked=m.locked?.includes(active.id),danger=E.closed(m,v.id,i),chosen=selected===active.id&&selectedCell?.venue===v.id&&selectedCell?.slot===i;
    cells+='<button class="schedule-event '+(chosen?' selected':'')+(locked?' locked':'')+(danger?' needs-change':'')+'" data-action="segment" data-value="'+active.id+'|'+v.id+'|'+i+'" data-key="segment-'+active.id+'-'+v.id+'-'+i+'" aria-pressed="'+!!chosen+'" aria-label="'+esc(active.name+', '+v.name+', '+time(m,i)+'부터 30분'+(locked?', 확정 일정':''))+'" '+(locked?'disabled':'')+'><img src="assets/festival-art/'+active.icon+'.webp" alt=""><b>'+esc(active.name)+'</b><small>30분</small>'+(locked?'<span class="lock">확정</span>':danger?'<span class="lock caution">변경 필요</span>':'')+'</button>';
   }else{
    const cl=E.closed(m,v.id,i);
    cells+='<button class="slot '+(cl?' closed':selected&&(selectedCell||remaining>0)?' available':'')+'" data-action="slot" data-value="'+v.id+'|'+i+'" data-key="slot-'+v.id+'-'+i+'" aria-label="'+esc(v.name+' '+time(m,i)+(cl?' '+cl.label:' 빈 시간'))+'" '+(cl?'disabled':'')+'>'+(cl?'<span>'+esc(cl.label)+'</span>':'<span class="slot-plus">＋</span>')+'</button>';
   }
  }
  return '<div class="schedule-row">'+cells+'</div>';
 }).join("");
 const rack=m.events.map(ev=>{
  const n=s.board[ev.id]?.length||0,locked=m.locked?.includes(ev.id),full=n===ev.duration;
  return '<button class="event-card'+(selected===ev.id?' selected':'')+(full?' placed':'')+'" data-action="event" data-value="'+ev.id+'" data-key="rack-'+ev.id+'" aria-pressed="'+(selected===ev.id)+'" '+(locked?'disabled':'')+'><img src="assets/festival-art/'+ev.icon+'.webp" alt=""><span class="event-name">'+esc(ev.name)+'</span><span class="duration">'+(ev.duration>1?'총 ':'')+duration(ev)+' · '+n+'/'+ev.duration+'칸</span>'+(full?'<span class="placed-badge">'+(locked?"확정":"배치됨")+'</span>':'')+'</button>';

 }).join("");
 const status=feedback?.text||"안내문과 시간표가 모두 맞는지 확인하고 축제 준비 완료를 눌러요.";
 $("festival-screen").innerHTML='<div class="mission-head"><div class="mission-title"><span class="level-tag">'+st.name+'</span><h1>'+esc(m.title)+'</h1></div><div class="mission-jumps" aria-label="미션 선택">'+list().map((q,i)=>'<button class="mission-jump'+(i===index?' active':'')+'" data-action="mission" data-value="'+i+'" aria-label="'+(i+1)+'번째 미션" aria-pressed="'+(i===index)+'">'+(i+1)+(Number(records[q.id])>0?' ✓':'')+'</button>').join("")+'</div></div>'+
 '<div class="workspace"><section class="panel guide-panel"><div class="panel-head"><h2>축제 안내문</h2><img src="assets/festival-art/clock.webp" alt=""></div><p class="brief">'+esc(m.brief)+'</p><div class="notices">'+noteHTML+'</div><button class="secondary reread-btn" data-action="hint" data-key="hint">안내문 다시 읽기</button></section>'+
 '<section class="panel calendar-panel"><div class="panel-head"><h2>축제 일정표</h2><span class="muted">한 칸은 30분</span></div><div class="board-top"><span>'+time(m,0)+' ~ '+time(m,m.slots)+'</span><span class="placed-count">'+placed+' / '+m.events.length+'개 배치</span></div><div class="board-scroll"><div class="schedule" style="--slots:'+m.slots+'">'+timeRow+rows+'</div></div>'+
 '<div class="legend"><span><i class="empty-example"></i>빈 시간</span><span><i class="closed-example"></i>사용 불가</span><span><i class="fixed-example"></i>확정 행사</span></div>'+
 '<section class="rack"><div class="rack-title"><h3>준비할 행사</h3><span>행사를 골라 30분씩 배치해요.</span></div><div class="events">'+rack+'</div><div class="selection"><div><b>'+esc(e?e.name+" 선택 중":"행사를 선택해요")+'</b><p>'+esc(e?(selectedCell?"빈 칸을 누르면 선택한 30분만 옮겨져요.":remaining>0?"남은 "+remaining+"칸 · 일정표에서 30분씩 눌러요.":"일정표에서 옮기거나 뺄 시간 칸을 골라요."):"한 시간짜리 행사는 30분 칸을 두 번 눌러요.")+'</p></div><div class="edit-tools"><button class="secondary" data-action="remove" data-key="remove" '+(!selectedCell||m.locked?.includes(selected)?'disabled':'')+'>빼기</button><button class="secondary" data-action="unselect" data-key="unselect" '+(!selected?'disabled':'')+'>선택 취소</button></div></div></section>'+
 '<div class="bottom-tools"><button class="secondary" data-action="undo" data-key="undo" '+(!s.history.length?'disabled':'')+'>되돌리기</button><button class="secondary" data-action="reset" data-key="reset">처음부터</button></div>'+
 '<div class="submit-row"><p class="status '+(feedback?.ok?'correct':feedback?'wrong':'')+'" role="status" aria-live="polite">'+esc(status)+'</p><button class="primary finish" data-action="'+(feedback?.ok?'result':'check')+'" data-key="check">'+(feedback?.ok?"완성 결과":"축제 준비 완료")+'</button></div></section></div>';
 restore(fk);
}
function result(){if(!s||!E.check(s.m,s.board).ok)return;save(s.m.id);window.LiteracyRewards?.success("festival",s.m.id);header();$("festival-next").textContent=index+1<list().length?"다음 미션":"단계 선택";if(!$("festival-result").open)$("festival-result").showModal();}
function check(){const r=E.check(s.m,s.board);if(r.ok){save(s.m.id);header();feedback={ok:true,text:"축제 준비 완료! 모든 안내와 요청을 만족하는 일정이에요."};render();result();return;}window.LiteracyRewards?.fail("festival",s.m.id);attempts++;feedback={text:messages[r.reason]||"안내문과 일정표를 다시 확인해요."};if(attempts>=2&&r.note){highlight=r.note;feedback.text+=" 표시된 안내를 다시 읽어 보세요.";}render();}
document.addEventListener("click",ev=>{
 const b=ev.target.closest("[data-action]");if(!b||b.disabled)return;const a=b.dataset.action,v=b.dataset.value;
 if(a==="levels")return levels();
 if(a==="stage"){const l=+v,ms=missions.filter(m=>m.level===l),n=ms.findIndex(m=>!Number(records[m.id]));return begin(l,n<0?0:n);}
 if(a==="review"){close();return;}if(a==="next"){close();return index+1<list().length?begin(level,index+1):levels();}
 if(!s)return;if(a==="mission")return begin(level,+v);if(a==="result")return result();if(a==="check")return check();
 if(a==="event"){if(E.event(s.m,v)&&!s.m.locked?.includes(v)){selected=v;selectedCell=null;feedback=null;}return render();}
 if(a==="segment"){
  const [id,venue,slot]=v.split("|");
  if(s.board[id]?.some(c=>c.venue===venue&&c.slot===+slot)&&!s.m.locked?.includes(id)){selected=id;selectedCell={venue,slot:+slot};feedback=null;}
  return render();
 }
 if(a==="slot"){
  if(!selected){feedback={text:"준비할 행사에서 먼저 하나를 골라 주세요."};return render();}
  const [venue,slot]=v.split("|"),moving=!!selectedCell,r=moving?E.move(s,selected,selectedCell.venue,selectedCell.slot,venue,+slot):E.place(s,selected,venue,+slot);
  if(r.ok){clean();selectedCell=null;if(moving||s.board[selected].length===E.event(s.m,selected).duration)selected=null;}else feedback={text:messages[r.reason]||"시간 칸을 확인해요."};
  return render();
 }
 if(a==="remove"){if(selectedCell&&E.remove(s,selected,selectedCell.venue,selectedCell.slot)){clean();selected=null;selectedCell=null;}}
 else if(a==="unselect"){selected=null;selectedCell=null;}
 else if(a==="undo"){if(E.undo(s)){clean();selected=null;selectedCell=null;}}
 else if(a==="reset"){E.reset(s);clean();selected=null;selectedCell=null;attempts=0;}
 else if(a==="hint"){const r=E.check(s.m,s.board);if(r.note)highlight=r.note;feedback={text:"행사의 시작 시각과 실제 활동 시간, 쉬는 시간, 장소를 비교해 봐요."};}
 render();
});
$("festival-result").addEventListener("cancel",e=>{e.preventDefault();close();});
levels();
})();
