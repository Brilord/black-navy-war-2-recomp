const C={ally:'#37d6b9',enemy:'#f3a05f',dark:'#183840'};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function poly(c,p,fill){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill()}
function line(c,x,y,a,b,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
export class Renderer {
 constructor(canvas,radar){this.c=canvas;this.r=radar;this.ctx=canvas.getContext('2d');this.rc=radar.getContext('2d');this.camera=0;this.width=1000;this.height=400;this.events=[];this.time=0;this.shake=0;this.resize();}
 resize(){for(const e of [this.c,this.r]){const r=e.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(r.width>0&&r.height>0){e.width=Math.round(r.width*d);e.height=Math.round(r.height*d);e.getContext('2d').setTransform(d,0,0,d,0,0);if(e===this.c){this.width=r.width;this.height=r.height}}}}
 scale(){return Math.max(.56,Math.min(1.05,this.height/400))}
 visible(){return this.width/this.scale()}
 pan(v,world){this.camera=clamp(this.camera+v,0,Math.max(0,world-this.visible()))}
 jump(v,world){this.camera=clamp(v-this.visible()/2,0,Math.max(0,world-this.visible()))}
 y(layer){const s=this.height*.69;return layer==='air'?s-Math.min(104,this.height*.26):layer==='sub'?s+Math.min(29,this.height*.1):s}
 effect(e){if(['impact','sink','nuke','laser','emp'].includes(e.type)){this.events.push({...e,ttl:e.type==='nuke'?1.5:e.type==='sink'?1.15:.5,phase:Math.random()*6.28});if(e.type==='nuke'||e.boss)this.shake=10;if(this.events.length>100)this.events.shift()}}
 draw(g,dt){const c=this.ctx,w=this.width,h=this.height,s=this.scale(),sea=h*.69,t=this.time+=dt;this.shake=Math.max(0,this.shake-dt*30);
 const sky=c.createLinearGradient(0,0,0,sea);sky.addColorStop(0,'#182d40');sky.addColorStop(.6,'#587b84');sky.addColorStop(1,'#c9a783');rect(c,0,0,w,sea,sky);
 c.fillStyle='#efd8a4';c.globalAlpha=.65;c.beginPath();c.arc(w*.77,sea*.52,Math.min(37,h*.13),0,Math.PI*2);c.fill();c.globalAlpha=1;
 const cam=g?this.camera:t*8;
 for(let i=0;i<9;i++){const x=((i*257-cam*.24)% (w+400)+w+400)%(w+400)-175,y=sea*.21+(i%3)*sea*.11;c.fillStyle='#c7d2c222';c.beginPath();c.ellipse(x,y,74,10,0,0,7);c.ellipse(x+32,y-9,46,12,0,0,7);c.fill()}
 for(let j=0;j<2;j++){let p=[[0,sea] ];for(let i=-1;i<=12;i++){const x=i*w/10,y=sea-(Math.sin(i*2.9+cam*.0008+j)*12+22+j*11);p.push([x,y])}p.push([w,sea]);poly(c,p,j?'#456269':'#64797b')}
 const water=c.createLinearGradient(0,sea,0,h);water.addColorStop(0,'#276371');water.addColorStop(.25,'#164752');water.addColorStop(1,'#031e2b');rect(c,0,sea,w,h-sea,water);
 for(let i=0;i<22;i++){const y=sea+((i*13)%(h-sea+1)),x=((i*117-t*16-cam*.6)%(w+200)+w+200)%(w+200)-100;line(c,x,y,x+55+(i%5)*13,y,'#a8ebdf18',1)}
 line(c,0,sea,w,sea,'#a4d9c8',1.4);line(c,0,h-9,w,h-9,'#31505a',2);
 if(!g){for(let i=0;i<6;i++)this.ship({x: (i*220+40+t*(18+i*2))%(w/s+350)-100,side:i>3?1:0,layer:i===2?'air':i===5?'sub':'surface',kind:i*2,hp:1,max:1},s,0,false);return}
 this.camera=clamp(this.camera,0,Math.max(0,g.width-this.visible()));const X=x=>(x-this.camera)*s;const shake=this.shake*Math.sin(t*59);c.save();c.translate(shake,0);
 // Distinct central hydrographic relay, captured by units in its radius.
 const bx=X(g.beaconX);if(bx>-80&&bx<w+80){line(c,bx,sea-54,bx,sea+20,'#d3d9c366',1);poly(c,[[bx-13,sea],[bx+13,sea],[bx+8,sea+8],[bx-8,sea+8]],'#394f56');rect(c,bx-3,sea-23,6,23,'#365f66');c.fillStyle=g.beacon===1?C.ally:g.beacon===-1?C.enemy:'#d9d7ac';c.beginPath();c.arc(bx,sea-26,5+Math.sin(t*3)*1.2,0,7);c.fill()}
 for(let n=0;n<2;n++){const x=X(g.home(n));if(x<-200||x>w+200)continue;const dir=n?-1:1;poly(c,[[x-dir*145*s,h],[x-dir*145*s,sea-62*s],[x-dir*60*s,sea-62*s],[x+dir*6*s,sea-25*s],[x+dir*80*s,sea-5*s],[x+dir*110*s,h]],'#223b42');c.save();c.translate(x,sea-48*s);c.scale(dir*s,s);rect(c,-57,-10,83,49,'#41585c');rect(c,-63,-13,95,8,n?'#bd774e':'#4a9c99');rect(c,-55,14,95,10,'#263c42');for(let k=0;k<4;k++)rect(c,-45+k*20,-4,11,6,'#e2d397');rect(c,-28,-35,38,22,'#597279');rect(c,-9,-52,3,17,'#adbbb0');poly(c,[[-6,-52],[18,-49],[-6,-42]],n?C.enemy:C.ally);c.restore();
 const b=g.side(n);b.mounts.forEach((m,i)=>{const mx=x+dir*(i%4*17-14)*s,my=sea-(70+Math.floor(i/4)*20)*s;rect(c,mx-7*s,my,14*s,9*s,'#20363c');line(c,mx,my,mx+dir*14*s,my-9*s,m.build>0?'#70888b':n?C.enemy:C.ally,3*s)});this.bar(x-41*s,sea-94*s,82*s,b.hp/b.max,n);if(n&&g.shield){c.strokeStyle='#f9d19a88';c.lineWidth=3;c.beginPath();c.ellipse(x,sea-27*s,80*s,86*s,0,Math.PI,Math.PI*2);c.stroke()}}
 for(const a of g.units){const x=X(a.x);if(x<-140||x>w+140)continue;this.ship(a,s,this.camera,true)}
 for(const m of g.mines){const x=X(m.x);c.fillStyle='#c7d6ae';c.beginPath();c.arc(x,sea+10,3,0,7);c.fill();line(c,x-6,sea+10,x+6,sea+10,'#b4c4a9',1)}
 for(const r of g.raids){const x=X(r.x);poly(c,[[x-14,30],[x+18,30],[x+5,20],[x-5,20]],'#dbedf0');line(c,x,30,x,sea,'#f6baa950')}
 for(const p of g.projectiles){const x=X(p.x),f=clamp(p.t/p.life,0,1),y=this.y(p.from)+(this.y(p.layer)-this.y(p.from))*f-(p.weapon==='shell'?Math.sin(f*Math.PI)*Math.min(95,h*.25):0);line(c,x-(p.to>p.origin?1:-1)*12*s,y+2,x,y,p.weapon==='torpedo'?'#91f0ed': '#ffe0a0',p.weapon==='shell'?3:1.8)}
 const ax=X(g.aim);if(ax>0&&ax<w){c.setLineDash([4,5]);line(c,ax,sea-35,ax,sea+13,'#ffe19c',1);c.setLineDash([]);line(c,ax-8,sea,ax+8,sea,'#ffe19c',1)}
 for(const e of this.events){e.ttl-=dt;const x=X(e.x),y=this.y(e.layer),r=(1-e.ttl/(e.type==='nuke'?1.5:e.type==='sink'?1.15:.5))*22+3,rad=e.type==='nuke'?r*7:r;c.globalAlpha=clamp(e.ttl*2,0,1);c.fillStyle=e.type==='emp'?'#6be4fa':e.type==='laser'?'#b4fff7':'#ffb86a';c.beginPath();c.arc(x,y,Math.max(2,rad),0,7);c.fill();for(let i=0;i<5;i++){const a=e.phase+i*1.25;rect(c,x+Math.cos(a)*r*2,y+Math.sin(a)*r*2,3,3,'#fff2b9')}c.globalAlpha=1}
 this.events=this.events.filter(e=>e.ttl>0);c.restore();this.radar(g)
 }
 bar(x,y,w,p,n){rect(this.ctx,x,y,w,3,'#101d25');rect(this.ctx,x,y,w*clamp(p,0,1),3,n?C.enemy:C.ally)}
 ship(a,s,cam,bars){const c=this.ctx,x=(a.x-cam)*s,y=this.y(a.layer),dir=a.side?-1:1,large=a.boss?1.95:a.kind>=11?1.35:1,sz=s*large,col=a.side?C.enemy:C.ally;
 c.save();c.translate(x,y+(a.layer==='surface'?Math.sin(this.time*3+a.id||0)*1.3:0));c.scale(sz*dir,sz);const dark=a.flash>0?'#f0f7d7':a.side?'#754c40':'#21494d';
 if(a.layer==='air'){poly(c,[[-25,0],[-9,-5],[4,-15],[9,-15],[8,-5],[27,-1],[17,3],[6,3],[-1,10],[-5,10],[-6,4],[-24,5]],dark);line(c,-15,1,23,1,col,2);if(a.kind===3||a.kind===8){line(c,-18,-12,18,-12,col,1);line(c,0,-12,0,-5,col,1)}}
 else if(a.layer==='sub'){c.globalAlpha=.82;c.fillStyle=dark;c.beginPath();c.ellipse(0,0,28,8,0,0,7);c.fill();rect(c,-7,-12,12,7,dark);line(c,0,-12,0,-16,col,1);line(c,-23,0,23,0,col,1.4);c.globalAlpha=1}
 else{const len=a.kind===0?22:32;line(c,-len-38,4,-len,2,'#bee4d580',1);line(c,-len-28,8,-len+3,2,'#abd9d364',1);poly(c,[[-len,-6],[len+6,-6],[len-2,5],[-len+4,6]],dark);line(c,-len,-5,len+5,-5,col,2);rect(c,-15,-12,21,7,dark);rect(c,-10,-20,11,9,dark);line(c,-3,-20,-3,-26,col,1);poly(c,[[-3,-26],[-14,-24],[-3,-20]],col);rect(c,10,-11,9,5,dark);line(c,14,-10,26,-14,col,1.5);if(a.kind>=11||a.boss){rect(c,-25,-17,12,10,dark);line(c,-20,-16,-4,-23,col,2);rect(c,0,-17,10,7,dark)}}
 c.restore();if(bars)this.bar(x-21*sz,y-(a.layer==='air'?26:35)*sz,42*sz,a.hp/a.max,a.side)
 }
 radar(g){const c=this.rc,r=this.r.getBoundingClientRect(),w=r.width,h=r.height;if(!w||!h)return;rect(c,0,0,w,h,'#0d262e');for(let i=0;i<8;i++)line(c,i*w/8,0,i*w/8,h,'#25434b');for(const a of g.units)rect(c,a.x/g.width*w,a.layer==='air'?8:a.layer==='sub'?h-8:h*.52,a.boss?5:3,a.boss?5:3,a.side?C.enemy:C.ally);rect(c,0,8,5,h-16,C.ally);rect(c,w-5,8,5,h-16,C.enemy);rect(c,g.beaconX/g.width*w-1,0,2,h,'#c2bca0');c.strokeStyle='#eef8ef';c.strokeRect(this.camera/g.width*w+.5,1,Math.min(w,this.visible()/g.width*w)-1,h-2)}
}
