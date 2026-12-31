(()=>{
"use strict";
const recordStorage=window.LiteracyProfile?.storage||localStorage;
const {parts,stages,missions}=InventData, E=InventEngine;
const SKEY="literacy-arcade-invention-v1";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let records={};
try{const d=JSON.parse(recordStorage.getItem(SKEY)||"{}");if(d&&typeof d==="object")records=d;}catch{}
let session=null,level=1,index=0,selectPart=null,chosen=null,moveMode=false,previewRot=0,attempts=0,lastResult=null,runIndex=0,showHint=false,timer=null,toast="";
const group=()=>missions.filter(m=>m.level===level);
const count=()=>missions.filter(m=>Number(records[m.id])>0).length;
const save=id=>{records[id]=1;try{recordStorage.setItem(SKEY,JSON.stringify(records));}catch{}};
const nameFor=(id,m=session?.m)=>m?.theme==="signal"?({straight:"곧은 연결선",elbow:"굽은 연결선",split:"갈림 연결부"}[id]||parts[id].name):parts[id].name;
function updateHeader(){
 $("invent-top").innerHTML=(session?'<button class="secondary" data-action="levels">단계 선택</button>':'')+'<span class="total">미션 '+count()+' / '+missions.length+'</span><a class="top-link" href="./">놀이터 홈</a>';
}
const scrollStart=()=>window.scrollTo({top:0,behavior:"instant"});
function cancelTimer(){if(timer!==null){clearTimeout(timer);timer=null;}}
function closeResult(){const d=$("invent-result");if(d.open)d.close();}
function levels(){
 cancelTimer();closeResult();session=null;updateHeader();
 $("invent-screen").innerHTML='<section class="hero"><div class="hero-copy"><div class="kicker">읽고 조립하는 발명 놀이</div><h1>뚝딱뚝딱 발명 공방</h1><p>설명서를 읽고 부품을 조립해요.<br>나만의 작은 기계를 만들어 작동시켜 봐요.</p></div></section>'+
 '<div class="section-head"><h2>발명할 단계를 골라요</h2><span>단계마다 5개 미션</span></div><div class="levels">'+stages.map(s=>{
  const ms=missions.filter(m=>m.level===s.level),done=ms.filter(m=>Number(records[m.id])>0).length;
  return '<button class="level-card" data-action="stage" data-value="'+s.level+'"><img src="assets/'+s.image+'" alt=""><h3>'+s.name+'</h3><p><b>'+s.title+'</b>'+s.description+'</p><div class="level-foot"><span>'+done+' / '+ms.length+' 완료</span><span>'+(done===ms.length?"다시 도전":"발명하기")+'</span></div></button>';
 }).join("")+'</div><section class="how"><h2>놀이 방법</h2><p>설명서를 읽고 부품을 고른 뒤 작업판에 놓아요. 부품을 돌리거나 옮기고, 시험 작동으로 기계가 제대로 움직이는지 확인해요.</p></section>';
 scrollStart();
}
function begin(l,i=0){
 cancelTimer();closeResult();level=Number(l);index=Number(i);
 const list=group();if(!list[index])return levels();
 session=E.start(list[index]);selectPart=null;chosen=null;moveMode=false;previewRot=0;attempts=0;lastResult=null;runIndex=0;showHint=false;toast="";
 updateHeader();render();scrollStart();
}
const endIcons={tank:"물",plant:"",ball:"",box:"",power:"",lamp:"",safety:"",cup:"",fan:""};
function partVisual(part,rot,klass=""){
 const p=parts[part],directions=E.ports({part,rot});
 const arrow=p.output!==undefined?'<span class="flow-arrow" style="--angle:'+(((p.output+rot)%4-1)*90)+'deg">➜</span>':"";
 const center=({filter:"거름",slow:"감속",window:"확인",switch:"스위치"})[part]||"";
 return '<span aria-hidden="true" class="part-visual '+part+' '+klass+'">'+directions.map(d=>'<i class="arm d'+d+'"></i>').join("")+'<i class="joint"></i>'+ (center?'<span class="module-label">'+center+'</span>':"")+arrow+'</span>';
}
function endVisual(endpoint,role,active,delay){
 const rightFacing=endpoint.port===3&&["lamp","safety"].includes(endpoint.icon)?' bulb-right':'';
 return '<span class="endpoint-unit '+role+' '+endpoint.icon+rightFacing+(active?' live':'')+'" style="--delay:'+delay+'ms"><span class="endpoint-port d'+endpoint.port+'"></span><span class="endpoint-shape"><i></i><i></i><i></i>'+endIcons[endpoint.icon]+'</span><b>'+esc(endpoint.name)+'</b></span>';
}
function selectedInfo(){
 if(selectPart)return {label:nameFor(selectPart)+" 선택 중",desc:"빈 칸을 눌러 놓아요. 먼저 회전하거나 놓은 뒤 돌려도 돼요."};
 if(chosen&&session.board[chosen])return {label:nameFor(session.board[chosen].part)+" 선택 중",desc:moveMode?"옮길 칸을 눌러 주세요. 다른 부품과 자리도 바꿀 수 있어요.":"회전하거나 옮기거나 빼서 고칠 수 있어요."};
 return {label:"조립할 부품을 골라요",desc:"부품을 누른 뒤 작업판에 놓아요."};
}
const message={
 connection:"연결이 끊겼거나 맞물리지 않는 곳이 있어요. 관의 열린 방향과 입구를 다시 확인해요.",
 direction:"화살표가 흐르는 방향과 달라요. 설명서와 부품의 방향을 다시 살펴봐요.",
 goal:"아직 모든 도착 장소에 연결되지 않았어요. 설명서를 다시 읽어 봐요.",
 condition:"연결은 되었지만 설명서에 적힌 작동 조건과 달라요. 각 도착 장소의 조건을 비교해 봐요.",
 layout:"기계는 움직일 수 있지만 설명서에 적힌 배치와 달라요. 위치와 방향을 다시 확인해요.",
 extra:"기계와 연결되지 않은 부품이 놓여 있어요. 쓰지 않는 부품은 부품함에 돌려보내요.",
 stock:"사용할 수 있는 부품 수를 확인해 주세요.",budget:"설명서에 적힌 부품 수를 넘었어요. 더 적은 부품으로 연결해 봐요."
};
function highlight(note){if(!showHint&&! (attempts>=2&&lastResult&&!lastResult.ok))return false;return !note.old&&(!lastResult||lastResult.ok||lastResult.reason===note.tag||(lastResult.reason==="condition"&&note.tag==="revision")||(lastResult.reason==="connection"&&["layout","goal","direction"].includes(note.tag)));}
function captureFocus(){return document.activeElement?.dataset?.key||null;}
function restoreFocus(k){if(!k)return;const b=[...document.querySelectorAll("[data-key]")].find(x=>x.dataset.key===k&&!x.disabled);if(b)b.focus({preventScroll:true});}
function render(){
 if(!session)return;
 const fk=captureFocus(),m=session.m,info=selectedInfo(),stageInfo=stages[level-1];
 const run=lastResult?.runs?.[runIndex]||null;
 const all={...m.fixed,...session.board};
 let tiles="";
 for(let r=1;r<=m.rows;r++)for(let c=1;c<=m.cols;c++){
  const pos=r+","+c,source=m.source.pos===pos?m.source:null,goal=m.goals.find(g=>g.pos===pos),piece=all[pos],fixed=!!m.fixed?.[pos],live=!!run?.lit.includes(pos),delay=(run?.depth[pos]||0)*105;
  if(source||goal){
   const active=source?!!run:!!run&&Object.hasOwn(run.reached,pos);
   tiles+='<div class="cell terminal '+(source?'source-cell':'goal-cell')+(active?' powered':'')+'" aria-label="'+esc((source||goal).name+(active?' 작동 중':''))+'">'+endVisual(source||goal,source?"source":"goal",active,delay)+'</div>';
  }else if(m.blocked?.includes(pos)){
   tiles+='<div class="cell blocked-cell" aria-label="설치 금지 칸"><span>설치 금지</span></div>';
  }else{
   const cellLabel=(r+'줄 '+c+'번째 칸, ')+(piece?nameFor(piece.part)+(fixed?", 고정된 부품":""):"빈 칸");
   const selection=chosen===pos;const available=!!selectPart&&!fixed;
   tiles+='<button type="button" class="cell '+(piece?'occupied':'empty')+(fixed?' fixed':'')+(selection?' selected':'')+(available?' placement':'')+(live?' flowing':'')+'" data-action="cell" data-value="'+pos+'" data-key="cell-'+pos+'" aria-label="'+esc(cellLabel)+'" aria-pressed="'+selection+'" style="--delay:'+delay+'ms" '+(fixed?'disabled':'')+'>'+
    (piece?partVisual(piece.part,piece.rot,live?"flowing":""):'<span class="hole" aria-hidden="true"></span>')+(fixed?'<span class="fixed-label">고정</span>':'')+'</button>';
  }
 }
 const stock=Object.entries(m.stock).map(([id,total])=>{
  const remaining=E.remaining(session,id),selected=selectPart===id;
  return '<button class="stock-card'+(selected?' selected':'')+'" data-action="part" data-value="'+id+'" data-key="part-'+id+'" aria-pressed="'+selected+'" aria-label="'+esc(nameFor(id)+', '+remaining+'개 남음')+'" '+(remaining===0?'disabled':'')+'>'+partVisual(id,selected?previewRot:0)+'<span class="stock-name">'+esc(nameFor(id))+'</span><span class="stock-count">'+remaining+' / '+total+'</span></button>';
 }).join("");
 const defs=Object.keys(m.stock).filter(id=>!["straight","elbow"].includes(id)).map(id=>'<li><b>'+esc(nameFor(id))+'</b> '+esc(parts[id].note)+'</li>').join("");
 const notes=m.notes.map(n=>'<p class="manual-line'+(n.old?' old-note':'')+(n.changed?' revised':'')+(highlight(n)?' reread':'')+'">'+(n.changed?'<span class="revision">수정된 설명</span>':n.old?'<span class="previous">처음 설명</span>':'')+esc(n.text.replace(/^수정된 설명: /,""))+'</p>').join("");
 const status=lastResult?(lastResult.ok?'발명 성공! 설명서의 모든 작동 조건을 만족했어요.':message[lastResult.reason]||"설명서와 연결을 다시 비교해요."):(toast||"설명서를 읽으며 부품을 연결한 뒤 시험 작동을 눌러요.");
 const tests=run&&m.cases?'<div class="test-modes"><span>시험 상태</span>'+lastResult.runs.map((x,i)=>{
  const ok=x.issues.length===0&&x.expect.every(p=>Object.hasOwn(x.reached,p))&&Object.keys(x.reached).every(p=>x.expect.includes(p));
  return '<button class="mode'+(runIndex===i?' active':'')+'" data-action="run-view" data-value="'+i+'" aria-pressed="'+(runIndex===i)+'">'+esc(x.label)+' <span class="'+(ok?'ok':'not-ok')+'">'+(ok?"작동 일치":"확인 필요")+'</span></button>';
 }).join("")+'</div>':"";
 const themeName={water:"물길",ball:"구슬 길",signal:"전기 연결선"}[m.theme];
 $("invent-screen").innerHTML='<div class="mission-head"><div class="mission-title"><span class="level-tag">'+stageInfo.name+'</span><h1>'+esc(m.title)+'</h1></div><div class="mission-jumps" aria-label="미션 선택">'+group().map((g,i)=>'<button data-action="mission" data-value="'+i+'" class="mission-jump'+(i===index?' active':'')+'" aria-pressed="'+(i===index)+'" aria-label="'+(i+1)+'번째 미션">'+(i+1)+(Number(records[g.id])>0?' ✓':'')+'</button>').join("")+'</div></div>'+
 '<div class="work-area"><section class="panel manual-panel"><div class="panel-heading"><span class="manual-icon" aria-hidden="true"></span><h2>제작 설명서</h2></div><p class="request">'+esc(m.request)+'</p><article class="manual-paper" aria-label="설명서 내용">'+notes+'</article>'+
 (defs?'<div class="parts-guide"><h3>특별한 부품</h3><ul>'+defs+'</ul></div>':'')+'<button class="secondary reread-button" data-action="hint" data-key="hint">설명서 다시 읽기</button></section>'+
 '<section class="panel build-panel"><div class="panel-heading build-heading"><div class="panel-heading"><h2>조립 작업판</h2><span class="theme-chip">'+themeName+'</span></div><div class="build-actions"><button class="secondary" data-action="undo" data-key="undo" '+(!session.history.length?'disabled':'')+'>되돌리기</button><button class="secondary" data-action="reset" data-key="reset">처음부터</button></div></div>'+
 '<div class="assembly"><div class="board-wrap"><div class="board-description">작업판을 위에서 바라본 모습이에요.'+(m.maxPieces?' · 부품 '+(Object.keys(all).length)+' / '+m.maxPieces+'개':'')+'</div><div class="workboard theme-'+m.theme+'" style="--cols:'+m.cols+';--rows:'+m.rows+'" aria-label="부품 조립 작업판">'+tiles+'</div><div class="board-legend"><span><i class="legend-open"></i> 빈 칸</span><span><i class="legend-fixed"></i> 고정된 부품</span><span><i class="legend-port"></i> 연결 입구</span></div></div>'+
 '<aside class="rack theme-'+m.theme+'"><h3>부품함</h3><div class="stock-grid">'+stock+'</div><div class="selected-info"><b>'+esc(info.label)+'</b><span>'+esc(info.desc)+'</span></div><div class="edit-tools"><button class="secondary" data-action="rotate" data-key="rotate" '+(!selectPart&&!chosen?'disabled':'')+'><span class="rotate-symbol" aria-hidden="true">↻</span> 회전</button><button class="secondary'+(moveMode?' active':'')+'" data-action="move" data-key="move" '+(!chosen?'disabled':'')+'>옮기기</button><button class="secondary" data-action="remove" data-key="remove" '+(!chosen?'disabled':'')+'>빼기</button><button class="secondary" data-action="unselect" data-key="unselect" '+(!selectPart&&!chosen?'disabled':'')+'>선택 취소</button></div></aside></div>'+
 tests+'<div class="test-row"><p class="status '+(lastResult?(lastResult.ok?'correct':'wrong'):'')+'" role="status" aria-live="polite">'+esc(status)+'</p><button class="primary test-button" data-action="'+(lastResult?.ok?'result':'test')+'" data-key="test">'+(lastResult?.ok?'완성 확인':'시험 작동')+'</button></div></section></div>';
 restoreFocus(fk);
}
function clearPreview(){cancelTimer();lastResult=null;runIndex=0;showHint=false;toast="";}
function showResult(){
 if(!session||!lastResult?.ok)return;
 cancelTimer();save(session.m.id);window.LiteracyRewards?.success("invention",session.m.id);updateHeader();
 $("invent-result-message").textContent=session.m.cases?"스위치를 끈 상태와 켠 상태에서 모두 정확하게 작동했어요!":"설명서를 꼼꼼히 읽고 기계가 제대로 작동하도록 만들었어요!";
 $("invent-next").textContent=index+1<group().length?"다음 미션":"단계 선택";
 if(!$("invent-result").open)$("invent-result").showModal();
}
function doTest(){
 if(!session)return;cancelTimer();selectPart=null;chosen=null;moveMode=false;
 lastResult=E.check(session.m,session.board);attempts+=lastResult.ok?0:1;runIndex=Math.max(0,lastResult.runs.length-1);
 if(lastResult.ok){save(session.m.id);window.LiteracyRewards?.success("invention",session.m.id,true);updateHeader();}else window.LiteracyRewards?.fail("invention",session.m.id);render();
 if(lastResult.ok)timer=setTimeout(()=>{timer=null;showResult();},Math.max(1200,100+(session.m.rows+session.m.cols)*115));
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b||b.disabled)return;
 const action=b.dataset.action,val=b.dataset.value;
 if(action==="levels")return levels();
 if(action==="stage"){const l=+val,ms=missions.filter(m=>m.level===l),n=ms.findIndex(m=>!Number(records[m.id]));return begin(l,n<0?0:n);}
 if(action==="review"){closeResult();return;}
 if(action==="next"){closeResult();return index+1<group().length?begin(level,index+1):levels();}
 if(!session)return;
 if(action==="mission")return begin(level,+val);
 if(action==="result")return showResult();
 if(action==="test")return doTest();
 if(action==="run-view"){cancelTimer();runIndex=+val;return render();}
 if(action==="hint"){showHint=true;return render();}
 if(action==="unselect"){selectPart=null;chosen=null;moveMode=false;previewRot=0;return render();}
 if(action==="part"){cancelTimer();selectPart=val;chosen=null;moveMode=false;previewRot=0;toast="";return render();}
 if(action==="cell"){
  cancelTimer();
  if(selectPart){
   if(E.place(session,val,selectPart,previewRot)){clearPreview();chosen=val;selectPart=null;previewRot=0;}
   else toast="부품함의 남은 개수와 놓을 칸을 확인해요.";
  }else if(moveMode&&chosen){
   if(E.move(session,chosen,val)){clearPreview();chosen=val;moveMode=false;}
   else toast="옮길 수 있는 다른 칸을 골라요.";
  }else{chosen=session.board[val]?val:null;moveMode=false;toast=chosen?"":"부품함에서 놓을 부품을 먼저 골라요.";}
  return render();
 }
 if(action==="move"&&chosen){moveMode=!moveMode;return render();}
 if(action==="rotate"){
  if(selectPart){previewRot=(previewRot+1)%4;return render();}
  if(chosen&&E.rotate(session,chosen))clearPreview();
 }else if(action==="remove"&&chosen){if(E.remove(session,chosen)){clearPreview();chosen=null;moveMode=false;}}
 else if(action==="undo"){if(E.undo(session)){clearPreview();chosen=null;selectPart=null;moveMode=false;}}
 else if(action==="reset"){E.reset(session);clearPreview();chosen=null;selectPart=null;moveMode=false;attempts=0;}
 render();
});
$("invent-result").addEventListener("cancel",e=>{e.preventDefault();closeResult();});
levels();
})();
