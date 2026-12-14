# Mandalart Progress Tracker: Dokumen Desain

Tanggal: 2026-12-14
Status: menunggu persetujuan akhir klien

## 1. Tujuan dan alasan

Web untuk melacak perkembangan diri dengan metode **Mandalart**. Strukturnya: 1 goal utama di tengah, 8 aspek di sekelilingnya, lalu tiap aspek dipecah jadi 8 aksi konkret (grid 9x9).

- **Pengguna pertama:** pemilik proyek sendiri. Dia ingin cara gampang untuk melihat dirinya berkembang.
- **Nanti:** dibuka untuk siapa saja yang ingin melacak perkembangan di aspek yang mereka tentukan sendiri.
- **Ukuran berkembang menurut klien:** dicatat dari record harian, dengan prinsip *progressive overload*. Contoh: belajar 10 menit, lama-lama terbiasa, naik jadi 15 menit.

## 2. Goals, non-goals, anti-goals

**Goals (v1)**
1. Menyusun satu Mandalart: goal, 8 aspek, sampai 64 aksi, dengan periode tertentu.
2. Mencatat progres harian per aksi dengan cepat.
3. Progressive overload: web menyarankan target naik atau turun, dan pengguna yang memutuskan.
4. Halaman utama berupa grid Mandalart yang warnanya mencerminkan konsistensi.
5. Grafik per aksi: target (garis tangga) vs realisasi.
6. Akhir periode: ringkasan, arsip, lalu mulai Mandalart baru (bisa menyalin yang lama).
7. Multi-user dari awal (login, data terisolasi per user).
8. Nyaman di HP dan bisa di-install (PWA).

**Non-goals (ditunda ke v2+)**
- Notifikasi atau pengingat.
- Fitur sosial: melihat Mandalart orang lain, follow, share publik.
- Mode offline penuh dengan sinkronisasi.
- Lebih dari satu Mandalart aktif sekaligus.
- Aplikasi native.

**Anti-goals (gagal walaupun secara teknis jalan)**
- Mencatat hari ini butuh lebih dari sekitar 30 detik untuk ±20 aksi.
- Target dinaikkan diam-diam tanpa persetujuan pengguna.
- Nada UX yang menghakimi atau bikin merasa bersalah saat gagal (tidak ada merah-merah "GAGAL").
- Tampilan generik ala template AI.

## 3. Batasan

- **Kode yang sudah ada:** `D:\arik-react\mandalart` berisi template **Vite 8 + React 19 (JavaScript)** yang masih kosong. Proyek dibangun di atas ini.
- **Biaya:** gratis. Pakai Supabase free tier dan Vercel Hobby.
- **Deploy ke Vercel:** dikerjakan belakangan, tapi struktur proyek harus siap (env vars, SPA rewrite).
- **Bahasa UI:** Bahasa Indonesia.
- **Zona waktu default:** Asia/Jakarta, bisa diubah per user.

## 4. Pendekatan yang dipertimbangkan

| | Pendekatan | Trade-off | Status |
|---|---|---|---|
| A | **React + Supabase** (Postgres + Auth + Row Level Security) | Cepat, gratis, login aman siap pakai, multi-user. Bergantung pada Supabase; free tier di-pause kalau 1 minggu tidak aktif. | **Dipilih** |
| B | Next.js + Prisma + Neon + Auth.js | Kontrol penuh, tapi auth dan keamanan lebih banyak kerja manual. | Ditolak: tidak sebanding untuk app personal |
| C | Tanpa backend (data di browser) | Paling cepat, tapi data terkunci di satu browser. | Ditolak: bertentangan dengan pemakaian harian lintas perangkat dan multi-user |

