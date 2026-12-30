// Ekspor PNG
async function eksporPNG(){
 buka('explore','Eksplorasi Peta');toast('Menyiapkan PNG…');const m=$('map').getBoundingClientRect(),W=m.width,H=m.height,c=el('canvas');c.width=W*2;c.height=(H+110)*2;const g=c.getContext('2d');g.scale(2,2);g.fillStyle='#fff';g.fillRect(0,0,W,H+110);
 g.fillStyle='#174B3A';g.font='700 18px system-ui';g.fillText('Peta Kabupaten Lahat',12,28);g.save();g.translate(0,44);g.beginPath();g.rect(0,0,W,H);g.clip();
 const gambarkan=(src,e)=>{const r=e.getBoundingClientRect();g.drawImage(src,r.left-m.left,r.top-m.top,r.width,r.height)};let gagalUbin=0;
 for(const e of map.getPane('tilePane').querySelectorAll('.leaflet-tile-loaded')){let src=e;if(e.tagName==='IMG'){src=new Image();src.crossOrigin='anonymous';src.src=e.src;try{await src.decode()}catch(x){gagalUbin++;continue}}g.globalAlpha=+(e.closest('.leaflet-layer')?.style.opacity||1);gambarkan(src,e)}
 g.globalAlpha=1;map.getPane('overlayPane').querySelectorAll('canvas').forEach(e=>gambarkan(e,e));map.getPane('sorot').querySelectorAll('canvas').forEach(e=>gambarkan(e,e));
 g.textAlign='center';g.font='700 11px system-ui';g.strokeStyle='#fff';g.lineWidth=3;g.fillStyle='#111';document.querySelectorAll('#map .nama,#map .desa').forEach(e=>{const r=e.getBoundingClientRect(),x=r.left-m.left+r.width/2,y=r.top-m.top+12;g.strokeText(e.textContent,x,y);g.fillText(e.textContent,x,y)});g.restore();g.textAlign='left';
 let x=12,y=H+60;g.font='11px system-ui';Object.entries(warnaLapis).filter(([n])=>map.hasLayer(lapis[n])).forEach(([n,w])=>{const l=g.measureText(n).width+24;if(x+l>W){x=12;y+=15}g.fillStyle=w;g.fillRect(x,y-8,9,9);g.fillStyle='#18261f';g.fillText(n,x+13,y);x+=l});
 const per=map.distance(map.containerPointToLatLng([0,H/2]),map.containerPointToLatLng([100,H/2])),pk=10**Math.floor(Math.log10(per)),n=[5,2,1].find(v=>v*pk<=per)*pk;g.fillStyle='#000';g.fillRect(W-130,30,n/per*100,4);g.fillText(dist(n),W-130,24);
 g.font='9px system-ui';g.fillText(document.querySelector('.leaflet-control-attribution')?.textContent+' | Batas: BPS 2020 (HDX); data: © kontributor OpenStreetMap',12,H+104,W-24);
 try{c.toBlob(b=>{if(!b)return toast('PNG gagal dibuat.');const a=el('a');a.href=URL.createObjectURL(b);a.download='peta-lahat.png';a.click();toast(gagalUbin?`PNG tersimpan, ${gagalUbin} ubin dilewati (CORS/jaringan).`:'PNG tersimpan.')})}catch(e){toast('Browser menolak ekspor (CORS). Pilih peta dasar Polos lalu coba lagi.')}
}
const tp=el('button','PNG',$('tools'),eksporPNG);tp.id='png';tp.title='Unduh peta PNG';
$('burger').onclick=()=>{innerWidth>1000?document.body.classList.toggle('ciut'):document.querySelector('nav').classList.toggle('open')};
