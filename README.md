# Lahat GeoExplorer

![Banner Lahat GeoExplorer](screenshoot/banner.png)

Peta interaktif Kabupaten Lahat, Sumatera Selatan (Leaflet). Proyek non-komersial.

## Fitur
Unduh data per wilayah, tautan per desa/kecamatan, lokasi saya, pengukuran tersimpan, offline (tanpa peta dasar). Lapisan administrasi, transportasi, hidrografi, fasilitas, topografi; statistik per kecamatan; detail wilayah; pengukuran jarak dan luas; rute mobil; pencarian; ekspor PNG, CSV, dan cetak.

## Tangkapan Layar

### Peta dan eksplorasi
| Eksplorasi peta (tampilan awal) | Detail kecamatan (batas wilayah terpilih disorot) |
| --- | --- |
| ![Eksplorasi peta](screenshoot/01-eksplorasi-peta.png) | ![Detail kecamatan](screenshoot/02-detail-kecamatan.png) |
| **Detail desa/kelurahan (batas wilayah terpilih disorot)** | **Pencarian lokal (Ctrl+K)** |
| ![Detail desa/kelurahan](screenshoot/03-detail-desa.png) | ![Pencarian](screenshoot/04-pencarian.png) |
| **Pilihan peta dasar (contoh: Satelit Esri)** | **Lokasi saya (GPS)** |
| ![Pilihan peta dasar](screenshoot/05-peta-dasar.png) | ![Lokasi saya](screenshoot/17-lokasi-saya.png) |

### Statistik, rute, pengukuran, dan lokasi tersimpan
| Statistik seluruh kabupaten | Statistik per kecamatan (filter Lahat) |
| --- | --- |
| ![Statistik](screenshoot/06-statistik.png) | ![Statistik per kecamatan](screenshoot/07-statistik-kecamatan.png) |
| **Rute perjalanan (OSRM)** | **Pengukuran jarak dan luas** |
| ![Rute perjalanan](screenshoot/08-rute-perjalanan.png) | ![Pengukuran](screenshoot/09-pengukuran.png) |
| **Lokasi tersimpan** | |
| ![Lokasi tersimpan](screenshoot/10-lokasi-tersimpan.png) | |

### Lapisan, topografi, fasilitas, dan informasi
| Lapisan peta: administrasi dan transportasi | Lapisan peta: fasilitas, topografi, tutupan lahan |
| --- | --- |
| ![Lapisan peta](screenshoot/11-lapisan-peta.png) | ![Lapisan peta lanjutan](screenshoot/12-lapisan-peta-lanjutan.png) |
| **Topografi dan elevasi** | **Fasilitas umum** |
| ![Topografi dan elevasi](screenshoot/13-topografi.png) | ![Fasilitas umum](screenshoot/14-fasilitas-umum.png) |
| **Tentang peta dan data** | **Dialog sambutan kunjungan pertama** |
| ![Tentang peta](screenshoot/15-tentang-peta.png) | ![Dialog sambutan](screenshoot/16-sambutan.png) |

### Tampilan ponsel
| Peta | Menu | Detail wilayah |
| --- | --- | --- |
| ![Tampilan ponsel](screenshoot/18-tampilan-ponsel.png) | ![Menu ponsel](screenshoot/19-tampilan-ponsel-menu.png) | ![Detail wilayah di ponsel](screenshoot/20-tampilan-ponsel-detail.png) |

## Menjalankan
Buka `index.html`, atau jalankan `python -m http.server` lalu buka http://localhost:8000. Perlu internet untuk pustaka dan peta dasar.

## Terbitkan di GitHub Pages
Unggah seluruh isi folder, lalu Settings > Pages > Deploy from a branch > `main` / root.

## Struktur
- `js/data.js`: data yang dipakai aplikasi
- `js/`: kode per fitur
- `data/`: salinan GeoJSON (buat ulang: `python tools/ekspor_geojson.py`)
- `tools/ambil_osm.py`: unduh data OSM untuk wilayah lain

## Keterbatasan
- Luas dan batas adalah estimasi, **bukan data atau batas resmi**.
- Data OSM belum tentu lengkap.
- Rute memakai [server demo OSRM](https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server): non-komersial, maks. 1 permintaan/detik, tanpa jaminan.
- Pencarian online memakai Nominatim; patuhi kebijakan pemakaiannya.
- Peta dasar Esri dipakai tanpa API key; periksa [ketentuan Esri](https://www.esri.com/content/dam/arcgisonline/docs/tou_summary.pdf).

## Lisensi
Kode: MIT (`LICENSE`). Data: lihat `LISENSI-DATA.md`.
