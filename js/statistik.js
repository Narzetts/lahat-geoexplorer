// Statistik
let saring='',charts=[];
const angka={id:'angka',afterDatasetsDraw(c){const g=c.ctx;g.save();g.fillStyle='#18261f';g.font='11px system-ui';g.textBaseline='middle';c.getDatasetMeta(0).data.forEach((b,i)=>g.fillText(c.data.datasets[0].data[i].toLocaleString('id-ID'),b.x+4,b.y));g.restore()}};
function statistik(){
 const s=$('stats');charts.forEach(c=>c.destroy());charts=[];s.textContent='';el('h2','Statistik wilayah',s);
 const sel=el('select',null,s);sel.ariaLabel='Filter kecamatan';['',...kec.map(f=>f.properties.name).sort()].forEach(n=>el('option',n||'Semua kecamatan',sel).value=n);sel.value=saring;sel.onchange=()=>{saring=sel.value;statistik()};
 const F=kec.find(f=>f.properties.name===saring),desa=E.batas.filter(d=>!F||d.properties.kec===saring),poi=E.poi.filter(([p])=>!F||inside(F,p[1],p[0]));
 const net=a=>a.reduce((t,[p])=>{for(let i=1;i<p.length;i++){const u=[p[i-1][1],p[i-1][0]],v=[p[i][1],p[i][0]];if(!F||inside(F,(u[0]+v[0])/2,(u[1]+v[1])/2))t+=jarakM(u,v)}return t},0)/1000;
 const km=[['Jalan utama',net(E.jalan.filter(x=>x[2]<3))],['Jalan lokal',net(E.jalan.filter(x=>x[2]===3))],['Jalan lingkungan',net(E.jalan.filter(x=>x[2]===4))],['Jalan setapak',net(E.jalan.filter(x=>x[2]>4))],['Sungai',net(E.sungai.filter(x=>!x[2]))],['Anak sungai',net(E.sungai.filter(x=>x[2]))],['Rel',net(E.rel)]].map(([n,v])=>[n,+v.toFixed(1)]);
 const jalanKm=km.slice(0,4).reduce((t,r)=>t+r[1],0),sungaiKm=km[4][1]+km[5][1];
 const c=el('div',null,s);c.className='cards';
 [['landmark','Kecamatan',F?1:kec.length],['home','Desa/kelurahan',desa.length],['map-pin','Fasilitas (POI)',poi.length],['scan','Luas estimasi',luas(area(F||kab))],['route','Panjang jalan (km)',Math.round(jalanKm)],['waves','Panjang sungai (km)',Math.round(sungaiKm)],['train-front','Panjang rel (km)',km[6][1]],['building','Bangunan pusat kota (seluruh data)',E.gedung.length]].forEach(([i,t,v])=>{const k=el('div',null,c);k.className='card';el('i',null,k).dataset.lucide=i;el('b',v.toLocaleString('id-ID'),k);el('span',t,k)});
 const g=el('div',null,s);g.className='charts';
 const bar=(judul,rows,warna)=>{const k=el('div',null,g);k.className='ch';el('h3',judul,k);if(!rows.some(r=>r[1]))return el('p','Tidak ada data untuk wilayah ini.',k);if(!window.Chart){rows.forEach(r=>el('div',r[0]+': '+r[1].toLocaleString('id-ID'),k));return el('p','Chart.js gagal dimuat; data ditampilkan sebagai teks.',k).className='err'}
  const w=el('div',null,k);w.style.height=rows.length*24+40+'px';charts.push(new Chart(el('canvas',null,w),{type:'bar',data:{labels:rows.map(r=>r[0]),datasets:[{data:rows.map(r=>r[1]),backgroundColor:warna,borderRadius:4}]},options:{indexAxis:'y',maintainAspectRatio:false,layout:{padding:{right:46}},plugins:{legend:{display:false}},scales:{y:{ticks:{autoSkip:false}}}},plugins:[angka]}))};
 const urut=a=>a.sort((x,y)=>y[1]-x[1]),hit=(a,fn)=>urut(Object.entries(a.reduce((o,x)=>(o[fn(x)]=(o[fn(x)]||0)+1,o),{})));
 F?bar('Luas desa di '+saring+' (km²)',urut(desa.map(d=>[d.properties.name,+area(d).toFixed(2)])),'#D69A45'):bar('Desa/kelurahan per kecamatan',hit(desa,d=>d.properties.kec),'#D69A45');
 bar('Kategori fasilitas umum',hit(poi,x=>x[2]),'#126B50');bar('Panjang jaringan (km)',km,'#2563eb');
 el('p','Dihitung dari data tertanam. Dengan filter, ruas dihitung menurut titik tengah segmen di dalam batas kecamatan. Data OSM belum tentu lengkap.',s).className='muted';icons();
};
