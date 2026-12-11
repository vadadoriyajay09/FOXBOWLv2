# Foxbowl — "Talav thi Bowl sudhi" (From Pond to Bowl)

Cinematic nature-story website plan + AI image prompts + Claude Code prompts.

---

## 1. Story ni feel

Site ek nani film jevi che. User saware na shant lotus talav ma "utre" che, ane scroll karta ek beej ni safar jue che: phool, beej, taadko, roasting, "pop", ane chhelle Foxbowl na packet ma. Packet sauthi chhelle aave che, etle e moti entry jevu lagse.

- **Mood:** calm, slow, premium (Aesop, Apple, Kinfolk jevu)
- **Rang ni safar:** savar no aachho blue-grey, lotus pink, soneri taadko, kadai nu dark brown, ane chhelle Foxbowl orange ane cream
- **Font:** headings mate Fraunces (serif), body mate Inter. Fakt be font.
- **Motion:** dhimu, smooth, scroll sathe chalatu (scrub). Jhatka vagar nu. Fakt "pop" vala scene ma energy.

---

## 2. Home page na scenes

### Scene 1: Saware no talav (hero, pinned)
- Full screen talav no photo, 3 layer ma: aakash, talav, ane aagal na lotus na paan.
- Dhummas (CSS layers) dhime dhime sarake che.
- Text dhime fade in thay: **"Some snacks are made in factories. Ours begins in still water."**
- Niche nanu "Scroll" indicator.
- Scroll karta: camera talav ma andar jaay (scale + parallax), ane dhummas khasi jaay.

### Scene 2: Lotus khile che
- Talav jhakho thaay ane vachche ek lotus (SVG thi dorelu) dhime dhime khile. Petals scroll sathe khule.
- Background aachho pink thaay.
- Text: **"It starts with a lotus."** / "Grown in the clean ponds of Bihar, where makhana has been harvested for centuries."

### Scene 3: Beej ane harvest
- Phool kharay ane andar thi beej no pod dekhay. Kaala beej paani ma pade, nana ripple sathe.
- Haath thi beej bhega karvano photo circle mask ma "reveal" thay.
- Text: **"Gathered by hand."** / "Farmers dive into the pond bed to collect every seed. No machines, no shortcuts."

### Scene 4: Taadko
- Background soneri thaay. Uper suraj dhime fare.
- Mat par sukata beej no photo parallax sathe.
- Ek counter: "2–3 days under the sun".
- Text: **"Dried by the sun."**

### Scene 5: Roast ane POP (energy vado scene)
- Background dark brown, kadai no photo.
- Ek kaalu beej vachche aave, dhrujva maande (shake), garam glow ave…
- **POP!** Beej safed makhana ma badlay, ane chaar baju 30-40 makhana ude (makhana cutout images).
- Screen nu halku shake. Optional pop sound, default band.
- Text: **"Roasted. Never fried."**

### Scene 6: Masala
- Makhana hawama tarta hoy ane upar thi masala na nana particles varse.
- Flavour na naam ek pachhi ek aave: Classic Salted, Cheese Mania Masala, …
- Text: **"Seasoned with real spices. Just enough."**

### Scene 7: Packet nu aagman (moti entry)
- Background Foxbowl cream ane orange ma badlay.
- Badha makhana upar thi niche pade, ane niche thi Foxbowl packet (transparent front PNG) moto thai ne upar aave. Makhana packet ma "jaay".
- Packet halku fare (flip) ane back side batave. Aaspas badges aave: 14g Protein, Roasted not fried, Gluten free, No palm oil.
- Moti heading: **"From still water to your bowl. Foxbowl."** ane "Shop Now" button.
- Ahiya pin chhute ane normal scroll sharu thay.

### Scene 7 pachhi (normal sections)
8. **Best sellers:** top 3 products, 3D tilt cards, ane "See all".
9. **Why Foxbowl:** 6 cards (Farm sourced, Roasted not fried, High protein, No preservatives, Hygienic, Guilt-free).
10. **Makhana vs Chips:** animated bars.
11. **About us:** founders na asli photos, nani story.
12. **Testimonials:** chalti line (marquee).
13. **FAQ:** accordion.
14. **Contact:** form, WhatsApp, map.
15. **Footer:** moto "FOXBOWL" outlined text.

### Mobile
- Scenes 1-7 tunka thay (ochhu pin), layers ochha, ane particles 40 ni jagya e 15.
- `prefers-reduced-motion` hoy to animation vagar sada fade.

---

## 3. Biji pages (navi theme ma)

