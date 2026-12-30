import {art,fleet,bosses,loaded} from './art.js';
const C={ally:'#61e3d1',enemy:'#ff6455'};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const widths=[88,116,102,104,91,98,116,151,124,125,168,211,158,166,242];
const bossWidths=[270,285,310,300,315,310,332,340,365,340,365,428];
function line(c,x,y,a,b,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function cover(c,url,x,y,w,h,offset=0){const im=loaded(url);if(!im||w<=0||h<=0)return;const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight);const iw=im.naturalWidth*scale,ih=im.naturalHeight*scale;const left=clamp((iw-w)*(.5+.43*Math.sin(offset)),0,iw-w);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.drawImage(im,x-left,y+(h-ih)/2,iw,ih);c.restore()}
function fitted(c,url,x,y,w,h){const im=loaded(url);if(!im)return;const s=Math.min(w/im.naturalWidth,h/im.naturalHeight);const a=im.naturalWidth*s,b=im.naturalHeight*s;c.drawImage(im,x-a/2,y-b/2,a,b)}
export class Renderer {
 constructor(canvas,radar){this.c=canvas;this.r=radar;this.ctx=canvas.getContext('2d');this.rc=radar.getContext('2d');this.camera=0;this.width=1000;this.height=400;this.events=[];this.time=0;this.shake=0;this.resize();}
 resize(){for(const e of [this.c,this.r]){const r=e.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(r.width>0&&r.height>0){e.width=Math.round(r.width*d);e.height=Math.round(r.height*d);e.getContext('2d').setTransform(d,0,0,d,0,0);if(e===this.c){this.width=r.width;this.height=r.height}}}}
 scale(){return Math.max(.64,Math.min(1.18,this.height/350))}
 waterline(){return this.height*(this.height>this.width?.57:.66)}
 visible(){return this.width/this.scale()}
 pan(v,world){this.camera=clamp(this.camera+v,0,Math.max(0,world-this.visible()))}
 jump(v,world){this.camera=clamp(v-this.visible()/2,0,Math.max(0,world-this.visible()))}
 y(layer){const s=this.waterline();return layer==='air'?s-Math.min(150,this.height*.29):layer==='sub'?s+Math.min(58,this.height*.16):s}
 effect(e){if(['shot','impact','sink','nuke','laser','emp'].includes(e.type)){const duration=e.type==='nuke'?1.7:e.type==='sink'?2.2:e.type==='shot'?.2:.72;this.events.push({...e,duration,ttl:duration});if(e.type==='nuke'||e.boss)this.shake=10;if(this.events.length>120)this.events.shift()}}
 draw(g,dt){const c=this.ctx,w=this.width,h=this.height,s=this.scale(),sea=this.waterline(),t=this.time+=dt;this.shake=Math.max(0,this.shake-dt*30);
 rect(c,0,0,w,h,'#172e41');
 if(!g){cover(c,art.title,0,0,w,h,h>w?1.15+t*.015:t*.035);const v=c.createLinearGradient(0,0,w,0);v.addColorStop(0,'#07131cbb');v.addColorStop(.52,'#0d172b10');v.addColorStop(1,'#07131c19');rect(c,0,0,w,h,v);return}
 this.camera=clamp(this.camera,0,Math.max(0,g.width-this.visible()));
 const X=x=>(x-this.camera)*s,cam=this.camera;
 cover(c,art.sky,0,0,w,sea,cam*.0003+t*.017);
 cover(c,art.islands,0,sea*.36,w,sea*.64,cam*.0008);
 const haze=c.createLinearGradient(0,sea*.27,0,sea*.7);haze.addColorStop(0,'#89919a00');haze.addColorStop(.55,'#687e8e44');haze.addColorStop(1,'#849fac00');rect(c,0,sea*.25,w,sea*.5,haze);
 cover(c,art.underwater,0,sea,w,h-sea,cam*.001);
 const water=c.createLinearGradient(0,sea,0,h);water.addColorStop(0,'#12435835');water.addColorStop(.55,'#041c3140');water.addColorStop(1,'#001320aa');rect(c,0,sea,w,h-sea,water);
 const waveH=Math.max(18,Math.min(45,h*.09));cover(c,art.ocean,0,sea-waveH*.55,w,waveH,cam*.002+t*.22);
 c.save();c.translate(this.shake*Math.sin(t*59),0);
 const bx=X(g.beaconX);if(bx>-80&&bx<w+80){line(c,bx,sea-48*s,bx,sea+8,'#b7bec566',1);fitted(c,art.bubbles,bx,sea+12,36*s,30*s);rect(c,bx-5*s,sea-20*s,10*s,22*s,g.beacon===1?C.ally:g.beacon===-1?C.enemy:'#eed6a2');c.strokeStyle='#e3dcca';c.strokeRect(bx-9*s,sea-23*s,18*s,6*s)}
 for(let n=0;n<2;n++){const x=X(g.home(n));if(x<-300||x>w+300)continue;const im=loaded(n?art.enemy:art.ally);const bw=240*s,bh=im?bw*im.naturalHeight/im.naturalWidth:140*s;const b=g.side(n);if(im)c.drawImage(im,x-bw/2,sea-bh+18*s,bw,bh);this.bar(x-62*s,sea-bh-1*s,124*s,b.hp/b.max,n);
 b.mounts.forEach((m,i)=>{const mx=x+(n?-1:1)*(i%4*17-13)*s,my=sea-bh*.36-Math.floor(i/4)*17*s;line(c,mx,my,mx+(n?-1:1)*15*s,my-9*s,m.build>0?'#6a7780':n?C.enemy:C.ally,3*s)});
 if(n&&g.shield){c.strokeStyle='#ffb35ba0';c.lineWidth=2;c.setLineDash([7,4]);c.beginPath();c.ellipse(x,sea-26*s,bw*.54,bh*.82,0,Math.PI,Math.PI*2);c.stroke();c.setLineDash([])}}
 // Draw submerged vessels first; surface and aerial vessels remain clearly visible.
 for(const layer of ['sub','surface','air'])for(const a of g.units)if(a.layer===layer){const x=X(a.x);if(x>-400&&x<w+400)this.ship(a,s,cam,g.stage)}
 for(const m of g.mines){const x=X(m.x);fitted(c,art.bubbles,x,sea+14,21*s,22*s);rect(c,x-3,sea+10,6,6,'#d7d8b5')}
 for(const raid of g.raids){const x=X(raid.x);fitted(c,fleet[13],x,this.y('air')-20*s,85*s,55*s);line(c,x,this.y('air'),x,sea,'#ffb78866',1)}
 for(const p of g.projectiles){const x=X(p.x),f=clamp(p.t/p.life,0,1),y=this.y(p.from)+(this.y(p.layer)-this.y(p.from))*f-(p.weapon==='shell'?Math.sin(f*Math.PI)*Math.min(105,h*.28):0),dir=p.to>p.origin?1:-1;if(p.weapon==='torpedo')fitted(c,art.bubbles,x-dir*14*s,y,40*s,18*s);line(c,x-dir*19*s,y+2,x,y,p.weapon==='torpedo'?'#91f0ed':'#ffeac1',p.weapon==='shell'?3:1.8);line(c,x-dir*5*s,y,x,y,'#fff9ee',2)}
 const ax=X(g.aim);if(ax>0&&ax<w){c.setLineDash([4,5]);line(c,ax,sea-37*s,ax,sea+16*s,'#ffdf9c',1);c.setLineDash([]);line(c,ax-10*s,sea,ax+10*s,sea,'#ffdf9c');c.strokeStyle='#ffe19c';c.beginPath();c.arc(ax,sea,7*s,0,Math.PI*2);c.stroke()}
 for(const e of this.events){e.ttl-=dt;const x=X(e.x),y=this.y(e.layer),p=clamp(1-e.ttl/e.duration,0,1),size=(e.type==='nuke'?235:e.type==='sink'?105:e.type==='shot'?35:e.boss?115:58)*s;
 c.globalAlpha=clamp((1-p)*1.5,0,1);const type=e.type==='shot'?'muzzle':e.type==='emp'||e.type==='laser'?'emp':e.type==='sink'?'smoke':'explosion';fitted(c,art[type],x,y-size*.25,size*(.7+p*.5),size);
 if(e.type==='impact'&&e.layer!=='air'||e.type==='sink'){fitted(c,art.splash,x,y-size*.23,size*.9,size);if(e.type==='sink')fitted(c,art.fire,x,y-8*s,size*.9,size*.6)}c.globalAlpha=1}
 this.events=this.events.filter(e=>e.ttl>0);c.restore();this.radar(g)
 }
 bar(x,y,w,p,n){rect(this.ctx,x-1,y-1,w+2,5,'#10181f');rect(this.ctx,x,y,w*clamp(p,0,1),3,n?C.enemy:C.ally)}
 ship(a,s,cam,stage){const c=this.ctx,x=(a.x-cam)*s,y=this.y(a.layer),dir=a.side?-1:1,url=a.boss?bosses[stage]:fleet[a.kind],im=loaded(url);if(!im)return;
 const sw=(a.boss?bossWidths[stage]:widths[a.kind])*s,sh=sw*im.naturalHeight/im.naturalWidth;
 const bob=a.layer==='surface'?Math.sin(this.time*2.4+a.id)*1.7*s:0;
 const top=y+bob-(a.layer==='surface'?sh*.89:sh*.5);
 if(a.layer==='surface'){c.globalAlpha=.65;fitted(c,art.splash,x-dir*sw*.42,y+3*s,sw*.52,18*s);c.globalAlpha=1}
 c.save();c.translate(x,top);c.scale(dir,1);if(a.side&&!a.boss)c.filter='hue-rotate(164deg) saturate(1.4) brightness(.89)';if(a.flash>0)c.globalAlpha=.83;c.drawImage(im,-sw/2,0,sw,sh);c.restore();
 if(a.hp/a.max<.35){c.globalAlpha=.8;fitted(c,art.smoke,x-dir*sw*.12,top,sw*.43,sh*.85);c.globalAlpha=1}
 if(a.layer==='sub'){c.globalAlpha=.43;fitted(c,art.bubbles,x-dir*sw*.51,y,sw*.4,sh*.55);c.globalAlpha=1}
 this.bar(x-sw*.3,top-6*s,sw*.6,a.hp/a.max,a.side);
 }
 radar(g){const c=this.rc,r=this.r.getBoundingClientRect(),w=r.width,h=r.height;if(!w||!h)return;rect(c,0,0,w,h,'#101e22');for(let i=0;i<12;i++)line(c,i*w/12,0,i*w/12,h,'#3a56534d');line(c,0,h/2,w,h/2,'#54706877');for(const a of g.units)rect(c,a.x/g.width*w,a.layer==='air'?6:a.layer==='sub'?h-9:h*.48,a.boss?6:3,a.boss?6:3,a.side?C.enemy:C.ally);rect(c,0,6,5,h-12,C.ally);rect(c,w-5,6,5,h-12,C.enemy);rect(c,g.beaconX/g.width*w-1,0,2,h,'#e6c281');c.strokeStyle='#e5ead7';c.strokeRect(this.camera/g.width*w+.5,1,Math.min(w,this.visible()/g.width*w)-1,h-2)}
}
