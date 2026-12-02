import ExcelJS from 'exceljs';
import {top} from './db';
const fill=a=>({type:'pattern',pattern:'solid',fgColor:{argb:'FF'+a}});
const hd=c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill=fill('E8337F');c.alignment={horizontal:'center',vertical:'middle'}};
// planilha decorada: aba Resumo (cartões + gráficos) e aba Cliques (tabela com filtro)
export async function xlsx(L,S,pngs,titulo){
 const w=new ExcelJS.Workbook();w.creator='Bonite-se';
 const a=w.addWorksheet('Resumo',{views:[{showGridLines:false}]});
 a.columns=[{width:3},{width:26},{width:18},{width:3},{width:26},{width:18}];
 a.mergeCells('B1:F1');const t=a.getCell('B1');t.value='💄 Bonite-se · '+titulo;t.font={size:20,bold:true,color:{argb:'FFFFFFFF'}};t.fill=fill('E8337F');t.alignment={vertical:'middle',indent:1};a.getRow(1).height=44;
 [['Total de cliques',S.total],['Neste mês',S.month],['Publicação campeã',top(S.byPost)],['Horário de pico',top(S.byHour)]].forEach(([k,v],i)=>{const r=3+i;
  const A=a.getCell(r,2),B=a.getCell(r,3);A.value=k;B.value=v;A.fill=B.fill=fill('FFF0F6');A.font={color:{argb:'FF8A6A80'}};B.font={bold:true,size:14,color:{argb:'FFE8337F'}};B.alignment={horizontal:'right'};a.getRow(r).height=24});
 a.getCell('E3').value='Por publicação';hd(a.getCell('E3'));hd(a.getCell('F3'));
 Object.entries(S.byPost).sort((x,y)=>y[1]-x[1]).slice(0,5).forEach(([k,v],i)=>{a.getCell(4+i,5).value=k;a.getCell(4+i,6).value=v;a.getCell(4+i,5).fill=a.getCell(4+i,6).fill=fill('FFF0F6')});
 pngs.forEach((b,i)=>{const id=w.addImage({buffer:b,extension:'png'});a.addImage(id,{tl:{col:1,row:10+i*14},ext:{width:560,height:280}})});
 const s=w.addWorksheet('Cliques',{views:[{state:'frozen',ySplit:1}]});
 s.columns=[{header:'Data',width:14},{header:'Hora',width:12},{header:'Publicação',width:30},{header:'Aparelho',width:14}];
 s.getRow(1).eachCell(hd);s.getRow(1).height=26;
 L.forEach((x,i)=>{const r=s.addRow([x.l.slice(0,10),x.l.slice(11),x.p,x.d]);if(i%2)r.eachCell(c=>c.fill=fill('FFF0F6'))});
 s.autoFilter='A1:D1';
 return Buffer.from(await w.xlsx.writeBuffer());
}
