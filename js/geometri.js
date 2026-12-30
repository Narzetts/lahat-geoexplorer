// ---- Update 2.0 ----
const jarakM=(a,b)=>{const h=Math.sin((b[1]-a[1])*rad/2)**2+Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((b[0]-a[0])*rad/2)**2;return 2*RB*Math.asin(Math.sqrt(h))};
const panjang=(c,tutup)=>c.reduce((s,p,i)=>i?s+jarakM(c[i-1],p):s,0)+(tutup&&c.length>2?jarakM(c.at(-1),c[0]):0);
const keliling=g=>polys(g).flat().reduce((s,r)=>s+panjang(r,true),0);
$('status').textContent=`${kec.length} kecamatan, ${E.batas.length} desa/kelurahan, luas ± ${fmt(area(kab))} km².`;
