// Original short synthesized effects; no media assets or external requests.
export class AudioFX{
 constructor(settings){this.settings=settings;this.ctx=null;this.last={}}
 unlock(){try{this.ctx??=new (window.AudioContext||window.webkitAudioContext)();this.ctx.resume().catch(()=>{})}catch{}}
 sound(type,weapon){const c=this.ctx;if(!c||c.state!=='running'||this.settings.mute||!this.settings.volume)return;
 const now=c.currentTime,k=type+weapon;if(now-(this.last[k]??-99)<.055)return;this.last[k]=now;
 const styles={click:[460,280,.05,'sine'],spawn:[210,380,.18,'triangle'],shot:weapon==='shell'?[95,37,.25,'sawtooth']:weapon==='torpedo'?[340,100,.2,'sine']:weapon==='flak'?[950,100,.08,'square']:[180,45,.07,'square'],impact:[110,35,.15,'triangle'],sink:[66,20,.44,'sawtooth'],boss:[72,120,.6,'triangle'],special:[320,75,.38,'sine'],emp:[700,60,.4,'sawtooth'],laser:[1250,400,.18,'sine'],nuke:[48,18,.8,'triangle'],victory:[420,770,.45,'triangle'],defeat:[180,70,.5,'triangle']};
 const [a,b,d,w]=styles[type]||styles.click;const o=c.createOscillator(),g=c.createGain();o.type=w;o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+d);g.gain.setValueAtTime(this.settings.volume*.095,now);g.gain.exponentialRampToValueAtTime(.001,now+d);o.connect(g);g.connect(c.destination);o.start();o.stop(now+d+.01)
 }
}
