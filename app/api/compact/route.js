import {ok,compact,fail} from '../../../lib/db';
export async function GET(q){
 if(!ok(q)&&q.headers.get('authorization')!=='Bearer '+process.env.CRON_SECRET)return Response.json({ok:false,erro:'Não autorizado'},{status:401});
 try{return Response.json({ok:true,compactados:await compact()})}catch(e){return fail('compactar chunks',e)}
}
