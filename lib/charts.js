const PAL=['#e8337f','#ff8a5c','#b57bff','#12c2e9','#ffb3d1','#7ed957'];
const G=(a,b)=>`getGradientFillHelper('vertical',['${a}','${b}'])`;
// gráficos bonitos via QuickChart (grátis). Gera a URL de um PNG
export function chart(type,title,o){
 const k=JSON.stringify(Object.keys(o)),v=JSON.stringify(Object.values(o)),d=type==='doughnut';
 const ds=type==='line'?`{data:${v},borderColor:'#e8337f',backgroundColor:${G('rgba(232,51,127,.45)','rgba(232,51,127,0)')},fill:true,tension:.4,borderWidth:4,pointRadius:5,pointBackgroundColor:'#fff',pointBorderColor:'#e8337f',pointBorderWidth:3}`
 :d?`{data:${v},backgroundColor:${JSON.stringify(PAL)},borderWidth:4,borderColor:'#fff'}`
 :`{data:${v},backgroundColor:${G('#ff7eb3','#e8337f')},borderRadius:10,maxBarThickness:46}`;
 const cfg=`{type:'${type}',data:{labels:${k},datasets:[${ds}]},options:{layout:{padding:14},plugins:{legend:{display:${d},position:'right',labels:{font:{size:14}}},title:{display:true,text:${JSON.stringify(title)},font:{size:20,weight:'bold'},color:'#3b1030',padding:{bottom:12}},datalabels:{display:ctx=>ctx.dataset.data[ctx.dataIndex]>0,anchor:'${d?'center':'end'}',align:'${d?'center':'top'}',color:'${d?'#fff':'#e8337f'}',font:{weight:'bold',size:13}}}${d?",cutout:'60%'":",scales:{y:{beginAtZero:true,ticks:{precision:0},grid:{color:'#ffe3ef'},border:{display:false}},x:{grid:{display:false}}}"}}}`;
 return 'https://quickchart.io/chart?v=4&backgroundColor=white&w=640&h=320&c='+encodeURIComponent(cfg);
}
