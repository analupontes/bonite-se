'use client';
import {useState} from 'react';
const Bars=({t,o})=>{const m=Math.max(1,...Object.values(o));return <div className="c"><h3>{t}</h3>{Object.entries(o).map(([k,v])=><div className="b" key={k}><span>{k}</span><i style={{width:v/m*100+'%'}}/><b>{v}</b></div>)}</div>};
export default function A(){
 const [pw,setPw]=useState(''),[d,setD]=useState(null),[m,setM]=useState('');
 const h={'x-pass':pw};
 const load=async()=>{const r=await fetch('/api/admin',{headers:h});r.ok?setD(await r.json()):setM('Senha incorreta')};
 const csv=async()=>{const r=await fetch('/api/admin?csv=1',{headers:h}),a=document.createElement('a');a.href=URL.createObjectURL(await r.blob());a.download='cliques.csv';a.click()};
 const mail=async()=>{setM('Enviando...');const r=await fetch('/api/report',{method:'POST',headers:h});setM(r.ok?'E-mail enviado! 💌':'Erro ao enviar')};
 return <div style={{minHeight:'100vh',padding:20,background:'linear-gradient(135deg,#ffe0f0,#ffeede,#f0e0ff)'}}>
 <style>{`.c{background:#fff;border-radius:16px;padding:16px;margin:12px 0;box-shadow:0 4px 16px #d6226f22}.b{display:flex;align-items:center;gap:8px;margin:4px 0}.b span{width:70px;font-size:13px}.b i{height:14px;border-radius:7px;background:linear-gradient(90deg,#ff4fa3,#ff9a5a)}button{background:#d6226f;color:#fff;border:0;border-radius:20px;padding:10px 18px;margin:4px;cursor:pointer}table{width:100%;font-size:13px;border-collapse:collapse}td,th{padding:4px;border-bottom:1px solid #eee;text-align:left}`}</style>
 <h1 style={{color:'#d6226f'}}>💄 Bonite-se · Painel</h1>
 {!d?<><input type="password" placeholder="Senha" value={pw} onChange={e=>setPw(e.target.value)} style={{padding:10,borderRadius:10,border:'1px solid #ccc'}}/><button onClick={load}>Entrar</button></>:<>
 <div className="c"><h2>{d.total} cliques · {d.month} neste mês ✨</h2><button onClick={csv}>⬇️ Baixar planilha</button><button onClick={mail}>💌 Enviar por e-mail</button></div>
 <Bars t="Por mês" o={d.byMonth}/><Bars t="Por dia (mês atual)" o={d.byDay}/><Bars t="Por publicação" o={d.byPost}/><Bars t="Por horário" o={d.byHour}/><Bars t="Dispositivo" o={d.byDevice}/>
 <div className="c"><h3>Últimos cliques</h3><table><thead><tr><th>Data</th><th>Hora</th><th>Publicação</th><th>Aparelho</th></tr></thead><tbody>{d.rows.map((x,i)=><tr key={i}><td>{x.l.slice(0,10)}</td><td>{x.l.slice(11)}</td><td>{x.p}</td><td>{x.d}</td></tr>)}</tbody></table></div></>}
 <p>{m}</p></div>}
