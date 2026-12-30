const tenang=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Gerak pada peta: terbang ke wilayah dan sorot kecamatan
if(!tenang)map.fitBounds=(x,o)=>map._loaded?map.flyToBounds(x,{duration:.8,...o}):L.Map.prototype.fitBounds.call(map,x,o);
listKec.forEach(([,l])=>{l.on('mouseover',()=>{if(!sibuk())l.setStyle({fillOpacity:.38,weight:2.5})});l.on('mouseout',()=>{if(!sibuk())l.setStyle({fillOpacity:.15,weight:1.2})})});
