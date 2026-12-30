// Sorot batas wilayah yang sedang dipilih
const paneSorot=map.createPane('sorot');paneSorot.style.zIndex=450;paneSorot.style.pointerEvents='none';
let sorot=null;
function tandai(f){
 sorot?.remove();
 const o={pane:'sorot',interactive:false};
 sorot=L.layerGroup([
  L.geoJSON(f,{...o,style:{color:'#fff',weight:8,opacity:.9,fill:false}}),
  L.geoJSON(f,{...o,style:{color:'#c23b22',weight:4,fillColor:'#c23b22',fillOpacity:.18}})
 ]).addTo(map);
}
// Detail wilayah
function detail(f,jenis){
 selected=f;tandai(f);const p=$('dbody');p.textContent='';$('detail').hidden=false;
 const P=f.properties,b=L.geoJSON(f).getBounds(),c=b.getCenter(),isK=jenis==='Kecamatan',nk=isK?P.name:P.kec,desa=E.batas.filter(d=>d.properties.kec===nk),poi=E.poi.filter(([q])=>inside(f,q[1],q[0]));
 el('h2',P.name,p);el('div',isK?'Kecamatan':jenis+', Kecamatan '+nk,p);
 const t=el('div',null,p);t.className='cards';[['Luas estimasi',luas(area(f))],['Keliling',dist(keliling(f.geometry))],[isK?'Desa/kelurahan':'Desa di kecamatan',desa.length],['Fasilitas',poi.length]].forEach(([n,v])=>{const k=el('div',n,t);k.className='card';el('b',v,k)});
 const ko=c.lat.toFixed(5)+', '+c.lng.toFixed(5);el('p','Pusat kotak batas: '+ko,p);
 el('button','Perbesar ke wilayah',p,()=>map.fitBounds(b));el('button','Salin koordinat',p,()=>salin(ko));
 const k=kec.find(x=>x.properties.name===nk);if(!isK&&k)el('button','Lihat kecamatan',p,()=>{map.fitBounds(L.geoJSON(k).getBounds());detail(k,'Kecamatan')});
 el('h3','Fasilitas dalam wilayah',p);if(!poi.length)el('p','Tidak ada fasilitas tercatat di data OSM.',p).className='muted';
 Object.keys(wp).forEach(g=>{const a=poi.filter(x=>x[2]===g);if(!a.length)return;const dd=el('details',null,p);el('summary',g+' ('+a.length+')',dd);a.forEach(x=>{const [q,n,gg,d]=x,b=el('button',null,dd,()=>bukaPoiFasilitas(q,n,gg,d));b.className='row';el('b',judulPoi(n,gg,d),b);if(d&&d.jenis)el('small',d.jenis,b)})});
 el('h3',isK?'Desa/kelurahan':'Desa lain di kecamatan ini',p);desa.filter(x=>x!==f).forEach(x=>el('button',x.properties.name,p,()=>{map.fitBounds(L.geoJSON(x).getBounds());detail(x,'Desa/kelurahan')}).className='row');
};
el('p','Klik peta atau pilih kecamatan untuk melihat detail.',$('dbody')).className='muted';
