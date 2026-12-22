"use strict";
/* LabScope Diagnostics — fictional demo. All state lives in localStorage. */

var HOME_VISIT_FEE = 150;
var CART_KEY = "labscope.cart.v1";
var BOOKINGS_KEY = "labscope.bookings.v1";
var HOME_KEY = "labscope.homeVisit.v1";

var CATEGORIES = ["All", "Blood", "Diabetes", "Heart", "Vitamins", "Thyroid", "Health Packages"];

/* turnaroundHours is used only for sorting; turnaround is the display label. */
var TESTS = [
  { id: "cbc", code: "LAB-101", name: "Complete Blood Count (CBC)", category: "Blood", price: 180,
    turnaround: "6 hours", turnaroundHours: 6, sample: "Blood (venous)",
    prep: "No fasting required", featured: true,
    desc: "Counts red and white blood cells and platelets — the most common first check for infection, anaemia and general health." },
  { id: "liver-panel", code: "LAB-102", name: "Liver Function Panel", category: "Blood", price: 420,
    turnaround: "8 hours", turnaroundHours: 8, sample: "Blood (venous)",
    prep: "Fast 8 hours; water is fine", featured: false,
    desc: "ALT, AST, bilirubin, albumin and alkaline phosphatase together to assess how the liver is working." },
  { id: "kidney-panel", code: "LAB-103", name: "Kidney Function Panel", category: "Blood", price: 380,
    turnaround: "8 hours", turnaroundHours: 8, sample: "Blood (venous)",
    prep: "No fasting required; stay hydrated", featured: false,
    desc: "Creatinine, urea and electrolytes with an estimated filtration rate (eGFR) for kidney health." },
  { id: "hba1c", code: "LAB-201", name: "HbA1c (Glycated Haemoglobin)", category: "Diabetes", price: 350,
    turnaround: "8 hours", turnaroundHours: 8, sample: "Blood (venous)",
    prep: "No fasting required", featured: true,
    desc: "Shows average blood sugar over the past 2–3 months — the standard test for diabetes monitoring." },
  { id: "fasting-glucose", code: "LAB-202", name: "Fasting Blood Glucose", category: "Diabetes", price: 120,
    turnaround: "6 hours", turnaroundHours: 6, sample: "Blood (venous)",
    prep: "Fast 8–12 hours; water is fine", featured: false,
    desc: "A single morning glucose reading after fasting, used to screen for diabetes and pre-diabetes." },
  { id: "ogtt", code: "LAB-203", name: "Oral Glucose Tolerance Test", category: "Diabetes", price: 300,
    turnaround: "Same day", turnaroundHours: 12, sample: "Blood (timed samples)",
    prep: "Fast overnight; allow ~2 hours at the branch", featured: false,
    desc: "Timed glucose samples after a measured glucose drink to see how the body handles sugar." },
  { id: "lipid-profile", code: "LAB-301", name: "Lipid Profile", category: "Heart", price: 450,
    turnaround: "8 hours", turnaroundHours: 8, sample: "Blood (venous)",
    prep: "Fast 9–12 hours; water is fine", featured: true,
    desc: "Total cholesterol, LDL, HDL and triglycerides — the core panel for heart-health risk." },
  { id: "hs-crp", code: "LAB-302", name: "High-Sensitivity CRP", category: "Heart", price: 320,
    turnaround: "12 hours", turnaroundHours: 12, sample: "Blood (venous)",
    prep: "No fasting required", featured: false,
    desc: "A sensitive inflammation marker often checked alongside cholesterol for cardiovascular risk." },
  { id: "cardiac-risk", code: "LAB-303", name: "Cardiac Risk Panel", category: "Heart", price: 780,
    turnaround: "24 hours", turnaroundHours: 24, sample: "Blood (venous)",
    prep: "Fast 9–12 hours; water is fine", featured: false,
    desc: "Lipid profile plus hs-CRP, homocysteine and lipoprotein(a) in one heart-focused bundle." },
  { id: "vitamin-d", code: "LAB-401", name: "Vitamin D 25-OH", category: "Vitamins", price: 850,
    turnaround: "24 hours", turnaroundHours: 24, sample: "Blood (venous)",
    prep: "No fasting required", featured: true,
    desc: "Measures vitamin D status, important for bone health, immunity and energy levels." },
  { id: "vitamin-b12", code: "LAB-402", name: "Vitamin B12", category: "Vitamins", price: 600,
    turnaround: "24 hours", turnaroundHours: 24, sample: "Blood (venous)",
    prep: "Fast 6–8 hours recommended", featured: false,
    desc: "Checks B12 levels linked to nerve health, red blood cells and persistent tiredness." },
  { id: "iron-studies", code: "LAB-403", name: "Ferritin & Iron Studies", category: "Vitamins", price: 480,
    turnaround: "12 hours", turnaroundHours: 12, sample: "Blood (venous)",
    prep: "Morning sample preferred; fast 8 hours", featured: false,
    desc: "Ferritin, serum iron and transferrin saturation to investigate iron deficiency and anaemia." },
  { id: "tsh", code: "LAB-501", name: "TSH (Thyroid Stimulating Hormone)", category: "Thyroid", price: 280,
    turnaround: "12 hours", turnaroundHours: 12, sample: "Blood (venous)",
    prep: "No fasting required; morning preferred", featured: false,
    desc: "The first-line thyroid screening test for an overactive or underactive thyroid." },
  { id: "free-t4", code: "LAB-502", name: "Free T4", category: "Thyroid", price: 320,
    turnaround: "12 hours", turnaroundHours: 12, sample: "Blood (venous)",
    prep: "No fasting required", featured: false,
    desc: "Measures the active thyroid hormone thyroxine, usually read together with TSH." },
  { id: "thyroid-panel", code: "LAB-503", name: "Complete Thyroid Panel", category: "Thyroid", price: 750,
    turnaround: "24 hours", turnaroundHours: 24, sample: "Blood (venous)",
    prep: "No fasting required; morning preferred", featured: true,
    desc: "TSH, Free T3, Free T4 and thyroid antibodies for a fuller picture in one visit." },
  { id: "basic-check", code: "PKG-601", name: "Basic Health Check", category: "Health Packages", price: 999,
    turnaround: "24 hours", turnaroundHours: 24, sample: "Blood + urine",
    prep: "Fast 8–12 hours; water is fine", featured: true, isPackage: true,
    includes: ["Complete Blood Count", "Fasting Blood Glucose", "Lipid Profile", "Liver & Kidney Panels", "Urine Analysis"],
    desc: "The annual essentials in one visit — blood count, sugar, cholesterol, liver, kidney and urine." },
  { id: "comprehensive-check", code: "PKG-602", name: "Comprehensive Health Package", category: "Health Packages", price: 1899,
    turnaround: "48 hours", turnaroundHours: 48, sample: "Blood + urine",
    prep: "Fast 9–12 hours; water is fine", featured: true, isPackage: true,
    includes: ["Everything in Basic Health Check", "HbA1c", "Vitamin D & B12", "Complete Thyroid Panel", "Ferritin & Iron Studies"],
    desc: "Our fullest screening bundle: the basic check plus diabetes, vitamins, thyroid and iron." },
  { id: "womens-wellness", code: "PKG-603", name: "Women's Wellness Package", category: "Health Packages", price: 1499,
    turnaround: "48 hours", turnaroundHours: 48, sample: "Blood + urine",
    prep: "Fast 8–12 hours; water is fine", featured: false, isPackage: true,
    includes: ["Complete Blood Count", "Ferritin & Iron Studies", "Vitamin D & B12", "TSH & Free T4", "HbA1c"],
    desc: "A package focused on iron, vitamins, thyroid and blood sugar — common checks for women." }
];

