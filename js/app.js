(function (window, document) {
  "use strict";

  function applyPreferences() {
    var state = window.GITEStore.state;
    document.documentElement.setAttribute("data-theme", state.theme || "light");
    document.documentElement.setAttribute("data-contrast", state.settings.highContrast ? "high" : "normal");
    document.documentElement.setAttribute("data-text-size", state.settings.textSize || "normal");
    document.documentElement.setAttribute("data-reduced-motion", state.settings.reducedMotion ? "true" : "false");
  }

  function renderCurrentPage() {
    var state = window.GITEStore.state;
    var content = window.GITEUI.qs("#pageContent");
    var renderer = window.GITEPages && window.GITEPages[state.currentPage];
    if (!content || !renderer) {
      return;
    }
    content.innerHTML = renderer.render();
    window.GITEUI.hydrateIcons(content);
    if (renderer.afterRender) {
      renderer.afterRender();
    }
    content.focus({ preventScroll: true });
  }

  function renderAppShell() {
    var onboarding = window.GITEUI.qs("#onboarding");
    var shell = window.GITEUI.qs("#appShell");
    onboarding.classList.add("is-hidden");
    shell.classList.remove("is-hidden");
    applyPreferences();
    window.GITENav.renderSidebar();
    window.GITENav.setPageChrome();
    renderCurrentPage();
  }

  function getOnboardingStepHtml(step) {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    var dots = "";
    for (var i = 0; i < 7; i += 1) {
      dots += '<span class="step-dot ' + (i < step ? "is-complete" : i === step ? "is-active" : "") + '"></span>';
    }
    var body = "";
    if (step === 0) {
      body = '<div class="stack"><p class="eyebrow">Simulasi Prototype</p><h2>Hubungkan akun GitHub simulasi</h2>' +
        '<p>Prototype ini tidak memakai OAuth asli. Koneksi hanya menyiapkan data simulasi agar pengguna dapat masuk ke dashboard.</p>' +
        '<div class="offline-state"><strong>Human-in-the-loop</strong><p class="muted">GIT-E memberi analisis dan alasan. Keputusan akhir tetap berada pada pengguna dan dicatat dalam audit log.</p></div>' +
        '<button class="skeuo-button primary" type="button" data-action="onboarding-connect"><span class="icon-slot" data-icon="activity"></span>Hubungkan GitHub</button></div>';
    }
    if (step === 1) {
      body = choiceStep("Pilih organisasi", "Pilih ruang kerja tim yang ingin dianalisis dalam simulasi.", "organization", window.GITE_DATA.organizations, state.onboarding.organization);
    }
    if (step === 2) {
      body = choiceStep("Pilih repository", "Pilih proyek yang akan dibuka setelah onboarding selesai.", "repository", window.GITE_DATA.repositories, state.onboarding.repository);
    }
    if (step === 3) {
      body = choiceStep("Pilih peran", "Peran memengaruhi bantuan yang tampil pada dashboard.", "role", ["Project Lead", "Reviewer", "Contributor", "Administrator"], state.onboarding.role);
    }
    if (step === 4) {
      body = choiceStep("Tentukan tingkat pengalaman", "Mode pemula memberi penjelasan istilah Git dan GitHub.", "experience", ["Pemula", "Menengah", "Lanjutan"], state.onboarding.experience);
    }
    if (step === 5) {
      body = '<div class="stack"><h2>Aktifkan fitur bantuan</h2><p class="muted">Pilih bantuan yang akan aktif sejak masuk dashboard.</p>' +
        '<label class="physical-toggle"><input type="checkbox" data-action="onboarding-assistance" ' + (state.onboarding.assistance ? "checked" : "") + '><span class="toggle-track"><span class="toggle-thumb"></span></span><span>Aktifkan Guided Contribution dan tooltip Git</span></label>' +
        '<div class="success-state"><strong>Bantuan aktif</strong><p class="muted">Pengguna akan melihat checklist kontribusi, validasi branch, dan peringatan conflict.</p></div></div>';
    }
    if (step === 6) {
      body = '<div class="stack"><h2>Siap masuk dashboard</h2><p>Repository <strong>' + ui.escapeHTML(getChoiceMeta("repository", state.onboarding.repository).label) + '</strong> akan digunakan sebagai data simulasi.</p>' +
        '<ul class="check-list"><li>Analisis rekomendasi tetap membutuhkan keputusan pengguna.</li><li>Tidak ada data yang dikirim ke GitHub.</li><li>Preferensi tersimpan di localStorage browser.</li></ul>' +
        '<button class="skeuo-button success" type="button" data-action="finish-onboarding"><span class="icon-slot" data-icon="check"></span>Masuk ke dashboard</button></div>';
    }
    return '<div class="onboarding-progress" aria-label="Progress onboarding">' + dots + '</div>' + body + '<div class="toolbar">' +
      (step > 1 ? '<button class="skeuo-button secondary" type="button" data-action="onboarding-back">Kembali</button>' : "") +
      (step > 0 && step < 6 ? '<button class="skeuo-button primary" type="button" data-action="onboarding-next">Lanjut</button>' : "") +
      "</div>";
  }

  function getChoiceMeta(key, option) {
    var meta = {
      organization: {
        "nabila-team": {
          label: "Tim Proyek Web",
          description: "Ruang kerja utama untuk tugas kelompok pemrograman."
        },
        "kampus-open-source": {
          label: "Komunitas Kampus",
          description: "Ruang kerja latihan kontribusi dan review bersama."
        },
        "kelas-pemrograman": {
          label: "Kelas Pemrograman",
          description: "Ruang kerja pembelajaran Git, issue, dan pull request."
        }
      },
      repository: {
        "nabila-team/web-project": {
          label: "Web Project",
          description: "Repository utama yang berisi issue, PR, workflow, dan risiko simulasi."
        },
        "nabila-team/mobile-ui": {
          label: "Mobile UI",
          description: "Repository contoh untuk pekerjaan antarmuka dan responsif."
        },
        "kelas-pemrograman/api-latihan": {
          label: "API Latihan",
          description: "Repository latihan backend dan dokumentasi API."
        }
      },
      role: {
        "Project Lead": {
          label: "Project Lead",
          description: "Untuk pengguna yang mengatur prioritas, reviewer, dan pembagian tugas."
        },
        "Reviewer": {
          label: "Reviewer",
          description: "Untuk pengguna yang fokus memeriksa PR dan menjaga kualitas perubahan."
        },
        "Contributor": {
          label: "Contributor",
          description: "Untuk pengguna yang mengerjakan issue dan membuat pull request."
        },
        "Administrator": {
          label: "Administrator",
          description: "Untuk pengguna yang mengatur keamanan dan aturan repository."
        }
      },
      experience: {
        "Pemula": {
          label: "Pemula",
          description: "Tampilkan bantuan istilah Git, checklist kontribusi, dan validasi input."
        },
        "Menengah": {
          label: "Menengah",
          description: "Tampilkan bantuan ringkas tanpa terlalu banyak instruksi dasar."
        },
        "Lanjutan": {
          label: "Lanjutan",
          description: "Kurangi panduan dasar dan fokus pada insight proyek."
        }
      }
    };
    return meta[key] && meta[key][option] ? meta[key][option] : {
      label: option,
      description: "Opsi simulasi untuk melanjutkan onboarding."
    };
  }

  function choiceStep(title, description, key, options, selected) {
    var ui = window.GITEUI;
    return '<div class="stack"><h2>' + ui.escapeHTML(title) + '</h2><p class="muted">' + ui.escapeHTML(description) + '</p><div class="choice-grid">' +
      options.map(function (option) {
        var meta = getChoiceMeta(key, option);
        return '<button class="choice-card ' + (option === selected ? "is-selected" : "") + '" type="button" data-action="onboarding-choice" data-key="' + key + '" data-value="' + ui.escapeHTML(option) + '">' +
          '<strong>' + ui.escapeHTML(meta.label) + '</strong><small class="muted">' + ui.escapeHTML(meta.description) + '</small></button>';
      }).join("") + "</div></div>";
  }

  function renderOnboarding() {
    var state = window.GITEStore.state;
    var onboarding = window.GITEUI.qs("#onboarding");
    var shell = window.GITEUI.qs("#appShell");
    if (state.onboarding.complete) {
      renderAppShell();
      return;
    }
    shell.classList.add("is-hidden");
    onboarding.classList.remove("is-hidden");
    onboarding.innerHTML = '<div class="onboarding-shell">' +
      '<section class="hero-board"><div><div class="brand-block"><div class="brand-mark">GE</div><div><p class="eyebrow">GIT-E</p><strong>Git Easy</strong><small class="muted">Dashboard pendukung kolaborasi berbasis kecerdasan buatan simulasi.</small></div></div>' +
      '<h1>Meja kontrol proyek untuk GitHub yang lebih mudah dipahami.</h1>' +
      '<p class="muted">GIT-E membantu pengguna memprioritaskan issue, review, notifikasi, komunikasi, onboarding, workload, dan risiko keamanan tanpa mengambil alih keputusan.</p></div>' +
      '<div class="hero-illustration" aria-label="Ilustrasi kolaborasi"><div class="desk-panel"><p class="eyebrow">Action center</p><div class="wire-row"><span class="wire-pill"></span><span class="wire-line"></span><span class="wire-light danger"></span></div><div class="wire-row"><span class="wire-pill"></span><span class="wire-line"></span><span class="wire-light warning"></span></div><div class="wire-row"><span class="wire-pill"></span><span class="wire-line"></span><span class="wire-light"></span></div></div><div class="desk-panel"><p class="eyebrow">Team load</p>' + window.GITEUI.gauge(78, "Health score") + '</div></div></section>' +
      '<section class="onboarding-card">' + getOnboardingStepHtml(state.onboarding.step) + '</section></div>';
    window.GITEUI.hydrateIcons(onboarding);
  }

  function runAnalysis() {
    window.GITEUI.openModal("Analisis berjalan", window.GITEUI.loadingState("GIT-E sedang mengelompokkan notifikasi, memeriksa workload, dan menyusun alasan rekomendasi. Tidak ada request jaringan."));
    window.setTimeout(function () {
      window.GITEStore.state.ui.lastAnalysisAt = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      window.GITEStore.addAuditLog("Overview", "Jalankan analisis", "reviewed", "Analisis simulasi dijalankan manual oleh pengguna.", "Belum dianalisis ulang", "Analisis selesai", "success");
      window.GITEStore.save();
      window.GITEUI.closeModal();
      window.GITEUI.showToast("Analisis simulasi selesai. Rekomendasi diperbarui.", "success");
      renderCurrentPage();
      window.GITENav.renderSidebar();
    }, 780);
  }

  function showRepositoryDrawer() {
    var ui = window.GITEUI;
    var state = window.GITEStore.state;
    var html = '<p class="muted">Pilih repository simulasi. Data utama tetap contoh akademik dan tidak terhubung ke GitHub asli.</p>' +
      '<div class="choice-grid">' + window.GITE_DATA.repositories.map(function (repo) {
        return '<button class="choice-card ' + (repo === state.settings.activeRepository ? "is-selected" : "") + '" type="button" data-action="set-repository" data-repo="' + ui.escapeHTML(repo) + '"><strong class="mono">' + ui.escapeHTML(repo) + '</strong><small class="muted">Repository simulasi offline.</small></button>';
      }).join("") + "</div>" +
      window.GITEUI.emptyState("Repository kosong", "Jika daftar repository kosong, data simulasi gagal dimuat dari js/data.js.", "Tekan Reset Data Prototype di Settings lalu buka ulang index.html.");
    ui.openDrawer("Ganti repository", html);
  }

  function bindAppActions() {
    document.addEventListener("click", function (event) {
      var actionTarget = event.target.closest("[data-action]");
      if (!actionTarget) {
        return;
      }
      var action = actionTarget.getAttribute("data-action");
      var state = window.GITEStore.state;
      if (action === "open-mobile-nav") {
        window.GITEUI.qs("#sidebar").classList.add("is-open");
      }
      if (action === "run-analysis") {
        runAnalysis();
      }
      if (action === "show-repository-drawer") {
        showRepositoryDrawer();
      }
      if (action === "set-repository") {
        var before = state.settings.activeRepository;
        state.settings.activeRepository = actionTarget.getAttribute("data-repo");
        state.repository.fullName = state.settings.activeRepository;
        window.GITEStore.addAuditLog("Settings", "Ganti repository", "adjusted", "Repository aktif simulasi diganti.", before, state.settings.activeRepository, "success");
        window.GITEStore.save();
        window.GITEUI.closeDrawer();
        window.GITEUI.showToast("Repository aktif diperbarui.", "success");
        window.GITENav.renderSidebar();
        renderCurrentPage();
      }
      if (action === "logout-sim") {
        state.onboarding.complete = false;
        state.onboarding.step = 0;
        window.GITEStore.addAuditLog("Onboarding", "Keluar simulasi", "reviewed", "Pengguna kembali ke layar onboarding.", "Dashboard", "Onboarding", "success");
        window.GITEStore.save();
        renderOnboarding();
      }
      if (action === "onboarding-connect") {
        actionTarget.disabled = true;
        actionTarget.innerHTML = '<span class="icon-slot" data-icon="activity"></span>Menyambungkan simulasi...';
        window.GITEUI.hydrateIcons(actionTarget);
        window.setTimeout(function () {
          state.onboarding.connected = true;
          state.onboarding.step = 1;
          window.GITEStore.save();
          renderOnboarding();
        }, 650);
      }
      if (action === "onboarding-choice") {
        state.onboarding[actionTarget.getAttribute("data-key")] = actionTarget.getAttribute("data-value");
        window.GITEStore.save();
        renderOnboarding();
      }
      if (action === "onboarding-next") {
        state.onboarding.step = Math.min(6, state.onboarding.step + 1);
        window.GITEStore.save();
        renderOnboarding();
      }
      if (action === "onboarding-back") {
        state.onboarding.step = Math.max(1, state.onboarding.step - 1);
        window.GITEStore.save();
        renderOnboarding();
      }
      if (action === "onboarding-assistance") {
        state.onboarding.assistance = actionTarget.checked;
        state.guided.beginnerMode = actionTarget.checked;
        state.settings.beginnerMode = actionTarget.checked;
        window.GITEStore.save();
      }
      if (action === "finish-onboarding") {
        window.GITEStore.finishOnboarding();
        renderAppShell();
        window.GITEUI.showToast("Dashboard GIT-E siap digunakan.", "success");
      }
    });

    document.addEventListener("change", function (event) {
      var actionTarget = event.target.closest("[data-action]");
      if (!actionTarget) {
        return;
      }
      var action = actionTarget.getAttribute("data-action");
      if (action === "toggle-theme") {
        window.GITEStore.setTheme(actionTarget.checked ? "dark" : "light");
        applyPreferences();
        window.GITENav.renderSidebar();
        renderCurrentPage();
        window.GITEUI.showToast(actionTarget.checked ? "Dark mode aktif." : "Light mode aktif.", "success");
      }
      if (action === "toggle-beginner") {
        window.GITEStore.updateSettings({ beginnerMode: actionTarget.checked });
        window.GITEStore.state.guided.beginnerMode = actionTarget.checked;
        window.GITEStore.save();
        window.GITENav.renderSidebar();
        renderCurrentPage();
        window.GITEUI.showToast(actionTarget.checked ? "Mode pemula aktif." : "Mode lanjutan aktif.", "success");
      }
    });
  }

  var searchRefreshTimer = null;

  function bindSearchRefresh() {
    document.addEventListener("input", function (event) {
      var id = event.target && event.target.id;
      if (id !== "issueSearch" && id !== "auditSearch") {
        return;
      }
      window.clearTimeout(searchRefreshTimer);
      searchRefreshTimer = window.setTimeout(function () {
        var page = window.GITEStore.state.currentPage;
        if ((id === "issueSearch" && page === "issues-pr") || (id === "auditSearch" && page === "audit-log")) {
          window.GITEApp.renderCurrentPage();
        }
      }, 220);
    });
  }

  function init() {
    window.GITEPages = window.GITEPages || {};
    window.GITEUI.bindCommonActions();
    window.GITENav.bindNavigation();
    bindAppActions();
    bindSearchRefresh();
    applyPreferences();
    renderOnboarding();
  }

  window.GITEApp = {
    init: init,
    renderCurrentPage: renderCurrentPage,
    renderAppShell: renderAppShell,
    renderOnboarding: renderOnboarding,
    applyPreferences: applyPreferences,
    runAnalysis: runAnalysis
  };

  document.addEventListener("DOMContentLoaded", init);
})(window, document);
