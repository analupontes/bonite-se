'use client';
import {useEffect,useState} from 'react';
const W='https://wa.me/5543996174585?text='+encodeURIComponent('Oi, bonita! Vim pelo link do Instagram! Poderia me ajudar?');
const E=['💄','💅','💋','🪞','✨','🌸','👄','🎀','💖','🧴'];
export default function P(){
 const [n,setN]=useState(1);
 useEffect(()=>{
  const p=new URLSearchParams(location.search).get('p')||'direto';
  fetch('/api/click',{method:'POST',keepalive:true,body:JSON.stringify({p})}).catch(()=>{});
  const i=setInterval(()=>setN(x=>x+1),1000),t=setTimeout(()=>location.replace(W),3500);
  return()=>{clearInterval(i);clearTimeout(t)};
 },[]);
 return <main>
  <style>{`main{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:40px 16px;text-align:center;overflow:hidden;position:relative;background:linear-gradient(135deg,#ff9ac8,#ffd1a9,#e0a8ff,#ff7eb3);background-size:300% 300%;animation:bg 8s ease infinite}
  @keyframes bg{50%{background-position:100% 100%}}
  @keyframes up{from{transform:translateY(105vh) rotate(0)}to{transform:translateY(-15vh) rotate(360deg)}}
  @keyframes w{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}
  .e{position:absolute;top:0;animation:up linear infinite;opacity:.75;z-index:0}
  img{width:min(70vw,300px);z-index:1;filter:drop-shadow(0 8px 20px #0003)}
  h1{color:#fff;font-size:clamp(28px,8vw,48px);text-shadow:0 3px 12px #b0003a66;margin:0;z-index:1}
  .w span{display:inline-block;animation:w 1.1s ease-in-out infinite}
  .btn{z-index:1;color:#fff;font-size:14px}`}</style>
  {Array.from({length:18},(_,i)=><span key={i} className="e" style={{left:(i*37)%100+'%',fontSize:20+(i%4)*10,animationDuration:6+(i%5)*2+'s',animationDelay:-(i*1.3)+'s'}}>{E[i%E.length]}</span>)}
  <img src="https://cdn.files.joaoricardo.space/oibonita.enc" alt="Oi, Bonita!"/>
  <h1>💄 Bonite-se! ✨<br/><small style={{fontSize:'.45em'}}>Já já você fala com a gente 💖</small></h1>
  <div className="btn"><h1 className="w">{'Redirecionando'.split('').map((c,i)=><span key={i} style={{animationDelay:i*0.09+'s'}}>{c}</span>)}<span style={{animationDelay:'1.3s'}}>{'.'.repeat(Math.min(n,4))}</span></h1>
  <p><a href={W} style={{color:'#fff'}}>Não abriu? Toque aqui</a></p></div>
 </main>}
