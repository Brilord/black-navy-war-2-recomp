import {test,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';import path from 'node:path';import fs from 'node:fs';
test('offline campaign, interaction, economy and combat',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await page.context().setOffline(true);
 await page.goto(pathToFileURL(path.resolve('dist/Black-Navy-War-2-Full.html')).href);
 const out='docs/screenshots';fs.mkdirSync(out,{recursive:true});await expect(page.getByRole('heading',{name:'TIDAL FRONT MERIDIAN'})).toBeVisible();const loaded=await page.evaluate(async()=>{const result=await window.tidalArtReady;return {total:result.length,all:result.every(Boolean),broken:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).length}});expect(loaded.total).toBe(41);expect(loaded.all).toBe(true);expect(loaded.broken).toBe(0);await page.screenshot({path:out+'/title-'+info.project.name+'.jpg',quality:82,scale:'css'});
 await page.getByRole('button',{name:'Campaign'}).click();await page.getByRole('button',{name:/White Shoals/}).click();
 await expect(page.locator('#hud')).toBeVisible();const initial=await page.evaluate(()=>window.tidalDiagnostics());
 await page.evaluate(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'!',code:'Digit1',shiftKey:true,bubbles:true})));
 expect(await page.evaluate(()=>window.tidalDiagnostics().queued)).toBe(2);
 await page.getByRole('button',{name:'Skimmer',exact:true}).click();
 expect(await page.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
 await page.locator('#fire').click();await page.locator('#aimUp').click();await page.locator('#speed').click();await page.locator('#speed').click();await page.locator('#auto').click();
 await page.locator('#radar').click({position:{x:Math.max(10,(await page.locator('#radar').boundingBox()).width*.65),y:20}});
 await expect.poll(()=>page.evaluate(()=>window.tidalDiagnostics().camera)).toBeGreaterThan(0);
 await expect.poll(()=>page.evaluate(()=>window.tidalDiagnostics().spawned),{timeout:20000}).toBeGreaterThan(0);
 await expect.poll(()=>page.evaluate(()=>window.tidalDiagnostics().time),{timeout:35000,intervals:[500,1000]}).toBeGreaterThan(32);
 const s=await page.evaluate(()=>window.tidalDiagnostics());expect(s.money).not.toBe(initial.money);expect(s.playerHP<initial.playerHP||s.enemyHP<initial.enemyHP||s.kills>0).toBe(true);
 await expect(page.locator('#sea')).toBeVisible();const sea=await page.locator('#sea').boundingBox();expect(sea.height).toBeGreaterThan(75);expect(s.scale).toBeLessThanOrEqual(1.18);if(sea.height>sea.width)expect(s.waterline).toBeCloseTo(.57,2);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);expect(overflow).toBe(false);
 await page.locator('#radar').click({position:{x:12,y:20}});await page.waitForTimeout(250);await page.screenshot({path:out+'/battle-'+info.project.name+'.jpg',quality:82,scale:'css'});await page.locator('#pause').click();await expect(page.getByRole('heading',{name:'Command menu'})).toBeVisible();await page.getByRole('button',{name:'Resume'}).click();
 expect(errors).toEqual([]);
});

test('flagship art, shield and offline assets',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.context().setOffline(true);await page.goto(pathToFileURL(path.resolve('dist/Black-Navy-War-2-Full.html')).href);
 await page.evaluate(()=>window.tidalArtReady);
 await page.getByRole('button',{name:'Flagship trials'}).click();await page.getByRole('button',{name:/Barrow/}).click();
 await expect(page.locator('#bossFlag')).toBeVisible();expect(await page.evaluate(()=>window.tidalDiagnostics().shield)).toBe(true);
 const radar=page.locator('#radar');const b=await radar.boundingBox();await radar.click({position:{x:b.width-5,y:20}});
 await page.waitForTimeout(300);expect(await page.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
 if(info.project.name==='desktop') await page.screenshot({path:'docs/screenshots/flagship-desktop.jpg',quality:82,scale:'css'});
 expect(errors).toEqual([]);
});
