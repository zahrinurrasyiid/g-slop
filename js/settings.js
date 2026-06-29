(function (window, document) {
  "use strict";

  window.GITEPages = window.GITEPages || {};

  function render() {
    var state = window.GITEStore.state;
    var settings = state.settings;
    var ui = window.GITEUI;
    return '<section class="stack">' +
      '<div class="control-panel"><div class="split wrap"><div><p class="eyebrow">Settings</p><h2>Preferensi prototype</h2><p class="muted">Semua perubahan disimpan ke localStorage dan langsung memengaruhi tampilan.</p></div>' + ui.statusLamp("safe", "localStorage aktif") + '</div></div>' +
      '<div class="settings-grid">' +
      '<section class="skeuo-panel stack"><h3>Repository dan peran</h3><label class="field"><span>Repository aktif</span><select id="settingRepository" class="skeuo-select" data-action="setting-change">' + window.GITE_DATA.repositories.map(function (repo) { return '<option value="' + repo + '" ' + (repo === settings.activeRepository ? "selected" : "") + '>' + repo + "</option>"; }).join("") + '</select></label><label class="field"><span>Peran pengguna</span><select id="settingRole" class="skeuo-select" data-action="setting-change"><option>Project Lead</option><option>Reviewer</option><option>Contributor</option><option>Administrator</option></select></label><label class="field"><span>Tingkat pengalaman</span><select id="settingExperience" class="skeuo-select" data-action="setting-change"><option>Pemula</option><option>Menengah</option><option>Lanjutan</option></select></label></section>' +
      '<section class="skeuo-panel stack"><h3>Mode bantuan</h3><label class="physical-toggle"><input type="checkbox" id="settingBeginner" data-action="setting-change" ' + (settings.beginnerMode ? "checked" : "") + '><span class="toggle-track"><span class="toggle-thumb"></span></span><span>Mode pemula</span></label><label class="field"><span>Sensitivitas SafeComment</span><select id="settingSensitivity" class="skeuo-select" data-action="setting-change"><option>Rendah</option><option>Sedang</option><option>Tinggi</option></select></label><label class="field"><span>Aturan keamanan</span><select id="settingSecurityRules" class="skeuo-select" data-action="setting-change"><option>Longgar</option><option>Seimbang</option><option>Ketat</option></select></label></section>' +
      '<section class="skeuo-panel stack"><h3>Aksesibilitas dan tema</h3><label class="field"><span>Tema</span><select id="settingTheme" class="skeuo-select" data-action="setting-change"><option value="light">Light</option><option value="dark">Dark</option></select></label><label class="field"><span>Ukuran teks</span><select id="settingTextSize" class="skeuo-select" data-action="setting-change"><option value="normal">Normal</option><option value="large">Besar</option></select></label><label class="physical-toggle"><input type="checkbox" id="settingContrast" data-action="setting-change" ' + (settings.highContrast ? "checked" : "") + '><span class="toggle-track"><span class="toggle-thumb"></span></span><span>High contrast</span></label><label class="physical-toggle"><input type="checkbox" id="settingMotion" data-action="setting-change" ' + (settings.reducedMotion ? "checked" : "") + '><span class="toggle-track"><span class="toggle-thumb"></span></span><span>Reduced motion</span></label></section>' +
      '<section class="skeuo-panel stack"><h3>Privasi simulasi</h3><label class="field"><span>Bahasa</span><select id="settingLanguage" class="skeuo-select" data-action="setting-change"><option>Indonesia</option></select></label><label class="physical-toggle"><input type="checkbox" id="settingSound" data-action="setting-change" ' + (settings.interfaceSound ? "checked" : "") + '><span class="toggle-track"><span class="toggle-thumb"></span></span><span>Suara antarmuka</span></label><label class="physical-toggle"><input type="checkbox" id="settingPrivacy" data-action="setting-change" ' + (settings.privacyMode ? "checked" : "") + '><span class="toggle-track"><span class="toggle-thumb"></span></span><span>Privasi data simulasi</span></label><div class="card-actions"><button class="skeuo-button warning" type="button" data-action="restart-onboarding">Ulangi onboarding</button><button class="skeuo-button danger" type="button" data-action="confirm-reset">Reset Data Prototype</button></div></section>' +
      '</div>' +
      '<section class="skeuo-panel"><p class="eyebrow">State antarmuka wajib</p><div class="state-showcase"><div class="loading-state"><div class="spinner"></div><strong>Loading state</strong><p class="muted">Dipakai saat Jalankan Analisis dan onboarding koneksi simulasi.</p></div><div class="empty-state"><strong>Empty state</strong><p class="muted">Dipakai saat repository atau hasil filter kosong.</p></div><div class="error-state"><strong>Error state</strong><p>Apa yang terjadi: data localStorage rusak.</p><p>Cara memperbaiki: tekan Reset Data Prototype.</p></div><div class="success-state"><strong>Success state</strong><p class="muted">Dipakai setelah aksi selesai dan audit log bertambah.</p></div><div class="offline-state"><strong>Offline state</strong><p class="muted">Prototype berjalan dari file lokal tanpa server.</p></div></div></section>' +
      '</section>';
  }

  function syncControls() {
    var state = window.GITEStore.state;
    var settings = state.settings;
    var role = window.GITEUI.qs("#settingRole");
    var exp = window.GITEUI.qs("#settingExperience");
    var sensitivity = window.GITEUI.qs("#settingSensitivity");
    var securityRules = window.GITEUI.qs("#settingSecurityRules");
    var theme = window.GITEUI.qs("#settingTheme");
    var textSize = window.GITEUI.qs("#settingTextSize");
    if (role) role.value = settings.role;
    if (exp) exp.value = settings.experience;
    if (sensitivity) sensitivity.value = settings.safeCommentSensitivity;
    if (securityRules) securityRules.value = settings.securityRules;
    if (theme) theme.value = state.theme;
    if (textSize) textSize.value = settings.textSize;
  }

  function collectSettings() {
    return {
      activeRepository: window.GITEUI.qs("#settingRepository").value,
      role: window.GITEUI.qs("#settingRole").value,
      experience: window.GITEUI.qs("#settingExperience").value,
      beginnerMode: window.GITEUI.qs("#settingBeginner").checked,
      safeCommentSensitivity: window.GITEUI.qs("#settingSensitivity").value,
      securityRules: window.GITEUI.qs("#settingSecurityRules").value,
      theme: window.GITEUI.qs("#settingTheme").value,
      textSize: window.GITEUI.qs("#settingTextSize").value,
      highContrast: window.GITEUI.qs("#settingContrast").checked,
      reducedMotion: window.GITEUI.qs("#settingMotion").checked,
      language: window.GITEUI.qs("#settingLanguage").value,
      interfaceSound: window.GITEUI.qs("#settingSound").checked,
      privacyMode: window.GITEUI.qs("#settingPrivacy").checked
    };
  }

  document.addEventListener("change", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target || target.getAttribute("data-action") !== "setting-change") return;
    var patch = collectSettings();
    window.GITEStore.updateSettings(patch);
    window.GITEStore.state.repository.fullName = patch.activeRepository;
    window.GITEStore.state.guided.beginnerMode = patch.beginnerMode;
    window.GITEStore.save();
    window.GITEApp.applyPreferences();
    window.GITENav.renderSidebar();
    window.GITEUI.showToast("Pengaturan disimpan.", "success");
  });

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) return;
    var action = target.getAttribute("data-action");
    if (action === "confirm-reset") {
      window.GITEUI.openModal("Reset Data Prototype", '<div class="error-state"><strong>Konfirmasi reset</strong><p>Apa yang terjadi: semua localStorage prototype akan dihapus.</p><p>Cara memperbaiki jika tidak sengaja: tidak ada pemulihan, data kembali ke mock awal.</p></div><div class="card-actions"><button class="skeuo-button danger" type="button" data-action="reset-prototype">Reset sekarang</button><button class="skeuo-button secondary" type="button" data-action="close-modal">Batalkan</button></div>');
    }
    if (action === "reset-prototype") {
      window.GITEStore.resetPrototype();
      window.GITEUI.closeModal();
      window.GITEUI.showToast("Data prototype direset.", "success");
      window.GITEApp.renderOnboarding();
    }
    if (action === "restart-onboarding") {
      window.GITEStore.state.onboarding.complete = false;
      window.GITEStore.state.onboarding.step = 0;
      window.GITEStore.addAuditLog("Settings", "Ulangi onboarding", "adjusted", "Pengguna ingin mengulang alur onboarding.", "Dashboard", "Onboarding", "success");
      window.GITEStore.save();
      window.GITEUI.showToast("Onboarding dibuka ulang.", "success");
      window.GITEApp.renderOnboarding();
    }
  });

  window.GITEPages.settings = {
    render: render,
    afterRender: syncControls
  };
})(window, document);
