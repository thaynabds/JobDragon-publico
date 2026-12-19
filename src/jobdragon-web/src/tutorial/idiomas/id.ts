// Tutorial visual dalam bahasa Indonesia. Terjemahan mesin; perlu ditinjau penutur asli.
import type { Tutorial } from "../conteudo";

export const id: Tutorial = {
  promptTitulo: "Prompt siap pakai untuk AI Anda",
  promptIntro: "Salin teks ini dan tempelkan ke AI yang terhubung dengan MCP Job Dragon. AI akan memperbarui akun Anda langkah demi langkah dan meminta konfirmasi Anda sebelum mengirim apa pun. Prompt itu sendiri berbahasa Portugis.",
  copiar: "Salin",
  copiado: "Tersalin",
  titulo: "Cara menggunakan Job Dragon",
  intro: "Dalam tiga bagian, Anda menghubungkan AI, membiarkan Job Dragon menyiapkan lamaran bersama Anda yang memegang kendali, dan memintanya memantau situs lowongan.",
  visao: ["👤 Anda", "🐉 Job Dragon", "🤖 AI Anda", "🌐 Situs lowongan"],
  ligacao: "Tutorial visual",
  partes: [
    {
      id: "ia",
      titulo: "1. Hubungkan AI Anda (MCP)",
      intro: "Dengan AI terhubung, Anda meminta dengan bahasa sederhana: “tampilkan lowongan saya”, “lamar yang terbaik”, “pantau sumber ini”.",
      fluxo: ["⚙️ Pengaturan: buat token", "🖥️ Terminal: hubungkan", "🤖 AI bekerja di Job Dragon"],
      passos: [
        {
          titulo: "Buat token",
          texto: "Buka Pengaturan → Integrasi dan token akses → Buat token (nama: “MCP untuk Claude”). Salin segera: token hanya muncul sekali.",
        },
        {
          titulo: "Hubungkan AI",
          texto: "Di terminal, di dalam folder proyek, jalankan perintah di bawah. Perintah ini meminta token dan tidak menampilkan apa yang Anda ketik. Ganti claude-desktop dengan claude-code, cursor, atau json, sesuai aplikasi yang Anda pakai.",
          codigo: "node scripts/conectar-mcp.mjs --cliente claude-desktop",
        },
        {
          titulo: "Uji",
          texto: "Mulai ulang AI dan minta: “tampilkan lowongan Job Dragon saya”. Jika daftarnya muncul, berarti sudah terhubung.",
        },
      ],
      aviso: "Jangan pernah menempelkan token ke chat AI atau ke perintah terminal: siapa pun yang memiliki token dapat bertindak di akun Anda.",
    },
    {
      id: "candidatura",
      titulo: "2. Melamar secara otomatis",
      intro: "Anda menyetujui lowongan dan Job Dragon menyiapkan lamaran. Ekstensi mengisi formulir; keputusan untuk mengirim tetap ada di tangan Anda.",
      fluxo: ["🔎 Lowongan disetujui", "📝 Ekstensi mengisi", "👀 Anda memeriksa", "📨 Terkirim"],
      passos: [
        {
          titulo: "Pasang ekstensi",
          texto: "Di Chrome, buka chrome://extensions, aktifkan Mode pengembang, lalu klik Muat ekstensi yang tidak dikemas. Pilih folder extensao-navegador dari proyek.",
        },
        {
          titulo: "Atur ekstensi",
          texto: "Di opsinya, isi alamat https://jobdragon.works dan token Anda. Lalu klik Izinkan lamaran satu klik.",
        },
        {
          titulo: "Pilih lowongan",
          texto: "Di Antrean tinjauan, setujui lowongan yang Anda inginkan. Lowongan itu akan pindah ke Lamaran otomatis.",
        },
        {
          titulo: "Lamar",
          texto: "Di Lamaran otomatis, klik Lamar. Lowongan akan terbuka di tab baru dan ekstensi mengisi formulir dengan profil Anda.",
        },
        {
          titulo: "Periksa dan kirim",
          texto: "Periksa jawabannya dan tekan kirim di situs itu sendiri. Pengiriman otomatis hanya bisa diaktifkan setelah beberapa konfirmasi satu klik, dan Anda memilih mengaktifkannya dengan peringatan.",
        },
      ],
      aviso: "Ekstensi tidak pernah mengisi kata sandi, CAPTCHA, persetujuan, kartu, atau data bank. Ia mengisi sisanya dan berhenti ketika halaman memiliki CAPTCHA.",
    },
    {
      id: "vigiar",
      titulo: "3. Memantau situs lowongan",
      intro: "Anda mendaftarkan situs lowongan perusahaan dan Job Dragon memeriksanya dari waktu ke waktu. Lowongan baru yang sesuai dengan Anda masuk ke Antrean tinjauan.",
      fluxo: ["🌐 Situs perusahaan", "🔑 Kata kunci menyaring", "⏱️ Diperiksa berkala", "📥 Antrean tinjauan"],
      passos: [
        {
          titulo: "Buka Sumber yang dipantau",
          texto: "Di menu, klik Sumber yang dipantau.",
        },
        {
          titulo: "Tambahkan sumber",
          texto: "Beri nama, pilih jenisnya, dan isi board atau alamatnya (contoh: nubank). Anda bisa menambahkan beberapa sekaligus.",
        },
        {
          titulo: "Pilih kata kunci dan frekuensi",
          texto: "Kata kunci seperti “java developer, back-end” hanya meloloskan yang penting bagi Anda. Frekuensi menentukan kapan Job Dragon memeriksa lagi.",
        },
        {
          titulo: "Tautkan ke profil",
          texto: "Di Profil yang menggunakan sumber ini, tautkan sumber ke profil. Hanya dengan begitu lowongan yang ditemukan muncul untuk profil tersebut.",
        },
        {
          titulo: "Pantau perkembangan",
          texto: "Gunakan Jeda, Lanjutkan, Kumpulkan sekarang, dan Riwayat kapan pun Anda mau. Lewat AI, mintalah: “pantau sumber ini dan beri tahu saya lowongan baru”.",
        },
      ],
      aviso: "Job Dragon hanya membaca lowongan publik di situs. Ia tidak melamar sendiri: Anda memeriksa sebelum ada yang dikirim.",
    },
  ],
};
