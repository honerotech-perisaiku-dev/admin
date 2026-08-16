# Admin — Perisaiku Talenta (Slicing dari Figma)

Slicing flow **Registration + Login** dari Figma **"Admin - Perisaiku Talenta"** (file `daxyrFBqT5qamFvORF7CwT`) ke **Vue 3** — termasuk **behavior & validasi sesuai spec desainer** (Note for Engineer + tabel Step behavior).

## Halaman selesai
| Route preview | Halaman | Node Figma |
|---|---|---|
| `#/register/1` | Register Step 1 — Akun & Keamanan | `12:5` |
| `#/register/2` | Register Step 2 — Data Perusahaan | `15:105` |
| `#/register/3` | Register Step 3 — Upload Dokumen Legal (+ modal hasil) | `15:237` |
| `#/register/4` | Status — Akun Sedang Diverifikasi | `18:1036` |
| `#/login` | Login — Selamat datang kembali | `30:364` |
| `#/result/success` · `#/result/failed` | Kartu hasil verifikasi | `30:174` · `30:293` |
| `#/dashboard` · `#/dashboard/empty` | Employer Dashboard (terisi & kosong — satu halaman, ditentukan data) | `72:840` · `53:367` |
| `#/lowongan` · `#/lowongan/empty` | Daftar Lowongan (tabel, filter, sort, aksi per status, sticky STATUS+AKSI, modal hapus) | `95:1857` · `79:327` |
| `#/lowongan/tambah` | Buat Lowongan Baru (form 3 seksi, RTE, skill tags, metode lamaran kondisional, modal keluar, toast) | `101:651` |
| `#/lowongan/edit` · `#/lowongan/edit-draft` | Edit Lowongan (Diterbitkan: Job ID non-editable + draft disabled; Draf: seperti Add) | `136:12486` · `136:12732` |
| `#/lowongan/detail` | Detail Lowongan (statistik cepat, pelamar terbaru, hapus/duplicate/edit) | `97:397` |
| `#/pipeline` | ATS — pilih lowongan (search, panel Filter + chips "Filter Aktif", empty state; hanya job non-draft) | `149:16116` · `152:18475` · `152:17740` |
| `#/pipeline/detail` | ATS — kanban 6 kolom (drag & drop antar tahap + modal konfirmasi, hover-checkbox → **Bulk Action Bar** Pindah Tahap/Tolak/Download CV, modal pindah massal, chip jadwal + **Gabung**, tombol **Set Jadwal** → modal Jadwalkan Interview EMP-07) | `152:19640` · `168:1677+` · `194:5911` · `190:4296` · `202:8836` · `320:5209` |
| (popup di atas kanban) | Profil Kandidat — **POPUP** overlay 30% (klik kartu kanban; dropdown tahap, aksi per tahap — non-INTERVIEW: Download CV primer, tab Detail/Activity Log, Catatan Internal) | `293:1457` · `330:1882` · `330:1406` |
| `#/settings/akun` | Profil Saya EMP-05 (view/edit, upload avatar via modal "Atur Gambar" crop+zoom, toast) — dibuka dari **profile-menu avatar TopBar** | `361:3839` · `361:3922` · `361:4014` · `361:4034` |
| `#/settings/perusahaan` | Profil Perusahaan EMP-05 (hero + verified, tentang, dokumen, galeri foto kantor grid; edit: identitas + logo + deskripsi + kelola foto drag-drop urutan, toast sukses/gagal) | `376:7123` · `361:5099` · `361:5490` · `408:5816` |

