/* ============================================================
   المرسى — interactions
   ============================================================ */
(function () {
  "use strict";

  var nf = new Intl.NumberFormat("en-US");

  /* ---------- render menu ---------- */
  function itemHTML(it) {
    var price = it.p === null || it.p === undefined
      ? '<span class="item-price today">سعر اليوم</span>'
      : '<span class="item-price">' + nf.format(it.p) + '<span class="cur">ج.م</span></span>';
    return '<div class="item">' +
      '<div class="item-name">' + it.n + (it.d ? '<span class="item-desc">' + it.d + '</span>' : '') + '</div>' +
      '<span class="item-dots" aria-hidden="true"></span>' +
      price +
      '</div>';
  }

  function renderMenu() {
    var catsEl = document.getElementById("menuCats");
    var chipsEl = document.getElementById("chips");
    if (!catsEl || !chipsEl || typeof MENU === "undefined") return;

    var catsHTML = "";
    var chipsHTML = "";

    MENU.forEach(function (cat, i) {
      chipsHTML += '<button class="chip' + (i === 0 ? " is-active" : "") + '" type="button" role="tab" ' +
        'aria-selected="' + (i === 0) + '" data-target="' + cat.id + '">' + cat.name + "</button>";

      catsHTML += '<section class="cat" id="' + cat.id + '">' +
        '<div class="cat-head"><h3>' + cat.name + '</h3>' +
        '<span class="count">' + nf.format(cat.items.length) + ' صنف</span>' +
        '<span class="rule"></span></div>' +
        (cat.note ? '<p class="cat-note">' + cat.note + '</p>' : "") +
        '<div class="cat-body">' + cat.items.map(itemHTML).join("") + "</div>" +
        "</section>";
    });

    catsEl.innerHTML = catsHTML;
    chipsEl.innerHTML = chipsHTML;
  }

  /* ---------- chips: scroll to category ---------- */
  function wireChips() {
    var chipsEl = document.getElementById("chips");
    if (!chipsEl) return;

    chipsEl.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      var target = document.getElementById(chip.dataset.target);
      if (!target) return;
      var offset = (document.getElementById("siteHead").offsetHeight || 64) + 34 + 62;
      var y = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: y, behavior: prefersReduced() ? "auto" : "smooth" });
    });
  }

  /* ---------- scroll spy ---------- */
  function wireSpy() {
    var cats = Array.prototype.slice.call(document.querySelectorAll(".cat"));
    var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
    if (!cats.length || !chips.length) return;

    function setActive(id) {
      chips.forEach(function (c) {
        var on = c.dataset.target === id;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-selected", on ? "true" : "false");
        if (on) {
          var box = c.parentElement;
          var left = c.offsetLeft - box.clientWidth / 2 + c.clientWidth / 2;
          box.scrollTo({ left: left, behavior: prefersReduced() ? "auto" : "smooth" });
        }
      });
    }

    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var probe = window.innerHeight * 0.34;
        var current = cats[0];
        cats.forEach(function (c) {
          if (c.getBoundingClientRect().top <= probe) current = c;
        });
        setActive(current.id);
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- reveal on scroll ---------- */
  function prefersReduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function wireReveal() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window) || prefersReduced()) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- header + mobile bar ---------- */
  function wireScrollChrome() {
    var head = document.getElementById("siteHead");
    var bar = document.getElementById("mobileBar");
    var lastState = null;

    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      var stuck = y > 24;
      if (stuck !== lastState) {
        head.classList.toggle("is-stuck", stuck);
        lastState = stuck;
      }
      if (bar) bar.classList.toggle("is-shown", y > window.innerHeight * 0.72);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- boot ---------- */
  function boot() {
    renderMenu();
    wireChips();
    wireSpy();
    wireReveal();
    wireScrollChrome();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
