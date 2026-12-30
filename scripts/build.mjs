import {build} from 'esbuild';import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});
const result=await build({entryPoints:['src/main.js'],bundle:true,minify:true,target:['chrome90','safari15','firefox90'],format:'iife',write:false,legalComments:'none'});
const code=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const css=await readFile('src/style.css','utf8');let html=await readFile('index.html','utf8');
html=html.replace('<link rel="stylesheet" href="./src/style.css">','<style>'+css+'</style>').replace('<script type="module" src="./src/main.js"></script>','<script>'+code+'</script>');
await writeFile('dist/index.html',html);await writeFile('dist/Black-Navy-War-2-Full.html',html);
console.log('Single-file offline HTML: '+Buffer.byteLength(html)+' bytes');
