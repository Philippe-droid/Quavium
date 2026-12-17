# Quavium AI website

Public website for **Quavium AI** (quavium.com), which builds automations and AI agents, and trains and creates custom models and tools. The site is aimed at businesses and AI teams and built to book free consults. Plain static HTML/CSS/JS, no build step. On Vercel, set the project Root Directory to `website`.

```
index.html        the homepage
privacy.html      privacy policy (draft)
terms.html        terms of use (draft)
styles.css        design system + layout
script.js         interactions (no dependencies)
assets/favicon.svg
assets/media/      RL race-car clip + poster
```

Run locally: `python3 -m http.server` and open http://localhost:8000.

## Purpose and content

Quavium AI builds automations, agentic workflows, and model training and creation (SFT, RL; custom models and tools) for businesses, plus data collection, evaluation sets and hard tasks for AI labs. The site leads with the "ladder": prompting and automation first, agents next, a trained model only when nothing simpler works. Sections: hero with a live reinforcement-learning simulation (a population of small neural-network drivers learning the track by neuroevolution, all in `script.js`), statement, the ladder (sticky scroll), seven services, ordered from automation up to model training and creation, why train a model, proof (real RL training runs in `assets/media/runs/`, played in order from early crashes to the finished lap), four-step process with the data question, work built by the team, the free-automation offer, industries, contact form, FAQ, footer.

Content rules (updated Dec 2026): demos, interactive visuals and team work examples are allowed. Keep numbers honest: anything illustrative is labelled as such. The free consult includes one automation the team can build in about a day.

**Book a free consult** is the main call to action. Every CTA scrolls to the enquiry form in `#contact` (built at the bottom of `script.js`). It asks for name, work email, company, phone (optional), what they're looking for and a short description, plus a consent box.

Where submissions go is set in the `BOOKING` object near the bottom of `script.js`:
- `ENDPOINT`: the Google Apps Script web app URL that saves each enquiry to a Google Sheet (and can email you). Setup steps are at the top of `scripts/booking-sheet.gs`. Until it is set, submitting shows an error asking people to email `hello@quavium.com`.
- `SCHEDULER`: the Google Calendar booking page (https://calendar.app.google/yBasuK3fWG56qXqf8). It is shown only on the thank-you screen, after the form is sent, so every booking comes with an enquiry.

Before launch: have the privacy policy and terms reviewed, and add the legal company name and governing law. Add the social share image (`assets/og.png`, 1200×630).

## Brand

Background `#08090b`, paper `#f1efe9`, accent apex orange `#ff5a1f` (`#ff8a4c` lighter), data blue `#7cc4ff`. Fonts: Bricolage Grotesque (display), Inter (body), JetBrains Mono (labels), Instrument Serif italic (emphasis).

## SEO and AI visibility

- Service pages (one per service, each with Service, FAQPage and BreadcrumbList schema and the booking form pre-set to that service): `ai-automation/`, `ai-agents/`, `custom-models/`, `model-training/`. The home page links to each from its service row and the footer.
- `robots.txt` allows every crawler, including AI crawlers, and points to `sitemap.xml`. Update `lastmod` in the sitemap when a page changes.
- `llms.txt` is a plain-language summary for AI assistants. Keep it in step with the services and work on the site.
- Every page has a unique title under 60 characters, a meta description under 155 and a canonical URL on https://quavium.com.
