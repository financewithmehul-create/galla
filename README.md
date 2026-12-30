# Galla

A website for selling courses, private groups, sessions and files from one link.
Plain HTML, CSS and JavaScript, with no build step.

Live site: https://galla-new.vercel.app

- `index.html`, `pricing.html`, `login.html`, `legal.html`: the public pages
- `admin/`: admin screens on sample data. There is no login, so it is left out of the live site by `.vercelignore`
- `js/config.js`: brand name, email, currency and fee
- `DESIGN.md`: the design system

## Run it locally

    python -m http.server 4173

Then open http://localhost:4173. The admin is at http://localhost:4173/admin/.

## Not connected yet

Sign-in and payments are front end only. The fee, policies and contact email are placeholders.
