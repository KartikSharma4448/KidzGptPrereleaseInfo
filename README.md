# KidzGPT — Public Launch Website

Production-ready static website for **KidzGPT**, an AI-powered, curriculum-aware interactive learning platform for Classes 1–12 across Indian and international education systems (currently in pre-release development).

## Files

- `index.html` — Main entry point (semantic HTML5, Open Graph metadata, accessible interactive sections, FAQ, and institutional pilot registration modal).
- `styles.css` — Compiled, minified production CSS (no runtime Tailwind Play CDN script required).
- `app.js` — Interactive application logic (3D Atomic Explorer, Smart Board Live Grapher, Curriculum AI Tutor switcher, 5-Group Class Adaptation Matrix, Interactive Water Cycle & pH Lab previews, Teacher Smart Board drawing canvas with circle/triangle/rectangle shape snapping, 14-component architecture filter, theme persistence, and accessible modal).
- `favicon.svg` — Vector brand icon.
- `robots.txt` — Search crawler directive.

## Local Preview

Open `index.html` directly or serve the `Final web` directory with any static HTTP server:

```bash
python -m http.server 8080
```

## Deployment

Upload the contents of `Final web/` directly to any static hosting provider:
- **Netlify / Vercel / Cloudflare Pages**: Set publish/output directory to `Final web` (no build command needed).
- **GitHub Pages / Nginx / S3 + CloudFront**: Upload files as-is with `index.html` at the root.

> Note: The Early Access registration modal records demo waitlist submissions client-side (`DEMO REGISTRATION · PRE-RELEASE WAITLIST`). Connect `early-access-form` in `app.js` to your form endpoint (e.g., Formspree, Web3Forms, or your API) when ready to collect live leads.
