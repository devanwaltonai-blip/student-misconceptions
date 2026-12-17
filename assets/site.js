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

// The year and source come from the field record. Each column pairs two
// selected examples from the same group. The 2003 prompt allowed "dead".
const studies = [
  {
    id: 'nara-Atree', place: 'Nara City', group: 'Grade 1',
    no: ['It can’t walk.', 'Six of ten who said no mentioned stillness or being unable to walk.'],
    yes: ['It grows.', 'Three of twelve who said yes cited growth. Two mentioned green leaves.']
  },
  {
    id: 'nagano-5', place: 'Nagano', group: 'Two preschool classes',
    no: ['It stays still.', 'Seven of 42 children who said no pointed to stillness.'],
    yes: ['It gets bigger.', 'Twenty of 66 children who said yes cited growth. Children could give several reasons.']
  },
  {
    id: 'tachinami-5', place: 'Autumn interviews', group: 'Older preschool class', dead: true,
    no: ['Its leaves turn brown.', 'One child saw browning and decay as signs that the azalea was dead.'],
    yes: ['Its leaves turn red.', 'Two children saw leaves changing to red as evidence of life.']
  },
  {
    id: 'saitama14-1', place: 'Saitama', group: 'Older kindergarten class',
    no: ['It can’t talk.', 'One child said a tree couldn’t be alive because it couldn’t speak.'],
    yes: ['Silent things can be alive.', 'Another child challenged the idea that living things have to speak.']
  },
  {
    id: 'kobe24-1', place: 'Kobe', group: 'Older kindergarten class',
    no: ['It doesn’t move.', 'One child said a tree couldn’t be alive because it stood still.'],
    yes: ['Its leaves fall.', 'Another child pointed to falling leaves. The school gave no class totals.']
  }
].map(study => {
  const rows = data.reasons.filter(r => r.record_id === study.id);
  return {...study, rows, year:rows[0].field_year, url:rows[0].url};
});

const selectors = [$('left-year'), $('right-year')];
const narrow = matchMedia('(max-width: 1000px)');
let chosenView;
function voice(study, answer, detailed) {
  const [text, context] = study[answer];
  const yes = answer === 'yes';
  const label = study.dead ? (yes ? 'Alive' : 'Dead') : (yes ? 'Yes' : 'No');
  return '<td class="voice '+answer+'"><div class="side">'+label+
    '<svg aria-hidden="true"><use href="#'+(yes?'sprig':'twig')+'"/></svg></div>'+
    '<b>'+esc(text)+'</b>'+(detailed?'<p>'+esc(context)+'</p>':'')+'</td>';
}
function compareStudies() {
  const mode = chosenView || (narrow.matches ? 'two' : 'all');
  const pair = mode === 'two';
  const visible = pair ? selectors.map(s => studies.find(x => x.year === s.value)) : studies;
  const line = render => '<tr>'+visible.map(render).join('')+'</tr>';
  for (const [i,select] of selectors.entries()) {
    for(const opt of select.options) opt.disabled = opt.value === selectors[1-i].value;
  }
  pressed($('view-mode'),'view',mode);
  $('year-picks').hidden = !pair;
  $('scroll-tip').hidden = pair || !narrow.matches;
  $('voices').className = pair ? 'two' : 'all';
  $('voices').tabIndex = !pair && narrow.matches ? 0 : -1;
  const sameStage = pair && visible.every(study => study.group === 'Older kindergarten class');
  $('same-stage').hidden = sameStage;
  $('voices').innerHTML =
    '<table aria-labelledby="voice-caption"><thead>'+
    line(s => '<th scope="col"><span class="study-year">'+s.year+'</span><span class="place">'+esc(s.place)+'</span><span class="group-name">'+esc(s.group)+'</span></th>')+
    '</thead><tbody>'+line(s=>voice(s,'no',pair))+line(s=>voice(s,'yes',pair))+
    '</tbody><tfoot>'+line(s=>'<td>'+source(s.url, s.year+' source')+'</td>')+'</tfoot></table>';
  $('voices').scrollLeft=0;
}
selectors.forEach((s,i) => {
  for (const study of studies) s.add(new Option(study.year, study.year));
  s.value = (i ? studies.at(-1) : studies[0]).year;
  s.onchange = compareStudies;
});
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => {
  chosenView = b.dataset.view;
  compareStudies();
});
$('same-stage').onclick = () => {
  chosenView = 'two';
  selectors[0].value='2014';
  selectors[1].value='2024';
  compareStudies();
  $('voice-caption').scrollIntoView({block:'start'});
  selectors[0].focus({preventScroll:true});
};
narrow.addEventListener('change', compareStudies);
compareStudies();

// Only include the two studies that count this reason within each judgment.
// The other studies give examples or use a different denominator.
function reasonPlot(theme,judgment,title) {
  const rows = studies.flatMap(study => study.rows.filter(row =>
    row.theme === theme && row.judgment === judgment && row.evidence === 'count among '+judgment));
  const bars = rows.map(row => {
    const value = 100 * Number(row.mentions) / Number(row.base);
    return '<div class="reason-value"><span>'+row.field_year+'</span>'+
      '<span class="reason-track" aria-hidden="true"><i style="width:'+value+'%"></i></span>'+
      '<span class="fraction">'+row.mentions+' of '+row.base+'</span><b>'+pct(value)+'</b></div>';
  }).join('');
  return '<div class="reason-plot '+judgment+'"><h3>'+title+'</h3>'+bars+'</div>';
}
$('reason-bars').innerHTML =
  reasonPlot('movement','no','Stillness among “no” answers')+
  reasonPlot('growth','yes','Growth among “yes” answers');

// Leave the complete reference and BibTeX selectable without JavaScript.
// Local browsers may open a .cff file as text even with a download attribute.
if (location.protocol === 'file:') {
  const cff = $('citation-file');
  cff.removeAttribute('download');
  cff.target = '_blank';
  cff.rel = 'noopener';
  cff.textContent = 'Open CFF ↗';
}
let feedbackTimer;
for (const button of document.querySelectorAll('[data-copy]')) {
  button.onclick = async () => {
    const block = $(button.dataset.copy);
    const bib = block.id === 'bibtex';
    const value = bib ? block.textContent.trim() : block.textContent.trim().replace(/\s+/g,' ');
    const status = $('copy-status');
    clearTimeout(feedbackTimer);
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = (bib ? 'BibTeX' : 'Citation')+' copied.';
      feedbackTimer = setTimeout(()=>{status.textContent='';},3500);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(block);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Text selected. Use your device’s Copy command.';
    }
  };
}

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
