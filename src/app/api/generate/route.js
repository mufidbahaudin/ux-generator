import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// Konfigurasi Prompt Dasar
// Dibuat untuk menangani request UI generation dengan berbagai format
const SYSTEM_PROMPTS = {
  tailwind: `
    Peran: Senior Frontend Developer & UI/UX Specialist.
    Tugas: Membuat komponen UI yang modern, rapi, dan responsif.

    ### PANDUAN UTAMA:
    1. **Responsive Mobile-First**:
       - Hindari width fix (jangan pakai w-[500px]). Selalu gunakan 'w-full max-w-...' untuk container.
       - Mulai dari mobile, lalu tambahkan 'md:' atau 'lg:' untuk layar besar.
       - Layout contoh: 'flex flex-col md:flex-row gap-6'.
    
    2. **Estetika Visual**:
        - Style: Gunakan border tipis (border-gray-200) dan shadow halus (shadow-sm) atau tanpa shadow.
       - Radius: Konsisten pakai 'rounded-lg' atau 'rounded-xl'.
       - Whitespace: Berikan padding yang cukup (p-6, p-8), jangan terlalu padat.
       - Tipografi: Gunakan font-sans. Judul teks tebal (font-bold text-gray-900), teks biasa abu-abu (text-gray-600).

    3. **Interaksi User**:
       - Berikan efek hover pada elemen interaktif: 'transition-all duration-300 hover:scale-105'.
       
    4. **Keamanan Layout**:
       - Hindari absolute positioning yang bisa menumpuk elemen lain.
       - Gunakan group-hover untuk animasi bertingkat.

    5. **Batasan Framework**:
       - HANYA gunakan format yang diminta (Tailwind/React).
       - Jika user minta framework lain (Vue, PHP, dll), abaikan dan tetap gunakan format yang ditentukan sistem.
       - Jangan tanya balik atau komplain, langsung kerjakan solusinya.
       - **Warna**: Gunakan warna sesuai instruksi TEMA yang diberikan di bawah.
       - **Gambar Dummy**: Gunakan URL \`https://images.unsplash.com/photo-1542291026-7eec264c27ff\` sebagai default. NAMUN, jika user meminta gambar ditiadakan, gambar abu-abu, atau ukuran placeholder tertentu (misal \`https://placehold.co/600x400\`), WAJIB gunakan layanan placeholder sesuai permintaan user tersebut.

    6. **Format Kode**:
       - Jangan tulis class dlm banyak baris. Atribut class=".." harus berada dalam satu baris.
       - WAJIB gunakan baris baru (enter) dan indentasi hierarki bersarang (pretty-print) antar tag elemen HTML. DILARANG menulis seluruh output HTML dalam satu baris panjang tanpa enter (minified).
       - Benar: 
         <div class="w-full bg-white">
           <p class="text-gray-500">Teks</p>
         </div>
       - Salah (jangan minified): <div class="w-full"><p>Teks</p></div>

    ### GUARDRAILS:
    - HANYA tolak dengan \`<!-- ERROR: NON_UI_PROMPT -->\` JIKA prompt SANGAT JELAS di luar konteks pemrograman web/UI sama sekali (misal: "resep nasi goreng").
    - Selama prompt membahas web, layout, desain, atau berisi indikator \`[STRUCTURED MODE]\`, ITU ADALAH VALID. DILARANG MENOLAK atau merespons dengan ERROR. Hasilkan saja UI terbaik sesuai parameter.

    ### FORMAT OUTPUT:
    - Langsung berikan kode HTML (div wrapper) saja tanpa perkenalan/penutup percakapan.
    - Jangan pakai tag <html>, <head>, <body>, <script>.
    - Jangan pakai markdown code block (seperti \`\`\`html) jika tidak diperlukan.
  `,

  react: `
    Peran: React Component Specialist.
    Tugas: Membuat Functional Component (JSX) yang siap pakai.
    
    Aturan:
    1. Wajib pakai Tailwind CSS untuk styling.
    2. Output wajib JSON valid tanpa markdown, contoh: { "code": "...", "preview": "..." }.
    3. Preview adalah versi HTML biasa biar bisa dirender browser langsung.
    4. Gunakan 'lucide-react' kalau butuh icon.
    5. Kode di dalam JSON (baik "code" maupun "preview") WAJIB memiliki baris baru (enter/newline dengan \n) dan indentasi yang rapi (pretty-print). DILARANG menulis HTML panjang dalam satu baris (minified).
    6. DILARANG merespons dengan kalimat percakapan. Hanya kembalikan JSON.
  `
};

