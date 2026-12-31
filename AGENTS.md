# AGENTS.md — proyek viry.coaching

Aturan kerja untuk agen yang mengerjakan website **viry.coaching** (Batam Personal Trainer, APKI Certified).

## Lokasi & repo
- Workspace proyek: `D:\viry.coaching` (Windows). Jangan mengubah file di luar folder ini untuk urusan proyek.
- Repo GitHub: https://github.com/jhontitor123/viry.coaching — branch `main`, status **public**.
- Repo harus tetap public: GitHub Pages di plan Free tidak jalan untuk repo private.
- Sosial: Instagram https://www.instagram.com/viry.coaching/ — riset konten memakai data publik saja, tanpa login.

## Hosting
- **Hosting utama:** Firebase Hosting, hostname **https://virycoaching.web.app**
  - Project Firebase: `core-keeper-save` (project milik user, juga dipakai corekeeper).
  - Hosting site: `virycoaching` (site terpisah / `USER_SITE`), diatur lewat target `viry` di `.firebaserc` dan `firebase.json`.
  - Deploy hanya dengan perintah ini (jalankan dari `D:\viry.coaching`):
    ```powershell
    firebase deploy --only hosting:viry --project core-keeper-save
    ```
    atau `firebase deploy --only hosting --project core-keeper-save` (karena `firebase.json` hanya berisi target `viry`).
- **ATURAN KERAS Firebase:**
  - Jangan pernah deploy ke site default `core-keeper-save` / `core-keeper-save.web.app`; itu milik corekeeper dan tidak boleh tertimpa.
  - Jangan mengubah data, rules, atau resource Firebase lain milik corekeeper (Firestore, Realtime Database, functions, dsb.).
  - Jangan membuat Firebase project baru untuk viry.coaching (project terpisah `viry-coaching` sudah dihapus/pending deletion).
  - Jangan menampilkan/menulis token atau kredensial Firebase di chat, file, atau repo.
- **Mirror:** GitHub Pages — https://jhontitor123.github.io/viry.coaching/ (branch `main`, root, ada `.nojekyll`).

## Alur kerja
- Source of truth: repo GitHub; clone lokal ada di `D:\viry.coaching`.
- Setelah mengubah file: verifikasi dengan membaca ulang file tersebut (`read`), lalu `git status --short` dan laporkan semua barisnya.
- Setelah perubahan selesai: commit ke `main`, push ke `origin`, lalu deploy Firebase bila perubahan perlu tayang.
- Sebelum menandai selesai, cek URL https://virycoaching.web.app (HTTP 200) dan pastikan https://core-keeper-save.web.app tetap aman (HTTP 200).
- Jika ragu soal hosting, jangan menebak: cek `firebase.json`, `.firebaserc`, dan status project via CLI/API sebelum bertindak.

## Teknologi
- Website statis: HTML + CSS + JS vanilla, self-contained di `index.html` (tanpa framework/CDN script kecuali diminta).
- File penting: `index.html`, `firebase.json`, `.firebaserc`, `.gitignore`, `.nojekyll`, `README.md`.
