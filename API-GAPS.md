# Laporan Gap API vs Desain Figma — Perisaiku Talenta (Admin/Employer)

> Acuan: desain Figma "Admin - Perisaiku Talenta" (kiblat produk) vs Postman collection + API beta `beta-api-talenta.honerotech.com`.
> Disusun oleh tim FE saat integrasi, 19 Jul 2026. Item 🔴 = menghambat kesesuaian dengan desain; 🟡 = perlu konfirmasi/klarifikasi; ⚪ = info.

## 🔴 Perlu penambahan/perubahan BE

1. **Hapus Lowongan tidak ada di API.**
   Desain (EMP-03, node 303:3276 & modal 136:14305) punya aksi **"Hapus Lowongan"** dengan konfirmasi — ekspektasinya baris **hilang dari daftar**. API hanya punya `POST /employer/jobs/:id/close` (status jadi CLOSED dan **masih tampil** di list sebagai "Tutup").
   → Mohon sediakan `DELETE /employer/jobs/:id` (boleh soft-delete). Sementara FE memetakan Hapus → close.

2. **Kolom "DIBUAT OLEH" — tidak ada nama pembuat di response list jobs.**
   Desain tabel Lowongan (95:1857) punya kolom **DIBUAT OLEH** (nama member). `GET /employer/jobs` tidak mengembalikan nama/ID pembuat per baris (hanya ada query param `createdBy` untuk filter).
   → Mohon tambahkan `createdByName` (dan `createdById`) di setiap item response list.

3. **Sort server-side untuk tabel Lowongan.**
   Desain: kolom sortable **Posisi ID, Nama Posisi, Jumlah Pelamar** (header punya ikon sort). `GET /employer/jobs` tidak punya parameter sort (enum `jobSorts` LATEST/RELEVANT/SALARY tampaknya untuk pencarian publik).
   → Mohon dukung `sort=code|title|applicantCount` + `direction=asc|desc` (default: terbaru — sesuai note desainer 136:5212).

## 🟡 Perlu konfirmasi field/perilaku

4. **Dashboard — StatCard "Lowongan Belum Diproses" (72:908).**
   Field mana yang dimaksud? `GET /employer/dashboard` punya `applicants.newLast7Days` dan `funnel.APPLIED`. FE sementara memakai `newLast7Days`. Mohon konfirmasi definisi bisnisnya (dan sediakan field khusus bila beda).

5. **Field response "Pelamar Terbaru" & "Wawancara Mendatang" (dashboard).**
   Desain butuh per baris: **nama kandidat + FOTO (avatar)**, **peran yang dilamar**, tanggal, status; wawancara: nama, peran, **jam + tanggal**. Sample Postman berupa placeholder — mohon pastikan `GET /employer/applications` & `GET /employer/interviews` mengembalikan `talentName`, `talentAvatarUrl`, `jobTitle`, `appliedAt` / `scheduledAt`. (FE saat ini menebak nama field tsb.)

6. **Pencarian list jobs `q` — apakah mencakup Posisi ID?**
   Placeholder desain: *"Cari Nama Posisi atau Posisi ID"*. Mohon konfirmasi `q` juga match `code` (mis. "JOB-20").

7. **Job detail (`GET /employer/jobs/:id`) — perlu `applicantCount` & `hiredCount`.**
   Desain detail (97:397) menampilkan **Total Pelamar** & **Lulus Seleksi**. Sample detail tidak memuat kedua field itu (hanya ada di list). Mohon disertakan di detail juga.

8. **Filter tanggal (Tanggal Dibuat / Tanggal Tutup, range).**
   API sudah punya `createdFrom/To`, `deadlineFrom/To` ✔ — hanya konfirmasi format `date` = `YYYY-MM-DD`.

## ⚪ Info (keputusan FE, tidak butuh aksi BE)

9. **`pause` (PUBLISHED→DRAFT)** ada di API tapi tidak ada di desain — belum dipakai FE (tersedia di client bila desain menambah aksinya).
10. **`applicationStatuses` = OFFERED** (bukan OFFER) — FE sudah menyesuaikan; label desain "Ditawarkan".
11. **`verificationStatus` REVISION** tidak ada di desain (hanya sukses/ditolak) — FE menampilkan REVISION memakai kartu "Ditolak + Langkah Perbaikan" dengan `verificationNote`.
12. **PIC company** (`picEmail/picPhone` wajib di `POST /employer/company`) — form desain Step 2 tidak punya field itu; FE mengisi otomatis dari akun yang mendaftar (Step 1).
13. **CORS** — origin dev FE (localhost) ditolak; FE dev memakai proxy. Untuk staging/produksi mohon **whitelist origin FE** yang akan dipakai.

