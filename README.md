# Campus Courier Bot

### Sistem Pengiriman Paket Otonom Cerdas

Campus Courier Bot merupakan simulasi sistem pengiriman paket otonom cerdas yang dikembangkan sebagai proyek akhir Praktikum Kecerdasan Buatan

Sistem ini mensimulasikan sebuah robot pengiriman yang beroperasi di lingkungan kampus. Robot memulai perjalanan dari Delivery Depot, mengunjungi beberapa lokasi pengiriman, menentukan prioritas pengiriman paket menggunakan Fuzzy Logic, serta mencari jalur menggunakan algoritma Breadth First Search (BFS) atau Depth First Search (DFS)

Proyek ini menggabungkan algoritma pencarian, pengambilan keputusan berbasis logika fuzzy, konfigurasi lingkungan, dan visualisasi peta ke dalam satu sistem yang terintegrasi

---

## 1. Tujuan Proyek

Tujuan dari pengembangan proyek ini adalah:

- Mengimplementasikan algoritma BFS dan DFS untuk pencarian jalur dalam lingkungan berbentuk grid
- Menerapkan Fuzzy Logic untuk menghitung prioritas pengiriman paket
- Mengintegrasikan algoritma pencarian dan pengambilan keputusan berbasis logika fuzzy ke dalam satu sistem
- Mensimulasikan robot otonom yang mengirimkan paket ke beberapa lokasi di lingkungan kampus
- Membandingkan kinerja BFS dan DFS berdasarkan jumlah langkah perjalanan, biaya jalur, jumlah node yang dieksplorasi, dan waktu eksekusi

## 2. Fitur Sistem

- **Lingkungan Grid 15 × 15** — merepresentasikan peta lingkungan kampus
- **Beberapa Tujuan Pengiriman** — lima lokasi kampus dengan paket masing-masing
- **Kondisi Paket Dinamis** — pengguna dapat memasukkan nilai urgensi paket dan tingkat kepadatan area dalam rentang 0 hingga 100
- **Perhitungan Prioritas Fuzzy** — menghitung prioritas pengiriman berdasarkan urgensi paket dan kepadatan area
- **Pemilihan Algoritma BFS dan DFS** — pengguna dapat memilih algoritma pencarian jalur
- **Penghindaran Rintangan** — robot menghindari posisi yang terhalang
- **Perhitungan Biaya Medan** — menghitung biaya perjalanan berdasarkan kategori medan
- **Visualisasi Peta** — menampilkan jalur robot dan lingkungan kampus melalui terminal
- **Proses Pengiriman Otomatis** — robot mengunjungi seluruh lokasi tujuan dan kembali ke Delivery Depot

## 3. Algoritma yang Digunakan

### 3.1 Breadth First Search (BFS)

BFS merupakan algoritma pencarian yang mengeksplorasi node tetangga secara bertahap berdasarkan tingkat kedalaman menggunakan struktur data antrean (*queue*)

**Implementasi:**

- Menggunakan `deque` dari modul `collections` pada Python
- Menerapkan prinsip FIFO (*First In, First Out*)
- Memeriksa empat arah pergerakan, yaitu atas, bawah, kiri, dan kanan
- Menghindari rintangan dan posisi yang telah dikunjungi sebelumnya

BFS dapat menemukan jalur dengan jumlah langkah minimum pada grid yang tidak berbobot

### 3.2 Depth First Search (DFS)

DFS merupakan algoritma pencarian yang mengeksplorasi satu cabang sedalam mungkin sebelum melakukan proses kembali ke jalur sebelumnya (*backtracking*)

**Implementasi:**

- Menggunakan struktur data tumpukan (*stack*)
- Menerapkan prinsip LIFO (*Last In, First Out*)
- Memeriksa empat arah pergerakan
- Menghindari rintangan dan posisi yang telah dikunjungi sebelumnya

DFS tidak menjamin ditemukannya jalur terpendek karena jalur yang dihasilkan bergantung pada urutan eksplorasi

### 3.3 Fuzzy Logic

Fuzzy Logic digunakan untuk menentukan prioritas pengiriman paket berdasarkan dua variabel masukan, yaitu:

| Variabel | Rentang Nilai |
|---|---|
| Urgensi Paket (*Package Urgency*) | 0–100 |
| Kepadatan Area (*Area Congestion*) | 0–100 |

Setiap variabel masukan memiliki tiga kategori keanggotaan:

- Rendah (*Low*)
- Sedang (*Medium*)
- Tinggi (*High*)

Sistem menggunakan sembilan aturan fuzzy untuk menentukan kategori keluaran

**Tahapan proses inferensi fuzzy:**

