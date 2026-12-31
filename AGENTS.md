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

## Delegasi (WAJIB)
- **Semua urusan coding** (menulis/mengubah `index.html`, CSS, JS, konfigurasi, debug, test, deploy) untuk proyek ini dikerjakan oleh agen AI **`viry code agent`** — id `agent-693209d0-9ea4-443e-957b-973deb52d5f0`.
- **Semua image generation** (membuat/mengedit gambar atau aset visual untuk website ini) juga lewat **`viry code agent`**.
- Agen `viry.coaching` berperan sebagai orkestrator/desainer: menyusun brief, arah desain, dan QA — lalu mendelegasikan eksekusi kode & gambar ke `viry code agent` (mis. via `openbot.delegate_task` / `openbot.send_message`), bukan mengerjakannya sendiri.
- Panggil `viry code agent` hanya dengan instruksi yang jelas dan konteks mandiri (path `D:\viry.coaching`, aturan di file ini, target perubahan, dan ekspektasi verifikasi).

## Alur kerja
- Source of truth: repo GitHub; clone lokal ada di `D:\viry.coaching`.
- Setelah mengubah file: verifikasi dengan membaca ulang file tersebut (`read`), lalu `git status --short` dan laporkan semua barisnya.
- Setelah perubahan selesai dan QA lolos: WAJIB tampilkan SATU kartu tombol OpenBot (`openbot.ask_ui`) dengan TIGA tombol terpisah yang terlihat sekaligus: **Commit**, **Push**, dan **Deploy** — bukan hanya salah satu tombol, bukan digabung, dan bukan hanya teks.
  - `Commit`: `git add` + commit perubahan proyek ke `main`.
  - `Push`: commit bila perlu, lalu `git push origin main`.
  - `Deploy`: commit + push, lalu `npm.cmd run build:firebase` dan `firebase deploy --only hosting:viry --project core-keeper-save`; jangan pernah deploy ke site default `core-keeper-save`.
  - Tanpa klik pemilik, jangan commit, push, atau deploy.
- Sebelum menandai **deploy** selesai, cek URL https://virycoaching.web.app (HTTP 200) dan pastikan https://core-keeper-save.web.app tetap aman (HTTP 200).
- Jika ragu soal hosting, jangan menebak: cek `firebase.json`, `.firebaserc`, dan status project via CLI/API sebelum bertindak.

## Teknologi
- Website statis: HTML + CSS + JS vanilla, self-contained di `index.html` (tanpa framework/CDN script kecuali diminta).
- File penting: `index.html`, `firebase.json`, `.firebaserc`, `.gitignore`, `.nojekyll`, `README.md`.
