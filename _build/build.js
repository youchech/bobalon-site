// Builds the pages from templates, drawing the characters as inline SVG.
// Run: node _build/build.js
const fs=require('fs'),vm=require('vm'),path=require('path');
const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'charlib.js'),'utf8')+';this.CH=CH;this.sh=sh;',ctx);
const NAMES=['Bobo','Kiki','Lala','Fofo','Mishmish','Tortu'];
const svg=(n,label)=>`<svg viewBox="0 6 120 134" role="img" aria-label="${label||n}" class="art">${n==='Tortu'?'':ctx.sh(30)}${ctx.CH[n]()}</svg>`;
const chjs=JSON.stringify(Object.fromEntries(NAMES.map(n=>[n,svg(n)])));
const chinner=JSON.stringify(Object.fromEntries(NAMES.map(n=>[n,(n==='Tortu'?'':ctx.sh(30))+ctx.CH[n]()])));
const PAGES=[['template.html','index.html'],['games.html','games/index.html']];
const shell=fs.readFileSync(path.join(__dirname,'doc-shell.html'),'utf8');
for(const [src,out] of [['privacy.html','privacy/index.html'],['terms.html','terms/index.html'],['404.html','404.html']]){
 const body=fs.readFileSync(path.join(__dirname,src),'utf8');const title=/<!--TITLE:(.*?)-->/.exec(body)[1];
 const t=shell.replace('{{TITLE}}',title).replace('{{BODY}}',body.replace(/<!--TITLE:.*?-->\n?/,'')).replace(/\{\{CH:(\w+)(?::([^}]*))?\}\}/g,(_,n,l)=>svg(n,l));
 const dest=path.join(__dirname,'..',out);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,t);console.log(out,t.length,'bytes');
}
for(const [src,out] of PAGES){
 let t=fs.readFileSync(path.join(__dirname,src),'utf8');
 t=t.replace(/\{\{CH:(\w+)(?::([^}]*))?\}\}/g,(_,n,l)=>svg(n,l)).replace('{{CHJS}}',chjs).replace('{{CHINNER}}',chinner);
 const dest=path.join(__dirname,'..',out);fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.writeFileSync(dest,t);console.log(out,t.length,'bytes');
}
