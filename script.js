const CSV_PATH = './data/spotify-2023.csv';

const state = {
  allRows: [],
  skippedRows: 0,
  charts: {
    bar: null,
    line: null,
    pie: null,
  },
};

const elements = {
  datasetMeta: document.getElementById('datasetMeta'),
  statusMessage: document.getElementById('statusMessage'),
  yearFilter: document.getElementById('yearFilter'),
  modeFilter: document.getElementById('modeFilter'),
  barView: document.getElementById('barView'),
  kpiTracks: document.getElementById('kpiTracks'),
  kpiStreams: document.getElementById('kpiStreams'),
  kpiAvgStreams: document.getElementById('kpiAvgStreams'),
  kpiTopArtist: document.getElementById('kpiTopArtist'),
  kpiTopArtistMeta: document.getElementById('kpiTopArtistMeta'),
  barTitle: document.getElementById('barTitle'),
  barSubtitle: document.getElementById('barSubtitle'),
  barInsight: document.getElementById('barInsight'),
  lineInsight: document.getElementById('lineInsight'),
  pieInsight: document.getElementById('pieInsight'),
};

function showError(message) {
  elements.statusMessage.textContent = message;
  elements.statusMessage.classList.remove('hidden');
}

function clearError() {
  elements.statusMessage.textContent = '';
  elements.statusMessage.classList.add('hidden');
}

function formatNumber(num) {
  return num.toLocaleString('id-ID');
}

function formatStreams(num) {
  if (num >= 1e9) {
    return `${(num / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 })} Miliar`;
  }
  if (num >= 1e6) {
    return `${(num / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} Juta`;
  }
  return formatNumber(Math.round(num));
}

function truncateText(text, maxLength = 30) {
  return text.length > maxLength ? `${text.slice(0, maxLength - 3)}...` : text;
}