Klien memilih A. **Catatan builder (keputusan Claude):** di diskusi, A disebut "Next.js + Supabase". Setelah folder kerja dicek, ternyata klien sudah menyiapkan template Vite + React. Karena itu A dijalankan sebagai **SPA Vite + React yang langsung bicara ke Supabase**, dengan keamanan data dijamin oleh RLS. Next.js tidak dibutuhkan untuk scope ini. Vercel tetap bisa men-deploy SPA Vite.

## 5. Keputusan "how" (diambil Claude, klien menyerahkan)

- **Bahasa:** JavaScript (mengikuti template). Logika domain diberi JSDoc.
- **Routing:** `react-router`.
- **Data:** `@supabase/supabase-js`. Server state pakai TanStack Query.
- **Styling:** Tailwind CSS v4.
- **Grafik:** Recharts (step line).
- **Animasi:** Motion (`motion/react`).
- **Test:** Vitest, untuk logika domain (§8).
- **PWA:** `vite-plugin-pwa`: manifest dan installable. Offline tidak diwajibkan.
- **Desain visual:** arah visual ditentukan builder memakai skill `ui-ux-pro-max` dan `impeccable` (lihat §11).

## 6. Model data (Supabase / Postgres)

Semua tabel punya RLS: user hanya bisa membaca dan menulis baris miliknya sendiri, ditelusuri lewat `user_id` atau lewat induknya.

```
profiles      id (= auth.users.id) PK, display_name, timezone text default 'Asia/Jakarta', created_at

mandalarts    id PK, user_id FK, goal text, period_start date, period_end date,
              status text check in ('active','archived'), created_at, archived_at
              -- partial unique index: satu 'active' per user_id

aspects       id PK, mandalart_id FK, position int 0..7, title text
              -- unique (mandalart_id, position)

actions       id PK, aspect_id FK, position int 0..7, title text,
              type text check in ('numeric','boolean','milestone'),
              unit text null            -- 'menit', 'km', 'halaman', ... (numeric saja)
              current_target numeric null  -- numeric saja
              completed_at timestamptz null -- milestone saja
              removed_at timestamptz null   -- soft delete
              created_at
              -- unique (aspect_id, position) WHERE removed_at IS NULL

target_history id PK, action_id FK, target numeric, effective_from date,
              reason text check in ('initial','manual','suggest_up','suggest_down')

logs          id PK, action_id FK, log_date date, value numeric null, done boolean null, created_at, updated_at
              -- unique (action_id, log_date)

suggestions   id PK, action_id FK, kind text ('up','down'), from_target, to_target,
              created_at, resolved text null check in ('accepted','dismissed'), resolved_at
```

Aturan:
- Slot boleh kosong. Mandalart sah walaupun belum semua 64 aksi terisi. Aspek juga boleh belum diisi.
- **Hapus aksi = soft delete** (`removed_at`). Log dan riwayatnya tetap ada dan tetap tampil di arsip. Slotnya bisa diisi aksi baru.
- Mengubah tipe aksi yang sudah punya log tidak diizinkan. Pengguna harus hapus aksi itu lalu bikin aksi baru.
- `log_date` dihitung dari `profiles.timezone`, bukan UTC.

## 7. Layar dan alur

**7.1 Login:** email magic link dan Google OAuth (Supabase Auth). Setelah login pertama, profil dibuat otomatis.
- **v1 = tertutup (keputusan klien).** Hanya pemilik dan teman yang diundang. Pendaftaran publik dimatikan di Supabase (*Allow new users to sign up* = off). User baru masuk lewat **Invite user** dari dashboard Supabase. Email bawaan Supabase cukup untuk v1.
- Halaman login tetap ada untuk semua orang. Kalau email belum diundang, tampil pesan ramah: "Web ini masih tertutup, minta undangan ke pemilik".
- Membuka untuk publik (SMTP sendiri, verifikasi Google OAuth, kebijakan privasi, anti-spam pendaftaran) masuk **v2**. Arsitektur tidak perlu diubah untuk itu.

