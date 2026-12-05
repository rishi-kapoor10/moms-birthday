# A World That Begins With You — A Birthday Experience for Maa

An intimate, four-chapter interactive birthday gift crafted for Maa. Built with React, Vite, custom CSS animations, HTML5 Canvas particle effects, the Web Audio API, and local IndexedDB storage—requiring no backend, database, or API keys.

## The Four Chapters

1. **A World That Begins With You** — A warm ivory opening screen with an intimate welcome letter, delicate floating petals, and an optional Polaroid memory gallery.
2. **A Birthday With Little Surprises** — A candlelit celebration with a handcrafted SVG birthday cake, dual candle-blowing support (microphone breath detection via Web Audio API or tap-to-blow fallback), confetti celebration, and three keepsake gift cards.
3. **If Every Star Were a Thank You** — A midnight-navy sky with 16 interactive constellation stars, progressive starlight lines, individual gratitude notes, and a golden completion burst.
4. **Letters I Don't Say Out Loud** — Four interactive wax-sealed envelopes with stationery letter cards, a quiet concluding message, and a "Read It All Again" reset that preserves added photographs.

---

## Running Locally

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

To create a production build:

```bash
npm run build
```

---

## Adding & Managing Personal Photographs

You can add personal photographs in **two ways**, without touching any code if you prefer:

### Method 1: Directly in the Browser ("Personalise Our Memories")

1. Open the website and click **Add Our Memories** in Chapter 1 or **Personalise Our Memories** in the footer.
2. Select one or multiple JPEG, PNG, or WebP photographs from your computer or phone.
3. Preview each photograph, edit its caption, add an optional date, choose which chapter gallery it belongs to (`Chapter I`, `Chapter II`, `Chapter IV`, or `All`), or set a Cover Photograph.
4. Click **Add to Memories**. Photographs are automatically optimized and stored privately inside your browser's **IndexedDB**—nothing is ever uploaded to any server.
5. Before sharing the gift with Maa, click **Hide personalise button for gifting** at the bottom of the organiser so she sees a pure, distraction-free gift.
   - To bring the organiser back later, press `Alt + P` on a keyboard or append `?edit=1` to the URL.

### Method 2: Static Files in `public/photos/` (Recommended for Deployment)

If you are deploying the site to share via link across devices, static images inside `public/photos/` ensure Maa sees your chosen photos on any phone or computer immediately:

1. Place your JPEG, PNG, or WebP files inside `public/photos/`, for example:
   - `public/photos/maa-cover.jpg`
   - `public/photos/childhood-memory.jpg`
   - `public/photos/favourite-photo.jpg`
2. Edit `public/photos/manifest.json`:

```json
[
  {
    "src": "/photos/maa-cover.jpg",
    "caption": "Always my safest place.",
    "date": "",
    "chapter": "chapter1",
    "isCover": true
  },
  {
    "src": "/photos/favourite-photo.jpg",
    "caption": "A little moment I'll always keep.",
    "chapter": "chapter4"
  }
]
```

Supported `chapter` values: `"chapter1"`, `"chapter2"`, `"chapter4"`, or `"all"`.

---

## Optional Custom Music File

Sound is off by default and only starts when Maa clicks **Sound Off / Sound On** in the top bar.

- By default, the app synthesizes a gentle, warm ambient music-box melody and subtle chimes using the Web Audio API.
- If you'd like to use your own personal instrumental track, place an MP3 file at `public/audio/theme.mp3`. The sound toggle will automatically use it and fall back cleanly if absent.

---

## Customising Text & Colours

- **All chapter copy, 16 star messages, 3 mini-gifts, and 4 letters** live in a single file: `src/data/experienceData.ts`.
- **Colour palette and typography tokens** (`--color-ivory`, `--color-cream`, `--color-rose`, `--color-dusty-pink`, `--color-gold`, `--color-cocoa`, `--color-midnight`) live at the top of `src/index.css`.

---

## Deploying to Netlify or Vercel

Because there is no backend or environment secrets required, deploying takes under a minute:

### Vercel
1. Push the repository to GitHub (or import the folder via Vercel CLI: `npx vercel`).
2. Framework preset: **Vite**
3. Build command: `npm run build`
4. Output directory: `dist`

### Netlify
1. Connect your repository in Netlify (or drag-and-drop the `dist/` folder after running `npm run build`).
2. Build command: `npm run build`
3. Publish directory: `dist`
