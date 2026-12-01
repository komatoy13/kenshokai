const { JSDOM } = require('jsdom');
const APP=require('path').resolve(__dirname,'../index.html');
JSDOM.fromFile(APP,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,url:'file://'+APP,beforeParse:w=>{w.scrollTo=()=>{};w.confirm=()=>true;}}).then(dom=>{setTimeout(()=>{
 const w=dom.window,errs=[];w.addEventListener('error',e=>errs.push(e.message));
 for(let i=0;i<=8;i++){try{w.sw(i);}catch(e){errs.push('sw'+i+':'+e.message);}}
 const p=JSON.parse(w.eval("JSON.stringify(piParseAll('7人目　11/3入信 サンタン　サビナ 07.12.12 兵庫県神戸市中央区東雲通２丁目２−１ 東雲レジデンス3-D 加藤正典'))"))[0];
 console.log('tabs ok, errors:',JSON.stringify(errs),'| paste-import:',p.sei,p.mei,p.city,p.shokai);
 process.exit(0);},500);});
