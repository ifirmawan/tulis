# Tulis — English Coach

## AI kontekstual · 1.3

Setelah instalasi, klik kanan ikon Tulis → Opsi atau pilih Atur AI. Pilih OpenAI, Google Gemini, Claude (Anthropic), atau OpenRouter. Pilih model dari daftar atau gunakan “ID model lain…” untuk model yang mendukung JSON Schema. Masukkan API key provider tersebut serta alamat HTTPS seperti https://mail.google.com. Klik Aktifkan dan simpan. Model dan alamat tersimpan lokal. Kunci hanya di chrome.storage.session, masukkan lagi setelah restart Chrome atau reload ekstensi. Matikan dan hapus semua kunci untuk berhenti. Permintaan yang sudah terkirim mungkin tetap diproses.

Setelah 1,5 detik tanpa ketikan, seluruh teks kolom yang diedit (6–4.000 karakter) di situs pilihan dikirim ke provider aktif. OpenRouter dapat meneruskan draf ke penyedia model. Pengaturan situs berlaku untuk semua provider. Berlaku untuk semua halaman di origin yang disetujui. Biaya API dan kebijakan data provider berlaku. Jangan aktifkan pada situs yang memuat informasi sensitif. Filter kolom sensitif tidak menjamin semua rahasia terdeteksi. Gunakan kunci proyek khusus dan pantau penggunaan.

Klik frasa bergaris ungu untuk penjelasan AI dalam bahasa Indonesia dan tombol Terapkan atau Abaikan. Garis merah tetap berasal dari aturan lokal. Saran ambigu, lintas elemen pemformatan atau untuk teks yang telah berubah dapat dilewati. Kesalahan API muncul sementara di kanan bawah halaman.

## Instalasi

Buka chrome://extensions di Chrome desktop, aktifkan Developer mode, klik Load unpacked dan pilih folder berisi manifest.json. Simpan folder tersebut selama ekstensi digunakan.

Fokuskan kolom pada halaman web biasa. Blok bagian yang ingin diperbaiki atau biarkan tanpa seleksi untuk seluruh kolom. Tekan Alt+Shift+E atau klik ikon ekstensi. Atur pintasan di chrome://extensions/shortcuts bila perlu.

- Koreksi memeriksa bahasa Inggris dan meminta penjelasan singkat dalam bahasa Inggris.
- Profesional merapikan nada draf bahasa Inggris.
- ID → EN dan EN → ID menerjemahkan. Untuk memoles terjemahan, salin hasil ke draf lalu pilih Profesional.
- Periksa hasil dan edit bila perlu. Terapkan mengganti bagian yang semula dipilih atau seluruh isi kolom. Salin bisa digunakan untuk editor khusus.

Popup menggunakan activeTab dan scripting. Untuk pemeriksaan otomatis, Chrome meminta akses ke halaman HTTP dan HTTPS. Anda dapat membatasi akses situs melalui pengaturan ekstensi. Mode lokal tidak memerlukan API key. Chrome mungkin mengunduh model lokal berukuran besar. Biarkan popup terbuka saat memproses. Menutupnya menghapus draf popup. Ketersediaan AI bergantung perangkat, kebijakan Chrome dan bahasa. Tanpa Prompt API hanya ada aturan koreksi dasar. Terjemahan memerlukan Translator API dan pasangan bahasa yang tersedia.

Batas 4.000 karakter. Editor berbasis kanvas, iframe, halaman internal Chrome dan beberapa editor khusus mungkin memerlukan salin-tempel. Penggantian berupa teks biasa dan dapat menghilangkan format. Tinjau angka, nama dan maksud sebelum mengirim.


## Koreksi langsung

Setelah memperbarui ekstensi, klik Reload di chrome://extensions dan muat ulang halaman kerja. Ketik misalnya “We was ready” di kolom teks. Tunggu sekitar 220 ms lalu klik frasa bergaris merah untuk melihat saran dan penjelasan. Terapkan mengganti frasa tersebut, Abaikan menyembunyikannya sampai teks berubah atau kolom ditinggalkan. Esc menutup kartu.

Pemeriksaan aturan dasar berjalan lokal pada kolom aktif hingga 20.000 karakter di halaman utama. Aturannya mencakup sejumlah pola tata bahasa dan salah eja bahasa Inggris. AI bawaan Chrome tersedia melalui popup. Teks yang terpisah oleh pemformatan di editor kaya dapat terlewat. Posisi garis dapat bergeser pada tata letak kompleks. Kolom kata sandi standar dikecualikan.


## Provider dan pengujian

| Provider | Format API | ID model khusus |
| --- | --- | --- |
| OpenAI | Responses | ID model OpenAI |
| Google Gemini | generateContent | Tanpa awalan models/ |
| Claude | Messages | ID dari Anthropic Console |
| OpenRouter | Chat Completions | vendor/model |

Pilihan model disimpan per provider. Kunci disimpan terpisah untuk setiap provider selama sesi Chrome. Hanya satu provider aktif. Pergantian berlaku saat menyimpan. Jika model tidak tersedia, periksa akses akun dan dukungan structured outputs. Tidak ada perpindahan otomatis ke provider lain. Fitur popup tetap menggunakan AI bawaan Chrome.

Jalankan `node tests/providers.cjs` dengan Node.js 22 untuk menguji adapter dengan respons simulasi tanpa kunci atau biaya API.
