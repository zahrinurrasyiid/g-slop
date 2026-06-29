(function (window, document) {
  "use strict";

  window.GITEPages = window.GITEPages || {};

  function getFilteredNotifications() {
    var state = window.GITEStore.state;
    var query = (state.ui.notificationSearch || "").toLowerCase();
    var priority = state.ui.notificationPriority || "all";
    var type = state.ui.notificationType || "all";
    var repo = state.ui.notificationRepo || "all";
    var sort = state.ui.notificationSort || "priority";
    var priorityScore = { critical: 4, high: 3, normal: 2, informational: 1 };
    var list = state.notifications.filter(function (item) {
      var matchesQuery = !query || [item.title, item.reason, item.sender, item.source].join(" ").toLowerCase().indexOf(query) >= 0;
      var matchesPriority = priority === "all" || item.priority === priority;
      var matchesType = type === "all" || item.type === type;
      var matchesRepo = repo === "all" || item.repository === repo;
      var focusOk = !state.ui.focusMode || (item.priority === "critical" || item.priority === "high");
      return item.status !== "done" && matchesQuery && matchesPriority && matchesType && matchesRepo && focusOk;
    });
    if (sort === "priority") {
      list.sort(function (a, b) {
        return priorityScore[b.priority] - priorityScore[a.priority];
      });
    }
    if (sort === "time") {
      list.sort(function (a, b) {
        return a.time.localeCompare(b.time);
      });
    }
    if (sort === "sender") {
      list.sort(function (a, b) {
        return a.sender.localeCompare(b.sender);
      });
    }
    return list;
  }

  function notificationCard(item) {
    var ui = window.GITEUI;
    return '<article class="notification-card ' + (item.read ? "is-read" : "") + '" data-notification-id="' + item.id + '">' +
      '<div class="split wrap"><label class="split"><input type="checkbox" data-action="select-notification" data-notification-id="' + item.id + '"><span class="sr-only">Pilih notifikasi</span><span class="icon-slot" data-icon="' + (item.type === "security" ? "security" : item.type === "workflow" ? "activity" : "bell") + '"></span></label>' +
      '<div><p class="eyebrow">' + ui.escapeHTML(item.category) + " - " + ui.escapeHTML(item.source) + '</p><h3>' + ui.escapeHTML(item.title) + '</h3></div>' +
      ui.badge(item.priority, item.category) + "</div>" +
      '<div class="content-grid"><p class="span-4"><strong>Repository:</strong><br><span class="mono">' + ui.escapeHTML(item.repository) + '</span></p><p class="span-4"><strong>Pengirim:</strong><br>' + ui.escapeHTML(item.sender) + '</p><p class="span-4"><strong>Waktu:</strong><br>' + ui.escapeHTML(item.time) + "</p></div>" +
      '<p><strong>Alasan prioritas:</strong> ' + ui.escapeHTML(item.reason) + "</p>" +
      '<p><strong>Tindakan:</strong> ' + ui.escapeHTML(item.actionNeeded) + "</p>" +
      '<p><strong>Estimasi dampak:</strong> ' + ui.escapeHTML(item.impact) + "</p>" +
      '<div class="card-actions">' +
      '<button class="skeuo-button success" type="button" data-action="notif-done" data-notification-id="' + item.id + '">Tandai selesai</button>' +
      '<button class="skeuo-button secondary" type="button" data-action="notif-snooze" data-notification-id="' + item.id + '">Snooze</button>' +
      '<button class="skeuo-button ai" type="button" data-action="notif-priority" data-notification-id="' + item.id + '">Ubah prioritas</button>' +
      '<button class="skeuo-button secondary" type="button" data-action="notif-read" data-notification-id="' + item.id + '">' + (item.read ? "Tandai belum dibaca" : "Tandai dibaca") + "</button>" +
      "</div></article>";
  }

  function render() {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    var list = getFilteredNotifications();
    var types = Array.from(new Set(state.notifications.map(function (item) { return item.type; })));
    var criticalCount = state.notifications.filter(function (item) { return item.priority === "critical" && item.status !== "done"; }).length;
    return '<section class="stack">' +
      '<div class="control-panel"><div class="split wrap"><div><p class="eyebrow">Smart Priority Inbox</p><h2>' + state.stats.notifications + ' notifikasi aktif</h2><p class="muted">Critical, High Priority, Normal, dan Informational dibedakan dengan label, ikon, dan alasan.</p></div>' + (criticalCount ? ui.statusLamp("danger", criticalCount + " critical") : ui.statusLamp("safe", "Tidak ada critical")) + '</div>' +
      '<div class="toolbar">' +
      '<label class="field"><span>Pencarian</span><input id="notifSearch" class="skeuo-input" data-action="notif-filter" type="search" value="' + ui.escapeHTML(state.ui.notificationSearch || "") + '" placeholder="Cari judul, sumber, atau pengirim"></label>' +
      '<label class="field"><span>Kategori</span><select id="notifPriority" class="skeuo-select" data-action="notif-filter"><option value="all">Semua</option><option value="critical">Critical</option><option value="high">High Priority</option><option value="normal">Normal</option><option value="informational">Informational</option></select></label>' +
      '<label class="field"><span>Repository</span><select id="notifRepo" class="skeuo-select" data-action="notif-filter"><option value="all">Semua repository</option><option value="nabila-team/web-project">nabila-team/web-project</option></select></label>' +
      '<label class="field"><span>Jenis aktivitas</span><select id="notifType" class="skeuo-select" data-action="notif-filter"><option value="all">Semua jenis</option>' + types.map(function (type) { return '<option value="' + type + '">' + ui.escapeHTML(type) + "</option>"; }).join("") + '</select></label>' +
      '<label class="field"><span>Sorting</span><select id="notifSort" class="skeuo-select" data-action="notif-filter"><option value="priority">Prioritas</option><option value="time">Waktu</option><option value="sender">Pengirim</option></select></label>' +
      '<label class="physical-toggle"><input type="checkbox" data-action="toggle-focus-mode" ' + (state.ui.focusMode ? "checked" : "") + '><span class="toggle-track"><span class="toggle-thumb"></span></span><span>Mode fokus</span></label>' +
      "</div>" +
      '<div class="toolbar"><button class="skeuo-button success" type="button" data-action="bulk-done">Bulk selesai</button><button class="skeuo-button secondary" type="button" data-action="bulk-snooze">Bulk snooze</button><button class="skeuo-button ai" type="button" data-action="bulk-high">Bulk high priority</button></div>' +
      "</div>" +
      (list.length ? '<div class="inbox-list">' + list.map(notificationCard).join("") + "</div>" : ui.emptyState("No results state", "Tidak ada notifikasi yang cocok dengan pencarian atau filter saat ini.", "Kosongkan pencarian, pilih kategori Semua, atau matikan mode fokus.")) +
      '<section class="state-showcase"><div class="success-state"><strong>Success state</strong><p class="muted">Setelah notifikasi ditandai selesai, counter sidebar dan statistik aktif langsung berubah.</p></div><div class="error-state"><strong>Error state</strong><p>Apa yang terjadi: filter dapat menghasilkan daftar kosong.</p><p>Cara memperbaiki: ubah kata kunci atau reset filter.</p></div></section>' +
      "</section>";
  }

  function syncSelectValues() {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    var priority = ui.qs("#notifPriority");
    var type = ui.qs("#notifType");
    var repo = ui.qs("#notifRepo");
    var sort = ui.qs("#notifSort");
    if (priority) priority.value = state.ui.notificationPriority || "all";
    if (type) type.value = state.ui.notificationType || "all";
    if (repo) repo.value = state.ui.notificationRepo || "all";
    if (sort) sort.value = state.ui.notificationSort || "priority";
  }

  function selectedIds() {
    return window.GITEUI.qsa("[data-action='select-notification']:checked").map(function (input) {
      return input.getAttribute("data-notification-id");
    });
  }

  document.addEventListener("change", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) {
      return;
    }
    if (target.getAttribute("data-action") === "notif-filter") {
      var state = window.GITEStore.state;
      state.ui.notificationSearch = window.GITEUI.qs("#notifSearch").value;
      state.ui.notificationPriority = window.GITEUI.qs("#notifPriority").value;
      state.ui.notificationType = window.GITEUI.qs("#notifType").value;
      state.ui.notificationRepo = window.GITEUI.qs("#notifRepo").value;
      state.ui.notificationSort = window.GITEUI.qs("#notifSort").value;
      window.GITEStore.save();
      if (state.currentPage === "priority-inbox") window.GITEApp.renderCurrentPage();
    }
    if (target.getAttribute("data-action") === "toggle-focus-mode") {
      window.GITEStore.state.ui.focusMode = target.checked;
      window.GITEStore.save();
      if (window.GITEStore.state.currentPage === "priority-inbox") window.GITEApp.renderCurrentPage();
    }
  });

  var notifSearchTimer = null;
  document.addEventListener("input", function (event) {
    if (event.target && event.target.id === "notifSearch") {
      window.GITEStore.state.ui.notificationSearch = event.target.value;
      window.GITEStore.save();
      window.clearTimeout(notifSearchTimer);
      notifSearchTimer = window.setTimeout(function () {
        if (window.GITEStore.state.currentPage === "priority-inbox") window.GITEApp.renderCurrentPage();
      }, 220);
    }
  });

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) {
      return;
    }
    var action = target.getAttribute("data-action");
    var id = target.getAttribute("data-notification-id");
    if (action === "notif-done") {
      window.GITEStore.updateNotification(id, { status: "done", read: true }, "Notifikasi selesai ditangani.");
      window.GITEUI.showToast("Notifikasi ditandai selesai.", "success");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "notif-snooze") {
      window.GITEStore.updateNotification(id, { status: "snoozed", read: true }, "Notifikasi ditunda agar fokus tidak terganggu.");
      window.GITEUI.showToast("Notifikasi disnooze.", "warning");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
    if (action === "notif-read") {
      var item = window.GITEStore.state.notifications.find(function (entry) { return entry.id === id; });
      window.GITEStore.updateNotification(id, { read: item ? !item.read : true }, "Status baca notifikasi diubah.");
      window.GITEApp.renderCurrentPage();
    }
    if (action === "notif-priority") {
      var current = window.GITEStore.state.notifications.find(function (entry) { return entry.id === id; });
      var next = current && current.priority === "high" ? "normal" : "high";
      window.GITEStore.updateNotification(id, { priority: next, category: next === "high" ? "High Priority" : "Normal" }, "Pengguna mengubah prioritas notifikasi.");
      window.GITEUI.showToast("Prioritas notifikasi diperbarui.", "success");
      window.GITEApp.renderCurrentPage();
    }
    if (action === "bulk-done" || action === "bulk-snooze" || action === "bulk-high") {
      var ids = selectedIds();
      if (!ids.length) {
        window.GITEUI.showToast("Pilih minimal satu notifikasi untuk bulk action.", "warning");
        return;
      }
      if (action === "bulk-done") window.GITEStore.bulkUpdateNotifications(ids, { status: "done", read: true }, "Bulk action tandai selesai.");
      if (action === "bulk-snooze") window.GITEStore.bulkUpdateNotifications(ids, { status: "snoozed", read: true }, "Bulk action snooze.");
      if (action === "bulk-high") window.GITEStore.bulkUpdateNotifications(ids, { priority: "high", category: "High Priority" }, "Bulk action ubah prioritas.");
      window.GITEUI.showToast("Bulk action diterapkan.", "success");
      window.GITEApp.renderCurrentPage();
      window.GITENav.renderSidebar();
    }
  });

  window.GITEPages["priority-inbox"] = {
    render: render,
    afterRender: syncSelectValues
  };
})(window, document);