## Behavior yang diimplement (dari spec desainer di Figma)
- **Validasi Step 1** (tabel `117:1237`): nama PIC (wajib/min 3/tanpa angka-simbol), email perusahaan (wajib/format/bukan Gmail-Yahoo), password (wajib/min 8/kapital+kecil+angka), konfirmasi (wajib/sama), telepon (wajib/format/min 10 digit) — **pesan error persis**.
- **Validasi Step 2** (tabel `117:2492`): nama perusahaan, deskripsi ≤100, industri/ukuran/kota wajib, URL website.
- **Password strength** (Note for Engineer `117:373` + indikator `16:483`): skor 0–4 (panjang≥8, kapital, angka, simbol) → 1=**Lemah** (merah `#f83a1e`), 2=**Cukup** (kuning `#ffb40f`), 3=**Kuat** / 4=**Sangat Kuat** (hijau `#6acd75`).
- Upload dropzone (klik + drag-drop, PDF/PNG/JPEG ≤5 MB), checkbox S&K, modal Success/Failed.
- **Dashboard (8 Note for Engineer):** Waktu Hiring = `AVG(tanggal_hired − tanggal_applied)` HANYA kandidat status final Hired; Lowongan Populer = count pelamar per lowongan (filter Published, sort desc, **top 5** — diimplement di komponen); Pelamar Terbaru = lintas semua lowongan, sort desc tanggal melamar, **limit 10 scrollable, TANPA filter status**; klik kartu/baris → navigasi **sudah tersambung**: Post Job → `#/lowongan/tambah`, kartu lowongan → `#/lowongan`, Lowongan Populer → kanban `#/pipeline/detail` (per job), baris Pelamar Terbaru & Wawancara → `#/pipeline/kandidat`, funnel/Total Pelamar → `#/pipeline` (sementara, sampai List Kandidat di-slicing).
- **Empty state**: satu halaman, ditentukan dari data (stat 0 abu-abu, funnel bar 3px abu, kartu empty inbox/calendar) — sesuai frame empty state Figma.
- **ATS (3 Note for Engineer):** Pipeline hanya menampilkan job **non-draft** (`152:17734`); checkbox subtle muncul saat **hover kartu** di kanan-atas (`199:8809`); multi-select memunculkan **Bulk Action Bar** dengan 3 aksi: Pindah tahap, Tolak, Download CV (`199:8816`). Wiring API: pindah tahap `PATCH /applications/:id/status` (+ bulk `/applications/status`), stats kolom `GET /jobs/:id/applications/stats`, jadwal `POST /employer/interviews` (wajib tahap INTERVIEW, maks 90 menit), CV `GET /applications/:id/cv`, catatan `GET/POST /applications/:id/notes`.

## Struktur
```
src/
  assets/            → SVG/PNG dari Figma + tokens.css (design tokens)
  validators.js      → aturan validasi + checkStrength (sesuai spec Figma)
  components/        → TextField, SelectField, TextareaField, PillButton, StatusCard, RegisterSidebar
  pages/             → RegisterStep1..4, LoginPage (+ register-shared.css)
  App.vue            → hash-router preview sederhana (ganti vue-router di project utama)
```

## Jalankan
```bash
npm install
npm run dev      # buka http://localhost:5173
```

## Integrasi ke project Vue utama
1. Copy `src/components/`, `src/pages/`, `src/assets/`, `src/validators.js`.
2. Import `assets/tokens.css` sekali di entry.
3. Daftarkan pages sebagai route vue-router (ganti hash-router App.vue).
4. Sambungkan `onSubmit`/emit `next|done|login` ke API & router asli.

## Catatan fidelity & keputusan engineering
- **WAJIB dipertahankan:** `box-sizing: border-box` global & **`@fontsource/dm-sans` v4** (DM Sans versi lama = yang dipakai desainer; versi Google Fonts terbaru ~10% lebih lebar → wrap teks beda).
- Teks tombol Step 2 di Figma "Lanjut ke Data Perusahaan" adalah **typo desain** (step berikutnya = Dokumen Legal) → dikode "Lanjut ke Dokumen Legal". Konfirmasi ke desainer.
- Progress bar dibuat **dinamis per langkah** (33% / 66% / 100% via CSS var `--progress` + transisi) — di Figma digambar statis 104px; dinamis atas konfirmasi user.
- Opsi dropdown (industri/ukuran/kota) tidak ada di Figma → diisi opsi wajar; sesuaikan dengan data backend.
- Desain hanya 1440×900 (desktop): sidebar/hero disembunyikan <900px — pragmatis, belum ada desain mobile.
- Screenshot verifikasi 1440×900: `preview-*.png`.

## 🔌 Integrasi API (beta)
- Base: `https://beta-api-talenta.honerotech.com` via **proxy Vite** (`/api` — mengatasi CORS; header origin di-strip). Produksi: minta backend whitelist origin FE atau pakai reverse-proxy serupa.
- Client: `src/lib/api.js` — Bearer + auto-refresh 401 (token rotasi), envelope `{data, meta}`, error `{code, message}`, cache refdata, peta label enum ↔ desain (DRAFT/PUBLISHED/CLOSED ↔ Draf/Diterbitkan/Tutup, WFO/WFH/HYBRID ↔ On-site/Remote/Hybrid, dst).
- Ter-wire: Login, Register 1–4 (auth → company → dokumen → status verifikasi), Dashboard, Lowongan (list server-side + duplicate/close), Add/Edit Job (+ publish, skills autocomplete `GET /skills?q=`), Detail. Fallback data demo bila offline/belum login.
- ⚠️ "Hapus Lowongan" dipetakan ke `POST :id/close` (API tidak punya DELETE). `pause` tersedia di client (tidak ada di desain).