async function decodeCsvBuffer(buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    // Fallback untuk file CSV asli Kaggle yang menggunakan encoding windows-1252 / latin-1
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

function cleanRows(rawRows) {
  const cleaned = [];
  let skipped = 0;

  for (const row of rawRows) {
    const track = String(row['track_name'] ?? '').trim();
    const artist = String(row['artist(s)_name'] ?? '').trim();
    const rawStreams = String(row['streams'] ?? '').replace(/,/g, '').trim();
    const year = Number(row['released_year']);
    const artistCount = Number(row['artist_count']);
    const mode = String(row['mode'] ?? '').trim() || 'Lainnya';

    // Melewati baris corrupt atau teks nyasar pada kolom streams
    const isValidStreams = /^\d+$/.test(rawStreams);
    const isValidYear = Number.isFinite(year) && year >= 1900 && year <= 2026;
    const isValidCount = Number.isFinite(artistCount) && artistCount >= 1;

    if (!track || !artist || !isValidStreams || !isValidYear || !isValidCount) {
      skipped += 1;
      continue;
    }

    cleaned.push({
      track,
      artist,
      streams: Number(rawStreams),
      year,
      artistCount,
      mode,
    });
  }

  return { cleaned, skipped };
}

function getFilteredRows() {
  const minYear = elements.yearFilter.value === 'all' ? 0 : Number(elements.yearFilter.value);
  const selectedMode = elements.modeFilter.value;

  return state.allRows.filter((row) => {
    const matchYear = row.year >= minYear;
    const matchMode = selectedMode === 'all' || row.mode === selectedMode;
    return matchYear && matchMode;
  });
}

function aggregateByArtist(rows) {
  const map = new Map();
  for (const row of rows) {
    const current = map.get(row.artist) || { label: row.artist, streams: 0, trackCount: 0 };
    current.streams += row.streams;
    current.trackCount += 1;
    map.set(row.artist, current);
  }
  return Array.from(map.values()).sort((a, b) => b.streams - a.streams);
}

function aggregateByYear(rows) {
  const map = new Map();
  for (const row of rows) {
    const current = map.get(row.year) || { count: 0, streams: 0 };
    current.count += 1;
    current.streams += row.streams;
    map.set(row.year, current);
  }
  const years = Array.from(map.keys()).sort((a, b) => a - b);
  return { years, map };
}

function destroyChart(key) {
  if (state.charts[key]) {
    state.charts[key].destroy();
    state.charts[key] = null;
  }
}

function updateKPIs(rows, artistRanking) {
  if (rows.length === 0) {
    elements.kpiTracks.textContent = '0';
    elements.kpiStreams.textContent = '0';
    elements.kpiAvgStreams.textContent = '0';
    elements.kpiTopArtist.textContent = '-';
    elements.kpiTopArtistMeta.textContent = 'Tidak ada data sesuai filter';
    return;
  }

  const totalStreams = rows.reduce((sum, row) => sum + row.streams, 0);
  const avgStreams = totalStreams / rows.length;
  const topArtist = artistRanking[0];

  elements.kpiTracks.textContent = formatNumber(rows.length);
  elements.kpiStreams.textContent = formatStreams(totalStreams);
  elements.kpiAvgStreams.textContent = formatStreams(avgStreams);
  elements.kpiTopArtist.textContent = topArtist.label;
  elements.kpiTopArtist.title = topArtist.label;
  elements.kpiTopArtistMeta.textContent = `${formatStreams(topArtist.streams)} (${topArtist.trackCount} lagu)`;
}

function renderBarChart(rows, artistRanking) {
  destroyChart('bar');
  const viewMode = elements.barView.value;

  let topItems = [];
  if (viewMode === 'artist') {
    elements.barTitle.textContent = 'Top 10 Artis Berdasarkan Total Streams';
    elements.barSubtitle.textContent =
      'Perbandingan akumulasi streams antar kategori kredit artis pada filter aktif.';
    topItems = artistRanking.slice(0, 10);
  } else {
    elements.barTitle.textContent = 'Top 10 Lagu dengan Streams Tertinggi';
    elements.barSubtitle.textContent =
      'Perbandingan lagu dengan jumlah pemutaran terbanyak di Spotify pada filter aktif.';
    topItems = [...rows]
      .sort((a, b) => b.streams - a.streams)
      .slice(0, 10)
      .map((row) => ({
        label: `${row.track} - ${row.artist}`,
        streams: row.streams,
        trackCount: 1,
      }));
  }

  if (topItems.length === 0) {
    elements.barInsight.textContent = 'Tidak ada data yang cocok untuk ditampilkan pada Bar Chart.';
    return;
  }

  const ctx = document.getElementById('barChart').getContext('2d');
  const barColors = topItems.map((_, index) => (index === 0 ? '#15803d' : '#22c55e'));

  state.charts.bar = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: topItems.map((item) => truncateText(item.label, 30)),
      datasets: [
        {
          label: 'Total Streams',
          data: topItems.map((item) => item.streams),
          backgroundColor: barColors,
          hoverBackgroundColor: '#166534',
          borderRadius: 6,
          barPercentage: 0.72,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        title: {
          display: true,
          text:
            viewMode === 'artist'
              ? 'Total Akumulasi Streams per Kredit Artis (Miliar)'
              : 'Jumlah Streams per Judul Lagu (Miliar)',
          align: 'start',
          color: '#334155',
          font: { size: 12, weight: '600' },
          padding: { bottom: 12 },
        },
        tooltip: {
          callbacks: {
            title: (items) => topItems[items[0].dataIndex].label,
            label: (context) => {
              const entry = topItems[context.dataIndex];
              if (viewMode === 'artist') {
                return `Total: ${formatStreams(entry.streams)} (${entry.trackCount} lagu)`;
              }
              return `Total: ${formatStreams(entry.streams)}`;
            },
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: { color: '#e2e8f0' },
          title: {
            display: true,
            text: 'Total Streams (Miliar)',
            color: '#475569',
            font: { weight: '600' },
          },
          ticks: {
            color: '#475569',
            callback: (val) => (val / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }),
          },
        },
        y: {
          grid: { display: false },
          ticks: { color: '#1e293b', font: { size: 12 } },
        },
      },
    },
  });

  const leader = topItems[0];
  elements.barInsight.innerHTML =
    viewMode === 'artist'
      ? `Insight: <strong>${leader.label}</strong> memimpin kategori artis dengan akumulasi <strong>${formatStreams(leader.streams)}</strong> streams dari <strong>${leader.trackCount}</strong> lagu.`
      : `Insight: <strong>${leader.label}</strong> menempati peringkat pertama dengan total <strong>${formatStreams(leader.streams)}</strong> streams.`;
}

