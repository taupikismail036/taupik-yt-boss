# Taupik YT Boss

Aplikasi web untuk membuat **video musik spectrum + lirik** yang keren, profesional, dan beat-reactive — semua di browser, tanpa upload server.

Live demo: **https://dist-kwiqtqgv.devinapps.com**

---

## Fitur Utama

- **Layout 3 panel** profesional: Layers (kiri) · Preview (tengah, drag-to-position) · Menu icon (kanan)
- **9 menu**: Music · Image · Visualizer · Background · Effects · Text · Lyrics · Templates · Export
- **65+ visualizer spectrum** dikelompokkan per genre (Bar, Wave, Circular, Particle, Liquid, Geometric, Retro, Cinematic, 3D, Abstract) — termasuk **Center-Out Spectrum** simetris (bar tertinggi di tengah, bergerak seimbang ke kiri & kanan).
- **40+ efek** per kategori (Nature, Atmosphere, Magical, Energy, Cinematic, Retro, Fun) + **Upload custom effect** (greenscreen/blackscreen/whitescreen auto chroma-key).
- **10 template profesional** (Cinematic, Synthwave, EDM Club, Lo-Fi, Rock, Classical, Jazz, Trap, Ambient, K-Pop).
- **Audio engine**: Web Audio FFT analyzer, beat detection, BPM estimation → beat zoom untuk image/text/visualizer.
- **Image**: shape (rect/rounded/circle), rotation kiri/kanan dengan kecepatan, transparency, beat zoom (bass/mid/treble), outline.
- **Background**: upload banyak gambar/video, transisi smooth (fade/slide/zoom), blur, Ken Burns.
- **Lyrics**: dropdown provider transkripsi (**Groq Whisper-large-v3** default, atau **AssemblyAI Universal**), word-level karaoke timing, auto-skip intro markers (`[music]`, `[intro]`, "Verse 1", dst), pre-time hiding (lirik tidak muncul sebelum waktunya), 9 style + 11 animasi, drag-to-position, format teks (HURUF KAPITAL / Huruf Depan Besar / Sentence / huruf kecil), 60+ Google Fonts.
- **Text**: font/size/weight/italic/align/stroke/shadow/beat-zoom.
- **Export**: MediaRecorder ke WebM/MP4, 720p–4K, 24/30/60 fps, bitrate, trim start/end.

---

## Tech Stack

- **React 19** + **TypeScript** + **Vite 8**
- **Zustand** untuk state management
- **Canvas 2D** untuk rendering visualizer / lyrics / effects
- **Web Audio API** untuk FFT analysis + beat detection
- **Tailwind CSS** + custom panels
- **lucide-react** icons
- **Groq Whisper API** + **AssemblyAI API** untuk auto-transcribe lirik

---

## Quick Start

```bash
npm install
npm run dev        # dev server di http://localhost:5173
npm run build      # production build ke dist/
npm run lint       # ESLint
npm run preview    # preview production build
```

---

## Cara Pakai

1. Upload audio Anda di panel **Music**.
2. Pilih visualizer di panel **Visualizer** (drag di preview untuk pindah, resize via Layers).
3. Tambah background image/video di panel **Background**.
4. Tambah effect (rain, snow, fireflies, dst) atau upload custom greenscreen effect di panel **Effects**.
5. Generate lirik otomatis di panel **Lyrics**:
   - Tambah API key Groq (gratis di https://console.groq.com) atau AssemblyAI.
   - Pilih provider dari dropdown (default: Groq Whisper-large-v3).
   - Klik "Transcribe" — lirik muncul presisi per kata (karaoke style).
6. Atur style lirik (font, warna, animasi karaoke, format teks).
7. Drag lirik & visualizer di preview untuk pindah posisi.
8. Atau pilih template di panel **Templates** untuk preset profesional.
9. Export ke video di panel **Export**.

---

## License

MIT
