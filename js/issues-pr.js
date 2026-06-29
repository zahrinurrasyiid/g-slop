(function (window, document) {
  "use strict";

  window.GITEPages = window.GITEPages || {};

  var columns = ["Backlog", "Needs Attention", "In Progress", "In Review", "Blocked", "Done"];

  function allItems() {
    return window.GITEStore.state.issues.concat(window.GITEStore.state.pullRequests);
  }

  function filteredItems() {
    var state = window.GITEStore.state;
    var query = (state.ui.issueSearch || "").toLowerCase();
    var type = state.ui.issueType || "all";
    var priority = state.ui.issuePriority || "all";
    var sort = state.ui.issueSort || "priority";
    var score = { critical: 4, high: 3, normal: 2, informational: 1 };
    var list = allItems().filter(function (item) {
      var text = [item.title, item.assignee, item.reviewer, item.labels.join(" "), item.status].join(" ").toLowerCase();
      return (!query || text.indexOf(query) >= 0) &&
        (type === "all" || item.type === type) &&
        (priority === "all" || item.priority === priority);
    });
    if (sort === "priority") {
      list.sort(function (a, b) { return score[b.priority] - score[a.priority]; });
    }
    if (sort === "age") {
      list.sort(function (a, b) { return parseInt(b.age, 10) - parseInt(a.age, 10); });
    }
    if (sort === "number") {
      list.sort(function (a, b) { return b.number - a.number; });
    }
    return list;
  }

  function itemCard(item) {
    var ui = window.GITEUI;
    return '<article class="issue-card" draggable="true" data-issue-card="' + item.id + '">' +
      '<div class="split wrap"><div><p class="eyebrow">' + ui.escapeHTML(item.type) + ' #' + item.number + '</p><h3>' + ui.escapeHTML(item.title) + '</h3></div>' + ui.badge(item.priority, item.priority) + '</div>' +
      '<p class="small"><strong>Assignee:</strong> ' + ui.escapeHTML(item.assignee) + ' - <strong>Reviewer:</strong> ' + ui.escapeHTML(item.reviewer) + '</p>' +
      '<p class="small"><strong>Deadline:</strong> ' + ui.escapeHTML(item.deadline) + ' - <strong>Usia:</strong> ' + ui.escapeHTML(item.age) + '</p>' +
      '<p class="small"><strong>Test:</strong> ' + ui.escapeHTML(item.testStatus) + ' - <strong>Review:</strong> ' + ui.escapeHTML(item.reviewStatus) + '</p>' +
      '<p class="small"><strong>Blocker:</strong> ' + ui.escapeHTML(item.blocker) + '</p>' +
      '<div class="toolbar">' + item.labels.map(function (label) { return '<span class="label-badge">' + ui.escapeHTML(label) + '</span>'; }).join("") + '</div>' +
      '<div class="card-actions"><button class="skeuo-button secondary" type="button" data-action="item-detail" data-item-id="' + item.id + '">Alasan prioritas</button><button class="skeuo-button ai" type="button" data-action="item-open" data-item-id="' + item.id + '">Buka detail</button></div>' +
      '</article>';
  }

  function memberOptions(selected) {
    return window.GITEStore.state.members.map(function (member) {
      return '<option value="' + window.GITEUI.escapeHTML(member.name) + '" ' + (member.name === selected ? "selected" : "") + '>' + window.GITEUI.escapeHTML(member.name) + "</option>";
    }).join("");
  }

  function renderList(list) {
    var ui = window.GITEUI;
    return '<div class="list-table-wrap"><table><thead><tr><th>Item</th><th>Prioritas</th><th>Status</th><th>Assignee</th><th>Reviewer</th><th>Test dan blocker</th><th>Aksi</th></tr></thead><tbody>' +
      list.map(function (item) {
        return '<tr><td data-label="Item"><strong>' + ui.escapeHTML(item.type) + ' #' + item.number + '</strong><br>' + ui.escapeHTML(item.title) + '<br><small class="muted">' + ui.escapeHTML(item.labels.join(", ")) + '</small></td>' +
          '<td data-label="Prioritas">' + ui.badge(item.priority, item.priority) + '</td>' +
          '<td data-label="Status"><select class="skeuo-select" data-action="item-status" data-item-id="' + item.id + '">' + columns.map(function (col) { return '<option value="' + col + '" ' + (col === item.status ? "selected" : "") + '>' + col + "</option>"; }).join("") + '</select></td>' +
          '<td data-label="Assignee"><select class="skeuo-select" data-action="item-assignee" data-item-id="' + item.id + '">' + memberOptions(item.assignee) + '</select></td>' +
          '<td data-label="Reviewer"><select class="skeuo-select" data-action="item-reviewer" data-item-id="' + item.id + '">' + memberOptions(item.reviewer) + '</select></td>' +
          '<td data-label="Test dan blocker"><span>' + ui.escapeHTML(item.testStatus) + '</span><br><small class="muted">' + ui.escapeHTML(item.blocker) + '</small></td>' +
          '<td data-label="Aksi"><div class="card-actions"><button class="skeuo-button secondary" type="button" data-action="item-detail" data-item-id="' + item.id + '">Prioritas</button><button class="skeuo-button ai" type="button" data-action="item-open" data-item-id="' + item.id + '">Detail</button></div></td></tr>';
      }).join("") + '</tbody></table></div>';
  }

  function renderKanban(list) {
    return '<div class="kanban-board" aria-label="Kanban Issues dan Pull Requests">' +
      columns.map(function (column) {
        var items = list.filter(function (item) { return item.status === column; });
        return '<section class="kanban-column" data-kanban-column="' + column + '"><div class="split"><h3>' + column + '</h3><span class="nav-count">' + items.length + '</span></div>' +
          (items.length ? items.map(itemCard).join("") : window.GITEUI.emptyState("Kolom kosong", "Tidak ada item pada status " + column + ".", "Pindahkan item dengan drag and drop atau ubah status dari list view.")) +
          '</section>';
      }).join("") + '</div>';
  }

  function render() {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    var list = filteredItems();
    var mode = state.ui.issueView || "list";
    return '<section class="stack">' +
      '<div class="control-panel"><div class="split wrap"><div><p class="eyebrow">Issues dan Pull Requests</p><h2>12 issue aktif dan 6 pull request</h2><p class="muted">List view untuk editing cepat. Kanban view untuk memindahkan status dengan drag and drop.</p></div>' + ui.statusLamp("warning", "2 potensi conflict") + '</div>' +
      '<div class="toolbar">' +
      '<div class="tab-list" role="tablist"><button class="tab-button ' + (mode === "list" ? "is-active" : "") + '" type="button" data-action="issue-view" data-view="list">List View</button><button class="tab-button ' + (mode === "kanban" ? "is-active" : "") + '" type="button" data-action="issue-view" data-view="kanban">Kanban View</button></div>' +
      '<label class="field"><span>Pencarian</span><input id="issueSearch" class="skeuo-input" type="search" value="' + ui.escapeHTML(state.ui.issueSearch || "") + '" placeholder="Cari issue, PR, assignee, label"></label>' +
      '<label class="field"><span>Tipe</span><select id="issueType" class="skeuo-select" data-action="issue-filter"><option value="all">Semua</option><option value="Issue">Issue</option><option value="Pull Request">Pull Request</option></select></label>' +
      '<label class="field"><span>Prioritas</span><select id="issuePriority" class="skeuo-select" data-action="issue-filter"><option value="all">Semua</option><option value="critical">Critical</option><option value="high">High</option><option value="normal">Normal</option><option value="informational">Informational</option></select></label>' +
      '<label class="field"><span>Sorting</span><select id="issueSort" class="skeuo-select" data-action="issue-filter"><option value="priority">Prioritas</option><option value="age">Usia</option><option value="number">Nomor</option></select></label>' +
      '</div></div>' +
      (list.length ? (mode === "kanban" ? renderKanban(list) : renderList(list)) : ui.emptyState("No results state", "Tidak ada issue atau pull request yang cocok dengan filter.", "Kosongkan pencarian atau pilih Semua pada filter.")) +
      '</section>';
  }

  function syncControls() {
    var state = window.GITEStore.state;
    var ui = window.GITEUI;
    var type = ui.qs("#issueType");
    var priority = ui.qs("#issuePriority");
    var sort = ui.qs("#issueSort");
    if (type) type.value = state.ui.issueType || "all";
    if (priority) priority.value = state.ui.issuePriority || "all";
    if (sort) sort.value = state.ui.issueSort || "priority";
    bindDragAndDrop();
  }

  function findItem(id) {
    return allItems().find(function (item) { return item.id === id; });
  }

  function bindDragAndDrop() {
    window.GITEUI.qsa("[data-issue-card]").forEach(function (card) {
      card.addEventListener("dragstart", function (event) {
        event.dataTransfer.setData("text/plain", card.getAttribute("data-issue-card"));
      });
    });
    window.GITEUI.qsa("[data-kanban-column]").forEach(function (column) {
      column.addEventListener("dragover", function (event) {
        event.preventDefault();
        column.classList.add("is-drag-over");
      });
      column.addEventListener("dragleave", function () {
        column.classList.remove("is-drag-over");
      });
      column.addEventListener("drop", function (event) {
        event.preventDefault();
        column.classList.remove("is-drag-over");
        var id = event.dataTransfer.getData("text/plain");
        var status = column.getAttribute("data-kanban-column");
        window.GITEStore.updateIssueItem(id, { status: status }, "Item dipindahkan melalui drag and drop kanban.");
        window.GITEUI.showToast("Status item diperbarui.", "success");
        window.GITEApp.renderCurrentPage();
      });
    });
  }

  document.addEventListener("input", function (event) {
    if (event.target && event.target.id === "issueSearch") {
      window.GITEStore.state.ui.issueSearch = event.target.value;
      window.GITEStore.save();
    }
  });

  document.addEventListener("change", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) {
      return;
    }
    var action = target.getAttribute("data-action");
    var state = window.GITEStore.state;
    if (action === "issue-filter") {
      state.ui.issueType = window.GITEUI.qs("#issueType").value;
      state.ui.issuePriority = window.GITEUI.qs("#issuePriority").value;
      state.ui.issueSort = window.GITEUI.qs("#issueSort").value;
      window.GITEStore.save();
      if (state.currentPage === "issues-pr") window.GITEApp.renderCurrentPage();
    }
    if (action === "item-status") {
      window.GITEStore.updateIssueItem(target.getAttribute("data-item-id"), { status: target.value }, "Status item diubah dari list view.");
      window.GITEUI.showToast("Status diperbarui.", "success");
      window.GITEApp.renderCurrentPage();
    }
    if (action === "item-assignee") {
      window.GITEStore.updateIssueItem(target.getAttribute("data-item-id"), { assignee: target.value }, "Assignee dipilih pengguna.");
      window.GITEUI.showToast("Assignee diperbarui.", "success");
      window.GITEApp.renderCurrentPage();
    }
    if (action === "item-reviewer") {
      var id = target.getAttribute("data-item-id");
      if (id.indexOf("pr-") === 0) {
        window.GITEStore.assignReviewer(id, target.value);
      } else {
        window.GITEStore.updateIssueItem(id, { reviewer: target.value }, "Reviewer dipilih pengguna.");
      }
      window.GITEUI.showToast("Reviewer diperbarui.", "success");
      window.GITEApp.renderCurrentPage();
    }
  });

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) {
      return;
    }
    var action = target.getAttribute("data-action");
    if (action === "issue-view") {
      window.GITEStore.state.ui.issueView = target.getAttribute("data-view");
      window.GITEStore.save();
      window.GITEApp.renderCurrentPage();
    }
    if (action === "item-detail" || action === "item-open") {
      var item = findItem(target.getAttribute("data-item-id"));
      if (!item) return;
      window.GITEUI.openModal(item.type + " #" + item.number, '<div class="stack">' +
        '<p><strong>Judul:</strong> ' + window.GITEUI.escapeHTML(item.title) + '</p>' +
        '<p><strong>Alasan prioritas:</strong> ' + window.GITEUI.escapeHTML(item.reason) + '</p>' +
        '<p><strong>Status test:</strong> ' + window.GITEUI.escapeHTML(item.testStatus) + '</p>' +
        '<p><strong>Status review:</strong> ' + window.GITEUI.escapeHTML(item.reviewStatus) + '</p>' +
        '<p><strong>Blocker:</strong> ' + window.GITEUI.escapeHTML(item.blocker) + '</p>' +
        '<p><strong>File berubah:</strong> ' + window.GITEUI.escapeHTML(item.changedFiles ? item.changedFiles.join(", ") : "Tidak ada data file") + '</p>' +
        '<div class="offline-state"><strong>Penugasan tidak otomatis</strong><p class="muted">Reviewer dan status hanya berubah setelah pengguna memilih aksi.</p></div></div>');
    }
  });

  window.GITEPages["issues-pr"] = {
    render: render,
    afterRender: syncControls
  };
})(window, document);
