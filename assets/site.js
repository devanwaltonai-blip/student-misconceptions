'use strict';
(() => {
const data=window.STUDY;
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=n=>n.toLocaleString('en-US');
const pct=x=>Number(x).toFixed(1)+'%';
const source=(href,label)=>/^https?:\/\//i.test(href)?'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>':'';
const pressed=(container,key,val)=>container.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===String(val))));
const bar=(year,x,cl='')=>'<div class="bar '+cl+'"><span>'+year+'</span><span class="track" aria-hidden="true"><i style="width:'+x+'%"></i></span><b>'+pct(x)+'</b></div>';

// Always use fractions here, including for rounded changes.
function garden(){
  const mode=$('uncertain').value;
  const rows=data.garden.filter(r=>r.site_1977===$('area').value);
  $('bars').innerHTML=rows.map(r=>{
    const unsure=Number(r.unsure_2000);
    const a=100*r.yes_1977/r.n_1977;
    const y=Number(r.yes_2000)+(mode==='upper'?unsure:0);
    const n=Number(r.n_2000)-(mode==='decided'?unsure:0);
    const b=100*y/n;
    const change=(b-a).toFixed(1);
    const sign=Number(change)>0?'+':'';
    return '<div class="band"><div class="group"><strong>'+r.grade_band+'</strong>'+
      '<span>'+sign+change.replace('-','−')+' percentage points</span></div>'+
      '<div class="bars">'+bar(1977,a)+bar(2000,b,'later')+
      '<small>'+r.yes_1977+' of '+r.n_1977+' in 1977 · '+y+' of '+n+' in 2000</small></div></div>';
  }).join('')+'<p class="note">Only the 2000 survey offered “unsure”. '+
    rows[0].unsure_2000+' younger and '+rows[1].unsure_2000+' older pupils chose it. '+
    ({all:'They count toward the total, but only “yes” answers count toward the share shown.',upper:'Here, all “unsure” answers count as “yes” to show the highest possible share.',decided:'The percentages and totals here exclude those pupils.'})[mode]+'</p>';
}
$('area').onchange=$('uncertain').onchange=garden;
garden();

const years={
1961:['Nara City · Grade 1','The tree can’t walk.','Six of ten pupils who said no cited stillness or an inability to walk.','It grows.','Three of twelve pupils who said yes pointed to growth. Two others mentioned green leaves.','nara-Atree'],
1992:['Nagano · Two preschool classes','The tree stays still.','Seven of 42 rejections mentioned stillness.','It gets bigger.','Growth appeared in 20 of 66 affirmative answers. Children could give several reasons.','nagano-5'],
2003:['Autumn interviews · Older preschool class','Its leaves are turning brown.','One child saw browning and decay as signs that the azalea was dead.','Its leaves are turning red.','Two children saw the change to red as evidence that the tree was alive.','tachinami-5'],
2014:['Saitama · Older kindergarten class','A tree can’t talk.','One child treated the absence of speech as evidence against life.','Silent things can be alive.','Another child challenged that rule. A third brought up withering.','saitama14-1'],
2024:['Kobe · Older kindergarten class','It doesn’t move.','A child in a group discussion rejected the idea of a living tree because it stood still.','Its leaves fall.','Another child saw falling leaves as evidence of life. The school published two responses, with no class totals.','kobe24-1']
};
function voices(y){
  const [label,a,b,c,d,id]=years[y];
  const r=data.reasons.find(r=>r.record_id===id);
  const voice=(side,text,note,art)=>'<div class="voice"><div class="side"><span>'+side+'</span><svg aria-hidden="true"><use href="#'+art+'"/></svg></div><b>'+text+'</b><p>'+note+'</p></div>';
  $('voices').innerHTML='<div class="v-title"><span>'+y+' · '+label+'</span>'+source(r.url,'Read the source')+'</div><div class="pair">'+voice(y==='2003'?'Dead':'No',a,b,'twig')+voice(y==='2003'?'Alive':'Yes',c,d,'sprig')+'</div>';
  pressed($('dates'),'year',y);
}
for(const year of Object.keys(years)){
  const b=document.createElement('button'); b.dataset.year=year;b.textContent=year;
  b.onclick=()=>voices(year);$('dates').append(b);
}
voices(1961);

