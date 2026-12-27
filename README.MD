# Dashboard Visualisasi Data — Most Streamed Spotify Songs 2023

## Deskripsi dan Tujuan
Dashboard visualisasi data berbasis web statis yang dibangun menggunakan HTML, CSS, JavaScript, PapaParse, dan Chart.js untuk menganalisis karakteristik lagu paling populer di Spotify pada tahun 2023. Tujuan dashboard ini adalah membantu pengguna mengeksplorasi perbandingan performa pemutaran (*streams*) antar artis dan lagu, melihat tren distribusi lagu berdasarkan tahun rilis, serta memahami proporsi kolaborasi artis secara interaktif dan mudah dibaca melalui satu halaman web.

## Live Demo
- URL Vercel: https://visualisasi-data-web-theta.vercel.app/

## Sumber dan Deskripsi Dataset
- **Judul Dataset:** Most Streamed Spotify Songs 2023
- **Sumber:** [Kaggle — nelgiriyewithana/top-spotify-songs-2023](https://www.kaggle.com/datasets/nelgiriyewithana/top-spotify-songs-2023)
- **Lokasi File:** `data/spotify-2023.csv`
- **Deskripsi Singkat:** Dataset ini memuat daftar lagu paling banyak diputar di Spotify hingga tahun 2023 (sekitar 953 baris data dan 24 kolom), mencakup informasi metadata lagu, jumlah artis, tanggal rilis, total *streams*, hingga atribut musikal seperti tangga nada (*mode*). Kolom utama yang digunakan dalam visualisasi ini adalah `track_name`, `artist(s)_name`, `streams`, `released_year`, `artist_count`, dan `mode`. Sebelum ditampilkan, baris dengan nilai `streams` yang tidak valid dibersihkan secara otomatis oleh skrip JavaScript (sesuaikan keterangan jumlah baris valid mengikuti angka yang tampil pada header dashboard).

## Penjelasan Visualisasi
1. **Bar Chart — Top 10 Artis / Top 10 Lagu Berdasarkan Total Streams:** Membandingkan akumulasi *streams* dari sepuluh kredit artis teratas atau sepuluh lagu individual dengan jumlah pemutaran tertinggi melalui tombol pengalih (*Artis / Lagu*). Peringkat pertama diberi sorotan warna berbeda untuk memperjelas pemimpin kategori.
2. **Line Chart — Jumlah Lagu Populer per Tahun Rilis:** Menampilkan perubahan dan tren jumlah lagu populer yang masuk daftar berdasarkan tahun peluncurannya secara kronologis, sehingga memudahkan identifikasi tahun puncak perilisan serta total *streams* per tahun lewat *tooltip*.
3. **Pie Chart — Proporsi Kolaborasi Artis:** Menunjukkan komposisi persentase seluruh lagu terfilter berdasarkan jumlah artis yang terlibat dalam kredit lagu, yaitu Solo (1 artis), Duet (2 artis), dan 3+ artis, dilengkapi rincian jumlah dan persentase.
4. **Tabel Ringkasan — Lima Lagu Teratas:** Menampilkan daftar ringkas lima lagu dengan *streams* tertinggi sesuai filter aktif beserta artis, tahun rilis, dan mode tangga nadanya.

## Fitur Tambahan
- Penanganan *encoding* (`UTF-8` dengan fallback `windows-1252`) dan pembersihan otomatis baris tidak valid pada kolom `streams`.
- Filter interaktif berdasarkan rentang tahun rilis dan mode tangga nada (*Major / Minor*) dilengkapi tombol *Reset Filter*.
- Ringkasan angka kunci (*KPI ledger*: jumlah lagu valid, total *streams*, rata-rata *streams* per lagu, dan artis teratas) serta temuan otomatis di bawah setiap grafik.
- Tata letak responsif untuk perangkat desktop maupun mobile.

## Cara Menjalankan secara Lokal
Jalankan proyek melalui server HTTP lokal (bukan membuka file dengan protokol `file://`):
- Menggunakan ekstensi **Live Server** di VS Code (`index.html` -> *Open with Live Server*), atau
- Melalui terminal di dalam folder proyek:
  ```bash
  python -m http.server 8000
  ```
  Kemudian buka `http://localhost:8000` di browser.