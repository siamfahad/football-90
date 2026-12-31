import {build} from 'esbuild';
import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await cp('public','dist',{recursive:true});
await cp('index.html','dist/index.html');
await build({entryPoints:['src/main.js'],outfile:'dist/game.js',bundle:true,minify:true,format:'esm',target:'es2020'});

await build({entryPoints:['src/lab-main.js'],outfile:'dist/lab/game.js',bundle:true,minify:true,format:'esm',target:'es2022'});
