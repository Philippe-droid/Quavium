# Quavium AI website

Public website for **Quavium AI** (quavium.com), which designs hard tasks for frontier models, judges model responses and writes expert training data. The site is aimed at clients (AI teams) and built to win trust and book calls. Plain static HTML/CSS/JS, no build step. On Vercel, set the project Root Directory to `website`.

```
index.html        the homepage
privacy.html      privacy policy (draft)
terms.html        terms of use (draft)
styles.css        design system + layout
script.js         interactions (no dependencies)
assets/favicon.svg
```

Run locally: `python3 -m http.server` and open http://localhost:8000.

## Purpose and content

The site's job is to show that Quavium AI is a real, established company without naming the founders. Plain landing page, no examples, icons or card panels. Sections: hero with a subtle dot grid, belief statement that lights up as you scroll, what we do (four services), how we work (three principles and three engagement steps), security and confidentiality (four points), FAQ, closing call to action, footer. Plus `privacy.html` and `terms.html`.


Rules: no names, backgrounds, stats, client logos, testimonials or made-up numbers, and nothing that implies existing clients. Keep copy general rather than spelling out process.

**Book a call** is the only call to action. Every `[data-book]` button opens a pop-up enquiry form (built in `script.js`, styled under "Book a call pop-up" in `styles.css`) on every page. It asks for first and last name, work email, phone (optional), company, role, website (optional), what they need, field, start date, a description and how they heard about us, plus a consent box.

Where submissions go is set in the `BOOKING` object near the bottom of `script.js`:
- `ENDPOINT`: the Google Apps Script web app URL that saves each enquiry to a Google Sheet (and can email you). Setup steps are at the top of `scripts/booking-sheet.gs`. Until it is set, submitting shows an error asking people to email `hello@quavium.com`.
- `SCHEDULER`: optional Cal.com or Calendly link, offered on the thank-you screen.

Before launch: have the privacy policy and terms reviewed, and add the legal company name and governing law. Add the social share image (`assets/og.png`, 1200×630).

## Brand

Background `#07090a`, ink `#edefec`, accent `#8be36b`, secondary accents `#6be3d4` / `#e3d46b`. Fonts: Geist (UI), Geist Mono (labels), Instrument Serif italic (emphasis).
