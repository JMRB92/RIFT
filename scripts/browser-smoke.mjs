import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=process.cwd(),types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));if(!p.startsWith(root+'/'))throw Error();res.setHeader('Content-Type',types[extname(p)]||'application/octet-stream');res.end(await readFile(p))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));await mkdir('browser-results',{recursive:true});
const browser=await chromium.launch({headless:true});
try{for(const width of [390,1280])for(const u of ['elemental','multiverse','beasts']){
 const page=await browser.newPage({viewport:{width,height:850},serviceWorkers:'block'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.locator('[data-screen="setup"]').click();
 await page.locator('[data-universe="'+u+'"]').click();
 await page.locator('#quickSolo').click();
 await page.locator('#hand article').first().waitFor();
 assert.equal(await page.locator('#board article').count(),5);
 const portraits=page.locator('#board img.card-art,#hand img.card-art,#enemies img.card-art');
 assert.ok(await portraits.count()>0);
 await portraits.evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));if(imgs.some(i=>!i.src.endsWith('.webp')||!i.naturalWidth))throw Error('Missing illustrated card');});
 await page.locator('#hand article').first().click();
 await page.locator('#board article').first().click();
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
}}finally{await browser.close();server.close()}
