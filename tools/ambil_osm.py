"""Ambil jalan, sungai, rel dari OpenStreetMap untuk wilayah lain.
Contoh: python tools/ambil_osm.py -4.45 102.9 -3.4 103.85
Hasil berupa data mentah kotak batas; ini bukan proses asli pembuat js/data.js."""
import json, sys, urllib.parse, urllib.request
s, w, n, e = map(float, sys.argv[1:5])
q = f'[out:json][timeout:180];(way[highway]({s},{w},{n},{e});way[waterway]({s},{w},{n},{e});way[railway=rail]({s},{w},{n},{e}););out geom;'
req = urllib.request.Request('https://overpass-api.de/api/interpreter', data=urllib.parse.urlencode({'data':q}).encode(), headers={'User-Agent':'lahat-geoexplorer'})
els = json.load(urllib.request.urlopen(req, timeout=200))['elements']
fc = {'type':'FeatureCollection','features':[{'type':'Feature','properties':x.get('tags',{}),'geometry':{'type':'LineString','coordinates':[[p['lon'],p['lat']] for p in x['geometry']]}} for x in els if 'geometry' in x]}
json.dump(fc, open('osm.geojson','w',encoding='utf-8'), ensure_ascii=False)
print(len(fc['features']), 'fitur disimpan ke osm.geojson')