function terms(rule){
  const sel=data.terms.filter(r=>r.scoring===rule);
  const waves=['2007','2011','2015'];
  const labels=[['Growth','growth or development'],['Appearance','appearance'],['Location','location'],['Sun','sun']];
  const line=(title,values)=>'<tr><th scope="row">'+title+'</th>'+values.join('')+'</tr>';
  const series=(kind,field)=>waves.map(y=>sel.find(r=>r.wave===y && (field?r.label_en===field:r.outcome===kind)));
  $('terms').innerHTML='<table aria-label="Mentions per 100 pupils in each survey"><thead><tr><th scope="col">Idea</th>'+waves.map(y=>'<th scope="col">'+y+'</th>').join('')+'</tr></thead><tbody>'+
    labels.map(([title,key])=>line(title,series('',key).map(r=>{
      const v=Number(r.per_100_paper_cases);
      return '<td title="'+r.count+' out of '+r.n+'"><div>'+v.toFixed(1)+'<i aria-hidden="true"><b style="width:'+v*5+'%"></b></i></div></td>';
    }))).join('')+
    '</tbody></table><div class="notes"><p>Bars run from 0 to 20 mentions per 100 pupils. One answer can include several ideas. Growth and sun earned credit. Appearance and location did not.</p>'+
    '<p><b>'+ (rule==='strict'?'Strict scoring excludes':'Lenient scoring accepts')+' single words and references to aging or life.</b> The share earning full credit was '+series('full_credit').map(r=>pct(r.per_100_paper_cases)+' in '+r.wave).join(', ')+'.</p></div>';
  pressed($('lion').querySelector('.switch'),'rule',rule);
}
document.querySelectorAll('[data-rule]').forEach(b=>b.onclick=()=>terms(b.dataset.rule));
terms('strict');

const options=data.equation.filter(r=>r.cycle==='2003');
function selectNumber(k){
  const rows=data.equation.filter(r=>r.option===k).sort((a,b)=>a.cycle-b.cycle);
  const x=rows[0].response.split(' ')[0];
  $('blank').textContent=x;
  $('math-bars').innerHTML='<strong>Fourth graders who chose '+x+'</strong>'+
    rows.map(r=>bar(r.cycle,Number(r.pct_valid))).join('')+'<p class="answer">'+
    (rows[0].correct==='1'?'Both sides equal 11.':x+' + 6 gives '+(Number(x)+6)+' on the right. The left side equals 11.')+'</p>';
  pressed($('answers'),'num',k);
}
options.forEach(r=>{
  const b=document.createElement('button');
  b.dataset.num=r.option;b.textContent=r.response.split(' ')[0];
  b.onclick=()=>selectNumber(r.option);$('answers').append(b);
});
selectNumber('B');

