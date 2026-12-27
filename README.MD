# Dashboard Visualisasi Data — Most Streamed Spotify Songs 2023

Dashboard visualisasi data berbasis web statis menggunakan HTML, CSS, JavaScript, PapaParse, dan Chart.js.

## Live Demo
- URL Vercel: https://visualisasi-data-web-theta.vercel.app/

## Sumber Dataset
- Judul: Most Streamed Spotify Songs 2023
- Sumber: Kaggle (nelgiriyewithana/top-spotify-songs-2023)
- File: `data/spotify-2023.csv`

## Visualisasi yang Ditampilkan
1. **Bar Chart**: Perbandingan total streams antar kategori Top 10 artis atau Top 10 lagu.
2. **Line Chart**: Tren jumlah lagu populer berdasarkan tahun rilis.
3. **Pie Chart**: Proporsi lagu berdasarkan jumlah artis (Solo, Duet, 3+ Artis).

## Fitur Tambahan
- Pembersihan otomatis baris tidak valid pada kolom `streams`.
- Filter interaktif berdasarkan rentang tahun rilis dan mode tangga nada (Major / Minor).
- KPI cards ringkasan dan insight otomatis di bawah setiap grafik.
- Tata letak responsif untuk perangkat desktop maupun mobile.

## Cara Menjalankan secara Lokal
Jalankan menggunakan server HTTP lokal (bukan protokol `file://`):
- Menggunakan ekstensi **Live Server** di VS Code (`index.html` -> *Open with Live Server*), atau
- Melalui terminal:
  ```bash
  python -m http.server 8000