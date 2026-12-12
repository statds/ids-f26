const rateBands = [
 {colour:'#5de2b1', label:'Lower'},
 {colour:'#ffc46b', label:'Elevated'},
 {colour:'#ff596e', label:'Higher'}
];
function rateBand(rate){
 if(rate < corridorReferenceRate)return rateBands[0];
 if(rate < 2*corridorReferenceRate)return rateBands[1];
 return rateBands[2];
}
const rateScale=document.getElementById('rate-scale');
for(const band of rateBands){
 const item=document.createElement('span');
 item.style.setProperty('--band',band.colour);
 item.textContent=band.label;
 rateScale.append(item);
}
const benchmark=document.createElement('small');
benchmark.textContent='Mansfield CT 195 average: '+corridorReferenceRate.toFixed(2)+' · Elevated ≥ average · Higher ≥ 2× average';
rateScale.parentElement.append(benchmark);
function rateText(section){
 const sensitivity=section.matched4 <= 5 ? ' Based on '+section.matched4+' matched crashes. One additional crash would raise this rate by '+(1e6/section.vmt4).toFixed(2)+'.' : '';
 return rateBand(section.rate).label+' · '+section.rate.toFixed(2)+' matched crashes per million vehicle-miles ('+section.matched4+' crashes / '+section.vmt4.toLocaleString('en-US')+' vehicle-miles, 2021–2024).'+sensitivity;
}
function showSections(path,pts){
 const edges=new Map();
 for(let j=1;j<path.length;j++)edges.set([path[j-1],path[j]].sort((a,b)=>a-b).join(','),j);
 const matches=corridorSections.map(s=>[s,s.keys.filter(k=>edges.has(k)).map(k=>edges.get(k)).sort((a,b)=>a-b)]).filter(m=>m[1].length).sort((a,b)=>a[1][0]-b[1][0]);
 if(!matches.length)return;
 const picks=new Map();
 for(const [key,reason] of [['total','Most matched crashes'],['harm','Most injury or fatal crashes']]){
  const peak=Math.max(...matches.map(([s])=>s[key]));
  if(!peak)continue;
  const tied=matches.filter(([s])=>s[key]===peak);
  const first=tied[0];
  const detail=reason+': '+peak+(tied.length>1?' (tied across '+tied.length+' sections; first along route shown)':'');
  picks.set(first,[...(picks.get(first)||[]),detail]);
 }
 for(const [[s,steps],reasons] of picks){
  card('Near '+s.near+' · '+s.label,reasons.join(' · ')+'. Compared among displayed sections on this route, 2021–2025. Counts cover the full section, both directions. '+rateText(s),pts[steps[0]],rateBand(s.rate).colour);
 }
 const panel=document.createElement('details'),summary=document.createElement('summary');
 summary.textContent=matches.length+' reviewed road sections · view in travel order';panel.append(summary);$('cards').append(panel);
 for(const [s,steps] of matches){
  const card=document.createElement('div');card.className='card';card.style.setProperty('--accent',rateBand(s.rate).colour);const btn=document.createElement('button'),p=document.createElement('p');
  btn.textContent=s.label+' ↗';btn.onclick=()=>map.setView(pts[steps[Math.floor(steps.length/2)]],16);
  p.textContent='Near '+s.near+'. Full section: '+s.total+' matched crashes across '+s.years+' years, including '+s.harm+' involving injury or death. Average daily traffic in 2024: '+s.aadt.toLocaleString('en-US')+' vehicles. '+rateText(s);
  card.append(btn,p);panel.append(card);
  for(const j of steps)L.polyline([pts[j-1],pts[j]],{weight:6,color:rateBand(s.rate).colour}).bindTooltip(s.label+' · '+rateBand(s.rate).label+' · '+s.rate.toFixed(2)+' per million vehicle-miles').addTo(foreground);
 }
}


