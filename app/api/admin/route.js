import {ok,rows,sum,csv} from '../../../lib/db';
export async function GET(q){
 if(!ok(q))return new Response('no',{status:401});
 const L=await rows();
 if(new URL(q.url).searchParams.get('csv'))return new Response(csv(L),{headers:{'content-type':'text/csv;charset=utf-8'}});
 return Response.json({...sum(L),rows:L.slice(0,100)});
}
