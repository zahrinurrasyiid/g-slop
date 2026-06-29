(function (window, document) {
  "use strict";

  window.GITEPages = window.GITEPages || {};

  function filteredLogs() {
    var state = window.GITEStore.state;
    var query = (state.ui.auditSearch || "").toLowerCase();
    var user = state.ui.auditUser || "all";
    var feature = state.ui.auditFeature || "all";
    var decision = state.ui.auditDecision || "all";
    var status = state.ui.auditStatus || "all";
    return state.auditLogs.filter(function (log) {
      var text = [log.user, log.feature, log.recommendation, log.decision, log.reason, log.status].join(" ").toLowerCase();
      return (!query || text.indexOf(query) >= 0) &&
        (user === "all" || log.user === user) &&
        (feature === "all" || log.feature === feature) &&
        (decision === "all" || log.decision === decision) &&
        (status === "all" || log.status === status);
    });
  }

  function optionList(values) {
    return values.map(function (value) {
      return '<option value="' + window.GITEUI.escapeHTML(value) + '">' + window.GITEUI.escapeHTML(value) + "</option>";
    }).join("");
  }

  function logItem(log) {
    var ui = window.GITEUI;
    return '<article class="audit-item">' +
      '<div class="split wrap"><div><p class="eyebrow">' + ui.escapeHTML(log.feature) + '</p><h3>' + ui.escapeHTML(log.recommendation) + '</h3></div><span class="state-badge info">' + ui.escapeHTML(log.decision) + '</span></div>' +
      '<p><strong>Waktu:</strong> ' + ui.escapeHTML(log.timestamp) + ' - <strong>Pengguna:</strong> ' + ui.escapeHTML(log.user) + '</p>' +
      '<p><strong>Alasan:</strong> ' + ui.escapeHTML(log.reason) + '</p>' +
      '<p><strong>Sebelum:</strong> ' + ui.escapeHTML(log.before) + '</p>' +
      '<p><strong>Setelah:</strong> ' + ui.escapeHTML(log.after) + '</p>' +
      '<p><strong>Status:</strong> ' + ui.escapeHTML(log.status) + '</p>' +
      '</article>';
  }

  function render() {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    var logs = filteredLogs();
    var users = Array.from(new Set(state.auditLogs.map(function (log) { return log.user; })));
    var features = Array.from(new Set(state.auditLogs.map(function (log) { return log.feature; })));
    var decisions = Array.from(new Set(state.auditLogs.map(function (log) { return log.decision; })));
    var statuses = Array.from(new Set(state.auditLogs.map(function (log) { return log.status; })));
    return '<section class="stack">' +
      '<div class="control-panel"><div class="split wrap"><div><p class="eyebrow">Audit Log</p><h2>' + state.auditLogs.length + ' keputusan tercatat</h2><p class="muted">Setiap tindakan penting masuk riwayat: fitur, rekomendasi, keputusan, alasan, sebelum, setelah, dan status.</p></div>' + ui.statusLamp("safe", "Transparan") + '</div>' +
      '<div class="toolbar"><label class="field"><span>Cari</span><input id="auditSearch" class="skeuo-input" type="search" value="' + ui.escapeHTML(state.ui.auditSearch || "") + '" placeholder="Cari pengguna, fitur, keputusan"></label>' +
      '<label class="field"><span>Pengguna</span><select id="auditUser" class="skeuo-select" data-action="audit-filter"><option value="all">Semua</option>' + optionList(users) + '</select></label>' +
      '<label class="field"><span>Fitur</span><select id="auditFeature" class="skeuo-select" data-action="audit-filter"><option value="all">Semua</option>' + optionList(features) + '</select></label>' +
      '<label class="field"><span>Keputusan</span><select id="auditDecision" class="skeuo-select" data-action="audit-filter"><option value="all">Semua</option>' + optionList(decisions) + '</select></label>' +
      '<label class="field"><span>Status</span><select id="auditStatus" class="skeuo-select" data-action="audit-filter"><option value="all">Semua</option>' + optionList(statuses) + '</select></label></div></div>' +
      (logs.length ? '<div class="audit-list">' + logs.map(logItem).join("") + '</div>' : ui.emptyState("Audit log kosong untuk filter ini", "Tidak ada riwayat yang cocok dengan filter.", "Ubah filter atau lakukan tindakan pada rekomendasi.")) +
      '</section>';
  }

  function syncControls() {
    var state = window.GITEStore.state;
    ["auditUser", "auditFeature", "auditDecision", "auditStatus"].forEach(function (id) {
      var element = window.GITEUI.qs("#" + id);
      var key = id.replace("audit", "audit");
      if (element) {
        element.value = state.ui[key.charAt(0).toLowerCase() + key.slice(1)] || "all";
      }
    });
  }

  document.addEventListener("input", function (event) {
    if (event.target && event.target.id === "auditSearch") {
      window.GITEStore.state.ui.auditSearch = event.target.value;
      window.GITEStore.save();
    }
  });

  document.addEventListener("change", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target || target.getAttribute("data-action") !== "audit-filter") return;
    var state = window.GITEStore.state;
    state.ui.auditUser = window.GITEUI.qs("#auditUser").value;
    state.ui.auditFeature = window.GITEUI.qs("#auditFeature").value;
    state.ui.auditDecision = window.GITEUI.qs("#auditDecision").value;
    state.ui.auditStatus = window.GITEUI.qs("#auditStatus").value;
    window.GITEStore.save();
    if (state.currentPage === "audit-log") window.GITEApp.renderCurrentPage();
  });

  window.GITEPages["audit-log"] = {
    render: render,
    afterRender: syncControls
  };
})(window, document);
