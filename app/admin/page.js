'use client';
import {useState,useMemo} from 'react';
const PAL=['#e8337f','#ff8a5c','#b57bff','#12c2e9','#ffb3d1'],WD=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const mx=o=>Math.max(1,...Object.values(o)),top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0]||'—';
const Hb=({o})=>{const m=mx(o);return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=><div className="hb" key={k}><span title={k}>{k}</span><s><i style={{width:v/m*100+'%'}}/></s><b>{v}</b></div>)};
const Col=({o})=>{const m=mx(o);return <div className="cw"><div className="col">{Object.entries(o).map(([k,v])=><div key={k} title={`${k}: ${v}`}><i style={{height:v/m*86+'%'}}/>{v||''}<span>{k}</span></div>)}</div></div>};
const Area=({o})=>{const e=Object.entries(o);if(!e.length)return null;const m=mx(o),W=640,H=220,L=30,B=26,T=16,x=i=>e.length>1?L+i*(W-L-12)/(e.length-1):W/2,y=v=>T+(H-T-B)*(1-v/m),pt=e.map(([,v],i)=>[x(i),y(v)]),d=pt.map((p,i)=>(i?'L':'M')+p[0]+','+p[1]).join('');
 return <svg viewBox={`0 0 ${W} ${H}`} width="100%"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8337f" stopOpacity=".4"/><stop offset="1" stopColor="#e8337f" stopOpacity="0"/></linearGradient></defs>
 {[0,.5,1].map(g=><g key={g}><line x1={L} x2={W-6} y1={y(m*g)} y2={y(m*g)} stroke="#ffd9e8" strokeDasharray="4 5"/><text x={L-6} y={y(m*g)+4} textAnchor="end" fontSize="10" fill="#8a6a80">{Math.round(m*g)}</text></g>)}
 <path d={d+`L${pt.at(-1)[0]},${H-B}L${pt[0][0]},${H-B}Z`} fill="url(#ga)"/><path d={d} fill="none" stroke="#e8337f" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>
 {e.map(([k,v],i)=><g key={k}><circle cx={pt[i][0]} cy={pt[i][1]} r="5" fill="#fff" stroke="#e8337f" strokeWidth="3"><title>{k}: {v}</title></circle><text x={pt[i][0]} y={H-8} textAnchor="middle" fontSize="9.5" fill="#8a6a80">{k.slice(8)+'/'+k.slice(5,7)}</text></g>)}</svg>};