- **Shop:** filters (flavour, size, price), sort, product grid (hover par packet ni back side dekhay), "Build your combo".
- **Product details:** front/back toggle, size, quantity, nutrition table, taste meter, recipes, reviews, "You may also like". Mobile par sticky "Add to cart".
- **Recipes:** category filter, recipe cards, ane detail page ma servings calculator ane ingredients checklist.

---

## 4. AI images (ChatGPT / Gemini / Midjourney)

Darek prompt na chhede aa **style line** jodo, etle badha photos ek j film na lage:

```
cinematic, warm natural light, soft mist, muted earthy palette with cream and soft orange accents, premium editorial photography, shallow depth of field, ultra detailed, no text, no people's faces
```

Size: landscape images **2400×1350 (16:9)**, cutouts **square 2000×2000**.

| # | Scene | Prompt |
|---|---|---|
| 1 | Talav – aakash layer | `Dawn sky over a quiet Indian village pond, pale blue and peach gradient, soft clouds, distant tree line silhouette, empty foreground` |
| 2 | Talav – paani layer | `Still lotus pond at dawn in Bihar India, scattered lotus leaves floating, gentle mist on the water surface, wide angle, eye level with water` |
| 3 | Aagal na paan (cutout) | `Large green lotus leaves and two closed pink lotus buds, isolated on pure white background, studio cutout style` |
| 4 | Lotus close-up | `Single pink lotus flower fully bloomed on dark calm water, macro, dew drops, centered composition` |
| 5 | Beej no pod | `Lotus seed pod with dark black makhana seeds, close-up, wet, resting on lotus leaf` |
| 6 | Harvest | `Close-up of a farmer's hands holding freshly harvested black fox nut seeds above pond water, water dripping, no face visible` |
| 7 | Taadko | `Black lotus seeds spread on a woven bamboo mat drying under strong golden sunlight, top-down view, rustic village courtyard` |
| 8 | Kadai | `Fox nuts roasting in a large old iron kadai over a wood fire, dark moody kitchen, glowing embers, smoke, side angle` |
| 9 | Makhana cutouts | `Single white puffed makhana fox nut, isolated on pure white background, studio macro, sharp detail` (3-4 alag angle banavo) |
| 10 | Masala | `Red chili flakes, sea salt crystals and herbs falling in mid air, isolated on pure white background` |
| 11 | Lifestyle | `Ceramic bowl of roasted makhana next to a cup of masala chai on a wooden table by a window, morning light` |

