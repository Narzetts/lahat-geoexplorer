// Rute. Server demo OSRM: maksimal 1 permintaan per detik
let akhirRute=0;
$('hitung').onclick=async()=>{
 const a=koordinat($('a').value),b=koordinat($('b').value),o=$('rhasil');rc?.abort();rute.clearLayers();o.textContent='';
 const salah=m=>{o.textContent=m;o.className='err'};o.className='';
 if(!a||!b)return salah('Koordinat tidak valid. Format: lintang, bujur.');if(a.join()===b.join())return salah('Titik awal dan tujuan sama.');
 const mine=rc=new AbortController();let habis=false;const t=setTimeout(()=>{habis=true;mine.abort()},20000);o.textContent='Menghitung rute…';o.className='load';
 const waktu=d=>{const m=Math.round(d/60);return m<60?m+' menit':Math.floor(m/60)+' jam '+m%60+' menit'};
 try{await new Promise(k=>setTimeout(k,Math.max(0,1100-(Date.now()-akhirRute))));if(rc!==mine)return;akhirRute=Date.now();
  const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson&steps=true&alternatives=true`,{signal:mine.signal});const j=await r.json().catch(()=>({}));if(rc!==mine)return;if(j.code!=='Ok')throw j.code||r.status;
  const pilih=i=>{rute.clearLayers();o.textContent='';o.className='';const R=j.routes[i];
   j.routes.forEach((x,n)=>el('button','Rute '+(n+1),o,()=>pilih(n)).className=n===i?'on':'');
   const k=el('div',null,o);k.className='card';el('b',dist(R.distance)+', '+waktu(R.duration),k);el('span','Ringkasan rute '+(i+1)+' dari '+j.routes.length,k);
   j.routes.forEach((x,n)=>{if(n!==i)L.geoJSON(x.geometry,{style:{color:'#64748b',weight:4,opacity:.6}}).on('click',()=>pilih(n)).addTo(rute)});
   map.fitBounds(L.geoJSON(R.geometry,{style:{color:'#D69A45',weight:6}}).addTo(rute).getBounds());
   const ol=el('ol',null,o);R.legs.flatMap(l=>l.steps).forEach(s=>{const m=s.maneuver,v=m.type==='depart'?'Mulai':m.type==='arrive'?'Tiba di tujuan':/roundabout|rotary/.test(m.type)?'Lewati bundaran':m.modifier==='uturn'?'Putar balik':'Arah '+(arah[m.modifier]||'lurus');el('li',v+(s.name?' ke '+s.name:'')+(s.distance?' ('+dist(s.distance)+')':''),ol)})};pilih(0);
 }catch(e){if(rc===mine)salah(habis?'OSRM tidak menjawab dalam 20 detik. Coba lagi.':e==='NoRoute'?'Tidak ada rute mobil antara kedua titik.':e===429?'Server demo OSRM membatasi permintaan. Tunggu sebentar.':'Layanan rute gagal dihubungi. Periksa internet lalu coba lagi.')}finally{clearTimeout(t)}
};
