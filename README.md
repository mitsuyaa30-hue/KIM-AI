# KIM AI Online

KIM AI Online adalah aplikasi web full-stack bertema dark blue & purple.

## Fitur
- Chat AI memakai OpenAI Responses API.
- Pencarian web pada chat (jika `ENABLE_WEB_SEARCH=true`).
- Animation Studio: AI merancang scene dan browser menganimasikannya dengan CSS.
- Responsive untuk ponsel dan desktop.
- API key disimpan di server, bukan di HTML.

**Batasan animasi:** Animation Studio menghasilkan animasi web interaktif (HTML/CSS), bukan video MP4. Kecepatan dan hasil bergantung pada model, koneksi, serta layanan API. Tidak ada jaminan bisa menjawab benar-benar semua pertanyaan.

## Jalankan lokal
1. Instal Node.js 20 atau lebih baru.
2. Ekstrak ZIP dan buka terminal pada folder proyek.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Masukkan API key pada `OPENAI_API_KEY`.
6. Jalankan `npm start`.
7. Buka `http://localhost:3000`.

Model bawaan `gpt-6.3-astra`. Jika model tersebut tidak tersedia pada akun API, ubah `OPENAI_MODEL` menjadi model yang memang tersedia pada akunmu.

## Publikasikan online
Project menyertakan `render.yaml` untuk mempermudah deployment pada layanan hosting Node.js yang mendukung Blueprint:
1. Upload folder project ke repository Git.
2. Buat web service baru dari repository itu pada penyedia hosting.
3. Tambahkan environment variable `OPENAI_API_KEY` melalui dashboard hosting (jangan masukkan ke repository).
4. Pastikan `OPENAI_MODEL` sesuai model yang tersedia, lalu deploy.
5. Buka URL HTTPS yang diberikan hosting.

Deployment, domain, dan pemakaian API mungkin berbayar. Periksa biaya dan minta bantuan orang tua/wali sebelum mengaktifkan billing atau memublikasikan layanan.

## Keamanan
- Jangan pernah menaruh API key pada `public/index.html` atau `public/app.js`.
- Jangan kirim file `.env` kepada siapa pun atau mengunggahnya ke Git.
- Endpoint memiliki batas request dasar; untuk penggunaan publik, tambahkan autentikasi, kuota per pengguna, monitoring biaya, dan proteksi penyalahgunaan.
- KIM AI tidak menjamin jawaban selalu benar; verifikasi informasi penting.