function renderLineChart(rows) {
  destroyChart('line');
  const { years, map } = aggregateByYear(rows);

  if (years.length === 0) {
    elements.lineInsight.textContent = 'Tidak ada data yang cocok untuk ditampilkan pada Line Chart.';
    return;
  }

  const counts = years.map((y) => map.get(y).count);
  let peakYear = years[0];
  let peakCount = counts[0];
  for (let i = 1; i < years.length; i += 1) {
    if (counts[i] > peakCount) {
      peakCount = counts[i];
      peakYear = years[i];
    }
  }

  const ctx = document.getElementById('lineChart').getContext('2d');
  state.charts.line = new Chart(ctx, {
    type: 'line',
    data: {
      labels: years.map(String),
      datasets: [
        {
          label: 'Jumlah Lagu',
          data: counts,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.12)',
          pointBackgroundColor: '#2563eb',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          borderWidth: 2.5,
          tension: 0.3,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'top', align: 'end' },
        title: {
          display: true,
          text: 'Distribusi Jumlah Lagu per Tahun Rilis',
          align: 'start',
          color: '#334155',
          font: { size: 12, weight: '600' },
          padding: { bottom: 8 },
        },
        tooltip: {
          callbacks: {
            title: (items) => `Tahun Rilis ${items[0].label}`,
            label: (context) => `Jumlah lagu: ${formatNumber(context.raw)} lagu`,
            afterLabel: (context) => {
              const year = years[context.dataIndex];
              return `Total streams: ${formatStreams(map.get(year).streams)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          title: {
            display: true,
            text: 'Tahun Rilis',
            color: '#475569',
            font: { weight: '600' },
          },
          ticks: { color: '#475569', maxTicksLimit: 12 },
        },
        y: {
          beginAtZero: true,
          grid: { color: '#e2e8f0' },
          title: {
            display: true,
            text: 'Jumlah Lagu',
            color: '#475569',
            font: { weight: '600' },
          },
          ticks: { color: '#475569', precision: 0 },
        },
      },
    },
  });

  elements.lineInsight.innerHTML =
    `Insight: Puncak jumlah lagu populer terjadi pada tahun <strong>${peakYear}</strong> dengan total <strong>${formatNumber(peakCount)}</strong> lagu (${formatStreams(map.get(peakYear).streams)} streams).`;
}

function renderPieChart(rows) {
  destroyChart('pie');

  if (rows.length === 0) {
    elements.pieInsight.textContent = 'Tidak ada data yang cocok untuk ditampilkan pada Pie Chart.';
    return;
  }

  let solo = 0;
  let duo = 0;
  let group = 0;

  for (const row of rows) {
    if (row.artistCount === 1) solo += 1;
    else if (row.artistCount === 2) duo += 1;
    else group += 1;
  }

  const labels = ['Solo (1 Artis)', 'Duet (2 Artis)', '3+ Artis'];
  const values = [solo, duo, group];
  const total = rows.length;

  let maxIdx = 0;
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] > values[maxIdx]) maxIdx = i;
  }
  const topPct = ((values[maxIdx] / total) * 100).toFixed(1);

  const ctx = document.getElementById('pieChart').getContext('2d');
  state.charts.pie = new Chart(ctx, {
    type: 'pie',
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: ['#0f766e', '#f59e0b', '#6366f1'],
          borderColor: '#ffffff',
          borderWidth: 2,
          hoverOffset: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#334155', padding: 14, font: { size: 12 } },
        },
        title: {
          display: true,
          text: 'Komposisi Lagu Berdasarkan Jumlah Artis',
          align: 'start',
          color: '#334155',
          font: { size: 12, weight: '600' },
          padding: { bottom: 10 },
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const pct = ((context.raw / total) * 100).toFixed(1);
              return `${context.label}: ${formatNumber(context.raw)} lagu (${pct}%)`;
            },
          },
        },
      },
    },
  });

  elements.pieInsight.innerHTML =
    `Insight: Kategori dominan adalah <strong>${labels[maxIdx]}</strong> sebanyak <strong>${formatNumber(values[maxIdx])}</strong> lagu (<strong>${topPct}%</strong> dari total data terfilter).`;
}

function updateDashboard() {
  const filteredRows = getFilteredRows();
  const artistRanking = aggregateByArtist(filteredRows);

  updateKPIs(filteredRows, artistRanking);
  renderBarChart(filteredRows, artistRanking);
  renderLineChart(filteredRows);
  renderPieChart(filteredRows);
}

async function initDashboard() {
  try {
    const response = await fetch(CSV_PATH);
    if (!response.ok) {
      throw new Error(`File dataset tidak ditemukan (HTTP ${response.status}).`);
    }

    const buffer = await response.arrayBuffer();
    const csvText = await decodeCsvBuffer(buffer);
    const parsed = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
    });

    const { cleaned, skipped } = cleanRows(parsed.data);
    if (cleaned.length === 0) {
      throw new Error('Tidak ada baris data valid yang dapat dibaca dari file CSV.');
    }

    state.allRows = cleaned;
    state.skippedRows = skipped;

    clearError();
    elements.datasetMeta.textContent = `${formatNumber(cleaned.length)} lagu valid (${skipped} baris dilewati)`;
    console.info(`Dataset dimuat: ${cleaned.length} valid, ${skipped} baris invalid dilewati.`);

    elements.yearFilter.addEventListener('change', updateDashboard);
    elements.modeFilter.addEventListener('change', updateDashboard);
    elements.barView.addEventListener('change', updateDashboard);

    updateDashboard();
  } catch (error) {
    elements.datasetMeta.textContent = 'Gagal memuat data';
    showError(
      `Gagal memuat ${CSV_PATH}: ${error.message} Pastikan membuka halaman lewat Live Server atau HTTP server lokal (bukan klik ganda file://) dan nama file di folder data/ sudah sesuai.`
    );
    console.error(error);
  }
}

document.addEventListener('DOMContentLoaded', initDashboard);