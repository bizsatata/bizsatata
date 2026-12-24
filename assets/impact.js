(()=>{
"use strict";
const body=document.body,stage=document.querySelector(".stage"),camera=document.querySelector(".camera"),beats=[...document.querySelectorAll("[data-scene]")],exhibits=[...document.querySelectorAll(".exhibit")],copy=document.querySelector(".cinema-caption"),contact=document.querySelector(".contact-copy"),nav=[...document.querySelectorAll("[data-jump]")],motion=document.querySelector(".motion-mode"),evidence=document.querySelector(".spatial-interaction"),dialog=document.querySelector(".evidence-dialog"),mq=matchMedia("(prefers-reduced-motion: reduce)");
if(!stage||!camera||beats.length!==6||exhibits.length!==6||!copy||!contact)return;
const labels=copy.querySelectorAll(".eyebrow,h2,.intro"),scenes=beats.map(e=>({title:e.querySelector("h1,h2").innerHTML,eyebrow:e.querySelector(".eyebrow").textContent,intro:e.querySelector(".intro,.scope")?.textContent||""}));
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},set=(el,k,v)=>el.style.setProperty(k,String(v)),timings=[0,5700,11900,18400,26100,33400];
let starts=[],current=0,target=0,raf=0,last=0,auto=false,started=0,expectedY=0,chapter=-1,timer=0,manual=false,px=0,py=0,tx=0,ty=0;
function measure(){starts=beats.map(e=>e.getBoundingClientRect().top+scrollY);target=position(scrollY)}
function position(y){let i=0;while(i<5&&y>=starts[i+1]-1)i++;return i===5?5:i+clamp((y-starts[i])/Math.max(1,starts[i+1]-starts[i]))}
function scrollAt(p){const i=Math.min(4,Math.floor(p));return starts[i]+(starts[i+1]-starts[i])*clamp(p-i)}
function atTime(t){let i=0;while(i<4&&t>=timings[i+1])i++;return i+clamp((t-timings[i])/(timings[i+1]-timings[i]))}
function schedule(){if(!raf)raf=requestAnimationFrame(tick)}
function stop(){clearTimeout(timer);auto=false;manual=true;body.dataset.filmAuto="false";motion?.setAttribute("aria-pressed","true");target=position(scrollY);schedule()}
function start(){if(manual||mq.matches||document.hidden||location.hash&&location.hash!=="#home"||position(scrollY)>.05)return;auto=true;started=performance.now();expectedY=scrollY;body.dataset.filmAuto="true";schedule()}
function scroll(){const y=scrollY;if(auto)return;target=position(y);schedule()}
function render(p){
 const i=Math.min(5,Math.floor(p)),f=p-i,move=i===5?0:ease((f-.49)/.50),travel=mq.matches?Math.round(p):i+move,idx=Math.round(travel),distance=1100;
 // This is a real CSS 3D scene: the exhibits are separated in Z and
 // a single perspective camera tracks through them. Size compensation
 // prevents the next artwork looking smaller than the opening shot.
 const perspective=innerWidth<=760?1100:1350;
 const base=Math.floor(travel),blend=travel-base;
 set(camera,"--z-camera",travel*distance+"px");
 // rotate around the active camera focus, not the origin of the full world
 set(camera,"--pitch",(mq.matches?0:py*1.15)+"deg");set(camera,"--yaw",(mq.matches?0:px*1.7)+"deg");
 exhibits.forEach((e,j)=>{
  const active=j===base||(j===base+1&&blend>.001);
  e.classList.toggle("is-present",active);
  if(!active)return;
  const dz=(travel-j)*distance;
  // Keep plane away from the near clip, preserve equal perceived image scale.
  const actual=Math.max(-1100,Math.min(650,dz)),localZ=-travel*distance+actual;
  set(e,"--scene-z",localZ+"px");
  set(e,"--scene-x",mq.matches?"0px":((j-travel)*22+px*11)+"px");
  set(e,"--scene-yaw",mq.matches?"0deg":((j-travel)*3)+"deg");
  set(e,"--depth-scale",Math.max(.48,Math.min(1.85,1-actual/perspective))*(1+.022*Math.sin(Math.PI*f)));
  set(e,"--art-alpha",j===base?1-blend:1);
 });
 if(chapter!==idx){chapter=idx;body.dataset.chapter=String(idx);copy.dataset.current=String(idx);labels[0].textContent=scenes[idx].eyebrow;labels[1].innerHTML=scenes[idx].title;labels[2].textContent=scenes[idx].intro;nav.forEach((a,k)=>k===idx?a.setAttribute("aria-current","step"):a.removeAttribute("aria-current"));evidence.hidden=!(idx===3||idx===4);}
 const form=ease((p-4.78)/.12);body.dataset.final=String(p>=4.90);set(copy,"--copy-opacity",(1-.14*Math.sin(Math.PI*move))*(1-form));set(body,"--progress",travel/5);set(contact,"--form-opacity",form);
 set(evidence,"--pointer-card-x",mq.matches?"0px":px*-9+"px");set(evidence,"--pointer-card-y",mq.matches?"0px":py*-5+"px");
}
function tick(now){raf=0;const dt=last?Math.min(64,now-last):16;last=now;
 if(auto){const elapsed=Math.min(now-started,timings[5]),p=atTime(elapsed);expectedY=scrollAt(p);scrollTo({top:expectedY,behavior:"instant"});target=p;if(elapsed===timings[5]){auto=false;target=5;body.dataset.filmAuto="false"}}
 current=auto||mq.matches?target:current+(target-current)*(1-Math.exp(-dt/58));if(Math.abs(current-target)<.001)current=target;
 px=px+(tx-px)*.16;py=py+(ty-py)*.16;if(Math.abs(tx-px)<.005)px=tx;if(Math.abs(ty-py)<.005)py=ty;
 render(current);
 if(auto||current!==target||px!==tx||py!==ty)schedule();else last=0;
}
body.classList.add("spatial-ready");measure();current=target;render(current);
addEventListener("scroll",scroll,{passive:true});addEventListener("resize",()=>{measure();schedule()});addEventListener("pointerdown",stop,{passive:true});addEventListener("wheel",stop,{passive:true});addEventListener("touchstart",stop,{passive:true});addEventListener("keydown",e=>{if(["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," ","Escape","Tab"].includes(e.key))stop()});
addEventListener("pointermove",e=>{if(mq.matches||e.pointerType==="touch")return;tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;schedule()},{passive:true});document.addEventListener("pointerleave",()=>{tx=ty=0;schedule()});
document.addEventListener("focusin",e=>{if(e.target.closest("a,button,input,textarea"))stop()});document.addEventListener("click",e=>{if(e.target.closest("a,button,input,textarea"))stop()});
motion?.addEventListener("click",stop);
let opener=null;
for(const button of document.querySelectorAll(".sample-trigger,.evidence-object"))button.addEventListener("click",()=>{stop();opener=button;dialog.showModal();dialog.querySelector(".close-sample").focus()});
dialog?.querySelector(".close-sample")?.addEventListener("click",()=>dialog.close());
dialog?.querySelector(".sample-enquire")?.addEventListener("click",()=>dialog.close());
dialog?.addEventListener("close",()=>{if(opener&&opener.isConnected&&!opener.closest("[hidden]"))opener.focus({preventScroll:true});opener=null});
mq.addEventListener?.("change",()=>{stop();tx=ty=0;current=target;render(current)});document.addEventListener("visibilitychange",()=>{if(document.hidden){if(auto)stop();else clearTimeout(timer)}else if(!manual&&!auto&&!mq.matches&&position(scrollY)<.05){clearTimeout(timer);timer=setTimeout(start,1000)}});
if(!mq.matches&&!document.hidden&&(!location.hash||location.hash==="#home"))timer=setTimeout(start,1000);
})();
