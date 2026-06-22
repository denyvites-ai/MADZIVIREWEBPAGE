# Madzivire Range High School Website

A static school website for Madzivire Range High School, built with HTML, CSS, and client-side JavaScript.

## What is included

- `index.html` — Home page
- `about.html` — School history, vision, and mission
- `academics.html` — Academic programmes and subjects
- `admissions.html` — Admission requirements and form
- `contact.html` — Contact details
- `news.html` / `post-news.html` — News listing and posting pages
- `portal-login.html` — Portal sign-in page
- `teacher-dashboard.html`, `student-dashboard.html`, `bulk-import.html` — school management interfaces
- `styles.css` — site stylesheet
- `portal.js`, `supabase-config.js` — Supabase integration
- `vendor/` — local third-party library files for offline use

## Local setup

1. Open the project folder in your editor.
2. Install a local web server if you want the best experience:

```bash
python -m http.server 8000
```

3. Open the browser at:

```text
http://localhost:8000
```

> Opening `index.html` directly works for basic pages, but local HTTP is better for scripts and browser security.

## Offline support

The site uses local vendor files under `vendor/` instead of CDN URLs.

Required files in `vendor/`:

- `supabase-js.min.js` — Supabase browser bundle
- `supabase-js.mjs` — Supabase ESM module for functions
- `papaparse.min.js` — PapaParse CSV parser

If these files are placeholders, download the real files and replace them.

## Add background pictures

The hero section uses a background image from `images/hero.jpg`.

To add your own picture:

1. Create a folder named `images` in the project root.
2. Place your photo in that folder and name it `hero.jpg`.
3. Refresh the page to see the new hero background.

If you want a different file name, update the `--hero-bg` value in `styles.css`:

```css
:root{
    --hero-bg: url('images/your-image.jpg');
}
```

### Download commands

```powershell
cd "C:\Users\ZIMSEC EXAMS\Desktop\madzivirewebsite.html\madzivire-range-website\vendor"
Invoke-WebRequest -Uri "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2" -OutFile supabase-js.min.js
Invoke-WebRequest -Uri "https://esm.sh/@supabase/supabase-js@2" -OutFile supabase-js.mjs
Invoke-WebRequest -Uri "https://cdn.jsdelivr.net/npm/papaparse@5.4.1/papaparse.min.js" -OutFile papaparse.min.js
```

## GitHub Pages publishing

1. Install Git if needed: https://git-scm.com/
2. Initialize and commit the repository:

```powershell
cd "C:\Users\ZIMSEC EXAMS\Desktop\madzivirewebsite.html\madzivire-range-website"
git init
git add .
git commit -m "Initial Madzivire Range website commit"
git branch -M main
git remote add origin https://github.com/<YOUR_USER>/<REPO>.git
git push -u origin main
```

3. In GitHub, go to repository **Settings** → **Pages**.
4. Set the source branch to `main` and folder to `/ (root)`.
5. Save and open the site URL shown by GitHub.

## Notes

- Supabase functions and authentication still require a live Supabase backend.
- Do not publish any `service_role` key in client-side files.
- Replace placeholders in `vendor/` before publishing for offline reliability.
- Use `browser console` to check for missing resources or network errors.

## Contact

For support or updates, edit the HTML files and deploy again using GitHub Pages or a static server.
