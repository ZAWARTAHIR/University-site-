/* UCP Faisalabad — site interactions */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.remove("no-js");
  doc.classList.add("js");

  document.addEventListener("DOMContentLoaded", function () {
    var body = document.body;
    var header = document.querySelector(".site-header");
    var menuBtn = document.querySelector(".menu-btn");
    var backdrop = document.querySelector(".nav-backdrop");

    /* ---- Mobile menu ---- */
    function setMenu(open) {
      body.classList.toggle("nav-open", open);
      if (menuBtn) {
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      }
    }
    if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(!body.classList.contains("nav-open")); });
    if (backdrop) backdrop.addEventListener("click", function () { setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.matchMedia("(min-width: 1081px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });

    /* ---- Sub-menu toggles (mobile accordion) ---- */
    document.querySelectorAll(".nav-toggle-sub").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".nav-item");
        var open = !item.classList.contains("is-open");
        document.querySelectorAll(".nav-item.is-open").forEach(function (other) {
          if (other !== item) {
            other.classList.remove("is-open");
            other.querySelector(".nav-toggle-sub").setAttribute("aria-expanded", "false");
          }
        });
        item.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
    });

    /* ---- Header background + back-to-top ---- */
    var toTop = document.querySelector(".to-top");
    function onScroll() {
      var y = window.scrollY;
      if (header) header.classList.toggle("is-solid", y > 40);
      if (toTop) toTop.classList.toggle("is-visible", y > 600);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

    /* ---- Reveal on scroll ---- */
    var items = document.querySelectorAll("[data-reveal]");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add("is-in"); });
    }

    /* ---- Semester tabs ---- */
    document.querySelectorAll("[data-tabs]").forEach(function (wrap) {
      var tabs = wrap.querySelectorAll('[role="tab"]');
      var panels = wrap.querySelectorAll('[role="tabpanel"]');
      function select(i, focus) {
        tabs.forEach(function (t, j) {
          var on = i === j;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          panels[j].hidden = !on;
        });
        if (focus) tabs[i].focus();
      }
      tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () { select(i); });
        tab.addEventListener("keydown", function (e) {
          if (e.key === "ArrowRight") select((i + 1) % tabs.length, true);
          if (e.key === "ArrowLeft") select((i - 1 + tabs.length) % tabs.length, true);
        });
      });
      select(0);
    });

    /* ---- Contact form → opens the visitor's email app ---- */
    var form = document.querySelector("[data-contact-form]");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.reportValidity()) return;
        var d = new FormData(form);
        var subject = (d.get("subject") || "Enquiry") + " — " + d.get("name");
        var bodyText = d.get("message") + "\n\n— " + d.get("name") + "\n" + d.get("email") + (d.get("phone") ? "\n" + d.get("phone") : "");
        window.location.href = "mailto:" + form.dataset.to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyText);
        var status = form.querySelector(".form-status");
        if (status) status.hidden = false;
      });
    }

    /* ---- Footer year ---- */
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  });
})();
