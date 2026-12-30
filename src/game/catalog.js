// All balance tables and operation names are original to Tidal Front Meridian.
export const U = [
 ['Skimmer',65,95,90,'surface',1.1,150,17,['surface'],'gun'],
 ['Picket',135,185,56,'surface',1.35,185,28,['surface','sub'],'depth'],
 ['Needle',180,175,46,'sub',2.3,230,53,['surface','sub'],'torpedo'],
 ['Kestrel',145,105,110,'air',1.1,160,20,['surface','air'],'gun'],
 ['Lantern',110,125,69,'surface',.8,185,18,['air','surface'],'flak'],
 ['Manta',105,115,84,'surface',1.8,185,31,['surface','sub'],'torpedo'],
 ['Dart',195,120,123,'air',2.4,255,57,['surface','sub'],'torpedo'],
 ['Bulwark',285,350,45,'surface',1.35,240,40,['surface','air'],'flak'],
 ['Osprey',245,155,93,'air',1.65,175,49,['sub'],'depth'],
 ['Falcon',310,145,155,'air',.85,230,29,['air'],'missile'],
 ['Compass',470,410,39,'surface',2.1,345,92,['surface','air'],'missile'],
 ['Bastion',1450,1200,24,'surface',3.0,380,190,['surface'],'shell'],
 ['Abyss',1120,650,38,'sub',2.8,315,134,['surface','sub','air'],'torpedo'],
 ['Tempest',1060,310,94,'air',4,270,155,['surface','sub'],'bomb'],
 ['Ark',1920,1600,22,'surface',1.35,220,35,['surface','air'],'gun'],
].map(([name,cost,hp,speed,layer,reload,range,damage,targets,weapon],id)=>({id,name,cost,hp,speed,layer,reload,range,damage,targets,weapon,build:1.3+Math.sqrt(cost)/9,key:'1234567890QWERT'[id]}));
export const B = [
 {name:'Arc Howitzer',cost:720,hp:480,range:700,damage:150,reload:4,targets:['surface','sub'],weapon:'shell',manual:true},
 {name:'Flak Tower',cost:540,hp:350,range:310,damage:40,reload:.75,targets:['air'],weapon:'flak'},
 {name:'Harpoon Post',cost:660,hp:370,range:480,damage:80,reload:2,targets:['surface'],weapon:'missile'},
 {name:'Sonar Rack',cost:610,hp:400,range:360,damage:70,reload:1.8,targets:['surface','sub'],weapon:'torpedo'},
 {name:'Breakwater',cost:2100,hp:850,range:0,damage:0,reload:0,targets:[],weapon:'none',fort:true},
].map((x,id)=>({...x,id,key:'YUIOP'[id]}));
export const S = [
 {name:'Cloudburst',cost:420,cd:35,desc:'A moving air raid damages surface and submerged targets.'},
 {name:'Static Field',cost:280,cd:30,desc:'Disables hostile vessels and mounts for eight seconds.'},
 {name:'Drift Minefield',cost:220,cd:23,desc:'Deploys drifting charges near mid-sector.'},
 {name:'Sky Lance',cost:400,cd:32,desc:'Strikes hostile aircraft across the sector.'},
 {name:'Rift Charge',cost:1050,cd:65,desc:'A powerful blast centered on the aiming marker. Friendly fire.'}
].map((x,id)=>({...x,id,key:'ASDFG'[id]}));
export const UP = [
 ['Logistics',130,'Income per second'],['Salvage',140,'Bounty from enemy losses'],['Assembly',160,'Production speed'],
 ['Maintenance',175,'Citadel regeneration'],['Reserve',115,'Cash storage'],['Reinforcement',230,'Citadel durability and mounts']
].map(([name,cost,desc],id)=>({id,name,cost,desc,key:'ZXCVBN'[id]}));
export const SK = ['Starting reserve','Hull integrity','Weapon output','Battery power','Battery reload','Income','Production','Citadel HP','Ability recharge'];
const operations = ['White Shoals','Mirage Strait','Copper Reach','Crosswind Shelf','Fogbound Channel','Obsidian Sound','Storm Gate','Salt Crown','Night Meridian','Glacier Drift','Ember Passage','Horizon Divide'];
const bossNames = ['Barrow','Sable','Longbow','Cinder','Goliath','Monsoon','Parallax','Citadel','Trident','Aurora','Caldera','Zenith'];
export const STAGES=operations.map((name,id)=>({id,name,span:2800+(id%4)*300,base:1350+id*360,tide:.25+id*.075,boss:{name:bossNames[id],hp:650+id*370,speed:29+id%3*5,range:250+id*13,damage:66+id*16,reload:1.65+id%3*.35,layer:id===4||id===9?'sub':id===7?'air':'surface',targets:id%3===0?['surface','sub','air']:id%3===1?['surface','air']:['surface','sub'],weapon:['shell','missile','torpedo'][id%3]}}));
export const DIFF=['Cadet','Officer','Admiral'];
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
