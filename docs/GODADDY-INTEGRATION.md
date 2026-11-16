# Keeping GoDaddy: integration options

Peter wants to keep his existing GoDaddy website. Nothing here changes his hosting, DNS or site. **The right option depends on which GoDaddy product he actually has — to confirm before promising anything.**

## What still needs confirming (ask Peter / check his account)

1. Which product hosts brabantlodge.com: **Websites + Marketing** (site builder), or a **Web Hosting** plan (cPanel / Linux)? The site's markup suggests the GoDaddy site builder, but this is unconfirmed.
2. Who controls the domain's DNS (GoDaddy account login) and whether Peter agrees to a subdomain such as `book.brabantlodge.com`.
3. Whether Peter wants enquiries emailed, stored in a database, or both, and who receives them.
4. Real capacity and overlap rules (see README).

## Option 1 — Websites + Marketing (site builder)

* GoDaddy's custom **HTML / code section** embeds your code inside an **iframe**. GoDaddy's help notes the embed may not respond to screen size, should use HTTPS, may need its height set manually, and that GoDaddy does not support third-party code. Scripts cannot reach the surrounding page.
* It **cannot run a Node.js server**. It could display this front end only if the app is hosted elsewhere (Options 2/3) and embedded by URL, or as a static bundle hosted elsewhere.
* Fit: acceptable for a simple "Book now" link or an iframe; poorer for a polished iPad/mobile experience, deep links and accessibility. Link-out to a subdomain is usually cleaner.

## Option 2 — GoDaddy Web Hosting / Node.js hosting

* This preview is a **static build**: it can be uploaded to a sub-folder of ordinary GoDaddy web hosting (e.g. `/booking-preview/`) with no server at all.
* A real phase-one backend (storing enquiries, sending email, login) needs server code. GoDaddy advertises a separate **Node.js Hosting** product (upload a zip or connect GitHub, tied to a Web Hosting plan, apps run as persistent processes). Plan eligibility, Node version and limits were not verified against GoDaddy's own documentation — confirm before choosing it.
* Fit: good if Peter's plan supports it; otherwise host the backend elsewhere.

## Option 3 — Dedicated booking subdomain (recommended default, if Peter agrees)

* Add `book.brabantlodge.com` as a **CNAME** (a CNAME must point to a hostname, not an IP) in GoDaddy DNS, pointing at wherever the booking app lives. DNS changes typically take around an hour to apply.
* The existing site gets a plain "Book a trip" button/link to the subdomain. The existing site is untouched and keeps GoDaddy hosting; the booking app can use a host suited to its needs.
* Requires DNS access and Peter's consent; do not change DNS before then.

## Conditional recommendation

If Peter has Websites + Marketing: link from the existing Booking page to a subdomain-hosted app (Option 3), optionally with an iframe fallback. If he has Web Hosting with Node support: Option 2 may host everything. Final choice only after the questions above are answered.

## Sources checked (Nov 2026)

* GoDaddy help — HTML or custom code not displaying properly: https://www.godaddy.com/help/troubleshoot-html-or-custom-code-not-displaying-properly-28025
* GoDaddy Node.js hosting FAQ: https://www.godaddy.com/en/help/godaddy-nodejs-hosting-faq-42915
* GoDaddy help — Add a subdomain: https://godaddy.com/help/create-a-subdomain-4080 · Manage DNS records: https://www.godaddy.com/help/-680
