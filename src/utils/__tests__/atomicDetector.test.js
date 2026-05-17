/**
 * atomicDetector.test.js
 * Automated Unit Testing — getAtomicType()
 * Laporan BAB IV — Pengujian Sistem
 *
 * Catatan: pastikan path import sesuai struktur folder project kamu.
 * Jika file ada di /utils/atomicDetector.js, ubah path-nya.
 */

import { getAtomicType } from '../atomicDetector';

describe('getAtomicType — Automated Unit Testing (AUT)', () => {

  // ============================================================
  // KELOMPOK 1: ATOM
  // Elemen UI terkecil yang tidak dapat dipecah lagi
  // ============================================================

  describe('ATOM', () => {

    test('SK-01: Satu elemen <button> tunggal terdeteksi sebagai ATOM', () => {
      const html = '<button class="btn-primary px-4 py-2 rounded">Submit</button>';
      expect(getAtomicType(html)).toBe('ATOM');
    });

    test('SK-02: Satu elemen <input> tunggal tanpa <form> terdeteksi sebagai ATOM', () => {
      const html = '<input type="text" placeholder="Cari..." class="border rounded px-3 py-2" />';
      expect(getAtomicType(html)).toBe('ATOM');
    });

    test('SK-03: Elemen Spinner/Loader animate-spin terdeteksi sebagai ATOM', () => {
      const html = '<div class="animate-spin h-6 w-6 border-4 border-blue-500 rounded-full"></div>';
      expect(getAtomicType(html)).toBe('ATOM');
    });

    test('SK-04: Satu elemen <img> tunggal tanpa elemen pendukung terdeteksi sebagai ATOM', () => {
      const html = '<img src="https://images.unsplash.com/photo-1" alt="Foto Produk" class="w-full rounded" />';
      expect(getAtomicType(html)).toBe('ATOM');
    });

    test('SK-05: Elemen Divider (<hr>) tunggal terdeteksi sebagai ATOM', () => {
      const html = '<hr class="border-gray-200 my-4" />';
      expect(getAtomicType(html)).toBe('ATOM');
    });

    test('SK-06: Elemen Tooltip (role="tooltip") terdeteksi sebagai ATOM', () => {
      const html = '<div role="tooltip" class="bg-black text-white text-xs px-2 py-1 rounded">Info tambahan</div>';
      expect(getAtomicType(html)).toBe('ATOM');
    });

    test('SK-07: Progress Bar (role="progressbar") tanpa label terdeteksi sebagai ATOM', () => {
      const html = '<div role="progressbar" aria-valuenow="60" class="bg-blue-500 h-2 rounded" style="width:60%"></div>';
      expect(getAtomicType(html)).toBe('ATOM');
    });

  });

  // ============================================================
  // KELOMPOK 2: MOLECULE
  // Gabungan dua atau lebih Atom yang membentuk fungsi sederhana
  // ============================================================

  describe('MOLECULE', () => {

    test('SK-08: Input + Label dalam satu wrapper terdeteksi sebagai MOLECULE', () => {
      const html = `
        <div class="form-group">
          <label for="username">Username</label>
          <input type="text" id="username" class="border rounded px-3 py-2 w-full" />
        </div>`;
      expect(getAtomicType(html)).toBe('MOLECULE');
    });

    test('SK-09: Card dengan gambar dan heading terdeteksi sebagai MOLECULE', () => {
      const html = `
        <div class="rounded-lg shadow border p-4">
          <img src="https://images.unsplash.com/photo-1" alt="Produk" class="w-full" />
          <h2 class="font-bold text-lg mt-2">Nama Produk</h2>
          <p class="text-gray-500">Deskripsi singkat produk.</p>
        </div>`;
      expect(getAtomicType(html)).toBe('MOLECULE');
    });

    test('SK-10: Input + Button (Search Bar) terdeteksi sebagai MOLECULE', () => {
      const html = `
        <div class="flex gap-2">
          <input type="search" placeholder="Cari produk..." class="border rounded px-3 flex-1" />
          <button class="bg-blue-600 text-white px-4 py-2 rounded">Cari</button>
        </div>`;
      expect(getAtomicType(html)).toBe('MOLECULE');
    });

    test('SK-11: Breadcrumb (nav + ol + li) terdeteksi sebagai MOLECULE', () => {
      const html = `
        <nav aria-label="breadcrumb">
          <ol class="flex gap-2 text-sm text-gray-500">
            <li><a href="/">Beranda</a></li>
            <li>/</li>
            <li>Produk</li>
          </ol>
        </nav>`;
      expect(getAtomicType(html)).toBe('MOLECULE');
    });

    test('SK-12: Alert/Notification (icon + teks + background) terdeteksi sebagai MOLECULE', () => {
      const html = `
        <div class="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
          <svg class="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16z"/></svg>
          <p class="text-green-700">Data berhasil disimpan.</p>
        </div>`;
      expect(getAtomicType(html)).toBe('MOLECULE');
    });

  });

  // ============================================================
  // KELOMPOK 3: ORGANISM
  // Section kompleks yang berdiri sendiri dengan fungsi spesifik
  // ============================================================

  describe('ORGANISM', () => {

    test('SK-13: Form kompleks (multi-input + heading + button) terdeteksi sebagai ORGANISM', () => {
      const html = `
        <form class="space-y-4 p-6 bg-white rounded-xl shadow">
          <h2 class="text-xl font-bold text-gray-800">Login Member</h2>
          <input type="text" placeholder="Email" class="w-full border rounded px-3 py-2" />
          <input type="password" placeholder="Password" class="w-full border rounded px-3 py-2" />
          <button class="w-full bg-blue-600 text-white py-2 rounded">Masuk</button>
        </form>`;
      expect(getAtomicType(html)).toBe('ORGANISM');
    });

    test('SK-14: Navbar dengan <nav> terdeteksi sebagai ORGANISM', () => {
      const html = `
        <header class="bg-white shadow sticky top-0 z-50">
          <nav class="container mx-auto flex items-center justify-between px-6 py-4">
            <a href="/" class="text-xl font-bold text-blue-600">BrandName</a>
            <ul class="flex gap-6 text-sm text-gray-700">
              <li><a href="/produk">Produk</a></li>
              <li><a href="/harga">Harga</a></li>
              <li><a href="/kontak">Kontak</a></li>
            </ul>
            <button class="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Daftar</button>
          </nav>
        </header>`;
      expect(getAtomicType(html)).toBe('ORGANISM');
    });

    test('SK-15: Modal/Dialog (role="dialog") terdeteksi sebagai ORGANISM', () => {
      const html = `
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div role="dialog" aria-modal="true" class="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 class="text-lg font-bold mb-4">Konfirmasi Hapus</h3>
            <p class="text-gray-600 mb-6">Apakah Anda yakin ingin menghapus data ini?</p>
            <div class="flex justify-end gap-3">
              <button class="px-4 py-2 border rounded-lg">Batal</button>
              <button class="px-4 py-2 bg-red-600 text-white rounded-lg">Hapus</button>
            </div>
          </div>
        </div>`;
      expect(getAtomicType(html)).toBe('ORGANISM');
    });

    test('SK-16: Tag komentar eksplisit AI <!-- Type: Organism --> terdeteksi sebagai ORGANISM', () => {
      const html = `<!-- Type: Organism -->
        <section class="py-16 bg-gray-50">
          <div class="container mx-auto text-center">
            <h2 class="text-3xl font-bold">Fitur Unggulan</h2>
          </div>
        </section>`;
      expect(getAtomicType(html)).toBe('ORGANISM');
    });

    test('SK-17: Tabel data (<table>) terdeteksi sebagai ORGANISM', () => {
      const html = `
        <div class="overflow-x-auto rounded-xl border">
          <table class="w-full text-sm text-left">
            <thead class="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th class="px-6 py-3">No</th>
                <th class="px-6 py-3">Nama</th>
                <th class="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr class="border-t"><td class="px-6 py-4">1</td><td class="px-6 py-4">Budi Santoso</td><td class="px-6 py-4">Aktif</td></tr>
              <tr class="border-t"><td class="px-6 py-4">2</td><td class="px-6 py-4">Siti Rahayu</td><td class="px-6 py-4">Nonaktif</td></tr>
            </tbody>
          </table>
        </div>`;
      expect(getAtomicType(html)).toBe('ORGANISM');
    });

  });

  // ============================================================
  // KELOMPOK 4: TEMPLATE & PAGE
  // Struktur layout halaman dengan/tanpa konten nyata
  // ============================================================

  describe('TEMPLATE & PAGE', () => {

    test('SK-18: Struktur <main> + <nav> dengan teks Lorem Ipsum terdeteksi sebagai TEMPLATE', () => {
      const html = `
        <main class="container mx-auto px-6 py-8">
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
        </main>
        <nav class="bg-white shadow"></nav>`;
      expect(getAtomicType(html)).toBe('TEMPLATE');
    });

    test('SK-19: Layout <header> + <main> + <footer> dengan gambar placeholder terdeteksi sebagai TEMPLATE', () => {
      const html = `
        <div class="min-h-screen flex flex-col">
          <header class="bg-white shadow"><nav class="container mx-auto px-6 py-4">Brand</nav></header>
          <main class="flex-1">
            <img src="https://placehold.co/600x400" alt="Placeholder" />
          </main>
          <footer class="bg-gray-800 text-white py-8">Footer Content</footer>
        </div>`;
      expect(getAtomicType(html)).toBe('TEMPLATE');
    });

    test('SK-20: Dokumen HTML lengkap (<html>) tanpa dummy data terdeteksi sebagai PAGE', () => {
      const html = `
        <html lang="id">
          <head><title>Beranda</title></head>
          <body>
            <header><nav>Brand</nav></header>
            <main><h1>Selamat Datang di Platform Kami</h1></main>
          </body>
        </html>`;
      expect(getAtomicType(html)).toBe('PAGE');
    });

    test('SK-21: Layout min-h-screen flex-col tanpa dummy data terdeteksi sebagai PAGE', () => {
      const html = `
        <div class="min-h-screen flex flex-col bg-gray-50">
          <header class="bg-white shadow px-6 py-4">
            <nav class="flex items-center justify-between">
              <span class="font-bold text-blue-600">Aplikasi</span>
            </nav>
          </header>
          <main class="flex-1 container mx-auto py-8">
            <h1 class="text-2xl font-bold">Dashboard Utama</h1>
            <p class="text-gray-600 mt-2">Selamat datang, Mufid Bahaudin.</p>
          </main>
          <footer class="bg-gray-800 text-white text-center py-4 text-sm">© 2025 Sistem Generator UI</footer>
        </div>`;
      expect(getAtomicType(html)).toBe('PAGE');
    });

  });

  // ============================================================
  // KELOMPOK 5: EDGE CASES
  // Kasus batas dan input tidak valid
  // ============================================================

  describe('Edge Cases', () => {

    test('SK-22: Input string kosong ("") mengembalikan null', () => {
      expect(getAtomicType('')).toBeNull();
    });

    test('SK-23: Input null/undefined mengembalikan null', () => {
      expect(getAtomicType(null)).toBeNull();
      expect(getAtomicType(undefined)).toBeNull();
    });

    test('SK-24: Elemen <span> tunggal tanpa struktur kompleks mengembalikan UNKNOWN', () => {
      const html = '<span class="text-gray-500">Teks biasa tanpa elemen lain</span>';
      expect(getAtomicType(html)).toBe('UNKNOWN');
    });

    test('SK-25: Tag komentar eksplisit selalu mengalahkan deteksi heuristik', () => {
      // Meskipun secara heuristik ini terlihat seperti ATOM (single button),
      // tag komentar eksplisit harus selalu menang
      const html = `<!-- Type: Molecule -->
        <button class="btn-primary">Submit</button>`;
      expect(getAtomicType(html)).toBe('MOLECULE');
    });

    test('SK-26: Card dengan rounded + shadow + heading + img terdeteksi MOLECULE (bukan ATOM)', () => {
      // Regression test: bug lama — isSingleImage tidak mengecek h1/h2
      // sehingga card dengan <h2> + <img> salah masuk ATOM
      const html = `
        <div class="rounded-xl shadow-md border p-4">
          <img src="https://images.unsplash.com/photo-1" alt="Produk" class="w-full h-48 object-cover rounded-lg" />
          <h2 class="font-semibold text-gray-800 mt-3">Nama Produk</h2>
          <p class="text-sm text-gray-500 mt-1">Rp 150.000</p>
        </div>`;
      expect(getAtomicType(html)).toBe('MOLECULE');
    });

  });

});