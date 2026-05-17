"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function HelpCenter() {
  const [activeTab, setActiveTab] = useState("faq");
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Basic dark mode sync with document class (if root uses dark class)
    const isDark = document.documentElement.classList.contains("dark");
    setIsDarkMode(isDark);
    
    // Optional: observer to watch for class changes if user toggles while on this page
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === "class") {
          setIsDarkMode(document.documentElement.classList.contains("dark"));
        }
      });
    });
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  const tabs = [
    { id: "faq", label: "FAQ" },
    { id: "privacy", label: "Kebijakan Privasi" },
    { id: "terms", label: "Syarat & Ketentuan" },
  ];

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-50 text-gray-900"}`}>
      {/* Header Navigation */}
      <header className={`sticky top-0 z-50 border-b backdrop-blur-md ${isDarkMode ? "bg-gray-950/80 border-gray-800" : "bg-white/80 border-gray-200"}`}>
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className={`p-2 rounded-full transition-colors ${isDarkMode ? "hover:bg-gray-800 text-gray-400" : "hover:bg-gray-100 text-gray-600"}`}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </Link>
            <h1 className="text-lg font-bold">Pusat Informasi & Bantuan</h1>
          </div>
          <button onClick={() => document.documentElement.classList.toggle("dark")} className={`p-2 rounded-full transition-colors ${isDarkMode ? "bg-gray-800 text-yellow-400 hover:bg-gray-700" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
             {isDarkMode ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z" clipRule="evenodd" /></svg>
              )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-10 flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Tabs */}
        <aside className="md:w-64 flex-shrink-0">
          <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-4 md:pb-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-left rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? isDarkMode ? "bg-purple-600 text-white" : "bg-purple-100 text-purple-700"
                    : isDarkMode ? "hover:bg-gray-800 text-gray-400" : "hover:bg-gray-100 text-gray-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content Area */}
        <section className={`flex-1 rounded-2xl border p-6 md:p-10 ${isDarkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200 shadow-sm"}`}>
          {activeTab === "faq" && <FAQSection isDarkMode={isDarkMode} />}
          {activeTab === "privacy" && <PrivacySection isDarkMode={isDarkMode} />}
          {activeTab === "terms" && <TermsSection isDarkMode={isDarkMode} />}
        </section>
      </main>
    </div>
  );
}

