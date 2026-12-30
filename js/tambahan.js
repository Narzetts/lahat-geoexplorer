// Fitur tambahan: unduh wilayah, tautan, GPS, legenda, simpan ukuran, sambutan
const baca=k=>{try{return localStorage.getItem(k)}catch(e){return null}},tulisL=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const unduh=(nama,obj)=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/geo+json'}));a.download=nama;a.click()};
const ATR='Batas: BPS 2020 (HDX). Lainnya: © kontributor OpenStreetMap (ODbL). Bukan data resmi.';
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
// Unduh data per wilayah
function isiWilayah(f){
 const F=(type,coordinates,properties)=>({type:'Feature',properties,geometry:{type,coordinates}}),balik=p=>p.map(q=>[q[1],q[0]]);
 const garis=(a,jenis)=>a.filter(([p])=>{const q=p[p.length>>1];return inside(f,q[1],q[0])}).map(([p,n])=>F('LineString',balik(p),{jenis,nama:n}));
 const desa=f.properties.kec?[]:E.batas.filter(d=>d.properties.kec===f.properties.name);
 const poi=E.poi.filter(([p])=>inside(f,p[1],p[0])).map(([p,n,g])=>F('Point',[p[1],p[0]],{jenis:'fasilitas',nama:n,kategori:g}));
 return {desa,poi,semua:[f,...desa,...poi,...garis(E.jalan,'jalan'),...garis(E.sungai,'sungai'),...garis(E.rel,'rel')]};
}
// Tautan per wilayah
const tautan=f=>location.href.split('#')[0]+'#w/'+(f.properties.kec?[f.properties.kec,f.properties.name]:[f.properties.name]).map(encodeURIComponent).join('/');
const detailDasar=detail;
detail=(f,jenis)=>{detailDasar(f,jenis);const p=$('dbody'),n=slug(f.properties.name),d=el('div');p.insertBefore(d,p.querySelector('h3'));
 el('button','Salin tautan',d,()=>salin(tautan(f)));
 el('button','Unduh GeoJSON',d,()=>unduh(n+'.geojson',{type:'FeatureCollection',attribution:ATR,features:isiWilayah(f).semua}));
 el('button','Unduh CSV',d,()=>{const w=isiWilayah(f),pusatF=x=>L.geoJSON(x).getBounds().getCenter();
  csv(n+'.csv',[['jenis','nama','lintang','bujur','luas_km2'],...[f,...w.desa].map(x=>{const c=pusatF(x);return[x===f?jenis:'Desa/kelurahan',x.properties.name,c.lat.toFixed(6),c.lng.toFixed(6),area(x).toFixed(3)]}),...w.poi.map(x=>[x.properties.kategori,x.properties.nama,x.geometry.coordinates[1],x.geometry.coordinates[0],''])])});
};
function bukaTautan(){const m=location.hash.match(/^#w\/(.+)$/);if(!m)return;let a;try{a=m[1].split('/').map(decodeURIComponent)}catch(e){return}
 const f=a[1]?E.batas.find(x=>x.properties.kec===a[0]&&x.properties.name===a[1]):kec.find(x=>x.properties.name===a[0]);
 if(!f)return toast('Wilayah pada tautan tidak ditemukan.');map.fitBounds(L.geoJSON(f).getBounds(),{animate:false});detail(f,a[1]?'Desa/kelurahan':'Kecamatan')}
addEventListener('hashchange',bukaTautan);bukaTautan();
// Lokasi saya
let aku;
const gps=el('button','Lokasi saya',$('tools'),()=>{if(!navigator.geolocation)return toast('Browser ini tidak mendukung lokasi.');toast('Mencari lokasi…');
 navigator.geolocation.getCurrentPosition(({coords:c})=>{const p=[c.latitude,c.longitude],d=E.batas.find(f=>inside(f,p[1],p[0]));aku?.remove();aku=L.circle(p,{radius:c.accuracy,color:'#c23b22'}).addTo(map);map.setView(p,15);
  if(d)detail(d,'Desa/kelurahan');toast((d?d.properties.name+', Kec. '+d.properties.kec:'Anda di luar Kabupaten Lahat')+' (akurasi ± '+fmt(c.accuracy)+' m)')},
 e=>toast(e.code===1?'Izin lokasi ditolak. Aktifkan di pengaturan browser.':'Lokasi tidak bisa ditentukan.'),{enableHighAccuracy:true,timeout:15000})});
gps.id='gps';
// Legenda di layar
const leg=el('details',null,document.querySelector('main'));leg.id='leg';el('summary','Legenda',leg);const isi=el('div',null,leg);leg.open=innerWidth>1000;
let tunda;const gambarLegenda=()=>{clearTimeout(tunda);tunda=setTimeout(()=>{isi.textContent='';Object.entries(warnaLapis).filter(([n])=>map.hasLayer(lapis[n])).forEach(([n,w])=>{const d=el('div',null,isi);el('i',null,d).style.background=w;el('span',n,d)})},150)};
map.on('layeradd layerremove',gambarLegenda);gambarLegenda();
// Simpan hasil pengukuran
const fitur=()=>[...ukur].map(([l,u])=>({type:'Feature',properties:{nama:u.nama,panjang_atau_keliling_m:+u.m.toFixed(1),luas_m2:u.km2==null?null:+(u.km2*1e6).toFixed(1)},geometry:l.toGeoJSON().geometry}));
let lamaUkur=[];try{lamaUkur=JSON.parse(baca('lahat-ukur'))||[]}catch(e){}
lamaUkur.forEach(f=>{try{const l=L.GeoJSON.geometryToLayer(f).addTo(map);ukur.set(l,{nama:f.properties.nama});nomor=Math.max(nomor,+f.properties.nama.split(' ')[1]||0);pasang(l);hitung(l)}catch(e){}});
const daftarDasar=daftarUkur;daftarUkur=()=>{daftarDasar();tulisL('lahat-ukur',JSON.stringify(fitur()))};
el('button','Ekspor GeoJSON',$('measure'),()=>ukur.size?unduh('pengukuran-lahat.geojson',{type:'FeatureCollection',features:fitur()}):toast('Belum ada pengukuran.')).id='gjukur';
// Tentang data dan laporan kesalahan
el('h3','Tanggal data',$('about'));el('p','Batas wilayah: 2020. Tutupan lahan: 2021. Data OpenStreetMap: diekspor 30 Des 2026.',$('about'));
const REPO=''; // contoh: 'https://github.com/nama/repo'
const gh=location.hostname.endsWith('.github.io')&&location.pathname.split('/')[1];
const repo=REPO||(gh?'https://github.com/'+location.hostname.split('.')[0]+'/'+gh:'');
if(repo)el('button','Laporkan kesalahan',$('about'),()=>open(repo+'/issues/new','_blank','noopener'));
// Sambutan
const hai=el('dialog',null,document.body);hai.id='hai';el('h2','Jelajahi Kabupaten Lahat',hai);
[['Cari desa atau fasilitas',cari_],['Lihat statistik wilayah',()=>buka('statp','Statistik Wilayah')],['Ukur jarak di peta',()=>{buka('measure','Pengukuran');gambar('Line')}]].forEach(([t,f])=>el('button',t,hai,()=>{hai.close();f()}).className='row');
el('button','Tutup',hai,()=>hai.close());hai.onclose=()=>tulisL('lahat-kenal','1');
el('button','Cara mulai',$('about'),()=>hai.showModal());
if(!baca('lahat-kenal')&&!location.hash)hai.showModal();
// Aksesibilitas dan panel ponsel
document.querySelectorAll('button[title]').forEach(x=>x.ariaLabel=x.title);$('palette').setAttribute('role','dialog');$('palette').ariaLabel='Pencarian';
$('menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;[...$('menu').children].forEach(x=>x.toggleAttribute('aria-current',x===b));if(b.dataset.id==='statp')document.querySelector('nav').classList.remove('open')});
if(location.protocol.startsWith('http'))navigator.serviceWorker?.register('sw.js').catch(()=>{});
