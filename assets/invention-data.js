"use strict";
// Data is deliberately separate from the simulator and UI. Positions are one-based row,column.
const InventData=(()=>{
 const parts={
  straight:{name:"곧은 관",ports:[1,3],note:"두 방향을 곧게 연결해요."},
  elbow:{name:"굽은 관",ports:[0,1],note:"흐르는 방향을 90도 바꿔요."},
  split:{name:"갈림 관",ports:[0,1,3],note:"두 갈래로 나누어 보내요."},
  filter:{name:"거름 장치",ports:[1,3],input:3,output:1,note:"화살표 방향으로 물을 걸러요."},
  slow:{name:"속도 조절기",ports:[1,3],input:3,output:1,note:"화살표 방향으로 구슬의 속도를 줄여요."},
  window:{name:"확인창",ports:[1,3],note:"흐르는 물의 상태를 살펴볼 수 있어요."},
  switch:{name:"스위치",ports:[1,3],note:"켜면 전기가 흐르고 끄면 멈춰요."}
 };
 const stages=[
  {level:1,name:"씨앗",title:"처음 만드는 기계",description:"설명서대로 부품을 놓고 방향을 맞춰요.",image:"stage1.webp"},
  {level:2,name:"새싹",title:"특별한 부품",description:"부품의 역할을 이해하고 연결해요.",image:"stage2.webp"},
  {level:3,name:"나무",title:"두 갈래의 생각",description:"서로 다른 조건을 만족하는 기계를 만들어요.",image:"stage3.webp"},
  {level:4,name:"숲",title:"꼼꼼한 발명가",description:"바뀐 설명과 작동 조건까지 살펴요.",image:"stage4.webp"}
 ];
 const missions=[
  {id:"i1a",level:1,title:"화분에 물을 주세요",theme:"water",rows:3,cols:4,
   request:"창가의 화분까지 물을 보내는 작은 물길을 만들어 주세요.",
   notes:[
    {text:"물통 바로 오른쪽에 굽은 관을 놓아 물이 아래로 흐르게 하세요.",tag:"layout"},
    {text:"가운데 줄에서는 곧은 관을 세로로 놓아 아래로 연결하세요.",tag:"layout"},
    {text:"맨 아래 줄에서 화분 쪽으로 꺾어 물길을 완성하세요.",tag:"goal"}],
   source:{pos:"1,1",port:1,name:"물통",icon:"tank"},
   goals:[{pos:"3,4",port:3,name:"화분",icon:"plant"}],
   stock:{straight:2,elbow:2},rules:[{pos:"1,2",part:"elbow",ports:[2,3]},{pos:"2,2",part:"straight",ports:[0,2]},{pos:"3,2",part:"elbow",ports:[0,1]}],
   solution:{"1,2":{part:"elbow",rot:2},"2,2":{part:"straight",rot:1},"3,2":{part:"elbow",rot:0},"3,3":{part:"straight",rot:0}}
  },
  {id:"i1b",level:1,title:"구슬 배달 기계",theme:"ball",rows:3,cols:4,
   request:"구슬이 튀어나가지 않고 상자 안으로 잘 들어가게 만들어 주세요.",
   notes:[
    {text:"구슬이 나오는 통 바로 오른쪽에 속도 조절기를 놓으세요. 화살표가 오른쪽을 향해야 해요.",tag:"direction"},
    {text:"그다음 굽은 관으로 구슬을 위쪽 줄까지 보내세요.",tag:"layout"},
    {text:"상자의 왼쪽 입구로 구슬을 넣으면 완성이에요.",tag:"goal"}],
   source:{pos:"2,1",port:1,name:"구슬통",icon:"ball"},
   goals:[{pos:"1,4",port:3,name:"받는 상자",icon:"box",required:["slow"]}],
   stock:{straight:1,elbow:2,slow:1},rules:[{pos:"2,2",part:"slow",rot:0}],
   solution:{"2,2":{part:"slow",rot:0},"2,3":{part:"elbow",rot:3},"1,3":{part:"elbow",rot:1}}
  },
  {id:"i2a",level:2,title:"빗물을 깨끗하게",theme:"water",rows:3,cols:5,
   request:"펌프가 달린 빗물통의 물을 걸러 화분에 보내요. 이 모형에서는 펌프가 물을 위쪽으로도 보내요.",
   notes:[
    {text:"빗물통에서 나온 물을 바로 위쪽으로 꺾어 올리세요.",tag:"layout"},
    {text:"가운데 줄에 거름 장치를 세로로 놓으세요. 화살표는 위쪽을 향해야 해요.",tag:"direction"},
    {text:"거른 물을 맨 윗줄의 화분까지 연결하세요. 남는 부품은 쓰지 않아도 돼요.",tag:"goal"}],
   source:{pos:"3,1",port:1,name:"빗물통",icon:"tank"},
   goals:[{pos:"1,5",port:3,name:"화분",icon:"plant",required:["filter"]}],
   stock:{straight:3,elbow:2,filter:1},rules:[{pos:"3,2",part:"elbow",ports:[0,3]},{pos:"2,2",part:"filter",rot:3}],
   solution:{"3,2":{part:"elbow",rot:3},"2,2":{part:"filter",rot:3},"1,2":{part:"elbow",rot:1},"1,3":{part:"straight",rot:0},"1,4":{part:"straight",rot:0}}
  },
  {id:"i2b",level:2,title:"나란히 켜지는 전구",theme:"signal",rows:3,cols:4,
   request:"전원 상자 하나로 위아래 두 전구를 함께 켜 주세요.",
   notes:[
    {text:"전원 상자 바로 오른쪽에 갈림 연결부를 놓아 연결선을 위와 아래로 나누세요.",tag:"layout"},
    {text:"위쪽 줄과 아래쪽 줄에서는 전구가 있는 오른쪽으로 연결하세요.",tag:"goal"},
    {text:"두 전구가 모두 켜져야 해요. 이 놀이는 연결을 단순하게 나타낸 모형이에요. 실제 전기 회로에는 전류가 돌아오는 전선도 필요해요.",tag:"goal"}],
   source:{pos:"2,1",port:1,name:"전원 상자",icon:"power"},
   goals:[{pos:"1,4",port:3,name:"위 전구",icon:"lamp"},{pos:"3,4",port:3,name:"아래 전구",icon:"lamp"}],
   stock:{split:1,elbow:2,straight:2},rules:[{pos:"2,2",part:"split",ports:[0,2,3]}],
   solution:{"2,2":{part:"split",rot:3},"1,2":{part:"elbow",rot:1},"1,3":{part:"straight",rot:0},"3,2":{part:"elbow",rot:0},"3,3":{part:"straight",rot:0}}
  },
  {id:"i3a",level:3,title:"화분 두 개의 물주기",theme:"water",rows:3,cols:5,
   request:"창가의 두 화분에 깨끗한 물을 함께 보내 주세요.",
   notes:[
    {text:"두 화분에 들어가는 물은 모두 거름 장치를 통과해야 해요.",tag:"condition"},
    {text:"거름 장치는 한 개뿐이에요. 물을 어느 곳에서 두 갈래로 나누면 좋을지 생각해 보세요.",tag:"condition"},
    {text:"장치의 화살표가 물이 흐르는 방향과 같아야 하고, 연결된 물길이 끊기면 안 돼요.",tag:"direction"}],
   source:{pos:"2,1",port:1,name:"물통",icon:"tank"},
   goals:[{pos:"1,5",port:3,name:"위 화분",icon:"plant",required:["filter"]},{pos:"3,5",port:3,name:"아래 화분",icon:"plant",required:["filter"]}],
   stock:{straight:3,elbow:3,split:1,filter:1},
   solution:{"2,2":{part:"filter",rot:0},"2,3":{part:"split",rot:3},"1,3":{part:"elbow",rot:1},"1,4":{part:"straight",rot:0},"3,3":{part:"elbow",rot:0},"3,4":{part:"straight",rot:0}}
  },
  {id:"i3b",level:3,title:"구슬 놀이 기계",theme:"ball",rows:4,cols:5,
   request:"구슬을 나누어 종이컵과 바람개비에 각각 보내는 놀이 기계를 만들어요.",
   notes:[
    {text:"종이컵은 가벼워서 빠른 구슬을 받으면 쓰러져요. 종이컵으로 가는 구슬은 속도 조절기를 거쳐야 해요.",tag:"condition"},
    {text:"바람개비는 빠르게 굴러오는 구슬로 돌려요. 바람개비 쪽 구슬은 속도 조절기를 지나면 안 돼요.",tag:"condition"},
    {text:"갈림 관은 구슬을 두 쪽으로 나누어 보내요. 두 곳 모두 구슬이 도착하도록 연결하세요.",tag:"goal"}],
   source:{pos:"2,1",port:1,name:"구슬통",icon:"ball"},
   goals:[{pos:"1,5",port:3,name:"종이컵",icon:"cup",required:["slow"]},{pos:"4,5",port:3,name:"바람개비",icon:"fan",forbidden:["slow"]}],
   stock:{straight:4,elbow:3,split:1,slow:1},
   solution:{"2,2":{part:"straight",rot:0},"2,3":{part:"split",rot:3},"1,3":{part:"elbow",rot:1},"1,4":{part:"slow",rot:0},"3,3":{part:"straight",rot:1},"4,3":{part:"elbow",rot:0},"4,4":{part:"straight",rot:0}}
  },
  {id:"i4a",level:4,title:"빗물 기계 고치기",theme:"water",rows:4,cols:5,
   request:"이미 만든 빗물 기계를 새 설명서에 맞게 고쳐 주세요.",
   notes:[
    {text:"처음에는 모든 물을 확인창으로 보내고 위쪽 물받이의 물만 걸렀어요.",tag:"revision",old:true},
    {text:"수정된 설명: 두 물받이에 들어가는 물은 모두 먼저 걸러야 해요. 위쪽 물받이에는 확인창을 지나지 않은 물을 보내고, 아래쪽 물받이로 가는 물은 거른 뒤에 확인창으로 살펴볼 수 있게 해요.",tag:"condition",changed:true},
    {text:"고정된 갈림 관은 옮기지 마세요. 거름 장치와 확인창은 각각 한 개뿐이에요. 이 모형에서는 펌프가 물을 위쪽으로도 보내요.",tag:"layout"}],
   source:{pos:"2,1",port:1,name:"빗물통",icon:"tank"},
   goals:[{pos:"1,5",port:3,name:"위 물받이",icon:"box",required:["filter"],forbidden:["window"]},{pos:"4,5",port:3,name:"아래 물받이",icon:"box",required:["filter","window"],ordered:["filter","window"]}],
   stock:{filter:1,window:1,elbow:2,straight:2},
   fixed:{"2,3":{part:"split",rot:3}},
   initial:{"2,2":{part:"window",rot:0},"1,3":{part:"elbow",rot:1},"1,4":{part:"filter",rot:0},"3,3":{part:"straight",rot:1},"4,3":{part:"elbow",rot:0},"4,4":{part:"straight",rot:0}},
   solution:{"2,2":{part:"filter",rot:0},"1,3":{part:"elbow",rot:1},"1,4":{part:"straight",rot:0},"3,3":{part:"straight",rot:1},"4,3":{part:"elbow",rot:0},"4,4":{part:"window",rot:0}}
  },
  {id:"i4b",level:4,title:"안내등과 안전등",theme:"signal",rows:4,cols:5,
   request:"모형 놀이터의 안내등과 안전등을 서로 다르게 작동시켜 주세요.",
   notes:[
    {text:"안내등은 언제나 켜져 있어야 해요.",tag:"condition"},
    {text:"문이 열렸을 때만 안전등이 켜지도록 스위치를 연결해 주세요. 스위치를 끄면 안전등만 꺼져야 해요.",tag:"condition"},
    {text:"전원 상자 옆의 고정된 연결선은 그대로 두고, 갈림 연결부와 스위치를 알맞은 곳에 놓으세요.",tag:"layout"},
    {text:"시험 작동을 누르면 스위치를 끈 상태와 켠 상태를 모두 확인해요.",tag:"goal"}],
   source:{pos:"2,1",port:1,name:"전원 상자",icon:"power"},
   goals:[{pos:"1,5",port:3,name:"안내등",icon:"lamp"},{pos:"4,5",port:3,name:"안전등",icon:"safety"}],
   cases:[{on:false,expect:["1,5"],label:"스위치 끔 (문 닫힘)"},{on:true,expect:["1,5","4,5"],label:"스위치 켬 (문 열림)"}],
   stock:{straight:2,elbow:2,split:1,switch:1},
   fixed:{"2,2":{part:"straight",rot:0}},
   solution:{"2,3":{part:"split",rot:3},"1,3":{part:"elbow",rot:1},"1,4":{part:"straight",rot:0},"3,3":{part:"switch",rot:1},"4,3":{part:"elbow",rot:0},"4,4":{part:"straight",rot:0}}
  },
  {"id":"i1c","level":1,"title":"물이 보이는 관","theme":"water","rows":3,"cols":5,"request":"물이 흐르는 모습을 확인하며 물받이에 보낼 수 있게 해요.","notes":[{"text":"가운데 줄에서 물을 오른쪽으로 보내세요.","tag":"layout"},{"text":"물통과 물받이 사이의 가운데 칸에는 확인창을 놓으세요.","tag":"layout"},{"text":"나머지는 곧은 관으로 연결하세요.","tag":"goal"}],"source":{"pos":"2,1","port":1,"name":"물통","icon":"tank"},"goals":[{"pos":"2,5","port":3,"name":"물받이","icon":"box","required":["window"]}],"stock":{"straight":2,"window":1},"solution":{"2,2":{"part":"straight","rot":0},"2,3":{"part":"window","rot":0},"2,4":{"part":"straight","rot":0}},"rules":[{"pos":"2,3","part":"window"}]},
  {"id":"i1d","level":1,"title":"돌아간 연결선","theme":"signal","rows":3,"cols":4,"request":"전구가 켜지지 않아요. 연결선을 돌려서 고쳐요. 실제 회로를 단순하게 나타낸 모형이에요.","notes":[{"text":"전원 상자 바로 오른쪽의 굽은 연결선을 위쪽으로 향하게 돌리세요.","tag":"layout"},{"text":"윗줄의 굽은 연결선은 전구 쪽으로 이어야 해요.","tag":"goal"},{"text":"이미 놓인 세 부품을 옮기지 않고 방향만 고쳐요.","tag":"layout"}],"source":{"pos":"2,1","port":1,"name":"전원 상자","icon":"power"},"goals":[{"pos":"1,4","port":3,"name":"전구","icon":"lamp"}],"stock":{"elbow":2,"straight":1},"solution":{"2,2":{"part":"elbow","rot":3},"1,2":{"part":"elbow","rot":1},"1,3":{"part":"straight","rot":0}},"initial":{"2,2":{"part":"elbow","rot":2},"1,2":{"part":"elbow","rot":0},"1,3":{"part":"straight","rot":0}},"rules":[{"pos":"2,2","part":"elbow"},{"pos":"1,2","part":"elbow"},{"pos":"1,3","part":"straight"}]},
  {"id":"i1e","level":1,"title":"구슬을 아래로","theme":"ball","rows":3,"cols":5,"request":"구슬을 아래쪽 상자에 보내요.","notes":[{"text":"굽은 관으로 구슬통에서 아래쪽으로 방향을 바꿔요.","tag":"layout"},{"text":"가운데 줄의 고정된 곧은 관은 그대로 두어요.","tag":"layout"},{"text":"맨 아래 줄에서 오른쪽으로 꺾어 상자까지 연결해요.","tag":"goal"}],"source":{"pos":"1,1","port":1,"name":"구슬통","icon":"ball"},"goals":[{"pos":"3,5","port":3,"name":"받는 상자","icon":"box"}],"stock":{"elbow":2,"straight":2},"solution":{"1,2":{"part":"elbow","rot":2},"3,2":{"part":"elbow","rot":0},"3,3":{"part":"straight","rot":0},"3,4":{"part":"straight","rot":0}},"fixed":{"2,2":{"part":"straight","rot":1}}},
  {"id":"i2c","level":2,"title":"보이는 깨끗한 물","theme":"water","rows":3,"cols":6,"request":"화분에 물을 보내기 전에 깨끗하게 걸러진 물을 확인하고 싶어요.","notes":[{"text":"물이 먼저 거름 장치를 지나야 해요.","tag":"condition"},{"text":"흙이 걸러진 다음 확인창으로 물을 살펴볼 수 있게 연결하세요.","tag":"condition"},{"text":"두 장치 사이에 곧은 관이 있어도 괜찮아요.","tag":"goal"}],"source":{"pos":"2,1","port":1,"name":"물통","icon":"tank"},"goals":[{"pos":"2,6","port":3,"name":"화분","icon":"plant","required":["filter","window"],"ordered":["filter","window"]}],"stock":{"filter":1,"straight":3,"window":1},"solution":{"2,2":{"part":"filter","rot":0},"2,3":{"part":"straight","rot":0},"2,4":{"part":"window","rot":0},"2,5":{"part":"straight","rot":0}}},
  {"id":"i2d","level":2,"title":"필요할 때만 켜는 등","theme":"signal","rows":3,"cols":5,"request":"책을 읽을 때만 전등을 켤 수 있는 작동 모형을 만들어요.","notes":[{"text":"전원 상자에서 아래쪽으로 꺾어 연결해요.","tag":"layout"},{"text":"가운데 줄에 스위치를 세로로 놓아요.","tag":"layout"},{"text":"스위치를 켜면 등이 켜지고 끄면 꺼져야 해요.","tag":"condition"}],"source":{"pos":"1,1","port":1,"name":"전원 상자","icon":"power"},"goals":[{"pos":"3,5","port":3,"name":"책 읽는 등","icon":"lamp","required":["switch"]}],"stock":{"elbow":2,"switch":1,"straight":2},"solution":{"1,2":{"part":"elbow","rot":2},"2,2":{"part":"switch","rot":1},"3,2":{"part":"elbow","rot":0},"3,3":{"part":"straight","rot":0},"3,4":{"part":"straight","rot":0}},"rules":[{"pos":"2,2","part":"switch","ports":[0,2]}],"cases":[{"on":false,"expect":[],"label":"스위치 끔"},{"on":true,"expect":["3,5"],"label":"스위치 켬"}]},
  {"id":"i2e","level":2,"title":"작업대를 피해요","theme":"water","rows":3,"cols":5,"request":"작업대 자리를 건드리지 않고 물길을 연결해요. 펌프로 위쪽에도 물을 보내는 모형이에요.","notes":[{"text":"설치 금지 표시가 있는 칸에는 관을 놓을 수 없어요.","tag":"layout"},{"text":"물길은 작업대의 위쪽으로 돌아서 연결해요.","tag":"layout"},{"text":"물받이에 물이 끊기지 않고 도착하게 하세요.","tag":"goal"}],"source":{"pos":"2,1","port":1,"name":"물통","icon":"tank"},"goals":[{"pos":"2,5","port":3,"name":"물받이","icon":"box"}],"stock":{"elbow":5,"straight":3},"solution":{"2,2":{"part":"elbow","rot":3},"1,2":{"part":"elbow","rot":1},"1,3":{"part":"straight","rot":0},"1,4":{"part":"elbow","rot":2},"2,4":{"part":"elbow","rot":0}},"blocked":["2,3","3,3"]},
  {"id":"i3c","level":3,"title":"세 화분의 물길","theme":"water","rows":5,"cols":5,"request":"화분 세 개에 모두 깨끗한 물을 보내면서 위 화분의 물만 확인해요.","notes":[{"text":"거름 장치는 한 개뿐이에요. 세 화분의 물이 모두 그 장치를 통과해야 해요.","tag":"condition"},{"text":"확인창은 위 화분으로 가는 물만 지나게 연결하세요.","tag":"condition"},{"text":"갈림 관 두 개를 써서 세 갈래의 물길을 만들어요.","tag":"goal"}],"source":{"pos":"3,1","port":1,"name":"물통","icon":"tank"},"goals":[{"pos":"1,5","port":3,"name":"위 화분","icon":"plant","required":["filter","window"],"ordered":["filter","window"]},{"pos":"3,5","port":3,"name":"가운데 화분","icon":"plant","required":["filter"],"forbidden":["window"]},{"pos":"5,5","port":3,"name":"아래 화분","icon":"plant","required":["filter"],"forbidden":["window"]}],"stock":{"filter":1,"split":2,"straight":2,"elbow":2,"window":1},"solution":{"3,2":{"part":"filter","rot":0},"3,3":{"part":"split","rot":0},"2,3":{"part":"straight","rot":1},"1,3":{"part":"elbow","rot":1},"1,4":{"part":"window","rot":0},"3,4":{"part":"split","rot":2},"4,4":{"part":"straight","rot":1},"5,4":{"part":"elbow","rot":0}}},
  {"id":"i3d","level":3,"title":"부품을 아껴 연결해요","theme":"water","rows":3,"cols":5,"request":"가운데 작업대를 피해 물의 상태를 살펴보는 물길을 만들어요.","notes":[{"text":"설치 금지 칸을 피해 위나 아래로 돌아가도 괜찮아요.","tag":"layout"},{"text":"확인창을 반드시 한 개 연결하세요.","tag":"condition"},{"text":"남은 부품을 모두 쓰지 않고, 확인창을 포함해 다섯 개 이하의 부품만 사용해요.","tag":"condition"}],"source":{"pos":"2,1","port":1,"name":"물통","icon":"tank"},"goals":[{"pos":"2,5","port":3,"name":"물받이","icon":"box","required":["window"]}],"stock":{"elbow":6,"window":1,"straight":3},"solution":{"2,2":{"part":"elbow","rot":3},"1,2":{"part":"elbow","rot":1},"1,3":{"part":"window","rot":0},"1,4":{"part":"elbow","rot":2},"2,4":{"part":"elbow","rot":0}},"blocked":["2,3"],"maxPieces":5},
  {"id":"i3e","level":3,"title":"한 번에 끄는 두 전등","theme":"signal","rows":3,"cols":5,"request":"교실 모형의 두 전등을 한 스위치로 함께 켜고 꺼요.","notes":[{"text":"스위치는 한 개뿐이에요. 두 전등 모두 스위치에 따라 작동해야 해요.","tag":"condition"},{"text":"스위치를 끄면 두 전등이 모두 꺼져야 하고, 켜면 두 전등이 모두 켜져야 해요.","tag":"condition"},{"text":"전기가 갈라지는 곳과 스위치의 순서를 생각해 보세요.","tag":"goal"}],"source":{"pos":"2,1","port":1,"name":"전원 상자","icon":"power"},"goals":[{"pos":"1,5","port":3,"name":"위 전등","icon":"lamp"},{"pos":"3,5","port":3,"name":"아래 전등","icon":"lamp"}],"stock":{"switch":1,"split":1,"elbow":2,"straight":2},"solution":{"2,2":{"part":"switch","rot":0},"2,3":{"part":"split","rot":3},"1,3":{"part":"elbow","rot":1},"1,4":{"part":"straight","rot":0},"3,3":{"part":"elbow","rot":0},"3,4":{"part":"straight","rot":0}},"cases":[{"on":false,"expect":[],"label":"스위치 끔"},{"on":true,"expect":["1,5","3,5"],"label":"스위치 켬"}]},
  {"id":"i4c","level":4,"title":"전시장 전등을 고쳐요","theme":"signal","rows":5,"cols":6,"request":"시험 작동 기록을 읽고 이미 연결된 모형 전시장의 전등을 고쳐요.","notes":[{"text":"시험 기록: 스위치를 끄자 안내등만 꺼지고 전시장 등과 출구 등은 계속 켜져 있어요. 스위치를 켜면 세 등이 모두 켜져요.","tag":"revision"},{"text":"원래 약속은 안내등은 항상 켜지고, 전시장 등과 출구 등은 스위치를 켰을 때만 함께 켜지는 거예요.","tag":"condition"},{"text":"고장 난 연결을 찾아 부품을 바꾸거나 회전해요. 시험을 두 번 해서 약속대로 작동하는지 확인해요.","tag":"goal"}],"source":{"pos":"3,1","port":1,"name":"전원 상자","icon":"power"},"goals":[{"pos":"1,6","port":3,"name":"안내등","icon":"lamp"},{"pos":"3,6","port":3,"name":"전시장 등","icon":"lamp"},{"pos":"5,6","port":3,"name":"출구 등","icon":"safety"}],"stock":{"split":2,"straight":7,"elbow":2,"switch":1},"solution":{"3,2":{"part":"split","rot":0},"2,2":{"part":"straight","rot":1},"1,2":{"part":"elbow","rot":1},"1,3":{"part":"straight","rot":0},"1,4":{"part":"straight","rot":0},"1,5":{"part":"straight","rot":0},"3,3":{"part":"switch","rot":0},"3,4":{"part":"split","rot":2},"3,5":{"part":"straight","rot":0},"4,4":{"part":"straight","rot":1},"5,4":{"part":"elbow","rot":0},"5,5":{"part":"straight","rot":0}},"cases":[{"on":false,"expect":["1,6"],"label":"스위치 끔"},{"on":true,"expect":["1,6","3,6","5,6"],"label":"스위치 켬"}],"initial":{"3,2":{"part":"split","rot":0},"2,2":{"part":"straight","rot":1},"1,2":{"part":"elbow","rot":1},"1,3":{"part":"straight","rot":0},"1,4":{"part":"switch","rot":0},"1,5":{"part":"straight","rot":0},"3,3":{"part":"straight","rot":0},"3,4":{"part":"split","rot":2},"3,5":{"part":"straight","rot":0},"4,4":{"part":"straight","rot":1},"5,4":{"part":"elbow","rot":0},"5,5":{"part":"straight","rot":0}}},
  {"id":"i4d","level":4,"title":"고장 난 구슬 놀이","theme":"ball","rows":4,"cols":5,"request":"시험 작동 기록을 읽고 고장 난 구슬 놀이 기계를 고쳐요.","notes":[{"text":"작동 기록: 위 바람개비에 구슬이 너무 천천히 도착하고, 아래쪽 굽은 관은 연결이 끊어졌어요.","tag":"revision"},{"text":"바람개비는 감속하지 않은 구슬로 돌리고, 아래 종이컵은 속도를 줄인 구슬을 받아야 해요.","tag":"condition"},{"text":"갈림 관은 고정되어 있어요. 필요한 부품을 바꾸거나 회전해서 고쳐요.","tag":"layout"}],"source":{"pos":"2,1","port":1,"name":"구슬통","icon":"ball"},"goals":[{"pos":"1,5","port":3,"name":"위 바람개비","icon":"fan","forbidden":["slow"]},{"pos":"4,5","port":3,"name":"아래 종이컵","icon":"cup","required":["slow"]}],"stock":{"straight":3,"elbow":2,"slow":1},"solution":{"2,2":{"part":"straight","rot":0},"1,3":{"part":"elbow","rot":1},"1,4":{"part":"straight","rot":0},"3,3":{"part":"straight","rot":1},"4,3":{"part":"elbow","rot":0},"4,4":{"part":"slow","rot":0}},"fixed":{"2,3":{"part":"split","rot":3}},"initial":{"2,2":{"part":"straight","rot":0},"1,3":{"part":"elbow","rot":1},"1,4":{"part":"slow","rot":0},"3,3":{"part":"straight","rot":1},"4,3":{"part":"elbow","rot":2},"4,4":{"part":"straight","rot":0}}},
  {"id":"i4e","level":4,"title":"청소용 물과 화분 물","theme":"water","rows":5,"cols":6,"request":"빗물을 청소용 물과 두 화분의 물로 나누는 모형을 만들어요.","notes":[{"text":"청소 물받이의 물은 거르지 않아도 돼요. 대신 확인창으로 상태를 살펴볼 수 있어야 해요.","tag":"condition"},{"text":"두 화분에는 모두 거른 물을 보내고 확인창을 지나지 않게 해요.","tag":"condition"},{"text":"거름 장치와 확인창은 한 개씩만 있어요. 갈림 관을 어느 곳에 놓으면 좋을지 생각하세요.","tag":"layout"}],"source":{"pos":"3,1","port":1,"name":"빗물통","icon":"tank"},"goals":[{"pos":"1,6","port":3,"name":"청소 물받이","icon":"box","forbidden":["filter"],"required":["window"]},{"pos":"3,6","port":3,"name":"가운데 화분","icon":"plant","required":["filter"],"forbidden":["window"]},{"pos":"5,6","port":3,"name":"아래 화분","icon":"plant","required":["filter"],"forbidden":["window"]}],"stock":{"split":2,"straight":6,"elbow":2,"window":1,"filter":1},"solution":{"3,2":{"part":"split","rot":0},"2,2":{"part":"straight","rot":1},"1,2":{"part":"elbow","rot":1},"1,3":{"part":"straight","rot":0},"1,4":{"part":"window","rot":0},"1,5":{"part":"straight","rot":0},"3,3":{"part":"filter","rot":0},"3,4":{"part":"split","rot":2},"3,5":{"part":"straight","rot":0},"4,4":{"part":"straight","rot":1},"5,4":{"part":"elbow","rot":0},"5,5":{"part":"straight","rot":0}}}
 ];
 return {parts,stages,missions};
})();
if(typeof module!=="undefined")module.exports=InventData;