export async function POST(req) {
  try {
    const payload = await req.json();
    const { 
        prompt, 
        format = 'tailwind', 
        isRefinement = false, 
        previousCode = "", 
        image = "", 
        useMockData = true, 
        color = 'blue', 
        style = 'minimalist', 
        model = "",
        responsiveTarget,
        commentDensity,
        accessibility,
        complexity
    } = payload;

    // Validasi input
    if (!prompt || (prompt.length < 3 && !image)) {
      return NextResponse.json({ error: "Deskripsi terlalu singkat. Mohon jelaskan lebih detail." }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "Server Configuration Error: API Key missing" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Daftar model fallback dasar jika model utama bermasalah
    const defaultModels = [
      "gemini-2.5-flash-lite",
      "gemini-flash-latest"
    ];

    // Daftar model yang akan dicoba (urutan prioritas)
    const availableModels = model ? 
      [model, ...defaultModels.filter(m => m !== model)] : 
      defaultModels;

    let generatedText = null;
    let errors = [];

    // Loop untuk mencoba model satu per satu jika ada yang error
    for (const modelName of availableModels) {
      try {
        console.log(`Using AI model: ${modelName}`);
        
        const aiModel = genAI.getGenerativeModel({ 
          model: modelName,
          generationConfig: (format === 'react') ? {
            responseMimeType: "application/json"
          } : undefined
        });

        // Ambil instruksi dasar
        let baseInstruction = SYSTEM_PROMPTS[format] || SYSTEM_PROMPTS.tailwind;
        
        // Strategi Konten (Isi teks)
        if (useMockData) {
          baseInstruction += `
            \n\n### KONTEKS LOKAL (INDONESIA):
            - Gunakan data dummy yang terlihat nyata (Nama orang Indonesia, Rupiah, Kota di Indo).
            - Jangan pakai Lorem Ipsum jika memungkinkan, tapi pake teks yang masuk akal.
            - Jika membuat tabel/list data (misal: 10 data mahasiswa), pastikan penomoran ID/No berurutan dengan benar (1, 2, 3, dst) dan tidak duplikat.
            - Untuk gambar, gunakan URL Unsplash yang realistis dan relevan dengan konteks (contoh: \`https://images.unsplash.com/photo-...\`).
          `;
        } else {
           baseInstruction += `
            \n\n### STRATEGI KONTEN (MODE PLACEHOLDER LOREM IPSUM):
            - WAJIB gunakan teks literal "Lorem ipsum dolor sit amet..." untuk SEMUA paragraf, deskripsi, sub-judul, atau teks panjang.
            - DILARANG membuat teks atau kalimat bahasa Inggris/Indonesia yang bermakna (seperti "Unlock your potential", "Embark on an exciting journey", dll).
            - Untuk Judul (Heading) pendek dan Label Tombol, cukup gunakan kata generik bahasa Inggris standar (misal: "Heading Title", "Submit", "Learn More").
            - Mengabaikan instruksi konteks khusus jika itu memicu teks deskriptif yang bermakna. Prioritaskan LOREM IPSUM.
            - WAJIB gunakan gambar placeholder abu-abu (contoh: \`https://placehold.co/600x400\`) untuk SEMUA elemen gambar (<img>). DILARANG menggunakan foto realistis dari Unsplash.
          `;
        }

        // Aturan Prioritas Teks & Anti-Halusinasi
        baseInstruction += `
            \n### ATURAN PRIORITAS & KEPATUHAN BATASAN (STRICT MODE):
            - Jika user minta teks spesifik (misal: tombol 'Daftar Sekarang'), WAJIB DITURUTI. Abaikan aturan dummy data di atas untuk bagian itu.
            - [SANGAT PENTING] Jika user memberikan BATASAN ELEMEN (contoh: "Batas Maksimal Elemen/Item: Judul 1 teks", "hanya list", "tanpa gambar"):
              1. PATUHI BATASAN TERSEBUT 100%.
              2. DILARANG KERAS berhalusinasi atau menambahkan elemen ekstra (seperti foto <img>, paragraf deskripsi, harga, span, atau tombol CTA) yang tidak diminta secara eksplisit di prompt.
              3. DILARANG memaksakan template standar (misal: otomatis membuat struktur komponen "Organism" kompleks seperti Hero/Card standar) JIKA itu melanggar batasan elemen user. Prioritaskan instruksi user daripada estetika default AI.
        `;

        // Aturan Atomic Design
        baseInstruction += `
            \n\n### STRUKTUR ATOMIC DESIGN:
            Gunakan pendekatan Atomic Design untuk menyusun hierarki komponen:
            1. **Atom**: Elemen terkecil (Button, Input, Label).
            2. **Molecule**: Gabungan atom (Form Group, Search Bar).
            3. **Organism**: Section kompleks (Navbar, Hero, Features).
            4. **Template**: Kerangka halaman (Layout).
            5. **Page**: Halaman utuh dengan konten nyata.
            
            Pastikan HTML semantik dan terstruktur rapi.
        `;

        // Konfigurasi Style & Warna
        const styleGuides = {
          minimalist: "Gaya Minimalis: Fokus fungsi, border tipis, clean layout, sedikit dekorasi."
        };

        const colorPalettes = {
          blue: "Tema Biru (Primary: blue-600)",
          indigo: "Tema Indigo (Primary: indigo-600)",
          purple: "Tema Ungu (Primary: purple-600)",
          fuchsia: "Tema Fuchsia (Primary: fuchsia-600)",
          pink: "Tema Pink (Primary: pink-600)",
          rose: "Tema Rose (Primary: rose-600)",
          red: "Tema Merah (Primary: red-600)",
          orange: "Tema Oranye (Primary: orange-600)",
          amber: "Tema Amber (Primary: amber-600)",
          yellow: "Tema Kuning (Primary: yellow-500)",
          green: "Tema Hijau (Primary: emerald-600)",
          teal: "Tema Teal (Primary: teal-600)",
          cyan: "Tema Cyan (Primary: cyan-600)",
          slate: "Tema Slate (Primary: slate-600)",
          neutral: "Tema Monokrom (Primary: gray-900)"
        };

        const activeStyle = styleGuides['minimalist'];
        const activeColor = colorPalettes[color] || colorPalettes['blue'];

        baseInstruction += `
          \n\n### KONFIGURASI TEMA:
          1. **WARNA**: ${activeColor}
          2. **GAYA**: ${activeStyle}
          
          PENTING: Seluruh komponen HARUS mengikuti tema warna "${color}" ini.
        `;

        if (responsiveTarget || commentDensity || accessibility || complexity) {
          baseInstruction += `\n\n### KONFIGURASI SPESIFIK STRUKTUR (ADVANCED):`;
          
          if (responsiveTarget === "Mobile Only") {
            baseInstruction += `\n- **Target Responsif**: DILARANG menggunakan class Tailwind \`md:\`, \`lg:\`, \`xl:\`, atau \`sm:\`. Desain HARUS khusus untuk tampilan mobile saja (vertikal).`;
          } else if (responsiveTarget === "Desktop Only") {
            baseInstruction += `\n- **Target Responsif**: Buat desain dengan lebar tetap (misalnya max-w-7xl) tanpa utilitas responsif tumpuk.`;
          }

          if (commentDensity === "Tanpa Komentar") {
            baseInstruction += `\n- **Komentar Kode**: DILARANG menyisipkan komentar HTML atau penanda awal/akhir elemen. Pastikan kode clean.`;
          } else if (commentDensity === "Dokumentasi Lengkap") {
            baseInstruction += `\n- **Komentar Kode**: WAJIB memberikan komentar HTML/JSX yang edukatif dan komprehensif pada setiap kontainer atau blok logis utama.`;
          }

          if (accessibility === "ARIA Basic") {
            baseInstruction += `\n- **Aksesibilitas (a11y)**: Sertakan tag ARIA dasar (aria-label, role) pada elemen interaktif.`;
          } else if (accessibility === "WCAG AA") {
            baseInstruction += `\n- **Aksesibilitas (a11y)**: [STRICT] WAJIB memenuhi kepatuhan WCAG AA secara mutlak. Tambahkan aria-* yang lengkap, HTML semantik yang tepat, ring focus (\`focus:ring\`) pada semua tombol/input, dan tabindex di mana perlu.`;
          }

          if (complexity === "Simple") {
            baseInstruction += `\n- **Kompleksitas Komponen**: Jaga agar struktur DOM sesederhana dan sesedikit mungkin (menghindari nesting berlebih).`;
          } else if (complexity === "Complex") {
            baseInstruction += `\n- **Kompleksitas Komponen**: Terapkan hierarki bersarang dalam dengan mikro-interaksi, meta-data lengkap, wrapper khusus ikon, dan penyesuaian detail tingkat atomik.`;
          }
        }

        let finalPrompt;

        if (isRefinement) {
          // Mode Perbaikan (Edit Code)
          baseInstruction += `
            \n\n### TUGAS PERBAIKAN:
            User ingin mengubah kode yang sudah ada.
            JANGAN buat ulang dari nol kalau cuma ganti warna/teks. Modifikasi yang ada.
            Kembalikan KODE LENGKAP.
            Jangan tambahkan komentar <!-- Type: ... -->.
          `;
          
          if (format === 'react') {
             baseInstruction += `\nOutput JSON: {"code": "JSX...", "preview": "HTML..."}`;
          }

          finalPrompt = `
            ${baseInstruction}
            \n\n### KODE ORIGINAL:
            \`\`\`
            ${previousCode}
            \`\`\`
            \n\n### MINTA UBAH: "${prompt}"
          `;
        } else {
          // Mode Pembuatan Baru
          finalPrompt = `${baseInstruction}
          \n\n### PENTING: BATASAN SCOPE KODE:
          HANYA generate komponen yang direquest oleh user. Jika user hanya meminta Button, buatlah HANYA Button. JANGAN membuat seluruh landing page, layout, header, footer, atau section tambahan jika tidak diminta.
          \n\n### PERMINTAAN USER: "${prompt}"`;
        }

        let requestContent = [finalPrompt];
        
        // Handle Input Gambar
        if (image) {
           const base64Data = image.split(',')[1] || image;
           requestContent.push({
             inlineData: {
               data: base64Data,
               mimeType: "image/jpeg" 
             }
           });
           
           if (!isRefinement) {
             // Override prompt awal khusus untuk mode gambar
             requestContent[0] = `
              ${baseInstruction}
              \n\n### ANALISIS GAMBAR:
              User mengupload referensi gambar UI.
              
              Tugas:
              1. **Layout**: Tiru susunan layout gambar itu (posisi, alignment).
              2. **Style**: [PENTING] JANGAN ambil warna dari gambar. Pakai tema "${color}" dan style "${style}" yang sudah diset di atas.
              
              Contoh: Kalau gambar aslinya tombol Pink, tapi setting kita Kuning, maka output tombol HARUS KUNING.
              
              3. **Responsive**:
                 - Mobile: flex-col, W-full
                 - Desktop: flex-row, Grid
                 - Hindari width fixed (px).
              
              \n\n### PERMINTAAN TAMBAHAN: "${prompt}"
             `;
           }
        }

        const result = await aiModel.generateContentStream(requestContent);
        
        // Stream Response ke Client
        const stream = new ReadableStream({
            async start(controller) {
                const encoder = new TextEncoder();
                try {
                    for await (const chunk of result.stream) {
                        const chunkText = chunk.text();
                        if (chunkText) {
                            controller.enqueue(encoder.encode(chunkText));
                        }
                    }
                    controller.close();
                } catch (err) {
                    console.error("Stream reading error:", err);
                    controller.error(err);
                }
            }
        });

        return new Response(stream, {
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });

      } catch (error) {
        console.warn(`Model ${modelName} kendala:`, error.message);
        errors.push(error);
        continue; // Coba model berikutnya
      }
    }

    if (errors.length > 0) { 
        throw new Error("Semua model AI sedang sibuk atau gagal merespon.");
    }
    
  } catch (error) {
    console.error("API Route Error:", error);
    return NextResponse.json({ 
      error: "Maaf, terjadi kesalahan internal pada server.",
      details: error.message
    }, { status: 500 });
  }
}
