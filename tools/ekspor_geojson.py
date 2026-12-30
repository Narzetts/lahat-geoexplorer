"""Ubah js/data.js menjadi GeoJSON di folder data/."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
txt = (root/'js/data.js').read_text(encoding='utf-8').strip()
E = json.loads(txt[len('window.E='):].rstrip(';'))
flip = lambda pts: [[x, y] for y, x in pts]
def F(t, c, **p): return {'type':'Feature','properties':p,'geometry':{'type':t,'coordinates':c}}
out = {
 'kabupaten': [E['kab']], 'kecamatan': E['kec'], 'desa': E['batas'],
 'jalan': [F('LineString', flip(p), nama=n, kelas=c) for p,n,c in E['jalan']],
 'sungai': [F('LineString', flip(p), nama=n, anak_sungai=bool(a)) for p,n,a in E['sungai']],
 'rel': [F('LineString', flip(p), nama=n) for p,n in E['rel']],
 'fasilitas': [F('Point', [p[1], p[0]], nama=n, kategori=g) for p,n,g in E['poi']],
 'bangunan': [F('Polygon', [flip(p if p[0]==p[-1] else p+p[:1])]) for p in E['gedung']],
}
(root/'data').mkdir(exist_ok=True)
for name, feats in out.items():
    (root/f'data/{name}.geojson').write_text(json.dumps({'type':'FeatureCollection','features':feats}, ensure_ascii=False, separators=(',',':')), encoding='utf-8')
    print(name, len(feats))
