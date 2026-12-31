const TreasureRooms=(()=>{
"use strict";
const item=(id,name,x,y,w,h)=>({id,name,x,y,w,h});
const rooms={
 reading:{name:"독서방",items:[item("shelf","책장",4,13,27,39),item("window","창문",33,2,39,43),item("cabinet","옷장",75,17,23,54),item("armchair","안락의자",1,54,27,40),item("desk","책상",38,54,31,33),item("basket","바구니",82,75,15,19)]},
 workshop:{name:"작업실",items:[item("drawers","서랍장",6,30,16,39),item("window","창문",24,2,48,39),item("board","메모판",74,15,24,30),item("table","작업대",25,52,55,38),item("toolbox","연장함",4,74,20,21),item("basket","바구니",85,74,13,20)]},
 attic:{name:"다락방",items:[item("shelf","선반",13,23,27,38),item("picture","액자",46,19,25,30),item("clock","벽시계",74,14,11,17),item("trunk","여행 상자",2,63,30,30),item("bench","긴 의자",40,61,32,23),item("desk","책상",73,49,25,31)]},
 exhibit:{name:"전시실",items:[item("window","창문",1,1,26,48),item("display","유리 진열장",33,8,37,53),item("board","게시판",75,15,23,31),item("bench","나무 의자",3,55,30,36),item("drawers","낮은 서랍장",40,62,26,24),item("chest","작은 상자",74,65,21,25)]}
};
const note=(title,text)=>({kind:"note",title,text});
const key=(text)=>({kind:"key",title:"열쇠 발견",text});
const missions=[
 {id:"s1c",level:1,format:"room",name:"독서방의 숨은 열쇠",rooms:["reading"],limit:4,digits:0,needsKey:true,
 intro:"독서방의 보물을 찾아 줘! 먼저 창문 아래쪽의 작은 책상에서 쪽지를 찾아 읽어. 그 쪽지에 열쇠와 보물의 위치를 적어 두었어.",
 findings:{"reading:desk":note("책상에서 찾은 쪽지","열쇠는 책이 여러 권 꽂혀 있는 가구에 숨겨 두었어. 보물은 책장 맞은편에 있는, 문이 두 짝 달린 큰 옷장 안에 있어."),"reading:shelf":key("책 사이에서 작은 열쇠를 찾았어요.")},
 required:["reading:desk","reading:shelf"],order:[["reading:desk","reading:shelf"]],target:"reading:cabinet",code:"",
 hint:"창문 아래의 책상을 먼저 조사하고, 쪽지에 적힌 책이 있는 가구를 찾아요.",
 why:"책상 쪽지를 읽고 책장에서 열쇠를 얻었어요. 책장 맞은편의 두 짝 문 옷장 안에 있는 보물을 찾았어요."},
 {id:"s2c",level:2,format:"room",name:"작업실의 비밀번호",rooms:["workshop"],limit:4,digits:2,needsKey:false,
 intro:"작업실에 숫자로 잠긴 보물함을 숨겼어. 작업대에 적어 둔 쪽지와 벽에 메모를 붙이는 판을 살펴봐. 두 쪽지를 함께 읽어야 보물의 위치와 비밀번호를 알 수 있어.",
 findings:{"workshop:table":note("작업대의 쪽지","보물함은 손잡이가 있어 들고 다닐 수 있는 연장함 속에 있어. 비밀번호는 파란 실의 번호를 먼저, 초록 실의 번호를 그다음에 적으면 돼."),"workshop:board":note("실 번호표","빨간 실 7 · 초록 실 2 · 파란 실 4 · 노란 실 9")},
 required:["workshop:table","workshop:board"],order:[],target:"workshop:toolbox",code:"42",
 hint:"작업대의 쪽지에서 숫자의 순서를, 메모판에서 각 색의 번호를 확인해요.",
 why:"연장함이 보물 위치예요. 파란 실 4, 초록 실 2를 차례대로 입력해 비밀번호 42를 풀었어요."},
 {id:"s3c",level:3,format:"room",name:"두 방에 흩어진 비밀",rooms:["attic","workshop"],limit:5,digits:2,needsKey:true,
 intro:"다락방과 작업실에 단서를 나누어 숨겼어. 다락방에서 시간을 알려 주는 물건 뒤의 쪽지를 찾아 읽고, 작업실의 메모판도 살펴봐. 보물함을 열려면 열쇠와 비밀번호가 모두 필요해.",
 findings:{"attic:clock":note("벽시계 뒤의 쪽지","열쇠는 다락방에서 여행할 때 쓰던 큰 상자 안에 있어. 보물함은 작업실에 있는 가구 중 여러 개의 서랍이 세로로 쌓인 가구 안에 숨겼어."),"attic:trunk":key("오래된 여행 상자 안에서 보물함 열쇠를 찾았어요."),"workshop:board":note("작업실의 색 번호표","비밀번호는 초록색 번호 다음에 빨간색 번호를 적어. 색 번호표: 파랑 4 · 빨강 7 · 초록 2 · 노랑 9.")},
 required:["attic:clock","attic:trunk","workshop:board"],order:[],target:"workshop:drawers",code:"27",
 hint:"다락방에서 쪽지와 열쇠를 찾고, 작업실에서 색 번호표와 세로로 서랍이 쌓인 가구를 확인해요.",
 why:"다락방의 여행 상자에서 열쇠를 찾고, 작업실 쪽지의 초록 2·빨강 7을 읽어 서랍장 속 보물함을 열었어요."},
 {id:"s4c",level:4,format:"room",name:"옮겨진 마지막 보물",rooms:["attic","exhibit"],limit:5,digits:3,needsKey:false,
 intro:"어제 보물을 숨겼는데 오늘 청소 때문에 위치와 비밀번호 읽는 순서를 바꾸었어. 어제 쪽지는 다락방 벽에 걸린 바깥 풍경을 그린 그림 뒤에, 오늘 쪽지는 전시실에서 여러 사람에게 소식을 알리는 곳에 남겼어. 두 쪽지를 비교해 최신 약속을 지켜 줘. 번호표는 어제 쪽지에 적힌 곳에 그대로 있어.",
 findings:{"attic:picture":note("어제 쪽지","보물은 다락방 여행 상자 안에 있어. 번호는 달 → 별 → 해 순서로 읽어. 번호표는 전시실의 유리 진열장에 넣어 두었어."),"exhibit:board":note("오늘 쪽지","청소 때문에 여행 상자는 비워 두고, 보물을 전시실의 낮은 서랍장 안으로 옮겼어. 번호표는 그대로지만 읽는 순서는 해 → 달 → 별로 바꾸었어."),"exhibit:display":note("진열장 속 번호표","별 3 · 해 8 · 달 5 · 나뭇잎 1")},
 required:["attic:picture","exhibit:board","exhibit:display"],order:[],target:"exhibit:drawers",code:"853",
 hint:"오늘 쪽지가 어제 쪽지의 장소와 순서를 바꿨어요. 번호표가 놓인 장소는 바뀌지 않았어요.",
 why:"오늘 쪽지의 새 위치인 전시실의 낮은 서랍장을 찾았어요. 새 순서 해 8·달 5·별 3으로 비밀번호 853을 풀었어요."},
 {id:"s1f",level:1,format:"room",name:"전시실의 작은 쪽지",rooms:["exhibit"],limit:4,digits:1,needsKey:false,
 intro:"전시실에 작은 보물함을 숨겼어. 먼저 여러 사람에게 소식을 알리는 게시판을 읽어. 쪽지를 따라 보물을 찾아 줘.",
 findings:{"exhibit:board":note("전시실 안내","나무로 만든 긴 의자에 다음 쪽지를 두었어. 앉아서 쉬는 곳을 찾아 봐."),"exhibit:bench":note("의자 위의 쪽지","보물함은 낮은 서랍장 오른쪽에 놓인 작은 상자 안에 있어. 자물쇠에 숫자 6을 입력해.")},
 required:["exhibit:board","exhibit:bench"],order:[["exhibit:board","exhibit:bench"]],target:"exhibit:chest",code:"6",
 hint:"게시판을 읽고 앉아서 쉴 수 있는 의자를 조사해요.",
 why:"게시판과 나무 의자를 차례대로 살펴보고, 낮은 서랍장 오른쪽 작은 상자에서 번호 6으로 보물함을 열었어요."},
 {id:"s2f",level:2,format:"room",name:"책을 빌린 날",rooms:["reading"],limit:4,digits:2,needsKey:false,
 intro:"책을 빌린 기록에 보물의 비밀번호를 숨겼어. 창문 아래 책상에서 대출 쪽지를 읽고, 책이 꽂혀 있는 가구에 놓인 책 목록을 함께 읽어.",
 findings:{"reading:desk":note("대출 쪽지","나는 화요일에 우주 이야기 책을, 목요일에 곤충 이야기 책을 빌렸어. 빌린 순서대로 책의 번호를 입력하면 돼. 보물은 옷장 아래에 놓인 바구니 안에 있어."),"reading:shelf":note("책 목록","우주 이야기 4 · 곤충 이야기 8 · 바다 이야기 3 · 마을 이야기 1")},
 required:["reading:desk","reading:shelf"],order:[],target:"reading:basket",code:"48",
 hint:"어떤 책을 먼저 빌렸는지 확인하고, 책 목록에서 그 책의 번호를 찾아요.",
 why:"화요일에 빌린 우주 이야기 4, 목요일에 빌린 곤충 이야기 8을 순서대로 입력해 바구니 속 보물을 찾았어요."},
 {id:"s3f",level:3,format:"room",name:"잃어버린 표의 주인",rooms:["reading","workshop"],limit:5,digits:2,needsKey:true,
 intro:"독서방에서 주운 물건의 보관표를 조사해 주인을 찾아 줘. 독서방 책상과 작업실 메모판에 단서가 있어. 주인을 확인하면 보물도 찾을 수 있을 거야.",
 findings:{"reading:desk":note("주운 물건 기록","수요일에 파란 리본이 달린 물건을 찾았어. 손잡이는 둥근 모양이야. 보관함 열쇠는 독서방의 문이 두 짝 달린 큰 가구에 넣어 두었어."),"reading:cabinet":key("옷장 안에서 보관함 열쇠를 찾았어요."),"workshop:board":note("분실물 접수표","가연: 수요일, 파란 리본, 네모 손잡이, 번호 23, 보관 장소 연장함.\n민호: 수요일, 파란 리본, 둥근 손잡이, 번호 57, 보관 장소 서랍장.\n소라: 목요일, 파란 리본, 둥근 손잡이, 번호 84, 보관 장소 바구니.")},
 required:["reading:desk","reading:cabinet","workshop:board"],order:[],target:"workshop:drawers",code:"57",
 hint:"요일과 리본 색, 손잡이 모양이 모두 맞는 접수 기록을 찾아요.",
 why:"세 가지 특징이 모두 같은 민호의 기록에서 번호 57과 서랍장을 확인하고, 독서방 옷장의 열쇠로 보물함을 열었어요."},
 {id:"s4f",level:4,format:"room",name:"나눔 전시의 비밀",rooms:["exhibit","attic","workshop"],limit:5,digits:3,needsKey:false,
 intro:"전시회 준비를 마친 친구들이 보물함을 숨겼어. 전시실에서 여러 사람에게 알리는 곳의 안내와 유리로 된 전시 가구의 목록을 읽어. 다락방에서 글을 쓰는 가구에 있는 보관 번호표도 확인해.",
 findings:{"exhibit:board":note("나눔 전시 안내","보물함은 나눔 물건 중 주인이 가져가기로 한 개인 물건을 제외한 곳에 있어. 물건이 두 개 이상 담겨 있고, 뚜껑이나 문을 잠그지 않은 보관 장소만 찾아. 번호는 보관 번호 두 자리 뒤에 물건의 개수를 붙여 세 자리로 입력해."),"exhibit:display":note("보관 기록","가: 작업실 연장함 · 나눔 물건 3개 · 잠금.\n나: 다락방 여행 상자 · 개인 물건 4개 · 잠그지 않음.\n다: 작업실 바구니 · 나눔 물건 1개 · 잠그지 않음.\n라: 작업실 서랍장 · 나눔 물건 5개 · 잠그지 않음."),"attic:desk":note("보관 번호표","작업실 연장함 31 · 다락방 여행 상자 46 · 작업실 바구니 72 · 작업실 서랍장 28")},
 required:["exhibit:board","exhibit:display","attic:desk"],order:[],target:"workshop:drawers",code:"285",
 hint:"나눔 물건인지, 물건이 두 개 이상인지, 잠금 상태가 맞는지를 차례로 확인해요. 맞는 장소의 번호와 개수를 이어 붙여요.",
 why:"개인 물건과 잠긴 곳, 물건이 한 개뿐인 곳을 제외하면 작업실 서랍장이 남아요. 보관 번호 28에 개수 5를 붙여 285를 입력했어요."}

];
const escape=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const object=id=>{const [r,k]=String(id||"").split(":");return rooms[r]?.items.find(i=>i.id===k)};
const objectName=id=>object(id)?.name||"물건";
const roomName=id=>rooms[String(id).split(":")[0]]?.name||"";
const create=q=>({q,room:q.rooms[0],selected:"",searched:[],entered:"",attempts:0,hint:false,finished:false,feedback:"",positive:false});
function hasKey(s){return s.searched.some(id=>s.q.findings[id]?.kind==="key")}
function changeRoom(s,id){
 if(s.finished||!s.q.rooms.includes(id)||s.room===id)return s;
 return {...s,room:id,selected:"",feedback:"",positive:false};
}
function search(s,id){
 if(s.finished||!id.startsWith(s.room+":")||!object(id))return s;
 const seen=s.searched.includes(id);
 if(!seen&&s.searched.length>=s.q.limit)return {...s,feedback:"조사할 수 있는 횟수를 다 썼어요. 이미 조사한 물건을 다시 살펴보거나 처음부터 시작해요.",positive:false};
 const found=s.q.findings[id];
 return {...s,selected:id,searched:seen?s.searched:[...s.searched,id],feedback:found?(seen?"발견한 단서를 다시 살펴봐요.":found.kind==="key"?"열쇠를 찾았어요!":"쪽지를 발견했어요!"):"이 물건에는 쪽지가 없어요. 보물 장소라고 생각되면 아래 버튼으로 확인해요.",positive:!!found};
}
function digit(s,d){if(s.finished||!s.q.digits||!/^\d$/.test(d)||s.entered.length>=s.q.digits)return s;return {...s,entered:s.entered+d,feedback:"",positive:false}}
function erase(s){if(s.finished)return s;return {...s,entered:s.entered.slice(0,-1),feedback:"",positive:false}}
function reset(s){if(s.finished)return s;return {...create(s.q),attempts:s.attempts+(s.searched.length?1:0),hint:s.hint,feedback:"처음부터 다시 조사해요."}}
function dig(s){
 if(s.finished||!s.selected)return s;
 const q=s.q,fail=feedback=>({...s,attempts:s.attempts+1,feedback,positive:false});
 if(q.required.some(id=>!s.searched.includes(id)))return fail("처음 편지에 나온 물건과 필요한 단서를 더 조사해 봐요.");
 if(q.order.some(([a,b])=>s.searched.indexOf(a)>=s.searched.indexOf(b)))return fail("편지에 나온 조사 순서를 지켜야 해요. 처음부터 다시 탐험해 봐요.");
 if(q.needsKey&&!hasKey(s))return fail("보물함을 열 열쇠가 필요해요.");
 if(s.selected!==q.target)return fail("이곳에는 보물이 없어요. 발견한 쪽지의 위치 단서를 다시 읽어요.");
 if(q.digits&&s.entered!==q.code)return fail("비밀번호가 맞지 않아요. 쪽지에 나온 숫자와 읽는 순서를 확인해요.");
 return {...s,attempts:s.attempts+1,finished:true,feedback:"보물을 찾았어요!",positive:true};
}
function hint(s){return s.finished?s:{...s,hint:true,feedback:"힌트와 쪽지를 다시 읽어요.",positive:false}}
function render(s){
 const q=s.q,r=rooms[s.room],h=escape;
 const tabs=q.rooms.map(id=>`<button class="room-switch ${id===s.room?"active":""}" data-act="room-change" data-id="${id}" aria-pressed="${id===s.room}">${h(rooms[id].name)}</button>`).join("");
 const items=r.items.map(i=>{const id=s.room+":"+i.id,seen=s.searched.includes(id),on=s.selected===id;return `<button class="room-hotspot ${seen?"inspected":""} ${on?"selected":""}" style="left:${i.x}%;top:${i.y}%;width:${i.w}%;height:${i.h}%" data-act="room-search" data-id="${id}" aria-label="${h(i.name)} 조사하기${seen?", 조사함":""}" aria-pressed="${on}" ${s.finished?"disabled":""}><span>${h(i.name)}${seen?' <b aria-hidden="true">✓</b>':""}</span></button>`}).join("");
 const notes=s.searched.filter(id=>q.findings[id]).map(id=>{const f=q.findings[id];return `<article class="room-clue ${f.kind==="key"?"key-clue":""}"><div class="note-title">${h(f.title)} <span>· ${h(roomName(id))}</span></div><p>${h(f.text)}</p></article>`}).join("");
 const keypad=q.digits?`<div class="room-lock"><div class="room-lock-head"><b>비밀번호 ${q.digits}자리</b><div class="code-display" role="status" aria-label="입력한 번호">${Array.from({length:q.digits},(_,i)=>`<span>${s.entered[i]??"·"}</span>`).join("")}</div></div><div class="room-keypad">${Array.from({length:10},(_,n)=>`<button class="keypad-key" data-act="room-digit" data-id="${n}" ${s.entered.length>=q.digits?"disabled":""} aria-label="숫자 ${n}">${n}</button>`).join("")}</div><button class="secondary keypad-erase" data-act="room-erase" ${!s.entered?"disabled":""}>번호 지우기</button></div>`:"";
 return `<div class="room-layout"><section class="room-shell map-shell"><div class="room-head"><strong>${h(r.name)}</strong><div class="room-tabs">${tabs}</div></div><div class="room-scene"><img class="room-background" src="assets/treasure-rooms/${s.room}.webp" alt="${h(r.name)} 수채화 탐험 그림" draggable="false">${items}</div><div class="room-under"><span>살펴볼 물건을 직접 눌러요.</span><b class="${s.searched.length>=q.limit?"search-limit":""}">조사 ${s.searched.length} / ${q.limit}</b></div><div class="room-selected"><span>현재 조사한 곳</span><b>${s.selected?h(objectName(s.selected)):"아직 없음"}</b>${q.needsKey?`<span class="key-status ${hasKey(s)?"has-key":""}">${hasKey(s)?"열쇠 찾음":"열쇠 아직 없음"}</span>`:""}</div>${keypad}<div class="room-dig-actions"><button class="primary" data-act="dig" ${!s.selected||s.finished?"disabled":""}>${q.digits?"보물함 열기":"보물 찾기"}</button></div><p class="feedback ${s.positive?"good":""}" role="status" aria-live="polite">${h(s.feedback)}</p><div class="room-tools"><button class="secondary" data-act="reset">처음부터</button><button class="secondary" data-act="hint" ${s.hint?"disabled":""}>힌트 보기</button><button class="secondary" data-act="home">단계 선택</button></div></section><aside class="room-reading"><div class="clue-head">친구의 편지</div><article class="note"><p>${h(q.intro)}</p></article>${s.hint?`<div class="hint-box"><b>힌트</b>　${h(q.hint)}</div>`:""}<div class="room-notebook"><h2>발견한 단서</h2>${notes||'<p class="small">편지를 읽고 그림 속 물건에서 단서를 찾아요.</p>'}</div></aside></div>`;
}
return {rooms,missions,object,objectName,roomName,create,changeRoom,search,digit,erase,reset,dig,hint,hasKey,render};
})();
if(typeof module!=="undefined")module.exports=TreasureRooms;