**7.2 Bikin Mandalart (wizard), dipakai saat belum ada Mandalart aktif**
1. Tulis goal.
2. Pilih periode: 3 bulan / 6 bulan / 1 tahun (default) / custom. Tanggal mulai default hari ini.
3. Isi 8 aspek. Boleh sebagian dulu.
4. Isi aksi per aspek. Tiap aksi diisi judul, tipe (default **numeric**), lalu satuan + target awal kalau numeric. Boleh dilewati dan diisi nanti dari grid.

**7.3 Beranda = grid Mandalart**
- **Desktop/tablet (≥768px):** grid 9x9 penuh. Blok tengah 3x3 berisi goal + 8 aspek. 8 blok luar masing-masing berisi aspek di tengah + 8 aksi.
- **HP (<768px):** tampil 3x3 inti (goal + 8 aspek). Tap aspek untuk zoom ke 3x3 aspek itu dengan transisi animasi. Ada tombol kembali.
- Warna tiap sel menunjukkan konsistensi (§8.2). Sel kosong ditandai jelas sebagai "tambah aksi".
- Klik/tap aksi membuka **Detail Aksi** (7.5). Klik aspek (di desktop) membuka **Ringkasan Aspek** (8 aksi + rata-rata).
- Header: nama goal, sisa hari periode, streak (§8.3).
- Tombol **"Catat hari ini"** selalu terlihat (sticky/FAB).
- Kalau ada saran overload yang menunggu, tampil badge di sel aksinya dan ringkasan di atas grid.

**7.4 Catat hari ini**
- Daftar semua aksi aktif, dikelompokkan per aspek, urut sesuai posisi.
- Numeric: input angka dengan tombol +/- (langkah 1 dan 5) dan target ditampilkan di sebelahnya.
- Boolean: satu tap toggle. Milestone: tombol "Selesai" (dengan konfirmasi, bisa di-undo).
- Simpan otomatis per perubahan (optimistic update), tanpa tombol simpan besar.
- Pemilih tanggal: hari ini plus **6 hari ke belakang** boleh diedit. Lebih lama dari itu read-only.
- Milestone yang sudah selesai disembunyikan dari daftar harian.
- Ringkasan di bawah: "x dari y aksi tercapai hari ini".

**7.5 Detail Aksi**
- Grafik step line: target dari `target_history` vs titik realisasi harian. Rentang 30 hari default, bisa diganti ke seluruh periode.
- Statistik: konsistensi 7 hari, 30 hari, target awal → target sekarang (+%).
- Aksi: ubah target manual (dicatat `reason='manual'`), ubah judul/satuan, hapus.
- Saran overload yang menunggu tampil di sini dengan tombol **Naikin / Nanti**.

**7.6 Akhir periode dan arsip**
- Kalau hari ini > `period_end`, Mandalart masuk mode "selesai": grid read-only dan tampil **Ringkasan Periode**: aspek dengan konsistensi tertinggi/terendah, aksi dengan kenaikan target terbesar (%), total hari mencatat, streak terpanjang.
- Tombol **"Arsipkan & mulai baru"**: status jadi `archived`, lalu wizard terbuka dengan opsi **salin struktur** (goal, aspek, aksi, target terakhir sebagai target awal) atau mulai kosong.
- Pengguna juga boleh mengarsip lebih awal (dengan konfirmasi).
- Halaman **Arsip**: daftar Mandalart lama. Membuka satu menampilkan grid + ringkasan, read-only.

**7.7 Pengaturan:** nama, zona waktu, logout, hapus akun (menghapus semua data, dengan konfirmasi ketik ulang).

## 8. Logika domain (wajib diuji unit)

Semua fungsi berupa fungsi murni di `src/domain/`, menerima data dan "hari ini" sebagai parameter.

