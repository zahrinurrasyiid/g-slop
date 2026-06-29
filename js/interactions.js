(function (window, document) {
  "use strict";

  var icons = {
    overview: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 13h6V4H4v9Z"/><path d="M14 20h6V4h-6v16Z"/><path d="M4 20h6v-3H4v3Z"/></svg>',
    inbox: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 4h16l-2 10h-4l-2 3-2-3H6L4 4Z"/><path d="M4 18h16"/></svg>',
    issue: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
    workload: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 20V8"/><path d="M10 20V4"/><path d="M16 20v-9"/><path d="M22 20H2"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M5 5h14v10H8l-3 3V5Z"/><path d="M8 9h8"/><path d="M8 12h5"/></svg>',
    guide: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M6 4h10a2 2 0 0 1 2 2v14H8a2 2 0 0 0-2 2V4Z"/><path d="M9 8h6"/><path d="M9 12h5"/></svg>',
    health: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 13h4l2-6 4 12 2-6h4"/></svg>',
    security: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-5"/></svg>',
    audit: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M7 4h10v16H7z"/><path d="M9 8h6"/><path d="M9 12h6"/><path d="M9 16h4"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.6-2-3.4-2.4 1a7 7 0 0 0-1.7-1L14.5 3h-5l-.4 3a7 7 0 0 0-1.7 1L5 6 3 9.4 5 11a7 7 0 0 0 0 2l-2 1.6L5 18l2.4-1a7 7 0 0 0 1.7 1l.4 3h5l.4-3a7 7 0 0 0 1.7-1l2.4 1 2-3.4-2-1.6c.1-.3.1-.7.1-1Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 14h4l2-8 4 14 2-6h4"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M3 6h7l2 2h9v10H3z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="m5 13 4 4L19 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>',
    tune: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h2"/><path d="M10 17h10"/><circle cx="8" cy="17" r="2"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M6 9a6 6 0 0 1 12 0v4l2 3H4l2-3V9Z"/><path d="M10 20h4"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>'
  };

  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function icon(name) {
    return icons[name] || icons.activity;
  }

  function hydrateIcons(root) {
    qsa("[data-icon]", root).forEach(function (node) {
      node.innerHTML = icon(node.getAttribute("data-icon"));
    });
  }

  function badge(priority, label) {
    var key = String(priority || "normal").toLowerCase().replace(/\s+/g, "-");
    return '<span class="priority-badge ' + key + '"><span aria-hidden="true">*</span>' + escapeHTML(label || priority) + "</span>";
  }

  function statusLamp(status, label) {
    var key = status === "danger" ? "danger" : status === "warning" ? "warning" : "";
    return '<span class="status-lamp"><span class="lamp-dot ' + key + '" aria-hidden="true"></span>' + escapeHTML(label) + "</span>";
  }

  function gauge(value, label) {
    var safeValue = Math.max(0, Math.min(100, Number(value) || 0));
    var dash = Math.round((safeValue / 100) * 251);
    var rest = 251 - dash;
    return '<div class="gauge" role="img" aria-label="' + escapeHTML(label) + " " + safeValue + ' persen">' +
      '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="40" fill="none" stroke="rgba(32,37,43,.16)" stroke-width="12"/>' +
      '<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + dash + " " + rest + '" transform="rotate(-90 50 50)"/>' +
      "</svg>" +
      '<div class="gauge-value">' + safeValue + "%</div>" +
      "</div>";
  }

  function meter(value, label) {
    var safeValue = Math.max(0, Math.min(100, Number(value) || 0));
    return '<div class="meter-track" role="meter" aria-label="' + escapeHTML(label) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + safeValue + '">' +
      '<div class="meter-fill" style="width:' + safeValue + '%"></div>' +
      "</div>";
  }

  function showToast(message, type) {
    var region = qs("#toastRegion");
    if (!region) {
      return;
    }
    var toast = document.createElement("div");
    toast.className = "toast " + (type || "info");
    toast.innerHTML = "<strong>" + escapeHTML(message) + "</strong>";
    region.appendChild(toast);
    window.setTimeout(function () {
      toast.remove();
    }, 3600);
  }

  function announce(message) {
    var live = qs("#liveRegion");
    if (live) {
      live.textContent = message;
    }
  }

  function openModal(title, html, options) {
    var root = qs("#modalRoot");
    if (!root) {
      return;
    }
    root.classList.remove("is-hidden");
    root.setAttribute("aria-hidden", "false");
    document.body.classList.add("has-modal");
    root.innerHTML = '<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle">' +
      '<div class="split wrap"><div><p class="eyebrow">Panel detail</p><h2 id="modalTitle">' + escapeHTML(title) + '</h2></div>' +
      '<button class="icon-button raised" type="button" data-action="close-modal" aria-label="Tutup modal"><span class="icon-slot" data-icon="x"></span></button></div>' +
      '<div class="stack">' + html + "</div></section>";
    hydrateIcons(root);
    if (!options || options.focus !== false) {
      var closeButton = qs("[data-action='close-modal']", root);
      closeButton && closeButton.focus();
    }
  }

  function closeModal() {
    var root = qs("#modalRoot");
    if (!root) {
      return;
    }
    root.classList.add("is-hidden");
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = "";
    document.body.classList.remove("has-modal");
  }

  function openDrawer(title, html) {
    var root = qs("#drawerRoot");
    if (!root) {
      return;
    }
    root.classList.remove("is-hidden");
    root.setAttribute("aria-hidden", "false");
    document.body.classList.add("has-drawer");
    root.innerHTML = '<aside class="drawer-card" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">' +
      '<div class="split wrap"><div><p class="eyebrow">Panel samping</p><h2 id="drawerTitle">' + escapeHTML(title) + '</h2></div>' +
      '<button class="icon-button raised" type="button" data-action="close-drawer" aria-label="Tutup drawer"><span class="icon-slot" data-icon="x"></span></button></div>' +
      '<div class="stack">' + html + "</div></aside>";
    hydrateIcons(root);
  }

  function closeDrawer() {
    var root = qs("#drawerRoot");
    if (!root) {
      return;
    }
    root.classList.add("is-hidden");
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = "";
    document.body.classList.remove("has-drawer");
  }

  function emptyState(title, message, fix) {
    return '<div class="empty-state"><strong>' + escapeHTML(title) + '</strong><p class="muted">' + escapeHTML(message) + '</p>' +
      (fix ? '<p class="small"><strong>Cara memperbaiki:</strong> ' + escapeHTML(fix) + "</p>" : "") + "</div>";
  }

  function loadingState(message) {
    return '<div class="loading-state"><div class="spinner" aria-hidden="true"></div><strong>Memuat simulasi</strong><p class="muted">' + escapeHTML(message) + "</p></div>";
  }

  function errorState(title, cause, fix) {
    return '<div class="error-state"><strong>' + escapeHTML(title) + '</strong><p>Apa yang terjadi: ' + escapeHTML(cause) + '</p><p>Cara memperbaiki: ' + escapeHTML(fix) + "</p></div>";
  }

  function bindCommonActions() {
    document.addEventListener("click", function (event) {
      var closeModalButton = event.target.closest("[data-action='close-modal']");
      if (closeModalButton) {
        closeModal();
      }
      var closeDrawerButton = event.target.closest("[data-action='close-drawer']");
      if (closeDrawerButton) {
        closeDrawer();
      }
      if (event.target.id === "modalRoot") {
        closeModal();
      }
      if (event.target.id === "drawerRoot") {
        closeDrawer();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeModal();
        closeDrawer();
        var sidebar = qs("#sidebar");
        if (sidebar) {
          sidebar.classList.remove("is-open");
        }
      }
    });
  }

  window.GITEUI = {
    qs: qs,
    qsa: qsa,
    escapeHTML: escapeHTML,
    icon: icon,
    hydrateIcons: hydrateIcons,
    badge: badge,
    statusLamp: statusLamp,
    gauge: gauge,
    meter: meter,
    showToast: showToast,
    announce: announce,
    openModal: openModal,
    closeModal: closeModal,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    emptyState: emptyState,
    loadingState: loadingState,
    errorState: errorState,
    bindCommonActions: bindCommonActions
  };
})(window, document);
