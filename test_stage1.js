const { JSDOM } = require('jsdom');
const APP=require('path').resolve(__dirname,'../index.html');
let pass=0,fail=0;
function ok(c,m,x){ if(c){pass++;console.log('  PASS  '+m);}else{fail++;console.log('  FAIL  '+m+(x!==undefined?'  → '+JSON.stringify(x):''));} }
function load(){return new Promise(res=>{JSDOM.fromFile(APP,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,url:'file://'+APP,beforeParse:w=>{w.scrollTo=function(){};w.confirm=function(){return true;};}}).then(dom=>{const errs=[];dom.window.addEventListener('error',e=>errs.push(String(e.message)));setTimeout(()=>res({w:dom.window,errs}),500);});});}
(async function(){
  const t=await load(), w=t.w, d=w.document;
  // 名簿: 東班に中村誠・中村花・山田、西班に中村誠二(別班同姓)・田中
  w.eval(`
    roster.length=0;
    [['中村','誠','東'],['中村','花','東'],['山田','太','東'],['中村','健','西'],['田中','一','西'],['小林','太郎','西'],['小林','次郎','東']].forEach(function(a,i){roster.push({id:i+1,sei:a[0],mei:a[1],han:a[2],aggTarget:true,nyushin:'',shokai:''});});
    hanList=[{name:'東'},{name:'西'}]; saveRoster(); initAggData(); buildHanSelects(); renderAggTable();`);
  console.log('\n[同姓の表示（班をまたぐ）]');
  const sn=n=>w.eval("shortName("+JSON.stringify(n)+",[])");
  ok(sn('中村誠')==='中村誠'&&sn('中村花')==='中村花'&&sn('中村健')==='中村健','中村は班をまたいでも名前1文字目まで',[sn('中村誠'),sn('中村花'),sn('中村健')]);
  ok(sn('山田太')==='山田'&&sn('田中一')==='田中','同姓なしは名字だけ');
  ok(sn('小林太郎')==='小林太'&&sn('小林次郎')==='小林次','1文字目で区別できればそこまで',[sn('小林太郎'),sn('小林次郎')]);
  w.eval("roster.push({id:99,sei:'小林',mei:'太一',han:'西',aggTarget:true,nyushin:'',shokai:''});initAggData();");
  ok(sn('小林太郎')==='小林太郎'&&sn('小林太一')==='小林太一','1文字目が同じなら区別できるまで伸ばす',[sn('小林太郎'),sn('小林太一')]);
  w.eval("roster.pop();initAggData();");

  console.log('\n[メール：ABC表記・前回・誓願・班名]');
  w.eval("activeItemIds=['sobu','sunday'];");
  const setG=(han,name,g)=>w.eval("aggData[memberKey("+JSON.stringify(han)+","+JSON.stringify(name)+")].sobu.grab="+JSON.stringify(g));
  setG('東','中村誠','A');setG('東','中村花','B');setG('東','山田太','C');setG('西','中村健','A');
  w.eval("aggHistory=[{date:'2026-11-23',summary:{sobu:{label:'総部集会',type:'grab_check',count:10,grabW:5}}},{date:'2026-11-30',summary:{sobu:{label:'総部集会',type:'grab_check',count:12,grabW:6}}}];");
  d.getElementById('agg-date').value='2026-12-07';
  w.generateMail();
  let txt=d.getElementById('ml-text').value; console.log(txt.split('\n').map(l=>'    '+l).join('\n'));
  ok(/総部集会掴み　A2名、B1名、C1名（2\.7）／前回12名／誓願14名/.test(txt),'ABC別人数・点・前回・誓願（12→14）');
  ok(!/掴み　\d+名（/.test(txt),'合計名は出さない');
  ok(/\n東班：A中村誠、B中村花、C山田\n西班：A中村健、?\n?/.test(txt)||/東班：A中村誠、B中村花、C山田/.test(txt),'班名付きの行');
  ok(/\n西班：A中村健\n/.test(txt),'西班の行');
  ok(/日曜勤行結果　0名\n東班：\n西班：\n/.test(txt),'いない班も班名だけ残す（行の位置は変えない）',txt);
  console.log('\n[割合を変更：15%・呼び名「目標」]');
  w.eval("mailCfg.targets.sobu={label:'目標',rate:0.15};");
  w.generateMail(); txt=d.getElementById('ml-text').value;
  ok(/前回12名／目標14名/.test(txt),'12×1.15=13.8→14',txt.split('\n')[1]);
  w.eval("aggHistory[1].summary.sobu.count=10;"); w.generateMail(); txt=d.getElementById('ml-text').value;
  ok(/前回10名／目標12名/.test(txt),'10×1.15=11.5→12（切り上げ）');
  w.eval("mailCfg.targets.sobu={label:'誓願',rate:0.1};"); w.generateMail(); txt=d.getElementById('ml-text').value;
  ok(/前回10名／誓願11名/.test(txt),'10×1.1=11ちょうど→11（誤差で12にならない）');
  w.eval("aggHistory=[];"); w.generateMail(); txt=d.getElementById('ml-text').value;
  ok(/総部集会掴み　A2名、B1名、C1名（2\.7）\n/.test(txt)&&!/前回/.test(txt),'前回の記録がなければ付けない');
  w.eval("aggHistory=[{date:'2026-12-07',summary:{sobu:{count:99}}},{date:'2026-11-30',summary:{sobu:{count:12}}}];"); w.generateMail(); txt=d.getElementById('ml-text').value;
  ok(/前回12名/.test(txt),'報告日当日の記録は「前回」に使わない');
  console.log('\n[設定画面]');
  w.sw(5); ok(d.querySelectorAll('#ml-cfg [data-mailcfg]').length>=2*8,'項目ごとの設定欄が出る',d.querySelectorAll('#ml-cfg [data-mailcfg]').length);
  const rate=d.querySelector('#ml-cfg input[data-id="sobu"]'); rate.value='15'; rate.dispatchEvent(new w.Event('change',{bubbles:true}));
  ok(w.eval('mailCfg.targets.sobu.rate')===0.15,'％の入力が割合に反映',w.eval('mailCfg.targets.sobu'));
  console.log('\n[見出しの固定]');
  const css=require('fs').readFileSync(require('path').resolve(__dirname,'../css/style.css'),'utf8');
  ok(/\.agg-tbl thead th\{position:sticky;top:0/.test(css)&&/\.agg-wrap\{overflow:auto;[^}]*max-height/.test(css),'見出し行の sticky と縦スクロール枠');
  ok(/td\.name-cell\{position:sticky;left:0/.test(css),'氏名列の sticky');
  ok(t.errs.length===0,'実行時エラーなし',t.errs);
  console.log('\n結果: PASS '+pass+' / FAIL '+fail); process.exit(fail?1:0);
})();
