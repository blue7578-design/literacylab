(()=>{
"use strict";
const recordStorage=window.LiteracyProfile?.storage||localStorage;
const GAMES = [
 {id:"treasure",name:"보물 지도",short:"편지의 단서를 따라 보물을 찾아요.",color:["#e5efdc","#c3d6b8","#416648"],available:true,url:"treasure.html?v=38",missionIds:["s1a","s1c","s1d","s1e","s1f","s2b","s2c","s2d","s2e","s2f","s3b","s3c","s3d","s3e","s3f","s4b","s4c","s4d","s4e","s4f"]},
 {id:"order",name:"주문이 밀렸어요!",short:"읽은 주문대로 맛있는 음식을 만들어요.",color:["#f8e4d2","#e4c7ad","#84573b"],available:true,url:"order.html",missionIds:["o1a","o1b","o1c","o1d","o1e","o2a","o2b","o2c","o2d","o2e","o3a","o3b","o3c","o3d","o3e","o4a","o4b","o4c","o4d","o4e"],example:"토마토는 빼고 오이를 넣어 달라는 주문서를 읽고, 손님이 원하는 샌드위치를 완성해요."},
 {id:"invention",name:"뚝딱뚝딱 발명 공방",short:"설명서를 읽고 멋진 발명품을 만들어요.",color:["#e2edf3","#c2d5e1","#416980"],available:true,url:"invention.html",missionIds:["i1a","i1b","i1c","i1d","i1e","i2a","i2b","i2c","i2d","i2e","i3a","i3b","i3c","i3d","i3e","i4a","i4b","i4c","i4d","i4e"],example:"부품 설명서에 따라 물길, 구슬 길, 전기 연결선을 조립하고 작동시켜요."},
 {id:"case",name:"사건 수첩",short:"흩어진 증거를 모아 사건을 해결해요.",color:["#eee5f4","#d6c7e1","#6c557e"],available:true,url:"case.html",missionIds:["c1a","c1b","c1c","c1d","c1e","c2a","c2b","c2c","c2d","c2e","c3a","c3b","c3c","c3d","c3e","c4a","c4b","c4c","c4d","c4e"],example:"목격자의 이야기와 기록을 비교해 사라진 전시 작품을 찾아요."},
 {id:"festival",name:"오늘은 축제날",short:"안내문을 읽고 즐거운 축제를 열어요.",color:["#faedcf","#e3d19f","#85632e"],available:true,url:"festival.html",missionIds:["f1a","f1b","f1c","f1d","f1e","f2a","f2b","f2c","f2d","f2e","f3a","f3b","f3c","f3d","f3e","f4a","f4b","f4c","f4d","f4e"],example:"공연 시간과 장소, 여러 사람의 요청을 고려해 축제 일정을 완성해요."},
 {id:"post",name:"마음 우체국",short:"편지 속 마음을 읽고 오해를 풀어요.",color:["#f6e3e4","#e5c7cd","#8a5361"],available:true,url:"post.html",missionIds:["p1a","p1b","p1c","p1d","p1e","p2a","p2b","p2c","p2d","p2e","p3a","p3b","p3c","p3d","p3e","p4a","p4b","p4c","p4d","p4e"],example:"친구가 남긴 편지와 대화를 읽고 상대방의 마음을 생각하며 이야기를 이어 가요."},
 {id:"newspaper",name:"마을 신문사",short:"정확한 소식을 골라 신문을 만들어요.",color:["#e5eceb","#c5d8d4","#456a67"],available:true,url:"newspaper.html",missionIds:["n1a","n1b","n1c","n1d","n1e","n2a","n2b","n2c","n2d","n2e","n3a","n3b","n3c","n3d","n3e","n4a","n4b","n4c","n4d","n4e"],example:"취재 자료 중 중요한 사실을 찾아 읽기 좋은 제목과 기사로 신문을 발행해요."},
 {id:"rescue",name:"동물 구조대",short:"상황을 읽고 동물들에게 도움을 줘요.",color:["#e9eedb","#ced8b7","#5b7045"],available:true,url:"rescue.html",missionIds:["r2a","r2b","r1e","r1f","r1g","r3a","r2d","r2e","r2f","r2g","r3c","r3d","r3e","r3f","r3g","r4c","r4d","r4e","r4f","r4g"],example:"구조 요청을 읽고 출동 계획을 세우거나 보호소에 공간과 물품을 마련해요."},
 {id:"market",name:"알뜰 장터",short:"상품 설명을 비교하며 장을 봐요.",color:["#f8e9d7","#e5cdb3","#85603e"],available:true,url:"market.html",missionIds:["m2a","m1c","m1e","m1f","m1g","m2b","m2c","m2e","m2f","m2g","m3b","m3c","m3e","m3f","m3g","m4b","m4c","m4e","m4f","m4g"],example:"상품 정보와 할인 조건을 비교해 장을 보거나 이미 산 물건을 교환·반품하여 장바구니를 바로잡아요."},
 {id:"theater",name:"이야기 극장",short:"이야기를 읽고 나만의 무대를 꾸며요.",color:["#e9e3f0","#d6cae1","#6d5a80"],available:true,url:"theater.html",missionIds:["t1a","t1c","t1e","t1f","t1g","t2b","t2c","t2e","t2f","t2g","t3a","t3c","t3e","t3f","t3g","t4b","t4c","t4e","t4f","t4g"],example:"이야기를 읽고 장면을 꾸미거나 대본에 맞춰 막, 배우, 조명과 효과음을 조작해 공연을 완성해요."}
];
const byId=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const ready=GAMES.filter(g=>g.available);
byId("ready-count").textContent=ready.length;
byId("pending-count").textContent=GAMES.length-ready.length;
if(byId("guide-mission-count"))byId("guide-mission-count").textContent=ready.reduce((sum,g)=>sum+g.missionIds.length,0);
function art(index) {
 const n=el("span","art");
 n.setAttribute("aria-hidden","true");
 n.style.setProperty("--x",((index%4)*100/3)+"%");
 n.style.setProperty("--y",(Math.floor(index/4)*50)+"%");
 return n;
}
function applyColors(node,g){
 ["--tint","--stroke","--accent"].forEach((p,i)=>node.style.setProperty(p,g.color[i]));
}
function getGameCount(g){
 try{const r=JSON.parse(recordStorage.getItem("literacy-arcade-"+g.id+"-v1")||"{}");return g.missionIds.filter(id=>r && Number(r[id])>0).length;}catch{return 0;}
}
function renderCards(){
 const grid=byId("game-grid");
 const fragment=document.createDocumentFragment();
 GAMES.forEach((g,index)=>{
  const card=el(g.available?"a":"button","game-card"+(g.available?" ready":""));
  if(g.available){card.href=g.url;}else{card.type="button";card.addEventListener("click",()=>showDetails(g,index));}
  applyColors(card,g);
  const visual=el("span","card-image");visual.append(art(index));card.append(visual);
  const copy=el("div","card-copy");
  copy.append(el("h3","",g.name),el("p","",g.short));
  const foot=el("div","card-foot");
  if(g.available){
   const progress=el("strong","",(g.id==="treasure"?"보물 ":"미션 ")+getGameCount(g)+"/"+g.missionIds.length);progress.id=g.id+"-progress";foot.append(progress,el("span","play-pill","놀이 시작"));
  }else{
   foot.append(el("span","pending-label","준비 중"),el("span","","살펴보기"));
  }
  copy.append(foot);card.append(copy);fragment.append(card);
 });
 grid.replaceChildren(fragment);
}
function showDetails(g,index){
 byId("detail-title").textContent=g.name;
 byId("detail-desc").textContent=g.short;
 byId("detail-example").textContent=g.example;
 const visual=byId("detail-visual");
 applyColors(visual,g);visual.replaceChildren(art(index));
 byId("detail").showModal();
}
byId("guide-button").addEventListener("click",()=>byId("guide").showModal());
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
function updateProgress(){for(const g of ready){const n=byId(g.id+"-progress");if(n)n.textContent=(g.id==="treasure"?"보물 ":"미션 ")+getGameCount(g)+"/"+g.missionIds.length;}}
window.addEventListener("pageshow",updateProgress);
window.addEventListener("storage",e=>{if(window.LiteracyProfile?.isRecordKey(e.key)||["literacy-arcade-treasure-v1","literacy-arcade-order-v1","literacy-arcade-invention-v1","literacy-arcade-case-v1","literacy-arcade-festival-v1","literacy-arcade-post-v1","literacy-arcade-newspaper-v1","literacy-arcade-rescue-v1","literacy-arcade-market-v1","literacy-arcade-theater-v1"].includes(e.key))updateProgress();});
renderCards();

})();
