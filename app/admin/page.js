'use client';
import {useState,useMemo} from 'react';
const PAL=['#e8337f','#ff8a5c','#b57bff','#12c2e9','#ffb3d1'];
const mx=o=>Math.max(1,...Object.values(o));
const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0]||'—';
const Hb=({o})=>{const m=mx(o);return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=><div className="hb" key={k}><span title={k}>{k}</span><s><i style={{width:v/m*100+'%'}}/></s><b>{v}</b></div>)};
const Col=({o})=>{const m=mx(o);return <div className="cw"><div className="col">{Object.entries(o).map(([k,v])=><div key={k} title={v}><i style={{height:v/m*88+'%'}}/>{v}<span>{k}</span></div>)}</div></div>};
const Area=({o})=>{const e=Object.entries(o);if(!e.length)return null;const m=mx(o),W=600,H=170,s=e.length>1?W/(e.length-1):0,pt=e.map(([,v],i)=>[e.length>1?i*s:W/2,H-10-v/m*(H-34)]),d=pt.map((p,i)=>(i?'L':'M')+p[0]+','+p[1]).join('');
 return <><svg viewBox={`0 0 ${W} ${H}`} width="100%"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8337f" stopOpacity=".35"/><stop offset="1" stopColor="#e8337f" stopOpacity="0"/></linearGradient></defs><path d={d+`L${pt.at(-1)[0]},${H}L${pt[0][0]},${H}Z`} fill="url(#g)"/><path d={d} fill="none" stroke="#e8337f" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>{pt.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r="4.5" fill="#fff" stroke="#e8337f" strokeWidth="2.5"/>)}</svg><div className="ax"><span>dia {e[0][0]}</span><span>dia {e.at(-1)[0]}</span></div></>};
const Donut=({o})=>{const e=Object.entries(o),t=e.reduce((a,x)=>a+x[1],0)||1;let a=0;return <div className="dn"><svg viewBox="0 0 42 42" width="140"><circle cx="21" cy="21" r="15.9" fill="none" stroke="#ffe3ef" strokeWidth="6"/>{e.map(([k,v],i)=>{const p=v/t*100,el=<circle key={k} cx="21" cy="21" r="15.9" fill="none" stroke={PAL[i%5]} strokeWidth="6" strokeDasharray={`${p} ${100-p}`} strokeDashoffset={-a}/>;a+=p;return el})}</svg><div>{e.map(([k,v],i)=><p key={k}><u style={{background:PAL[i%5]}}/>{k} · {v}</p>)}</div></div>};
export default function A(){
 const [pw,setPw]=useState(''),[d,setD]=useState(null),[m,setM]=useState(''),[busy,setB]=useState(false),[q,setQ]=useState('');
 const h={'x-pass':pw},toast=t=>{setM(t);setTimeout(()=>setM(''),3500)};
 const load=async()=>{setB(true);const r=await fetch('/api/admin',{headers:h});setB(false);r.ok?setD(await r.json()):toast('Senha incorreta 🔒')};
 const csv=async()=>{const r=await fetch('/api/admin?csv=1',{headers:h}),a=document.createElement('a');a.href=URL.createObjectURL(await r.blob());a.download='cliques.csv';a.click()};
 const mail=async()=>{toast('Enviando e-mail... ✨');const r=await fetch('/api/report',{method:'POST',headers:h});toast(r.ok?'E-mail enviado! 💌':'Erro ao enviar o e-mail')};
 const rs=useMemo(()=>d?d.rows.filter(x=>x.p.toLowerCase().includes(q.toLowerCase())):[],[d,q]);
 if(!d)return <div className="lg"><div className="pn"><h1>💄 Bonite-se</h1><p>Painel de cliques</p><input className="in" type="password" placeholder="Senha" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load()}/><button className="btn" disabled={busy} onClick={load}>{busy?'Entrando...':'Entrar'}</button></div>{m&&<div className="toast">{m}</div>}</div>;
 return <div className="adm"><div className="wrap">
  <div className="top"><h1>💄 Bonite-se · Painel</h1><div><button className="btn g" onClick={load}>↻ Atualizar</button><button className="btn g" onClick={csv}>⬇ Planilha</button><button className="btn" onClick={mail}>💌 Enviar por e-mail</button></div></div>
  <div className="kpis"><div className="k"><small>Total de cliques</small><b>{d.total}</b></div><div className="k"><small>Neste mês</small><b>{d.month}</b></div><div className="k"><small>Publicação campeã</small><b>{top(d.byPost)}</b></div><div className="k"><small>Horário de pico</small><b>{top(d.byHour)}</b></div></div>
  <div className="grid">
   <div className="pn s2"><h3>📈 Cliques por dia (mês atual)</h3><Area o={d.byDay}/></div>
   <div className="pn"><h3>📍 Por publicação</h3><Hb o={d.byPost}/></div>
   <div className="pn"><h3>📱 Aparelhos</h3><Donut o={d.byDevice}/></div>
   <div className="pn"><h3>🗓️ Por mês</h3><Col o={d.byMonth}/></div>
   <div className="pn"><h3>🕐 Por horário</h3><Col o={d.byHour}/></div>
   <div className="pn s2"><h3>Últimos cliques</h3><input className="in" placeholder="Filtrar por publicação..." value={q} onChange={e=>setQ(e.target.value)} style={{marginBottom:12}}/><div className="tw"><table><thead><tr><th>Data</th><th>Hora</th><th>Publicação</th><th>Aparelho</th></tr></thead><tbody>{rs.map((x,i)=><tr key={i}><td>{x.l.slice(0,10)}</td><td>{x.l.slice(11)}</td><td>{x.p}</td><td>{x.d}</td></tr>)}</tbody></table></div></div>
  </div></div>{m&&<div className="toast">{m}</div>}</div>}
