(function (window, document) {
  "use strict";

  window.GITEPages = window.GITEPages || {};

  function validateBranch(value) {
    return /^(fix|feat|docs|refactor)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
  }

  function validateCommit(value) {
    return /^(fix|feat|docs|refactor|test|chore): .{8,}$/.test(value);
  }

  function stepItem(step, index) {
    var state = window.GITEStore.state;
    var complete = state.guided.completedSteps.indexOf(step.id) >= 0;
    return '<label class="step-item ' + (complete ? "is-complete" : "") + '">' +
      '<input class="sr-only" type="checkbox" data-action="toggle-guided-step" data-step-id="' + step.id + '" ' + (complete ? "checked" : "") + '>' +
      '<span class="step-index">' + (complete ? "OK" : index + 1) + '</span>' +
      '<span><strong>' + window.GITEUI.escapeHTML(step.title) + '</strong><br><small class="muted">' + window.GITEUI.escapeHTML(step.detail) + '</small></span>' +
      '</label>';
  }

  function render() {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    var total = state.contributionSteps.length;
    var done = state.guided.completedSteps.length;
    var progress = Math.round((done / total) * 100);
    var branch = state.guided.branchName || "";
    var commit = state.guided.commitMessage || "";
    var branchOk = validateBranch(branch);
    var commitOk = validateCommit(commit);
    return '<section class="guided-layout">' +
      '<div class="skeuo-panel stack"><div class="split wrap"><div><p class="eyebrow">Guided Contribution</p><h2>Checklist kontribusi</h2></div>' + ui.statusLamp(branchOk && commitOk ? "safe" : "warning", state.guided.beginnerMode ? "Mode pemula" : "Mode lanjutan") + '</div>' +
      '<div class="progress-track" aria-label="Progress kontribusi" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progress + '"><div class="progress-fill" style="width:' + progress + '%"></div></div><p class="muted">' + done + ' dari ' + total + ' langkah selesai.</p>' +
      '<div class="stack">' + state.contributionSteps.map(stepItem).join("") + '</div></div>' +
      '<div class="stack"><section class="control-panel stack"><div class="split wrap"><div><p class="eyebrow">Validasi command</p><h2>Branch dan commit</h2></div><label class="physical-toggle"><input type="checkbox" data-action="toggle-guided-mode" ' + (state.guided.beginnerMode ? "checked" : "") + '><span class="toggle-track"><span class="toggle-thumb"></span></span><span>Mode pemula</span></label></div>' +
      '<p>Istilah <span tabindex="0" class="tooltip-term" data-tooltip="Branch adalah jalur kerja terpisah agar perubahan belum langsung masuk main.">branch</span>, <span tabindex="0" class="tooltip-term" data-tooltip="Commit adalah catatan perubahan yang disimpan pada riwayat Git.">commit</span>, dan <span tabindex="0" class="tooltip-term" data-tooltip="Pull request adalah permintaan review sebelum perubahan digabung.">pull request</span> tersedia sebagai tooltip.</p>' +
      '<label class="field"><span>Nama branch</span><input id="branchName" class="skeuo-input" value="' + ui.escapeHTML(branch) + '" placeholder="fix/form-validation"></label>' +
      (branchOk ? '<div class="success-state"><strong>Nama branch valid</strong><p class="muted">Format mudah dibaca dan menjelaskan tujuan perubahan.</p></div>' : '<div class="error-state"><strong>Nama branch belum valid</strong><p>Apa yang terjadi: gunakan awalan fix, feat, docs, atau refactor.</p><p>Cara memperbaiki: contoh fix/form-validation.</p></div>') +
      '<label class="field"><span>Commit message</span><input id="commitMessage" class="skeuo-input" value="' + ui.escapeHTML(commit) + '" placeholder="fix: memperbaiki validasi formulir"></label>' +
      (commitOk ? '<div class="success-state"><strong>Commit message valid</strong><p class="muted">Pesan menjelaskan jenis dan isi perubahan.</p></div>' : '<div class="error-state"><strong>Commit message belum valid</strong><p>Apa yang terjadi: pesan perlu awalan seperti fix: atau feat: dan deskripsi.</p><p>Cara memperbaiki: tulis fix: memperbaiki validasi formulir.</p></div>') +
      '<pre class="terminal-box" aria-label="Simulasi terminal">git checkout -b fix/form-validation\ngit add .\ngit commit -m "fix: memperbaiki validasi formulir"\ngit push origin fix/form-validation</pre>' +
      '<div class="card-actions"><button class="skeuo-button primary" type="button" data-action="run-guided-terminal">Jalankan simulasi terminal</button><button class="skeuo-button secondary" type="button" data-action="validate-guided">Validasi input</button></div></section>' +
      '<section class="skeuo-panel stack"><p class="eyebrow">Checklist PR</p><h2>Sebelum minta review</h2><ul class="check-list"><li>Deskripsi menjelaskan perubahan dan alasan.</li><li>Test yang dijalankan ditulis.</li><li>Screenshot UI dilampirkan bila tampilan berubah.</li><li>Reviewer dipilih berdasarkan file dan workload.</li></ul><div class="error-state"><strong>Peringatan conflict</strong><p>Apa yang terjadi: Arif sedang mengubah src/components/Form.tsx.</p><p>Cara memperbaiki: koordinasikan perubahan untuk mengurangi risiko merge conflict.</p></div></section></div>' +
      '</section>';
  }

  document.addEventListener("change", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) return;
    var action = target.getAttribute("data-action");
    if (action === "toggle-guided-step") {
      window.GITEStore.toggleGuidedStep(target.getAttribute("data-step-id"));
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "toggle-guided-mode") {
      window.GITEStore.state.guided.beginnerMode = target.checked;
      window.GITEStore.updateSettings({ beginnerMode: target.checked });
      window.GITEUI.showToast(target.checked ? "Mode pemula aktif." : "Mode lanjutan aktif.", "success");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
  });

  document.addEventListener("input", function (event) {
    if (event.target && event.target.id === "branchName") {
      window.GITEStore.state.guided.branchName = event.target.value;
      window.GITEStore.save();
    }
    if (event.target && event.target.id === "commitMessage") {
      window.GITEStore.state.guided.commitMessage = event.target.value;
      window.GITEStore.save();
    }
  });

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) return;
    var action = target.getAttribute("data-action");
    if (action === "validate-guided") {
      window.GITEStore.state.guided.branchName = window.GITEUI.qs("#branchName").value;
      window.GITEStore.state.guided.commitMessage = window.GITEUI.qs("#commitMessage").value;
      window.GITEStore.addAuditLog("Guided Contribution", "Validasi branch dan commit", "reviewed", "Input kontribusi divalidasi lokal.", "Draft", "Validasi selesai", "success");
      window.GITEStore.save();
      window.GITEUI.showToast("Validasi panduan diperbarui.", "success");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "run-guided-terminal") {
      window.GITEUI.openModal("Simulasi terminal", '<pre class="terminal-box">C:\\project&gt; git checkout -b fix/form-validation\nBranch fix/form-validation dibuat.\nC:\\project&gt; git add .\nPerubahan disiapkan.\nC:\\project&gt; git commit -m "fix: memperbaiki validasi formulir"\nCommit simulasi berhasil.\nC:\\project&gt; git push origin fix/form-validation\nBranch terkirim dalam simulasi.</pre><div class="success-state"><strong>Simulasi berhasil</strong><p class="muted">Tidak ada command nyata yang dijalankan.</p></div>');
      window.GITEStore.addAuditLog("Guided Contribution", "Jalankan terminal simulasi", "accepted", "Pengguna mencoba alur command Git.", "Belum berjalan", "Simulasi selesai", "success");
      window.GITEStore.save();
      window.GITENav.renderSidebar();
    }
  });

  window.GITEPages["guided-mode"] = {
    render: render
  };
})(window, document);
