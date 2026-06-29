(function (window, document) {
  "use strict";

  window.GITEPages = window.GITEPages || {};

  function getText() {
    return window.GITEStore.state.ui.safeCommentText || window.GITEStore.state.comments.original;
  }

  function renderAnalysis(analysis) {
    var ui = window.GITEUI;
    if (!analysis) {
      return ui.emptyState("Analisis belum tersedia", "Tekan Jalankan analisis komentar untuk melihat nada, risiko, dan saran.", "Masukkan komentar lalu jalankan analisis.");
    }
    if (!analysis.risks.length) {
      return '<div class="success-state"><strong>Komentar aman untuk dikirim</strong><p class="muted">Tidak ada risiko komunikasi utama berdasarkan aturan simulasi.</p></div>';
    }
    return '<div class="error-state"><strong>' + ui.escapeHTML(analysis.status) + '</strong><p>Apa yang terjadi: komentar memiliki skor risiko ' + analysis.score + '.</p><p>Cara memperbaiki: gunakan saran atau edit manual agar fokus pada lokasi masalah dan tindakan teknis.</p></div>' +
      '<ul class="risk-list">' + analysis.risks.map(function (risk) { return '<li>' + ui.escapeHTML(risk) + '</li>'; }).join("") + '</ul>' +
      '<div class="memo-card"><p class="eyebrow">Saran profesional</p><p>' + ui.escapeHTML(analysis.suggestion) + '</p></div>';
  }

  function render() {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    var text = getText();
    var analysis = state.ui.safeCommentAnalysis || null;
    return '<section class="comment-layout">' +
      '<div class="skeuo-panel stack"><div><p class="eyebrow">SafeComment Editor</p><h2>Analisis nada komentar review</h2><p class="muted">Analisis ini adalah aturan simulasi. Komentar tidak dikirim ke GitHub asli.</p></div>' +
      '<label class="field"><span>Komentar review</span><textarea id="safeCommentText" class="skeuo-textarea">' + ui.escapeHTML(text) + '</textarea></label>' +
      '<div class="card-actions"><button class="skeuo-button primary" type="button" data-action="analyze-comment">Jalankan analisis komentar</button><button class="skeuo-button success" type="button" data-action="use-comment-suggestion">Gunakan saran</button><button class="skeuo-button secondary" type="button" data-action="compare-comment">Bandingkan versi</button><button class="skeuo-button ai" type="button" data-action="manual-comment-edit">Edit manual</button><button class="skeuo-button danger" type="button" data-action="send-original-comment">Kirim komentar awal</button><button class="skeuo-button secondary" type="button" data-action="cancel-comment">Batalkan</button><button class="skeuo-button secondary" type="button" data-action="report-comment-analysis">Laporkan kesalahan analisis</button></div>' +
      '</div>' +
      '<aside class="control-panel stack"><div><p class="eyebrow">Hasil analisis</p><h2>Nada komunikasi</h2></div>' + renderAnalysis(analysis) + '<div class="offline-state"><strong>Konfirmasi wajib</strong><p class="muted">Jika pengguna tetap memilih komentar awal, GIT-E menampilkan konfirmasi sebelum mencatat audit log.</p></div></aside>' +
      '</section>';
  }

  document.addEventListener("input", function (event) {
    if (event.target && event.target.id === "safeCommentText") {
      window.GITEStore.state.ui.safeCommentText = event.target.value;
      window.GITEStore.save();
    }
  });

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) {
      return;
    }
    var action = target.getAttribute("data-action");
    if (action === "analyze-comment") {
      var text = window.GITEUI.qs("#safeCommentText").value;
      var analysis = window.GITEStore.analyzeComment(text);
      window.GITEStore.state.ui.safeCommentText = text;
      window.GITEStore.state.ui.safeCommentAnalysis = analysis;
      window.GITEStore.addAuditLog("SafeComment", "Analisis komentar", "reviewed", "Komentar dianalisis sebelum dikirim.", "Belum dianalisis", analysis.status, "success");
      window.GITEStore.save();
      window.GITEUI.showToast("Analisis komentar selesai.", analysis.risks.length ? "warning" : "success");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "use-comment-suggestion") {
      var suggestion = window.GITEStore.state.comments.suggestion;
      window.GITEStore.state.ui.safeCommentText = suggestion;
      window.GITEStore.state.ui.safeCommentAnalysis = window.GITEStore.analyzeComment(suggestion);
      window.GITEStore.addAuditLog("SafeComment", "Gunakan saran komentar", "accepted", "Pengguna memilih versi komunikasi profesional.", window.GITEStore.state.comments.original, suggestion, "success");
      window.GITEStore.save();
      window.GITEUI.showToast("Saran SafeComment digunakan.", "success");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "compare-comment") {
      window.GITEUI.openModal("Bandingkan versi komentar", '<div class="content-grid"><div class="memo-card span-6"><p class="eyebrow">Komentar awal</p><p>' + window.GITEUI.escapeHTML(window.GITEStore.state.comments.original) + '</p></div><div class="memo-card span-6"><p class="eyebrow">Saran</p><p>' + window.GITEUI.escapeHTML(window.GITEStore.state.comments.suggestion) + '</p></div></div>');
    }
    if (action === "manual-comment-edit") {
      window.GITEUI.qs("#safeCommentText").focus();
      window.GITEUI.showToast("Editor siap untuk perubahan manual.", "success");
    }
    if (action === "send-original-comment") {
      window.GITEUI.openModal("Konfirmasi kirim komentar awal", '<div class="error-state"><strong>Komentar awal berisiko</strong><p>Apa yang terjadi: komentar dapat terdengar menyerang kemampuan pribadi.</p><p>Cara memperbaiki: gunakan saran atau edit manual sebelum mengirim.</p></div><p>Tetap kirim komentar awal dalam simulasi?</p><div class="card-actions"><button class="skeuo-button danger" type="button" data-action="confirm-send-original">Tetap kirim</button><button class="skeuo-button secondary" type="button" data-action="close-modal">Kembali edit</button></div>');
    }
    if (action === "confirm-send-original") {
      window.GITEStore.addAuditLog("SafeComment", "Kirim komentar awal", "accepted", "Pengguna mengonfirmasi pengiriman komentar awal meski ada risiko.", "Peringatan SafeComment", "Komentar awal dikirim dalam simulasi", "pending");
      window.GITEStore.save();
      window.GITEUI.closeModal();
      window.GITEUI.showToast("Komentar awal dicatat sebagai simulasi.", "warning");
      window.GITENav.renderSidebar();
    }
    if (action === "cancel-comment") {
      window.GITEStore.state.ui.safeCommentText = "";
      window.GITEStore.state.ui.safeCommentAnalysis = null;
      window.GITEStore.addAuditLog("SafeComment", "Batalkan komentar", "rejected", "Pengguna membatalkan komentar agar tidak memicu konflik.", "Komentar draft", "Dibatalkan", "success");
      window.GITEStore.save();
      window.GITEUI.showToast("Komentar dibatalkan.", "warning");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "report-comment-analysis") {
      window.GITEStore.addAuditLog("SafeComment", "Laporkan kesalahan analisis", "reviewed", "Pengguna menandai hasil analisis sebagai perlu ditinjau.", "Analisis otomatis", "Laporan dibuat", "pending");
      window.GITEStore.save();
      window.GITEUI.showToast("Laporan kesalahan analisis dicatat.", "success");
      window.GITENav.renderSidebar();
    }
  });

  window.GITEPages["safe-comment"] = {
    render: render
  };
})(window, document);
