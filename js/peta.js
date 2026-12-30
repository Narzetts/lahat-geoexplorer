let sibuk=()=>false;
const bukaPopup=L.Layer.prototype._openPopup;L.Layer.include({_openPopup(e){if(!sibuk())bukaPopup.call(this,e)}});
const $=id=>document.getElementById(id);
const map=L.map('map',{preferCanvas:true}).setView([-3.79,103.54],10);
const osm='© kontributor OpenStreetMap';
const bases={
 'Jalan':L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:16,attribution:'© Esri, '+osm}).addTo(map),
 'Satelit (Esri)':L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{attribution:'© Esri; data batas '+osm}),
 'Topografi':L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxNativeZoom:17,attribution:osm+', SRTM | © OpenTopoMap'}),
 'Topografi (Esri)':L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',{attribution:'© Esri'}),
 'Gelap':L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:16,attribution:'© Esri, '+osm}),
 'Polos (tanpa latar)':L.layerGroup(),
 'OSM standar':L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:osm})};
L.control.layers(bases).addTo(map);L.control.scale({imperial:false}).addTo(map);

// Sambung potongan garis (way) relasi OSM menjadi cincin tertutup
function rings(rel,role){
 const segs=rel.members.filter(m=>m.type==='way'&&m.geometry&&(m.role||'outer')===role).map(m=>m.geometry.map(p=>[p.lon,p.lat]));
 const same=(a,b)=>a[0]===b[0]&&a[1]===b[1],out=[];
 while(segs.length){
  let r=segs.shift();
  while(!same(r[0],r[r.length-1])){
   const end=r[r.length-1],i=segs.findIndex(s=>same(s[0],end)||same(s[s.length-1],end));
   if(i<0)break;
   let s=segs.splice(i,1)[0];if(!same(s[0],end))s=s.slice().reverse();
   r=r.concat(s.slice(1));
  }
  if(r.length>3&&same(r[0],r[r.length-1]))out.push(r);
 }
 return out;
}
function inRing([x,y],r){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
function feature(rel){
 const holes=rings(rel,'inner');
 const polys=rings(rel,'outer').map(o=>[o,...holes.filter(h=>inRing(h[0],o))]);
 return polys.length?{type:'Feature',properties:{id:rel.id,name:(rel.tags.name||'Tanpa nama').replace(/^Kecamatan /,'')},geometry:{type:'MultiPolygon',coordinates:polys}}:null;
}
const RB=6371007.2,rad=Math.PI/180;
const polys=g=>g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
const luasRing=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+(q[0]-p[0])*rad*(2+Math.sin(p[1]*rad)+Math.sin(q[1]*rad))},0))*RB*RB/2e6;
const area=f=>polys(f.geometry).reduce((s,p)=>s+luasRing(p[0])-p.slice(1).reduce((a,h)=>a+luasRing(h),0),0);
const fmt=n=>Math.round(n).toLocaleString('id-ID');
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');

const kab=E.kab,kec=E.kec;
const warna=['#84cc16','#facc15','#fb923c','#f472b6','#a78bfa','#38bdf8','#2dd4bf'];
const group=()=>L.layerGroup(),lapis={},auto=[];
// min = tingkat zoom minimal agar lapisan digambar
function layer(nama,min){const g=group(),wadah=group().addTo(map);lapis[nama]=wadah;auto.push([wadah,g,min]);return g}
const pop=(l,n)=>{if(n)l.bindPopup(esc(n));return l};
const gKec=layer('Batas kecamatan',0),gBatas=layer('Batas desa/kelurahan',0),gNama=layer('Nama kecamatan',10),gBld=layer('Bangunan (pusat kota)',15),gSungai=layer('Sungai',0),gAnak=layer('Anak sungai',11),
 gKecil=layer('Jalan kecil dan setapak',13),gLokal=layer('Jalan lokal',12),gUtama=layer('Jalan utama',0),gRel=layer('Rel kereta',0),gDesa=layer('Nama desa',12);
