const LastGamesEngine=(()=>{
const eq=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
const directorInitial=()=>({curtain:"closed",light:"dim",sound:"none",actors:[],props:[]});
const clone=x=>JSON.parse(JSON.stringify(x));
const newState=(kind,m)=>m.format==="director"?{live:directorInitial(),steps:[],events:[]}:m.format==="exchange"?{choice:Object.fromEntries(m.lots.map(l=>[l.id,l.original]))}:m.format==="fleet"?{vehicles:Object.fromEntries(m.vehicles.map(v=>[v.id,{route:[],cargo:{}}]))}:m.format==="dispatch"?{route:[],cargo:{}}:kind==="rescue"?{room:{},supplies:{}}:kind==="market"?{qty:{},coupon:""}:{frames:m.frames.map(()=>({background:"",actors:[],props:[],cue:""}))};
const occupancy=(state,id)=>Object.values(state.room).filter(x=>x===id).length;
const stockUsed=(state,id)=>Object.values(state.supplies).filter(xs=>xs.includes(id)).length;
const totalUnits=(m,state,ids)=>m.products.filter(p=>ids.includes(p.id)).reduce((n,p)=>n+(state.qty[p.id]||0)*p.unit,0);
function receipt(m,state){
 const subtotal=m.products.reduce((n,p)=>n+p.price*(state.qty[p.id]||0),0);
 const coupon=(m.coupons||[]).find(c=>c.id===state.coupon);
 const eligible=Boolean(coupon&&subtotal>=coupon.min&&(!coupon.ids||m.products.filter(p=>coupon.ids.includes(p.id)).reduce((n,p)=>n+(state.qty[p.id]||0),0)>=coupon.minQty));
 const discount=eligible?Math.min(subtotal,coupon.discount):0;
 return {subtotal,discount,total:subtotal-discount,eligible,coupon};
}
function checkRescue(m,s){
 if(m.animals.some(a=>!s.room[a.id]))return "아직 쉴 곳이 정해지지 않은 친구가 있어요.";
 if(m.rooms.some(r=>occupancy(s,r.id)>r.cap))return "방마다 들어갈 수 있는 동물 수를 확인해요.";
 if(m.animals.some(a=>!a.rooms.includes(s.room[a.id])))return "접수 기록과 방의 이용 조건을 다시 읽어 봐요.";
 if((m.rules||[]).some(r=>r.type==="same"?s.room[r.a]!==s.room[r.b]:r.type==="different"?s.room[r.a]===s.room[r.b]:r.type==="empty"?occupancy(s,r.room)!==0:occupancy(s,r.room)>m.rooms.find(x=>x.id===r.room).cap-r.count))return "추가 안내에 나온 함께 쉴 친구, 비울 방, 남겨 둘 자리를 살펴봐요.";
 if(m.items.some(i=>stockUsed(s,i.id)>i.count))return "준비된 물품의 수를 확인해요.";
 if(m.animals.some(a=>!eq(s.supplies[a.id]||[],a.needs)))return "접수 기록과 각 친구에게 준 물품을 다시 비교해요.";
 return "";
}
function checkMarket(m,s){
 if(m.products.some(p=>!Number.isInteger(s.qty[p.id]||0)||(s.qty[p.id]||0)<0||(s.qty[p.id]||0)>p.stock))return "상품의 재고를 확인해요.";
 const issue=checkMarketContents(m,s);
 if(issue)return issue;
 const b=receipt(m,s);
 if(s.coupon&&!b.eligible)return "선택한 할인권의 사용 조건을 만족하지 못했어요.";
 if(b.total>m.budget)return "예산을 넘었어요. 묶음 가격이나 할인 조건을 다시 살펴봐요.";
 return "";
}
function checkMarketContents(m,s){
 const accepted=new Set(m.requests.flatMap(q=>q.allowed));
 if(m.products.some(p=>s.qty[p.id]>0&&!accepted.has(p.id)))return "부탁에 맞지 않는 상품이 장바구니에 있어요. 상품 설명을 다시 읽어 봐요.";
 if(m.requests.some(q=>totalUnits(m,s,q.allowed)!==q.units))return "부탁한 수량과 장바구니의 실제 개수를 비교해요. 묶음에 든 개수도 확인해요.";
 if((m.minimums||[]).some(q=>totalUnits(m,s,q.ids)<q.units))return "반드시 포함해야 하는 종류와 최소 수량을 확인해요.";
 if((m.maximums||[]).some(q=>totalUnits(m,s,q.ids)>q.units))return "종류별로 넘지 말아야 하는 최대 수량을 다시 확인해요.";
 return "";
}
function exchangeUsed(m,s,id,except=""){
 return m.lots.filter(l=>l.id!==except&&s.choice[l.id]===id&&l.original!==id).length;
}
function exchangeSummary(m,s){
 const qty={},p=id=>m.products.find(x=>x.id===id);
 let initial=0,total=0;
 for(const l of m.lots){initial+=p(l.original).price;const id=s.choice[l.id],product=p(id);if(product){qty[id]=(qty[id]||0)+1;total+=product.price}}
 return {qty,initial,total,difference:total-initial};
}
function checkExchange(m,s){
 if(!s.choice||Object.keys(s.choice).length!==m.lots.length||m.lots.some(l=>!Object.hasOwn(s.choice,l.id)))return "장바구니의 물건을 다시 확인해요.";
 for(const l of m.lots){
  const id=s.choice[l.id],original=m.products.find(p=>p.id===l.original),replacement=m.products.find(p=>p.id===id);
  if(id===l.original)continue;
  if(l.opened)return "포장을 이미 뜯은 물건은 교환하거나 반품할 수 없어요.";
  if(id===""){if(!m.allowReturn)return "오늘은 반품하지 않고 교환해요.";continue}
  if(!replacement||replacement.shop!==original.shop)return "교환 안내에 따라 같은 가게의 상품으로 바꿔요.";
  if(exchangeUsed(m,s,id)>replacement.stock)return "교환할 상품의 남은 재고를 확인해요.";
 }
 const bill=exchangeSummary(m,s),issue=checkMarketContents(m,{qty:bill.qty});
 if(issue)return issue;
 if(m.maxExtra!=null&&bill.difference>m.maxExtra)return "추가로 낼 수 있는 돈을 넘었어요. 상품 가격과 반품 금액을 다시 비교해요.";
 return "";
}
// The live stage persists across cues. Each cue stores a snapshot plus actual control order.
function directorSet(m,s,type,id){
 const f=s.live;
 if(type==="curtain"||type==="light"||type==="sound"){
  const allowed=type==="curtain"?["open","closed"]:type==="light"?["dim","bright"]:["none",...m.sounds];
  if(!allowed.includes(id)||f[type]===id)return false;
  f[type]=id;s.events.push(type+":"+id);return true;
 }
 if(type==="actor"||type==="prop"){
  const key=type==="actor"?"actors":"props";
  if(!m[key].some(a=>a.id===id))return false;
  const on=f[key].includes(id);
  f[key]=on?f[key].filter(x=>x!==id):[...f[key],id];
  s.events.push(type+":"+id+":"+(on?"out":"in"));return true;
 }
 return false;
}
function directorNext(m,s){
 if(s.steps.length>=m.beats.length-1)return false;
 s.steps.push({stage:clone(s.live),events:[...s.events]});s.events=[];return true;
}
function directorBack(m,s){
 if(!s.steps.length)return false;
 const prior=s.steps.pop();s.live=clone(prior.stage);s.events=[...prior.events];return true;
}
function directorRetry(m,s){
 s.live=s.steps.length?clone(s.steps.at(-1).stage):directorInitial();s.events=[];return true;
}
function directorFrames(s){return [...s.steps,{stage:s.live,events:s.events}];}
function checkDirector(m,s){
 if(s.steps.length!==m.beats.length-1)return "아직 공연이 끝나지 않았어요. 대사를 차례대로 진행해요.";
 const frames=directorFrames(s);
 for(const [i,beat] of m.beats.entries()){
  const {stage:f,events}=frames[i],a=beat.target;
  const lead=(i+1)+"번째 대사에서 ";
  if(f.curtain!==a.curtain)return lead+"막을 열고 내리는 지시를 다시 읽어요.";
  if(f.light!==a.light)return lead+"조명에 관한 지시를 다시 읽어요.";
  if(f.sound!==a.sound)return lead+"효과음이 나와야 하는 순간과 멈출 순간을 확인해요.";
  if(!eq(f.actors,a.actors))return lead+"등장하거나 퇴장하는 배우를 확인해요.";
  if(!eq(f.props,a.props))return lead+"놓거나 치워야 하는 소품을 확인해요.";
  if(beat.allowedEvents&&events.some(event=>!beat.allowedEvents.includes(event)))return lead+"바꾸라고 한 장치만 조작하고 다른 장치는 그대로 두어요.";
  if((beat.preserve||[]).some(key=>events.some(event=>event===key||event.startsWith(key+":"))))return lead+"그대로 유지하라는 배우나 장치를 움직이지 않아요.";
  if((beat.forbiddenEvents||[]).some(e=>events.includes(e)))return lead+"하지 않기로 한 무대 조작이 있었어요. 해당 대사를 다시 진행해요.";
  for(const [event,count] of Object.entries(beat.eventCount||{})){
   if(events.filter(e=>e===event).length!==count)return lead+"효과음이 실제로 나와야 하는 순간과 횟수를 확인해요.";
  }
  for(const [before,after] of beat.order){
   const first=events.lastIndexOf(before),second=events.lastIndexOf(after);
   if(first<0||second<0||first>=second||events.indexOf(before)>=events.indexOf(after))return lead+"먼저 해야 할 일과 나중에 해야 할 일을 다시 확인해요.";
  }
 }
 return "";
}
function checkTheater(m,s){
 if(s.frames.some(f=>!f.background||!f.actors.length||!f.cue))return "배경, 등장인물, 행동이 빠진 장면이 있어요.";
 for(let n=0;n<m.frames.length;n++){
  const f=s.frames[n],a=m.frames[n];
  if(f.background!==a.background||!eq(f.actors,a.actors))return (n+1)+"번째 장면의 장소와 실제 등장인물을 확인해요.";
  if(!eq(f.props,a.props))return (n+1)+"번째 장면에서 실제 쓰거나 등장하는 주요 물건을 확인해요.";
  if(f.cue!==a.cue)return (n+1)+"번째 장면에서 실제로 한 일을 확인해요.";
 }
 return "";
}

const cargoTotal=s=>Object.values(s.cargo).reduce((n,x)=>n+x,0);
function dispatchNeeds(m,ids=m.required){
 const need={};for(const c of m.calls.filter(c=>ids.includes(c.id)))for(const [id,n] of Object.entries(c.kit))need[id]=(need[id]||0)+n;
 return need;
}
// Find a per-stop allocation matching the loaded cargo, including any stated substitutes.
function dispatchAllocation(m,route,cargo){
 const calls=route.map(id=>m.calls.find(c=>c.id===id));
 if(calls.some(c=>!c))return null;
 const total={},plan={};
 function visit(n){
  if(n===calls.length)return m.items.every(i=>(total[i.id]||0)===(cargo[i.id]||0));
  const c=calls[n];
  for(const kit of [c.kit,...(c.alternatives||[])]){
   for(const [id,v] of Object.entries(kit))total[id]=(total[id]||0)+v;
   plan[c.id]=kit;
   if(m.items.every(i=>(total[i.id]||0)<=(cargo[i.id]||0))&&visit(n+1))return true;
   for(const [id,v] of Object.entries(kit))total[id]-=v;
   delete plan[c.id];
  }
  return false;
 }
 return visit(0)?plan:null;
}
const validCargo=(m,s,cap)=>cargoTotal(s)<=cap&&m.items.every(i=>Number.isInteger(s.cargo[i.id]||0)&&(s.cargo[i.id]||0)>=0&&(s.cargo[i.id]||0)<=i.count)&&Object.keys(s.cargo).every(id=>m.items.some(i=>i.id===id));
function checkDispatch(m,s){
 if(s.route.length>m.capacity)return "구조 차량의 방문 가능 횟수를 확인해요.";
 if(!eq(s.route,m.required))return "아직 기다리는 친구와 이미 인계되었거나 다른 팀이 맡은 현장을 다시 살펴봐요.";
 if(m.before.some(([a,b])=>s.route.indexOf(a)>=s.route.indexOf(b)))return "먼저 방문해야 하는 곳과 나중에 가야 하는 곳을 다시 확인해요.";
 if(!validCargo(m,s,m.cargoCapacity))return "차량에 실을 수 있는 물품 수와 준비된 재고를 확인해요.";
 if(!dispatchAllocation(m,s.route,s.cargo))return m.calls.some(c=>c.alternatives?.length)?"반드시 필요한 물품과 대신할 수 있는 물품, 필요한 수량을 다시 확인해요.":"방문할 현장에서 가장 최근에 요청한 물품과 필요한 수량을 다시 확인해요.";
 return "";
}
const fleetUsed=(s,id)=>Object.values(s.vehicles).reduce((n,v)=>n+(v.cargo[id]||0),0);
function checkFleet(m,s){
 const routes=m.vehicles.flatMap(v=>s.vehicles[v.id].route);
 if(!eq(routes,m.required))return "두 차량에 아직 기다리는 모든 현장을 한 곳씩만 배정해요. 인계가 끝난 곳은 제외해요.";
 for(const v of m.vehicles){
  const p=s.vehicles[v.id],calls=p.route.map(id=>m.calls.find(c=>c.id===id));
  if(p.route.length>v.capacity||calls.some(c=>!v.zones.includes(c.zone)))return v.name+"의 담당 구역과 방문할 수 있는 현장 수를 확인해요.";
  if(calls.some((c,n)=>c.first&&n!==0))return v.name+"의 첫 방문지 조건을 다시 읽어 봐요.";
  if(!validCargo(m,p,v.cargoCapacity))return v.name+"에 실을 수 있는 물품 수를 확인해요.";
 }
 if(m.items.some(i=>fleetUsed(s,i.id)>i.count))return "두 차량이 사용하는 물품의 전체 재고를 확인해요.";
 for(const v of m.vehicles){
  const p=s.vehicles[v.id];
  if(!dispatchAllocation(m,p.route,p.cargo))return v.name+"이 방문할 현장의 요청 물품과 차량에 실은 물품을 비교해요.";
 }
 return "";
}
const check=(kind,m,s)=>m.format==="director"?checkDirector(m,s):m.format==="exchange"?checkExchange(m,s):m.format==="fleet"?checkFleet(m,s):m.format==="dispatch"?checkDispatch(m,s):kind==="rescue"?checkRescue(m,s):kind==="market"?checkMarket(m,s):checkTheater(m,s);
return {newState,occupancy,stockUsed,totalUnits,receipt,exchangeUsed,exchangeSummary,directorSet,directorNext,directorBack,directorRetry,directorFrames,cargoTotal,dispatchNeeds,dispatchAllocation,fleetUsed,check};
})();
if(typeof module!=="undefined")module.exports=LastGamesEngine;