const Donut=({o})=>{const e=Object.entries(o),t=e.reduce((a,x)=>a+x[1],0)||1;let a=0;return <div className="dn"><svg viewBox="0 0 42 42" width="140"><circle cx="21" cy="21" r="15.9" fill="none" stroke="#ffe3ef" strokeWidth="6"/>{e.map(([k,v],i)=>{const p=v/t*100,el=<circle key={k} cx="21" cy="21" r="15.9" fill="none" stroke={PAL[i%5]} strokeWidth="6" strokeDasharray={`${p} ${100-p}`} strokeDashoffset={-a}/>;a+=p;return el})}</svg><div>{e.map(([k,v],i)=><p key={k}><u style={{background:PAL[i%5]}}/>{k} · {v} ({Math.round(v/t*100)}%)</p>)}</div></div>};
const Heat=({h})=>{const m=Math.max(1,...h.flat());return <div className="cw"><div className="ht"><span/>{Array.from({length:24},(_,i)=><small key={i}>{i%3?'':i+'h'}</small>)}{h.map((r,w)=>[<small key={'l'+w}>{WD[w]}</small>,...r.map((v,i)=><i key={w+'-'+i} title={`${WD[w]} ${i}h: ${v}`} style={{background:v?`rgba(232,51,127,${.18+v/m*.82})`:'#ffeef5'}}/>)])}</div></div>};
export default function A(){
 const [pw,setPw]=useState(''),[d,setD]=useState(null),[m,setM]=useState(''),[er,setEr]=useState(null),[busy,setB]=useState(false),[q,setQ]=useState('');
 const toast=t=>{setM(t);setTimeout(()=>setM(''),3500)};
 const call=async(u,o={})=>{const r=await fetch(u,{...o,headers:{'x-pass':pw}});if(!r.ok){let j;try{j=await r.json()}catch{j={etapa:'resposta do servidor',erro:'HTTP '+r.status}};setEr({...j,status:r.status});throw 0}setEr(null);return r};
 const load=async()=>{setB(true);try{setD(await(await call('/api/admin')).json())}catch{}setB(false)};
 const csv=async()=>{try{const r=await call('/api/admin?csv=1'),a=document.createElement('a');a.href=URL.createObjectURL(await r.blob());a.download='cliques.csv';a.click()}catch{}};
 const mail=async s=>{toast('Enviando e-mail... ✨');try{const j=await(await call('/api/report'+(s?'?semana=1':''),{method:'POST'})).json();toast(`E-mail enviado! 💌 (${j.cliques} cliques, ${j.graficos} gráficos)`)}catch{toast('Falha ao enviar — veja o erro abaixo')}};
 const rs=useMemo(()=>d?d.rows.filter(x=>x.p.toLowerCase().includes(q.toLowerCase())):[],[d,q]);
 const Err=er&&<div className="err" role="alert"><button onClick={()=>setEr(null)} aria-label="Fechar">✕</button><b>⚠️ Erro na etapa: {er.etapa||'desconhecida'}{er.status?` (HTTP ${er.status})`:''}</b><p>{er.erro}</p>{er.dica&&<p>💡 {er.dica}</p>}{er.codigo&&<small>código: {er.codigo}</small>}</div>;
 if(!d)return <div className="lg"><div className="pn"><h1>💄 Bonite-se</h1><p>Painel de cliques</p><input className="in" type="password" placeholder="Senha" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load()}/><button className="btn" disabled={busy} onClick={load}>{busy?'Entrando...':'Entrar'}</button>{Err}</div>{m&&<div className="toast">{m}</div>}</div>;
 return <div className="adm"><div className="wrap">
  <div className="top"><h1>💄 Bonite-se · Painel</h1><div><button className="btn g" onClick={load}>↻ Atualizar</button><button className="btn g" onClick={csv}>⬇ CSV</button><button className="btn g" onClick={()=>mail(1)}>📅 Resumo da semana</button><button className="btn" onClick={()=>mail(0)}>💌 Relatório completo</button></div></div>
  {Err}
  <div className="kpis"><div className="k"><small>Total de cliques</small><b>{d.total}</b></div><div className="k"><small>Neste mês</small><b>{d.month}</b></div><div className="k"><small>Publicação campeã</small><b>{top(d.byPost)}</b></div><div className="k"><small>Horário de pico</small><b>{top(d.byHour)}</b></div></div>
  <div className="grid">
   <div className="pn s2"><h3>📈 Últimos 14 dias</h3><Area o={d.last}/></div>
   <div className="pn s2"><h3>🔥 Mapa de calor: dia da semana × horário</h3><Heat h={d.heat}/></div>
   <div className="pn"><h3>📍 Por publicação</h3><Hb o={d.byPost}/></div>
   <div className="pn"><h3>📱 Aparelhos</h3><Donut o={d.byDevice}/></div>
   <div className="pn"><h3>📆 Dia da semana</h3><Col o={d.byWd}/></div>
   <div className="pn"><h3>🗓️ Por mês</h3><Col o={d.byMonth}/></div>
   <div className="pn s2"><h3>🕐 Por horário</h3><Col o={d.byHour}/></div>
   <div className="pn s2"><h3>Últimos cliques</h3><input className="in" placeholder="Filtrar por publicação..." value={q} onChange={e=>setQ(e.target.value)} style={{marginBottom:12}}/><div className="tw"><table><thead><tr><th>Data</th><th>Hora</th><th>Publicação</th><th>Aparelho</th></tr></thead><tbody>{rs.map((x,i)=><tr key={i}><td>{x.l.slice(0,10)}</td><td>{x.l.slice(11)}</td><td>{x.p}</td><td>{x.d}</td></tr>)}</tbody></table></div></div>
  </div></div>{m&&<div className="toast">{m}</div>}</div>}
