# Local business website + Google Sheets lead capture + FAQ chat (₹0 to run)

A demo site for a coaching centre. It's your **sales demo** for Indian small businesses and a portfolio piece for Upwork/Fiverr/Contra.

**Features**
- Responsive single-page site (plain HTML/CSS/JS, no build step), hosted free on GitHub Pages or Vercel
- Enquiry form → Google Sheet + email alert to the owner, through Google Apps Script (free, and the data stays in the owner's Google account)
- Honeypot spam protection, and blocking of spreadsheet formula injection
- 24×7 FAQ chat widget that runs entirely in the browser (keyword matching, **no API cost**), logs unanswered questions and falls back to WhatsApp
- A "WhatsApp us" click-to-chat button
- Can be upgraded to an OpenAI-powered bot (see `../3_ai_faq_bot`) for the Pro package

## Run locally
Open `index.html` in a browser, or run `python -m http.server 8000` in this folder and visit http://localhost:8000.
With `sheetEndpoint` empty it runs in **demo mode**: leads are saved to the browser's localStorage. Check DevTools → Console.

## Deploy free on GitHub Pages
1. Push this folder to a public repo, e.g. `local-business-site-demo`.
2. Repo → Settings → Pages → Source: "Deploy from a branch" → Branch `main`, folder `/ (root)` → Save.
3. Your site goes live at `https://<username>.github.io/local-business-site-demo/` within about a minute.

## Connect the Google Sheet (about 5 min, use the client's Google account)
1. Create a Google Sheet → Extensions → Apps Script → paste `apps_script.gs` → set `OWNER_EMAIL` → Save.
2. Deploy → New deployment → Web app → Execute as **Me** → Access **Anyone** → Deploy → authorise.
3. Copy the Web App URL → paste it into `sheetEndpoint` in `script.js` → commit and push.
4. Submit the form from your phone and check that a row appears and an email arrives.

## Customising for a new client (45–60 min)
1. Edit the `config` block at the top of `script.js`: name, WhatsApp number, FAQs (keys = words customers might type).
2. Edit the text in `index.html`: hero, courses/services, fees, address, map query, footer. Remove the yellow demo banner.
3. Change `--brand` and `--accent` in `style.css` to match their logo.
4. Swap the map `src` to `https://www.google.com/maps?q=<business+name+city>&output=embed`.
