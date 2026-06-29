(function (window, document) {
  "use strict";

  window.GITEPages = window.GITEPages || {};

  function statCard(label, value, detail, iconName, tone) {
    var ui = window.GITEUI;
    return '<article class="stat-card">' +
      '<div class="split"><span class="icon-slot" data-icon="' + iconName + '"></span>' + ui.statusLamp(tone || "safe", detail) + "</div>" +
      '<div class="stat-value">' + ui.escapeHTML(value) + "</div>" +
      '<strong>' + ui.escapeHTML(label) + "</strong>" +
      "</article>";
  }

  function recommendationCard(rec) {
    var ui = window.GITEUI;
    var statusLabel = rec.status === "pending" ? "Menunggu keputusan" : rec.status === "accepted" ? "Diterima" : rec.status === "rejected" ? "Ditolak" : "Disesuaikan";
    return '<article class="recommendation-card is-' + ui.escapeHTML(rec.status) + '" data-rec-card="' + rec.id + '">' +
      '<div class="split wrap"><div><p class="eyebrow">' + ui.escapeHTML(rec.category) + '</p><h3>' + ui.escapeHTML(rec.title) + '</h3></div>' +
      ui.badge(rec.priority, rec.urgency) + "</div>" +
      '<p><strong>Alasan:</strong> ' + ui.escapeHTML(rec.reason) + "</p>" +
      '<p><strong>Dampak jika diabaikan:</strong> ' + ui.escapeHTML(rec.impact) + "</p>" +
      '<div class="split wrap"><span class="state-badge info">Keyakinan simulasi ' + rec.confidence + '%</span><span class="muted">' + ui.escapeHTML(rec.time) + '</span><span class="state-badge success">' + statusLabel + "</span></div>" +
      '<div class="card-actions">' +
      '<button class="skeuo-button secondary" type="button" data-action="rec-detail" data-rec-id="' + rec.id + '">Detail</button>' +
      '<button class="skeuo-button success" type="button" data-action="rec-accept" data-rec-id="' + rec.id + '">Terima</button>' +
      '<button class="skeuo-button ai" type="button" data-action="rec-adjust" data-rec-id="' + rec.id + '">Sesuaikan</button>' +
      '<button class="skeuo-button danger" type="button" data-action="rec-reject" data-rec-id="' + rec.id + '">Tolak</button>' +
      "</div></article>";
  }

  function explainabilityHtml(rec) {
    var ui = window.GITEUI;
    return '<div class="explain-panel">' +
      '<h3>Mengapa direkomendasikan?</h3>' +
      '<p><strong>Data yang dianalisis:</strong> ' + rec.dataAnalyzed.map(ui.escapeHTML).join(", ") + "</p>" +
      '<p><strong>Faktor penentu:</strong> ' + rec.factors.map(ui.escapeHTML).join(", ") + "</p>" +
      '<p><strong>Aturan:</strong> ' + ui.escapeHTML(rec.rule) + "</p>" +
      '<p><strong>Tingkat keyakinan:</strong> ' + rec.confidence + "% berdasarkan data simulasi.</p>" +
      '<p><strong>Dampak:</strong> ' + ui.escapeHTML(rec.impact) + "</p>" +
      '<p><strong>Keterbatasan:</strong> ' + ui.escapeHTML(rec.limitation) + "</p>" +
      '<div class="offline-state"><strong>Keputusan akhir tetap pada pengguna.</strong><p class="muted">GIT-E tidak melakukan tindakan penting otomatis. Terima, sesuaikan, atau tolak rekomendasi setelah membaca alasan.</p></div>' +
      "</div>";
  }

  function render() {
    var state = window.GITEStore.state;
    var stats = state.stats;
    var ui = window.GITEUI;
    var criticalNotifications = state.notifications.filter(function (item) {
      return item.priority === "critical" && item.status !== "done";
    });
    return '<section class="content-grid">' +
      '<div class="skeuo-panel span-8"><div class="split wrap"><div><p class="eyebrow">Selamat datang, Nabila</p><h2>Repository ' + ui.escapeHTML(state.repository.fullName) + '</h2><p class="muted">Branch utama: <strong class="mono">' + ui.escapeHTML(state.repository.mainBranch) + '</strong> - sinkronisasi terakhir: ' + ui.escapeHTML(state.repository.lastSync) + '</p></div>' + ui.statusLamp("safe", "Sistem siap") + "</div>" +
      '<div class="stat-grid">' +
      statCard("Issue aktif", stats.activeIssues, "Perlu triage", "issue", "warning") +
      statCard("Pull request", stats.activePullRequests, "4 menunggu review", "issue", "warning") +
      statCard("Menunggu review", stats.pendingReviews, "Perlu keputusan", "comment", "warning") +
      statCard("Workflow gagal", stats.failedWorkflows, "Test perlu dicek", "activity", "danger") +
      statCard("Risiko keamanan", stats.securityRisks, "File sensitif", "security", "danger") +
      statCard("Overload anggota", stats.overloadedMembers, "Raka overload", "workload", "warning") +
      statCard("Konflik file", stats.fileConflicts, "Koordinasi dulu", "folder", "warning") +
      statCard("Collaboration health", stats.healthScore + "%", "Cukup sehat", "health", "safe") +
      "</div></div>" +
      '<aside class="control-panel span-4"><p class="eyebrow">Health gauge</p><h2>78% sehat, tetapi review melambat</h2>' + ui.gauge(stats.healthScore, "Collaboration health") + '<p class="muted">Masalah terbesar saat ini adalah test gagal, review menumpuk pada Raka, dan perubahan file autentikasi.</p>' + (state.ui.lastAnalysisAt ? '<p class="small"><strong>Analisis terakhir:</strong> ' + ui.escapeHTML(state.ui.lastAnalysisAt) + "</p>" : ui.emptyState("Analisis belum dijalankan ulang", "Data awal tersedia dari mock data. Tombol Jalankan Analisis menampilkan loading state tanpa request jaringan.", "Tekan Jalankan Analisis untuk memperbarui audit log.")) + "</aside>" +
      '<section class="skeuo-panel span-12"><div class="split wrap"><div><p class="eyebrow">Action Center</p><h2>Lima rekomendasi prioritas</h2></div>' + ui.statusLamp("warning", "Human-in-the-loop aktif") + '</div><div class="recommendation-list">' + state.recommendations.map(recommendationCard).join("") + "</div></section>" +
      '<section class="skeuo-panel span-6"><p class="eyebrow">Apa yang sedang terjadi?</p><h2>Ringkasan kondisi proyek</h2><ul class="check-list"><li>PR #148 gagal test login dan menyentuh file auth.</li><li>Issue #91 menjadi blocker formulir registrasi dengan deadline besok.</li><li>Raka menerima terlalu banyak review aktif.</li><li>Arif dan Dinda berisiko mengubah file Form.tsx bersamaan.</li></ul></section>' +
      '<section class="skeuo-panel span-6"><p class="eyebrow">State antarmuka</p><h2>Kondisi sistem</h2>' + (criticalNotifications.length ? '<div class="error-state"><strong>Ada notifikasi kritis</strong><p>Apa yang terjadi: ' + criticalNotifications.length + ' item critical masih terbuka.</p><p>Cara memperbaiki: buka Priority Inbox dan tandai selesai setelah ditangani.</p></div>' : '<div class="success-state"><strong>Tidak ada notifikasi kritis</strong><p class="muted">Semua item critical sudah ditandai selesai.</p></div>') + '<div class="offline-state"><strong>Offline state</strong><p class="muted">Prototype berjalan melalui file lokal dan tidak membutuhkan koneksi internet.</p></div></section>' +
      "</section>";
  }

  function findRecommendation(id) {
    return window.GITEStore.state.recommendations.find(function (rec) {
      return rec.id === id;
    });
  }

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) {
      return;
    }
    var action = target.getAttribute("data-action");
    var recId = target.getAttribute("data-rec-id");
    if (!recId && action !== "save-rec-adjust") {
      return;
    }
    var rec = findRecommendation(recId);
    if (action === "rec-detail" && rec) {
      window.GITEUI.openModal(rec.title, explainabilityHtml(rec));
    }
    if (action === "rec-accept" && rec) {
      window.GITEStore.decideRecommendation(rec.id, "accepted", "Rekomendasi diterima setelah alasan dibaca.");
      window.GITEUI.showToast("Rekomendasi diterima dan dicatat di audit log.", "success");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "rec-reject" && rec) {
      window.GITEStore.decideRecommendation(rec.id, "rejected", "Pengguna menolak rekomendasi setelah menimbang konteks tim.");
      window.GITEUI.showToast("Rekomendasi ditolak dan dicatat di audit log.", "warning");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "rec-adjust" && rec) {
      window.GITEUI.openModal("Sesuaikan rekomendasi", '<p class="muted">' + window.GITEUI.escapeHTML(rec.title) + '</p><label class="field"><span>Catatan penyesuaian</span><textarea id="recAdjustNote" class="skeuo-textarea">Terapkan sebagian rekomendasi setelah koordinasi dengan anggota terkait.</textarea></label><button class="skeuo-button ai" type="button" data-action="save-rec-adjust" data-rec-id="' + rec.id + '">Simpan penyesuaian</button>');
    }
    if (action === "save-rec-adjust") {
      var id = target.getAttribute("data-rec-id");
      var note = window.GITEUI.qs("#recAdjustNote") ? window.GITEUI.qs("#recAdjustNote").value : "Rekomendasi disesuaikan.";
      window.GITEStore.decideRecommendation(id, "adjusted", note);
      window.GITEUI.closeModal();
      window.GITEUI.showToast("Penyesuaian rekomendasi dicatat.", "success");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
  });

  window.GITEPages.overview = {
    render: render
  };
})(window, document);
