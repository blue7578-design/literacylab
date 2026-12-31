(()=>{
"use strict";
const E=window.LiteracyProfileEngine;if(!E)return;
let store,session,ready=false,profile=null;
try{store=window.localStorage;session=window.sessionStorage;const probe="literacy-playground-storage-check";store.setItem(probe,"1");store.removeItem(probe);session.setItem(probe,"1");session.removeItem(probe);profile=E.active(store,session);ready=true;}catch{}
const home=/\/(?:index\.html)?$/.test(location.pathname);
const noStorage={getItem(){return null},setItem(){}};
const storage=ready?E.storageFor(store,profile?.id):noStorage;
window.LiteracyProfile={name:profile?.name||"",storage,isRecordKey:key=>Boolean(profile&&E.isRecordKey(profile.id,key))};
if(!home&&!profile){location.replace("./index.html?nickname=1");return;}
function init(){
 if(!home)return;
 const trigger=document.getElementById("literacy-profile-button");if(trigger){trigger.textContent=profile?profile.name:"닉네임";trigger.title=profile?"닉네임 바꾸기":"닉네임 입력";trigger.setAttribute("aria-label",profile?profile.name+" · 닉네임 바꾸기":"닉네임 입력");}
 const modal=document.createElement("dialog");modal.id="literacy-profile-dialog";modal.className="lr-dialog lp-dialog";modal.setAttribute("aria-labelledby","lp-heading");
 modal.innerHTML='<header class="lr-header"><div><h2 id="lp-heading">누가 놀이할까요?</h2><p>닉네임마다 미션과 배지가 따로 저장돼요.</p></div>'+(profile?'<button type="button" class="lr-close" aria-label="닫기" id="lp-close">×</button>':'')+'</header><div class="lp-content"><div id="lp-saved" class="lp-saved" hidden><h3>이 기기에서 사용한 닉네임</h3><div id="lp-list" class="lp-list"></div></div><form id="lp-form" novalidate><label for="lp-name">닉네임</label><div class="lp-entry"><input id="lp-name" name="nickname" type="text" maxlength="16" autocomplete="off" autocapitalize="off" enterkeyhint="go" placeholder="예: 책읽는토끼" required><button type="submit" class="lp-primary">놀이 시작</button></div><p class="lp-help">실명 대신 나만의 별명을 사용해요.</p><label id="lp-import" class="lp-import" hidden><input type="checkbox" id="lp-legacy">이 기기의 기존 미션·배지 기록 가져오기</label><p id="lp-error" role="status" aria-live="polite"></p></form></div>';
 document.body.append(modal);
 const input=modal.querySelector("#lp-name"),err=modal.querySelector("#lp-error"),legacy=modal.querySelector("#lp-legacy");
 function choose(name){
  err.textContent="";if(!ready){err.textContent="기록을 저장할 수 없어요. 브라우저의 저장 공간 사용을 허용해 주세요.";return}
  try{const next=E.select(store,session,name,legacy.checked);if(profile?.id===next.id&&!legacy.checked){modal.close();return}location.replace("./index.html");}
  catch(e){err.textContent=e instanceof Error?e.message:"닉네임을 저장하지 못했어요. 다시 시도해 주세요.";input.focus();}
 }
 function open(){
  if(!modal.open){err.textContent="";input.value="";legacy.checked=false;
   if(!ready){err.textContent="기록을 저장할 수 없어요. 브라우저의 저장 공간 사용을 허용해 주세요."}
   const profiles=ready?E.list(store):[],list=modal.querySelector("#lp-list");list.replaceChildren();
   for(const p of profiles){const b=document.createElement("button");b.type="button";b.className="lp-saved-item";b.textContent=p.name;if(profile?.id===p.id){b.classList.add("lp-current");b.setAttribute("aria-label",p.name+" · 현재 닉네임")}b.addEventListener("click",()=>choose(p.name));list.append(b);}
   modal.querySelector("#lp-saved").hidden=!profiles.length;
   modal.querySelector("#lp-import").hidden=!ready||!E.hasLegacy(store);
   modal.showModal();if(!profiles.length||!profile)input.focus();
  }
 }
 modal.querySelector("#lp-form").addEventListener("submit",e=>{e.preventDefault();choose(input.value)});
 modal.querySelector("#lp-close")?.addEventListener("click",()=>modal.close());
 modal.addEventListener("cancel",e=>{if(!profile)e.preventDefault()});
 trigger?.addEventListener("click",open);
 if(!profile)open();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