1. Menghitung derajat keanggotaan dari kedua variabel masukan
2. Mengevaluasi sembilan aturan fuzzy
3. Menerapkan operator minimum untuk menentukan kekuatan setiap aturan
4. Menggabungkan nilai keanggotaan keluaran menggunakan operator maksimum
5. Menerapkan metode defuzzifikasi centroid untuk memperoleh nilai prioritas numerik

Hasil akhirnya berupa skor prioritas pengiriman. Paket kemudian diurutkan dari skor tertinggi hingga terendah sebelum robot memulai proses pengiriman

## 4. Konfigurasi Lingkungan

Lingkungan kampus direpresentasikan menggunakan grid berukuran 15 × 15

| Komponen Lingkungan | Konfigurasi |
|---|---|
| Titik Awal | Delivery Depot |
| Jumlah Tujuan Pengiriman | 5 |
| Jumlah Rintangan | 13 posisi |
| Biaya Medan Rendah | 1 |
| Biaya Medan Sedang | 3 |
| Biaya Medan Tinggi | 5 |

Konfigurasi peta disimpan di dalam file `docs/config.json`

Pengguna dapat mengubah ukuran peta, titik awal, lokasi tujuan, kondisi paket, posisi rintangan, dan posisi medan melalui file konfigurasi tersebut

**Catatan:** Visualisasi terminal saat ini menggunakan koordinat `(14, 0)` sebagai posisi Delivery Depot yang ditentukan secara langsung (*hardcoded*) di dalam `visualization/display.py`. Apabila posisi depot diubah, koordinat tersebut juga harus diperbarui pada file terkait

## 5. Struktur Proyek

```text
CampusCourierBot/
│
├── algorithms/
│   ├── bfs.py
│   ├── dfs.py
│   └── fuzzy.py
│
├── environment/
│   └── campus_map.py
│
├── visualization/
│   └── display.py
│
├── docs/
│   ├── config.json
│   ├── game.js
│   ├── index.html
│   └── style.css
│
├── main.py
├── test_fuzzy.py
├── membership_graph.py
├── membership_graph.png
├── .gitignore
└── README.md
```

### Penjelasan File dan Folder

| File / Folder | Deskripsi |
|---|---|
| `algorithms/bfs.py` | Implementasi algoritma BFS untuk pencarian jalur |
| `algorithms/dfs.py` | Implementasi algoritma DFS untuk pencarian jalur |
| `algorithms/fuzzy.py` | Fungsi keanggotaan fuzzy, aturan fuzzy, dan proses defuzzifikasi |
| `environment/campus_map.py` | Memuat dan mengolah konfigurasi lingkungan kampus |
| `visualization/display.py` | Menampilkan jalur robot dan grid kampus melalui terminal |
| `docs/config.json` | Menyimpan konfigurasi peta, tujuan, rintangan, dan medan |
| `docs/index.html` | Struktur antarmuka web |
| `docs/style.css` | Pengaturan tampilan antarmuka web |
| `docs/game.js` | Logika simulasi dan interaksi pada antarmuka web |
| `main.py` | Program utama yang mengintegrasikan seluruh sistem |
| `test_fuzzy.py` | File pengujian Fuzzy Logic |
| `membership_graph.py` | Menghasilkan grafik fungsi keanggotaan |
| `membership_graph.png` | Visualisasi grafik fungsi keanggotaan |

## 6. Kebutuhan Sistem

Perangkat lunak dan kebutuhan yang diperlukan untuk menjalankan proyek ini:

- Python 3
- Visual Studio Code atau editor lain yang mendukung Python
- Browser untuk menjalankan antarmuka web
- Ekstensi Live Server untuk menjalankan antarmuka web secara lokal

Program Python saat ini menggunakan modul bawaan (*standard library*) Python, antara lain:

- `time`
- `json`
- `pathlib`
- `collections`

Tidak diperlukan instalasi paket Python eksternal untuk menjalankan program utama berbasis terminal

## 7. Instalasi dan Cara Penggunaan

### 7.1 Mengunduh Repository

Jalankan perintah berikut pada terminal:

```bash
git clone https://github.com/byynaaa/CampusCourierBot.git
```

### 7.2 Membuka Folder Proyek

Masuk ke direktori proyek menggunakan perintah:

```bash
cd CampusCourierBot
```

Selanjutnya, buka folder proyek menggunakan Visual Studio Code

### 7.3 Menjalankan Program Utama

Jalankan perintah berikut pada terminal:

```bash
python main.py
```

Apabila menggunakan Windows Python Launcher, pengguna juga dapat menjalankan perintah:

```bash
py main.py
```

### 7.4 Mengatur Kondisi Paket

