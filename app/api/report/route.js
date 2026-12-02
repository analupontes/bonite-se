import nodemailer from 'nodemailer';
import {ok,rows,sum,csv} from '../../../lib/db';
const ch=(t,o,type='bar')=>'https://quickchart.io/chart?w=560&h=260&c='+encodeURIComponent(JSON.stringify({type,data:{labels:Object.keys(o),datasets:[{label:t,data:Object.values(o),backgroundColor:['#ff4fa3','#ff9a5a','#c471ed','#f7797d','#12c2e9','#ffd1e8']}]},options:{plugins:{title:{display:true,text:t}}}}));
async function go(q){
 if(!ok(q)&&q.headers.get('authorization')!=='Bearer '+process.env.CRON_SECRET)return new Response('no',{status:401});
 const L=await rows(),s=sum(L);
 const img=(t,o,ty)=>`<img src="${ch(t,o,ty)}" style="max-width:100%;border-radius:12px;margin:8px 0"/>`;
 const html=`<div style="font-family:sans-serif;max-width:600px;margin:auto;background:linear-gradient(135deg,#ffe0f0,#ffeede);padding:24px;border-radius:20px"><h1 style="color:#d6226f">💄 Bonite-se · Relatório ✨</h1><p style="font-size:18px"><b>${s.total}</b> cliques no total · <b>${s.month}</b> neste mês 💖</p>${img('Cliques por mês',s.byMonth)}${img('Cliques por dia (mês atual)',s.byDay)}${img('Por publicação',s.byPost,'doughnut')}${img('Por horário',s.byHour)}${img('Dispositivo',s.byDevice,'pie')}<p>💅 A planilha completa está em anexo (abre no Excel/Google Planilhas).</p></div>`;
 const t=nodemailer.createTransport({service:'gmail',auth:{user:process.env.GMAIL_USER,pass:process.env.GMAIL_APP_PASSWORD}});
 await t.sendMail({from:process.env.GMAIL_USER,to:process.env.REPORT_TO,subject:'💄 Bonite-se: relatório de cliques',html,attachments:[{filename:'cliques.csv',content:csv(L)}]});
 return Response.json({ok:1});
}
export {go as GET,go as POST};
