import {mkdir,copyFile,cp,rm} from 'node:fs/promises';
const files=['index.html','style.css','manifest.webmanifest','sw.js','ui.mjs','sound.mjs','online.mjs','online-game.mjs','online-panel.mjs','crossover.mjs','battle-controls.mjs','engine.mjs','design24.mjs','identities29.mjs','stories30.mjs','audit.mjs','progress.mjs','persistence.mjs','mission-text.mjs','presentation.mjs','advanced32.mjs','local33.mjs','play33.mjs','local-complete.mjs','art.mjs'];
await rm('dist',{recursive:true,force:true});
await mkdir('dist');
for(const f of files)await copyFile(f,'dist/'+f);
await cp('assets','dist/assets',{recursive:true});
console.log('Distribución preparada: '+files.length+' archivos y recursos');
