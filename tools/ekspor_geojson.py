"""Ubah js/data.js menjadi GeoJSON di folder data/."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
txt = (root/'js/data.js').read_text(encoding='utf-8').strip()
E = json.loads(txt[len('window.E='):].rstrip(';'))
flip = lambda pts: [[x, y] for y, x in pts]
def F(t, c, **p): return {'type':'Feature','properties':p,'geometry':{'type':t,'coordinates':c}}

def props(item, base):
    out = dict(base)
    if len(item) > 3 and item[3]:
        out.update(item[3])
    return out

out = {
 'kabupaten': [E['kab']], 'kecamatan': E['kec'], 'desa': E['batas'],
 'jalan': [F('LineString', flip(x[0]), **props(x, {'nama': x[1], 'kelas': x[2]})) for x in E['jalan']],
 'sungai': [F('LineString', flip(p), nama=n, anak_sungai=bool(a)) for p,n,a in E['sungai']],
 'rel': [F('LineString', flip(p), nama=n) for p,n in E['rel']],
 'fasilitas': [F('Point', [x[0][1], x[0][0]], **props(x, {'nama': x[1], 'kategori': x[2]})) for x in E['poi']],
 'bangunan': [F('Polygon', [flip(p if p[0]==p[-1] else p+p[:1])]) for p in E['gedung']],
}
(root/'data').mkdir(exist_ok=True)
for name, feats in out.items():
    (root/f'data/{name}.geojson').write_text(json.dumps({'type':'FeatureCollection','features':feats}, ensure_ascii=False, separators=(',',':')), encoding='utf-8')
    print(name, len(feats))
