import {ok,rows,sum,csv,fail,need} from '../../../lib/db';
export async function GET(q){
 if(!ok(q))return Response.json({ok:false,etapa:'autenticação',erro:'Senha incorreta'},{status:401});
 try{need('VAULT_SECRET','GH_TOKEN','GH_REPO');const L=await rows();
  if(new URL(q.url).searchParams.get('csv'))return new Response(csv(L),{headers:{'content-type':'text/csv;charset=utf-8'}});
  return Response.json({...sum(L),rows:L.slice(0,100)});
 }catch(e){return fail('ler dados no GitHub',e)}
}
