// Original, non-musical sound effects synthesized in the browser on explicit user controls.
(()=>{
 "use strict";
 let ctx=null,source=null,gain=null,muted=false;
 const clips={};
 function stop(){
  if(source){try{source.stop()}catch{}try{source.disconnect()}catch{}source=null}
  if(gain){try{gain.disconnect()}catch{}gain=null}
 }
 function make(name){
  if(clips[name])return clips[name];
  const sr=ctx.sampleRate,duration=name==="rain"?3:name==="birds"?5:1.8;
  const buffer=ctx.createBuffer(1,Math.ceil(sr*duration),sr),data=buffer.getChannelData(0);
  let low=0,last=0;
  for(let i=0;i<data.length;i++){
   const t=i/sr;
   if(name==="rain"){
    const w=Math.random()*2-1;
    low=.94*low+.06*w;last=.68*last+.32*w;
    const wave=.4*low+.20*last+.08*w;
    const seam=Math.min(1,t/.04,(duration-t)/.04);
    data[i]=wave*seam;
   }else if(name==="birds"){
    let x=0;
    for(const [start,len,hz,delta] of [[.35,.24,1350,750],[.7,.16,2000,-500],[2.1,.22,1600,550],[2.43,.19,1750,-600],[4,.22,1300,650]]){
     const u=t-start;if(u<0||u>len)continue;
     const phase=2*Math.PI*(hz*u+delta*u*u/(2*len)),env=Math.sin(Math.PI*u/len)**2;
     x+=.27*env*(Math.sin(phase)+.18*Math.sin(phase*2.06));
    }
    data[i]=x;
   }else if(name==="bell"){
    const attack=Math.min(1,t/.012);
    data[i]=attack*(.24*Math.sin(2*Math.PI*659*t)*Math.exp(-3.5*t)+.12*Math.sin(2*Math.PI*1129*t)*Math.exp(-5*t)+.07*Math.sin(2*Math.PI*1808*t)*Math.exp(-7*t));
   }
  }
  clips[name]=buffer;return buffer;
 }
 function play(name){
  stop();if(muted||!["rain","birds","bell"].includes(name))return;
  try{
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
   ctx=ctx||new C();if(ctx.state==="suspended")ctx.resume().catch(()=>{});
   source=ctx.createBufferSource();source.buffer=make(name);source.loop=name!=="bell";
   gain=ctx.createGain();gain.gain.value=name==="rain"?.33:.23;
   source.connect(gain);gain.connect(ctx.destination);source.start();
  }catch{stop()}
 }
 window.DirectorSound={play,stop,setMuted(value){muted=Boolean(value);if(muted)stop()}};
})();
