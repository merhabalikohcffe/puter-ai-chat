# PuterChat — Asset Generation Prompts

Use these prompts to generate assets with any AI image generator
(Midjourney, DALL-E, Gemini, Stable Diffusion, etc.).

Place generated files in `assets/` folder.

---

## 1. Logo (Main)

**Prompt:**
```
Minimalist tech logo for "PuterChat", a gradient from purple (#7C3AED) to cyan (#06B6D4),
abstract speech bubble with sparkle/star icon inside, dark background (#0A0A1A),
clean geometric shapes, no text, modern SaaS style, flat design, vector style
```

**Output:** `assets/logo.png` (512x512 or SVG)

**Used in:** Login screen, sidebar header, favicon

---

## 2. Favicon

**Prompt:**
```
Simple app icon: purple-to-cyan gradient square with rounded corners,
white sparkle/star symbol in center, minimal, no text, 32x32 pixel art style
```

**Output:** `assets/favicon.png` (32x32)

**Used in:** `<link rel="icon">` tag in HTML head

---

## 3. Open Graph / Social Preview Image

**Prompt:**
```
Social media preview for "PuterChat" AI chat app, dark background with floating
purple and cyan gradient orbs, glassmorphism cards showing chat messages,
text "PuterChat" in bold white Inter font, subtitle "AI Chat • No API Keys • Free",
modern SaaS aesthetic, 1200x630 aspect ratio
```

**Output:** `assets/og-image.png` (1200x630)

**Used in:** Open Graph meta tags for social sharing

---

## 4. GitHub Repository Banner

**Prompt:**
```
Wide banner for GitHub repo, dark tech background (#0A0A1A) with animated-looking
gradient mesh in purple (#7C3AED) and cyan (#06B6D4), centered text "PuterChat"
in large white font, subtitle "AI Chat App • Built with Puter.js • Zero Backend",
glassmorphism floating cards showing chat UI mockup, 1500x500 aspect ratio
```

**Output:** `assets/banner.png` (1500x500)

**Used in:** README.md header

---

## 5. App Icons (for use in UI)

These are the icons used throughout the app. Generate as SVG or PNG (24x24 or 32x32).

### 5a. Chat Bubble Icon
**Prompt:** `Simple chat bubble icon, white outline on transparent, 24x24, minimal line art`

### 5b. Send Arrow Icon
**Prompt:** `Paper plane send icon, white outline on transparent, 24x24, minimal line art`

### 5c. Stop Square Icon
**Prompt:** `Square stop button icon, white fill on transparent, 24x24, minimal`

### 5d. Plus/New Icon
**Prompt:** `Plus sign icon for new item, white outline on transparent, 24x24, minimal line art`

### 5e. Delete/Trash Icon
**Prompt:** `Trash can delete icon, red outline on transparent, 24x24, minimal line art`

### 5f. Download/Export Icon
**Prompt:** `Download arrow icon, white outline on transparent, 24x24, minimal line art`

### 5g. Menu/Hamburger Icon
**Prompt:** `Three horizontal lines hamburger menu icon, white outline on transparent, 24x24, minimal`

### 5h. Copy Icon
**Prompt:** `Two overlapping squares copy icon, white outline on transparent, 24x24, minimal`

**Output:** Place all icons in `assets/icons/`

**Used in:** Replace inline SVGs in index.html

---

## 6. Placeholder Avatar Images (Optional)

If you want custom avatars instead of text initials:

### AI Avatar
**Prompt:** `Circular robot/AI avatar, purple-to-cyan gradient border, abstract face with sparkle eyes, dark background, modern tech style, 64x64`

### User Avatar
**Prompt:** `Circular user silhouette avatar, purple gradient background, minimal flat design, 64x64`

**Output:** `assets/ai-avatar.png`, `assets/user-avatar.png`

---

## File Structure After Generation

```
puter-ai-chat/
├── assets/
│   ├── favicon.ico          # or favicon.png
│   ├── logo.png             # Main logo
│   ├── og-image.png         # Social preview
│   ├── banner.png           # GitHub banner
│   ├── ai-avatar.png        # AI avatar (optional)
│   ├── user-avatar.png      # User avatar (optional)
│   ├── icons/
│   │   ├── chat.svg
│   │   ├── send.svg
│   │   ├── stop.svg
│   │   ├── plus.svg
│   │   ├── delete.svg
│   │   ├── download.svg
│   │   ├── menu.svg
│   │   └── copy.svg
│   └── PROMPTS.md           # This file
├── index.html
├── README.md
├── LICENSE
└── .gitignore
```

---

## After Generating

1. Place files in the `assets/` folder as shown above
2. Tell me the paths and I'll update index.html to reference them
3. For the favicon, add to HTML head:
   ```html
   <link rel="icon" type="image/png" href="assets/favicon.png">
   ```
4. For the OG image, add to HTML head:
   ```html
   <meta property="og:image" content="https://YousofEbrahimi.github.io/puter-ai-chat/assets/og-image.png">
   ```
