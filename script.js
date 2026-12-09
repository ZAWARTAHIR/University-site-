/* UCP Faisalabad — site interactions */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var ICON = {
    page: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/>',
    cap: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>'
  };
  function svg(name) { return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + "</svg>"; }

  /* ---------------------------------------------------------------- toast */
  var toastTimer;
  function toast(msg) {
    var t = $(".toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-visible"); }, 2200);
  }

  /* ---------------------------------------------------------------- preloader */
  function initPreloader(onDone) {
    var pre = $(".preloader");
    if (!pre || root.classList.contains("seen") || getComputedStyle(pre).display === "none") { onDone(); return; }
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      pre.classList.add("is-done");
      try { sessionStorage.setItem("ucp-seen", "1"); } catch (e) { /* storage blocked */ }
      setTimeout(function () { pre.remove(); }, 700);
      onDone();
    }
    window.addEventListener("load", function () { setTimeout(finish, 300); });
    setTimeout(finish, 2200); // never hold the page longer than this
  }

  /* ---------------------------------------------------------------- theme */
  function initTheme() {
    var dark = window.matchMedia("(prefers-color-scheme: dark)");
    function current() { return root.dataset.theme || (dark.matches ? "dark" : "light"); }
    $$("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = current() === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        try { localStorage.setItem("ucp-theme", next); } catch (e) { /* storage blocked */ }
        toast(next === "dark" ? "Dark mode on" : "Light mode on");
      });
    });
  }

  /* ---------------------------------------------------------------- navigation */
  function initNav() {
    var body = document.body;
    var menuBtn = $(".menu-btn");
    function setMenu(open) {
      body.classList.toggle("nav-open", open);
      if (menuBtn) {
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      }
    }
    if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(!body.classList.contains("nav-open")); });
    var backdrop = $(".nav-backdrop");
    if (backdrop) backdrop.addEventListener("click", function () { setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.matchMedia("(min-width: 1081px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });

    $$(".nav-toggle-sub").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".nav-item");
        var open = !item.classList.contains("is-open");
        $$(".nav-item.is-open").forEach(function (other) {
          if (other !== item) {
            other.classList.remove("is-open");
            $(".nav-toggle-sub", other).setAttribute("aria-expanded", "false");
          }
        });
        item.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
    });
  }

  /* ---------------------------------------------------------------- scroll effects */
  function initScroll() {
    var header = $(".site-header");
    var toTop = $(".to-top");
    var bar = $(".scroll-progress");
    var heroBg = $(".hero-bg");
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (header) header.classList.toggle("is-solid", y > 40);
      if (toTop) toTop.classList.toggle("is-visible", y > 600);
      if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
      if (heroBg && !reduceMotion && y < window.innerHeight * 1.2) heroBg.style.transform = "translate3d(0," + (y * 0.3).toFixed(1) + "px,0)";
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
    if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); });
  }

  /* ---------------------------------------------------------------- reveal + counters */
  function initReveal() {
    var items = $$("[data-reveal]");
    if (!("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add("is-in");
        io.unobserve(el);
        // drop the stagger delay so later hover effects respond instantly
        setTimeout(function () { el.style.setProperty("--d", "0s"); }, 1000);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  function initCounters() {
    var nums = $$("[data-count]");
    if (!nums.length) return;
    function run(el) {
      var target = parseFloat(el.dataset.count);
      var suffix = el.dataset.suffix || "";
      if (reduceMotion) { el.textContent = target + suffix; return; }
      var start = null, dur = 1600;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      el.textContent = "0" + suffix;
      requestAnimationFrame(step);
    }
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------------- tilt + spotlight */
  function initPointerFx() {
    if (!finePointer || reduceMotion) return;
    $$(".tile, .feature, .news-card, .contact-card").forEach(function (card) {
      var tilt = card.classList.contains("tile");
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        if (tilt) card.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 7).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 9).toFixed(2) + "deg) translateY(-6px)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------------------------------------------------------------- tabs + course filter */
  function initTabs() {
    $$("[data-tabs]").forEach(function (wrap) {
      var tabs = $$('[role="tab"]', wrap);
      var panels = $$('[role="tabpanel"]', wrap);
      var currentIndex = 0;
      function select(i, focus) {
        currentIndex = i;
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

      var input = $("[data-course-search]", wrap);
      var empty = $(".course-empty", wrap);
      if (!input) return;
      input.addEventListener("input", function () {
        var q = input.value.trim().toLowerCase();
        var rows = $$(".course-table tbody tr", wrap);
        if (!q) {
          wrap.classList.remove("is-filtering");
          rows.forEach(function (r) { r.hidden = false; });
          if (empty) empty.hidden = true;
          select(currentIndex);
          return;
        }
        wrap.classList.add("is-filtering");
        var total = 0;
        panels.forEach(function (panel) {
          var n = 0;
          $$(".course-table tbody tr", panel).forEach(function (r) {
            var hit = r.textContent.toLowerCase().indexOf(q) !== -1;
            r.hidden = !hit;
            if (hit) n++;
          });
          panel.hidden = n === 0;
          total += n;
        });
        if (empty) empty.hidden = total > 0;
      });
    });
  }

  /* ---------------------------------------------------------------- site search (Ctrl+K) */
  function initSearch() {
    var modal = $("[data-search]");
    if (!modal) return;
    var input = $("input", modal);
    var list = $(".search-results", modal);
    var data = window.UCP_SEARCH || [];
    var results = [], active = 0, lastFocus = null;

    function group(item) {
      var c = item.c.split(" · ")[0];
      if (c === "Page") return "Pages";
      if (c === "Programme") return "Programmes";
      if (c === "Course") return "Courses";
      if (c === "Facility") return "Facilities";
      if (c === "Events") return "Event categories";
      return "News & events";
    }
    var GROUP_ICON = { "Pages": "page", "Programmes": "cap", "Courses": "book", "Facilities": "pin", "Event categories": "cal", "News & events": "cal" };
    var ORDER = ["Programmes", "Pages", "Courses", "Facilities", "Event categories", "News & events"];

    function highlight(text, q) {
      var safe = escapeHtml(text);
      if (!q) return safe;
      var i = text.toLowerCase().indexOf(q);
      if (i === -1) return safe;
      return escapeHtml(text.slice(0, i)) + "<mark>" + escapeHtml(text.slice(i, i + q.length)) + "</mark>" + escapeHtml(text.slice(i + q.length));
    }

    function search(q) {
      if (!q) {
        return data.filter(function (d) { return /^(Page|Programme|Facility)$/.test(d.c); });
      }
      var tokens = q.split(/\s+/);
      var scored = [];
      data.forEach(function (d) {
        var title = d.t.toLowerCase();
        var hay = (d.t + " " + d.c + " " + d.k).toLowerCase();
        for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return;
        var s = 10;
        if (title === q) s += 200;
        else if (title.indexOf(q) === 0) s += 120;
        else if (title.indexOf(q) !== -1) s += 80;
        tokens.forEach(function (t) { if (title.indexOf(t) !== -1) s += 10; });
        if (/^(Programme|Page|Facility)$/.test(d.c)) s += 15;
        scored.push({ d: d, s: s });
      });
      scored.sort(function (a, b) { return b.s - a.s; });
      return scored.slice(0, 40).map(function (x) { return x.d; });
    }

    function render() {
      var q = input.value.trim().toLowerCase();
      var found = search(q);
      var groups = {};
      found.forEach(function (d) { var g = group(d); (groups[g] = groups[g] || []).push(d); });
      results = [];
      var html = "";
      ORDER.forEach(function (g) {
        if (!groups[g]) return;
        html += '<div class="search-group">' + g + "</div>";
        groups[g].forEach(function (d) {
          var idx = results.length;
          results.push(d);
          html += '<a class="search-item" role="option" id="sr-' + idx + '" data-i="' + idx + '" href="' + escapeHtml(d.u) + '">' +
            '<span class="si-icon">' + svg(GROUP_ICON[g]) + "</span>" +
            "<span><strong>" + highlight(d.t, q) + "</strong><small>" + escapeHtml(d.c) + "</small></span>" +
            svg("arrow").replace('class="icon"', 'class="icon go"') + "</a>";
        });
      });
      list.innerHTML = html || '<div class="search-empty">No results for “' + escapeHtml(input.value) + '”.<br>Try a programme, course code or event name.</div>';
      setActive(0);
    }

    function setActive(i) {
      var items = $$(".search-item", list);
      if (!items.length) return;
      active = (i + items.length) % items.length;
      items.forEach(function (el, j) { el.classList.toggle("is-active", j === active); el.setAttribute("aria-selected", String(j === active)); });
      items[active].scrollIntoView({ block: "nearest" });
      input.setAttribute("aria-activedescendant", items[active].id);
    }

    function open() {
      if (!modal.hidden) return;
      lastFocus = document.activeElement;
      document.body.classList.remove("nav-open");
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      input.value = "";
      render();
      setTimeout(function () { input.focus(); }, 20);
    }
    function close() {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    $$("[data-search-open]").forEach(function (b) { b.addEventListener("click", open); });
    $$("[data-search-close]", modal).forEach(function (b) { b.addEventListener("click", close); });
    input.addEventListener("input", render);
    list.addEventListener("mousemove", function (e) {
      var item = e.target.closest(".search-item");
      if (item) setActive(+item.dataset.i);
    });
    list.addEventListener("click", close);
    modal.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
      else if (e.key === "Enter") {
        var item = $$(".search-item", list)[active];
        if (item) { e.preventDefault(); close(); window.location.href = item.getAttribute("href"); }
      } else if (e.key === "Escape") { e.stopPropagation(); close(); }
      else if (e.key === "Tab") { e.preventDefault(); input.focus(); }
    });
    document.addEventListener("keydown", function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); modal.hidden ? open() : close(); }
      else if (e.key === "/" && !typing && modal.hidden) { e.preventDefault(); open(); }
    });
  }

  /* ---------------------------------------------------------------- gallery lightbox */
  function initLightbox() {
    var imgs = $$(".gallery img");
    if (!imgs.length) return;
    var box = document.createElement("div");
    box.className = "lightbox";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Photo viewer");
    box.innerHTML = '<img alt="">' +
      '<button class="lb-btn lb-close" aria-label="Close">' + svg("x") + "</button>" +
      '<button class="lb-btn lb-prev" aria-label="Previous photo">' + svg("left") + "</button>" +
      '<button class="lb-btn lb-next" aria-label="Next photo">' + svg("right") + "</button>" +
      '<span class="lb-count"></span>';
    document.body.appendChild(box);
    var big = $("img", box), count = $(".lb-count", box), index = 0, lastFocus;

    function show(i) {
      index = (i + imgs.length) % imgs.length;
      big.src = imgs[index].src;
      big.alt = imgs[index].alt;
      count.textContent = (index + 1) + " / " + imgs.length;
    }
    function open(i) { lastFocus = document.activeElement; show(i); box.hidden = false; document.body.style.overflow = "hidden"; $(".lb-close", box).focus(); }
    function close() { box.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }

    imgs.forEach(function (img, i) {
      var fig = img.closest("figure");
      fig.tabIndex = 0;
      fig.setAttribute("role", "button");
      fig.setAttribute("aria-label", "Open photo " + (i + 1));
      fig.addEventListener("click", function () { open(i); });
      fig.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } });
    });
    $(".lb-close", box).addEventListener("click", close);
    $(".lb-prev", box).addEventListener("click", function () { show(index - 1); });
    $(".lb-next", box).addEventListener("click", function () { show(index + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
  }

  /* ---------------------------------------------------------------- copy buttons */
  function initCopy() {
    $$("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.dataset.copy;
        function done() { toast("Copied: " + text); }
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else { fallback(); }
        function fallback() {
          var ta = document.createElement("textarea");
          ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); done(); } catch (e) { toast(text); }
          ta.remove();
        }
      });
    });
  }

  /* ---------------------------------------------------------------- contact form */
  function initForm() {
    var form = $("[data-contact-form]");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form);
      var subject = (d.get("subject") || "Enquiry") + " — " + d.get("name");
      var bodyText = d.get("message") + "\n\n— " + d.get("name") + "\n" + d.get("email") + (d.get("phone") ? "\n" + d.get("phone") : "");
      window.location.href = "mailto:" + form.dataset.to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyText);
      var status = $(".form-status", form);
      if (status) status.hidden = false;
    });
  }

  /* ---------------------------------------------------------------- boot */
  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initNav();
    initScroll();
    initTabs();
    initSearch();
    initLightbox();
    initCopy();
    initForm();
    initPointerFx();
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
    initPreloader(function () { initReveal(); initCounters(); });
  });
})();
