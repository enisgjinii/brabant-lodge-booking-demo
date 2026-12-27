# Brabant Lodge — booking enquiry preview

A private, standalone **layout preview** for Brabant Lodge LTD. (Peter Fox), built by ANEN Builds.
It shows how a booking-enquiry experience could replace repetitive spreadsheet and email work while the lodge keeps its existing GoDaddy website.

* **Guest view** — `#/booking`: explore trips, pick a date on an example-availability calendar, see an indicative price, send an enquiry.
* **Lodge dashboard** — `#/admin`: overview, requests (filter / sort / search / notes / status), availability & capacity, guests, settings, CSV export and import preview.

Both views read and write the same demonstration data, so an enquiry submitted as a guest appears in the dashboard straight away.

> Demonstration only. No emails are sent, no payments are taken, nothing is deployed. Data lives in this browser's `localStorage` (not a shared database). Rates and terms are reference figures read from brabantlodge.com and are subject to confirmation for 2027.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
```

Other scripts: `npm run build` (type-check + production build into `dist/`), `npm run preview`, `npm test` (domain logic), `npm run lint`, `npm run typecheck`.

The build uses relative asset paths and hash routing, so `dist/` can be dropped on any static host or sub-folder, or opened from a plain web server, with no rewrite rules.

## Tablet and full-width behaviour

* Layouts use the full browser width. iPad landscape shows calendar + live summary side by side; portrait stacks with a docked summary bar; 1280px+ docks the request details beside the list.
* Touch: larger hit areas on coarse pointers, swipe the calendar to change month, swipe right to close the request panel, iOS safe-area insets, and an installable (Add to Home Screen) web app manifest.
* Motion uses GSAP (ScrollTrigger, Observer) and respects reduced-motion.

## Suggested demo path (about 60 seconds)

See [docs/PRESENTATION.md](docs/PRESENTATION.md). In short: Explore trips → *Enquire* on a package → pick a date → enter details → *Review* → *Submit* → *See it in the lodge dashboard* → change status, add a note → Availability → Export CSV. *Reset demo data* (banner or Settings) returns to the fictional starting records.

## Structure

```
src/domain/      Pure, typed logic — packages, pricing, availability, validation, CSV, seed data (unit-tested)
src/store/       Demo data store (localStorage). The only layer a real API would replace
src/components/  Shared UI: calendar grid, dialog, stepper, field, photo
src/guest/       Guest booking page
src/admin/       Lodge dashboard
src/test/        Vitest suite
public/images/   Photographs from brabantlodge.com (private preview use only — see below)
docs/            GoDaddy options, presentation script, status
```

## Data & assumptions

* **Prices / seasons / terms** come from the lodge's fishing-trips and aurora-trips pages: $6,500 / $9,000 / $12,000 (5/7/10-night fishing), $4,200 / $6,000 (3/6-night aurora), per person, USD, double occupancy, plus 5% GST; single-occupancy surcharges 25% (fishing) and 15% (aurora); deposits $2,100 (fishing) and 25% (aurora).
* **Not invented:** no discounts, large-group rates, licences or gratuities are calculated. Large groups are pointed to the lodge.
* **Example only:** the season windows (fishing Jun 1–Aug 31, aurora Aug 1–Sep 30 2027), every date's availability, and the default capacity (12 per departure) are placeholders. Capacity is editable per date, per month and by default in the dashboard.
* Availability is counted per **arrival date**. How overlapping stays share beds, boats and flights is a rule to confirm with the lodge.
* All guests in the seed data are fictional (`@example.com`).
* **Photographs** are the lodge's own, taken from its public website, used here only for this private preview for the lodge. Replace or get written confirmation before any public use.

## Security note

`/admin` has no login — it is a demo route, not security. A live version needs real authentication and server-side authorization before it stores guest data.

---

## Author & maintainer

**Enis Gjini** — Full-Stack Engineer & founder of [ANEN Builds](https://anenbuilds.com)  
Kosovo · Available worldwide

I build software for products that don't fit into templates — real-time 3D configurators, custom commerce platforms, business software and AI-powered tools — from the first interface to the infrastructure behind it.

**Brabant Lodge — Booking Enquiry Preview** is part of my project portfolio. It is built with React, Vite, TypeScript. See [AUTHOR.md](AUTHOR.md) for my full profile.

[GitHub](https://github.com/enisgjinii) · [Portfolio](https://enis-gjini.framer.website/) · [ANEN Builds](https://anenbuilds.com) · [LinkedIn](https://linkedin.com/in/enisgjinii) · [hello@enis.dev](mailto:hello@enis.dev)
