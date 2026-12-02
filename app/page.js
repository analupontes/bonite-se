'use client';
import {useEffect,useState} from 'react';
const W='https://wa.me/5543996174585?text='+encodeURIComponent('Oi, bonita! Vim pelo link do Instagram! Poderia me ajudar?');
const E=['💄','💅','💋','🪞','✨','🌸','👄','🎀','💖','🧴','🌷','💝'];
export default function P(){
 const [n,setN]=useState(1),[bad,setBad]=useState(false);
 useEffect(()=>{
  const p=new URLSearchParams(location.search).get('p')||'direto';
  fetch('/api/click',{method:'POST',keepalive:true,body:JSON.stringify({p})}).catch(()=>{});
  const i=setInterval(()=>setN(x=>x+1),1000),t=setTimeout(()=>location.replace(W),3500);
  return()=>{clearInterval(i);clearTimeout(t)};
 },[]);
 return <main className="hero">
  <i className="blob b1"/><i className="blob b2"/><i className="blob b3"/>
  {Array.from({length:16},(_,i)=><span key={i} className="fl" aria-hidden="true" style={{left:(i*29+7)%96+'%',fontSize:18+(i*7)%26,animationDuration:9+(i*5)%9+'s',animationDelay:-((i*1.7)%12)+'s',...(i%3?{}:{filter:'blur(2px)'})}}>{E[i%E.length]}</span>)}
  <section className="card">
   <div className="logo">{bad?<b>Oi,<br/>Bonita!</b>:<img src="https://cdn.files.joaoricardo.space/oibonita.enc" alt="Oi, Bonita!" onError={()=>setBad(true)}/>}</div>
   <h1 className="t">Bonite-se!</h1>
   <p className="sub">Já já você fala com a gente 💖</p>
   <div className="bar"><i/></div>
   <div className="red" role="status">{'Redirecionando'.split('').map((c,i)=><span key={i} style={{animationDelay:i*.08+'s'}}>{c}</span>)}<span className="dots" style={{animationDelay:'1.2s'}}>{'.'.repeat(Math.min(n,4))}</span></div>
   <a className="wa" href={W}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 20l1.3-5.2A8.4 8.4 0 1 1 21 11.5z"/></svg>Abrir WhatsApp agora</a>
   <div className="ft">Oi, Bonita! · Quatiguá</div>
  </section>
 </main>}