**Cutouts (#3, #9, #10):** pachhi remove.bg thi background kadhi ne transparent PNG banavo.

**Images aave pachhi:** badha **WebP** ma convert karvana (Claude Code kari aapse), etle site fast khule.

---

## 5. Claude Code prompts (navu folder, fresh code)

### Folder taiyar karo
1. Navu folder banavo, jem ke `foxbowl-v2`. Juna repo ma kai na badalvu, e reference mate rahese.
2. Ema `assets` naam nu folder banavo ane aa rite muko:

```
foxbowl-v2/
├── STORY_BRIEF.md            ← aa aakhi file
└── assets/
    ├── brand/
    │   ├── logo.png          ← juna repo nu src/assets/11c8490849972ab430944aaec78275952ec2ee7b.png (high-res, transparent)
    │   └── favicon files     ← juna repo na favicon*, apple-touch-icon.png, site.webmanifest
    ├── packets/
    │   ├── packet-front.png  ← juna repo nu src/assets/product/200g/21029255_5265ea37-...png
    │   ├── packet-back.png   ← juna repo nu src/assets/product/comanimage_for_all_producat/221029255_...ss.png
    │   ├── packet-100g.png   ← juna repo nu src/assets/product/100g/1.png
    │   ├── combo-2.png       ← juna repo nu src/assets/product/combo/combo0f2.png
    │   └── combo-3.png       ← juna repo nu src/assets/product/combo/comboof3.png
    ├── story/                ← AI photos (niche ni list)
    │   └── square/           ← 1:1 lifestyle photos
    └── old-reference/
        └── products.ts       ← juna repo nu src/data/products.ts (product details mate)
```

3. Terminal ma `foxbowl-v2` kholo ane `claude` chalu karo.

AI photos `assets/story/` folder ma aa naam thi muko:
`pond.webp, leaves.png, pod.webp, harvest.webp, drying.webp, kadai.webp, black-seed.png, makhana-1.png … makhana-4.png, lifestyle-cheese.webp, lifestyle-classic.webp`

1:1 vala lifestyle photos `assets/story/square/` ma muko (product page mate).

**Code thi banavvanu (photo nathi):** aakash nu gradient, dhummas, suraj, paani na ripples, Scene 2 nu lotus (SVG), ane Scene 6 na masala particles.

**Note for Claude Code:** `leaves.png`, `black-seed.png` ane `makhana-*.png` safed background vala che. Ena background `rembg` thi kadhi ne transparent WebP banavo. Koi photo na khune AI watermark (✦) hoy to crop kari nakho.

Pachhi Claude Code ma ek pachhi ek aa prompts aapo.

### Phase 0: Navo project ane assets
```
Read STORY_BRIEF.md fully. We are building the Foxbowl makhana website from scratch in this folder. First:
1) Create a new project here: React + Vite + TypeScript + Tailwind CSS, with GSAP (ScrollTrigger, MotionPathPlugin), Lenis, Framer Motion, React Router (one router only) and Zustand. Initialize git with a .gitignore that includes node_modules, dist and .env* files.
2) Process images from ./assets into src/assets:
   - In assets/story, remove the white background from leaves, black-seed and makhana-* using rembg (pip install rembg) and save as transparent WebP. Crop any small AI watermark (✦) in image corners.
   - Convert all photos to WebP (max 2400px wide, quality 80) with sharp; transparent images keep alpha. Keep originals in ./assets untouched.
   - Copy brand logo and favicons into public/.
3) Create src/data/products.ts using assets/old-reference/products.ts as a reference for product details, mapped to the new packet images. List any duplicate or unclear product names so I can correct them.
4) Set up one design system: fonts Fraunces (display) + Inter (body) only; color tokens per the brief. Do not use CSS scroll-behavior: smooth (Lenis handles scrolling).
5) Create a basic layout (header, footer, routes: /, /shop, /product/:slug, /recipes, /recipes/:slug), run the dev server and show me a summary.
```

### Phase 1: Plan
```
Enter plan mode. Using section 2 of STORY_BRIEF.md, plan the home page "From Pond to Bowl" scroll story (Scenes 1–7). Use GSAP ScrollTrigger (pin + scrub) with Lenis, one master timeline per scene, and transform/opacity-only animations. List components, assets used per scene, and the mobile/reduced-motion fallback. Do not write code yet.
```

### Phase 2: Scenes 1–2
```
Build Scene 1 (dawn pond, 3 parallax layers, moving mist, camera push-in) and Scene 2 (SVG lotus that blooms petal by petal on scroll, background shifting to soft pink). Must run at 60fps. Then start the dev server and tell me what to check.
```

### Phase 3: Scenes 3–4
```
Build Scene 3 (pod opens, seeds drop into water with ripples, harvest photo revealed through a circular mask) and Scene 4 (golden background, rotating sun, drying photo with parallax, count-up "2–3 days under the sun").
```

### Phase 4: Scenes 5–6
```
Build Scene 5 (dark kadai, black seed shakes and glows, then POPs into a white makhana with 30–40 makhana cutouts bursting outward, slight screen shake, optional muted-by-default pop sound toggle) and Scene 6 (floating makhana with falling spice particles and flavour names appearing one by one).
```

### Phase 5: Scene 7, packet ni entry
```
Build Scene 7: background transitions to Foxbowl cream/orange, makhana fall into the packet as the real packet (packet-front and packet-back images) rises from below, then flips with rotateY swapping front/back images at 90° (never show a mirrored image), with nutrition badges popping in around it, big headline and Shop Now CTA. Then release the pin into normal scroll.
```

### Phase 6: Baki na sections
```
Build the remaining home sections in the same design: Best Sellers (top 3 from products.ts with 3D tilt), Why Foxbowl, Makhana vs Chips, About Us (placeholder founder cards I will fill), Testimonials marquee, FAQ, Contact, Footer. Rewrite all copy for Foxbowl makhana — remove any restaurant/catering/chef text. Fix duplicate product names in products.ts (ask me for the correct names).
```

### Phase 7: Shop, Product, Recipes
```
Build the Shop, Product Details and Recipes pages in the same design system as described in section 3 of STORY_BRIEF.md, with a Zustand cart (persisted to localStorage) and a slide-in cart drawer.
```

### Phase 8: Polish
```
Act as a senior designer and performance engineer. Check every scene at 1440px, 1024px and 375px widths, fix overflow and pin glitches, refresh ScrollTriggers on route change, add reduced-motion fallbacks, lazy-load below-the-fold images, and make sure Lighthouse performance is above 85. Then run a production build.
```

---

## 6. Client pase thi mangavvanu

- Products na sacha naam, price ane size (atyare be products nu naam ek sarkhu che)
- Founders na photos, naam, role ane 2-3 line ni story
- Phone, email, address, Instagram link
- 4-5 sacha customer reviews
