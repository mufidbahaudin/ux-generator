# ⚛️ Rancang Bangun Sistem Otomatisasi Komponen UI Frontend Berbasis Atomic Design

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Gemini API](https://img.shields.io/badge/Google_Gemini-API-blue?style=flat&logo=google)](https://ai.google.dev/)

> **Tugas Akhir / Skripsi**
> 
> Repositori ini berisi implementasi sistem otomatisasi pembuatan komponen antarmuka pengguna (UI) frontend yang memanfaatkan teknologi **Generative AI** dengan pendekatan **Atomic Design**. Sistem ini dirancang sebagai alat bantu pengembang untuk mempercepat proses iterasi desain ke kode.

---

## 📖 Abstrak Sistem

Penelitian ini mengembangkan sebuah sistem yang mengotomatisasi penerjemahan deskripsi kebutuhan antarmuka (*text-to-code*) dan referensi visual (*image-to-code*) menjadi komponen frontend yang terstruktur. Sistem mengadopsi metodologi **Atomic Design** untuk memastikan modularitas kode yang dihasilkan, serta dilengkapi dengan mekanisme evaluasi aksesibilitas otomatis.

## 🏛️ Arsitektur & Implementasi

Sistem diimplementasikan menggunakan arsitektur aplikasi web modern:

- **Kerangka Implementasi**: [Next.js](https://nextjs.org/) 16 (App Router)
- **Engine Otomatisasi**: Google Gemini API (Inference Engine)
- **Styling System**: Tailwind CSS v4 (Utility-First)
- **Modul Validasi**: Custom Accessibility Checker

## ⚙️ Modul Utama Sistem

### 1. 🧬 Modul Input & Klasifikasi Atomic
Menerima input pengguna (prompt/gambar) dan memprosesnya melalui lapisan instruksi sistem (*System Instructions*) yang memvalidasi struktur komponen berdasarkan hierarki Atomic Design (Atom, Molekul, Organisme).

### 2. 🎨 Modul Parameterisasi Visual
Menyediakan mekanisme konfigurasi parameter desain yang terstandarisasi untuk menjaga konsistensi visual:
- **Design System Parameters**: Minimalist.

### 3. ✅ Modul Validasi & Evaluasi Mutu
- **Accessibility Check (WCAG)**: Algoritma otomatis yang mengevaluasi elemen semantik (*alt text*, *aria-labels*) pada kode yang dihasilkan.
- **Diff & Verification View**: Antarmuka interaktif untuk memvalidasi perubahan kode secara visual dan sintaksis sebelum digunakan dalam lingkungan produksi.

---

## 🚀 Panduan Instalasi (Development Environment)

Untuk menjalankan sistem ini secara lokal untuk keperluan pengujian dan eksperimen, ikuti langkah-langkah berikut:

### 1. Clone Repository

```bash
git clone https://github.com/mufid/ux-generator.git
cd ux-generator
```

### 2. Instalasi Dependensi

```bash
npm install
# atau
yarn install
# atau
pnpm install
```

### 3. Konfigurasi Environment
Buat file `.env.local` di *root* direktori dan definisikan API Key Gemini Anda:

```env
GEMINI_API_KEY=KUNCI_API_ANDA_DISINI
```
*(Dapatkan API key dari [Google AI Studio](https://aistudio.google.com/app/apikey))*

### 4. Menjalankan Sistem

```bash
npm run dev
# atau
yarn dev
```
Akses sistem melalui browser di [http://localhost:3000](http://localhost:3000).

---

## 📄 Lisensi & Atribusi

Dikembangkan sebagai bagian dari penelitian Tugas Akhir.  
Hak Cipta © 2024 - 2026.
