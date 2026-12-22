(function () {
  "use strict";

  var CLINIC_MOBILE = "09228546575";
  var CLINIC_EMAIL = "ruizcherylmelanie@ymail.com";

  /* Header shadow + mobile menu */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("nav");

  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
  }
  toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });

  /* Active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav ul a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* Reveal on scroll */
  var revealTargets = document.querySelectorAll(
    ".about-copy, .about-photos, .services-head, .service-list li, .services-aside, .why-copy, .why-photo, .dentist, .gallery-grid, .reviews-intro, .review-list li, .contact-info, .appointment"
  );
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); rev.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach(function (el) { el.classList.add("reveal"); rev.observe(el); });
  }

  /* Open / closed badge (Manila time, Mon–Sat 9 AM–6 PM) */
  var status = document.querySelector("[data-status]");
  if (status) {
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila", weekday: "short", hour: "numeric", minute: "numeric", hour12: false
      }).formatToParts(new Date());
      var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
      var day = get("weekday");
      var mins = (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10);
      var open = day !== "Sun" && mins >= 9 * 60 && mins < 18 * 60;
      status.textContent = open ? "Open now" : "Closed now";
      status.classList.add(open ? "open" : "closed");
      status.hidden = false;
    } catch (err) { /* leave hidden */ }
  }

  /* Year */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  /* Lightbox */
  var items = Array.prototype.slice.call(document.querySelectorAll(".gallery-grid .g"));
  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector("img");
  var lbCap = lb.querySelector("figcaption");
  var current = 0;
  var lastFocus = null;

  function show(i) {
    current = (i + items.length) % items.length;
    var a = items[current];
    lbImg.src = a.getAttribute("href");
    lbImg.alt = a.querySelector("img").alt;
    lbCap.textContent = a.getAttribute("data-caption") || "";
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lb.querySelector(".lb-close").focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (a, i) {
    a.addEventListener("click", function (e) { e.preventDefault(); openLb(i); });
  });
  lb.querySelector(".lb-close").addEventListener("click", closeLb);
  lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
    else if (e.key === "Tab") {
      var f = Array.prototype.slice.call(lb.querySelectorAll("button"));
      var idx = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(idx + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* Appointment form */
  var form = document.getElementById("appt-form");
  var dateInput = document.getElementById("f-date");
  var statusEl = document.getElementById("form-status");

  function isoToday() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }
  dateInput.min = isoToday();

  function setError(id, msg) {
    var input = document.getElementById("f-" + id);
    var err = document.getElementById("e-" + id);
    err.textContent = msg || "";
    input.classList.toggle("invalid", !!msg);
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    input.setAttribute("aria-describedby", "e-" + id);
    return !msg;
  }

  function validate() {
    var ok = true;
    var name = form.name.value.trim();
    var phone = form.phone.value.replace(/[\s\-()]/g, "");
    var service = form.service.value;
    var date = form.date.value;

    ok = setError("name", name.length < 2 ? "Please enter your name." : "") && ok;
    ok = setError("phone", !/^(\+?63|0)9\d{9}$/.test(phone) ? "Please enter a PH mobile number, e.g. 0917 123 4567." : "") && ok;
    ok = setError("service", !service ? "Please choose a service." : "") && ok;

    var dateMsg = "";
    if (!date) dateMsg = "Please choose a date.";
    else if (date < isoToday()) dateMsg = "Please choose today or a later date.";
    else if (new Date(date + "T12:00:00").getDay() === 0) dateMsg = "The clinic is closed on Sundays. Please pick Monday to Saturday.";
    ok = setError("date", dateMsg) && ok;
    return ok;
  }

  ["name", "phone", "service", "date"].forEach(function (id) {
    var el = document.getElementById("f-" + id);
    el.addEventListener("change", function () { if (el.classList.contains("invalid")) validate(); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    statusEl.textContent = "";
    if (!validate()) {
      var first = form.querySelector(".invalid");
      if (first) first.focus();
      return;
    }
    var d = new Date(form.date.value + "T12:00:00");
    var niceDate = d.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    var lines = [
      "Hello Ruiz & Sabinay Dental Clinic! I'd like to request an appointment.",
      "Name: " + form.name.value.trim(),
      "Mobile: " + form.phone.value.trim(),
      "Service: " + form.service.value,
      "Preferred date: " + niceDate
    ];
    var notes = form.notes.value.trim();
    if (notes) lines.push("Notes: " + notes);
    var body = lines.join("\n");

    var via = form.querySelector('input[name="via"]:checked').value;
    var href;
    if (via === "email") {
      href = "mailto:" + CLINIC_EMAIL + "?subject=" + encodeURIComponent("Appointment request: " + form.service.value) + "&body=" + encodeURIComponent(body);
      statusEl.textContent = "Opening your email app with the request ready. Press send to deliver it to the clinic.";
    } else {
      var sep = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent) ? "&" : "?";
      href = "sms:" + CLINIC_MOBILE + sep + "body=" + encodeURIComponent(body);
      statusEl.textContent = "Opening your messages app with the request ready. Press send to text 0922 854 6575. On a computer? Choose Email instead, or call the clinic.";
    }
    window.location.href = href;
  });
})();
