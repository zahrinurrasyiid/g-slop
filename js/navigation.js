(function (window, document) {
  "use strict";

  var navItems = [
    { id: "overview", label: "Overview", icon: "overview", title: "Overview", subtitle: "Ringkasan proyek, risiko utama, dan rekomendasi yang dapat dijelaskan." },
    { id: "priority-inbox", label: "Priority Inbox", icon: "inbox", title: "Priority Inbox", subtitle: "Kelompokkan notifikasi berdasarkan urgensi dan dampaknya." },
    { id: "issues-pr", label: "Issues & Pull Requests", icon: "issue", title: "Issues & Pull Requests", subtitle: "Kelola issue dan pull request dalam list atau kanban." },
    { id: "workload", label: "Workload", icon: "workload", title: "Workload Balance", subtitle: "Pantau beban kerja tanpa membuat ranking anggota." },
    { id: "safe-comment", label: "SafeComment", icon: "comment", title: "SafeComment", subtitle: "Analisis nada komentar sebelum dikirim ke review." },
    { id: "guided-mode", label: "Guided Contribution", icon: "guide", title: "Guided Contribution", subtitle: "Panduan kontribusi Git dan GitHub untuk pengguna pemula." },
    { id: "health", label: "Collaboration Health", icon: "health", title: "Collaboration Health", subtitle: "Metrik kesehatan kolaborasi, review, workflow, dan burnout." },
    { id: "security", label: "Security Insight", icon: "security", title: "Security Insight", subtitle: "Konteks risiko keamanan dan tindakan pemeriksaan teknis." },
    { id: "audit-log", label: "Audit Log", icon: "audit", title: "Audit Log", subtitle: "Riwayat keputusan human-in-the-loop dan perubahan state." },
    { id: "settings", label: "Settings", icon: "settings", title: "Settings", subtitle: "Atur preferensi prototype, aksesibilitas, privasi, dan reset data." }
  ];

  function getCount(id) {
    var state = window.GITEStore.state;
    if (id === "priority-inbox") {
      return state.stats.notifications;
    }
    if (id === "security") {
      return state.securityAlerts.filter(function (alert) {
        return alert.status === "open";
      }).length;
    }
    if (id === "audit-log") {
      return state.auditLogs.length;
    }
    if (id === "workload") {
      return state.stats.overloadedMembers;
    }
    return "";
  }

  function renderSidebar() {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    var sidebar = ui.qs("#sidebar");
    if (!sidebar) {
      return;
    }
    var navHtml = navItems.map(function (item) {
      var count = getCount(item.id);
      return '<li><button class="nav-button ' + (state.currentPage === item.id ? "is-active" : "") + '" type="button" data-nav="' + item.id + '" aria-current="' + (state.currentPage === item.id ? "page" : "false") + '">' +
        '<span class="nav-icon" data-icon="' + item.icon + '"></span>' +
        '<span>' + ui.escapeHTML(item.label) + "</span>" +
        (count !== "" ? '<span class="nav-count">' + count + "</span>" : "<span></span>") +
        "</button></li>";
    }).join("");

    sidebar.innerHTML =
      '<div class="brand-block">' +
      '<div class="brand-mark" aria-label="Logo GIT-E">GE</div>' +
      '<div><p class="eyebrow">Git Easy</p><strong>GIT-E</strong><small class="muted">AI support dashboard</small></div>' +
      "</div>" +
      '<nav aria-label="Menu utama"><ul class="nav-list">' + navHtml + "</ul></nav>" +
      '<div class="sidebar-footer">' +
      '<div class="profile-dock profile-row"><div class="avatar" aria-hidden="true">' + ui.escapeHTML(window.GITE_DATA.user.avatar) + '</div><div><strong>' + ui.escapeHTML(window.GITE_DATA.user.name) + '</strong><br><small class="muted">' + ui.escapeHTML(state.settings.role) + " - " + ui.escapeHTML(state.settings.experience) + "</small></div></div>" +
      '<div class="repo-dock stack-sm"><small class="eyebrow">Repository aktif</small><strong class="mono">' + ui.escapeHTML(state.settings.activeRepository) + '</strong>' + ui.statusLamp("safe", state.repository.syncStatus) + '</div>' +
      '<label class="physical-toggle"><input type="checkbox" data-action="toggle-beginner" ' + (state.settings.beginnerMode ? "checked" : "") + '><span class="toggle-track"><span class="toggle-thumb"></span></span><span>Mode pemula</span></label>' +
      '<label class="physical-toggle"><input type="checkbox" data-action="toggle-theme" ' + (state.theme === "dark" ? "checked" : "") + '><span class="toggle-track"><span class="toggle-thumb"></span></span><span>Dark mode</span></label>' +
      '<button class="skeuo-button secondary" type="button" data-action="logout-sim"><span class="icon-slot" data-icon="arrow"></span>Keluar simulasi</button>' +
      "</div>";
    ui.hydrateIcons(sidebar);
  }

  function setPageChrome() {
    var state = window.GITEStore.state;
    var item = navItems.find(function (entry) {
      return entry.id === state.currentPage;
    }) || navItems[0];
    var ui = window.GITEUI;
    ui.qs("#pageTitle").textContent = item.title;
    ui.qs("#mobilePageTitle").textContent = item.title;
    ui.qs("#pageSubtitle").textContent = item.subtitle;
    document.title = "GIT-E - " + item.title;
  }

  function navigateTo(pageId) {
    var page = navItems.find(function (item) {
      return item.id === pageId;
    });
    if (!page) {
      window.GITEUI.showToast("Halaman tidak tersedia. Gunakan menu utama untuk memilih halaman.", "danger");
      return;
    }
    window.GITEStore.setPage(pageId);
    renderSidebar();
    setPageChrome();
    window.GITEApp.renderCurrentPage();
    var sidebar = window.GITEUI.qs("#sidebar");
    sidebar && sidebar.classList.remove("is-open");
  }

  function bindNavigation() {
    document.addEventListener("click", function (event) {
      var navButton = event.target.closest("[data-nav]");
      if (navButton) {
        navigateTo(navButton.getAttribute("data-nav"));
      }
    });
  }

  window.GITENav = {
    items: navItems,
    renderSidebar: renderSidebar,
    setPageChrome: setPageChrome,
    navigateTo: navigateTo,
    bindNavigation: bindNavigation
  };
})(window, document);
