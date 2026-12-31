export const GOAL_Z=-16, POST=3.66, BAR=2.44, R=.11;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const length=(x,z)=>Math.hypot(x,z);
export function normalized(x,z){let n=length(x,z);return n?{x:x/n,z:z/n}:{x:0,z:0}}
export function ballContact(ball, previous, colliders){
 // Swept sphere intersection against visible, bone-linked collision spheres.
 let best=null, earliest=2;
 const dx=ball.x-previous.x,dy=ball.y-previous.y,dz=ball.z-previous.z;
 const a=dx*dx+dy*dy+dz*dz;
 for(const c of colliders){let x=previous.x-c.x,y=previous.y-c.y,z=previous.z-c.z,r=R+c.r;
 let cc=x*x+y*y+z*z-r*r,bb=2*(x*dx+y*dy+z*dz);
 let t=cc<=0?0: a>1e-9?(-bb-Math.sqrt(Math.max(0,bb*bb-4*a*cc)))/(2*a):2;
 if(cc>0&&(bb*bb-4*a*cc<0||t<0||t>1))continue;
 if(t<earliest){earliest=t;best=c}}
 return best?{collider:best,t:earliest}:null
}
export function goalCrossing(previous,ball){
 if(previous.z>=GOAL_Z-R&&ball.z<GOAL_Z-R){
  const t=(GOAL_Z-R-previous.z)/(ball.z-previous.z),x=previous.x+(ball.x-previous.x)*t,y=previous.y+(ball.y-previous.y)*t;
  return Math.abs(x)<POST-R&&y>R-.001&&y<BAR-R?'goal':'wide'
 }return null
}
export function separatePlayers(p,k,min=.78){
 let dx=p.x-k.x,dz=p.z-k.z,d=length(dx,dz);
 if(d<min){if(d<.001){dx=0;dz=1;d=1}p.x=k.x+dx/d*min;p.z=k.z+dz/d*min;return true}return false
}
export class Drill{
 constructor(){this.goals=0;this.saves=0;this.misses=0;this.attempts=0;this.reset()}
 reset(){this.player={x:0,z:3,vx:0,vz:0,angle:Math.PI,state:'idle',kick:0};this.keeper={x:0,z:-14.3,vx:0,vz:0,angle:0,state:'idle',dive:0,diveDir:0,react:0};this.ball={x:0,y:R,z:2.4,vx:0,vy:0,vz:0};this.mode='dribble';this.result='';this.elapsed=0;this.resultTime=0;this.kickPending=null;this.touchTime=0;this.contactTime=0;this.lastShot=false;this.lastSave=false;this.keeperTouched=false;this.saveTime=0}
 requestShot(aim=0,power=.65){if(this.mode==='result'||this.player.kick>0||this.mode!=='dribble')return false;
 const p=this.player,b=this.ball;if(Math.hypot(p.x-b.x,p.z-b.z)>1.2||b.y>.65)return false;
 this.kickPending={aim:clamp(aim,-1,1),power:clamp(power,.15,1),delay:.23};p.angle=Math.atan2(aim*(POST-.24)-p.x,GOAL_Z-p.z);p.kick=.74;p.state='shoot';return true}
 fire(){const b=this.ball,s=this.kickPending;this.kickPending=null;if(!s)return;
 const tx=s.aim*(POST-.24),ty=.42+s.power*1.48,dx=tx-b.x,dz=GOAL_Z-b.z;let distance=length(dx,dz),v=16+s.power*14,flight=distance/v;
 b.vx=dx/distance*v;b.vz=dz/distance*v;b.vy=(ty-b.y+4.905*flight*flight)/flight;
 this.mode='shot';this.attempts++;this.lastShot=true;this.keeperTouched=false;this.keeper.react=.18;this.contactTime=.02;
 }
 finish(result){if(this.mode==='result')return;this.mode='result';this.result=result;this.resultTime=0;if(result==='GOAL')this.goals++;else if(result==='SAVED')this.saves++;else this.misses++}
 step(dt,input,colliders=[]){let p=this.player,k=this.keeper,b=this.ball;this.elapsed+=dt;if(this.mode==='result'){this.resultTime+=dt;return}
 p.kick=Math.max(0,p.kick-dt);this.contactTime=Math.max(0,this.contactTime-dt);this.touchTime=Math.max(0,this.touchTime-dt);
 let m=normalized(input.x||0,input.z||0),strength=clamp(length(input.x||0,input.z||0),0,1),speed=(input.sprint?6.0:4.1)*strength*(p.kick>0?.15:1);
 const wantedX=m.x*speed,wantedZ=m.z*speed,a=1-Math.exp(-dt*9);p.vx+=(wantedX-p.vx)*a;p.vz+=(wantedZ-p.vz)*a;p.x=clamp(p.x+p.vx*dt,-13,13);p.z=clamp(p.z+p.vz*dt,GOAL_Z+.38,11);
 if(strength>.12&&p.kick<=0){let angle=Math.atan2(p.vx,p.vz),diff=Math.atan2(Math.sin(angle-p.angle),Math.cos(angle-p.angle));p.angle+=diff*Math.min(1,dt*13)}
 if(p.kick>0)p.state='shoot';else if(length(p.vx,p.vz)>.45)p.state=input.sprint?'sprint':'dribble';else p.state='idle';
 if(this.kickPending){this.kickPending.delay-=dt;if(this.kickPending.delay<=0)this.fire()}
 // Keeper advances to narrow the angle and recovers to the goal line.
 let distanceToGoal=Math.max(0,b.z-GOAL_Z),targetZ=GOAL_Z+clamp(1.35+(14-distanceToGoal)*.19,1.25,4.5);
 let targetX=clamp(b.x*.58,-3.05,3.05);
 if(this.mode==='shot'&&b.vz<-2){k.react-=dt;const eta=(k.z-b.z)/b.vz,projected=b.x+b.vx*Math.max(0,eta);targetZ=GOAL_Z+1.40;targetX=clamp(projected,-3.35,3.35);
 if(k.react<=0&&eta>=0&&eta<.72&&Math.abs(projected-k.x)>.50&&!k.dive&&k.state!=='diveLeft'&&k.state!=='diveRight'){k.dive=.94;k.diveDir=Math.sign(projected-k.x);k.state=k.diveDir>0?'diveRight':'diveLeft'}}
 if(k.dive>0){let phase=1-k.dive/.94;k.vx=k.diveDir*4.7*Math.sin(Math.PI*clamp(phase,0,1));k.x=clamp(k.x+k.vx*dt,-4.1,4.1);k.dive=Math.max(0,k.dive-dt);if(k.dive===0){k.state='idle';k.vx=0}}
 else{let max=this.mode==='shot'&&k.react>0?0:3.5,delta=normalized(targetX-k.x,targetZ-k.z),d=length(targetX-k.x,targetZ-k.z),v=Math.min(max,d*5);k.vx=delta.x*v;k.vz=delta.z*v;k.x+=k.vx*dt;k.z+=k.vz*dt;k.state=v>.5?'jog':'idle';k.angle=Math.atan2(b.x-k.x,b.z-k.z)}
 separatePlayers(p,k);
 if(this.mode==='dribble'&&!this.kickPending){let dx=b.x-p.x,dz=b.z-p.z,d=length(dx,dz);
 // Discrete foot taps transfer momentum. Ball remains a separate physical object.
 if(d<.96&&b.y<.23&&this.touchTime<=0&&strength>.12){let facing={x:Math.sin(p.angle),z:Math.cos(p.angle)},desired={x:p.x+facing.x*.75,z:p.z+facing.z*.75};b.vx=(desired.x-b.x)*6+p.vx*.75;b.vz=(desired.z-b.z)*6+p.vz*.75;b.vy=.12;this.touchTime=input.sprint?.12:.16}
 if(d<.32){let n=normalized(dx,dz);b.x=p.x+n.x*.32;b.z=p.z+n.z*.32}
 }
 const prev={x:b.x,y:b.y,z:b.z};
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
 b.vy-=9.81*dt;if(b.y<R){b.y=R;b.vy=Math.abs(b.vy)>.8?-b.vy*.42:0;let f=Math.exp(-(this.mode==='dribble'?3.5:1.1)*dt);b.vx*=f;b.vz*=f}
 // Explicit posts and crossbar are solid collision geometry.
 for(let x of [-POST,POST])if(Math.hypot(b.x-x,b.z-GOAL_Z)<R+.065&&b.y<BAR+.08){b.vx*=-.7;b.vz=Math.abs(b.vz)*.55;b.z=GOAL_Z+R+.07;this.keeperTouched=false}
 if(Math.hypot(b.y-BAR,b.z-GOAL_Z)<R+.065&&Math.abs(b.x)<POST+.1){b.vy*=-.55;b.vz=Math.abs(b.vz)*.5;b.z=GOAL_Z+R+.07}
 if(this.contactTime===0){let hit=ballContact(b,prev,colliders);if(hit){let c=hit.collider;let nx=b.x-c.x,ny=b.y-c.y,nz=b.z-c.z,n=Math.hypot(nx,ny,nz)||1;nx/=n;ny/=n;nz/=n;let dot=b.vx*nx+b.vy*ny+b.vz*nz;
 if(dot<0||this.mode==='dribble'){let oldSpeed=Math.hypot(b.vx,b.vy,b.vz);b.x=c.x+nx*(c.r+R+.015);b.y=Math.max(R,c.y+ny*(c.r+R+.015));b.z=c.z+nz*(c.r+R+.015);b.vx=(b.vx-1.6*dot*nx)*.55;b.vy=(b.vy-1.6*dot*ny)*.55;b.vz=(b.vz-1.6*dot*nz)*.55;this.contactTime=.10;
 if(this.mode==='shot'&&oldSpeed>2){this.keeperTouched=true;this.lastSave=true;this.saveTime=0}else if(this.mode==='dribble'){this.touchTime=.22}}
 }}
 const crossing=goalCrossing(prev,b);if(crossing)this.finish(crossing==='goal'?'GOAL':this.keeperTouched?'SAVED':'WIDE');
 if(this.keeperTouched){this.saveTime+=dt;if(this.saveTime>.65&&b.vz>=0)this.finish('SAVED')}
 if(Math.abs(b.x)>15||b.z>12||b.z<GOAL_Z-4)this.finish(this.keeperTouched?'SAVED':'WIDE');
 if(this.mode==='shot'&&Math.hypot(b.vx,b.vy,b.vz)<.55&&b.y<=R+.02)this.finish(this.keeperTouched?'SAVED':'WIDE');
 if(this.mode==='dribble'&&length(p.x-b.x,p.z-b.z)>3&&length(b.vx,b.vz)<.35){/* retrieve the loose ball by walking into it */}
 }
}