const teks=(p,n,c,w)=>L.marker(p,{interactive:false,icon:L.divIcon({className:c,html:esc(n),iconSize:[w,16]})});
const cari=[];
const listKec=kec.map((f,i)=>{
 const s={color:'#365314',weight:1.2,dashArray:'5 3',fillColor:warna[i%7],fillOpacity:.15};
 const l=L.geoJSON(f,{style:s}).bindPopup(`<b>Kecamatan ${esc(f.properties.name)}</b><br>Luas ± ${fmt(area(f))} km²`).addTo(gKec);
 teks(l.getBounds().getCenter(),f.properties.name,'nama',110).addTo(gNama);
 return [f.properties.name,l];
});
E.batas.forEach(f=>{const p=f.properties;
 const l=L.geoJSON(f,{style:{color:'#4b5563',weight:.8,fillOpacity:0}}).bindPopup(`<b>${esc(p.name)}</b><br>Kecamatan ${esc(p.kec)}<br>Luas ± ${fmt(area(f))} km²`).addTo(gBatas);
 const c=l.getBounds().getCenter();teks(c,p.name,'desa',90).addTo(gDesa);cari.push([p.name,'Desa/kel. di '+p.kec,[c.lat,c.lng]]);
});
const garis=L.geoJSON(kab,{style:{color:'#c2410c',weight:3,fill:false},interactive:false}).addTo(map);
E.gedung.forEach(p=>L.polygon(p,{color:'#b45309',weight:1,fillOpacity:.4}).addTo(gBld));
E.sungai.forEach(([p,n,a])=>pop(L.polyline(p,{color:'#2563eb',weight:a?1:2}),n).addTo(a?gAnak:gSungai));
const gj=[['#be123c',4],['#ea580c',3.2],['#ca8a04',2.4],['#64748b',1.6],['#92400e',1]];
E.jalan.sort((a,b)=>b[2]-a[2]).forEach(([p,n,c])=>pop(L.polyline(p,{color:gj[c][0],weight:gj[c][1],dashArray:c===4?'4 3':null}),n).addTo(c<3?gUtama:c===3?gLokal:gKecil));
E.rel.forEach(([p,n])=>pop(L.polyline(p,{color:'#111',weight:2,dashArray:'8 5'}),n).addTo(gRel));

