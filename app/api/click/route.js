import {add,fail} from '../../../lib/db';
export async function POST(q){
 const ua=q.headers.get('user-agent')||'';
 if(/bot|crawl|spider|facebookexternalhit|preview/i.test(ua))return Response.json({ok:0});
 let p='direto';try{p=String((await q.json()).p||'direto').slice(0,40)}catch{}
 try{await add({t:new Date().toISOString(),p,d:/mobile|android|iphone/i.test(ua)?'celular':'computador'});return Response.json({ok:1})}
 catch(e){return fail('gravar clique',e)}
}
