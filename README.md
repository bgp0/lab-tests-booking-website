# LabScope Diagnostics — Lab Tests Booking Website

A responsive medical laboratory booking website with a searchable test catalogue, cart, home-visit option and appointment booking with local persistence. Built with HTML, CSS and vanilla JavaScript — no frameworks, no build step, no external dependencies.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0e6b7a?style=flat)](https://bgp0.github.io/lab-tests-booking-website/)

![LabScope Diagnostics screenshot](screenshot.png)

## Overview

Booking a lab test usually means phoning a laboratory, asking about prices one test at a time, and finding out about fasting requirements only after you arrive. LabScope Diagnostics is a front-end demo of how that flow can work online instead: every test shows its price in EGP, turnaround time, sample type and preparation note up front, tests are collected in a cart, and the visit — at a branch or at home — is booked in one short validated form.

It is aimed at patients comparing tests before a visit, and at developers who want a complete, dependency-free example of a catalogue + cart + booking flow in plain HTML, CSS and JavaScript.

> **Fictional demo:** LabScope Diagnostics is not a real laboratory. Brand, branches, prices and turnaround times are illustrative, no payment is taken, no real appointment is created, and nothing in this project is medical advice.

## Features

- **Catalogue of 18 tests and packages** across Blood, Diabetes, Heart, Vitamins, Thyroid and Health Packages, each with price (EGP), turnaround time, sample type and fasting/preparation note
- **Live search** by test name, category, keyword or test code (hero search and catalogue search stay in sync)
- **Category filter chips** and **sorting** (featured, price low→high, price high→low, name A–Z, fastest results), with a live "Showing X of 18 tests" count and an empty state with a reset button
- **Health packages section** — Basic Health Check, Comprehensive Health Package and Women's Wellness Package with their included tests listed
- **Cart drawer** (slide-in dialog): add/remove tests (quantity is always 1 per test), clear cart, subtotal, home-visit fee and total; the same totals are mirrored in the booking order summary
- **Home sample collection** toggle (flat EGP 150 fee) kept in sync across the cart drawer, the order summary and the booking form's visit-type radio buttons
- **Booking form** with name, mobile number, date (past dates rejected), time slot, branch selection or home address (shown only for home visits), and optional notes — all with inline validation messages
- **Booking confirmation** with a generated reference (e.g. `LS-7K2QX9`), date/time, location and total due
- **"My bookings" list** persisted in `localStorage`, with per-booking test breakdown, total and one-click cancel; the nav shows a live booking count
- **How-it-works steps** and an accessible **FAQ accordion**
- **Toast notifications** for cart and booking actions
- **Fully responsive** (desktop, tablet and mobile layouts), keyboard-friendly with visible focus states, skip link, ARIA labels/live regions, and `prefers-reduced-motion` support
- **Zero external dependencies** — no CDN, no web fonts, no hotlinked images; all visuals are CSS/SVG, so it works from `file://` as well as GitHub Pages

## Live Demo

**https://bgp0.github.io/lab-tests-booking-website/**

Try it: search for "vitamin", add *Vitamin D 25-OH* and the *Basic Health Check* to the cart, turn on home collection, then complete the booking form — your booking appears under "My bookings" and survives a page refresh.

## Tech Stack & How It Was Built

| Layer | Choice |
| --- | --- |
| Markup | Semantic HTML5 (`header`, `main`, `section`, `aside`, `footer`, real `form`/`fieldset`/`label` elements) |
| Styling | Hand-written CSS with custom properties, Grid/Flexbox layouts and two responsive breakpoints |
| Logic | Vanilla JavaScript (ES6 syntax where safe, no modules so `file://` works) |
| Persistence | Browser `localStorage` only — no backend, no network calls |
| Hosting | Static files, deployable to GitHub Pages as-is |

### Architecture

The page is a single-page flow in reading order: hero → catalogue → packages → how it works → booking → my bookings → FAQ → footer, plus a cart drawer that overlays the page. All catalogue content lives in one `TESTS` array in `js/main.js`; the catalogue grid, package cards, cart, order summary and bookings list are all rendered from state by small render functions, so the DOM is always a projection of a single `state` object:

```js
state = { category, query, sort, cart: [testId, ...], homeVisit: bool, bookings: [...] }
```

Every mutation (add/remove test, toggle home visit, book, cancel) updates `state`, persists the relevant slice, and re-renders — which is what keeps the cart drawer, order summary, booking form and nav counts consistent with each other at all times.

### localStorage schema

| Key | Value |
| --- | --- |
| `labscope.cart.v1` | JSON array of test ids, e.g. `["vitamin-d","basic-check"]` (quantity is always 1 per test) |
| `labscope.homeVisit.v1` | JSON boolean — whether home sample collection is selected |
| `labscope.bookings.v1` | JSON array of booking objects: `reference`, `createdAt`, `name`, `phone`, `date`, `timeSlot`, `visitType` (`branch`/`home`), `branch`, `address`, `notes`, `items` (`{id, name, price}` snapshots), `subtotal`, `homeVisitFee`, `total` |

Booking items store a name/price snapshot rather than only an id, so a saved booking stays accurate even if catalogue prices change later. Stale cart ids that no longer exist in the catalogue are pruned on load, and all storage reads/writes are wrapped in `try/catch` so the site still works where `localStorage` is unavailable.

### Key JavaScript functions

- `visibleTests()` — applies the active category, search query and sort order to the catalogue
- `renderTests()` / `renderPackages()` — build the test and package cards from `TESTS`
- `renderCart()` — renders the drawer and order summary, recomputes totals, and syncs all three home-visit controls plus the branch/address field visibility
- `addToCart(id)` / `removeFromCart(id)` / `setHomeVisit(bool)` — the only cart mutations; each persists and re-renders
- `validateBooking()` — field-by-field validation (name length, phone digit pattern, date not in the past, slot chosen, branch or address depending on visit type) with inline error messages and focus moved to the first invalid field
- `submitBooking()` — creates the booking with a generated reference, saves it, clears the cart and shows the confirmation panel
- `renderBookings()` / `cancelBooking(reference)` — the saved-bookings list and cancellation
- A single delegated click handler on `document` serves every dynamically rendered add/remove/cancel button, so re-rendering never loses event listeners

### Responsive & accessibility

Layouts use CSS Grid with breakpoints at 1020px (3→2 columns, hero and booking stack) and 720px (single column, nav collapses to brand + cart, hero search stacks). Accessibility details include a skip link, labelled form controls with `aria-invalid` and described inline errors, `aria-pressed` filter chips, `aria-expanded` FAQ buttons, a labelled cart dialog that closes on `Escape` and returns focus to the cart button, `aria-live` regions for the results count and toasts, visible `:focus-visible` outlines, and reduced-motion support.

### Design decisions

- **Teal/blue medical palette** with category colour-coding on badges, so test types are scannable at a glance
- **Prices and preparation before commitment** — the information patients usually have to phone for is on every card, not hidden behind checkout
- **One home-visit state, three controls** — the fee toggle appears where users naturally look for it (drawer, summary, form) but is a single source of truth, so totals can never disagree
- **No images at all** — the hero "sample journey" card and test tubes are pure CSS/SVG, keeping the project self-contained and fast
- **Demo honesty** — fictional-data disclaimers in the hero, FAQ and footer, and "due at visit" wording instead of pretending to take payment

## Project Structure

```
lab-tests-booking-website/
├── index.html          # Page structure: hero, catalogue, packages, booking, FAQ, cart drawer
├── css/
│   └── style.css       # Design tokens, layout, components, responsive breakpoints
├── js/
│   └── main.js         # Test catalogue data, state, rendering, cart & booking logic
├── screenshot.png      # Project screenshot (1400×900)
└── README.md
```

## Getting Started

No build step or dependencies. Either open the live demo above, or run it locally:

```bash
git clone https://github.com/bgp0/lab-tests-booking-website.git
cd lab-tests-booking-website
# Option A: just open index.html in your browser (works from file://)
# Option B: serve it locally
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Usage Guide

1. **Find tests** — use the hero search, the catalogue search, the category chips (Blood, Diabetes, Heart, Vitamins, Thyroid, Health Packages) or the sort menu.
2. **Check the details** — each card lists price, turnaround, sample type and preparation (e.g. "Fast 9–12 hours").
3. **Add to cart** — press *Add to cart* on any test or package; the button flips to *In cart — remove*. Open the cart from the header to review items and totals.
4. **Choose home collection (optional)** — toggle it in the cart, the order summary or the booking form; a flat EGP 150 fee is added and the form asks for your address instead of a branch.
5. **Book** — fill in name, mobile, date and time slot, then *Confirm booking*. You get a booking reference such as `LS-7K2QX9`.
6. **Manage bookings** — saved bookings appear under *My bookings* (and persist across refreshes); cancel any of them there.

## Roadmap

- Result-report view with sample status timeline (booked → collected → in lab → ready)
- Branch map and per-branch opening hours
- Prescription upload and "tests your doctor ordered" quick-add
- Arabic (RTL) interface toggle
- Optional real backend integration (accounts, payments, SMS reminders) behind the same UI

## License

Released under the [MIT License](https://opensource.org/licenses/MIT) — free to use, modify and share.

**Fictional demo disclaimer:** LabScope Diagnostics, its branches, prices and turnaround times are invented for demonstration. This project does not provide medical advice, diagnosis or treatment, takes no payments and creates no real appointments. Always consult a qualified healthcare professional and a licensed laboratory for real testing.
