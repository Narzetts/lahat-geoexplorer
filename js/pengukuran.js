// Pengukuran
function hitung(l){const u=ukur.get(l);if(!u)return;const g=l.toGeoJSON().geometry,poli=polys(g).length>0;u.m=poli?keliling(g):(g.type==='MultiLineString'?g.coordinates:[g.coordinates]).reduce((s,c)=>s+panjang(c),0);u.km2=poli?area({geometry:g}):null;u.seg=poli?0:l.getLatLngs().flat().length-1;daftarUkur()};
const pasang=l=>['pm:edit','pm:markerdragend','pm:vertexadded','pm:vertexremoved','pm:dragend'].forEach(n=>l.on(n,()=>hitung(l)));
function daftarUkur(){const b=$('ukur');b.textContent='';if(!ukur.size)return el('p','Belum ada hasil. Pilih ukur jarak atau luas.',b).className='muted';
 const a=[...ukur.values()];el('p',`Ringkasan: ${a.length} objek. Total jarak ${dist(a.reduce((s,u)=>s+(u.km2==null?u.m:0),0))}; total luas ${luas(a.reduce((s,u)=>s+(u.km2||0),0))} (tumpang tindih terhitung ganda).`,b);
 ukur.forEach((u,l)=>{const d=el('div',u.nama+': '+(u.km2==null?`jarak ${dist(u.m)} (${u.seg} segmen)`:`luas ${luas(u.km2)}, keliling ${dist(u.m)}`),b);el('br',null,d);
  el('button','Edit titik',d,()=>{l.pm.enabled()?l.pm.disable():l.pm.enable({snappable:false});toast(l.pm.enabled()?'Geser titik. Tekan Edit lagi untuk selesai.':'Selesai mengedit.')});
  if(u.km2!=null)el('button','Buat lubang',d,()=>{l.pm.disable();map.pm.enableDraw('Cut',{snappable:false,layersToCut:[l]});toast('Gambar lubang, tutup di titik pertama.')});
  el('button','Hapus',d,()=>{l.pm.disable();l.remove();ukur.delete(l);daftarUkur()})})};
map.on('pm:cut',e=>{const old=e.originalLayer,u=ukur.get(old);if(!u)return;ukur.delete(old);ukur.set(e.layer,u);pasang(e.layer);hitung(e.layer)});
map.on('pm:create',e=>{const l=e.layer;ukur.set(l,{nama:(e.shape==='Line'?'Garis ':'Area ')+(++nomor)});pasang(l);hitung(l)});daftarUkur();
addEventListener('keydown',e=>{if(e.key==='Escape')map.pm?.disableDraw()});