**8.1 Tercapai per hari**
- numeric: `value >= target yang berlaku pada tanggal itu` (dari `target_history`). Aksi numeric **wajib** punya target. Di wizard, aksi boleh dilewati seluruhnya, tapi kalau tipe numeric dipilih, target harus diisi. *(Keputusan Claude.)*
- boolean: `done === true`.
- Hari tanpa log = tidak tercapai, **kecuali hari ini**. *(Keputusan Claude, supaya pagi hari tidak terasa "gagal".)*
- **Hari ini** dihitung hanya kalau sudah tercapai. Kalau belum, hari ini dianggap "belum selesai" dan tidak masuk penyebut. Begitu tercapai, baru dihitung.
- Hari sebelum aksi dibuat tidak dihitung.

**8.2 Konsistensi dan warna sel**
- Aksi numeric/boolean: `hari tercapai / hari terhitung` dalam 7 hari terakhir (termasuk hari ini). Hari terhitung adalah hari sejak aksi dibuat, maksimal 7.
- Milestone: 100% kalau selesai, kalau belum 0% dan diberi gaya "belum" yang netral (bukan "gagal").
- Aspek: rata-rata konsistensi aksi aktifnya. Goal: rata-rata aspek yang berisi.
- 5 level warna: tidak ada data / 1–39% / 40–69% / 70–89% / ≥90%. Warna spesifik ditentukan desain.
- Semua fungsi konsistensi menerima rentang tanggal `(from, to)`. Grid aktif memakai 7 hari terakhir. **Ringkasan periode dan grid arsip** memakai seluruh periode: dari `max(period_start, tanggal aksi dibuat)` sampai `min(period_end, tanggal arsip)`. *(Keputusan Claude.)*

**8.3 Streak:** jumlah hari berturut-turut, berakhir hari ini atau kemarin, yang punya minimal satu log bernilai (numeric > 0, boolean true, atau milestone selesai di hari itu).

**8.4 Progressive overload (numeric saja)**
- Saran hanya dievaluasi atas **hari yang sudah lewat** (7 hari terakhir **tidak termasuk hari ini**). *(Keputusan Claude.)*
- **Saran naik:** tercapai di ≥5 dari 7 hari lewat terakhir, aksi berumur ≥7 hari, target tidak berubah dalam 7 hari terakhir, dan tidak ada saran yang di-dismiss untuk aksi ini dalam 7 hari terakhir.
  - Langkah "ramah": 0.5 untuk target <10, 1 untuk 10–<20, 5 untuk 20–100, 10 untuk >100. Target boleh desimal (misal 2.5 km).
  - Target baru: `target × 1.15` dibulatkan ke atas ke kelipatan langkah. Hasilnya dijepit: minimal `target + 1 langkah`, maksimal `target × 1.25` dibulatkan ke bawah ke kelipatan langkah. Kalau batas maksimal ≤ target (target sangat kecil), **batas minimal yang menang** (+1 langkah). Contoh: 2 → 2.5, 10 → 12, 12 → 14, 20 → 25. *(Keputusan Claude.)*
- **Saran turun:** tidak tercapai 3 hari lewat berturut-turut (termasuk hari tanpa log), aksi berumur ≥7 hari, plus syarat jeda yang sama. Target baru: `target × 0.85` dibulatkan ke bawah ke kelipatan langkah, maksimal `target − 1 langkah`. **Tidak ada saran turun** kalau hasilnya < 1 langkah terkecil (0.5). Nada pesannya mendukung, misalnya "Biar kebiasaannya nggak putus, turunin dikit dulu?".
- Saran dievaluasi saat aplikasi dibuka atau setelah log disimpan, dan disimpan di `suggestions`. Maksimal satu saran pending per aksi.
- **Naikin/Turunin** mengubah `current_target` dan menambah `target_history` dengan `effective_from = besok`. Hari ini tetap dinilai dengan target lama. **Nanti** berarti `dismissed`.
- Target **tidak pernah** berubah tanpa aksi pengguna.

## 9. Keamanan dan data