Untuk setiap lokasi pengiriman, pengguna dapat memasukkan:

- Tingkat urgensi paket (0–100)
- Tingkat kepadatan area (0–100)

Tekan Enter apabila ingin menggunakan nilai konfigurasi bawaan

### 7.5 Memilih Algoritma Pencarian

Pilih salah satu algoritma pencarian yang tersedia:

1. Breadth First Search (BFS)
2. Depth First Search (DFS)

Robot kemudian akan menghitung jalur menuju setiap lokasi berdasarkan urutan prioritas yang telah ditentukan menggunakan Fuzzy Logic

### 7.6 Melihat Hasil Simulasi

Program akan menampilkan beberapa informasi berikut:

- Urutan prioritas pengiriman
- Koordinat jalur perjalanan
- Jumlah langkah perjalanan
- Total biaya jalur
- Jumlah node yang dieksplorasi
- Waktu eksekusi
- Status pengiriman
- Ringkasan akhir perjalanan

## 8. Antarmuka Web

Proyek ini juga dilengkapi dengan simulasi berbasis web yang tersimpan di dalam direktori `docs`

Untuk menjalankan antarmuka web:

1. Buka folder proyek menggunakan Visual Studio Code
2. Masuk ke folder `docs`
3. Buka file `index.html`
4. Klik kanan pada file tersebut
5. Pilih **Open with Live Server**

Antarmuka web menyediakan representasi interaktif dari lingkungan kampus dan simulasi proses pengiriman paket

## 9. Pengujian dan Eksperimen

Proyek ini menyediakan file pengujian Fuzzy Logic dengan nama `test_fuzzy.py`

Untuk menjalankan pengujian, gunakan perintah:

```bash
python test_fuzzy.py
```

Grafik fungsi keanggotaan dapat dihasilkan menggunakan perintah:

```bash
python membership_graph.py
```

Evaluasi algoritma pencarian dapat dilakukan berdasarkan beberapa parameter berikut:

- Jumlah langkah perjalanan
- Total biaya jalur
- Jumlah node yang dieksplorasi
- Waktu eksekusi

Untuk memperoleh hasil perbandingan algoritma yang lebih representatif, lakukan pengujian terhadap minimal lima pasangan titik awal dan tujuan. Setiap pengujian juga disarankan untuk diulang minimal sepuluh kali

Hasil pengujian dapat disajikan dalam bentuk tabel perbandingan dan nilai rata-rata dari setiap parameter yang diukur

**Catatan:** Hasil eksperimen perlu ditambahkan ke bagian ini setelah seluruh pengujian selesai dilakukan. Satu kali eksekusi program tidak dapat dianggap sebagai hasil rata-rata eksperimen

## 10. Catatan Implementasi dan Keterbatasan

- BFS dan DFS melakukan pencarian jalur berdasarkan pergerakan grid dan rintangan tanpa mempertimbangkan biaya medan selama proses pencarian
- Biaya medan dihitung setelah jalur berhasil ditemukan
- BFS meminimalkan jumlah langkah untuk setiap pencarian jalur pada grid yang tidak berbobot
- DFS tidak menjamin menghasilkan jalur yang optimal
- Prioritas fuzzy menentukan urutan lokasi pengiriman, tetapi tidak menghitung keseluruhan rute perjalanan pengiriman yang paling pendek secara global
- Visualisasi saat ini menggunakan koordinat depot yang ditentukan secara langsung (*hardcoded*) sehingga perlu diperbarui apabila konfigurasi depot berubah

## 11. Referensi

Tambahkan referensi yang digunakan selama proses pengembangan proyek, khususnya yang berkaitan dengan:

- Konsep dan implementasi algoritma Breadth First Search (BFS)
- Konsep dan implementasi algoritma Depth First Search (DFS)
- Metode Fuzzy Logic dan sistem inferensi fuzzy
- Metode defuzzifikasi centroid
- Materi pembelajaran dan sumber pendukung lainnya

## 12. Pernyataan Penggunaan AI

Penggunaan AI dalam pengembangan proyek ini ditujukan untuk membantu proses pembelajaran, proses debugging, penjelasan kode, serta panduan implementasi sistem

Kode program dan seluruh fungsionalitas yang dikembangkan tetap perlu ditinjau dan dipahami oleh mahasiswa agar setiap bagian implementasi dapat dijelaskan dan didemonstrasikan secara mandiri

---

**Proyek:** Campus Courier Bot  
**Kategori:** Praktikum Kecerdasan Buatan  
**Repository:** [https://github.com/byynaaa/CampusCourierBot](https://github.com/byynaaa/CampusCourierBot)