function FAQSection({ isDarkMode }) {
  const faqs = [
    {
      q: "Apa itu UX Generator?",
      a: "UX Generator adalah aplikasi berbasis kecerdasan buatan (AI) yang secara otomatis menghasilkan kode komponen antarmuka pengguna (UI) menggunakan metodologi Atomic Design. Aplikasi ini membantu desainer dan developer web untuk membuat prototype dengan cepat menggunakan Tailwind CSS dan React."
    },
    {
      q: "Bagaimana cara kerja Structured Form?",
      a: "Structured Form memungkinkan Anda mengatur komponen secara spesifik (seperti ukuran, jumlah elemen, warna, dll) melalui input yang deterministik. Input ini kemudian diterjemahkan menjadi parameter ketat (guardrails) bagi AI agar menghasilkan kode yang akurat tanpa halusinasi, sesuai kaidah Atomic Design."
    },
    {
      q: "Apakah kode yang dihasilkan 100% siap produksi?",
      a: "Kode yang dihasilkan sudah dioptimalkan dengan Tailwind CSS modern dan best-practices aksesibilitas (jika opsi WCAG AA diaktifkan). Namun, Anda tetap disarankan untuk meninjau kembali dan menyesuaikan logika bisnis (state management, API calls) sebelum membawanya ke tahap produksi."
    },
    {
      q: "Data apa saja yang disimpan oleh sistem?",
      a: "Saat ini, sistem kami berjalan di sisi klien (client-side) dan sejarah pembuatan kode hanya disimpan di browser lokal Anda (Local Storage) jika diimplementasikan. Kami tidak menyimpan data kode atau prompt Anda ke dalam basis data eksternal."
    },
    {
      q: "Apa perbedaan Standard Prompt, Template Builder, dan Structured Form?",
      a: "Ketiganya adalah mode input yang berbeda tingkat kontrolnya. Standard Prompt menerima teks bebas dan bersifat probabilistik cocok untuk eksplorasi cepat. Template Builder adalah kombinasi form terstruktur dan teks bebas, menghasilkan output yang lebih terarah. Structured Form sepenuhnya berbasis pilihan dropdown tanpa teks bebas, bersifat deterministik dan reproducible cocok untuk kebutuhan yang spesifik dan konsisten."
    },
    {
      q: "Apa itu Atomic Design dan mengapa digunakan?",
      a: "Atomic Design adalah metodologi yang membagi komponen UI ke dalam lima tingkatan hierarki: Atom, Molecule, Organism, Template, dan Page. Sistem ini menggunakannya sebagai kerangka klasifikasi agar kode yang dihasilkan bersifat modular, konsisten, dan mudah dikembangkan lebih lanjut. Setiap komponen yang dihasilkan otomatis terklasifikasi ke salah satu tingkatan tersebut."
    },
    {
      q: "Bagaimana cara menggunakan fitur Image-to-Code?",
      a: "Unggah gambar referensi UI (screenshot, wireframe, atau sketsa) melalui tombol unggah di area input. Sistem akan menganalisis tata letak gambar dan menghasilkan kode HTML/Tailwind CSS yang menyerupai struktur visual tersebut. Perlu diperhatikan bahwa warna dan gaya tetap mengikuti tema yang dipilih, bukan warna dari gambar asli."
    },
    {
      q: "Apa fungsi Code Refinement?",
      a: "Code Refinement memungkinkan Anda memperbaiki atau memodifikasi kode yang sudah dihasilkan tanpa membuat ulang dari nol. Cukup ketikkan instruksi perubahan misalnya \"ganti warna tombol menjadi merah\" atau \"tambahkan kolom email\"  dan sistem akan memperbarui kode secara selektif sesuai permintaan."
    },
    {
      q: "Apa itu Code Comparison (DiffView)?",
      a: "Code Comparison menampilkan perbedaan antara kode sebelum dan sesudah proses Code Refinement secara berdampingan. Baris yang dihapus ditandai merah, baris yang ditambahkan ditandai hijau sehingga Anda dapat melihat perubahan secara presisi tanpa perlu membaca ulang seluruh kode."
    },
    {
      q: "Bagaimana cara mengekspor kode ke StackBlitz?",
      a: "Klik tombol ekspor yang tersedia di area output kode. Sistem akan otomatis membuka proyek baru di StackBlitz dengan kode yang sudah dihasilkan, sehingga Anda bisa langsung menjalankan, mengedit, dan berbagi hasilnya di lingkungan pengembangan berbasis browser tanpa instalasi apapun."
    },
    {
      q: "Apakah sistem mendukung React JSX selain HTML biasa?",
      a: "Ya. Anda bisa memilih format output antara HTML/Tailwind CSS atau React JSX melalui pengaturan format di panel konfigurasi. Format React JSX menghasilkan functional component yang siap digunakan langsung di proyek React atau Next.js Anda."
    },
    {
      q: "Apa yang dimaksud dengan deteksi Atomic Design otomatis?",
      a: "Setiap kode yang dihasilkan secara otomatis dianalisis oleh sistem untuk menentukan tingkatannya dalam hierarki Atomic Design (Atom, Molecule, Organism, Template, atau Page) tanpa perlu anotasi manual. Hasil deteksi ditampilkan sebagai badge di atas area Live Preview."
    },
    {
      q: "Apakah bisa mengubah tema warna komponen?",
      a: "Ya. Panel konfigurasi menyediakan pilihan warna utama (biru, ungu, hijau, merah, dll) yang akan diterapkan secara konsisten ke seluruh komponen yang dihasilkan. Perubahan warna bisa dilakukan kapan saja sebelum atau sesudah generate, dan bisa dikombinasikan dengan Code Refinement untuk memperbarui kode yang sudah ada."
    },
    {
      q: "Apa yang harus dilakukan jika hasil generate tidak sesuai harapan?",
      a: "Ada beberapa langkah yang bisa dicoba: pertama, gunakan Code Refinement untuk memberi instruksi perbaikan spesifik. Kedua, coba beralih ke Template Builder atau Structured Form untuk kontrol yang lebih ketat. Ketiga, tambahkan deskripsi yang lebih detail dan spesifik di prompt semakin jelas instruksi, semakin akurat hasilnya."
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="border-b pb-4 mb-6 border-opacity-50 border-gray-400">
        <h2 className="text-2xl font-extrabold mb-2">FAQ (Pertanyaan Umum)</h2>
        <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Jawaban atas pertanyaan yang sering diajukan terkait platform ini.</p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div key={idx} className={`p-4 rounded-xl border ${isDarkMode ? "bg-gray-950 border-gray-800" : "bg-gray-50 border-gray-100"}`}>
            <h3 className="font-bold text-base mb-2">{faq.q}</h3>
            <p className={`text-sm leading-relaxed ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PrivacySection({ isDarkMode }) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="border-b pb-4 mb-6 border-opacity-50 border-gray-400">
        <h2 className="text-2xl font-extrabold mb-2">Kebijakan Privasi</h2>
        <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Informasi mengenai pengelolaan data Anda.</p>
      </div>

      <div className={`prose prose-sm max-w-none ${isDarkMode ? "prose-invert" : ""}`}>
        <h3>1. Pengumpulan Informasi</h3>
        <p>Aplikasi ini (UX Generator) beroperasi secara lokal pada browser Anda. Permintaan (prompt) yang Anda tulis akan dikirim secara aman melalui API ke penyedia layanan AI pihak ketiga (Google Gemini). Kami tidak menyimpan secara permanen teks input Anda pada server internal kami.</p>

        <h3>2. Penggunaan Data oleh AI</h3>
        <p>Data prompt Anda murni digunakan untuk mensintesis dan menghasilkan kode komponen. Kami menyarankan untuk <strong>tidak menyertakan informasi pribadi, kredensial sensitif, atau data rahasia perusahaan</strong> ke dalam prompt generasi antarmuka.</p>

        <h3>3. Penyimpanan Lokal (Local Storage)</h3>
        <p>Aplikasi ini dapat menyimpan pengaturan tema, sejarah *generation*, dan cache di dalam penyimpan lokal browser Anda. Anda bebas membersihkan data ini kapan pun melalui pengaturan browser.</p>

        <h3>4. Hubungi Kami</h3>
        <p>Jika Anda memiliki pertanyaan lebih lanjut seputar privasi dalam proyek atau tugas akhir ini, silakan hubungi tim pengembang secara langsung.</p>
      </div>
    </div>
  );
}

function TermsSection({ isDarkMode }) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="border-b pb-4 mb-6 border-opacity-50 border-gray-400">
        <h2 className="text-2xl font-extrabold mb-2">Syarat & Ketentuan</h2>
        <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Aturan penggunaan layanan dan output kode.</p>
      </div>

      <div className={`prose prose-sm max-w-none ${isDarkMode ? "prose-invert" : ""}`}>
        <h3>1. Penerimaan Syarat</h3>
        <p>Dengan mengakses dan menggunakan UX Generator, Anda setuju untuk terikat oleh Syarat dan Ketentuan ini. Jika Anda tidak setuju dengan bagian apa pun dari persyaratan ini, Anda tidak diperkenankan menggunakan aplikasi ini.</p>

        <h3>2. Penggunaan Output (Kode Sintesis)</h3>
        <p>Kode komponen HTML, Tailwind CSS, atau React yang dihasilkan oleh AI dapat Anda gunakan secara bebas, baik untuk proyek komersial maupun pribadi. Namun, <strong>kami tidak memberikan jaminan keamanan absolut</strong> dari kode tersebut. Anda diwajibkan untuk meninjau dan menguji kode yang dihasilkan secara mandiri.</p>

        <h3>3. Batasan Tanggung Jawab</h3>
        <p>Pengembang tidak bertanggung jawab atas kerugian langsung maupun tidak langsung yang timbul akibat kesalahan, halusinasi (output yang tidak akurat), atau bug pada kode yang dihasilkan oleh platform ini.</p>

        <h3>4. Tujuan Akademis</h3>
        <p>Platform ini sebagian didedikasikan untuk eksperimen penelitian arsitektur antarmuka berbasis metodologi Atomic Design. Fitur-fitur mungkin berubah sewaktu-waktu sesuai dengan kebutuhan literatur.</p>
      </div>
    </div>
  );
}
