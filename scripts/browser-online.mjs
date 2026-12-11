import {chromium} from 'playwright';
import {build} from 'esbuild';
import {createServer} from 'node:http';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {resolve,extname,join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=await mkdtemp(join(tmpdir(),'rift-online-'));
const root=process.cwd();
const plugin={name:'emulator',setup(b){
 b.onResolve({filter:/^https:\/\/www\.gstatic\.com\/firebasejs\/.*firebase-(app|auth|firestore)\.js$/},args=>({path:args.path.match(/firebase-(app|auth|firestore)\.js$/)[1],namespace:'sdk'}));
 b.onLoad({filter:/.*/,namespace:'sdk'},args=>({contents:args.path==='app'?"export {initializeApp as original} from 'firebase/app'; import {initializeApp as init} from 'firebase/app'; export const initializeApp=()=>init({projectId:'demo-rift',apiKey:'demo-key',authDomain:'demo-rift.firebaseapp.com'});":args.path==='auth'?"export * from 'firebase/auth'; import {getAuth as get,connectAuthEmulator} from 'firebase/auth'; export function getAuth(a){const x=get(a);connectAuthEmulator(x,'http://127.0.0.1:9099',{disableWarnings:true});return x}":"export * from 'firebase/firestore'; import {getFirestore as get,connectFirestoreEmulator} from 'firebase/firestore'; export function getFirestore(a){const x=get(a);connectFirestoreEmulator(x,'127.0.0.1',8080);return x}",resolveDir:root}));
}};
await build({entryPoints:['ui.mjs'],bundle:true,format:'esm',outfile:join(dir,'ui.mjs'),plugins:[plugin]});
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;const file=p==='/ui.mjs'?join(dir,'ui.mjs'):resolve(root,'.'+(p==='/'?'/index.html':p));res.setHeader('Content-Type',({'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml'})[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch();
try{
 const contexts=await Promise.all([browser.newContext({serviceWorkers:'block'}),browser.newContext({serviceWorkers:'block'})]);
 const [a,b]=await Promise.all(contexts.map(c=>c.newPage()));
 const url='http://127.0.0.1:'+server.address().port;
 await Promise.all([a.goto(url),b.goto(url)]);
 await Promise.all([a,b].map(p=>p.locator('[data-screen="onlineLobby"]').click()));
 await a.locator('[data-create]').click();
 await a.waitForFunction(()=>document.querySelector('[data-code]')?.value.length===32);
 const code=await a.locator('[data-code]').inputValue();
 await b.locator('[data-code]').fill(code);await b.locator('[data-join]').click();
 await a.getByText('Jugadores: 2/5',{exact:true}).waitFor();
 await a.getByRole('button',{name:'Iniciar partida online'}).click();
 const panel=p=>p.locator('section').filter({has:p.locator('[data-create]')}).first();
 const phase=p=>panel(p).locator('h3').first();
 await phase(a).waitFor();await phase(b).waitFor();
 const pages=[a,b], turns=new Set(), reports=new Set();
 const window=p=>p.locator('.rift-action-dialog');
 for(const p of pages){assert.equal(await p.getByLabel('Ritmo visual').inputValue(),'manual');assert.ok(await p.locator('.rift-phase-steps').count());assert.equal(await p.locator('.rift-stack').count(),5);assert.ok(await p.locator('.rift-glossary').count());}
 for(let i=0;i<500;i++){
  const t=await phase(a).textContent();
  if(!t.includes('playing')){assert.equal(await phase(b).textContent(),t);console.log('PASS complete online game',t,'players',turns.size);assert.equal(turns.size,2);assert.ok(reports.has('Reclutamiento')&&reports.has('Combate')&&reports.has('Descanso y cambio de turno'));break}
  const n=Number(t.match(/Turno (\d+)/)[1]);turns.add(n);const p=n===1?a:b, q=panel(p);
  const old=await phase(p).textContent();
  const handCards=client=>panel(client).getByText('Tu mano',{exact:true}).locator('xpath=following-sibling::div[1]').locator('article');
  await handCards(p).first().waitFor();
  const other=p===a?b:a;
  const privateNames=await handCards(other).allTextContents();
  const action=old.includes('recruit')?'Confirmar reclutamiento':old.includes('die')?'Confirmar columna':old.includes('rest')?'Descansar y pasar turno':old.includes('challenge')?'Resolver desafío':null;
  if(action==='Confirmar reclutamiento'){await q.getByText('Tu mano',{exact:true}).locator('xpath=following-sibling::div[1]').locator('article').first().click();await p.getByRole('button',{name:'Elegir este aliado',exact:true}).click();await q.getByText('Tablero',{exact:true}).locator('xpath=following-sibling::div[1]').locator('article').first().click();await p.getByRole('button',{name:'Elegir esta columna',exact:true}).click()}
  if(action==='Confirmar columna'){await q.getByText('Tablero',{exact:true}).locator('xpath=following-sibling::div[1]').locator('article').first().click();await p.getByRole('button',{name:'Elegir esta columna',exact:true}).click();}
  const skip=q.getByRole('button',{name:'Omitir habilidad',exact:true});
  if(action)await q.getByRole('button',{name:action,exact:true}).click();else if(await skip.count())await skip.click();else await q.getByRole('button',{name:'Resolver combate',exact:true}).click();
  await Promise.all(pages.map(client=>window(client).waitFor()));
  const report=await window(a).textContent();
  assert.equal(await window(b).textContent(),report);
  for(const name of privateNames.map(t=>t.replace(/^\d+\. /,'').split(' · ')[0])){
   assert.ok(!report.includes(name),'Carta privada mostrada: '+name);
  }
  reports.add(await window(a).locator('h2').textContent());
  await window(p).getByRole('button',{name:'Continuar'}).click();
  assert.ok(await window(other).isVisible());
  await window(other).getByRole('button',{name:'Continuar'}).click();
  await Promise.all(pages.map(async client=>assert.equal(await window(client).count(),0)));
  assert.equal(await phase(a).textContent(),await phase(b).textContent());
  if(i===499)throw Error('Game did not finish');
 }
}finally{await browser.close();server.close();await rm(dir,{recursive:true,force:true})}
