// Builds ../index.html from template.html, drawing the characters as inline SVG.
// Run: node _build/build.js
const fs=require('fs'),vm=require('vm'),path=require('path');
const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'charlib.js'),'utf8')+';this.CH=CH;this.sh=sh;',ctx);
const svg=(n,label)=>`<svg viewBox="0 6 120 134" role="img" aria-label="${label||n}" class="art">${n==='Tortu'?'':ctx.sh(30)}${ctx.CH[n]()}</svg>`;
let t=fs.readFileSync(path.join(__dirname,'template.html'),'utf8');
t=t.replace(/\{\{CH:(\w+)(?::([^}]*))?\}\}/g,(_,n,l)=>svg(n,l));
fs.writeFileSync(path.join(__dirname,'..','index.html'),t);
console.log('index.html',t.length,'bytes');
