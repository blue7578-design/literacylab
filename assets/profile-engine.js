(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.LiteracyProfileEngine=factory();})(globalThis,function(){
"use strict";
const ROOT="literacy-playground-profiles-v1",ACTIVE="literacy-playground-active-v1",CLAIM="literacy-playground-legacy-claim-v1",PREFIX="literacy-playground-user-v1:";
const KEYS=["treasure","order","invention","case","festival","post","newspaper","rescue","market","theater","badges"].map(id=>"literacy-arcade-"+id+"-v1");
const normalize=value=>String(value??"").normalize("NFKC").trim().replace(/\s+/g," ");
const valid=value=>value.length>=1&&value.length<=16&&/^[\p{L}\p{N}\p{M} _-]+$/u.test(value);
const profileId=name=>encodeURIComponent(name.toLocaleLowerCase("ko-KR"));
function read(store,key,fallback){try{return JSON.parse(store.getItem(key)||"null")??fallback}catch{return fallback}}
function list(store){
 const profiles=read(store,ROOT,[]);if(!Array.isArray(profiles))return [];
 return profiles.filter(p=>p&&typeof p.name==="string"&&valid(p.name)&&p.id===profileId(p.name));
}
function active(store,session){try{const id=session.getItem(ACTIVE);return list(store).find(p=>p.id===id)||null}catch{return null}}
function key(id,original){return PREFIX+id+":"+original}
function isRecordKey(id,k){return typeof k==="string"&&KEYS.some(original=>key(id,original)===k)}
function hasLegacy(store){
 if(store.getItem(CLAIM))return false;
 return KEYS.some(k=>{const value=read(store,k,{});if(!value||typeof value!=="object")return false;return k.endsWith("badges-v1")?Object.keys(value.earned||{}).length>0||["days","pending","retries"].some(x=>Array.isArray(value[x])&&value[x].length):Object.values(value).some(n=>Number(n)>0)});
}
function select(store,session,value,importLegacy=false){
 const name=normalize(value);if(!valid(name))throw Error("닉네임은 한글·영문·숫자, 공백, -와 _를 사용해 1~16자로 입력해 주세요.");
 const id=profileId(name),profiles=list(store);let profile=profiles.find(p=>p.id===id);
 if(!profile){profile={id,name};profiles.push(profile);store.setItem(ROOT,JSON.stringify(profiles));}
 if(importLegacy&&hasLegacy(store)){
  // Copy only missing records; preserve both the unclaimed originals and any existing named record.
  for(const original of KEYS){const value=store.getItem(original),target=key(id,original);if(value!==null&&store.getItem(target)===null)store.setItem(target,value);}
  store.setItem(CLAIM,id);
 }
 session.setItem(ACTIVE,id);return profile;
}
function storageFor(store,id){return {
 getItem(original){if(!id||!KEYS.includes(original))return null;return store.getItem(key(id,original));},
 setItem(original,value){if(!id||!KEYS.includes(original))return;const target=key(id,original);
  // Preserve already completed missions if another tab completed a mission meanwhile.
  if(original!=="literacy-arcade-badges-v1"){const old=read(store,target,{});let next;try{next=JSON.parse(value)}catch{}if(next&&typeof next==="object"&&!Array.isArray(next)&&old&&typeof old==="object"){for(const [mission,stars] of Object.entries(old)){if(Number(stars)>Number(next[mission]||0))next[mission]=stars;}value=JSON.stringify(next);}}
  store.setItem(target,value);
 }
}}
return {ROOT,ACTIVE,CLAIM,KEYS,normalize,valid,profileId,list,active,key,isRecordKey,hasLegacy,select,storageFor};
});
