import {Drill,GOAL_Z,POST,clamp} from './lab-physics.js';
import {LabView} from './lab-render.js';
const $=s=>document.querySelector(s);
const drill=new Drill();let view,enabled=false,last=performance.now(),acc=0,joy=null,shootId=null,charge=0,charging=false,aim=0,shootStartX=0,shootAim=0,sprint=false,keys=new Set(),input={x:0,z:0},shown=false,noticeTimer=0;
const showNotice=(text)=>{$('#feedback').textContent=text;noticeTimer=1.1};
try{view=new LabView($('#scene'));await view.load();$('#loading').hidden=true;enabled=true;$('#gpu').textContent='WEBGL 2 · SKINNED MESH';}catch(e){console.error(e);$('#load-text').textContent='This prototype needs WebGL 2 and a compatible GPU. Try Safari on your iPhone or a hardware-accelerated browser.';$('.loadbar').style.display='none';let a=document.createElement('a');a.href='/';a.textContent='Return to Football 90';a.style.color='#e6f65b';$('#loading').append(a);throw e}
function doReset(){drill.reset();charge=0;charging=false;aim=0;shown=false;$('#result').hidden=true;$('#feedback').textContent='';$('#power-fill').style.width='0%';}
$('#reset').onclick=doReset;$('#again').onclick=doReset;$('#cam').onclick=()=>{view.cameraMode=(view.cameraMode+1)%2;showNotice(view.cameraMode?'Broadcast camera':'Follow camera')};
function beginShot(){if(!enabled||drill.mode==='result'||charging)return;charging=true;charge=.12;}
function releaseShot(){if(!charging)return;charging=false;if(!drill.requestShot(aim,charge)){showNotice('Move closer to the ball')}charge=0;}
const joystick=$('#joystick'),stick=$('#stick');function joyMove(e){let r=joystick.getBoundingClientRect(),x=(e.clientX-r.left-r.width*.5)/(r.width*.35),z=(e.clientY-r.top-r.height*.5)/(r.height*.35),d=Math.max(1,Math.hypot(x,z));input.x=x/d;input.z=z/d;stick.style.transform='translate(calc(-50% + '+input.x*r.width*.29+'px),calc(-50% + '+input.z*r.height*.29+'px))'}
joystick.onpointerdown=e=>{e.preventDefault();joy=e.pointerId;joystick.setPointerCapture(joy);joyMove(e)};joystick.onpointermove=e=>{if(e.pointerId===joy)joyMove(e)};joystick.onpointerup=joystick.onpointercancel=()=>{joy=null;input.x=input.z=0;stick.style.transform='translate(-50%,-50%)'};
let shoot=$('#shoot');shoot.onpointerdown=e=>{e.preventDefault();shootId=e.pointerId;shoot.setPointerCapture(shootId);shootStartX=e.clientX;shootAim=aim;beginShot()};shoot.onpointermove=e=>{if(shootId===e.pointerId)aim=clamp(shootAim+(e.clientX-shootStartX)/44,-1,1)};shoot.onpointerup=e=>{if(shootId===e.pointerId){shootId=null;releaseShot()}};shoot.onpointercancel=()=>{shootId=null;charging=false;charge=0};
let sp=$('#sprint');sp.onpointerdown=e=>{e.preventDefault();sp.setPointerCapture(e.pointerId);sprint=true;sp.classList.add('active')};sp.onpointerup=sp.onpointercancel=()=>{sprint=false;sp.classList.remove('active')};
window.addEventListener('keydown',e=>{let key=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key))e.preventDefault();keys.add(key);if(!e.repeat&&key===' ')beginShot();if(!e.repeat&&key==='r')doReset();if(!e.repeat&&key==='c')$('#cam').click()});window.addEventListener('keyup',e=>{let key=e.key.toLowerCase();keys.delete(key);if(key===' ')releaseShot()});window.addEventListener('blur',()=>{keys.clear();input.x=input.z=0;sprint=false;charging=false;joy=null;shootId=null;charge=0});
function loop(now){requestAnimationFrame(loop);let dt=Math.min(.05,(now-last)/1000);last=now;if(!enabled)return;let x=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),z=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);if(charging)charge=clamp(charge+dt*1.38,.12,1);if(keys.has('q'))aim=clamp(aim-dt*1.6,-1,1);if(keys.has('e'))aim=clamp(aim+dt*1.6,-1,1);
 $('#power-fill').style.width=(charge*100)+'%';
 // Use the visible skeleton pose as the collision state each frame.
 let colliders=view.colliders();acc+=dt;while(acc>=1/120){drill.step(1/120,{x:joy!=null?input.x:x,z:joy!=null?input.z:z,sprint:sprint||keys.has('shift')},colliders);acc-=1/120;}
 view.draw(drill,dt,aim,charging);$('#goals').textContent=drill.goals;$('#saves').textContent=drill.saves;$('#attempts').textContent=drill.attempts;
 if(drill.mode==='result'&&!shown&&drill.resultTime>.6){shown=true;$('#result-title').textContent=drill.result;$('#result-sub').textContent=drill.result==='GOAL'?'The ball crossed the goal line.':drill.result==='SAVED'?'The ball physically contacted the goalkeeper.':'The ball missed the goal.';$('#result').hidden=false;}
 if(noticeTimer>0){noticeTimer-=dt;if(noticeTimer<=0)$('#feedback').textContent=''}
}
view.draw(drill,.016,0,false);requestAnimationFrame(loop);
