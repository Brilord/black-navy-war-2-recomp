import {SK,clamp} from './catalog.js';
export function emptySave(){return {version:1,points:0,skills:SK.map(()=>0),records:{},survival:0,bossRun:0,settings:{volume:.38,mute:false}}}
export function load(storage){try{const a=JSON.parse(storage?.getItem('tidal-front-v1')||'null'); if(!a||a.version!==1)return emptySave(); const e=emptySave(); return {...e,points:Math.max(0,Number(a.points)||0),skills:e.skills.map((_,i)=>clamp(Math.floor(Number(a.skills?.[i])||0),0,5)),records:a.records&&typeof a.records==='object'?a.records:{},survival:Math.max(0,Number(a.survival)||0),bossRun:clamp(Number(a.bossRun)||0,0,12),settings:{volume:clamp(Number(a.settings?.volume??.38)||0,0,1),mute:!!a.settings?.mute}}}catch{return emptySave()}}
export function persist(storage,s){try{storage?.setItem('tidal-front-v1',JSON.stringify(s));return true}catch{return false}}
export function skill(s,id){const l=s.skills[id];if(l===undefined||l>=5||s.points<l+1)return false;s.points-=l+1;s.skills[id]++;return true}
export function record(s,g){if(g.mode==='survival'){s.survival=Math.max(s.survival,g.wave);return}
if(g.mode==='boss'){s.bossRun=Math.max(s.bossRun,g.stage+Number(g.status==='victory'));return}
if(g.status!=='victory')return;
const k=g.difficulty+':'+g.stage, old=s.records[k]||{score:0,stars:0},stars=g.player.hp/g.player.max>.8?3:g.player.hp/g.player.max>.4?2:1;
s.points+=Math.max(0,stars-old.stars);
s.records[k]={score:Math.max(g.score,old.score),stars:Math.max(stars,old.stars),boss:g.spec.boss.name};}
export function unlocked(s,d,i){return i===0||!!s.records[d+':'+(i-1)]}
