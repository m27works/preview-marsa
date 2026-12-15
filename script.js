/* ============================================================
   المرسى — واجهة الصفحة: السلة، المنيو الكامل، شيت الطبق
   ============================================================ */
(function () {
  "use strict";
  var nf = new Intl.NumberFormat("en-US");
  var PHONE = "tel:+201200402120";

  /* ---------- أيقونات صغيرة للأطباق اللي ملهاش صورة ---------- */
  var GLYPH = {
    fish: '<path d="M2 12s3.5-5 8-5c3 0 5.5 1.6 7 3 .8.8.8 3.2 0 4-1.5 1.4-4 3-7 3-4.5 0-8-5-8-5Z"/><path d="M17 9.5 22 7v10l-5-2.5"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M9 7c0-2 1.5-3 3-3s3 1 3 3"/>',
    pot: '<path d="M4 10h16v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/><path d="M2 10h20M8 6h8"/>',
    cup: '<path d="M6 4h12l-1.4 14a3 3 0 0 1-3 2.7H10.4a3 3 0 0 1-3-2.7Z"/><path d="M5.5 9h13"/>',
    dessert: '<path d="M6 10h12l-1 8a3 3 0 0 1-3 2.6H10a3 3 0 0 1-3-2.6Z"/><path d="M12 10V6a2 2 0 0 1 2-2"/>',
    leaf: '<path d="M20 4c0 9-5 14-12 14a6 6 0 0 1-4-1c1-8 6-12 12-13Z"/><path d="M4 20c2-5 5-8 9-10"/>',
    plate: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>',
    gift: '<path d="M4 11h16v9H4Z"/><path d="M3 7h18v4H3ZM12 7v13"/><path d="M12 7S9.5 3 8 4.5 9.5 7 12 7Zm0 0s2.5-4 4-2.5S14.5 7 12 7Z"/>',
    fries: '<path d="M7.5 10h9l-1.4 10.2a1 1 0 0 1-1 .8H9.9a1 1 0 0 1-1-.8Z"/><path d="M9.5 10V5.2M12 10V3.6M14.5 10V5.6"/>'
  };

  function catGlyph(catId) {
    if (catId === "cat-soup") return "bowl";
    if (catId === "cat-tagen") return "pot";
    if (catId === "cat-hot" || catId === "cat-cold") return "cup";
    if (catId === "cat-sweet") return "dessert";
    if (catId === "cat-salads") return "leaf";
    if (catId === "cat-offers") return "gift";
    if (catId === "cat-dishes") return "plate";
    return "fish";
  }

  function itemGlyph(name, catId) {
    if (/طاجن|برام|صدفة|حلة/.test(name)) return "pot";
    if (/شوربة|بيسك|كشك|تغميسة/.test(name)) return "bowl";
    if (/شاي|قهوة|نسكافيه|أسبريسو|كابيتشينو|هوت|أعشاب|عصير|ليمون|مياه|كانز|صن شاين|مانجو|برتقال|فراولة|جوافة|بطيخ/.test(name)) return "cup";
    if (/مهلبية|جيلي|فاكهة|ايس كريم|ارز بلبن/.test(name)) return "dessert";
    if (/سلطة|طحينة|بابا غنوج|مخلل|باذنجان|مسقعة|جبنة|مفترية|راهب|بنجر|بطاطس شرقي|ترنشات/.test(name)) return "leaf";
    if (/صنارة|صينية|وجبة|بوكس|عزومة/.test(name)) return "gift";
    if (/ارز|رز|مكرونة|كفتة|فاهيتا/.test(name)) return "plate";
    if (/بطاطس/.test(name)) return "fries";
    return catGlyph(catId);
  }

  var FISH_WORDS = ["قاروص","دنيس","وقار","مياس","لوت","مرجان","بربون","موسى","بوري","بلطى","بلطي","سلمون","جندوفلي"];

  function dishImage(name, catId) {
    if (catId === "cat-fish" || catId === "cat-hot" || catId === "cat-cold" || catId === "cat-sweet") return null;
    if (/بطاطس/.test(name)) return "assets/fries.webp";
    if (/بساريا/.test(name)) return "assets/bisaria.webp";
    if (name.indexOf("جمبري") > -1 || name.indexOf("كابوريا") > -1) return "assets/shrimp.webp";
    if (name.indexOf("سبيط") > -1 || name.indexOf("كاليماري") > -1) return "assets/calamari.webp";
    if (name.indexOf("شوربة") > -1 || name.indexOf("بيسك") > -1) return "assets/soup.webp";
    if (/ارز|رز|مكرونة|كفتة|تغميسة|فاهيتا|صدفة|برام/.test(name)) return "assets/rice.webp";
    for (var i = 0; i < FISH_WORDS.length; i++) if (name.indexOf(FISH_WORDS[i]) > -1) return "assets/fish.webp";
    return null;
  }

  function priceHTML(p, cls) {
    if (p === null || p === undefined) return '<span class="' + cls + ' today">سعر اليوم</span>';
    return '<span class="' + cls + '">' + nf.format(p) + (cls.indexOf("dish") > -1 ? " ج.م" : '<span class="cur">ج.م</span>') + "</span>";
  }

  /* ---------- السلة ---------- */
  var currentCat = 0;

  function renderBasket() {
    var dishesEl = document.getElementById("dishes");
    var chipsEl = document.getElementById("basketChips");
    var hintEl = document.getElementById("basketHint");
    if (!dishesEl || !chipsEl) return;

    if (!chipsEl.dataset.ready) {
      chipsEl.innerHTML = MENU.map(function (c, i) {
        return '<button class="chip' + (i === 0 ? " is-active" : "") + '" type="button" role="tab" data-i="' + i + '">' + c.name + "</button>";
      }).join("");
      chipsEl.dataset.ready = "1";
      chipsEl.addEventListener("click", function (e) {
        var chip = e.target.closest(".chip");
        if (!chip) return;
        currentCat = +chip.dataset.i;
        chipsEl.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("is-active", c === chip); });
        renderBasket();
      });
    }

    var cat = MENU[currentCat];
    var ordered = cat.items
      .map(function (it, i) { return { it: it, i: i, img: dishImage(it.n, cat.id) }; })
      .sort(function (a, b) { return (a.img ? 0 : 1) - (b.img ? 0 : 1) || a.i - b.i; });
    var shown = ordered.slice(0, 6);

    dishesEl.innerHTML = shown.map(function (row, idx) {
      var it = row.it, img = row.img;
      var g = itemGlyph(it.n, cat.id);
      var orb = img
        ? '<img src="' + img + '" alt="" loading="lazy" width="240" height="240">'
        : '<span class="dish-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + GLYPH[g] + "</svg></span>";
      return '<button class="dish" type="button" data-cat="' + currentCat + '" data-i="' + row.i + '" style="animation-delay:' + (-idx * 0.6) + 's">' +
        '<span class="dish-orb">' + orb + "</span>" +
        '<span class="dish-name">' + it.n + "</span>" +
        priceHTML(it.p, "dish-price") +
        "</button>";
    }).join("");

    if (hintEl) {
      var extra = cat.items.length - shown.length;
      hintEl.innerHTML = extra > 0
        ? "وفيه <b>" + extra + "</b> صنف كمان في القسم ده — تلاقيهم في <a href='#fullmenu' style='color:var(--accent-2)'>القايمة الكاملة</a>."
        : "دوس على أي طبق تشوف تفاصيله.";
    }
  }

  /* ---------- شيت الطبق ---------- */
  var sheet = document.getElementById("sheet");
  var backdrop = document.getElementById("sheetBackdrop");
  var lastFocus = null;

  function openSheet(catIdx, itemIdx) {
    var cat = MENU[catIdx];
    if (!cat) return;
    var it = cat.items[itemIdx];
    if (!it) return;
    lastFocus = document.activeElement;

    document.getElementById("sheetCat").textContent = cat.name;
    document.getElementById("sheetName").textContent = it.n;
    document.getElementById("sheetDesc").textContent = it.d || "";
    document.getElementById("sheetPrice").innerHTML = (it.p === null || it.p === undefined)
      ? "سعر اليوم"
      : nf.format(it.p) + '<span class="cur"> ج.م</span>';

    var img = dishImage(it.n, cat.id);
    var mediaEl = document.querySelector(".sheet-media");
    var imgEl = document.getElementById("sheetImg");
    if (img) { imgEl.src = img; mediaEl.style.display = ""; }
    else { mediaEl.style.display = "none"; }

    document.getElementById("sheetCall").href = PHONE;
    sheet.hidden = false;
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("sheetClose").focus();
  }

  function closeSheet() {
    sheet.hidden = true;
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  /* ---------- المنيو الكامل ---------- */
  function renderFullMenu() {
    var catsEl = document.getElementById("menuCats");
    var chipsEl = document.getElementById("menuChips");
    if (!catsEl || !chipsEl) return;

    chipsEl.innerHTML = MENU.map(function (c, i) {
      return '<button class="chip" type="button" data-target="' + c.id + '">' + c.name + "</button>";
    }).join("");

    catsEl.innerHTML = MENU.map(function (cat, ci) {
      var items = cat.items.map(function (it, ii) {
        var price = (it.p === null || it.p === undefined)
          ? '<span class="item-price today">سعر اليوم</span>'
          : '<span class="item-price">' + nf.format(it.p) + '<span class="cur">ج.م</span></span>';
        return '<button class="item" type="button" data-cat="' + ci + '" data-i="' + ii + '">' +
          '<span class="item-name">' + it.n + (it.d ? '<span class="item-desc">' + it.d + "</span>" : "") + "</span>" +
          '<span class="item-dots" aria-hidden="true"></span>' + price + "</button>";
      }).join("");
      return '<section class="cat" id="' + cat.id + '"><div class="cat-head"><h3>' + cat.name + "</h3>" +
        '<span class="count">' + nf.format(cat.items.length) + " صنف</span><span class=\"rule\"></span></div>" +
        (cat.note ? '<p class="cat-note">' + cat.note + "</p>" : "") +
        '<div class="cat-body">' + items + "</div></section>";
    }).join("");

    chipsEl.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      var target = document.getElementById(chip.dataset.target);
      if (!target) return;
      var offset = (document.getElementById("siteHead").offsetHeight || 64) + 34 + 58;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset - offset, behavior: reduced() ? "auto" : "smooth" });
      chipsEl.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("is-active", c === chip); });
    });
  }

  /* ---------- أحداث مشتركة ---------- */
  function wireDishClicks() {
    document.addEventListener("click", function (e) {
      var el = e.target.closest(".dish, .item");
      if (!el || el.dataset.cat === undefined) return;
      openSheet(+el.dataset.cat, +el.dataset.i);
    });
    document.getElementById("sheetClose").addEventListener("click", closeSheet);
    backdrop.addEventListener("click", closeSheet);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) closeSheet(); });
  }

  function reduced() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  function wireReveal() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window) || reduced()) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  }

  function wireChrome() {
    var head = document.getElementById("siteHead");
    var bar = document.getElementById("mobileBar");
    var stuck = null;
    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      var s = y > 20;
      if (s !== stuck) { head.classList.toggle("is-stuck", s); stuck = s; }
      if (bar) bar.classList.toggle("is-shown", y > window.innerHeight * 0.6);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function makeBubbles() {
    var host = document.querySelector(".basket-bubbles");
    if (!host || reduced()) return;
    var html = "";
    for (var i = 0; i < 14; i++) {
      var s = 4 + Math.random() * 12;
      html += '<span style="left:' + (Math.random() * 100).toFixed(1) + "%;width:" + s.toFixed(0) + "px;height:" + s.toFixed(0) +
        "px;animation-duration:" + (14 + Math.random() * 16).toFixed(0) + "s;animation-delay:-" + (Math.random() * 20).toFixed(0) + 's"></span>';
    }
    host.innerHTML = html;
  }

  /* ---------- تحميل مشهد البحر بعد ما الصفحة تخلص ---------- */
  function loadSea() {
    if (reduced()) return;
    var nav = navigator;
    if (nav.connection && (nav.connection.saveData || /2g/.test(nav.connection.effectiveType || ""))) return;
    var go = function () {
      var s = document.createElement("script");
      s.type = "module";
      s.src = "sea.js";
      s.onerror = function () { /* fallback poster stays */ };
      document.body.appendChild(s);
    };
    if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 1800 });
    else window.setTimeout(go, 900);
  }

  function boot() {
    renderBasket();
    renderFullMenu();
    wireDishClicks();
    wireReveal();
    wireChrome();
    makeBubbles();
    if (document.readyState === "complete") loadSea();
    else window.addEventListener("load", loadSea, { once: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
