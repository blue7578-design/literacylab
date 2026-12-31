"use strict";
// Ticket text is independent of the simulator. Every complete accepted tray is explicit.
const CAFE_ITEMS = [
 {id:"white",name:"흰 식빵",kind:"bread",art:0},
 {id:"wheat",name:"통밀빵",kind:"bread",art:1},
 {id:"lettuce",name:"양상추",kind:"filling",art:2},
 {id:"ham",name:"햄",kind:"filling",art:3},
 {id:"cheese",name:"치즈",kind:"filling",art:4},
 {id:"tomato",name:"토마토",kind:"filling",art:5},
 {id:"cucumber",name:"오이",kind:"filling",art:6},
 {id:"egg",name:"달걀",kind:"filling",art:7},
 {id:"apple",name:"사과 주스",kind:"drink",art:8},
 {id:"grape",name:"포도 주스",kind:"drink",art:9},
 {id:"milk",name:"우유",kind:"drink",art:10},
 {id:"ice",name:"얼음",kind:"ice",art:11}
];
const CAFE_STAGES=[
 {level:1,name:"씨앗",title:"첫 주문",description:"손님의 주문을 정확히 읽고 요리해요.",image:"stage1.webp"},
 {level:2,name:"새싹",title:"맞춤 주문",description:"빼거나 바꾸어 달라는 요청을 살펴요.",image:"stage2.webp"},
 {level:3,name:"나무",title:"두 손님의 주문",description:"여러 주문을 비교하며 서로 다른 음식을 만들어요.",image:"stage3.webp"},
 {level:4,name:"숲",title:"해결하는 요리사",description:"바뀐 주문과 품절 상황에도 알맞게 요리해요.",image:"stage4.webp"}
];
const expected=(bread,toast,fillings,drink,ice)=>({bread,toast,fillings,drink,ice});
const line=(k,text,changed=false)=>({k,text,changed});
const CAFE_MISSIONS=[
 {id:"o1a",level:1,name:"첫 손님의 샌드위치",soldOut:[],orders:[
  {name:"하늘",lines:[line("bread","흰 식빵으로 만들어 주세요. 빵은 굽지 말아 주세요."),line("fillings","햄과 치즈를 넣어 주세요."),line("drink","사과 주스 한 잔 주세요. 얼음은 넣지 말아 주세요.")],accept:[expected("white",false,["ham","cheese"],"apple",false)]}
 ]},
 {id:"o1b",level:1,name:"따뜻한 아침 식사",soldOut:[],orders:[
  {name:"지우",lines:[line("bread","통밀빵을 살짝 구워 주세요."),line("fillings","달걀과 양상추를 넣은 샌드위치 하나 주세요."),line("drink","음료는 우유로 주세요.")],accept:[expected("wheat",true,["egg","lettuce"],"milk",false)]}
 ]},
 {id:"o2a",level:2,name:"토마토는 빼 주세요",soldOut:[],orders:[
  {name:"소라",lines:[line("bread","흰 식빵은 살짝 구워 주세요."),line("fillings","햄과 치즈를 넣고, 토마토는 빼 주세요. 대신 오이를 넣어 주세요."),line("drink","사과 주스로 주세요. 얼음은 빼 주세요.")],accept:[expected("white",true,["ham","cheese","cucumber"],"apple",false)]}
 ]},
 {id:"o2b",level:2,name:"햄 대신 달걀",soldOut:[],orders:[
  {name:"민준",lines:[line("bread","통밀빵은 굽지 말아 주세요."),line("fillings","양상추와 치즈를 넣고, 햄 대신 달걀을 넣어 주세요."),line("drink","포도 주스에 얼음을 넣어 주세요.")],accept:[expected("wheat",false,["lettuce","cheese","egg"],"grape",true)]}
 ]},
 {id:"o3a",level:3,name:"친구와 함께 온 손님",soldOut:[],orders:[
  {name:"유나",lines:[line("bread","저는 통밀빵을 살짝 구워 주세요."),line("fillings","햄과 오이를 넣어 주세요."),line("drink","포도 주스에 얼음을 넣어 주세요.")],accept:[expected("wheat",true,["ham","cucumber"],"grape",true)]},
  {name:"준서",lines:[line("bread","제 것은 유나와 같은 종류의 빵을 쓰되 굽지 말아 주세요."),line("fillings","유나 것에서 햄만 치즈로 바꾸어 주세요."),line("drink","저는 사과 주스로 주세요. 얼음은 유나와 같게 해 주세요.")],accept:[expected("wheat",false,["cheese","cucumber"],"apple",true)]}
 ]},
 {id:"o3b",level:3,name:"뒤바뀐 쟁반을 고쳐요",format:"repair",brief:"두 손님의 음식이 섞였어요. 이미 준비된 쟁반과 주문서를 비교하고 맞는 부분은 그대로 두고 다른 부분만 고쳐요.",soldOut:[],orders:[
  {name:"나래",lines:[line("bread","흰 식빵을 살짝 구워 주세요."),line("fillings","달걀과 토마토만 넣어 주세요."),line("drink","우유 한 잔 주세요.")],initial:expected("white",true,["egg","cucumber"],"milk",false),accept:[expected("white",true,["egg","tomato"],"milk",false)]},
  {name:"시우",lines:[line("bread","저도 나래와 같은 빵으로 주세요. 하지만 굽지 말아 주세요."),line("fillings","나래 것에서 토마토만 오이로 바꾸어 주세요. 달걀은 그대로 넣어 주세요."),line("drink","얼음을 넣지 않은 포도 주스 한 잔 주세요.")],initial:expected("white",true,["egg","tomato"],"grape",true),accept:[expected("white",false,["egg","cucumber"],"grape",false)]}
 ]},
 {id:"o4a",level:4,name:"주문이 바뀌었어요",soldOut:[],orders:[
  {name:"지민",lines:[line("bread","통밀빵을 살짝 구워 주세요."),line("fillings","햄, 치즈, 오이를 넣어 주세요."),line("drink","얼음을 넣은 사과 주스도 주세요."),line("change","아, 주문을 바꿀게요. 햄 대신 달걀을 넣어 주시고, 주스의 얼음은 빼 주세요. 나머지는 그대로 부탁해요.",true)],accept:[expected("wheat",true,["egg","cheese","cucumber"],"apple",false)]},
  {name:"은우",lines:[line("bread","제 것은 흰 식빵을 굽지 말고 주세요."),line("fillings","햄과 토마토를 넣어 주세요."),line("drink","얼음이 들어간 포도 주스로 주세요.")],accept:[expected("white",false,["ham","tomato"],"grape",true)]}
 ]},
 {id:"o4b",level:4,name:"품절된 재료를 대신해요",soldOut:["cucumber","ham"],orders:[
  {name:"다온",lines:[line("bread","흰 식빵을 살짝 구워 주세요."),line("fillings","치즈와 오이를 넣어 주세요. 오이가 없다면 양상추나 토마토 중 한 가지만 대신 넣어도 좋아요."),line("drink","포도 주스에 얼음은 넣지 말아 주세요.")],accept:[expected("white",true,["cheese","lettuce"],"grape",false),expected("white",true,["cheese","tomato"],"grape",false)]},
  {name:"연우",lines:[line("bread","통밀빵으로 하고 굽지 말아 주세요."),line("fillings","햄과 달걀만 넣어 주세요. 햄이 품절이면 치즈로 대신해 주세요."),line("drink","우유 한 잔 부탁해요.")],accept:[expected("wheat",false,["egg","cheese"],"milk",false)]}
 ]},
 {id:"o1c",level:1,name:"초록 채소가 좋아요",soldOut:[],orders:[
  {name:"유리",lines:[line("bread","통밀빵을 굽지 말고 주세요."),line("fillings","양상추와 오이만 넣어 주세요."),line("drink","얼음을 넣은 사과 주스 한 잔 주세요.")],accept:[expected("wheat",false,["lettuce","cucumber"],"apple",true)]}
 ]},
 {id:"o1d",level:1,name:"잘못 준비한 음료",format:"repair",brief:"샌드위치와 음료를 미리 준비했어요. 주문서를 읽고 잘못 준비한 부분만 고쳐 주세요.",soldOut:[],orders:[
  {name:"준우",lines:[line("bread","흰 식빵을 구워 주세요."),line("fillings","치즈와 달걀을 넣어 주세요."),line("drink","얼음 없는 포도 주스로 주세요.")],initial:expected("white",true,["cheese","egg"],"apple",true),accept:[expected("white",true,["cheese","egg"],"grape",false)]}
 ]},
 {id:"o1e",level:1,name:"오늘의 추천 메뉴",brief:"오늘의 추천 샌드위치: 구운 흰 식빵, 햄, 양상추.",soldOut:[],orders:[
  {name:"서연",lines:[line("bread","오늘의 추천 샌드위치로 주세요."),line("fillings","추천 메뉴의 속재료를 그대로 넣어 주세요."),line("drink","우유도 한 잔 주세요.")],accept:[expected("white",true,["ham","lettuce"],"milk",false)]}
 ]},
 {id:"o2c",level:2,name:"추천 메뉴를 바꿔 주세요",brief:"오늘의 추천 샌드위치는 구운 통밀빵에 햄과 토마토를 넣어요.",soldOut:[],orders:[
  {name:"유정",lines:[line("bread","오늘 추천 샌드위치와 같은 빵으로 하되 굽지 말아 주세요."),line("fillings","추천 메뉴에서 햄만 치즈로 바꿔 주세요."),line("drink","얼음이 든 포도 주스도 주세요.")],accept:[expected("wheat",false,["cheese","tomato"],"grape",true)]}
 ]},
 {id:"o2d",level:2,name:"둘 중 하나면 돼요",soldOut:[],orders:[
  {name:"선우",lines:[line("bread","흰 식빵은 굽지 말아 주세요."),line("fillings","달걀은 꼭 넣고, 오이와 양상추 중 한 가지만 골라 넣어 주세요."),line("drink","사과 주스나 포도 주스 중 한 잔만 주세요. 얼음은 넣지 말아 주세요.")],accept:[expected("white",false,["egg","cucumber"],"apple",false),expected("white",false,["egg","lettuce"],"apple",false),expected("white",false,["egg","cucumber"],"grape",false),expected("white",false,["egg","lettuce"],"grape",false)]}
 ]},
 {id:"o2e",level:2,name:"주문을 다시 확인해요",format:"repair",brief:"처음 받은 주문에 맞춰 음식을 만들었는데 손님이 마음을 바꾸었어요. 추가 요청을 읽고 바뀐 것만 고쳐요.",soldOut:[],orders:[
  {name:"수현",lines:[line("bread","통밀빵은 굽지 말아 주세요."),line("fillings","치즈와 오이를 넣어 주세요."),line("drink","포도 주스에 얼음을 넣어 주세요."),line("change","아, 빵은 살짝 구워 주시고 오이 대신 토마토를 넣어 주세요. 음료는 그대로요.",true)],initial:expected("wheat",false,["cheese","cucumber"],"grape",true),accept:[expected("wheat",true,["cheese","tomato"],"grape",true)]}
 ]},
 {id:"o3c",level:3,name:"셋이 함께 온 손님",soldOut:[],orders:[
  {name:"정우",lines:[line("bread","구운 통밀빵으로 주세요."),line("fillings","달걀과 토마토를 넣어 주세요."),line("drink","얼음 없는 사과 주스로 주세요.")],accept:[expected("wheat",true,["egg","tomato"],"apple",false)]},
  {name:"소민",lines:[line("bread","정우와 같은 빵으로 주세요. 굽기도 같게 해 주세요."),line("fillings","정우 것에서 토마토 대신 오이를 넣어 주세요."),line("drink","정우와 같은 주스에 얼음만 넣어 주세요.")],accept:[expected("wheat",true,["egg","cucumber"],"apple",true)]},
  {name:"도윤",lines:[line("bread","저는 흰 식빵을 굽지 말아 주세요."),line("fillings","소민이와 같은 속재료에 치즈를 더해 주세요."),line("drink","우유 한 잔 주세요.")],accept:[expected("white",false,["egg","cucumber","cheese"],"milk",false)]}
 ]},
 {id:"o3d",level:3,name:"배달 직전 주문 점검",format:"repair",brief:"배달 직전에 확인해 보니 두 쟁반의 음료가 뒤바뀌고 빵도 하나 잘못 구웠어요. 손님별 주문을 비교해 고쳐요.",soldOut:[],orders:[
  {name:"다희",lines:[line("bread","통밀빵을 구워 주세요."),line("fillings","양상추와 햄을 넣어 주세요."),line("drink","얼음 없는 사과 주스로 주세요.")],initial:expected("wheat",true,["lettuce","ham"],"grape",true),accept:[expected("wheat",true,["lettuce","ham"],"apple",false)]},
  {name:"주원",lines:[line("bread","다희와 같은 빵을 굽지 말아 주세요."),line("fillings","양상추는 다희와 같게, 햄 대신 달걀을 넣어 주세요."),line("drink","포도 주스에 얼음을 넣어 주세요.")],initial:expected("wheat",true,["lettuce","egg"],"apple",false),accept:[expected("wheat",false,["lettuce","egg"],"grape",true)]}
 ]},
 {id:"o3e",level:3,name:"모둠 간식 주문",brief:"모둠 공통 주문: 모두 구운 흰 식빵을 사용해요. 포도 주스에는 얼음을 넣고, 사과 주스에는 넣지 않아요. 우유는 그대로 내주세요.",soldOut:[],orders:[
  {name:"미나",lines:[line("bread","빵은 모둠 공통 주문대로 해 주세요."),line("fillings","햄과 치즈만 넣어 주세요."),line("drink","저는 포도 주스를 마실게요. 얼음은 공통 주문대로요.")],accept:[expected("white",true,["ham","cheese"],"grape",true)]},
  {name:"태윤",lines:[line("bread","빵은 모둠 공통 주문대로 해 주세요."),line("fillings","미나와 같은 속재료에서 햄 대신 달걀을 넣어 주세요."),line("drink","저는 사과 주스로 할게요. 얼음은 공통 주문대로요.")],accept:[expected("white",true,["egg","cheese"],"apple",false)]}
 ]},
 {id:"o4c",level:4,name:"남은 재료를 나누어요",brief:"치즈와 햄은 샌드위치 한 개씩에 넣을 만큼만 남았어요. 두 손님의 주문을 모두 만족하도록 나누어 사용해요. 주문을 전달하면 사용한 재료가 줄어들어요.",stock:{cheese:1,ham:1},soldOut:[],orders:[
  {name:"한별",lines:[line("bread","통밀빵으로 굽지 말아 주세요."),line("fillings","토마토에 치즈나 햄 중 하나만 더 넣어 주세요."),line("drink","얼음 없는 사과 주스로 주세요.")],accept:[expected("wheat",false,["tomato","cheese"],"apple",false),expected("wheat",false,["tomato","ham"],"apple",false)]},
  {name:"민재",lines:[line("bread","흰 식빵은 살짝 구워 주세요."),line("fillings","오이에 치즈나 햄 중 한 가지만 더 넣어 주세요. 다른 손님에게 쓰고 남은 재료도 좋아요."),line("drink","우유 한 잔 주세요.")],accept:[expected("white",true,["cucumber","cheese"],"milk",false),expected("white",true,["cucumber","ham"],"milk",false)]}
 ]},
 {id:"o4d",level:4,name:"단체 주문의 마지막 메모",brief:"처음에는 세 사람 모두 구운 통밀빵을 주문했어요. 나중에 하린이가 빵을 굽지 말아 달라고 요청했어요. 시온이는 원래 주문의 음료만 바꿔 달라고 했어요. 다른 손님의 요청은 그대로예요.",soldOut:[],orders:[
  {name:"하린",lines:[line("bread","빵은 단체 주문과 마지막 메모대로 주세요."),line("fillings","치즈와 토마토를 넣어 주세요."),line("drink","우유 한 잔요.")],accept:[expected("wheat",false,["cheese","tomato"],"milk",false)]},
  {name:"시온",lines:[line("bread","빵은 처음 단체 주문대로요."),line("fillings","하린과 같은 속재료에서 치즈 대신 달걀을 넣어 주세요."),line("drink","얼음 든 사과 주스요."),line("change","음료는 얼음 없는 포도 주스로 바꿔 주세요.",true)],accept:[expected("wheat",true,["egg","tomato"],"grape",false)]},
  {name:"채원",lines:[line("bread","빵은 처음 단체 주문대로요."),line("fillings","시온과 같은 속재료에 오이를 더 넣어 주세요."),line("drink","시온이 처음 주문했던 음료와 얼음으로 주세요.")],accept:[expected("wheat",true,["egg","tomato","cucumber"],"apple",true)]}
 ]},
 {id:"o4e",level:4,name:"품절 안내와 새 주문",brief:"빵집에서 흰 식빵과 햄이 품절되었다는 소식이 왔어요. 각 손님의 대체 요청과 마지막 변경 내용을 확인해요.",soldOut:["white","ham"],orders:[
  {name:"나윤",lines:[line("bread","흰 식빵을 구워 주세요. 흰 식빵이 없으면 통밀빵을 굽지 않고 주세요."),line("fillings","햄과 오이, 치즈를 넣어 주세요. 햄이 없으면 달걀로 대신해 주세요."),line("drink","얼음 든 사과 주스로 주세요."),line("change","아, 치즈는 빼 주세요. 음료는 그대로요.",true)],accept:[expected("wheat",false,["egg","cucumber"],"apple",true)]},
  {name:"지호",lines:[line("bread","나윤이와 같은 종류의 빵으로 하되 살짝 구워 주세요."),line("fillings","나윤이가 최종으로 부탁한 속재료 중 오이만 양상추로 바꿔 주세요."),line("drink","나윤이는 사과 주스로 했으니 저는 포도 주스나 우유 중 하나로 주세요. 포도 주스라면 얼음을 빼 주세요.")],accept:[expected("wheat",true,["egg","lettuce"],"grape",false),expected("wheat",true,["egg","lettuce"],"milk",false)]}
 ]}

];
if(typeof module!=="undefined") module.exports={CAFE_ITEMS,CAFE_STAGES,CAFE_MISSIONS};
