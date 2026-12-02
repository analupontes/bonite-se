import nodemailer from 'nodemailer';
import {ok,rows,sum,fail,need,top,f} from '../../../lib/db';
import {chart} from '../../../lib/charts';
import {xlsx} from '../../../lib/xlsx';
export const maxDuration=60;
const lab=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[/^\d{4}-\d\d-\d\d$/.test(k)?k.slice(8)+'/'+k.slice(5,7):k,v]));
const kp=(a,b)=>`<td style="background:#fff;border-radius:16px;padding:14px 8px;text-align:center"><div style="font-size:12px;color:#8a6a80">${a}</div><div style="font-size:22px;font-weight:700;color:#e8337f">${b}</div></td>`;
async function go(q){
 let etapa='autenticação';
 try{
  if(!ok(q)&&!(process.env.CRON_SECRET&&q.headers.get('authorization')==='Bearer '+process.env.CRON_SECRET))return Response.json({ok:false,etapa,erro:'Não autorizado',dica:'Senha do painel incorreta, ou CRON_SECRET diferente do cadastrado na Vercel.'},{status:401});
  etapa='conferir variáveis de ambiente';need('VAULT_SECRET','GH_TOKEN','GH_REPO','GMAIL_USER','GMAIL_APP_PASSWORD','REPORT_TO');
  const sem=new URL(q.url).searchParams.get('semana'),ago=n=>f(new Date(Date.now()-n*864e5)).slice(0,10),dia=x=>x.l.slice(0,10);
  etapa='ler dados no GitHub';let L=await rows(),ant=0,titulo='Relatório completo';
  if(sem){const a7=ago(7),a14=ago(14);ant=L.filter(x=>dia(x)>a14&&dia(x)<=a7).length;L=L.filter(x=>dia(x)>a7);titulo='Resumo da semana'}
  const S=sum(L,sem?7:14);
  etapa='gerar gráficos';
  const defs=sem?[['line','Cliques por dia',lab(S.last)],['bar','Por publicação',S.byPost],['bar','Por horário',S.byHour],['doughnut','Aparelhos',S.byDevice]]
   :[['line','Últimos 14 dias',lab(S.last)],['bar','Por mês',S.byMonth],['bar','Por publicação',S.byPost],['bar','Por horário',S.byHour],['bar','Dia da semana',S.byWd],['doughnut','Aparelhos',S.byDevice]];
  const pngs=(await Promise.all(defs.map(async([t,ti,o])=>{if(!Object.keys(o).length)return null;try{const r=await fetch(chart(t,ti,o));return r.ok?Buffer.from(await r.arrayBuffer()):null}catch{return null}}))).filter(Boolean);
  etapa='montar a planilha';const buf=await xlsx(L,S,pngs,titulo);
  const dl=ant?Math.round((S.total-ant)/ant*100):null;
  const html=`<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;background:linear-gradient(135deg,#ffe0f0,#ffeede);padding:24px;border-radius:24px"><h1 style="color:#d6226f;margin:0 0 4px">💄 Bonite-se · ${titulo} ✨</h1><p style="color:#8a6a80;margin:0 0 16px">${sem?'Últimos 7 dias':'Todos os cliques'} · gerado em ${f(new Date()).slice(0,16)}</p><table width="100%" cellspacing="8"><tr>${kp('Cliques',S.total)}${kp(sem?'vs semana anterior':'Neste mês',sem?(dl===null?'—':(dl>=0?'+':'')+dl+'%'):S.month)}${kp('Campeã',top(S.byPost))}${kp('Pico',top(S.byHour))}</tr></table>${pngs.map((_,i)=>`<img src="cid:g${i}" width="100%" style="border-radius:16px;margin-top:12px;display:block"/>`).join('')}<p style="color:#8a6a80">📎 A planilha completa, com gráficos, está em anexo.</p></div>`;
  etapa='enviar e-mail pelo Gmail';
  const t=nodemailer.createTransport({service:'gmail',auth:{user:process.env.GMAIL_USER,pass:process.env.GMAIL_APP_PASSWORD}});
  await t.sendMail({from:`Bonite-se <${process.env.GMAIL_USER}>`,to:process.env.REPORT_TO,subject:`💄 Bonite-se: ${titulo.toLowerCase()} (${S.total} cliques)`,html,attachments:[{filename:`bonite-se-${ago(0)}.xlsx`,content:buf},...pngs.map((b,i)=>({filename:`g${i}.png`,content:b,cid:`g${i}`}))]});
  return Response.json({ok:true,cliques:S.total,graficos:pngs.length});
 }catch(e){return fail(etapa,e)}
}
export {go as GET,go as POST};
