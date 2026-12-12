const trafficButton=document.createElement('button');
trafficButton.className='traffic-open';
trafficButton.textContent='CT 195 · Traffic volumes ↗';
document.querySelector('.mapbox').append(trafficButton);
const trafficPanel=document.createElement('dialog');
trafficPanel.className='traffic-panel';
trafficPanel.setAttribute('aria-label','CT 195 annual average daily traffic');
trafficPanel.innerHTML=`<div class="traffic-head"><strong>CT 195 · Traffic volumes</strong><button aria-label="Close traffic map">×</button></div>
<div class="traffic-controls"><select aria-label="Traffic coverage"><option value="Mansfield">Mansfield · 118 sections</option><option value="County">Tolland County · 160 sections</option><option value="All">Full route · 172 sections</option></select><select aria-label="Traffic year"><option>2024</option><option>2023</option><option>2022</option><option>2021</option></select></div>
<div id="traffic-map"></div><div class="traffic-stats"><b></b><span></span></div>
<div class="traffic-step"><button aria-label="Previous section">←</button><select aria-label="CT 195 section"></select><button aria-label="Next section">→</button></div>
<p>Choose a section to zoom in. Brighter blue shows more vehicles per day. Crash rates cover selected Mansfield sections only.</p>
<a href="https://gis.cti.uconn.edu/arcgis/rest/services/CTI/Streetlight_AADT/FeatureServer/4" target="_blank" rel="noopener noreferrer">CTI State Segments · CTDOT annual average daily traffic ↗</a>`;
document.body.append(trafficPanel);
const [scope,year,picker]=trafficPanel.querySelectorAll('select');
const [closeTraffic,prevTraffic,nextTraffic]=trafficPanel.querySelectorAll('button');
const trafficMap=L.map('traffic-map',{attributionControl:false,zoomSnap:.25,preferCanvas:true});
creditRoadMap(trafficMap);
trafficMap.zoomControl.setPosition('topright');
const trafficGroup=L.layerGroup().addTo(trafficMap);
const trafficRoads=L.layerGroup().addTo(trafficMap);
const trafficInfo=trafficPanel.querySelector('.traffic-stats');
let shown=[],selectedTraffic,focusTraffic;
const mileRange=s=>s.start.toFixed(2)+'–'+s.end.toFixed(2);
const volume=s=>s.vol[Number(year.value)-2021];
function pickTraffic(i,zoom=true){
 selectedTraffic=i;picker.selectedIndex=i;
 const s=shown[i];
 prevTraffic.disabled=i===0;nextTraffic.disabled=i===shown.length-1;
 if(focusTraffic)trafficGroup.removeLayer(focusTraffic);
 focusTraffic=L.polyline(s.pts,{color:'#beff86',weight:8,interactive:false}).addTo(trafficGroup);
 trafficInfo.firstChild.textContent=volume(s).toLocaleString('en-US')+' vehicles/day';
 trafficInfo.lastChild.textContent=s.town+' · Mile '+mileRange(s)+' · '+year.value;
 if(zoom)trafficMap.fitBounds(focusTraffic.getBounds(),{padding:[42,42],maxZoom:17,animate:false});
}
function displayTraffic(reset){
 trafficGroup.clearLayers();
 shown=trafficSections.filter(s=>scope.value==='All'||(scope.value==='County'?s.town!=='Windham':s.town===scope.value));
 picker.replaceChildren(...shown.map(s=>new Option(s.town+' · '+mileRange(s),s.id)));
 shown.forEach((s,i)=>{
 const v=volume(s),c=Math.min(1,v/18000);
 L.polyline(s.pts,{color:'hsl(193,85%,'+(28+57*c)+'%)',weight:7,opacity:1}).bindTooltip(s.town+' · '+mileRange(s)+' mi · '+v.toLocaleString('en-US')+' vehicles/day').on('click',()=>pickTraffic(i)).addTo(trafficGroup);
 });
 if(reset){
 trafficMap.fitBounds(L.latLngBounds(shown.flatMap(s=>s.pts)),{padding:[23,23],animate:false});
 pickTraffic(0,false);
 }else pickTraffic(selectedTraffic,false);
}
trafficButton.onclick=()=>{
 trafficPanel.showModal();
 trafficMap.invalidateSize({animate:false});
 if(!trafficRoads.getLayers().length)for(const [ns,name,one,type] of ways)if(['primary','secondary','tertiary','trunk','motorway'].includes(type))L.polyline(ns.map(i=>coords[i]),{color:'#385259',weight:1.6,interactive:false}).addTo(trafficRoads);
 displayTraffic(true);
};
closeTraffic.onclick=()=>trafficPanel.close();
scope.onchange=()=>displayTraffic(true);
year.onchange=()=>displayTraffic(false);
picker.onchange=()=>pickTraffic(picker.selectedIndex);
prevTraffic.onclick=()=>pickTraffic(selectedTraffic-1);
nextTraffic.onclick=()=>pickTraffic(selectedTraffic+1);