/* ---------- State ---------- */
var state = {
  category: "All",
  query: "",
  sort: "featured",
  cart: loadJSON(CART_KEY, []),          /* array of test ids, quantity is always 1 */
  homeVisit: loadJSON(HOME_KEY, false),
  bookings: loadJSON(BOOKINGS_KEY, [])
};

function loadJSON(key, fallback) {
  try {
    var raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function saveJSON(key, value) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
}
function byId(id) { return document.getElementById(id); }
function testById(id) {
  for (var i = 0; i < TESTS.length; i++) if (TESTS[i].id === id) return TESTS[i];
  return null;
}
function money(n) { return "EGP " + n.toLocaleString("en-US"); }
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function categoryClass(cat) {
  return "cat-" + cat.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")
    .replace("health-packages", "packages");
}

/* ---------- Toast ---------- */
var toastTimer = null;
function showToast(message) {
  var toast = byId("toast");
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(function () { toast.hidden = true; }, 3200);
}

/* ---------- Catalogue ---------- */
function renderFilters() {
  var wrap = byId("categoryFilters");
  wrap.innerHTML = CATEGORIES.map(function (cat) {
    var pressed = state.category === cat ? "true" : "false";
    return '<button type="button" class="chip" data-category="' + escapeHtml(cat) +
      '" aria-pressed="' + pressed + '">' + escapeHtml(cat) + "</button>";
  }).join("");
}

function visibleTests() {
  var q = state.query.trim().toLowerCase();
  var list = TESTS.filter(function (t) {
    var inCategory = state.category === "All" || t.category === state.category;
    var haystack = (t.name + " " + t.category + " " + t.desc + " " + t.code).toLowerCase();
    return inCategory && (!q || haystack.indexOf(q) !== -1);
  });
  switch (state.sort) {
    case "price-asc": list.sort(function (a, b) { return a.price - b.price; }); break;
    case "price-desc": list.sort(function (a, b) { return b.price - a.price; }); break;
    case "name": list.sort(function (a, b) { return a.name.localeCompare(b.name); }); break;
    case "turnaround": list.sort(function (a, b) { return a.turnaroundHours - b.turnaroundHours; }); break;
    default: list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
  }
  return list;
}

function addButtonHtml(test) {
  var inCart = state.cart.indexOf(test.id) !== -1;
  if (inCart) {
    return '<button type="button" class="btn btn-secondary btn-sm" data-remove="' + test.id +
      '" aria-label="Remove ' + escapeHtml(test.name) + ' from cart">In cart — remove</button>';
  }
  return '<button type="button" class="btn btn-primary btn-sm" data-add="' + test.id +
    '" aria-label="Add ' + escapeHtml(test.name) + ' to cart">Add to cart</button>';
}

function renderTests() {
  var list = visibleTests();
  byId("resultsMeta").textContent = "Showing " + list.length + " of " + TESTS.length + " tests" +
    (state.category !== "All" ? " in " + state.category : "") +
    (state.query.trim() ? ' matching "' + state.query.trim() + '"' : "") + ".";
  byId("emptyState").hidden = list.length !== 0;
  byId("testGrid").innerHTML = list.map(function (t) {
    return '<article class="test-card">' +
      '<div class="test-card-top"><span class="cat-badge ' + categoryClass(t.category) + '">' +
        escapeHtml(t.category) + '</span><span class="test-code">' + escapeHtml(t.code) + "</span></div>" +
      "<h3>" + escapeHtml(t.name) + "</h3>" +
      '<p class="desc">' + escapeHtml(t.desc) + "</p>" +
      '<ul class="meta-list">' +
        "<li><strong>Turnaround:</strong> " + escapeHtml(t.turnaround) + "</li>" +
        "<li><strong>Sample:</strong> " + escapeHtml(t.sample) + "</li>" +
        "<li><strong>Preparation:</strong> " + escapeHtml(t.prep) + "</li>" +
      "</ul>" +
      '<div class="test-card-foot"><span class="price">' + money(t.price) + "</span>" +
        addButtonHtml(t) + "</div>" +
      "</article>";
  }).join("");
}

function renderPackages() {
  var packages = TESTS.filter(function (t) { return t.isPackage; });
  byId("packageGrid").innerHTML = packages.map(function (t) {
    var items = t.includes.map(function (i) { return "<li>" + escapeHtml(i) + "</li>"; }).join("");
    var inCart = state.cart.indexOf(t.id) !== -1;
    var btn = inCart
      ? '<button type="button" class="btn btn-sm" data-remove="' + t.id + '">In cart — remove</button>'
      : '<button type="button" class="btn btn-sm" data-add="' + t.id + '">Add package</button>';
    return '<article class="package-card">' +
      "<h3>" + escapeHtml(t.name) + "</h3>" +
      "<p>" + escapeHtml(t.desc) + "</p>" +
      "<ul>" + items + "</ul>" +
      '<p>Results in ' + escapeHtml(t.turnaround) + " · " + escapeHtml(t.prep) + "</p>" +
      '<div class="package-foot"><span class="package-price">' + money(t.price) + "</span>" + btn + "</div>" +
      "</article>";
  }).join("");
}

/* ---------- Cart ---------- */
function cartTests() {
  return state.cart.map(testById).filter(Boolean);
}
function cartSubtotal() {
  return cartTests().reduce(function (sum, t) { return sum + t.price; }, 0);
}
function homeFee() { return state.homeVisit && state.cart.length ? HOME_VISIT_FEE : 0; }

function renderCart() {
  var items = cartTests();
  byId("cartCount").textContent = String(items.length);

  byId("cartItems").innerHTML = items.length ? items.map(function (t) {
    return '<div class="cart-item"><div><h3>' + escapeHtml(t.name) + "</h3>" +
      "<p>" + escapeHtml(t.category) + " · results in " + escapeHtml(t.turnaround) + "</p>" +
      '<button type="button" class="remove-btn" data-remove="' + t.id +
      '" aria-label="Remove ' + escapeHtml(t.name) + ' from cart">Remove</button></div>' +
      "<strong>" + money(t.price) + "</strong></div>";
  }).join("") : '<p class="cart-empty">Your cart is empty.<br>Add a test from the catalogue to get started.</p>';

  var subtotal = cartSubtotal(), fee = homeFee(), total = subtotal + fee;
  byId("drawerSubtotal").textContent = money(subtotal);
  byId("drawerFee").textContent = money(fee);
  byId("drawerTotal").textContent = money(total);
  byId("summarySubtotal").textContent = money(subtotal);
  byId("summaryFee").textContent = money(fee);
  byId("summaryTotal").textContent = money(total);
  byId("checkoutBtn").disabled = items.length === 0;
  byId("clearCartBtn").disabled = items.length === 0;

  byId("summaryItems").innerHTML = items.length ? items.map(function (t) {
    return '<div class="summary-item"><span>' + escapeHtml(t.name) + "</span><strong>" +
      money(t.price) + "</strong></div>";
  }).join("") : '<p class="muted">Your cart is empty. Add a test from the catalogue above.</p>';

  /* Keep every home-visit control in sync. */
  byId("homeVisitToggle").checked = state.homeVisit;
  byId("drawerHomeToggle").checked = state.homeVisit;
  var radios = document.querySelectorAll('input[name="visitType"]');
  radios.forEach(function (r) { r.checked = r.value === (state.homeVisit ? "home" : "branch"); });
  byId("branchField").hidden = state.homeVisit;
  byId("addressField").hidden = !state.homeVisit;
}

function setHomeVisit(value) {
  state.homeVisit = !!value;
  saveJSON(HOME_KEY, state.homeVisit);
  renderCart();
}
function addToCart(id) {
  if (state.cart.indexOf(id) !== -1) return;
  state.cart.push(id);
  saveJSON(CART_KEY, state.cart);
  renderAll();
  var t = testById(id);
  showToast((t ? t.name : "Test") + " added to your cart.");
}
function removeFromCart(id) {
  state.cart = state.cart.filter(function (x) { return x !== id; });
  saveJSON(CART_KEY, state.cart);
  renderAll();
  var t = testById(id);
  showToast((t ? t.name : "Test") + " removed from your cart.");
}

/* Drawer open/close with a simple focus return. */
var lastFocused = null;
function openCart() {
  lastFocused = document.activeElement;
  byId("cartBackdrop").hidden = false;
  byId("cartDrawer").hidden = false;
  byId("closeCartBtn").focus();
}
function closeCart() {
  byId("cartBackdrop").hidden = true;
  byId("cartDrawer").hidden = true;
  if (lastFocused && lastFocused.focus) lastFocused.focus();
}

/* ---------- Bookings ---------- */
function renderBookings() {
  byId("bookingCount").textContent = String(state.bookings.length);
  byId("noBookings").hidden = state.bookings.length !== 0;
  byId("bookingsList").innerHTML = state.bookings.map(function (b) {
    var tests = b.items.map(function (i) {
      return "<li>" + escapeHtml(i.name) + " — " + money(i.price) + "</li>";
    }).join("");
    var where = b.visitType === "home"
      ? "Home visit · " + escapeHtml(b.address)
      : "Branch · " + escapeHtml(b.branch);
    return '<article class="booking-card"><div>' +
      '<h3>' + escapeHtml(b.name) + ' <span class="booking-ref">' + escapeHtml(b.reference) + "</span></h3>" +
      '<div class="booking-meta"><span>' + escapeHtml(formatDate(b.date)) + " · " + escapeHtml(b.timeSlot) + "</span>" +
      "<span>" + where + "</span><span>Phone: " + escapeHtml(b.phone) + "</span></div>" +
      '<ul class="booking-tests">' + tests + "</ul></div>" +
      '<div class="booking-side"><span class="status-badge">Confirmed (demo)</span>' +
      "<strong>" + money(b.total) + "</strong>" +
      (b.homeVisitFee ? '<span class="muted small">incl. ' + money(b.homeVisitFee) + " home-visit fee</span>" : "") +
      '<button type="button" class="btn btn-danger btn-sm" data-cancel="' + escapeHtml(b.reference) +
      '" aria-label="Cancel booking ' + escapeHtml(b.reference) + '">Cancel booking</button></div></article>';
  }).join("");
}

function formatDate(iso) {
  var parts = String(iso).split("-");
  if (parts.length !== 3) return iso;
  var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

function makeReference() {
  var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", code = "";
  for (var i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
  return "LS-" + code;
}

function setError(fieldId, message) {
  var err = byId("err-" + fieldId);
  if (err) { err.textContent = message || ""; err.hidden = !message; }
  var field = byId(fieldId);
  if (field) field.setAttribute("aria-invalid", message ? "true" : "false");
  return !message;
}

function validateBooking() {
  var ok = true, firstBad = null;
  function check(fieldId, valid, message) {
    if (!setError(fieldId, valid ? "" : message)) { ok = false; if (!firstBad) firstBad = fieldId; }
  }
  var name = byId("patientName").value.trim();
  check("patientName", name.length >= 3, "Please enter the patient's full name.");

  var phoneDigits = byId("patientPhone").value.replace(/[^\d+]/g, "");
  check("patientPhone", /^\+?\d{10,15}$/.test(phoneDigits),
    "Enter a valid mobile number (10–15 digits).");

  var dateValue = byId("bookingDate").value;
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var chosen = dateValue ? new Date(dateValue + "T00:00:00") : null;
  check("bookingDate", !!chosen && chosen >= today, "Choose today or a future date.");

  check("timeSlot", !!byId("timeSlot").value, "Please choose a time slot.");

  if (state.homeVisit) {
    check("homeAddress", byId("homeAddress").value.trim().length >= 10,
      "Enter the full home address for the collection visit.");
  } else {
    check("branchSelect", !!byId("branchSelect").value, "Please choose a branch.");
  }
  if (firstBad) byId(firstBad).focus();
  return ok;
}

function submitBooking(event) {
  event.preventDefault();
  var formError = byId("formError");
  formError.hidden = true;

  if (!state.cart.length) {
    formError.textContent = "Your cart is empty — add at least one test before booking.";
    formError.hidden = false;
    byId("tests").scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (!validateBooking()) return;

  var items = cartTests().map(function (t) { return { id: t.id, name: t.name, price: t.price }; });
  var booking = {
    reference: makeReference(),
    createdAt: new Date().toISOString(),
    name: byId("patientName").value.trim(),
    phone: byId("patientPhone").value.trim(),
    date: byId("bookingDate").value,
    timeSlot: byId("timeSlot").value,
    visitType: state.homeVisit ? "home" : "branch",
    branch: state.homeVisit ? "" : byId("branchSelect").value,
    address: state.homeVisit ? byId("homeAddress").value.trim() : "",
    notes: byId("bookingNotes").value.trim(),
    items: items,
    subtotal: cartSubtotal(),
    homeVisitFee: homeFee(),
    total: cartSubtotal() + homeFee()
  };
  state.bookings.unshift(booking);
  saveJSON(BOOKINGS_KEY, state.bookings);

  /* Clear the cart now that it has become a booking. */
  state.cart = [];
  saveJSON(CART_KEY, state.cart);
  byId("bookingForm").reset();
  renderAll();

  byId("confirmationText").innerHTML = "Thank you, " + escapeHtml(booking.name) +
    ". Your demo booking reference is <strong>" + escapeHtml(booking.reference) + "</strong>.";
  byId("confirmationDetail").textContent = formatDate(booking.date) + " · " + booking.timeSlot + " · " +
    (booking.visitType === "home" ? "Home visit to " + booking.address : booking.branch) +
    " · Total due at visit: " + money(booking.total) + ".";
  var confirmation = byId("confirmation");
  confirmation.hidden = false;
  confirmation.focus();
  showToast("Booking " + booking.reference + " confirmed (demo).");
}

function cancelBooking(reference) {
  state.bookings = state.bookings.filter(function (b) { return b.reference !== reference; });
  saveJSON(BOOKINGS_KEY, state.bookings);
  renderBookings();
  showToast("Booking " + reference + " cancelled.");
}

/* ---------- Wiring ---------- */
function renderAll() {
  renderFilters();
  renderTests();
  renderPackages();
  renderCart();
  renderBookings();
}

function init() {
  /* Drop any stale cart ids that no longer exist in the catalogue. */
  state.cart = state.cart.filter(function (id) { return !!testById(id); });

  var dateInput = byId("bookingDate");
  var today = new Date();
  dateInput.min = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

  byId("categoryFilters").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.category = btn.getAttribute("data-category");
    renderFilters(); renderTests();
  });

  byId("searchInput").addEventListener("input", function (e) {
    state.query = e.target.value;
    renderTests();
  });
  byId("sortSelect").addEventListener("change", function (e) {
    state.sort = e.target.value;
    renderTests();
  });
  byId("clearFiltersBtn").addEventListener("click", function () {
    state.category = "All"; state.query = ""; state.sort = "featured";
    byId("searchInput").value = ""; byId("heroSearch").value = ""; byId("sortSelect").value = "featured";
    renderFilters(); renderTests();
  });
  byId("heroSearchForm").addEventListener("submit", function (e) {
    e.preventDefault();
    state.query = byId("heroSearch").value;
    byId("searchInput").value = state.query;
    renderTests();
    byId("tests").scrollIntoView({ behavior: "smooth" });
  });

  /* One delegated handler for every add/remove/cancel button on the page. */
  document.addEventListener("click", function (e) {
    var add = e.target.closest("[data-add]");
    var remove = e.target.closest("[data-remove]");
    var cancel = e.target.closest("[data-cancel]");
    if (add) addToCart(add.getAttribute("data-add"));
    else if (remove) removeFromCart(remove.getAttribute("data-remove"));
    else if (cancel) cancelBooking(cancel.getAttribute("data-cancel"));
  });

  byId("openCartBtn").addEventListener("click", openCart);
  byId("closeCartBtn").addEventListener("click", closeCart);
  byId("cartBackdrop").addEventListener("click", closeCart);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !byId("cartDrawer").hidden) closeCart();
  });
  byId("clearCartBtn").addEventListener("click", function () {
    state.cart = [];
    saveJSON(CART_KEY, state.cart);
    renderAll();
    showToast("Cart cleared.");
  });
  byId("checkoutBtn").addEventListener("click", function () {
    closeCart();
    byId("booking").scrollIntoView({ behavior: "smooth" });
    window.setTimeout(function () { byId("patientName").focus(); }, 450);
  });

  byId("homeVisitToggle").addEventListener("change", function (e) { setHomeVisit(e.target.checked); });
  byId("drawerHomeToggle").addEventListener("change", function (e) { setHomeVisit(e.target.checked); });
  document.querySelectorAll('input[name="visitType"]').forEach(function (radio) {
    radio.addEventListener("change", function () { setHomeVisit(radio.value === "home"); });
  });

  byId("bookingForm").addEventListener("submit", submitBooking);

  /* FAQ accordion */
  document.querySelectorAll(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var answer = btn.nextElementSibling;
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      btn.querySelector("span").textContent = open ? "+" : "−";
      answer.hidden = open;
    });
  });

  renderAll();
}

document.addEventListener("DOMContentLoaded", init);
