import {ok,compact} from '../../../lib/db';
export async function GET(q){
 if(!ok(q)&&q.headers.get('authorization')!=='Bearer '+process.env.CRON_SECRET)return new Response('no',{status:401});
 return Response.json({compactados:await compact()});
}
