# Status: unfinished or unverified

## Verified (Nov 2026, Chromium in the Claude desktop browser pane + Vitest)
* Typecheck, ESLint, production build and 23 unit tests pass (pricing, GST, single surcharge, season rules, availability, CSV round-trip, import mapping/validation, form validation, store flow).
* Full guest→admin journey: package → date → validation errors → review → submit → success → request appears → status change, note, capacity change → CSV import preview/import → CSV export → persistence across reload → reset.
* No horizontal overflow at 390, 768 and 1440 px; images load; unknown routes show a 404 page; arrow/PageUp/PageDown keyboard navigation on the calendar.

## Not verified / known limits
* iPad landscape (1024 px) and portrait (768 px) were inspected in an emulated viewport. Not tested on a physical iPad, Safari or Firefox, or with a screen reader.
* The exported CSV was inspected as text only, not opened in Excel / Google Sheets.
* Mobile admin table cards and the request drawer at 390 px were checked for overflow only, not closely reviewed.
* Data is per-browser `localStorage`: no sync between devices, no real email, no backend, no authentication.
* Availability is a simplified per-arrival-date model; overlap, boats, planes and aurora 6-guest minimum are not enforced. Season windows and capacities are placeholders.
* "Large group" and single-room handling is informational / uses the published surcharge only.
* Photos were fetched from brabantlodge.com for this private preview; confirm permission before public use.
* GoDaddy plan, Node hosting eligibility and DNS control are unconfirmed (see docs/GODADDY-INTEGRATION.md).
* Phase two (online deposits, invoices, notifications, travel documents) is intentionally not built.

## iPad / full-width update
* Verified in an emulated browser: 820x1180 (iPad portrait), 1180x820 (iPad Air landscape), 1366x1024 (iPad Pro landscape), 1920x1080: no horizontal overflow, no console errors; gallery pins and scrolls sideways; request panel docks beside the list at 1280px+.
* **Not verified on a real iPad / Safari:** swipe-to-change-month, swipe-right-to-close on the request panel, safe-area insets, and Add to Home Screen (standalone) behaviour use standard touch APIs but were not run on hardware.
