(()=>{
"use strict";
const recordStorage=window.LiteracyProfile?.storage||localStorage;
const D=LastGamesData,E=LastGamesEngine,kind=document.body.dataset.game,screen=document.getElementById("last-screen"),topbar=document.getElementById("last-top"),result=document.getElementById("last-result");
const cfg={
 rescue:{name:"동물 구조대",kicker:"읽고 돌보는 보호소 놀이",intro:"구조 요청과 보호소 안내를 읽어요.<br>친구들을 돕고 편안한 보금자리를 마련해요.",how:"보호소 미션은 동물의 방과 물품을 마련하고, 출동 미션은 방문할 현장과 순서를 정해 물품을 준비해요.",submit:"보호 시작",done:"보호소 준비 완료!",success:"모든 친구가 필요한 공간과 물품을 받았어요!",levels:[["보호소 관리","접수 기록과 방 이용 조건을 비교해요."],["보호소 운영","함께 쉴 친구와 남겨 둘 자리까지 생각해요."],["구조대 출동","담당 현장과 출동 순서, 물품 조건을 판단해요."],["합동 구조 작전","변경된 안내와 차량별 조건을 함께 해결해요."]]},
 market:{name:"알뜰 장터",kicker:"읽고 비교하는 장보기 놀이",intro:"부탁과 상품 설명을 꼼꼼히 읽어요.<br>예산 안에서 알맞은 장바구니를 채워요.",how:"장보기 미션은 상품을 골라 담고, 교환 미션은 이미 산 물건을 살펴 교환하거나 반품해요.",submit:"계산하기",done:"장보기 완료!",success:"부탁한 물건을 예산 안에서 모두 샀어요!",levels:[["상품 꼼꼼히 읽기","부탁과 상품 설명을 비교해요."],["필요한 만큼 장보기","묶음 수와 교환할 물건을 확인해요."],["알뜰한 선택","할인·교환 안내와 예산을 비교해요."],["변경된 장보기","바뀐 부탁과 여러 조건을 함께 판단해요."]]},
 theater:{name:"이야기 극장",kicker:"읽고 꾸미는 무대 연출 놀이",intro:"이야기의 시간, 장소, 인물을 알아봐요.<br>장면을 꾸며 작은 공연을 완성해요.",how:"장면 연출에서는 배경·인물·소품·행동을 골라요. 무대 감독에서는 대사를 진행하며 막·조명·배우·소품·효과음을 조작해요.",submit:"공연 해 보기",done:"공연 성공!",success:"이야기의 흐름에 맞는 멋진 무대를 만들었어요!",levels:[["첫 무대","인물과 장소를 찾고 첫 공연을 열어요."],["변화하는 무대","장소와 행동, 조명과 소리의 변화를 연출해요."],["이야기 속 단서","실제 사건과 무대 지시의 순서를 판단해요."],["나도 무대 감독","시간 순서와 변경된 연출 지시를 판단해요."]]}
}[kind];
const labels=["씨앗","새싹","나무","숲"],key="literacy-arcade-"+kind+"-v1";
const stageMissions=kind==="rescue"?D.rescueStages:kind==="market"?D.marketStages:kind==="theater"?D.theaterStages:labels.map((_,n)=>D[kind].slice(n*2,n*2+2)),missions=stageMissions.flat(),perStage=stageMissions[0].length;
let records={};try{records=JSON.parse(recordStorage.getItem(key)||"{}")||{}}catch{}
let level=-1,index=0,m,state,selected="",scene=0,history=[],attempts=0,feedback="",status="",resultScene=0;
const isDispatch=()=>m?.format==="dispatch"||m?.format==="fleet";
const isFleet=()=>m?.format==="fleet";
const isExchange=()=>m?.format==="exchange";
const isDirector=()=>m?.format==="director";
let directorMotion="",directorMuted=false;
const effectNames={none:"소리 끄기",rain:"빗소리",birds:"새소리",bell:"종소리"};
const stopEffect=()=>window.DirectorSound?.stop();
const playEffect=name=>window.DirectorSound?.play(name);
const currentVehicle=()=>isFleet()?m.vehicles.find(v=>v.id===selected):m;
const currentPlan=()=>isFleet()?state.vehicles[selected]:state;
const h=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const won=id=>Number(records[id])>0;
const money=n=>n.toLocaleString("ko-KR")+"원";
const path=(art)=>"assets/last-art/"+kind+"/"+art+".webp";
const img=(art,cls="asset",alt="")=>`<img class="${cls}" src="${path(art)}" alt="${h(alt)}" draggable="false">`;
const btn=(action,label,classes="",id="",disabled=false,extra="")=>`<button type="button" class="${classes}" data-action="${action}" data-id="${h(id)}" ${disabled?"disabled":""} ${extra}>${label}</button>`;
const toggle=(action,label,on,id,cls="choice")=>btn(action,label,cls+(on?" active":""),id,false,`aria-pressed="${on}"`);
const panel=(title,body,extra="",cls="")=>`<section class="panel ${cls}"><div class="panel-head"><h2>${title}</h2>${extra}</div>${body}</section>`;
const count=()=>missions.filter(x=>won(x.id)).length;
const stars=ms=>ms.reduce((n,x)=>n+(Number(records[x.id])||0),0);
function renderTop(){topbar.innerHTML=`<span class="total">미션 ${count()}/${missions.length} · 별 ${stars(missions)}/${missions.length*3}</span>${level>=0?btn("levels","단계 선택","secondary"):""}<a class="top-link" href="./">놀이터 홈</a>`}
function levels(){
 stopEffect();level=-1;renderTop();
 screen.innerHTML=`<section class="hero"><div class="hero-copy"><div class="kicker">${cfg.kicker}</div><h1>${cfg.name}</h1><p>${cfg.intro}</p></div></section><div class="section-head"><h2>도전할 단계를 골라요</h2><span>단계마다 ${perStage}개의 미션</span></div><div class="levels">${labels.map((label,n)=>{let ms=stageMissions[n];return btn("level",`<img src="assets/stage${n+1}.webp" alt=""><h3>${label}</h3><p><b>${cfg.levels[n][0]}</b>${cfg.levels[n][1]}</p><div class="level-foot"><span>${ms.filter(x=>won(x.id)).length}/${perStage} 미션 · 별 ${stars(ms)}/${perStage*3}</span><span>도전하기 ›</span></div>`,"level-card",n)}).join("")}</div><section class="how"><h2>놀이 방법</h2><p>${cfg.how}</p></section>`;
 window.scrollTo(0,0);
}
function start(n,j=0){
 stopEffect();directorMotion="";level=n;index=j;m=stageMissions[n][j];state=E.newState(kind,m);selected=isExchange()?m.lots[0].id:isFleet()?m.vehicles[0].id:kind==="rescue"&&!isDispatch()?m.animals[0].id:"";scene=0;history=[];attempts=0;feedback="";status="";renderTop();render(false);window.scrollTo(0,0);
}
function roomName(id){return m.rooms.find(r=>r.id===id)?.name||"미배정"}
const roomArt={yard:"yard",inner:"inner",play:"play",quiet:"quiet",floor:"floor",sun:"sun",big:"inner",small:"quiet"};
function roomScene(r,occupants){
 return `<div class="room-floor">${img("rooms/"+(roomArt[r.id]||"inner"),"room-scene")}${occupants.map(a=>`<span class="room-pet">${img(a.art)}<small>${h(a.name)}</small></span>`).join("")||'<span class="empty-room">빈 자리</span>'}</div>`;
}
function rescueView(){
 const animal=m.animals.find(a=>a.id===selected);
 const cards=m.animals.map(a=>toggle("animal",`${img(a.art)}<div><b>${h(a.name)}</b><p>${h(a.report)}</p><small>${roomName(state.room[a.id])} · 물품 ${(state.supplies[a.id]||[]).length}개</small></div>`,a.id===selected,a.id,"animal-card")).join("");
 const rooms=m.rooms.map(r=>{const occupants=m.animals.filter(a=>state.room[a.id]===r.id);return btn("room",`<div class="room-head"><b>${h(r.name)}</b><small>${occupants.length}/${r.cap}</small></div><p>${h(r.rule)}</p>${roomScene(r,occupants)}`,"room"+(state.room[selected]===r.id?" active":""),r.id,false,`aria-label="${h(r.name)} ${occupants.length}/${r.cap}, 선택한 동물 보내기"`)}).join("");
 const supplies=m.items.map(i=>{const on=(state.supplies[selected]||[]).includes(i.id),left=i.count-E.stockUsed(state,i.id);return btn("supply",`${img(i.art)}<b>${h(i.name)}</b><small>${on?"받았어요":"남은 수 "+left}</small>`,"item-choice"+(on?" active":""),i.id,!on&&left<=0,`aria-pressed="${on}"`)}).join("");
 return `<div class="last-work rescue-work">${panel("접수 기록",`<div class="animal-list">${cards}</div><div class="paper-sheet notice ${attempts>=2?"hint-highlight":""}"><h3>보호소 안내</h3><p>${h(m.notice)}</p></div>`,"동물을 먼저 선택","reading-panel")}${panel("보호소",`<p class="instruction"><b>${h(animal.name)}</b>의 방을 눌러 배정해요. 다른 방을 누르면 이동해요.</p><div class="rooms">${rooms}</div><div class="subhead"><h3>${h(animal.name)}의 물품</h3>${btn("unassign","방 배정 취소","secondary","",!state.room[selected])}</div><p class="muted">물품을 누르면 주고, 다시 누르면 빼요.</p><div class="item-grid">${supplies}</div>`,"","work-panel")}</div>`;
}

function dispatchView(){
 const plan=currentPlan(),vehicle=currentVehicle(),fleet=isFleet();
 const cards=m.calls.map(c=>{
 const owner=fleet?m.vehicles.find(v=>state.vehicles[v.id].route.includes(c.id)):plan.route.includes(c.id)?vehicle:null;
 const n=owner?(fleet?state.vehicles[owner.id].route:plan.route).indexOf(c.id):-1;
 return `<article class="dispatch-call ${owner?"planned":""}">${img(c.art)}<div class="call-text"><h3>${h(c.place)}</h3><p>${h(c.report)}</p></div>${owner?btn("remove-call",`<span>${fleet?h(owner.name)+" ":""}${n+1}번째</span><small>빼기</small>`,"call-action planned-action",c.id):btn("add-call",fleet?h(vehicle.name)+"에 넣기":"계획에 넣기","call-action",c.id,plan.route.length>=vehicle.capacity)}</article>`}).join("");
 const route=plan.route.map((id,n)=>{const c=m.calls.find(x=>x.id===id);return `<div class="dispatch-stop"><span class="stop-num">${n+1}</span>${img(c.art)}<div class="stop-name"><b>${h(c.place)}</b></div><div class="stop-actions">${btn("earlier","앞으로","secondary stop-btn",id,n===0,`aria-label="${h(c.place)} 앞으로 이동"`)}${btn("later","뒤로","secondary stop-btn",id,n===plan.route.length-1,`aria-label="${h(c.place)} 뒤로 이동"`)}${btn("remove-call","빼기","secondary stop-btn",id,false,`aria-label="${h(c.place)} 빼기"`)}</div></div>`}).join("");
 const empties=Array.from({length:vehicle.capacity-plan.route.length},(_,n)=>`<div class="dispatch-stop empty-stop"><span class="stop-num">${plan.route.length+n+1}</span><span>방문할 현장을 골라요.</span></div>`).join("");
 const cargo=E.cargoTotal(plan),items=m.items.map(i=>{const n=plan.cargo[i.id]||0,left=i.count-(fleet?E.fleetUsed(state,i.id):n);return `<div class="cargo-item ${n?"loaded":""}">${img(i.art)}<b>${h(i.name)}</b><small>남은 물품 ${left}개</small><div class="quantity">${btn("unload","−","secondary qty-btn",i.id,n<=0,`aria-label="${h(i.name)} 내리기"`)}<strong>${n}</strong>${btn("load","+","secondary qty-btn",i.id,left<=0||cargo>=vehicle.cargoCapacity,`aria-label="${h(i.name)} 싣기"`)}</div></div>`}).join("");
 const tabs=fleet?`<div class="fleet-tabs" aria-label="구조 차량 선택">${m.vehicles.map(v=>{const p=state.vehicles[v.id];return toggle("vehicle",`<img src="${path("van")}" alt=""><span><b>${h(v.name)}</b><small>${h(v.description)}</small><small>현장 ${p.route.length}/${v.capacity}곳 · 물품 ${E.cargoTotal(p)}/${v.cargoCapacity}개</small></span>`,selected===v.id,v.id,"fleet-tab")}).join("")}</div><p class="instruction"><b>${h(vehicle.name)}</b>를 선택했어요. 왼쪽에서 방문할 현장을 넣고 아래에서 물품을 실어요.</p>`:"";
 return `<div class="last-work dispatch-work">${panel("구조 요청 접수",`<div class="paper-sheet notice ${attempts>=2?"hint-highlight":""}"><h3>출동 안내</h3><p>${h(m.notice)}</p></div><div class="dispatch-calls">${cards}</div>`,"","reading-panel")}${panel(fleet?"두 구조 차량":"출동 차량",`${tabs}${fleet?`<h3 class="fleet-subheading">${h(vehicle.name)} 방문 순서</h3>`:`<div class="dispatch-vehicle"><img class="dispatch-van" src="${path("van")}" alt="구조 차량"><div><h3>${fleet?h(vehicle.name)+" 방문 계획":"방문 계획"}</h3><p>방문 현장 ${plan.route.length}/${vehicle.capacity}곳</p><p>실은 물품 ${cargo}/${vehicle.cargoCapacity}개</p></div></div>`}<div class="dispatch-route">${route}${empties}</div><div class="subhead"><h3>차량에 물품 싣기</h3><span class="muted">${cargo}/${vehicle.cargoCapacity}개</span></div><p class="instruction">${fleet?"두 차량이 물품 재고를 나누어 사용해요.":"출동 안내와 접수 내용을 읽고, 현장에 전달할 물품만 실어요."}</p><div class="cargo-grid">${items}</div>`,"","dispatch-plan")}</div>`;
}

function exchangeDifference(n){return n>0?"추가 결제 "+money(n):n<0?"돌려받을 돈 "+money(-n):"추가 결제 없음"}
function exchangeView(){
 const l=m.lots.find(x=>x.id===selected)||m.lots[0],product=id=>m.products.find(p=>p.id===id),original=product(l.original),chosen=state.choice[l.id],bill=E.exchangeSummary(m,state);
 const cards=m.lots.map(l=>{const p=product(l.original),id=state.choice[l.id],after=product(id),label=id===l.original?"그대로":id===""?"반품":"교환";
 return toggle("exchange-lot",`<span class="exchange-original">${img(p.art)}<span><b>${h(p.name)}</b><small>${h(p.detail)}</small><small>${h(p.shop)} · ${money(p.price)}${l.opened?" · 포장 개봉":""}</small></span></span><span class="exchange-state ${id===l.original?"":"changed"}"><b>${label}</b>${after&&id!==l.original?`${img(after.art,"exchange-after-art")}<span>${h(after.name)}</span>`:id===""?"<span>돌려줄 물건</span>":""}</span>`,selected===l.id,l.id,"exchange-lot")}).join("");
 const options=m.products.filter(p=>p.shop===original.shop&&p.id!==original.id&&p.stock>0).map(p=>{
  const left=p.stock-E.exchangeUsed(m,state,p.id,l.id),disabled=l.opened||left<=0;
  return btn("exchange-replace",`${img(p.art)}<span class="exchange-option-text"><b>${h(p.name)}</b><small>${h(p.detail)}</small><span class="option-price">${money(p.price)}</span><small>${left<=0?"재고 없음":("교환 가능 "+left+"개")}</small></span><span class="exchange-pick">${chosen===p.id?"교환 선택":"이 상품으로 교환"}</span>`,"exchange-option"+(chosen===p.id?" active":""),p.id,disabled,`aria-pressed="${chosen===p.id}"`)
 }).join("");
 return `<div class="last-work exchange-work">${panel("장보기 메모",`<div class="paper-sheet notice ${attempts>=2?"hint-highlight":""}"><h3>${m.update?"처음 부탁":"부탁"}</h3><p>${h(m.notice)}</p>${m.update?`<div class="exchange-update"><h3>새 쪽지</h3><p>${h(m.update)}</p></div>`:""}</div><div class="paper-sheet exchange-policy"><h3>장터 교환 안내</h3><p>${h(m.policy)}</p></div>`,"","reading-panel")}${panel("이미 산 물건",`<p class="instruction">물건을 선택하고 어떻게 할지 정해요.</p><div class="exchange-lots">${cards}</div>`,"","exchange-bag")}${panel("교환대",`<div class="exchange-selected"><span>${h(original.shop)}</span><b>${h(original.name)}</b></div>${l.opened?'<p class="exchange-locked">포장을 뜯은 물건은 그대로 두어요.</p>':""}<div class="exchange-actions">${btn("exchange-keep","그대로 두기","exchange-action"+(chosen===l.original?" active":""),"",false,`aria-pressed="${chosen===l.original}"`)}${m.allowReturn?btn("exchange-return","반품하기","exchange-action"+(chosen===""?" active":""),"",l.opened,`aria-pressed="${chosen===""}"`):""}</div>${!l.opened?`<h3 class="sub-label">같은 가게의 상품</h3><div class="exchange-options">${options||'<p class="muted">교환할 다른 상품이 없어요.</p>'}</div>`:""}<div class="exchange-settlement"><div><span>처음 낸 돈</span><b>${money(bill.initial)}</b></div><div><span>교환 후 장바구니</span><b>${money(bill.total)}</b></div><div class="exchange-diff ${m.maxExtra!=null&&bill.difference>m.maxExtra?"over":""}"><strong>${exchangeDifference(bill.difference)}</strong></div>${m.maxExtra!=null?`<p>추가 결제 한도 ${money(m.maxExtra)}</p>`:""}</div>`,"","exchange-counter")}</div>`;
}
function marketView(){
 const bill=E.receipt(m,state);
 const products=m.products.map(p=>{const n=state.qty[p.id]||0;return `<div class="product ${n?"in-basket":""}">${img(p.art)}<h3>${h(p.name)}</h3><p class="product-detail">${h(p.detail)}</p><b class="price">${money(p.price)}</b><small>${p.stock?"재고 "+(p.stock-n)+"개":"품절"}</small><div class="quantity">${btn("minus","−","secondary qty-btn",p.id,n===0,`aria-label="${h(p.name)} 빼기"`)}<strong>${n}</strong>${btn("plus","+","secondary qty-btn",p.id,n>=p.stock,`aria-label="${h(p.name)} 담기"`)}</div></div>`}).join("");
 const items=m.products.filter(p=>state.qty[p.id]>0).map(p=>`<li><span>${h(p.name)} × ${state.qty[p.id]} ${p.unit>1?`<small>(실물 ${p.unit*state.qty[p.id]}개)</small>`:""}</span><b>${money(p.price*state.qty[p.id])}</b></li>`).join("");
 const coupons=m.coupons?.length?`<h3 class="sub-label">할인권 (한 장만)</h3><div class="coupons">${toggle("coupon","사용 안 함",!state.coupon,"","coupon")}${m.coupons.map(c=>toggle("coupon",h(c.label),state.coupon===c.id,c.id,"coupon")).join("")}</div>`:"";
 return `<div class="last-work market-work">${panel("장보기 부탁",`<div class="paper-sheet notice ${attempts>=2?"hint-highlight":""}"><p>${h(m.notice)}</p></div><div class="budget-label">예산 <strong>${money(m.budget)}</strong></div>${coupons}`, "","reading-panel")}${panel("상품 진열대",`<div class="product-grid">${products}</div>`,"상품 설명과 수량 읽기","shelf")}${panel("장바구니",`<ul class="basket-list">${items||"<li class='empty-room'>상품을 담아 보세요.</li>"}</ul><div class="bill"><div><span>상품 합계</span><b>${money(bill.subtotal)}</b></div><div><span>할인</span><b>−${money(bill.discount)}</b></div>${bill.coupon&&!bill.eligible?'<p class="coupon-warning">아직 할인 조건을 만족하지 않았어요.</p>':""}<div class="bill-total"><span>결제 금액</span><b>${money(bill.total)}</b></div><div class="${bill.total>m.budget?"over":""}"><span>남은 돈</span><b>${money(m.budget-bill.total)}</b></div></div>`,"","basket-panel")}</div>`;
}
function stage(f,preview=false){
 const actors=m.actors.filter(a=>f.actors.includes(a.id)),props=m.props.filter(p=>f.props.includes(p.id));
 return `<div class="stage-scene ${preview?"performance":""}" ${f.background?`style="background-image:url('${path(f.background)}')"`:""}>${f.background?"":'<div class="stage-empty">배경을 골라 무대를 꾸며요.</div>'}<div class="stage-cast">${actors.map(a=>`<span class="actor">${img(a.art,"actor-art",a.name)}<b>${h(a.name)}</b></span>`).join("")}</div><div class="stage-props">${props.map(p=>`<span class="prop">${img(p.art,"prop-art",p.name)}<small>${h(p.name)}</small></span>`).join("")}</div>${f.cue?`<div class="stage-cue">${h(m.cues.find(c=>c.id===f.cue)?.label)}</div>`:""}</div>`;
}
function directorStage(f,motion=""){
 const actors=m.actors.filter(a=>f.actors.includes(a.id)),props=m.props.filter(p=>f.props.includes(p.id));
 return `<div class="director-stage curtain-${f.curtain} light-${f.light} ${motion?"curtain-motion":""}" aria-label="무대: ${f.curtain==="open"?"막 열림":"막 닫힘"}, ${f.light==="bright"?"밝은 조명":"어두운 조명"}"><div class="director-backdrop" style="background-image:url('${path(m.background)}')"><div class="stage-cast">${actors.map(a=>`<span class="actor">${img(a.art,"actor-art",a.name)}<b>${h(a.name)}</b></span>`).join("")}</div><div class="stage-props">${props.map(p=>`<span class="prop">${img(p.art,"prop-art",p.name)}<small>${h(p.name)}</small></span>`).join("")}</div><div class="director-light"></div>${f.sound==="rain"?'<div class="director-rain" aria-hidden="true"></div>':""}</div><div class="director-curtain left" aria-hidden="true"></div><div class="director-curtain right" aria-hidden="true"></div></div>`;
}
function directorStatus(f){
 return `<div class="director-status"><span>막 <b>${f.curtain==="open"?"열림":"닫힘"}</b></span><span>조명 <b>${f.light==="bright"?"밝게":"어둡게"}</b></span><span>효과음 <b>${f.sound==="none"?"없음":effectNames[f.sound]}</b></span><span>배우 <b>${f.actors.length}명</b></span><span>소품 <b>${f.props.length}개</b></span></div>`;
}
function directorView(){
 const n=state.steps.length,beat=m.beats[n],f=state.live;
 const notes=m.beats.map((b,i)=>`<li class="director-beat ${i===n?"current":i<n?"past":""}" ${i===n?'aria-current="step"':""}><span class="beat-number">${i+1}</span><div><b>${h(b.label)}</b><p>${h(b.direction)}</p></div></li>`).join("");
 const switches=(type,items)=>`<div class="director-switches">${items.map(([id,label])=>toggle("director-"+type,label,f[type]===id,id,"director-switch")).join("")}</div>`;
 const sprite=(type,items)=>`<div class="director-sprites">${items.map(a=>{const on=f[type==="actor"?"actors":"props"].includes(a.id);return toggle("director-"+type,`${img(a.art)}<b>${h(a.name)}</b><small>${type==="actor"?(on?"퇴장시키기":"등장시키기"):(on?"치우기":"무대에 놓기")}</small>`,on,a.id,"director-sprite")}).join("")}</div>`;
 return `<div class="last-work director-work">${panel("무대 감독 대본",`<div class="paper-sheet notice director-intro ${attempts>=2?"hint-highlight":""}"><p>${h(m.notice)}</p></div>${m.update?`<div class="director-update paper-sheet"><h3>새 연출 메모</h3><p>${h(m.update)}</p></div><h3 class="sub-label">이전 대본</h3>`:""}<ol class="director-script">${notes}</ol>`,"","reading-panel")}${panel("공연 무대",`<div class="director-live"><div class="director-cue"><span class="cue-index">${n+1} / ${m.beats.length} 대사</span><strong>${h(beat.label)}</strong></div>${directorStage(f,directorMotion)}${directorStatus(f)}</div><div class="director-console"><section class="director-controls"><h3>무대 장치</h3><div class="director-control-line"><b>막</b>${switches("curtain",[["open","열기"],["closed","내리기"]])}</div><div class="director-control-line"><b>조명</b>${switches("light",[["bright","밝게"],["dim","어둡게"]])}</div>${m.sounds.length?`<div class="director-control-line"><b>효과음</b>${switches("sound",["none",...m.sounds].map(id=>[id,id==="none"?"끄기":effectNames[id]]))}</div><div class="director-audio-options">${btn("director-mute",directorMuted?"음소거 해제":"음소거","secondary", "",false,`aria-pressed="${directorMuted}"`)}</div>`:""}</section><section class="director-people"><h3>배우 등장·퇴장</h3>${sprite("actor",m.actors)}<h3>소품 놓기·치우기</h3>${sprite("prop",m.props)}</section></div><div class="director-nav">${btn("director-back","이전 대사","secondary","",n===0)}${btn("director-retry","이 대사 다시","secondary","",!state.events.length)}<span>대본을 읽고 장치를 움직인 뒤 진행해요.</span>${n<m.beats.length-1?btn("director-next","다음 대사","primary"):btn("submit","공연 확인","primary")}</div>`,"","work-panel")}</div>`;
}
function theaterView(){
 const f=state.frames[scene];
 const palette=(title,items)=>`<div class="palette"><h3>${title}</h3><div class="palette-grid">${items}</div></div>`;
 const tab=state.frames.map((x,n)=>toggle("scene",(n+1)+"장면"+(x.background&&x.actors.length&&x.cue?" · 꾸밈":""),n===scene,n,"scene-tab")).join("");
 return `<div class="last-work theater-work">${panel("이야기 대본",`<div class="paper-sheet notice story ${attempts>=2?"hint-highlight":""}"><p>${h(m.story)}</p></div><p class="instruction">실제로 일어난 일을 읽고 무대에는 그 장면의 주요 인물과 소품만 놓아요. 행동까지 골라 주세요.</p>`,"","reading-panel")}${panel("연극 무대",`<div class="theater-layout"><div class="stage-side"><div class="scene-tabs">${tab}</div>${stage(f)}<div class="stage-summary"><span>장소: <b>${D.places[f.background]||"미선택"}</b></span><span>인물: <b>${f.actors.length}명</b></span><span>소품: <b>${f.props.length}개</b></span></div></div><div class="palette-side">${palette("배경",m.places.map(p=>toggle("background",`${img(p,"scenery-thumb")}<b>${D.places[p]}</b>`,f.background===p,p,"palette-choice")).join(""))}${palette("등장인물",m.actors.map(a=>toggle("actor",`${img(a.art)}<b>${h(a.name)}</b>`,f.actors.includes(a.id),a.id,"palette-choice")).join(""))}${palette("소품",m.props.map(p=>toggle("prop",`${img(p.art)}<b>${h(p.name)}</b>`,f.props.includes(p.id),p.id,"palette-choice")).join(""))}${palette("장면의 행동",m.cues.map(c=>toggle("cue",h(c.label),f.cue===c.id,c.id,"cue-choice")).join(""))}</div></div>`,(scene+1)+"/"+state.frames.length+" 장면","work-panel")}</div>`;
}
function render(preserve=true){
 const panes=".last-work>.panel",scrolls=preserve?Array.from(document.querySelectorAll(panes)).map(x=>x.scrollTop):[];
 const jumps=stageMissions[level].map((mission,j)=>btn("mission",(j+1)+(mission.format==="dispatch"||mission.format==="fleet"?" 출동":mission.format==="exchange"?" 교환":mission.format==="director"?" 감독":kind==="market"?" 장보기":kind==="theater"?" 연출":"")+(won(mission.id)?" ✓":""),"mission-jump"+(j===index?" active":""),j)).join("");
 const view=isDispatch()?dispatchView():kind==="rescue"?rescueView():kind==="market"?(isExchange()?exchangeView():marketView()):isDirector()?directorView():theaterView();
 screen.innerHTML=`<div class="mission-head"><div class="mission-title"><span class="level-tag">${labels[level]}</span>${kind==="rescue"?`<span class="type-tag">${isFleet()?"합동 구조":isDispatch()?"출동 계획":"보호소 운영"}</span>`:kind==="market"?`<span class="type-tag">${isExchange()?"교환 장보기":"장바구니 담기"}</span>`:kind==="theater"?`<span class="type-tag">${isDirector()?"무대 감독":"장면 연출"}</span>`:""}<h1>${h(m.title)}</h1></div><div class="mission-jumps">${jumps}</div></div><p class="brief">${h(m.brief)}</p>${view}<div class="task-footer"><div class="controls">${btn("undo","되돌리기","secondary","",!history.length)}${btn("reset","처음부터","secondary")}</div><div class="submit-row"><div role="status" aria-live="polite" class="status ${status}">${h(feedback||(isDispatch()?"연락을 읽고 방문할 곳을 순서대로 넣은 뒤 필요한 물품을 실어요.":kind==="rescue"?"동물을 선택하고 방을 정한 뒤 물품을 마련해요.":isExchange()?"이미 산 물건과 부탁을 비교해 그대로 두거나 교환·반품해요.":kind==="market"?"상품의 +와 −를 눌러 담거나 빼요. 필요하면 할인권을 골라요.":isDirector()?"대본의 지시에 맞춰 무대를 조작하고 다음 대사로 넘어가요.":cfg.how))}${attempts>=2&&status==="wrong"?" 읽기 자료를 다시 살펴봐요.":""}</div>${isDirector()?"":btn("submit",isDispatch()?"출동하기":isExchange()?"교환 완료":cfg.submit,"primary finish")}</div></div>`;
 Array.from(document.querySelectorAll(panes)).forEach((x,i)=>{if(scrolls[i]!=null)x.scrollTop=scrolls[i]});
 directorMotion="";
}
function save(){history.push(JSON.stringify(state));status="";feedback=""}
function change(fn){save();fn();render()}
function note(message){feedback=message;status="";render()}
function resultContent(){
 const root=document.getElementById("last-result-content");
 if(isDispatch()){
 const plans=isFleet()?m.vehicles.map(v=>({name:v.name,...state.vehicles[v.id]})):[{name:"",...state}];
 root.innerHTML=`<div class="dispatch-result"><img class="dispatch-van" src="${path("van")}" alt="구조 차량"><h3>출동 완료 기록</h3>${plans.map(p=>{const allocation=E.dispatchAllocation(m,p.route,p.cargo);return `<section class="fleet-result-section">${p.name?`<h3>${h(p.name)}</h3>`:""}<div class="result-stops">${p.route.map((id,n)=>{const c=m.calls.find(x=>x.id===id),kit=allocation?.[id]||c.kit;return `<div class="result-stop" style="--delay:${n*160}ms">${img(c.art)}<div><b>${n+1}. ${h(c.place)}</b><p>담당자 인계 완료 · ${Object.entries(kit).map(([k,v])=>h(m.items.find(i=>i.id===k).name)+" "+v+"개").join(" · ")||"물품 요청 없음"}</p></div><span aria-hidden="true">✓</span></div>`}).join("")}</div></section>`}).join("")}</div>`
 }

 else if(kind==="rescue"){root.innerHTML=`<div class="result-rooms">${m.rooms.map(r=>{const occupants=m.animals.filter(a=>state.room[a.id]===r.id);return `<div class="result-room"><h3>${h(r.name)}</h3>${roomScene(r,occupants)}${occupants.map(a=>`<div class="result-animal"><b>${h(a.name)}</b><p>${(state.supplies[a.id]||[]).map(id=>h(m.items.find(i=>i.id===id).name)).join(" · ")}</p></div>`).join("")}</div>`}).join("")}</div>`}
 else if(isExchange()){
  const b=E.exchangeSummary(m,state),product=id=>m.products.find(p=>p.id===id);
  root.innerHTML=`<div class="result-receipt exchange-result"><h3>교환 완료 영수증</h3>${m.lots.map(l=>{const before=product(l.original),id=state.choice[l.id],after=product(id);return `<div class="receipt-line exchange-result-line">${img((after||before).art)}<span><b>${h(before.name)}</b><small>${id===l.original?"그대로":id===""?"반품": "교환 · "+h(after.name)}</small></span><b>${after?money(after.price):"−"+money(before.price)}</b></div>`}).join("")}<p>처음 낸 돈 ${money(b.initial)}</p><p>교환 후 금액 ${money(b.total)}</p><p><b>${exchangeDifference(b.difference)}</b></p></div>`;
 }
 else if(kind==="market"){const b=E.receipt(m,state);root.innerHTML=`<div class="result-receipt"><h3>구매 영수증</h3>${m.products.filter(p=>state.qty[p.id]>0).map(p=>`<div class="receipt-line">${img(p.art)}<span>${h(p.name)} × ${state.qty[p.id]}</span><b>${money(p.price*state.qty[p.id])}</b></div>`).join("")}<p>할인 ${money(b.discount)}</p><p><b>결제 ${money(b.total)} · 남은 돈 ${money(m.budget-b.total)}</b></p></div>`}
 else if(isDirector()){
  const frames=E.directorFrames(state),f=frames[resultScene].stage;
  root.innerHTML=`<div class="show-nav">${btn("prev-frame","이전 대사","secondary","",resultScene===0)}<b>${resultScene+1} / ${frames.length} 대사</b>${btn("next-frame","다음 대사","secondary","",resultScene===frames.length-1)}</div><div class="director-result-cue">${h(m.beats[resultScene].label)}</div>${directorStage(f)}${directorStatus(f)}${f.sound!=="none"?btn("director-listen","효과음 듣기","secondary","",false):""}`;
 }
 else root.innerHTML=`<div class="show-nav">${btn("prev-frame","이전 장면","secondary","",resultScene===0)}<b>${resultScene+1} / ${state.frames.length} 장면</b>${btn("next-frame","다음 장면","secondary","",resultScene===state.frames.length-1)}</div>${stage(state.frames[resultScene],true)}`;
}
function submit(){
 const issue=E.check(kind,m,state);
 if(issue){window.LiteracyRewards?.fail(kind,m.id);attempts++;feedback=issue;status="wrong";render();return}
 const earned=attempts===0?3:attempts===1?2:1;records[m.id]=Math.max(earned,Number(records[m.id])||0);try{recordStorage.setItem(key,JSON.stringify(records))}catch{}
 window.LiteracyRewards?.success(kind,m.id);
 const success=isDispatch()?"필요한 현장을 모두 방문하고 물품을 전달했어요!":isExchange()?"부탁에 맞게 장바구니를 바로잡았어요!":isDirector()?"대본과 연출 지시에 맞춰 공연을 끝냈어요!":cfg.success;
 if(isDirector())stopEffect();
 feedback=success;status="correct";renderTop();render();resultScene=0;
 document.getElementById("last-result-title").textContent=isDispatch()?"구조대 출동 성공!":isExchange()?"교환 장보기 성공!":isDirector()?"무대 감독 공연 성공!":cfg.done;
 document.getElementById("last-result-message").textContent=success+" "+ "★".repeat(earned);
 document.getElementById("last-next").textContent=level===3&&index===perStage-1?"단계 선택":"다음 미션";
 resultContent();result.showModal();
}
function act(action,id){
 switch(action){
 case "level":return start(Number(id));case "mission":return start(level,Number(id));case "levels":if(result.open)result.close();return levels();
 case "review":stopEffect();return result.close();case "next":result.close();if(index<perStage-1)return start(level,index+1);if(level<3)return start(level+1);return levels();
 case "undo":if(history.length){const old=isDirector()?state.live.sound:null;state=JSON.parse(history.pop());if(isDirector()&&old!==state.live.sound)playEffect(state.live.sound);feedback="";status="";render()}return;
 case "reset":if(history.length||feedback){stopEffect();state=E.newState(kind,m);if(isFleet())selected=m.vehicles[0].id;if(isExchange())selected=m.lots[0].id;history=[];attempts=0;feedback="";status="";scene=0;render()}return;
 case "submit":return submit();
 case "prev-frame":if(resultScene>0){stopEffect();resultScene--;resultContent()}return;
 case "next-frame":if(resultScene<(isDirector()?m.beats.length:state.frames.length)-1){stopEffect();resultScene++;resultContent()}return;
 case "director-listen":if(isDirector()){directorMuted=false;window.DirectorSound?.setMuted(false);playEffect(E.directorFrames(state)[resultScene].stage.sound)}return;
 }
 if(isDispatch()){
  if(action==="vehicle"&&isFleet()){if(m.vehicles.some(v=>v.id===id)){selected=id;render()}return}
  const plan=currentPlan(),v=currentVehicle(),fleet=isFleet();
  if(action==="add-call"){
   if((fleet?Object.values(state.vehicles).some(p=>p.route.includes(id)):plan.route.includes(id))||plan.route.length>=v.capacity||!m.calls.some(x=>x.id===id))return;return change(()=>plan.route.push(id))
  }
  if(action==="remove-call"){const owner=fleet?Object.values(state.vehicles).find(p=>p.route.includes(id)):plan;if(!owner||!owner.route.includes(id))return;return change(()=>owner.route=owner.route.filter(x=>x!==id))}
  if(action==="earlier"||action==="later"){const n=plan.route.indexOf(id),j=n+(action==="earlier"?-1:1);if(n<0||j<0||j>=plan.route.length)return;return change(()=>[plan.route[n],plan.route[j]]=[plan.route[j],plan.route[n]])}
  if(action==="load"||action==="unload"){const item=m.items.find(i=>i.id===id);if(!item)return;const next=(plan.cargo[id]||0)+(action==="load"?1:-1);if(next<0||action==="load"&&((fleet?E.fleetUsed(state,id):plan.cargo[id]||0)>=item.count||E.cargoTotal(plan)>=v.cargoCapacity))return;return change(()=>plan.cargo[id]=next)}
 }else if(kind==="rescue"){
  if(action==="animal"){selected=id;render();return}
  if(action==="room"){if(state.room[selected]===id)return;if(E.occupancy(state,id)>=m.rooms.find(r=>r.id===id).cap)return note("이 방은 가득 찼어요. 다른 방을 확인해요.");return change(()=>state.room[selected]=id)}
  if(action==="unassign")return change(()=>delete state.room[selected]);
  if(action==="supply"){const xs=state.supplies[selected]||[],i=m.items.find(i=>i.id===id);if(!xs.includes(id)&&E.stockUsed(state,id)>=i.count)return;return change(()=>state.supplies[selected]=xs.includes(id)?xs.filter(x=>x!==id):[...xs,id])}
 }else if(isExchange()){
  if(action==="exchange-lot"){if(m.lots.some(l=>l.id===id)){selected=id;render()}return}
  const l=m.lots.find(x=>x.id===selected);if(!l)return;
  if(action==="exchange-keep"){if(state.choice[l.id]!==l.original)return change(()=>state.choice[l.id]=l.original);return}
  if(l.opened)return;
  if(action==="exchange-return"){if(m.allowReturn&&state.choice[l.id]!=="")return change(()=>state.choice[l.id]="");return}
  if(action==="exchange-replace"){
   const original=m.products.find(p=>p.id===l.original),p=m.products.find(p=>p.id===id);
   if(!p||p.shop!==original.shop||p.id===l.original||p.stock<=E.exchangeUsed(m,state,id,l.id)||state.choice[l.id]===id)return;
   return change(()=>state.choice[l.id]=id)
  }
 }else if(isDirector()){
  if(action==="director-mute"){directorMuted=!directorMuted;window.DirectorSound?.setMuted(directorMuted);if(!directorMuted)playEffect(state.live.sound);render();return}
  if(action==="director-next"||action==="director-back"||action==="director-retry"){
   const trial=JSON.parse(JSON.stringify(state)),old=state.live.sound;
   if((action==="director-next"?E.directorNext(m,trial):action==="director-back"?E.directorBack(m,trial):E.directorRetry(m,trial))){
    if(old!==trial.live.sound)playEffect(trial.live.sound);
    return change(()=>state=trial)
   }
   return;
  }
  if(action.startsWith("director-")){
   const type=action.slice(9),trial=JSON.parse(JSON.stringify(state));
   if(type==="sound"&&id===state.live.sound){playEffect(id);return}
   if(E.directorSet(m,trial,type,id)){
    if(type==="sound")playEffect(id);if(type==="curtain")directorMotion=id;
    return change(()=>state=trial)
   }
  }
 }else if(kind==="market"){
  if(action==="plus"||action==="minus"){const product=m.products.find(p=>p.id===id);if(!product)return;const n=(state.qty[id]||0)+(action==="plus"?1:-1);if(n<0||n>product.stock)return;return change(()=>state.qty[id]=n)}
  if(action==="coupon")return change(()=>state.coupon=state.coupon===id?"":id);
 }else{
  if(action==="scene"){scene=Number(id);render();return}
  const f=state.frames[scene];
  if(action==="background"||action==="cue")return change(()=>f[action]=id);
  if(action==="actor"||action==="prop"){const k=action==="actor"?"actors":"props";return change(()=>f[k]=f[k].includes(id)?f[k].filter(x=>x!==id):[...f[k],id])}
 }
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(!b||b.disabled)return;const action=b.dataset.action,id=b.dataset.id||"";const keyboard=e.detail===0;act(action,id);if(keyboard&&["director-curtain","director-light","director-sound","director-actor","director-prop","director-next","director-back","director-retry","director-mute","exchange-lot","exchange-keep","exchange-return","exchange-replace","vehicle","add-call","remove-call","earlier","later","load","unload","animal","room","supply","plus","minus","coupon","scene","background","actor","prop","cue","undo","reset"].includes(action)){const same=[...document.querySelectorAll("[data-action]")].find(x=>x.dataset.action===action&&(x.dataset.id||"")===id&&!x.disabled);same?.focus({preventScroll:true})}});
result.addEventListener?.("close",stopEffect);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopEffect()});
levels();
})();
