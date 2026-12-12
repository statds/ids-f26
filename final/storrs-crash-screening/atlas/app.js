const {coords,ways,places}=atlas;
const $=id=>document.getElementById(id);
const map=L.map('map',{preferCanvas:true,attributionControl:false}).setView([41.80,-72.245],13);
function creditRoadMap(m){
 const credit=L.control.attribution({prefix:false}).addTo(m);
 credit.addAttribution('<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>');
}
creditRoadMap(map);
function showMapOnPhone(){
 if(matchMedia('(max-width:760px)').matches) $('map').scrollIntoView({block:'center'});
}
function focusSection(loc){
 map.setView(loc,16);
 showMapOnPhone();
}
let previewBounds;
const foreground=L.layerGroup().addTo(map);
const graph=coords.map(()=>[]), rad=Math.PI/180;
const metres=(a,b)=>Math.hypot((a[0]-b[0])*111100,(a[1]-b[1])*82900);
for(const [nodes,name,one,type] of ways){
 const major=['primary','secondary','trunk','motorway'].includes(type);
 const line=L.polyline(nodes.map(i=>coords[i]),{weight:major?2:1,color:major?'#637d77':'#344f52',interactive:false}).addTo(map);
 for(let i=1;i<nodes.length;i++){
  const a=nodes[i-1],b=nodes[i],d=metres(coords[a],coords[b]);
  graph[a].push([b,d]);if(!one)graph[b].push([a,d]);
 }
}
function nearest(p){
 let id=-1,d=Infinity;
 coords.forEach((c,i)=>{const m=metres(c,p);if(m<d&&graph[i].length){id=i;d=m}});
 if(d>260)throw Error('No mapped driving access close enough. Choose a nearby road or address.');
 return id;
}
function findPath(a,b){
 const cost=new Map([[a,0]]),prev=new Map(),open=new Set([a]);
 while(open.size){
  let u=-1,best=Infinity;for(const n of open){const f=cost.get(n)+metres(coords[n],coords[b]);if(f<best){best=f;u=n}}
  if(u===b){const chain=[u];while(u!==a){u=prev.get(u);chain.push(u)}return chain.reverse()}
  open.delete(u);for(const [v,d] of graph[u]){
   const g=cost.get(u)+d;if(g>=(cost.get(v)??Infinity))continue;
   cost.set(v,g);prev.set(v,u);open.add(v);
  }
 }throw Error('No connected driving route found in the local network. Try a nearby public road.');
}
const text=p=>p[0]+(p[1]?' · '+p[1]:'');
const norm=s=>s.toLowerCase().replaceAll('’',"'").trim();
function search(q){
 q=norm(q);if(!q)return [];
 if(/^philips? e\.?(?: (?:austin|building|austin building))?$/.test(q))q='philip e. austin building';
 return places.filter(p=>norm(text(p)).includes(q)).sort((a,b)=>
 Number(norm(b[0]).startsWith(q))-Number(norm(a[0]).startsWith(q))||a[0].length-b[0].length).slice(0,9);
}
const chosen={};function select(k,p){chosen[k]=p;const menu=$('pick'+k);menu.value=String(places.indexOf(p));if(menu.selectedIndex<0)menu.selectedIndex=0;$(k).value=text(p);$('list'+k.toUpperCase()).replaceChildren()}
function reset(){foreground.clearLayers();$('cards').replaceChildren();$('nav').hidden=true;$('title').textContent='Your route';$('status').textContent='Choose your endpoints, then preview.'}
for(const k of ['a','b']){
 $(k).oninput=()=>{delete chosen[k];$('pick'+k).selectedIndex=0;reset();const list=$('list'+k.toUpperCase());list.replaceChildren();
 for(const p of search($(k).value)){const el=document.createElement('button');el.type='button';el.textContent=text(p);el.onclick=()=>select(k,p);list.append(el)}
 if(!list.children.length && $(k).value)list.textContent='No indexed match. Try a street name.';
 };
}
function card(label,body,loc,accent='#a4e9ff'){
 const block=document.createElement('div');block.className='card';block.style.setProperty('--accent',accent);
 const btn=document.createElement('button');btn.textContent=label+' ↗';btn.onclick=()=>focusSection(loc);
 const copy=document.createElement('p');copy.textContent=body;block.append(btn,copy);$('cards').append(block);
}
function render(){
 reset();
 try{
 for(const k of ['a','b'])if(!chosen[k]){const s=search($(k).value);if(s.length===1)select(k,s[0]);else throw Error('Select a matching place for both endpoints.')}
 const a=chosen.a.slice(2),b=chosen.b.slice(2),path=findPath(nearest(a),nearest(b));
 if(path.length<2)throw Error('Both locations share the same road access point.');
 const pts=path.map(i=>coords[i]);
 L.polyline(pts,{weight:10,color:'#08191c',opacity:.8,interactive:false}).addTo(foreground);
 const route=L.polyline(pts,{weight:5,color:'#a2adb8',opacity:.94}).addTo(foreground);
 showSections(path,pts);
 for(const site of reviewed){
  const node=path.find(id=>site.nodes.has(id));if(node===undefined)continue;
  const loc=coords[node];card('Storrs Road × '+site.label,
   site.count+' recorded road crashes in 2021–2025 matched both road names and fell within 100 m of the intersection.',loc);
  const details='Storrs Road × '+site.label+' · '+site.count+' matched road crashes within 100 m, 2021–2025.';
  L.circleMarker(loc,{radius:10,weight:0,fillColor:'#07191d',fillOpacity:.9,interactive:false}).addTo(foreground);
  L.circleMarker(loc,{radius:6,weight:3,color:'#a4e9ff',fillColor:'#16313b',fillOpacity:1})
   .bindTooltip(details).bindPopup(details).addTo(foreground);
 }
 if(!$('cards').children.length)$('cards').textContent='No reviewed section or junction matched this route. Coverage is limited.';
 for(const [c,label] of [[pts[0],'A'],[pts.at(-1),'B']])L.circleMarker(c,{radius:5,color:'white',fillColor:'#173e38',fillOpacity:1}).bindTooltip(label,{permanent:true}).addTo(foreground);
 previewBounds=route.getBounds();
 map.fitBounds(previewBounds,{padding:[32,32],maxZoom:16});$('title').textContent=chosen.a[0]+' → '+chosen.b[0];
 $('status').textContent='';
 $('nav').href='https://www.google.com/maps/dir/?'+new URLSearchParams({api:1,origin:a.join(','),destination:b.join(','),travelmode:'driving'});$('nav').hidden=false;
 }catch(e){$('status').textContent=e.message}
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();render();if(!$('nav').hidden)showMapOnPhone()};
const storrsNodes=new Set(ways.filter(w=>w[1]==='Storrs Road').flatMap(w=>w[0]));
const reviewed=[
 {label:'Dog Lane', street:'Dog Lane', center:[41.804717,-72.244], count:5},
 {label:'CT 89 (Warrenville Road)', street:'Warrenville Road', center:[41.765406,-72.198397], count:7}
];
for(const site of reviewed){
 site.nodes=new Set(ways.filter(w=>w[1]===site.street).flatMap(w=>w[0])
  .filter(id=>storrsNodes.has(id)&&metres(coords[id],site.center)<100));
}
buildMenus();
function loadPreset(){
const fromClass=location.hash==='#austin-mcd';
select('a',places.find(p=>p[0]===(fromClass?'Philip E. Austin Building':'Downtown Storrs Parking Garage')));
select('b',places.find(p=>fromClass?p[0]==="McDonald's"&&p[1]==='118 Storrs Road':
 p[0]==='CVS Pharmacy'&&p[1]==='Middle Turnpike'));
render();
}
loadPreset();
window.addEventListener('hashchange',loadPreset);
if (document.documentElement.classList.contains('slide-demo')) {
  new ResizeObserver(() => {
    map.invalidateSize({animate:false});
    if (previewBounds) map.fitBounds(previewBounds, {padding:[24,24],animate:false,maxZoom:16});
  }).observe(document.getElementById('map'));
}
