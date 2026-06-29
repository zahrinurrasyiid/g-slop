(function (window) {
  "use strict";

  var STORAGE_KEY = "gite_prototype_state_v1";

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function nowLabel() {
    var date = new Date();
    return "Hari ini " + date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }

  function makeInitialState() {
    var data = window.GITE_DATA;
    return {
      version: 1,
      currentPage: "overview",
      theme: data.settings.theme,
      onboarding: {
        complete: false,
        step: 0,
        organization: data.organizations[0],
        repository: data.repositories[0],
        role: data.settings.role,
        experience: data.settings.experience,
        assistance: true,
        connected: false
      },
      repository: clone(data.repository),
      stats: clone(data.stats),
      members: clone(data.members),
      notifications: clone(data.notifications),
      recommendations: clone(data.recommendations),
      issues: clone(data.issues),
      pullRequests: clone(data.pullRequests),
      comments: clone(data.comments),
      workflows: clone(data.workflows),
      securityAlerts: clone(data.securityAlerts),
      healthMetrics: clone(data.healthMetrics),
      contributionSteps: clone(data.contributionSteps),
      guided: {
        completedSteps: ["step-issue"],
        beginnerMode: true,
        branchName: "fix/form-validation",
        commitMessage: "fix: memperbaiki validasi formulir"
      },
      auditLogs: clone(data.auditLogs),
      settings: clone(data.settings),
      ui: {
        lastAnalysisAt: null,
        focusMode: false,
        selectedNotifications: [],
        issueView: "list",
        issueSearch: "",
        notificationSearch: "",
        analysisAvailable: true
      }
    };
  }

  function loadState() {
    var fallback = makeInitialState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return fallback;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1) {
        return fallback;
      }
      return Object.assign(fallback, parsed);
    } catch (error) {
      return fallback;
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store.state));
    } catch (error) {
      window.GITEUI && window.GITEUI.showToast("Data tidak dapat disimpan. Kemungkinan localStorage browser dibatasi.", "danger");
    }
  }

  function addAuditLog(feature, recommendation, decision, reason, beforeValue, afterValue, status) {
    var log = {
      id: "audit-" + Date.now(),
      timestamp: nowLabel(),
      user: window.GITE_DATA.user.name.split(" ")[0],
      feature: feature,
      recommendation: recommendation,
      decision: decision,
      reason: reason,
      before: beforeValue,
      after: afterValue,
      status: status || "success"
    };
    store.state.auditLogs.unshift(log);
    saveState();
    return log;
  }

  function recalcStats() {
    var notifications = store.state.notifications.filter(function (item) {
      return item.status !== "done";
    });
    store.state.stats.notifications = notifications.length;
    store.state.stats.securityRisks = store.state.securityAlerts.filter(function (alert) {
      return alert.status === "open" && (alert.severity === "Critical" || alert.severity === "High");
    }).length;
    store.state.stats.overloadedMembers = store.state.members.filter(function (member) {
      return member.workloadStatus === "Berlebihan";
    }).length;
  }

  function setPage(pageId) {
    store.state.currentPage = pageId;
    saveState();
  }

  function setTheme(theme) {
    var before = store.state.theme;
    store.state.theme = theme;
    store.state.settings.theme = theme;
    saveState();
    addAuditLog("Settings", "Ubah tema", "adjusted", "Pengguna mengganti mode tampilan.", before, theme, "success");
  }

  function updateSettings(patch) {
    var before = JSON.stringify(store.state.settings);
    Object.keys(patch).forEach(function (key) {
      store.state.settings[key] = patch[key];
    });
    if (Object.prototype.hasOwnProperty.call(patch, "theme")) {
      store.state.theme = patch.theme;
    }
    saveState();
    addAuditLog("Settings", "Perbarui preferensi", "adjusted", "Pengaturan prototype diubah.", before, JSON.stringify(store.state.settings), "success");
  }

  function finishOnboarding() {
    store.state.onboarding.complete = true;
    store.state.onboarding.connected = true;
    store.state.currentPage = "overview";
    store.state.repository.fullName = store.state.onboarding.repository;
    store.state.settings.activeRepository = store.state.onboarding.repository;
    saveState();
    addAuditLog("Onboarding", "Masuk dashboard", "accepted", "Onboarding simulasi selesai.", "Belum terhubung", store.state.onboarding.repository, "success");
  }

  function resetPrototype() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      window.GITEUI && window.GITEUI.showToast("Reset localStorage gagal. Periksa izin penyimpanan browser.", "danger");
    }
    store.state = makeInitialState();
    saveState();
  }

  function decideRecommendation(id, decision, note) {
    var recommendation = store.state.recommendations.find(function (item) {
      return item.id === id;
    });
    if (!recommendation) {
      return;
    }
    var before = recommendation.status;
    recommendation.status = decision;
    recommendation.note = note || "";
    addAuditLog("Recommendation", recommendation.title, decision, note || recommendation.reason, before, decision, "success");
    saveState();
  }

  function updateNotification(id, patch, reason) {
    var notification = store.state.notifications.find(function (item) {
      return item.id === id;
    });
    if (!notification) {
      return;
    }
    var before = JSON.stringify({ status: notification.status, priority: notification.priority, read: notification.read });
    Object.keys(patch).forEach(function (key) {
      notification[key] = patch[key];
    });
    recalcStats();
    addAuditLog("Priority Inbox", notification.title, "adjusted", reason || "Status notifikasi diubah.", before, JSON.stringify(patch), "success");
    saveState();
  }

  function bulkUpdateNotifications(ids, patch, reason) {
    ids.forEach(function (id) {
      var notification = store.state.notifications.find(function (item) {
        return item.id === id;
      });
      if (notification) {
        Object.keys(patch).forEach(function (key) {
          notification[key] = patch[key];
        });
      }
    });
    recalcStats();
    addAuditLog("Priority Inbox", "Bulk action notifikasi", "adjusted", reason || "Beberapa notifikasi diperbarui.", ids.join(", "), JSON.stringify(patch), "success");
    saveState();
  }

  function updateIssueItem(id, patch, reason) {
    var item = store.state.issues.concat(store.state.pullRequests).find(function (entry) {
      return entry.id === id;
    });
    if (!item) {
      return;
    }
    var before = JSON.stringify({ status: item.status, assignee: item.assignee, reviewer: item.reviewer });
    Object.keys(patch).forEach(function (key) {
      item[key] = patch[key];
    });
    addAuditLog("Issues & Pull Requests", item.type + " #" + item.number, "adjusted", reason || "Item proyek diperbarui.", before, JSON.stringify(patch), "success");
    saveState();
  }

  function assignReviewer(prId, reviewer) {
    var pr = store.state.pullRequests.find(function (item) {
      return item.id === prId;
    });
    if (!pr) {
      return;
    }
    var before = pr.reviewer;
    pr.reviewer = reviewer;
    addAuditLog("Reviewer Recommendation", "Assign reviewer PR #" + pr.number, "accepted", "Reviewer dipilih oleh pengguna.", before, reviewer, "success");
    saveState();
  }

  function applyWorkloadRedistribution() {
    var raka = store.state.members.find(function (member) {
      return member.name === "Raka";
    });
    var dinda = store.state.members.find(function (member) {
      return member.name === "Dinda";
    });
    var pr = store.state.pullRequests.find(function (item) {
      return item.id === "pr-145";
    });
    var before = "Reviewer PR #145: " + (pr ? pr.reviewer : "Raka") + ", Raka workload: " + (raka ? raka.workloadScore : "-");
    if (pr) {
      pr.reviewer = "Dinda";
      pr.reviewStatus = "Menunggu Dinda";
    }
    if (raka) {
      raka.activeReviews = Math.max(0, raka.activeReviews - 1);
      raka.workloadScore = 82;
      raka.workloadStatus = "Tinggi";
    }
    if (dinda) {
      dinda.activeReviews += 1;
      dinda.workloadScore = 56;
      dinda.workloadStatus = "Normal";
    }
    recalcStats();
    addAuditLog("Workload", "Alihkan review PR #145 ke Dinda", "accepted", "Dinda memahami file antarmuka dan beban lebih rendah.", before, "Reviewer PR #145: Dinda, Raka workload: 82", "success");
    saveState();
  }

  function analyzeComment(text) {
    var lower = text.toLowerCase();
    var risks = [];
    if (lower.indexOf("buruk") >= 0 || lower.indexOf("bodoh") >= 0) {
      risks.push("Nada agresif");
    }
    if (lower.indexOf("kamu") >= 0 && lower.indexOf("memahami") >= 0) {
      risks.push("Serangan terhadap kemampuan pribadi");
    }
    if (lower.indexOf("fungsi") < 0 && lower.indexOf("baris") < 0 && lower.indexOf("file") < 0) {
      risks.push("Tidak menjelaskan lokasi masalah");
    }
    if (risks.length > 0) {
      risks.push("Berpotensi memicu konflik");
    }
    return {
      score: risks.length ? Math.min(96, 55 + risks.length * 12) : 18,
      risks: risks,
      suggestion: store.state.comments.suggestion,
      status: risks.length ? "Perlu diperbaiki" : "Aman untuk dikirim"
    };
  }

  function updateSecurityAlert(id, status, reason) {
    var alert = store.state.securityAlerts.find(function (item) {
      return item.id === id;
    });
    if (!alert) {
      return;
    }
    var before = alert.status;
    alert.status = status;
    recalcStats();
    addAuditLog("Security Insight", alert.title, status, reason || alert.recommendation, before, status, "success");
    saveState();
  }

  function toggleGuidedStep(id) {
    var list = store.state.guided.completedSteps;
    var index = list.indexOf(id);
    if (index >= 0) {
      list.splice(index, 1);
    } else {
      list.push(id);
    }
    addAuditLog("Guided Contribution", "Checklist kontribusi", "adjusted", "Progress langkah kontribusi diperbarui.", "step", id, "success");
    saveState();
  }

  var store = {
    state: loadState(),
    save: saveState,
    setPage: setPage,
    setTheme: setTheme,
    updateSettings: updateSettings,
    finishOnboarding: finishOnboarding,
    resetPrototype: resetPrototype,
    addAuditLog: addAuditLog,
    decideRecommendation: decideRecommendation,
    updateNotification: updateNotification,
    bulkUpdateNotifications: bulkUpdateNotifications,
    updateIssueItem: updateIssueItem,
    assignReviewer: assignReviewer,
    applyWorkloadRedistribution: applyWorkloadRedistribution,
    analyzeComment: analyzeComment,
    updateSecurityAlert: updateSecurityAlert,
    toggleGuidedStep: toggleGuidedStep,
    recalcStats: recalcStats
  };

  window.GITEStore = store;
})(window);
