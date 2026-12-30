import {U,B,S,UP,STAGES,clamp} from './catalog.js';
export const STEP=.05, CAP=150;
export const canHit=(source,target)=>source.targets.includes(target.layer);
const base=(hp,money)=>({hp,max:hp,money,levels:Array(6).fill(0),mounts:[],queue:[],stun:0});
export class Battle {
 constructor({stage=0,difficulty=0,mode='campaign',skills=[],seed=731}={}){
  this.stage=clamp(stage,0,11);this.difficulty=clamp(difficulty,0,2);this.mode=mode;this.skills=Array.from({length:9},(_,i)=>skills[i]||0);this.spec=STAGES[this.stage];this.width=this.spec.span;this.seed=seed>>>0;this.time=0;this.status='playing';this.player=base(1900*(1+this.skills[7]*.1),210+this.skills[0]*60);this.enemy=base(this.spec.base*(1+this.difficulty*.24),100);this.units=[];this.projectiles=[];this.events=[];this.mines=[];this.raids=[];this.cooldowns=Array(5).fill(0);this.score=0;this.kills=0;this.damage=0;this.spawned=0;this.wave=1;this.fire=false;this.aim=590;this.auto=false;this.retreat=false;this.shield=false;this.bossSpawned=false;this.bossKilled=false;this.nextId=1;this.enemyClock=0;this.autoClock=0;this.beacon=0;this.beaconX=this.width*.47;this.current=0;this.player.mounts.push(this.mount(0,0),this.mount(1,0));this.enemy.mounts.push(this.mount(2,1));if(mode==='boss'){this.enemy.hp=this.enemy.max*.25;this.boss();}
 }
 rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 side(n){return n?this.enemy:this.player}
 maxCash(n=0){return 2400+this.side(n).levels[4]*900}
 income(n=0){const b=this.side(n),bonus=this.beacon===(n? -1:1)?7:0;return n?(10+this.stage*2+this.difficulty*4+this.wave*1.4+bonus):(17+bonus)*(1+b.levels[0]*.18+this.skills[5]*.075)}
 emit(type,x,extra={}){this.events.push({type,x,...extra});if(this.events.length>240)this.events.shift()}
 queue(id,count=1,n=0){const u=U[id],b=this.side(n);if(!u||this.status!=='playing')return false; count=clamp(Math.floor(count)||1,1,10);if(b.queue.length+count>10||b.money<u.cost*count)return false;b.money-=u.cost*count;for(let i=0;i<count;i++)b.queue.push({id,time:u.build});this.emit('click',this.home(n));return true}
 home(n){return n?this.width-125:125}
 spawn(id,n=0,boss=false){if(this.units.length>=CAP&&!boss)return null;const data=boss?this.spec.boss:U[id];if(!data)return null;const m=n?1+this.difficulty*.13+this.stage*.025:1+this.skills[1]*.075;const u={...data,id:this.nextId++,kind:id,side:n,x:this.home(n)+(n?-45:45)+(this.rand()-.5)*38,hp:data.hp*m,max:data.hp*m,damage:data.damage*(n?1+this.difficulty*.10:1+this.skills[2]*.065),cd:.35,stun:0,flash:0,boss,build:0,carrier:8};this.units.push(u);if(!n)this.spawned++;this.emit('spawn',u.x,{layer:u.layer});return u}
 mount(id,n){const data=B[id];return {...data,kind:id,id:this.nextId++,side:n,x:this.home(n)+(n?-25:25),max:data.hp,hp:data.hp,cd:0,stun:0,build:0,layer:'surface'}}
 slots(n){return 2+this.side(n).levels[5]+this.side(n).mounts.filter(x=>x.fort&&x.hp>0).length*2+4}
 build(id){const d=B[id],b=this.player;if(!d||b.money<d.cost||b.mounts.length>=this.slots(0)||this.status!=='playing')return false;b.money-=d.cost;const m=this.mount(id,0);m.build=d.fort?10:5;b.mounts.push(m);this.emit('click',m.x);return true}
 sell(uid){const b=this.player,i=b.mounts.findIndex(x=>x.id===uid);if(i<0)return false;const m=b.mounts.splice(i,1)[0];b.money=Math.min(this.maxCash(),b.money+Math.floor(m.cost*.45));if(m.fort&&!m.build){b.max-=m.hp>0?400:0;b.hp=Math.min(b.hp,b.max)}return true}
 upgrade(i){const b=this.player,u=UP[i];if(!u||b.levels[i]>=8||this.status!=='playing')return false;const cost=this.upCost(i);if(b.money<cost)return false;b.money-=cost;b.levels[i]++;if(i===5){b.max+=260;b.hp+=260}this.emit('click',this.home(0));return true}
 upCost(i){return Math.round(UP[i].cost*1.37**this.player.levels[i])}
 boss(){if(this.bossSpawned)return;this.bossSpawned=true;this.shield=true;this.spawn(-1,1,true);this.emit('boss',this.home(1))}
 aimBy(delta){this.aim=clamp(this.aim+delta,200,this.width-170)}
 special(i){const d=S[i];if(!d||this.cooldowns[i]>0||this.player.money<d.cost||this.status!=='playing')return false;this.player.money-=d.cost;this.cooldowns[i]=d.cd*(1-this.skills[8]*.06);
 if(i===0)this.raids.push({x:180,ttl:8,timer:0});
 if(i===1){for(const a of [...this.units,...this.enemy.mounts])if(a.side===1)a.stun=8;this.enemy.stun=8;this.emit('emp',this.beaconX)}
 if(i===2)for(let j=0;j<5;j++)this.mines.push({x:this.aim+(j-2)*85,ttl:45});
 if(i===3){for(const a of this.units)if(a.side&&a.layer==='air'){a.hp-=220;this.emit('laser',a.x,{layer:a.layer})}}
 if(i===4){this.blast(this.aim,350,580,-1,['surface','sub','air']);this.emit('nuke',this.aim)}
 this.emit('special',this.aim,{i});return true}
 blast(x,r,dmg,side,targets=['surface']){for(const a of [...this.units,...this.player.mounts,...this.enemy.mounts])if(a.hp>0&&a.side!==side&&targets.includes(a.layer)&&Math.abs(a.x-x)<r){a.hp-=dmg*(1-Math.abs(a.x-x)/r*.65);a.flash=.15;this.emit('impact',a.x,{layer:a.layer})}
 for(let n=0;n<2;n++)if(n!==side&&Math.abs(this.home(n)-x)<r)this.hitBase(n,dmg*(1-Math.abs(this.home(n)-x)/r*.65))}
 hitBase(n,d){if(n&&this.shield)return false;const b=this.side(n);b.hp=Math.max(0,b.hp-d);if(n)this.damage+=d;return true}
 target(a,all){let t=null,dist=a.range;for(const b of all){if(a.side===b.side||b.hp<=0||b.build>0||!canHit(a,b))continue;const d=Math.abs(a.x-b.x);if(d<=dist){dist=d;t=b}}return t}
 shoot(a,t){const to=t.x,d=Math.abs(a.x-to);this.projectiles.push({x:a.x,to,origin:a.x,t:0,life:clamp(d/(a.weapon==='gun'||a.weapon==='flak'?900:390),.07,2),side:a.side,weapon:a.weapon,layer:t.layer||'surface',from:a.layer||'surface',damage:a.damage,target:t.id,base:t.base??null,splash:['bomb','shell','depth'].includes(a.weapon)?(a.weapon==='bomb'?90:55):0});this.emit('shot',a.x,{weapon:a.weapon,layer:a.layer})}
 ai(n){const b=this.side(n),opp=this.units.filter(x=>x.side!==n),subs=opp.filter(x=>x.layer==='sub').length,air=opp.filter(x=>x.layer==='air').length;let pool=subs>2?[1,5,8,2]:air>2?[4,7,9,10]:[0,1,2,3,4,5,6,7];if((n?this.stage:4)+this.wave>5)pool=pool.concat([10,11,12,13,14]);const id=pool[Math.floor(this.rand()*pool.length)];if(b.money>=U[id].cost)this.queue(id,1,n);else if(b.money>=U[0].cost&&b.queue.length===0&&!(n===0&&b.money>150))this.queue(0,1,n)}
 step(dt=STEP){if(this.status!=='playing')return;dt=clamp(dt,0,.2);this.time+=dt;this.wave=1+Math.floor(this.time/32);this.current=Math.sin(this.time*.045+this.stage)*this.spec.tide*12;
 const near=this.units.filter(a=>a.layer!=='air'&&Math.abs(a.x-this.beaconX)<155&&a.hp>0);const control=near.reduce((n,a)=>n+(a.side?-1:1),0);if(control)this.beacon=control>0?1:-1;
 for(let n=0;n<2;n++){const b=this.side(n);b.money=Math.min(this.maxCash(n),b.money+this.income(n)*dt);b.stun=Math.max(0,b.stun-dt);if(!n)b.hp=Math.min(b.max,b.hp+(.35+b.levels[3]*.85)*dt);if(b.queue.length&&!b.stun){const q=b.queue[0];q.time-=dt*(1+b.levels[2]*.14+(n?0:this.skills[6]*.075));if(q.time<=0&&this.units.length<CAP){this.spawn(q.id,n);b.queue.shift()}}}
 this.enemyClock-=dt;if(this.enemyClock<=0&&!this.enemy.stun){this.ai(1);this.enemyClock=Math.max(.9,4.2-this.stage*.19-this.difficulty*.65-this.wave*.12)}
 this.autoClock-=dt;if(this.auto&&this.autoClock<=0){this.ai(0);this.autoClock=1.6}
 if(this.mode!=='survival'&&!this.bossSpawned&&this.enemy.hp<=this.enemy.max*.25)this.boss();
 if(this.mode==='survival'&&this.wave%5===0&&this.lastSurvivalBoss!==this.wave){this.lastSurvivalBoss=this.wave;this.spawn(-1,1,true)}
 for(let i=0;i<5;i++)this.cooldowns[i]=Math.max(0,this.cooldowns[i]-dt);
 const all=[...this.units,...this.player.mounts,...this.enemy.mounts];
 for(const a of this.units){if(a.hp<=0)continue;a.flash=Math.max(0,a.flash-dt);a.stun=Math.max(0,a.stun-dt);if(a.stun)continue;a.cd-=dt;
 const t=this.target(a,all);let target=t;const enemyHome=this.home(1-a.side);if(!target&&Math.abs(a.x-enemyHome)<a.range&&a.targets.includes('surface'))target={id:-1,x:enemyHome,base:1-a.side,layer:'surface'};
 const direction=a.side?-1:1;const goal=!a.side&&this.retreat?this.home(0)+175:enemyHome;
 if((!target||(!a.side&&this.retreat&&a.x>goal+20)||a.boss&&a.x>this.width-480)&&Math.abs(a.x-goal)>25)a.x=clamp(a.x+Math.sign(goal-a.x)*(a.speed+direction*this.current*(a.layer==='air'?0:1))*dt,130,this.width-130);
 if(target&&a.cd<=0){this.shoot(a,target);a.cd=a.reload}
 if(a.kind===14){a.carrier-=dt;if(a.carrier<=0&&this.units.length<CAP){const child=this.spawn(3,a.side);if(child)child.x=a.x;a.carrier=13}}
 }
 for(const a of [...this.player.mounts,...this.enemy.mounts]){if(a.hp<=0)continue;if(a.build>0){a.build-=dt;if(a.build<=0&&a.fort){const b=this.side(a.side);b.max+=400;b.hp+=400}continue}a.stun=Math.max(0,a.stun-dt);if(a.stun||a.fort)continue;a.cd-=dt;if(a.cd>0)continue;
 if(a.manual){if(!this.fire)continue;this.projectiles.push({x:a.x,origin:a.x,to:clamp(this.aim,a.x+70,a.x+a.range),t:0,life:1.35,side:0,weapon:'shell',from:'surface',layer:'surface',damage:a.damage*(1+this.skills[3]*.08),target:-1,base:null,splash:100});this.emit('shot',a.x,{weapon:'shell'})}
 else{const t=this.target(a,all);if(!t)continue;this.shoot({...a,damage:a.damage*(a.side?1:1+this.skills[3]*.08)},t)}a.cd=a.reload*(a.side?1:1-this.skills[4]*.06)}
 for(const p of this.projectiles){p.t+=dt;p.x=p.origin+(p.to-p.origin)*clamp(p.t/p.life,0,1);if(p.t>=p.life){const t=all.find(a=>a.id===p.target);if(p.splash)this.blast(p.to,p.splash,p.damage,p.side,p.weapon==='depth'||p.weapon==='bomb'?['surface','sub']:['surface']);else if(p.base!==null)this.hitBase(p.base,p.damage);else if(t&&t.hp>0){t.hp-=p.damage;t.flash=.12;this.emit('impact',t.x,{layer:t.layer})}this.emit('impact',p.to,{layer:p.layer,weapon:p.weapon})}}
 this.projectiles=this.projectiles.filter(p=>p.t<p.life);
 for(const m of this.mines){m.ttl-=dt;m.x+=this.current*.2*dt;const a=this.units.find(u=>u.side&&u.layer!=='air'&&Math.abs(u.x-m.x)<38);if(a){this.blast(m.x,95,160,0,['surface','sub']);m.ttl=0}}
 this.mines=this.mines.filter(m=>m.ttl>0);
 for(const r of this.raids){r.ttl-=dt;r.x+=this.width/7*dt;r.timer-=dt;if(r.timer<=0){r.timer=.55;this.blast(r.x,110,100,0,['surface','sub']);this.emit('impact',r.x)}}
 this.raids=this.raids.filter(r=>r.ttl>0);
 for(const a of this.units.filter(u=>u.hp<=0)){this.emit('sink',a.x,{layer:a.layer,boss:a.boss});if(a.side){this.kills++;this.score+=a.boss?1000:Math.round((a.cost||500)*.8);this.player.money=Math.min(this.maxCash(),this.player.money+(a.cost||800)*.36*(1+this.player.levels[1]*.15));if(a.boss&&this.mode!=='survival'){this.shield=false;this.bossKilled=true}}}
 this.units=this.units.filter(a=>a.hp>0);
 for(const b of [this.player,this.enemy]){for(const a of b.mounts.filter(x=>x.hp<=0)){if(a.fort&&a.build<=0){b.max-=400;b.hp=Math.min(b.hp,b.max)}this.emit('sink',a.x)}b.mounts=b.mounts.filter(x=>x.hp>0)}
 if(this.player.hp<=0)this.status='defeat';
 else if(this.mode==='survival'){if(this.enemy.hp<=0)this.enemy.hp=this.enemy.max;this.score=Math.max(this.score,Math.floor(this.time)*2)}
 else if(this.enemy.hp<=0&&this.bossKilled)this.status='victory';
 else if(this.mode==='boss'&&this.bossKilled)this.status='victory';
 }
 snapshot(){return {time:this.time,money:this.player.money,units:this.units.length,spawned:this.spawned,kills:this.kills,damage:this.damage,score:this.score,status:this.status,wave:this.wave,playerHP:this.player.hp,enemyHP:this.enemy.hp,shield:this.shield,aim:this.aim}}
}
