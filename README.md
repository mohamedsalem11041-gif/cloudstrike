# ☁️ CloudStrike — Cloud Intelligence Solutions

> AWS cloud architecture & managed operations for brands that refuse to compromise.

---

## 📁 Project Structure

```
CloudStrike/
│
├── index.html              # Main single-page website
│
├── css/
│   ├── reset.css           # CSS reset & base normalization
│   ├── variables.css       # Design tokens (colors, spacing, fonts, timing)
│   ├── main.css            # Base styles, typography, layout helpers
│   ├── components.css      # Navbar, buttons, cards, forms, tabs, tooltips
│   ├── sections.css        # Hero, services, arch, stats, pricing, footer
│   ├── animations.css      # Keyframes, scroll reveal, tilt, toast
│   └── responsive.css      # Breakpoints (xl/lg/md/sm)
│
├── js/
│   ├── particles.js        # Canvas particle system (hero background)
│   ├── arch-diagram.js     # Live AWS architecture canvas diagram
│   ├── animations.js       # Scroll reveal, tilt cards, typing, parallax
│   ├── navbar.js           # Scroll behavior, mobile toggle
│   ├── tabs.js             # Tab switching + AWS layer animation
│   ├── counters.js         # Animated number counters on scroll
│   ├── form.js             # Form validation, submission, toast notifications
│   └── main.js             # Entry point, preloader, pricing toggle, back-to-top
│
├── assets/
│   ├── images/             # Add your brand photos here
│   ├── icons/              # Custom icon files (SVG)
│   ├── svg/                # Illustration SVGs
│   └── logo/               # CloudStrike logo files
│
└── README.md               # This file
```

---

## 🚀 Getting Started

1. **Open directly in browser**
   ```bash
   open index.html
   # or simply double-click index.html
   ```

2. **Serve locally** (recommended for full JS feature support)
   ```bash
   # Using Python
   python -m http.server 8080

   # Using Node.js
   npx serve .

   # Using VS Code Live Server extension
   # Right-click index.html → "Open with Live Server"
   ```

3. Visit `http://localhost:8080`

---

## 🎨 Design System

### Color Palette
| Token | Hex | Usage |
|-------|-----|-------|
| `--clr-void` | `#03060f` | Page background |
| `--clr-deep` | `#060d1e` | Section alternates |
| `--clr-navy` | `#0a1628` | Card backgrounds |
| `--clr-blue-core` | `#1565c0` | Primary brand blue |
| `--clr-blue-bright` | `#1e88e5` | Interactive / links |
| `--clr-blue-sky` | `#42a5f5` | Accents / highlights |
| `--clr-cyan` | `#00e5ff` | Signature color / CTAs |

### Typography
- **Display / Headings:** Exo 2 (Google Fonts)
- **Body:** Inter (Google Fonts)
- **Mono / Code:** JetBrains Mono (Google Fonts)

### Button Variants
```html
<a class="btn btn-primary">Primary</a>
<a class="btn btn-cyan">Cyan CTA</a>
<a class="btn btn-outline">Outline</a>
<a class="btn btn-ghost">Ghost</a>

<!-- Sizes -->
<a class="btn btn-sm">Small</a>
<a class="btn btn-lg">Large</a>
<a class="btn btn-xl">XL</a>

<!-- Pulse animation -->
<a class="btn btn-cyan btn--pulse">Pulsing CTA</a>
```

---

## ⚙️ Key Features

### Particle System (`particles.js`)
- Interactive canvas with 80 nodes
- Mouse-attraction physics
- Connecting lines based on proximity
- Pauses when tab is hidden (performance)

### AWS Architecture Diagram (`arch-diagram.js`)
- Live canvas-rendered architecture
- Animated data packet flow
- Interactive node hover
- Auto-spawns packets every 1.2s

### Scroll Reveal (`animations.js`)
- `.reveal` — fade + slide up
- `.reveal-left` / `.reveal-right` — directional
- `.reveal-scale` — scale in
- `.stagger-children` — staggered child reveals

### Animated Counters (`counters.js`)
```html
<span data-counter="99.9" data-counter-suffix="%">99.9%</span>
```

### Contact Form (`form.js`)
- Live field validation on blur
- Email format checking
- Loading state on submit
- Toast notification on success

### Typing Effect (`main.js`)
```html
<span id="hero-typewriter"></span>
<!-- Words defined in main.js initHeroHeadline() -->
```

---

## 🛠️ Customisation Guide

### Change Brand Colors
Edit `css/variables.css` — all colors are CSS custom properties.

### Update Navigation Links
Edit the `<nav>` section in `index.html`.

### Add / Remove Services
Duplicate or remove `<article class="card feature-card">` blocks in the Services section.

### Change Typewriter Words
In `js/main.js`, update the `words` array in `initHeroHeadline()`:
```js
const words = ['Cloud Architecture', 'AWS Solutions', 'Your Custom Text'];
```

### Add Real Form Submission
In `js/form.js`, replace the `await new Promise(resolve => setTimeout(...))` line with your API call:
```js
await fetch('/api/contact', {
  method: 'POST',
  body: JSON.stringify(formData),
  headers: { 'Content-Type': 'application/json' },
});
```

### Update Pricing
Find the pricing section in `index.html` and update `data-monthly` and `data-annual` attributes.

---

## 📱 Responsive Breakpoints

| Breakpoint | Width | Notes |
|-----------|-------|-------|
| Default | > 1280px | Full desktop layout |
| XL | ≤ 1280px | Slight type scale reduction |
| LG | ≤ 1024px | Mobile nav, stacked hero |
| MD | ≤ 768px | Single-column sections |
| SM | ≤ 480px | Compact cards & type |

---

## 🌐 Deployment

### Static Hosting (recommended)
- **AWS S3 + CloudFront** — naturally 😄
- Netlify, Vercel, GitHub Pages

### AWS S3 Deploy
```bash
aws s3 sync . s3://your-bucket-name --exclude ".git/*" --exclude "README.md"
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"
```

---

## 📄 License

Built exclusively for CloudStrike. All rights reserved © 2025.

---

*Built with ☁️ by CloudStrike — We architect clouds, not excuses.*
