import {createCipheriv,createDecipheriv,randomBytes,scryptSync} from 'node:crypto';
const R=process.env.GH_REPO,B=process.env.GH_BRANCH||'main';
let K;const key=()=>K||(K=scryptSync(process.env.VAULT_SECRET,'bonite-se/v1',32,{N:32768,r:8,p:1,maxmem:64*1024*1024}));
// AES-256-GCM; o caminho do arquivo entra como AAD (chunk não pode ser trocado de lugar); padding fixo de 256 bytes
const enc=(o,aad)=>{const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key(),iv);c.setAAD(Buffer.from(aad));
 let j=Buffer.from(JSON.stringify(o));if(j.length<256)j=Buffer.concat([j,Buffer.alloc(256-j.length,32)]);
 const ct=Buffer.concat([c.update(j),c.final()]);return Buffer.concat([iv,c.getAuthTag(),ct])};
const dec=(b,aad)=>{const d=createDecipheriv('aes-256-gcm',key(),b.subarray(0,12));d.setAAD(Buffer.from(aad));d.setAuthTag(b.subarray(12,28));return JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]).toString())};
const gh=(p,o={})=>fetch('https://api.github.com/repos/'+R+p,{...o,headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'},cache:'no-store'});
const id=()=>randomBytes(16).toString('hex');
export async function add(o){const p='d/r/'+id(),body=JSON.stringify({message:'.',branch:B,content:enc(o,p).toString('base64')});
 for(let i=0;i<3;i++){const r=await gh('/contents/'+p,{method:'PUT',body});if(r.ok)return;await new Promise(s=>setTimeout(s,300*(i+1)))}
 throw new Error('gh')}
const tree=async()=>(await (await gh(`/git/trees/${B}?recursive=1`)).json()).tree.filter(x=>x.path.startsWith('d/')&&x.type==='blob');
const C=new Map();
const get=async x=>{if(!C.has(x.sha)){const j=await (await gh('/git/blobs/'+x.sha)).json();C.set(x.sha,dec(Buffer.from(j.content,'base64'),x.path))}return C.get(x.sha)};
async function all(L){const o=[];for(let i=0;i<L.length;i+=20)o.push(...await Promise.all(L.slice(i,i+20).map(get)));return o}
const f=t=>new Date(t).toLocaleString('sv-SE',{timeZone:'America/Sao_Paulo'});
export async function rows(){return (await all(await tree())).flat().sort((x,y)=>y.t.localeCompare(x.t)).map(x=>({...x,l:f(x.t)}))}
// junta cliques soltos em chunks maiores (100 por arquivo) com UM commit só
export async function compact(){
 const t=(await tree()).filter(x=>x.path.startsWith('d/r/')).slice(0,400);
 if(t.length<50)return 0;
 const a=await all(t),e=t.map(x=>({path:x.path,mode:'100644',type:'blob',sha:null}));
 for(let i=0;i<a.length;i+=100){const p='d/s/'+id();
  const b=await (await gh('/git/blobs',{method:'POST',body:JSON.stringify({content:enc(a.slice(i,i+100),p).toString('base64'),encoding:'base64'})})).json();
  e.push({path:p,mode:'100644',type:'blob',sha:b.sha})}
 const h=(await (await gh('/git/ref/heads/'+B)).json()).object.sha;
 const bt=(await (await gh('/git/commits/'+h)).json()).tree.sha;
 const nt=await (await gh('/git/trees',{method:'POST',body:JSON.stringify({base_tree:bt,tree:e})})).json();
 const c=await (await gh('/git/commits',{method:'POST',body:JSON.stringify({message:'.',tree:nt.sha,parents:[h]})})).json();
 return (await gh('/git/refs/heads/'+B,{method:'PATCH',body:JSON.stringify({sha:c.sha})})).ok?t.length:0}
export const ok=q=>q.headers.get('x-pass')===process.env.ADMIN_PASSWORD;
const c=(L,k)=>L.reduce((a,x)=>{const v=k(x);a[v]=(a[v]||0)+1;return a},{});
const srt=o=>Object.fromEntries(Object.entries(o).sort());
export function sum(L){const m=f(new Date()).slice(0,7);
return{total:L.length,month:L.filter(x=>x.l.startsWith(m)).length,byMonth:srt(c(L,x=>x.l.slice(0,7))),byDay:srt(c(L.filter(x=>x.l.startsWith(m)),x=>x.l.slice(8,10))),byPost:c(L,x=>x.p),byHour:srt(c(L,x=>x.l.slice(11,13)+'h')),byDevice:c(L,x=>x.d)}}
export const csv=L=>'\ufeffData;Hora;Publicação;Dispositivo\n'+L.map(x=>[x.l.slice(0,10),x.l.slice(11),x.p,x.d].join(';')).join('\n');
