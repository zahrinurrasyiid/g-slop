(function (window, document) {
  "use strict";

  window.GITEPages = window.GITEPages || {};

  function memberCard(member) {
    var ui = window.GITEUI;
    var tone = member.workloadStatus === "Berlebihan" ? "danger" : member.workloadStatus === "Tinggi" ? "warning" : "safe";
    var stack = "";
    var stackCount = Math.max(2, Math.round(member.workloadScore / 16));
    for (var i = 0; i < stackCount; i += 1) {
      stack += '<span style="height:' + (18 + i * 7) + 'px"></span>';
    }
    return '<article class="member-card">' +
      '<div class="split wrap"><div class="profile-row"><div class="avatar">' + ui.escapeHTML(member.name.slice(0, 1)) + '</div><div><h3>' + ui.escapeHTML(member.name) + '</h3><p class="muted">' + ui.escapeHTML(member.role) + '</p></div></div>' + ui.statusLamp(tone, member.workloadStatus) + '</div>' +
      ui.gauge(member.workloadScore, "Workload " + member.name) +
      '<div class="paper-stack" aria-label="Tumpukan tugas">' + stack + '</div>' +
      '<p><strong>Issue aktif:</strong> ' + member.activeIssues + ' - <strong>PR aktif:</strong> ' + member.activePullRequests + ' - <strong>Review aktif:</strong> ' + member.activeReviews + '</p>' +
      '<p><strong>Deadline:</strong> ' + ui.escapeHTML(member.nearestDeadline) + ' - <strong>Kompleksitas:</strong> ' + member.complexity + '%</p>' +
      '<p><strong>Moderasi:</strong> ' + member.moderationTasks + ' - <strong>Ketersediaan:</strong> ' + ui.escapeHTML(member.availability) + '</p>' +
      '<p class="muted">' + ui.escapeHTML(member.note) + '</p>' +
      ui.meter(member.workloadScore, "Bar workload " + member.name) +
      '</article>';
  }

  function compareMembersHtml() {
    var members = window.GITEStore.state.members;
    var ui = window.GITEUI;
    return '<div class="list-table-wrap"><table><thead><tr><th>Anggota</th><th>Review aktif</th><th>Ketersediaan</th><th>Keahlian</th><th>Skor</th></tr></thead><tbody>' +
      members.map(function (member) {
        return '<tr><td data-label="Anggota">' + ui.escapeHTML(member.name) + '</td><td data-label="Review">' + member.activeReviews + '</td><td data-label="Ketersediaan">' + ui.escapeHTML(member.availability) + '</td><td data-label="Keahlian">' + ui.escapeHTML(member.knowledge.join(", ")) + '</td><td data-label="Skor">' + member.workloadScore + '</td></tr>';
      }).join("") + '</tbody></table></div><p class="muted">Data beban kerja digunakan untuk pemerataan, bukan ranking anggota.</p>';
  }

  function render() {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    return '<section class="stack">' +
      '<div class="control-panel"><div class="split wrap"><div><p class="eyebrow">Workload Balance</p><h2>Raka memiliki beban berlebihan</h2><p class="muted">Gauge, workload bar, dan tumpukan berkas membantu membaca beban tanpa membuat leaderboard.</p></div>' + ui.statusLamp("warning", "Redistribusi disarankan") + '</div></div>' +
      '<div class="workload-grid">' + state.members.map(memberCard).join("") + '</div>' +
      '<section class="skeuo-panel"><div class="split wrap"><div><p class="eyebrow">Reviewer Recommendation</p><h2>Alihkan review PR #145 dari Raka kepada Dinda</h2></div>' + ui.badge("high", "High Priority") + '</div>' +
      '<p>Alihkan review PR #145 dari Raka kepada Dinda karena Dinda memahami file antarmuka yang diubah dan memiliki beban kerja lebih rendah.</p>' +
      '<div class="explain-panel"><p><strong>Faktor:</strong> Dinda memahami UI dan aksesibilitas, hanya memiliki 1 review aktif, dan file yang berubah adalah theme.css serta Layout.tsx.</p><p><strong>Batasan:</strong> Sistem tidak melihat kalender nyata dan tetap membutuhkan persetujuan Nabila.</p></div>' +
      '<div class="card-actions"><button class="skeuo-button success" type="button" data-action="apply-workload">Terapkan pembagian</button><button class="skeuo-button secondary" type="button" data-action="change-reviewer">Ganti reviewer</button><button class="skeuo-button secondary" type="button" data-action="compare-members">Bandingkan anggota</button><button class="skeuo-button ai" type="button" data-action="adjust-workload">Sesuaikan</button><button class="skeuo-button danger" type="button" data-action="reject-workload">Tolak</button></div>' +
      '</section>' +
      '<section class="offline-state"><strong>Non-competitive workload</strong><p class="muted">GIT-E menampilkan beban untuk redistribusi tugas, bukan untuk menilai anggota secara kompetitif.</p></section>' +
      '</section>';
  }

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) {
      return;
    }
    var action = target.getAttribute("data-action");
    if (action === "apply-workload") {
      window.GITEStore.applyWorkloadRedistribution();
      window.GITEUI.showToast("Review PR #145 dialihkan ke Dinda.", "success");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "compare-members") {
      window.GITEUI.openModal("Bandingkan anggota", compareMembersHtml());
    }
    if (action === "change-reviewer") {
      var options = window.GITEStore.state.members.map(function (member) {
        return '<option value="' + window.GITEUI.escapeHTML(member.name) + '">' + window.GITEUI.escapeHTML(member.name) + "</option>";
      }).join("");
      window.GITEUI.openModal("Ganti reviewer PR #145", '<label class="field"><span>Reviewer baru</span><select id="manualReviewer" class="skeuo-select">' + options + '</select></label><button class="skeuo-button success" type="button" data-action="save-manual-reviewer">Simpan reviewer</button>');
    }
    if (action === "save-manual-reviewer") {
      var reviewer = window.GITEUI.qs("#manualReviewer").value;
      window.GITEStore.assignReviewer("pr-145", reviewer);
      window.GITEUI.closeModal();
      window.GITEUI.showToast("Reviewer PR #145 diperbarui.", "success");
      window.GITEApp.renderCurrentPage();
    }
    if (action === "adjust-workload") {
      window.GITEUI.openModal("Sesuaikan pembagian", '<p class="muted">Catatan ini masuk audit log sebagai keputusan penyesuaian.</p><textarea id="workloadNote" class="skeuo-textarea">Alihkan hanya review UI, tetapi Raka tetap memantau bagian API.</textarea><button class="skeuo-button ai" type="button" data-action="save-workload-adjust">Simpan penyesuaian</button>');
    }
    if (action === "save-workload-adjust") {
      var note = window.GITEUI.qs("#workloadNote").value;
      window.GITEStore.addAuditLog("Workload", "Sesuaikan redistribusi", "adjusted", note, "Rekomendasi awal", "Rencana disesuaikan", "success");
      window.GITEStore.save();
      window.GITEUI.closeModal();
      window.GITEUI.showToast("Penyesuaian workload dicatat.", "success");
      window.GITENav.renderSidebar();
    }
    if (action === "reject-workload") {
      window.GITEStore.addAuditLog("Workload", "Tolak redistribusi reviewer", "rejected", "Nabila memilih menunggu konfirmasi tim.", "Rekomendasi aktif", "Tidak diterapkan", "success");
      window.GITEStore.save();
      window.GITEUI.showToast("Keputusan penolakan dicatat.", "warning");
      window.GITENav.renderSidebar();
    }
  });

  window.GITEPages.workload = {
    render: render
  };
})(window, document);
