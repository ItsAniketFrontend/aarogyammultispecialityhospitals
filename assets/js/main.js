/* Aarogyam Hospitals - home page interactions (no dependencies) */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sticky header state (IntersectionObserver, no scroll listener) ---------- */
  var header = document.querySelector(".site-header");
  var sentinel = document.querySelector("[data-header-sentinel]");
  if (header && sentinel && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      header.classList.toggle("is-stuck", !entries[0].isIntersecting);
    }).observe(sentinel);
  }

  /* ---------- Mobile navigation drawer ---------- */
  var nav = document.getElementById("site-nav");
  var toggle = document.querySelector(".menu-toggle");
  var backdrop = document.querySelector(".nav-backdrop");
  var drawerQuery = window.matchMedia("(max-width: 1239px)");

  function setNav(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    if (backdrop) backdrop.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      var closeBtn = nav.querySelector(".nav-head [data-nav-close]");
      if (closeBtn) closeBtn.focus();
    } else if (drawerQuery.matches) {
      toggle.focus({ preventScroll: true });
    }
  }

  if (toggle) toggle.addEventListener("click", function () { setNav(toggle.getAttribute("aria-expanded") !== "true"); });
  document.querySelectorAll("[data-nav-close]").forEach(function (el) {
    el.addEventListener("click", function () { if (nav && nav.classList.contains("is-open")) setNav(false); });
  });
  if (nav) {
    nav.querySelectorAll("a[href^='#']").forEach(function (a) {
      a.addEventListener("click", function () { if (nav.classList.contains("is-open")) setNav(false); });
    });
  }
  drawerQuery.addEventListener("change", function (e) { if (!e.matches) setNav(false); });

  /* ---------- Dropdown (click / keyboard; hover handled in CSS) ---------- */
  var menus = document.querySelectorAll(".has-menu");
  menus.forEach(function (item) {
    var btn = item.querySelector("button");
    btn.addEventListener("click", function () {
      var open = !item.classList.contains("is-open");
      menus.forEach(function (m) { m.classList.remove("is-open"); m.querySelector("button").setAttribute("aria-expanded", "false"); });
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", function (e) {
    menus.forEach(function (m) {
      if (!m.contains(e.target) && !drawerQuery.matches) {
        m.classList.remove("is-open");
        m.querySelector("button").setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (nav && nav.classList.contains("is-open")) setNav(false);
    menus.forEach(function (m) {
      if (m.classList.contains("is-open")) {
        m.classList.remove("is-open");
        var b = m.querySelector("button");
        b.setAttribute("aria-expanded", "false");
        b.focus();
      }
    });
  });

  /* ---------- Doctors: department filter ---------- */
  var facade = document.querySelector(".facade");
  if (facade) {
    var docs = Array.prototype.slice.call(facade.querySelectorAll(".doc"));
    var filters = document.querySelectorAll(".filter");
    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-filter");
        filters.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        docs.forEach(function (doc) {
          doc.hidden = key !== "all" && doc.getAttribute("data-dept") !== key;
        });
      });
    });
  }

  /* ---------- Appointment form: doctor <-> speciality mapping + validation ---------- */
  var form = document.getElementById("ctaForm");
  if (form) {
    var doctorSelect = document.getElementById("doctorSelect");
    var diseaseSelect = document.getElementById("diseaseSelect");
    var doctorDiseaseMap = {
      "Dr. J.P. Gupta": "General Medicine / Physician",
      "DR. RAJAN GOKLANEY": "General Medicine / Physician",
      "Dr. Parmod Kumar MBBS": "General Medicine / Physician",
      "Dr. Poonam Mukhiya": "Gynecology & Obstetrics",
      "Dr. Sonal Tahalyani": "Gynecology & Obstetrics",
      "Dr. Sangeeta Mehrada": "Gynecology & Obstetrics",
      "Dr. Shivangi": "Sonology / Ultrasound",
      "Dr. Ramanath Meena": "Sonology / Ultrasound",
      "Dr. Jyoti Rani": "Sonology / Ultrasound",
      "Dr. Arvind Bohara": "Orthopedics (Bone & Joint)"
    };

    doctorSelect.addEventListener("change", function () {
      var mapped = doctorDiseaseMap[doctorSelect.value];
      if (mapped) diseaseSelect.value = mapped;
      clearError(doctorSelect);
      if (diseaseSelect.value) clearError(diseaseSelect);
    });

    diseaseSelect.addEventListener("change", function () {
      var disease = diseaseSelect.value;
      Array.prototype.forEach.call(doctorSelect.options, function (opt) {
        if (!opt.value) return;
        var show = !disease || doctorDiseaseMap[opt.value] === disease;
        opt.hidden = !show;
        opt.disabled = !show;
      });
      if (doctorSelect.value && disease && doctorDiseaseMap[doctorSelect.value] !== disease) doctorSelect.value = "";
      clearError(diseaseSelect);
    });

    var rules = {
      name: function (v) { return v.trim().length >= 2; },
      phone: function (v) {
        var digits = v.replace(/\D/g, "");
        if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2);
        if (digits.length === 11 && digits.charAt(0) === "0") digits = digits.slice(1);
        return /^[6-9]\d{9}$/.test(digits);
      },
      doctor: function (v) { return v !== ""; },
      disease: function (v) { return v !== ""; }
    };

    function fieldOf(el) { return el.closest(".field"); }
    function setError(el) { fieldOf(el).classList.add("is-invalid"); el.setAttribute("aria-invalid", "true"); }
    function clearError(el) { fieldOf(el).classList.remove("is-invalid"); el.removeAttribute("aria-invalid"); }
    function check(el) {
      var ok = rules[el.name](el.value);
      if (ok) clearError(el); else setError(el);
      return ok;
    }

    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      el.addEventListener("blur", function () { if (el.value) check(el); });
      el.addEventListener("input", function () { if (fieldOf(el).classList.contains("is-invalid")) check(el); });
    });

    form.addEventListener("submit", function (e) {
      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        var el = form.elements[name];
        if (!check(el) && !firstInvalid) firstInvalid = el;
      });
      if (firstInvalid) {
        e.preventDefault();
        firstInvalid.focus();
      }
    });
  }
})();