- RLS di semua tabel. Tidak ada service key di frontend. Hanya `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
- Skema dan policy disimpan sebagai file migrasi SQL di repo (`supabase/migrations/`), supaya bisa diulang di project Supabase baru.
- Hapus akun lewat Supabase Edge Function atau RPC `security definer` yang menghapus data user lalu akun auth-nya.

## 10. Deploy (nanti)

- `vercel.json` dengan rewrite semua path ke `index.html` (SPA).
- README berisi langkah: bikin project Supabase, jalankan migrasi, isi env, `npm run dev`, deploy Vercel.

## 11. Arahan desain visual

**Permintaan klien:** pakai *semua* skill/plugin desain yang tersedia supaya interaksi dan pengalaman pakainya enak. Desain **tidak boleh "AI slop"** dan harus terasa profesional dan matang (advanced). Ini syarat selesai, bukan opsional.

Definisi "bukan AI slop" untuk proyek ini: tidak ada gradient ungu-biru generik, tidak ada kartu seragam dengan ikon emoji, tidak ada font default sistem atau Inter tanpa alasan, tidak ada glassmorphism tanpa fungsi, dan tidak ada copy pemasaran kosong. Grid Mandalart harus jadi identitas visual yang khas dan dirancang dengan sengaja.

Urutan pemakaian skill:
1. **Arah & sistem:** `ui-ux-pro-max` (gaya, palet, pasangan font, pedoman UX), `impeccable shape` + `impeccable document` (tulis `DESIGN.md`), `design-system` (token primitif → semantik → komponen), `frontend-design`, dan `design-taste-frontend` kalau tersedia di lingkungan builder.
2. **Komponen:** `ui-styling` (Tailwind + shadcn/ui sebagai dasar aksesibel), `emil-design-eng` (detail interaksi: press state, hover, tooltip, popover origin), `pick-ui-library` bila perlu.
3. **Gerak:** `animate`, `choreograph` (zoom grid 3x3 ↔ 9x9, stagger sel), `gestures` (swipe antar aspek di HP), `interrupt-ui`, `animation-performance`, `apple-design` (rasa fisik dan spring), `ask-sonner` untuk toast. Hormati `prefers-reduced-motion`.
4. **HP:** `mobile-native` (PWA, safe area, input tidak zoom, tap cepat).
5. **Kualitas sebelum selesai:** `impeccable critique` + `audit` + `polish` + `harden`, `design:accessibility-review` (WCAG AA), `break-ui` (data ekstrem), `fix-layout-shift`, `review-animations` / `remove-animations` (buang gerak yang tidak perlu), `design:ux-copy` (microcopy Bahasa Indonesia).

Skill bisa dijalankan builder lewat Claude Code / OpenCode, atau dipanggil di chat ini.

- Pakai `ui-ux-pro-max` untuk memilih gaya, palet, dan tipografi yang cocok untuk app "self-improvement / habit" personal. Pakai `impeccable` untuk `critique` + `polish` + `audit` sebelum dianggap selesai.
- Mode yang dipakai: **Operate** (dipakai tiap hari), jadi presisi dan tenang, tapi grid Mandalart boleh jadi momen visual yang khas.
- Animasi seperlunya (`animate`, `choreograph`): zoom aspek di HP, umpan balik saat target tercapai. Hormati `prefers-reduced-motion`.
- Cek HP dengan `mobile-native` dan stress-test dengan `break-ui` (judul aksi panjang, 64 slot kosong, angka besar).
- Dukungan dark mode: diserahkan ke builder.

## 12. Yang diserahkan ke builder

- Struktur folder detail, nama komponen, dan pemecahan state.
- Pilihan komponen UI (shadcn/ui atau buatan sendiri).
- Detail validasi form dan pesan error (tetap Bahasa Indonesia, nada ramah).
- Urutan pengerjaan, selama logika domain §8 punya test sebelum UI bergantung padanya.
