// Pencarian
let urutan=0;
const kecDi=p=>kec.find(f=>inside(f,p[1],p[0]))?.properties.name;
const kelompok=(box,judul,a)=>{if(a.length){el('h3',judul,box);a.forEach(x=>item(x,box))}};
function lokal(){urutan++;ctrl?.abort();const q=$('q').value.trim().toLowerCase(),box=$('res');box.textContent='';if(q.length<2)return el('p','Ketik minimal 2 huruf atau koordinat.',box).className='muted';
 const k=koordinat(q);if(k)kelompok(box,'Koordinat',[{n:q,j:'Koordinat',p:k,k:kecDi(k)}]);const m=indeks.filter(x=>x.n.toLowerCase().includes(q));
 [['Kecamatan',x=>x.j==='Kecamatan'],['Desa/kelurahan',x=>x.j==='Desa/kelurahan'],['Fasilitas umum',x=>x.j in wp]].forEach(([t,f])=>kelompok(box,t,m.filter(f).slice(0,8)));
 if(!box.children.length)el('p','Tidak ada di data lokal. Tekan Enter untuk mencari online.',box)};
async function online(){const q=$('q').value.trim(),box=$('res');if(q.length<3||koordinat(q))return;const id=urutan;ctrl?.abort();const me=ctrl=new AbortController();const st=el('p','Mencari di Nominatim…',box);st.className='load';
 const t=setTimeout(()=>me.abort(),15000);
 try{if(!cache[q]){const w=1100-(Date.now()-lastReq);if(w>0)await new Promise(r=>setTimeout(r,w));if(id!==urutan)return;lastReq=Date.now();const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=id&viewbox=102.9,-3.4,103.85,-4.45&bounded=1&q='+encodeURIComponent(q),{signal:me.signal});if(!r.ok)throw 0;cache[q]=await r.json()}
  if(id!==urutan)return;st.remove();if(!cache[q].length)return el('p','Nominatim tidak menemukan hasil.',box);kelompok(box,'Online (© OpenStreetMap)',cache[q].map(h=>({n:h.display_name,j:'Geocoding',p:[+h.lat,+h.lon],k:kecDi([+h.lat,+h.lon])})))
 }catch(e){if(id===urutan){st.textContent='Pencarian online gagal. Tekan Enter untuk mencoba lagi.';st.className='err'}}finally{clearTimeout(t)}};
