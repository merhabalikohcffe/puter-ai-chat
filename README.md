# PuterChat

<p align="center">
  <img src="assets/banner.png" alt="PuterChat Banner" width="100%">
</p>

<p align="center">
  <strong>AI-powered chat & image generation with 135+ models. No backend, no API keys.</strong>
</p>

<p align="center">
  <a href="https://yousofebrahimi.github.io/puter-ai-chat/">🚀 Live Demo</a> •
  <a href="#features">Features</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#models">Models</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Built%20with-Puter.js-7c3aed?style=flat-square&logo=puter" alt="Puter.js">
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License">
  <img src="https://img.shields.io/badge/HTML-5-blue?style=flat-square&logo=html5" alt="HTML5">
  <img src="https://img.shields.io/badge/Live-Demo-22c55e?style=flat-square" alt="Live Demo">
  <img src="https://img.shields.io/badge/Version-2.0-purple?style=flat-square" alt="Version">
</p>

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [Available Models](#available-models)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Features

- **AI Chat with Streaming** — Watch responses appear token-by-token in real time
- **No Backend Required** — Everything runs in the browser via Puter.js
- **No API Keys** — Users pay for their own AI usage through Puter (zero cost to host)
- **Multi-Model Support** — Switch between 6 AI models from 4 providers on the fly
- **Cloud Storage** — Conversations saved to Puter KV cloud (requires sign-in)
- **Guest Mode** — Chat without an account (uses localStorage)
- **System Prompt** — Optional per-session system prompt to customize AI behavior
- **Stop Generation** — Abort AI responses mid-stream with the stop button
- **Markdown Rendering** — Code blocks, tables, lists, links, blockquotes, bold, italic
- **Code Copy** — One-click copy button on every fenced code block
- **Export to Markdown** — Download any conversation as a `.md` file
- **Clear All Conversations** — Bulk delete with confirmation dialog
- **Animated Glassmorphism UI** — Frosted glass panels with floating gradient orbs
- **Responsive Design** — Collapsible sidebar on mobile with hamburger menu
- **Toast Notifications** — Non-intrusive feedback for all actions
- **Keyboard Shortcuts** — Enter to send, Shift+Enter for newline, Escape to close panels

## Tech Stack

- **HTML/CSS/JavaScript** — Single-file, zero build tools
- **Puter.js v2** — Authentication, AI chat, and cloud key-value storage
- **Google Fonts** — Inter (400, 500, 600, 700 weights)
- **No frameworks** — Vanilla JS with an IIFE architecture
- **No backend** — Puter's cloud services serve as the backend

## Spreadsheet editor

The **Tablo** view embeds FortuneSheet. Editing and automatic saving run in the browser; workbook data stays in that browser's local storage unless the user exports it. The editor needs no Document Server, database, or spreadsheet backend. XLSX/CSV import and export are provided by FortuneExcel.

The static bundle is committed under `assets/`. To regenerate it after changing the spreadsheet source, install the pinned packages with `npm ci` and run `npm run build:sheet`. The Render static site serves the generated files directly; Node.js is not required to use the live site.

## Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- An HTTP server (Puter.js does not work with `file://` protocol)
- A [Puter](https://puter.com) account (optional — guest mode available)

No Node.js, Python, or any programming language is required to *use* the app. You only need a way to serve the HTML file over HTTP.

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/YousofEbrahimi/puter-ai-chat.git
cd puter-ai-chat
```

### 2. Serve Locally

Puter.js requires an HTTP server for security reasons (CORS, auth popups). Pick one:

**Python (simplest):**

```bash
# Python 3
python -m http.server 8080

# Python 2
python -m SimpleHTTPServer 8080
```

**Node.js (if installed):**

```bash
npx http-server -p 8080
```

**PHP (if installed):**

```bash
php -S localhost:8080
```

**Live Server (VS Code extension):**

Right-click `index.html` → "Open with Live Server"

### 3. Open in Browser

```
http://localhost:8080
```

### 4. Start Chatting

- Click **Sign In with Puter** to save conversations to the cloud, or
- Click **Continue as Guest** to chat without an account

That's it. No configuration, no API keys, no database setup.

## How It Works

PuterChat is built entirely on [Puter.js](https://docs.puter.com/), an open-source JavaScript SDK that provides:

### Authentication

```javascript
// Sign in (opens Puter popup)
await puter.auth.signIn();

// Get current user
const user = await puter.auth.getUser();
```

### AI Chat (Streaming)

```javascript
const response = await puter.ai.chat(messages, {
    model: 'gpt-4o-mini',
    stream: true
});

for await (const chunk of response) {
    // chunk.text contains each token
    process.stdout.write(chunk.text);
}
```

The `messages` parameter accepts an array of `{role, content}` objects:

```javascript
const messages = [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: 'Hello!' }
];
```

### Cloud Key-Value Storage

```javascript
// Save
await puter.kv.set('key', 'value');

// Load
const value = await puter.kv.get('key');

// Delete
await puter.kv.del('key');
```

PuterChat stores conversation metadata under `pc_conversations` and individual message histories under `pc_msgs_{id}`.

## Architecture

### How the App Is Organized

The entire application lives in a single `index.html` file with three sections:

```
┌─────────────────────────────────────┐
│  <style>  — All CSS (glassmorphism) │
├─────────────────────────────────────┤
│  <body>   — HTML structure          │
├─────────────────────────────────────┤
│  <script> — All JavaScript (IIFE)   │
└─────────────────────────────────────┘
```

### JavaScript Architecture

Everything runs inside a single IIFE (Immediately Invoked Function Expression) with no global state:

```javascript
(() => {
    'use strict';

    // ── State ──
    let currentUser = null;
    let isGuest = false;
    let currentModel = 'gpt-4o-mini';
    let conversations = [];
    let activeConvId = null;
    let isStreaming = false;
    let abortController = null;

    // ── DOM Refs (cached once) ──
    const el = (id) => document.getElementById(id);

    // ... all functions ...

    // ── Init ──
    initAuth();
})();
```

### Data Flow

```
User types message
    ↓
sendMessage() called
    ↓
Message appended to local msgs[] array
    ↓
Saved to Puter KV (or localStorage for guests)
    ↓
puter.ai.chat() called with streaming: true
    ↓
for await...of loop processes each chunk
    ↓
Markdown rendered and inserted into DOM
    ↓
Full response saved back to storage
```

### Storage Strategy

| Mode | Conversation List | Messages |
|------|------------------|----------|
| **Signed In** | `puter.kv.get('pc_conversations')` | `puter.kv.get('pc_msgs_{id}')` |
| **Guest** | In-memory (lost on refresh) | `localStorage.getItem('pc_guest_{id}')` |

### CSS Design System

The glassmorphism design uses CSS custom properties:

```css
--glass-bg: rgba(255, 255, 255, 0.06);
--glass-border: rgba(255, 255, 255, 0.12);
--glass-blur: 20px;
--accent-gradient: linear-gradient(135deg, #7c3aed, #06b6d4);
```

Background animation uses three blurred orbs with CSS keyframe animations (15-25 second cycles).

### Responsive Breakpoint

Single breakpoint at `768px`:
- Sidebar becomes a slide-in drawer (transform-based, not display toggle)
- Overlay backdrop appears behind sidebar
- Hamburger menu button becomes visible
- Quick action grid switches from 2 columns to 1

## Available Models

| Provider | Model ID | Display Name |
|----------|----------|--------------|
| OpenAI | `gpt-4o-mini` | GPT-4o Mini (default) |
| OpenAI | `gpt-4o` | GPT-4o |
| Anthropic | `claude-sonnet-4-20250514` | Claude Sonnet 4 |
| Anthropic | `claude-3-5-haiku-20241022` | Claude 3.5 Haiku |
| Google | `gemini-2.0-flash` | Gemini 2.0 Flash |
| DeepSeek | `deepseek-chat` | DeepSeek Chat |

Models can be switched mid-conversation. Each user pays for their own usage through Puter — there are no API keys to manage.

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Send message (when input has text) |
| `Shift + Enter` | Insert newline in textarea |
| `Escape` | Close model dropdown and/or sidebar |

## Project Structure

```
puter-ai-chat/
├── index.html    # Complete app (HTML + CSS + JS) — single file
├── README.md     # This documentation
├── LICENSE       # MIT License
└── .gitignore    # Git ignore rules
```

## Deployment

### GitHub Pages (Free)

1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Set source to **main branch** / **root**
4. Your app is live at `https://YousofEbrahimi.github.io/puter-ai-chat/`

### Netlify (Free)

1. Drag-and-drop the `puter-ai-chat` folder to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Done — instant deployment

### Vercel (Free)

```bash
npm i -g vercel
cd puter-ai-chat
vercel
```

### Any Static Host

Since it's a single HTML file, you can host it anywhere that serves static files:
- Cloudflare Pages
- AWS S3 + CloudFront
- GitHub Gist (via [bl.ocks.org](https://bl.ocks.org))
- Even a USB drive (with a local server)

## Troubleshooting

### "Puter.js Error: Unsupported Protocol"

**Problem:** You opened `index.html` directly via `file:///`.

**Solution:** Puter.js requires an HTTP server. Use one of the methods in [Getting Started](#2-serve-locally).

### Sign-In Popup Blocked

**Problem:** The browser blocked the Puter sign-in popup.

**Solution:** Allow popups for `localhost` or your deployment domain, then try again.

### Conversations Not Saving

**Problem:** You're in guest mode.

**Solution:** Sign in with a Puter account. Guest conversations are stored in `localStorage` and may be lost when the browser clears data.

### AI Response Errors

**Problem:** The AI returned an error message.

**Solution:** The model may be temporarily unavailable or rate-limited. Try:
1. Switching to a different model
2. Waiting a moment and trying again
3. Checking [Puter's status](https://status.puter.com)

### Blank Page / White Screen

**Problem:** The page loads but shows nothing.

**Solution:**
1. Open browser DevTools (F12) → Console tab
2. Check for JavaScript errors
3. Ensure `https://js.puter.com/v2/` is accessible (not blocked by firewall/adblocker)

## Contributing

Contributions are welcome! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

[MIT](LICENSE) — use freely in personal and commercial projects.

---

Built with [Puter.js](https://docs.puter.com/) — the open-source cloud platform for web apps.
