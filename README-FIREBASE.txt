SAKTI BOX - versi Firebase (Vercel + GitHub)

URUTAN PEMASANGAN (jangan dibalik)
1. Firebase Console > Firestore Database > tab Rules: hapus isi lama, tempel isi file firestore.rules, klik Publish.
2. Authentication: pastikan Anonymous dan Google aktif; di Settings > Authorized domains ada saktibox.vercel.app.
3. Unggah semua file di folder ini ke repo GitHub (timpa file lama). Vercel akan memperbarui situs otomatis.
4. Buka saktibox.vercel.app/impor.html, masuk dengan Google (dusunbakalan5758@gmail.com), pilih file sakti-box-data.json (file pribadi, JANGAN diunggah ke GitHub), tekan Mulai impor.
5. Buka saktibox.vercel.app/admin.html untuk admin. Pelanggan memakai saktibox.vercel.app.
6. Tes: pesan satu pesanan dari HP lain, lalu cek di Rekap.

CATATAN
- Kunci apiKey di sb-fb.js memang publik. Yang melindungi data adalah firestore.rules.
- Mitra cabang: login Google, isi nama lalu kirim permintaan; pusat menyetujui di Pengaturan > Cabang.
- File ini tidak berisi data pelanggan.
