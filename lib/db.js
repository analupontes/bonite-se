import {createCipheriv,createDecipheriv,randomBytes,scryptSync} from 'node:crypto';
const R=process.env.GH_REPO,B=process.env.GH_BRANCH||'main';
let K;const key=()=>K||(K=scryptSync(process.env.VAULT_SECRET,'bonite-se/v1',32,{N:32768,r:8,p:1,maxmem:64*1024*1024}));
// AES-256-GCM; o caminho do arquivo entra como AAD (chunk não pode ser trocado de lugar); padding fixo de 256 bytes
const enc=(o,aad)=>{const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key(),iv);c.setAAD(Buffer.from(aad));
 let j=Buffer.from(JSON.stringify(o));if(j.length<256)j=Buffer.concat([j,Buffer.alloc(256-j.length,32)]);
 const ct=Buffer.concat([c.update(j),c.final()]);return Buffer.concat([iv,c.getAuthTag(),ct])};
const dec=(b,aad)=>{const d=createDecipheriv('aes-256-gcm',key(),b.subarray(0,12));d.setAAD(Buffer.from(aad));d.setAuthTag(b.subarray(12,28));return JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]).toString())};
const gh=(p,o={})=>fetch('https://api.github.com/repos/'+R+p,{...o,headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'},cache:'no-store'});
async function J(p,o){const r=await gh(p,o),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(`GitHub ${r.status} em ${p.split('?')[0]}: ${j.message||'erro'}`);return j}
const id=()=>randomBytes(16).toString('hex');
export async function add(o){const p='d/r/'+id(),body=JSON.stringify({message:'.',branch:B,content:enc(o,p).toString('base64')});
 for(let i=0;;i++){try{return await J('/contents/'+p,{method:'PUT',body})}catch(e){if(i>1)throw e;await new Promise(s=>setTimeout(s,300*(i+1)))}}}
const tree=async()=>(await J(`/git/trees/${B}?recursive=1`)).tree.filter(x=>x.path.startsWith('d/')&&x.type==='blob');
const C=new Map();
const get=async x=>{if(!C.has(x.sha)){const j=await J('/git/blobs/'+x.sha);C.set(x.sha,dec(Buffer.from(j.content,'base64'),x.path))}return C.get(x.sha)};
async function all(L){const o=[];for(let i=0;i<L.length;i+=20)o.push(...await Promise.all(L.slice(i,i+20).map(get)));return o}
export const f=t=>new Date(t).toLocaleString('sv-SE',{timeZone:'America/Sao_Paulo'});
export async function rows(){return (await all(await tree())).flat().sort((x,y)=>y.t.localeCompare(x.t)).map(x=>({...x,l:f(x.t)}))}
// junta cliques soltos em chunks maiores (100 por arquivo) com UM commit só
export async function compact(){
 const t=(await tree()).filter(x=>x.path.startsWith('d/r/')).slice(0,400);
 if(t.length<50)return 0;
 const a=await all(t),e=t.map(x=>({path:x.path,mode:'100644',type:'blob',sha:null}));
 for(let i=0;i<a.length;i+=100){const p='d/s/'+id();
  const b=await J('/git/blobs',{method:'POST',body:JSON.stringify({content:enc(a.slice(i,i+100),p).toString('base64'),encoding:'base64'})});
  e.push({path:p,mode:'100644',type:'blob',sha:b.sha})}
 const h=(await J('/git/ref/heads/'+B)).object.sha;
 const bt=(await J('/git/commits/'+h)).tree.sha;
 const nt=await J('/git/trees',{method:'POST',body:JSON.stringify({base_tree:bt,tree:e})});
 const c=await J('/git/commits',{method:'POST',body:JSON.stringify({message:'.',tree:nt.sha,parents:[h]})});
 return (await gh('/git/refs/heads/'+B,{method:'PATCH',body:JSON.stringify({sha:c.sha})})).ok?t.length:0}
export const ok=q=>q.headers.get('x-pass')===process.env.ADMIN_PASSWORD;
const c=(L,k)=>L.reduce((a,x)=>{const v=k(x);a[v]=(a[v]||0)+1;return a},{});
const srt=o=>Object.fromEntries(Object.entries(o).sort());
export const WD=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
export const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0]||'—';
export function sum(L,n=14){const m=f(new Date()).slice(0,7),dc=c(L,x=>x.l.slice(0,10)),last={};
 for(let i=n-1;i>=0;i--){const k=f(new Date(Date.now()-i*864e5)).slice(0,10);last[k]=dc[k]||0}
 const wd=WD.map(()=>0),heat=WD.map(()=>Array(24).fill(0));
 L.forEach(x=>{const w=new Date(x.l.slice(0,10)+'T12:00:00Z').getUTCDay();wd[w]++;heat[w][+x.l.slice(11,13)]++});
 return{total:L.length,month:L.filter(x=>x.l.startsWith(m)).length,last,heat,byWd:Object.fromEntries(WD.map((k,i)=>[k,wd[i]])),byMonth:srt(c(L,x=>x.l.slice(0,7))),byDay:srt(c(L.filter(x=>x.l.startsWith(m)),x=>x.l.slice(8,10))),byPost:c(L,x=>x.p),byHour:srt(c(L,x=>x.l.slice(11,13)+'h')),byDevice:c(L,x=>x.d)}}
export const need=(...k)=>{const m=k.filter(n=>!process.env[n]);if(m.length)throw new Error('Variáveis de ambiente ausentes: '+m.join(', '))};
export function fail(etapa,e,status=500){console.error('[bonite-se]',etapa,e);const m=String(e?.message||e);
 const dica=/ausentes/.test(m)?'Cadastre as variáveis em Vercel > Settings > Environment Variables e faça Redeploy.'
 :/EAUTH|Invalid login|535|Username and Password/i.test(m)?'O Gmail recusou o login: use uma SENHA DE APP (não a senha normal), com verificação em 2 etapas ligada, e confira GMAIL_USER.'
 :/ECONN|ETIMEDOUT|ENOTFOUND|EDNS/i.test(m)?'Falha de rede ao falar com o serviço externo. Tente de novo em instantes.'
 :/GitHub 401/.test(m)?'GH_TOKEN inválido ou expirado. Gere outro token.'
 :/GitHub 403/.test(m)?'Token sem permissão (Contents: Read and write) ou limite de uso do GitHub atingido.'
 :/GitHub 404/.test(m)?'GH_REPO errado (use usuario/repositorio), GH_BRANCH inexistente, ou o token não tem acesso a esse repositório.'
 :/GitHub 409/.test(m)?'O repositório de dados está vazio. Crie-o com um README inicial.'
 :/authenticate data|Unsupported state/i.test(m)?'A VAULT_SECRET atual é diferente da usada quando os dados foram gravados.'
 :'Veja os logs da função em Vercel > Deployments > Functions/Logs para o detalhe completo.';
 return Response.json({ok:false,etapa,erro:m.slice(0,500),dica,codigo:e?.code||null},{status})}
export const csv=L=>'\ufeffData;Hora;Publicação;Dispositivo\n'+L.map(x=>[x.l.slice(0,10),x.l.slice(11),x.p,x.d].join(';')).join('\n');
