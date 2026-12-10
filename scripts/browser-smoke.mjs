import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=process.cwd(),types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.webmanifest':'application/manifest+json','.png':'image/png'};
let legacyWorker=false;
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));if(!p.startsWith(root+'/'))throw Error();res.setHeader('Content-Type',types[extname(p)]||'application/octet-stream');const content=await readFile(p);res.end(legacyWorker&&p.endsWith('/sw.js')?content.toString().replace(/const CACHE='[^']+'/,"const CACHE='rift-alpha33-visual-11'"):content)}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));await mkdir('browser-results',{recursive:true});
const browser=await chromium.launch({headless:true});
const url='http://127.0.0.1:'+server.address().port;
try{for(const width of [390,1280])for(const u of ['elemental','multiverse','beasts']){
 const page=await browser.newPage({viewport:{width,height:850},serviceWorkers:'block'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);
 await page.locator('[data-screen="setup"]').click();
 await page.locator('[data-universe="'+u+'"]').click();
 await page.locator('#quickSolo').click();
 await page.locator('#hand article').first().waitFor();
 assert.equal(await page.locator('#board article').count(),5);
 assert.equal(await page.locator('.rift-phase-steps [aria-current=step]').textContent(),'1. Reclutar');
 await page.locator('#board .rift-stack summary').first().click();
 assert.ok((await page.locator('#board .rift-stack').first().textContent()).includes('Activa:'));
 await page.locator('#hand .rift-info-button').first().click();
 await page.getByRole('button',{name:'Cerrar ficha'}).click();
 assert.ok(await page.locator('.rift-glossary').count());
 const portraits=page.locator('#board img.card-art,#hand img.card-art,#enemies img.card-art');
 assert.ok(await portraits.count()>0);
 await portraits.evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));if(imgs.some(i=>!i.src.endsWith('.webp')||!i.naturalWidth))throw Error('Missing illustrated card');});
 await page.locator('#hand article').first().click();
 await page.locator('#board article').first().click();
 assert.ok((await page.locator('#recruitPreview').textContent()).includes('Vista previa:'));
 await page.getByRole('button',{name:'Confirmar reclutamiento',exact:true}).click();
 assert.equal(await page.locator('#hand article').count(),5);
 await page.locator('.rift-action-dialog').waitFor();
 assert.ok((await page.locator('.rift-action-dialog').textContent()).includes('Reclutamiento'));
 await page.locator('.rift-action-dialog button').click();
 const skip=page.getByRole('button',{name:'Omitir habilidad',exact:true});if(await skip.count()){await skip.click();await page.locator('.rift-action-dialog button').click();}
 await page.getByRole('button',{name:'Resolver siguiente combate',exact:true}).click();
 await page.locator('.rift-action-dialog').waitFor();
 assert.ok((await page.locator('.rift-action-dialog').textContent()).includes('Combate'));
 await page.locator('.rift-action-dialog button').click();
 if(width===390&&u==='elemental'){
  await page.getByLabel('Ritmo visual').selectOption('auto');
  await page.getByRole('button',{name:'Resolver siguiente combate',exact:true}).click();
  const dialog=page.locator('.rift-action-dialog');
  await dialog.waitFor();
  await page.waitForTimeout(1000);
  assert.ok(await dialog.isVisible());
  await dialog.waitFor({state:'detached',timeout:4500});
 }
 await page.getByLabel('Ritmo visual').selectOption('fast');
 assert.equal(await page.locator('#error').textContent(),'');
 await page.screenshot({path:'browser-results/'+u+'-'+width+'.png',fullPage:true});
 for(let step=0;step<500;step++){
 if(await page.locator('.final-screen').count())break;
 await page.getByRole('button',{name:'Jugar movimiento recomendado',exact:true}).click();
 assert.equal(await page.locator('#error').textContent(),'');
}
assert.equal(await page.locator('.final-screen').count(),1,'Partida debe terminar');
await page.screenshot({path:'browser-results/'+u+'-'+width+'-final.png',fullPage:true});
await page.locator('#homeReturn').click();
const saved=await page.evaluate(()=>localStorage.getItem('rift-save-25'));
await page.locator('[data-screen="tutorial"]').click();
await page.getByRole('button',{name:'Practicar en solitario',exact:true}).click();
for(let step=0;step<80;step++){
 if(await page.getByRole('heading',{name:'¡Tutorial completado!'}).count())break;
 await page.getByRole('button',{name:'Jugar movimiento recomendado',exact:true}).click();
}
assert.equal(await page.getByRole('heading',{name:'¡Tutorial completado!'}).count(),1);
assert.equal(await page.evaluate(()=>localStorage.getItem('rift-save-25')),saved);
assert.deepEqual(errors,[]);await page.close();
 console.log('PASS',u,width);
}
 const context=await browser.newContext();
 const page=await context.newPage();
 legacyWorker=true;
 await page.goto(url);
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.ok(await page.evaluate(()=>caches.has('rift-alpha33-visual-11')));
 legacyWorker=false;
 await page.evaluate(async()=>{(await navigator.serviceWorker.ready).update();});
 await page.waitForFunction(async()=>!(await caches.has('rift-alpha33-visual-11'))&&!!navigator.serviceWorker.controller);
 await context.setOffline(true);
 await page.reload();
 await page.locator('[data-screen="setup"]').click();
 await page.locator('#quickSolo').click();
 await page.locator('#hand article').first().waitFor();
 await context.setOffline(false);
 const saved=await page.evaluate(async()=>{
  const {start}=await import('./engine.mjs');
  const s=start('elemental',2,()=>.42);
  s.turn=1;
  delete s.pendingAlly;
  const raw=JSON.stringify({schema:1,s,bots:1,level:0,history:[],discovered:[]});
  localStorage.setItem('rift-save-25',raw);
  return raw;
 });
 await page.reload();
 await page.locator('[data-screen="continue"]').click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('rift-save-25')),saved);
 assert.equal(await page.getByLabel('Ritmo visual').inputValue(),'manual');
 const dialog=page.locator('.rift-action-dialog');
 await dialog.waitFor();
 const waiting=await page.evaluate(()=>localStorage.getItem('rift-save-25'));
 await page.waitForTimeout(800);
 assert.equal(await page.evaluate(()=>localStorage.getItem('rift-save-25')),waiting);
 await dialog.getByRole('button',{name:'Continuar'}).click();
 await dialog.waitFor();
 assert.notEqual(await page.evaluate(()=>localStorage.getItem('rift-save-25')),waiting);
 console.log('PASS three visual modes, manual AI pause, legacy save and offline PWA');
}finally{await browser.close();server.close()}
