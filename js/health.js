(function (window) {
  "use strict";

  window.GITEPages = window.GITEPages || {};

  function lineChart(values) {
    var width = 320;
    var height = 140;
    var points = values.map(function (value, index) {
      var x = 20 + index * ((width - 40) / (values.length - 1));
      var y = height - 20 - (value / 100) * (height - 40);
      return x + "," + y;
    }).join(" ");
    return '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Line chart waktu review mingguan">' +
      '<path d="M20 120H300" stroke="currentColor" opacity=".22"/><path d="M20 20V120" stroke="currentColor" opacity=".22"/>' +
      '<polyline points="' + points + '" fill="none" stroke="var(--blue-system)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      values.map(function (value, index) {
        var x = 20 + index * ((width - 40) / (values.length - 1));
        var y = height - 20 - (value / 100) * (height - 40);
        return '<circle cx="' + x + '" cy="' + y + '" r="5" fill="var(--surface-paper)" stroke="var(--blue-system)" stroke-width="3"/>';
      }).join("") + '</svg>';
  }

  function barChart(items) {
    return '<div class="bar-chart" role="img" aria-label="Bar chart distribusi workload">' + items.map(function (item) {
      return '<div class="bar-row"><strong>' + window.GITEUI.escapeHTML(item.label) + '</strong><div class="meter-track"><div class="meter-fill" style="width:' + item.value + '%"></div></div><span>' + item.value + '%</span></div>';
    }).join("") + '</div>';
  }

  function render() {
    var state = window.GITEStore.state;
    var metrics = state.healthMetrics;
    var ui = window.GITEUI;
    return '<section class="stack">' +
      '<div class="control-panel"><div class="split wrap"><div><p class="eyebrow">Collaboration Health</p><h2>Skor kesehatan kolaborasi ' + state.stats.healthScore + '%</h2><p class="muted">Grafik dilengkapi label dan deskripsi tekstual agar tidak bergantung pada warna.</p></div>' + ui.statusLamp("warning", "Review naik 18%") + '</div></div>' +
      '<div class="chart-grid">' +
      '<article class="chart-card"><p class="eyebrow">Health gauge</p><h3>Skor keseluruhan</h3>' + ui.gauge(state.stats.healthScore, "Health score") + '<p class="muted">78% berarti proyek masih cukup sehat, tetapi ada sinyal overload dan workflow gagal.</p></article>' +
      '<article class="chart-card"><p class="eyebrow">Line chart</p><h3>Tren waktu review</h3>' + lineChart(metrics.weeklyReviewTrend) + '<p class="muted">Waktu review meningkat dari 32 ke 66 unit simulasi dalam satu minggu.</p></article>' +
      '<article class="chart-card"><p class="eyebrow">Bar chart</p><h3>Distribusi workload</h3>' + barChart(metrics.workloadDistribution) + '<p class="muted">Raka berada pada 96%, jauh di atas anggota lain.</p></article>' +
      '<article class="chart-card"><p class="eyebrow">Donut chart</p><h3>Workflow success rate</h3><div class="donut"><strong>' + metrics.workflowSuccessRate + '%</strong></div><p class="muted">3 workflow gagal menurunkan success rate ke 72%.</p></article>' +
      '</div>' +
      '<section class="skeuo-panel"><p class="eyebrow">Metrik utama</p><div class="stat-grid">' +
      '<div class="stat-card"><strong>Issue aktif</strong><span class="stat-value">' + state.stats.activeIssues + '</span><p class="muted">Antrean issue perlu triage berkala.</p></div>' +
      '<div class="stat-card"><strong>PR menunggu review</strong><span class="stat-value">' + state.stats.pendingReviews + '</span><p class="muted">Sebagian besar tertahan pada reviewer yang sama.</p></div>' +
      '<div class="stat-card"><strong>Response time</strong><span class="stat-value">' + metrics.responseTime + '</span><p class="muted">Respons review rata-rata minggu ini.</p></div>' +
      '<div class="stat-card"><strong>Resolution time</strong><span class="stat-value">' + metrics.resolutionTime + '</span><p class="muted">Rata-rata penyelesaian issue.</p></div>' +
      '<div class="stat-card"><strong>Contributor aktif</strong><span class="stat-value">' + metrics.activeContributors + '</span><p class="muted">Lima anggota ikut aktif.</p></div>' +
      '<div class="stat-card"><strong>Komentar diperbaiki</strong><span class="stat-value">' + metrics.improvedComments + '</span><p class="muted">SafeComment membantu komunikasi review.</p></div>' +
      '</div></section>' +
      '<section class="memo-card"><p class="eyebrow">Insight</p><h2>' + ui.escapeHTML(metrics.insight) + '</h2><p class="muted">Insight ini menjelaskan hubungan workload dengan keterlambatan review tanpa memberi label negatif pada anggota.</p></section>' +
      '<section class="state-showcase"><div class="offline-state"><strong>Analisis tidak tersedia</strong><p class="muted">Jika data health kosong, tampilkan instruksi untuk reset data karena prototype tidak mengambil data dari server.</p></div><div class="success-state"><strong>Progress indicator</strong><p class="muted">Setiap gauge memiliki label tekstual dan nilai numerik.</p></div></section>' +
      '</section>';
  }

  window.GITEPages.health = {
    render: render
  };
})(window);