// Values are kept in the same column order as the CSVs for exports.
const collections={
 catalogue:{
  filter:'Topic',all:'All topics',key:'domain',period:'Year label',allYears:'All periods',
  placeholder:'Try moon, fractions or dreams',
  guide:'Rows include observations, response categories and comparison answers. Dates may refer to publication, fieldwork or an estimate.',
  year:r=>r.reference_year
 },
 trees:{
  filter:'Country or setting',all:'All settings',key:'country',period:'Year label',allYears:'All periods',
  placeholder:'Try Japan, stillness or age 5',
  guide:'Tree judgments, related examples and classroom exchanges. We use the field year when known. Only 71 groups enter the baseline tree series.',
  year:r=>r.field_year||r.report_year
 },
 items:{
  filter:'School system',all:'All systems',key:'setting',period:'Grade',allYears:'Both grades',
  placeholder:'Try day and night or M031317',
  guide:'The most popular incorrect choice in 2003, 2007 and 2011, as a weighted share of all valid answers. One record per item and school system.',
  year:r=>r.grade
 }
};
const fold=t=>String(t).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const sliceYear=y=>!y?'Undated':y<1900?'Before 1900':y<1950?'1900–1949':y<1980?'1950–1979':y<2000?'1980–1999':y<2010?'2000–2009':y<2020?'2010–2019':'2020–2025';
let group, filtered=[],page=0;
const perPage=8;
for (const [name,c] of Object.entries(collections)){
  const [columns,...rows]=data[name];
  c.columns=columns;
  c.rows=rows.map(raw=>{
    const r=Object.fromEntries(columns.map((col,i)=>[col,raw[i]]));
    const y=c.year(r);
    return {raw,r,y,category:r[c.key],range:name==='items'?'Grade '+y:sliceYear(y),text:fold(raw.join(' '))};
  });
  if(name!=='items')c.rows.sort((a,b)=>(a.y||9999)-(b.y||9999));
}
const meta=(label,text)=>text?'<p><b>'+label+'</b> &nbsp;'+esc(text)+'</p>':'';
const join=xs=>xs.filter(x=>x!==''&&x!=null).join(' · ');
const titleCase=t=>t.charAt(0).toUpperCase()+t.slice(1);
const keyMap=Object.fromEntries(data.keys.map(r=>[r.item_code,r]));
function record({r,y}){
  let year=y,kind,heading,line,detail;
  if(group==='catalogue'){
    kind=titleCase(r.date_basis);
    heading=r.response;
    line=join([r.domain,r.concept,r.population,r.setting,r.percent?r.percent+'%':'']);
    detail=meta('Task',r.task)+meta('Evidence',join([r.status,r.method,r.measure,r.percent_basis]))+
      meta('Date',join([r.event_date,r.report_year?'Published '+r.report_year:'']))+
      meta('Base',join([r.n?'n = '+r.n:'',r.n_scope]))+meta('Notes',join([r.note,r.quality_flag]))+
      meta('Source',join([r.study,r.locator,r.access]))+source(r.link,'Open source')+' &nbsp; <small>'+esc(join([r.id,r.source_id]))+'</small>';
  }else if(group==='trees'){
    kind=r.field_year?'Fieldwork':r.report_year?'Report':'Date unknown';year=y||'—';
    heading=r.prompt;
    line=join([r.location,r.population,r.target,r.yes_pct!==''?(r.approximate==='1'?'≈ ':'')+r.yes_pct+'% yes':titleCase(r.result)]);
    detail=meta('Answer or context',r.explanation)+meta('Design',join([r.method,r.reason_scope,r.field_period]))+
      meta('Group',join([r.group_n?'n = '+r.group_n:'',r.yes_n!==''?r.yes_n+' yes':'',r.no_n!==''?r.no_n+' no':'',r.other_n!==''?r.other_n+' other':'']))+
      meta('Limits',r.limit)+meta('Source',join([r.citation,r.report_year,r.locator]))+
      source(r.url,'Open source')+' &nbsp; <small>'+esc(r.record_id)+'</small>';
  }else{
    year='Grade '+r.grade;kind='2003–2011';
    heading=r.topic+' · '+r.setting;
    const key=keyMap[r.item_code];
    line=join([r.item_code,titleCase(r.pattern),['2003','2007','2011'].map(y=>pct(r['pct_valid_'+y])).join(' → ')]);
    detail=['2003','2007','2011'].map(y=>meta(y,r['response_'+y]+' ('+pct(r['pct_valid_'+y])+')')).join('')+
       meta('Correct choice',key[key.correct])+meta('Limits',r.warning||'A leading wrong option alone does not establish why a pupil chose it.')+source(key.item_url,'Open released item');
  }
  return '<details class="match"><summary><span class="year">'+esc(year)+'<small>'+esc(kind)+'</small></span><span><strong>'+esc(heading)+'</strong><small>'+esc(line)+'</small></span></summary><div class="extra">'+detail+'</div></details>';
}
function showPage(){
  const start=page*perPage, n=filtered.length;
  $('matches').innerHTML=n?filtered.slice(start,start+perPage).map(record).join(''):'<p style="padding:26px 0">No matching records. Try a broader phrase or reset the filters.</p>';
  $('total').textContent=n?number(start+1)+'–'+number(Math.min(start+perPage,n))+' of '+number(n):'0 records';
  $('page').textContent=n?'Page '+(page+1)+' of '+Math.ceil(n/perPage):'';
  $('prev').disabled=!page;
  $('next').disabled=start+perPage>=n;
  $('export').disabled=!n;
}
function search(){
  const tokens=fold($('q').value.trim()).split(/\s+/);
  const cat=$('filter').value,range=$('period').value;
  filtered=collections[group].rows.filter(row=>(!cat||row.category===cat)&&(!range||row.range===range)&&tokens.every(t=>row.text.includes(t)));
  page=0;showPage();
}
function optionsFor(el,label,values){
  el.replaceChildren(new Option(label,''));
  for(const value of new Set(values))el.add(new Option(value,value));
}
function switchGroup(name){
  group=name;
  const c=collections[name];
  pressed(document.querySelector('.tabs'),'group',name);
  $('q').value='';$('q').placeholder=c.placeholder;
  $('guide').textContent=c.guide;
  $('filter-title').textContent=c.filter;
  $('period-title').textContent=c.period;
  optionsFor($('filter'),c.all,c.rows.map(s=>s.category).sort((a,b)=>a.localeCompare(b)));
  optionsFor($('period'),c.allYears,c.rows.map(s=>s.range));
  search();
}
$('query').onsubmit=e=>e.preventDefault();
$('query').onreset=e=>{e.preventDefault();switchGroup(group);$('q').focus()};
$('q').oninput=$('period').onchange=$('filter').onchange=search;
document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>switchGroup(b.dataset.group));
function go(delta){
  page+=delta;showPage();$('total').scrollIntoView({block:'start',behavior:'instant'});
  $('matches').querySelector('summary')?.focus({preventScroll:true});
}
$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);
$('export').onclick=()=>{
  if(!filtered.length)return;
  const escape=v=>'"'+v.replaceAll('"','""')+'"';
  const text=[collections[group].columns,...filtered.map(x=>x.raw)].map(row=>row.map(escape).join(',')).join('\r\n');
  const uri=URL.createObjectURL(new Blob(['\uFEFF',text,'\r\n'],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=uri;a.download='misconceptions-'+group+'.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(uri),3000);
};
switchGroup('catalogue');
})();
