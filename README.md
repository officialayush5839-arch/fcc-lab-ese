# FCC Lab ESE

**Foundations of Cloud Computing Lab Exam Preparation** — A lightweight, responsive, installable Progressive Web Application (PWA) containing all 28 practical questions and solutions for Linux, Networking, Git, and AWS.

## Features

- **28 Complete Lab Questions**: Preserves all original Linux, Networking, Git, and AWS practical solutions and explanations.
- **Quick Question Navigation**: Responsive `Q1`–`Q28` jump grid with active question highlighting and smooth scrolling.
- **One-Click Copy Code**: Every command block includes a `Copy Code` button with `"Copied!"` feedback and clipboard fallback.
- **Offline-Ready PWA**: Caches all pages, styles, scripts, and icons via `service-worker.js` for reliable offline access.
- **Installable**: Supports desktop (Chrome/Edge), Android, and iOS Add to Home Screen.

## Project Structure

```text
fcc-lab-ese/
├── index.html
├── manifest.webmanifest
├── service-worker.js
├── offline.html
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   └── icons/
│       ├── icon-192.png
│       ├── icon-512.png
│       ├── icon-maskable-512.png
│       ├── apple-touch-icon.png
│       └── favicon-32.png
├── vercel.json
├── .gitignore
└── README.md
```

## Local Development

Serve the directory with any static HTTP server:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.
