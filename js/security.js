(function (window, document) {
  "use strict";

  window.GITEPages = window.GITEPages || {};

  function severityPriority(severity) {
    return severity === "Critical" ? "critical" : severity === "High" ? "high" : severity === "Medium" ? "normal" : "informational";
  }

  function alertCard(alert) {
    var ui = window.GITEUI;
    var className = alert.status === "resolved" ? "is-resolved" : alert.status === "ignored" ? "is-ignored" : "";
    return '<article class="security-alert ' + className + '">' +
      '<div class="split wrap"><div><p class="eyebrow">' + ui.escapeHTML(alert.severity) + '</p><h3>' + ui.escapeHTML(alert.title) + '</h3></div>' + ui.badge(severityPriority(alert.severity), alert.severity) + '</div>' +
      '<p><strong>File:</strong> <span class="mono">' + ui.escapeHTML(alert.file) + '</span></p>' +
      '<p><strong>Konteks:</strong> ' + ui.escapeHTML(alert.context) + '</p>' +
      '<p><strong>Alasan:</strong> ' + ui.escapeHTML(alert.reason) + '</p>' +
      '<p><strong>Rekomendasi:</strong> ' + ui.escapeHTML(alert.recommendation) + '</p>' +
      '<p><strong>Penanggung jawab:</strong> ' + ui.escapeHTML(alert.owner) + ' - <strong>Status:</strong> ' + ui.escapeHTML(alert.status) + '</p>' +
      '<div class="card-actions"><button class="skeuo-button secondary" type="button" data-action="inspect-security" data-alert-id="' + alert.id + '">Periksa</button><button class="skeuo-button success" type="button" data-action="accept-security" data-alert-id="' + alert.id + '">Terima</button><button class="skeuo-button danger" type="button" data-action="ignore-security" data-alert-id="' + alert.id + '">Abaikan</button></div>' +
      '</article>';
  }

  function filteredAlerts() {
    var state = window.GITEStore.state;
    var severity = state.ui.securitySeverity || "all";
    var status = state.ui.securityStatus || "all";
    return state.securityAlerts.filter(function (alert) {
      return (severity === "all" || alert.severity === severity) && (status === "all" || alert.status === status);
    });
  }

  function render() {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    var alerts = filteredAlerts();
    return '<section class="stack">' +
      '<div class="control-panel"><div class="split wrap"><div><p class="eyebrow">Security Insight</p><h2>' + state.stats.securityRisks + ' risiko critical/high aktif</h2><p class="muted">Penilaian risiko digunakan untuk menentukan tingkat pemeriksaan teknis, bukan untuk menyatakan bahwa contributor berbahaya.</p></div>' + ui.statusLamp(state.stats.securityRisks ? "danger" : "safe", state.stats.securityRisks ? "Butuh pemeriksaan" : "Tidak ada risiko tinggi") + '</div>' +
      '<div class="toolbar"><label class="field"><span>Severity</span><select id="securitySeverity" class="skeuo-select" data-action="security-filter"><option value="all">Semua</option><option value="Critical">Critical</option><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option></select></label><label class="field"><span>Status</span><select id="securityStatus" class="skeuo-select" data-action="security-filter"><option value="all">Semua</option><option value="open">Open</option><option value="resolved">Resolved</option><option value="ignored">Ignored</option></select></label></div></div>' +
      (alerts.length ? '<div class="security-list">' + alerts.map(alertCard).join("") + '</div>' : ui.emptyState("Tidak ada alert pada filter ini", "Filter severity atau status tidak menemukan data.", "Pilih Semua untuk melihat alert simulasi.")) +
      '<section class="offline-state"><strong>Batasan security insight</strong><p class="muted">Alert tidak berasal dari pemindaian nyata. Prototype hanya menunjukkan konteks dan keputusan yang dicatat.</p></section>' +
      '</section>';
  }

  function findAlert(id) {
    return window.GITEStore.state.securityAlerts.find(function (alert) {
      return alert.id === id;
    });
  }

  function syncControls() {
    var state = window.GITEStore.state;
    var severity = window.GITEUI.qs("#securitySeverity");
    var status = window.GITEUI.qs("#securityStatus");
    if (severity) severity.value = state.ui.securitySeverity || "all";
    if (status) status.value = state.ui.securityStatus || "all";
  }

  document.addEventListener("change", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target || target.getAttribute("data-action") !== "security-filter") return;
    window.GITEStore.state.ui.securitySeverity = window.GITEUI.qs("#securitySeverity").value;
    window.GITEStore.state.ui.securityStatus = window.GITEUI.qs("#securityStatus").value;
    window.GITEStore.save();
    if (window.GITEStore.state.currentPage === "security") window.GITEApp.renderCurrentPage();
  });

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) return;
    var action = target.getAttribute("data-action");
    var id = target.getAttribute("data-alert-id");
    if (!id) return;
    var alert = findAlert(id);
    if (!alert) return;
    if (action === "inspect-security") {
      window.GITEUI.openModal(alert.title, '<div class="stack"><p><strong>File:</strong> <span class="mono">' + window.GITEUI.escapeHTML(alert.file) + '</span></p><p><strong>Konteks:</strong> ' + window.GITEUI.escapeHTML(alert.context) + '</p><p><strong>Alasan:</strong> ' + window.GITEUI.escapeHTML(alert.reason) + '</p><p><strong>Rekomendasi:</strong> ' + window.GITEUI.escapeHTML(alert.recommendation) + '</p><div class="offline-state"><strong>Tidak ada tindakan otomatis</strong><p class="muted">Pengguna harus menerima atau mengabaikan alert secara manual.</p></div></div>');
    }
    if (action === "accept-security") {
      window.GITEStore.updateSecurityAlert(id, "resolved", "Pengguna menerima rekomendasi pemeriksaan keamanan.");
      window.GITEUI.showToast("Security alert diperbarui sebagai resolved.", "success");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "ignore-security") {
      window.GITEStore.updateSecurityAlert(id, "ignored", "Pengguna mengabaikan alert setelah meninjau konteks.");
      window.GITEUI.showToast("Security alert diabaikan dan dicatat.", "warning");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
  });

  window.GITEPages.security = {
    render: render,
    afterRender: syncControls
  };
})(window, document);
