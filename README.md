# GIT-E - Git Easy

GIT-E adalah prototype aplikasi web interaktif untuk membantu pengguna GitHub mengelola kolaborasi tim, prioritas pekerjaan, komunikasi review, onboarding anggota baru, workload, audit keputusan, dan risiko keamanan repository.

Prototype ini dibuat untuk kebutuhan presentasi UI/UX dan sistem CSCW. GIT-E bukan pengganti GitHub. Semua data, analisis AI, security alert, rekomendasi reviewer, dan audit log adalah simulasi lokal.

## Fitur utama

- Onboarding simulasi untuk memilih organisasi, repository, peran, dan tingkat pengalaman.
- Dashboard Overview dengan statistik proyek, action center, dan explainable recommendation.
- Smart Priority Inbox dengan pencarian, filter, sorting, fokus mode, snooze, bulk action, dan counter notifikasi.
- Issues & Pull Requests dengan List View, Kanban View, assign anggota, assign reviewer, update status, detail prioritas, dan drag and drop.
- Workload Balance dengan gauge, workload bar, rekomendasi redistribusi reviewer, dan audit log.
- SafeComment untuk menganalisis nada komentar serta mengganti komentar dengan saran profesional.
- Guided Contribution untuk pengguna pemula, termasuk checklist, command Git, tooltip, validasi branch, dan validasi commit message.
- Collaboration Health, Security Insight, Audit Log, Settings, light mode, dark mode, high contrast, reduced motion, dan reset data.

## Struktur folder

```text
git-e-prototype/
  index.html
  css/
    tokens.css
    base.css
    layout.css
    components.css
    pages.css
    responsive.css
  js/
    data.js
    state.js
    app.js
    navigation.js
    dashboard.js
    priority-inbox.js
    issues-pr.js
    workload.js
    safe-comment.js
    guided-mode.js
    health.js
    security.js
    audit-log.js
    settings.js
    interactions.js
  assets/
    icons/
    illustrations/
  README.md
```

## Cara menjalankan

```text
1. Ekstrak folder.
2. Buka folder git-e-prototype.
3. Klik dua kali file index.html.
4. Prototype akan terbuka di browser.
```

Tidak perlu terminal, npm, localhost, backend, database, bundler, atau koneksi internet. Entry point satu-satunya adalah `index.html`, dan seluruh path menggunakan path relatif.

## Batasan prototype

- Tidak memakai API GitHub asli.
- Tidak memakai AI asli.
- Tidak mengirim komentar, mengubah repository, atau melakukan autentikasi nyata.
- Data hanya tersimpan di localStorage browser.
- Security insight adalah konteks simulasi, bukan pemindaian keamanan nyata.

## Browser yang disarankan

Gunakan versi modern Google Chrome, Microsoft Edge, atau Mozilla Firefox.