## ATS / Pipeline (EMP-04 & EMP-07) — ditambahkan saat slicing ATS

14. 🔴 **Hitungan per-tahap per lowongan di halaman Pipeline (149:16116).**
    Tiap baris job menampilkan `12 Melamar | 5 Penyaringan | 3 Wawancara | ...`. `GET /employer/jobs` tidak memuat hitungan per tahap; `GET /employer/jobs/:id/applications/stats` ada tapi per-job (N+1 bila dipanggil per baris).
    → Mohon embed `stageCounts` di item response list jobs, atau sediakan endpoint batch. Sementara FE menampilkan `applicantCount` di kolom "Melamar" dan 0 untuk sisanya.
15. 🟡 **Field item `GET /employer/jobs/:jobId/applications` untuk kartu kanban.**
    Kartu butuh: `talentName`, `talentAvatarUrl`, `talentPhone` (tombol WhatsApp), `appliedAt`, `score`, dan **jadwal interview** (`interviewId`, `interviewScheduledAt`) untuk chip "10 Jul · 14:00" + tombol **Gabung** di kolom Wawancara. Mohon konfirmasi nama field / sediakan bila belum ada.
16. 🟡 **Profil kandidat (330:1882) — kelengkapan `GET /employer/applications/:id`.**
    Desain menampilkan headline, email, telepon, pengalaman kerja, pendidikan, skill + sertifikasi, info pribadi (tgl lahir/gender/domisili), preferensi kerja + ekspektasi gaji, dan portofolio (GitHub/LinkedIn). Mohon pastikan detail application memuat profil talent selengkap itu (atau endpoint profil talent terpisah yang bisa diakses employer).
17. ⚪ **Sudah diverifikasi cocok:** `PATCH /applications/:id/status` (pindah tahap, dipakai drag & drop + dropdown tahap), `PATCH /applications/status` (bulk move dari Bulk Action Bar), `PATCH /applications/:id/score`, `GET/POST /applications/:id/notes` (Catatan Internal), `GET /applications/:id/history` (tab Activity Log), `GET /applications/:id/cv` (Download CV), `POST /employer/interviews` (modal Jadwalkan Interview — kandidat wajib di tahap INTERVIEW, durasi maks 90 menit).
18. ⚪ Kartu kanban varian menampilkan **"Created by {nama}"** — bila ini untuk kandidat hasil undangan (EMP-06), mohon sertakan `createdByName` di item applications.

## Profil Akun & Perusahaan (EMP-05) — ditambahkan saat slicing Company Profile

19. 🔴 **Tidak ada `PUT /users/me` untuk mengubah Nama Lengkap & Nomor Telepon.**
    Desain Profil Saya mode edit (361:3922) mengizinkan ubah nama & telepon, tapi API hanya punya `GET /users/me` dan `POST /users/me/avatar`. → Mohon sediakan `PUT /users/me` (fullName, phone). Sementara FE menyimpan lokal saja.
20. 🔴 **`PUT /employer/company/profile` tidak menerima `name` & `address`.**
    Desain edit Profil Perusahaan (361:5099) punya field **Nama perusahaan** (wajib) dan **Alamat lengkap**, tetapi PUT profile hanya menerima description/website/industryId/cityId/companySize (name/address hanya ada di `POST /employer/company` registrasi). → Mohon izinkan update name & address (atau konfirmasi memang terkunci pasca-verifikasi — jika terkunci, FE akan menonaktifkan field-nya).
21. 🟡 **Batas foto kantor: desain "3/6 foto" vs API "max 10".**
    Counter di desain (361:5239) menyiratkan maksimal 6; `POST /company/photos` menyebut maks 10. Mohon konfirmasi angka finalnya (FE sementara membatasi 6 sesuai desain).
22. ⚪ **Sudah diverifikasi cocok:** `POST /users/me/avatar` (≤2MB, auto 512×512 — pas dengan modal "Atur Gambar" crop persegi), `POST /company/logo`, `GET/POST/DELETE /company/photos` + `PUT /company/photos/order` (dipakai drag-and-drop urutan), `GET /company/documents` (kartu "Dokumen yang Sudah Diupload").
23. ⚪ Catatan copy desain (utk desainer, bukan BE): tombol avatar Profil Saya tertulis "Ganti **Logo**" (361:3989) — FE menulis "Ganti Foto"; tombol profil kandidat "Downloa CV" — FE menulis "Download CV".

---
*Semua enum lain sudah diverifikasi cocok via `GET /api/v1/meta/enums` (workTypes, employmentTypes, companySizes, applyMethods, jobStatuses, companyDocTypes).*
*Validasi BE (`VALIDATION_FAILED` + `details[{field,message}]`) sudah dipetakan FE per-field — format ini bagus, pertahankan.*
