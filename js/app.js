// ---- Antarmuka dan fitur baru (memakai peta, data, dan fungsi asli) ----
const el=(tag,text,parent,fn)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(fn)e.onclick=fn;if(parent)parent.append(e);return e};
const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').hidden=true,4000)};
const icons=()=>window.lucide&&lucide.createIcons();
const inside=(f,lon,lat)=>(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).some(p=>inRing([lon,lat],p[0])&&!p.slice(1).some(h=>inRing([lon,lat],h)));
const csv=(name,rows)=>{const a=el('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(v=>{v=String(v);if(/^[=+@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}).join(',')).join('\r\n')],{type:'text/csv'}));a.download=name;a.click()};
const dist=m=>m<1000?fmt(m)+' m':(m/1000).toLocaleString('id-ID',{maximumFractionDigits:2})+' km';
const luas=km=>km<1?fmt(km*1e6)+' m²':km.toLocaleString('id-ID',{maximumFractionDigits:2})+' km²';
let mode=null,selected=null,last=null;
lapis['Batas kabupaten']=garis;
// Panel lapisan
const grup={Administrasi:['Batas kabupaten','Batas kecamatan','Batas desa/kelurahan','Nama kecamatan','Nama desa'],Transportasi:['Jalan utama','Jalan lokal','Jalan kecil dan setapak','Rel kereta'],Hidrografi:['Sungai','Anak sungai'],'Fasilitas umum':['Bangunan (pusat kota)',...Object.keys(wp)],Topografi:['Dataran tinggi dan rendah','Relief bukit'],'Tutupan lahan':['Tutupan lahan (satelit)','Sawah (OSM)','Ladang dan pertanian (OSM)','Kebun (OSM)']};
const warnaLapis={'Batas kabupaten':'#c2410c','Batas kecamatan':'#365314','Batas desa/kelurahan':'#4b5563','Jalan utama':'#be123c','Jalan lokal':'#64748b','Jalan kecil dan setapak':'#92400e','Rel kereta':'#111','Sungai':'#2563eb','Anak sungai':'#2563eb','Bangunan (pusat kota)':'#b45309',...wp,'Sawah (OSM)':'#0891b2','Ladang dan pertanian (OSM)':'#eab308','Kebun (OSM)':'#15803d'};
const sumber=n=>/Batas|Nama/.test(n)?'BPS 2020 (via HDX)':/satelit/.test(n)?'ESA WorldCover, 2021':/Dataran/.test(n)?'Terrain Tiles (Terrarium)':/Relief/.test(n)?'Esri World Hillshade':/OSM/.test(n)?'OpenStreetMap, diambil saat diaktifkan':'OpenStreetMap, diekspor 30 Des 2026';
const opa={};
function pudar(l,v){if(l.eachLayer)return l.eachLayer(c=>pudar(c,v));if(l.setStyle){l._o??={opacity:l.options.opacity??1,fillOpacity:l.options.fillOpacity??.2};l.setStyle({opacity:l._o.opacity*v,fillOpacity:l._o.fillOpacity*v})}else if(l.setOpacity){l._o??={opacity:l.options.opacity??1};l.setOpacity(l._o.opacity*v)}}
for(const [g,names] of Object.entries(grup)){
 el('h3',g,$('layers'));
 names.forEach(n=>{const l=lapis[n],d=el('div',null,$('layers'));d.className='layer';
  const lab=el('label',null,d),c=el('input',null,lab);c.type='checkbox';c.checked=map.hasLayer(l);
  const sw=el('span',' ■ ',lab);sw.style.color=warnaLapis[n]||'#888';el('span',n,lab);
  const min=(auto.find(a=>a[0]===l)||[])[2];el('small',sumber(n)+(min?' · tampil mulai zoom '+min:''),d);
  const r=el('input',null,d);r.type='range';r.max=1;r.step=.05;r.value=1;r.ariaLabel='Opasitas '+n;
  const st=el('small',null,d),apply=()=>{const a=auto.find(a=>a[0]===l);pudar(a?a[1]:l,+r.value)};r.oninput=apply;
  c.onchange=()=>{c.checked?l.addTo(map):l.remove();apply()};
  if(l instanceof L.GridLayer){l.on('loading',()=>{st.textContent='Memuat…';st.className=''});l.on('load',()=>{if(st.className!=='err')st.textContent=''});l.on('tileerror',()=>{st.textContent='Sebagian ubin gagal dimuat.';st.className='err'})}
 });
}
// Peta dasar cadangan: pindah hanya jika sebuah sumber gagal total (bukan satu ubin)
const cadangan=['Jalan','Satelit (Esri)','Topografi'],gagal=new Set();
Object.entries(bases).forEach(([n,b])=>{if(!b.on||!b.setUrl)return;let ok=0,err=0;
 b.on('loading',()=>{ok=0;err=0});b.on('tileload',()=>ok++);
 b.on('tileerror',()=>{if(++err<4||ok||!map.hasLayer(b)||gagal.has(n))return;gagal.add(n);
  const lain=cadangan.find(x=>!gagal.has(x));
  if(lain){map.removeLayer(b);bases[lain].addTo(map);toast('Peta dasar “'+n+'” gagal. Beralih ke “'+lain+'”.')}
  else toast('Peta latar tidak bisa dimuat. Buka file yang sudah diunduh di Chrome atau Edge dan periksa internet. Data Lahat tetap tampil.');
 });
});
// Navigasi: satu peta, hanya panel yang berganti
const menu=[['map','Eksplorasi Peta','explore'],['bar-chart-3','Statistik Wilayah','statp'],['route','Rute Perjalanan','routep'],['ruler','Pengukuran','measure'],['bookmark','Lokasi Tersimpan','saved'],['layers','Lapisan Peta','layersp'],['mountain','Topografi dan Elevasi','topo'],['building-2','Fasilitas Umum','poip'],['info','Tentang Peta','about']];
function buka(id,title){
 document.querySelectorAll('nav section').forEach(s=>s.hidden=s.id!==id);
 [...$('menu').children].forEach(b=>b.classList.toggle('on',b.dataset.id===id));
 $('crumb').textContent='Kabupaten Lahat / '+title;$('stats').hidden=id!=='statp';if(id==='statp')statistik();
 if(mode&&id!=='routep'&&id!=='measure')mode=null;
}
menu.forEach(([i,t,id])=>{const b=el('button',null,$('menu'),()=>buka(id,t));b.dataset.id=id;el('i',null,b).dataset.lucide=i;el('span',t,b)});
listKec.forEach(([n],i)=>$('list').children[i].addEventListener('click',()=>detail(kec.find(f=>f.properties.name===n),'Kecamatan')));
$('tutup').onclick=()=>{$('detail').hidden=true};
// Pencarian global
const indeks=[...E.kec.map(f=>{const c=L.geoJSON(f).getBounds().getCenter();return{n:f.properties.name,j:'Kecamatan',p:[c.lat,c.lng],f}}),...E.batas.map(f=>{const c=L.geoJSON(f).getBounds().getCenter();return{n:f.properties.name,j:'Desa/kelurahan',k:f.properties.kec,p:[c.lat,c.lng],f}}),...E.poi.filter(x=>x[1]!=='Tanpa nama').map(x=>({n:x[1],j:x[2],p:x[0],k:E.kec.find(f=>inside(f,x[0][1],x[0][0]))?.properties.name,poi:x}))];
const koordinat=s=>{const m=s.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)$/);return m&&Math.abs(+m[1])<=90&&Math.abs(+m[2])<=180?[+m[1],+m[2]]:null};
function ke(x){$('palette').hidden=true;buka('explore','Eksplorasi Peta');map.setView(x.p,x.f?13:x.poi?17:16);if(x.poi){const [p,n,g,d]=x.poi;L.popup().setLatLng(p).setContent(htmlFasilitas(p,n,g,d)).openOn(map);return}const d=el('div');el('b',x.n,d);el('div',x.j+(x.k?' · '+x.k:'')+' · '+x.p[0].toFixed(5)+', '+x.p[1].toFixed(5),d);L.popup().setLatLng(x.p).setContent(d).openOn(map);if(x.f)detail(x.f,x.j)}
const item=(x,box)=>{const b=el('button',null,box,()=>ke(x));b.className='row';el('b',x.n,b);el('small',x.j+(x.k?' · '+x.k:'')+' · '+x.p[0].toFixed(4)+', '+x.p[1].toFixed(4),b)};
let timer,ctrl,lastReq=0;const cache={};
const cari_=()=>{$('palette').hidden=false;$('q').focus()};
$('open').onclick=cari_;$('q').oninput=()=>{clearTimeout(timer);timer=setTimeout(lokal,250)};$('q').onkeydown=e=>{if(e.key==='Enter'){clearTimeout(timer);lokal();online()}};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();cari_()}if(e.key==='Escape'){$('palette').hidden=true;mode=null}});
// Pengukuran (Leaflet-Geoman)
const ukur=new Map();let nomor=0;
function gambar(shape){if(!map.pm)return toast('Pustaka pengukuran gagal dimuat.');mode=null;map.closePopup();map.pm.enableDraw(shape,{snappable:false});toast(shape==='Line'?'Klik titik-titik, lalu klik titik terakhir untuk selesai.':'Klik titik-titik, lalu klik titik pertama untuk menutup.')}
$('jarak').onclick=()=>gambar('Line');$('bidang').onclick=()=>gambar('Polygon');
$('csvukur').onclick=()=>ukur.size?csv('pengukuran-lahat.csv',[['nama','panjang_atau_keliling_m','luas_m2'],...[...ukur.values()].map(u=>[u.nama,u.m.toFixed(1),u.km2==null?'':(u.km2*1e6).toFixed(1)])]):toast('Belum ada pengukuran.');
// Rute (OSRM, profil mobil)
const rute=L.layerGroup().addTo(map),ujung={};let rc;
function setUjung(k,p){ujung[k]?.remove();ujung[k]=L.circleMarker(p,{radius:8,color:'#fff',weight:2,fillColor:k==='a'?'#126B50':'#D69A45',fillOpacity:1}).addTo(map);$(k).value=p[0].toFixed(6)+', '+p[1].toFixed(6)}
['a','b'].forEach(k=>{$('pilih'+k).onclick=()=>{map.pm?.disableDraw();mode=k;toast('Klik peta untuk memilih titik '+(k==='a'?'awal.':'tujuan.'))};$(k).onchange=()=>{const p=koordinat($(k).value);p?setUjung(k,p):toast('Format: lintang, bujur')}});
const arah={left:'kiri',right:'kanan','slight left':'serong kiri','slight right':'serong kanan','sharp left':'tajam ke kiri','sharp right':'tajam ke kanan',straight:'lurus',uturn:'putar balik'};
$('hapusrute').onclick=()=>{rc?.abort();rc=null;rute.clearLayers();['a','b'].forEach(k=>{ujung[k]?.remove();$(k).value=''});$('rhasil').textContent='';mode=null};
el('p','Total '+E.poi.length+' fasilitas tercatat. Klik nama untuk melihat detail di peta.',$('poil')).className='muted';
Object.keys(wp).forEach(g=>{
 const a=E.poi.filter(x=>x[2]===g);if(!a.length)return;
 el('h3',g+' ('+a.length+')',$('poil'));
 a.slice().sort((x,y)=>judulPoi(x[1],g,x[3]).localeCompare(judulPoi(y[1],g,y[3]),'id')).forEach(x=>{
  const [p,n,gg,d]=x,b=el('button',null,$('poil'),()=>bukaPoiFasilitas(p,n,gg,d));b.className='row';
  el('b',judulPoi(n,gg,d),b);const sub=[d&&d.jenis,wilayahTitik(p)].filter(Boolean).join(' · ');if(sub)el('small',sub,b);
 });
});
// Koordinat, lokasi tersimpan, berbagi
let simpanan=[],memori=true;try{simpanan=JSON.parse(localStorage.getItem('lahat-lokasi')||'[]').filter(x=>Array.isArray(x.p)&&koordinat(x.p.join(',')))}catch(e){memori=false}
function tampilSimpan(){const b=$('tersimpan');b.textContent='';if(!simpanan.length)el('p','Belum ada. Klik peta, lalu tekan Simpan titik.',b);simpanan.forEach((x,i)=>{el('button',String(x.n),b,()=>map.setView(x.p,16)).className='row';el('button','Hapus',b,()=>{simpanan.splice(i,1);tulis()})})}
function tulis(){try{localStorage.setItem('lahat-lokasi',JSON.stringify(simpanan))}catch(e){memori=false}if(!memori)toast('Penyimpanan browser tidak tersedia; data hilang saat ditutup.');tampilSimpan()}
const pusat=()=>last||[map.getCenter().lat,map.getCenter().lng];
$('simpan').onclick=()=>{const p=pusat();simpanan.push({n:($('nama').value.trim()||'Titik')+' ('+p[0].toFixed(5)+', '+p[1].toFixed(5)+')',p});tulis()};
$('csvtitik').onclick=()=>csv('koordinat-lahat.csv',[['nama','lintang','bujur'],...(simpanan.length?simpanan:[{n:'Titik terpilih',p:pusat()}]).map(x=>[x.n,x.p[0],x.p[1]])]);
const salin=t=>navigator.clipboard?.writeText(t).then(()=>toast('Disalin: '+t),()=>prompt('Salin:',t))??prompt('Salin:',t);
$('salin').onclick=()=>salin(pusat().map(v=>v.toFixed(6)).join(', '));
$('bagi').onclick=()=>{const c=map.getCenter();location.hash=map.getZoom()+'/'+c.lat.toFixed(5)+'/'+c.lng.toFixed(5);salin(location.href);if(location.protocol==='file:')toast('Tautan file lokal hanya berlaku di komputer ini.')};
$('cetak').onclick=()=>{buka('explore','Eksplorasi Peta');const p=$('legenda');p.textContent='';Object.entries(warnaLapis).filter(([n])=>map.hasLayer(lapis[n])).forEach(([n,w])=>{el('span','■ ',p).style.color=w;el('span',n+'   ',p)});setTimeout(()=>print(),100)};
addEventListener('beforeprint',()=>map.invalidateSize());
map.on('mousemove',e=>$('coord').textContent=e.latlng.lat.toFixed(5)+', '+e.latlng.lng.toFixed(5)+' · zoom '+map.getZoom());
sibuk=()=>!!(mode||map.pm&&(map.pm.globalDrawModeEnabled()||[...ukur.keys()].some(l=>l.pm.enabled())));
map.on('preclick',e=>{const{lat,lng}=e.latlng;
 if(map.pm&&(map.pm.globalDrawModeEnabled()||[...ukur.keys()].some(l=>l.pm.enabled()))){map.closePopup();return}
 if(mode){setUjung(mode,[lat,lng]);mode=null;setTimeout(()=>map.closePopup());return}
 last=[lat,lng];$('coord').textContent=lat.toFixed(6)+', '+lng.toFixed(6);
 const d=E.batas.find(f=>inside(f,lng,lat));if(d)detail(d,'Desa/kelurahan')});
$('seluruh').onclick=()=>$('home').click();$('kota').onclick=()=>$('town').click();$('panel').onclick=()=>{$('detail').hidden=!$('detail').hidden};
new ResizeObserver(()=>map.invalidateSize()).observe($('map'));
const h=location.hash.slice(1).split('/').map(Number);if(h.length===3&&h.every(Number.isFinite))map.setView([h[1],h[2]],h[0]);
buka('explore','Eksplorasi Peta');tampilSimpan();icons();