const wp={'Wisata dan gunung':'#d97706','Kesehatan':'#dc2626','Sekolah':'#2563eb','Tempat ibadah':'#7c3aed','Fasilitas lain':'#0f766e'};
for(const [g,c] of Object.entries(wp)){
 const lg=layer(g,0);
 E.poi.filter(x=>x[2]===g).forEach(([p,n])=>{pop(L.circleMarker(p,{radius:5,color:'#fff',weight:1.5,fillColor:c,fillOpacity:1}),n+' ('+g+')').addTo(lg);if(n!=='Tanpa nama')cari.push([n,g,p])});
}
function atur(){const z=map.getZoom();auto.forEach(([w,g,min])=>z>=min?w.addLayer(g):w.removeLayer(g))}
map.on('zoomend',atur);
// Tutupan lahan satelit (ESA WorldCover 2021, 10 m)
lapis['Tutupan lahan (satelit)']=L.tileLayer.wms('https://services.terrascope.be/wms/v2',{layers:'WORLDCOVER_2021_MAP',format:'image/png',transparent:true,opacity:.65,attribution:'© ESA WorldCover 2021'});
// Warna ketinggian, dihitung dari ubin elevasi Terrarium
const DEM='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';
const kelas=[[100,[26,152,80],'di bawah 100 m'],[300,[166,217,106],'100–300 m'],[700,[254,224,139],'300–700 m'],[1200,[244,109,67],'700–1.200 m'],[1e9,[140,81,10],'di atas 1.200 m']];
const Tinggi=L.GridLayer.extend({createTile(c,done){
 const el=document.createElement('canvas');el.width=el.height=256;
 const g=el.getContext('2d',{willReadFrequently:true}),im=new Image();im.crossOrigin='anonymous';
 im.onload=()=>{g.drawImage(im,0,0);const d=g.getImageData(0,0,256,256),a=d.data;
  for(let i=0;i<a.length;i+=4){const h=a[i]*256+a[i+1]+a[i+2]/256-32768,w=kelas.find(k=>h<k[0])[1];a[i]=w[0];a[i+1]=w[1];a[i+2]=w[2]}
  g.putImageData(d,0,0);done(null,el)};
 im.onerror=e=>done(e,el);im.src=DEM+c.z+'/'+c.x+'/'+c.y+'.png';return el;
}});
lapis['Dataran tinggi dan rendah']=new Tinggi({opacity:.55,maxNativeZoom:13,attribution:'Elevasi: Terrain Tiles'});
lapis['Relief bukit']=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/{z}/{y}/{x}',{opacity:.45,attribution:'© Esri'});
// Sawah dan kebun dari OpenStreetMap, diambil saat dicentang
function lahan(nama,filter,color){
 const g=L.layerGroup();let ada=false;lapis[nama]=g;
 g.on('add',async()=>{
  if(ada)return;ada=true;$('info').textContent='Memuat '+nama+'…';
  try{
   const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:new URLSearchParams({data:`[out:json][timeout:90];(way${filter}(-4.45,102.9,-3.4,103.85););out geom;`})});
   if(!r.ok)throw 0;const j=await r.json();let n=0;
   j.elements.forEach(w=>{const p=(w.geometry||[]).map(q=>[q.lat,q.lon]);if(p.length<4)return;
    if(!kab.geometry.coordinates.some(c=>inRing([p[0][1],p[0][0]],c[0])))return;
    n++;L.polygon(p,{color,weight:1,fillOpacity:.6}).bindPopup(nama+(w.tags&&w.tags.name?': '+esc(w.tags.name):'')).addTo(g)});
   $('info').textContent=nama+': '+n+' area tercatat di OSM.';
  }catch(e){ada=false;$('info').textContent='Gagal memuat '+nama+'. Matikan lalu nyalakan lagi.'}
 });
}
lahan('Sawah (OSM)','["landuse"="farmland"]["crop"="rice"]','#0891b2');
lahan('Ladang dan pertanian (OSM)','["landuse"="farmland"]["crop"!="rice"]','#eab308');
lahan('Kebun (OSM)','["landuse"~"^(orchard|plantation)$"]','#15803d');
// Koordinat: klik peta atau ketik
let pin;
async function tinggiDi(lat,lon){
 const n=2**13,x=(lon+180)/360*n,r=lat*Math.PI/180,y=(1-Math.asinh(Math.tan(r))/Math.PI)/2*n;
 const im=new Image();im.crossOrigin='anonymous';im.src=DEM+'13/'+Math.floor(x)+'/'+Math.floor(y)+'.png';await im.decode();
 const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');
 g.drawImage(im,Math.floor(x%1*256),Math.floor(y%1*256),1,1,0,0,1,1);const a=g.getImageData(0,0,1,1).data;
 return a[0]*256+a[1]+a[2]/256-32768;
}
async function titik(lat,lon){
 const t=lat.toFixed(6)+', '+lon.toFixed(6),d=E.batas.find(f=>f.geometry.coordinates.some(c=>inRing([lon,lat],c[0])));
 const teksnya=t+(d?' · '+d.properties.name+', Kec. '+d.properties.kec:' · di luar Kabupaten Lahat');
 $('info').textContent=teksnya;
 try{const h=await tinggiDi(lat,lon);if($('info').textContent===teksnya)$('info').textContent=teksnya+' · ketinggian ± '+fmt(h)+' m'}catch(e){}
}
map.on('preclick',e=>titik(e.latlng.lat,e.latlng.lng));
$('pergi').onclick=()=>{
 const m=$('koord').value.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)$/);
 const lat=m&&+m[1],lon=m&&+m[2];
 if(!m||Math.abs(lat)>90||Math.abs(lon)>180){$('info').textContent='Format: lintang, bujur. Contoh: -3.7890, 103.5370';return}
 if(pin)pin.remove();pin=L.marker([lat,lon]).addTo(map);map.setView([lat,lon],15);titik(lat,lon);
};
$('koord').onkeydown=e=>{if(e.key==='Enter')$('pergi').click()};
function tombol(wadah,teks,aksi){const b=document.createElement('button');b.textContent=teks;b.onclick=aksi;$(wadah).append(b)}
listKec.forEach(([n,l])=>tombol('list',n,()=>{map.fitBounds(l.getBounds());l.openPopup()}));
$('cari').oninput=()=>{
 const q=$('cari').value.trim().toLowerCase();$('hasil').replaceChildren();
 if(q.length>1)cari.filter(x=>x[0].toLowerCase().includes(q)).slice(0,12).forEach(([n,j,p])=>tombol('hasil',n+' ('+j+')',()=>{map.setView(p,15);L.popup().setLatLng(p).setContent(esc(n)).openOn(map)}));
};
$('home').onclick=()=>{map.closePopup();map.fitBounds(garis.getBounds())};
$('town').onclick=()=>map.setView([-3.789,103.537],15);
$('status').textContent=`${kec.length} kecamatan, ${E.batas.length} desa/kelurahan, luas ± ${fmt(area(kab))} km².`;
map.fitBounds(garis.getBounds());atur();
