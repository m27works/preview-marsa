/* ============================================================
   المرسى — واجهة الصفحة: السلة، المنيو المرئي، سلة الطلب
   ============================================================ */
(function () {
  "use strict";

  /* ---------- الإعدادات: الرقم في مكان واحد ---------- */
  var CONFIG = {
    DEMO_MODE: true,             // true = الطلب مبيتبعتش لأي حد
    sheetCsv: "https://docs.google.com/spreadsheets/d/17lNlK0dcx_QQ5gJjiWK2jVFT7Xc8fyHry26w3yNlQ7k/gviz/tq?tqx=out:csv&sheet=%D8%A7%D9%84%D9%85%D9%86%D9%8A%D9%88",   // شيت «منيو المرسى» — صاحب المطعم بيعدّل منه الأسعار
    sheetTtl: 60 * 1000,         // الكاش للطوارئ بس (لو الشيت وقع) — القراءة دايمًا من الشبكة الأول
    sheetTimeout: 4000           // لو الشيت اتأخر، الصفحة تكمل بالمنيو المحلي
  };

  var nf = new Intl.NumberFormat("en-US");
  var CART_KEY = "marsa_cart_v1";

  var NOTICE = "دي معاينة غير رسمية — التواصل بيتفعّل لما الموقع يبقى رسمي.";
  var noticeTimer = null;
  function showPreviewNotice() {
    var el = document.getElementById("previewNotice");
    if (!el) {
      el = document.createElement("div");
      el.id = "previewNotice";
      el.setAttribute("role", "status");
      el.style.cssText = "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);max-width:min(92vw,440px);background:#04222C;color:#fff;padding:14px 18px;border-radius:14px;font-size:15px;line-height:1.65;box-shadow:0 14px 34px rgba(0,0,0,.35);z-index:9999;text-align:center;direction:rtl;opacity:0;pointer-events:none;transition:opacity .18s ease;font-family:inherit;";
      document.body.appendChild(el);
    }
    el.textContent = NOTICE;
    el.style.opacity = "1";
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(function () { el.style.opacity = "0"; }, 4600);
  }

  /* ---------- أيقونات ---------- */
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
    if (/بطاطس/.test(name)) return "fries";
    if (/ارز|رز|مكرونة|كفتة|فاهيتا/.test(name)) return "plate";
    return catGlyph(catId);
  }

  var FISH_WORDS = ["قاروص", "دنيس", "وقار", "مياس", "لوت", "مرجان", "بربون", "موسى", "بوري", "بلطى", "بلطي", "سلمون", "جندوفلي"];

  /* صورة كل نوع سمك/مأكول بحري */
  var SPECIES = [
    [/وقار/, "assets/fish-grouper.webp"],
    [/مرجان/, "assets/fish-grouper2.webp"],
    [/بيض سبيط/, "assets/fish-roe2.webp"],
    [/بطارخ/, "assets/fish-roe.webp"],
    [/كافيار/, "assets/fish-caviar.webp"],
    [/قاروص|لوت/, "assets/fish-bass.webp"],
    [/مياس/, "assets/fish-bass2.webp"],
    [/دنيس/, "assets/fish-bream.webp"],
    [/بربون/, "assets/fish-mullet2.webp"],
    [/بوري/, "assets/fish-mullet.webp"],
    [/موسى/, "assets/fish-sole.webp"],
    [/بلطى|بلطي/, "assets/fish-tilapia.webp"],
    [/سلمون/, "assets/fish-salmon.webp"],
    [/سبيط|كاليماري/, "assets/fish-squid.webp"],
    [/كابوريا/, "assets/fish-crab.webp"],
    [/سردين/, "assets/fish-sardines.webp"],
    [/فسيخ/, "assets/fish-fesikh.webp"],
    [/رنجة/, "assets/fish-herring.webp"],
    [/جندوفلي/, "assets/fish-clams.webp"]
  ];

  function speciesImage(name) {
    for (var i = 0; i < SPECIES.length; i++) if (SPECIES[i][0].test(name)) return SPECIES[i][1];
    return null;
  }

  function dishImage(name, catId) {
    if (catId === "cat-hot" || catId === "cat-cold" || catId === "cat-sweet") return null;
    if (/بطاطس/.test(name)) return "assets/fries.webp";
    if (/بساريا/.test(name)) return "assets/bisaria.webp";
    if (catId === "cat-fish" || catId === "cat-starters" || catId === "cat-offers") {
      var sp = speciesImage(name);
      if (sp) return sp;
    }
    if (catId === "cat-fish" && /جمبري/.test(name)) {
      return /٣٠\/٢٠|٢٠\/١٠/.test(name) ? "assets/shrimp2.webp" : "assets/shrimp.webp";
    }
    if (name.indexOf("جمبري") > -1 || name.indexOf("كابوريا") > -1) return "assets/shrimp.webp";
    if (name.indexOf("سبيط") > -1 || name.indexOf("كاليماري") > -1) return "assets/calamari.webp";
    if (name.indexOf("شوربة") > -1 || name.indexOf("بيسك") > -1) return "assets/soup.webp";
    if (/ارز|رز|مكرونة|كفتة|تغميسة|فاهيتا|صدفة|برام/.test(name)) return "assets/rice.webp";
    for (var i = 0; i < FISH_WORDS.length; i++) if (name.indexOf(FISH_WORDS[i]) > -1) return "assets/fish-bass.webp";
    return null;
  }

  /* ---------- المنيو من جوجل شيت: صاحب المطعم يغيّر الأسعار بنفسه ---------- */
  var DAILY_NOTE = "الأسعار دي بتتغير كل يوم — السعر اللي ظاهر هو سعر النهاردة، ويتأكد على التليفون قبل الطلب";
  var TERMS = "الأسعار بتتغير يوميًا. لو في أي تغيير في السعر هنبلغك قبل ما يتجهز الطلب.";
  var LOCAL_MENU = JSON.parse(JSON.stringify(MENU));
  var SHEET_CACHE_KEY = "marsa_sheet_cache_v1";
  var MENU_UPDATED = null;   // تاريخ آخر تحديث للأسعار من عمود «آخر تحديث» في الشيت
  var AR_MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

  function parseSheetDate(v) {
    var s = String(v === null || v === undefined ? "" : v).trim();
    if (!s) return null;
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
    if (/^\d{5}(\.\d+)?$/.test(s)) {
      var d = new Date(Date.UTC(1899, 11, 30));
      d.setUTCDate(d.getUTCDate() + Math.floor(parseFloat(s)));
      return d;
    }
    var t = new Date(s);
    return isNaN(t.getTime()) ? null : t;
  }

  function updatedText() {
    if (!MENU_UPDATED) return "";
    return "آخر تحديث للأسعار: " + MENU_UPDATED.getDate() + " " + AR_MONTHS[MENU_UPDATED.getMonth()] + " " + MENU_UPDATED.getFullYear();
  }

  function paintUpdated() {
    var txt = updatedText();
    var f = document.getElementById("footUpdated");
    if (f) { f.textContent = txt; f.hidden = !txt; }
  }

  function effectivePrice(it) {
    if (!it) return null;
    if (it.t !== null && it.t !== undefined) return it.t;
    return it.p === undefined ? null : it.p;
  }

  function parseCsv(txt) {
    var rows = [], row = [], cell = "", q = false, i, ch;
    for (i = 0; i < txt.length; i++) {
      ch = txt[i];
      if (q) {
        if (ch === '"') {
          if (txt[i + 1] === '"') { cell += '"'; i++; } else q = false;
        } else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (ch !== "\r") cell += ch;
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) {
      return r.some(function (c) { return String(c).trim() !== ""; });
    });
  }

  function toNum(v) {
    var s = String(v === null || v === undefined ? "" : v).replace(/[^\d.\-]/g, "");
    if (!s || s === "-" || s === ".") return null;
    var n = parseFloat(s);
    return isFinite(n) ? n : null;
  }

  function applySheet(rows) {
    if (!rows || rows.length < 2) return false;
    var head = rows[0].map(function (c) { return String(c).trim(); });
    var iCat = head.indexOf("القسم"), iName = head.indexOf("الصنف"),
        iDesc = head.indexOf("وصف"),
        iPrice = head.indexOf("السعر"), iToday = head.indexOf("سعر اليوم"),
        iAvail = head.indexOf("متاح");
    if (iCat < 0) iCat = 0;
    if (iName < 0) iName = 1;
    if (iDesc < 0) iDesc = 2;
    if (iPrice < 0) iPrice = 3;
    if (iToday < 0) iToday = 4;
    if (iAvail < 0) iAvail = 5;

    var localByCat = {};
    LOCAL_MENU.forEach(function (c) {
      var m = {};
      c.items.forEach(function (it) { m[it.n] = it; });
      localByCat[c.name] = { cat: c, items: m };
    });

    var iUpd = head.indexOf("آخر تحديث");
    if (iUpd < 0) iUpd = 5;
    var newest = null;
    for (var u = 1; u < rows.length; u++) {
      var dv = parseSheetDate(rows[u][iUpd]);
      if (dv && (!newest || dv > newest)) newest = dv;
    }
    MENU_UPDATED = newest;

    var cats = [], byName = {}, seq = 0, r, i;
    for (r = 1; r < rows.length; r++) {
      var row = rows[r];
      var catName = String(row[iCat] === undefined ? "" : row[iCat]).trim();
      var itemName = String(row[iName] === undefined ? "" : row[iName]).trim();
      if (!catName || !itemName) continue;
      var avail = String(row[iAvail] === undefined ? "" : row[iAvail]).trim();
      if (/^(لا|لأ|لاء|no|false|0)$/i.test(avail)) continue;

      var cat = byName[catName];
      if (!cat) {
        var local = localByCat[catName];
        cat = {
          id: local ? local.cat.id : "cat-sheet-" + (++seq),
          name: catName,
          note: local ? local.cat.note : "",
          items: []
        };
        byName[catName] = cat;
        cats.push(cat);
      }
      var li = localByCat[catName] && localByCat[catName].items[itemName];
      var descCell = row[iDesc] === undefined || row[iDesc] === null ? "" : String(row[iDesc]).trim();
      cat.items.push({
        n: itemName,
        d: descCell || (head.indexOf("وصف") < 0 && li && li.d ? li.d : ""),
        p: toNum(row[iPrice]),
        t: toNum(row[iToday])
      });
    }
    if (!cats.length) return false;

    MENU.length = 0;
    for (i = 0; i < cats.length; i++) MENU.push(cats[i]);

    // أي صنف اتشال من الشيت (متاح = لا) بيتشال من السلة كمان
    var live = {};
    for (i = 0; i < MENU.length; i++) {
      for (var j = 0; j < MENU[i].items.length; j++) live[MENU[i].name + "|" + MENU[i].items[j].n] = 1;
    }
    cart = cart.filter(function (x) { return live[x.c + "|" + x.n]; });

    // أسعار السلة تتزامن مع السعر الظاهر حاليًا
    cart.forEach(function (x) {
      for (var a = 0; a < MENU.length; a++) {
        if (MENU[a].name !== x.c) continue;
        for (var b = 0; b < MENU[a].items.length; b++) {
          if (MENU[a].items[b].n === x.n) { x.p = effectivePrice(MENU[a].items[b]); return; }
        }
      }
    });
    saveCart(cart);
    return true;
  }

  function sheetStatus(kind, txt) {
    var el = document.getElementById("menuStatus");
    if (!el) return;
    el.textContent = txt;
    el.setAttribute("data-kind", kind);
  }

  function readSheetCache() {
    try {
      var raw = localStorage.getItem(SHEET_CACHE_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      return o && o.ts && o.rows ? o : null;
    } catch (e) { return null; }
  }
  function writeSheetCache(rows) {
    try { localStorage.setItem(SHEET_CACHE_KEY, JSON.stringify({ ts: Date.now(), rows: rows })); } catch (e) {}
  }
  function hm(ts) {
    var d = new Date(ts);
    return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }

  function loadSheet(force) {
    if (!CONFIG.sheetCsv || !window.fetch) {
      var c0 = readSheetCache();
      if (c0 && applySheet(c0.rows)) {
        refreshViews();
        sheetStatus("local", "بنعرض نسخة محفوظة من الأسعار — " + hm(c0.ts));
      } else {
        sheetStatus("local", "الأسعار من نسخة الصفحة");
      }
      return;
    }

    // شبكة الأول: كل مرة الصفحة تفتح بنسأل الشيت، والكاش بديل بس لو الشيت مش راضي يستجيب
    sheetStatus("busy", "بنجيب الأسعار من شيت المطعم…");
    var ctrl = window.AbortController ? new window.AbortController() : null;
    var timer = window.setTimeout(function () { if (ctrl) ctrl.abort(); }, CONFIG.sheetTimeout);
    var url = CONFIG.sheetCsv + "&_=" + Date.now();

    window.fetch(url, { cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.text();
      })
      .then(function (txt) {
        var rows = parseCsv(txt);
        if (!applySheet(rows)) throw new Error("empty");
        writeSheetCache(rows);
        refreshViews();
        sheetStatus("ok", "الأسعار من شيت المطعم · آخر تحديث " + hm(Date.now()));
      })
      .catch(function () {
        var c = readSheetCache();
        if (c && applySheet(c.rows)) {
          refreshViews();
          sheetStatus("local", "مش قادرين نوصل للشيت دلوقتي — بنعرض نسخة محفوظة من " + hm(c.ts));
        } else {
          sheetStatus("local", "مش قادرين نوصل للشيت دلوقتي — بنعرض الأسعار المحفوظة في الصفحة");
        }
      })
      .then(function () { window.clearTimeout(timer); });
  }

  function refreshViews() {
    if (!MENU.length) return;
    if (currentCat >= MENU.length) currentCat = 0;
    renderBasket();
    renderFullMenu();
    paintCart();
    paintUpdated();
  }

  function isDaily(p) { return p === null || p === undefined; }

  function orbHTML(it, catId) {
    var img = dishImage(it.n, catId);
    if (img) return '<img src="' + img + '" alt="" loading="lazy" width="240" height="240">';
    var g = itemGlyph(it.n, catId);
    return '<span class="dish-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + GLYPH[g] + "</svg></span>";
  }

  function priceBadge(it) {
    var today = it && it.t !== null && it.t !== undefined ? it.t : null;
    var base = it && it.p !== undefined ? it.p : null;
    // صنف ليه سعر أساسي: السعر الظاهر (سعر اليوم لو مكتوب) بيتكتب كسعر عادي من غير بادج
    if (base !== null) {
      return '<span class="dish-price">' + nf.format(today !== null ? today : base) + " ج.م</span>";
    }
    if (today !== null) {
      return '<span class="dish-price today">سعر اليوم: <b>' + nf.format(today) + " ج.م</b></span>";
    }
    return '<span class="dish-price ask">اسأل عن سعر النهاردة</span>';
  }

  function tileHTML(it, catId, ci, ii, delay) {
    var price = priceBadge(it);
    return '<button class="dish" type="button" data-cat="' + ci + '" data-i="' + ii + '"' +
      (delay ? ' style="animation-delay:' + delay + 's"' : "") + ">" +
      '<span class="dish-orb">' + orbHTML(it, catId) + "</span>" +
      '<span class="dish-name">' + it.n + "</span>" + price + "</button>";
  }

  /* ---------- السلة (تُحفظ في المتصفح) ---------- */
  function loadCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (x) { return x && x.n && typeof x.q === "number"; }) : [];
    } catch (e) { return []; }
  }
  function saveCart(c) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {}
  }
  var cart = loadCart();

  function cartQty() {
    return cart.reduce(function (s, x) { return s + x.q; }, 0);
  }
  function cartTotal() {
    return cart.reduce(function (s, x) { return s + (isDaily(x.p) ? 0 : x.p * x.q); }, 0);
  }
  function dailyCount() {
    return cart.filter(function (x) { return isDaily(x.p); }).length;
  }

  function addToCart(catIdx, itemIdx) {
    var cat = MENU[catIdx], it = cat && cat.items[itemIdx];
    if (!it) return;
    var key = cat.id + "|" + it.n;
    var found = cart.filter(function (x) { return x.k === key; })[0];
    if (found) found.q += 1;
    else cart.push({ k: key, n: it.n, p: effectivePrice(it), c: cat.name, q: 1 });
    saveCart(cart);
    paintCart();
    flashCart();
  }

  function changeQty(key, delta) {
    cart = cart.map(function (x) {
      if (x.k === key) x.q += delta;
      return x;
    }).filter(function (x) { return x.q > 0; });
    saveCart(cart);
    paintCart();
  }

  function paintCart() {
    var count = cartQty();
    var c1 = document.getElementById("cartCount");
    var c2 = document.getElementById("cartCount2");
    if (c1) { c1.textContent = count; c1.hidden = count === 0; }
    if (c2) c2.textContent = count;

    var itemsEl = document.getElementById("cartItems");
    var totalEl = document.getElementById("cartTotal");
    var sendEl = document.getElementById("cartSend");
    if (!itemsEl) return;

    if (!cart.length) {
      itemsEl.innerHTML = '<p class="cart-empty">السلة فاضية — دوس على أي طبق وضيفه.</p>';
      if (totalEl) totalEl.innerHTML = "";
      if (sendEl) { sendEl.setAttribute("aria-disabled", "true"); sendEl.style.opacity = ".5"; }
      return;
    }

    itemsEl.innerHTML = cart.map(function (x) {
      var line = isDaily(x.p)
        ? '<span class="ci-daily">السعر يتأكد على التليفون</span>'
        : '<span class="ci-price">' + nf.format(x.p * x.q) + " ج.م</span>";
      return '<div class="ci">' +
        '<div class="ci-main"><b>' + x.n + "</b><span class=\"ci-cat\">" + x.c + "</span>" + line + "</div>" +
        '<div class="ci-qty">' +
        '<button type="button" data-k="' + x.k + '" data-d="1" aria-label="زود">+</button>' +
        "<span>" + x.q + "</span>" +
        '<button type="button" data-k="' + x.k + '" data-d="-1" aria-label="قلل">−</button>' +
        "</div></div>";
    }).join("");

    var total = cartTotal();
    var daily = dailyCount();
    var priced = cart.length - daily;
    if (totalEl) {
      totalEl.innerHTML = '<span>الإجمالي</span>' + (priced === 0
        ? '<b class="total-ask">بيتحدد على التليفون</b>'
        : '<b>' + nf.format(total) + ' <span class="cur">ج.م</span></b>' +
          (daily ? '<em class="cart-plus">+ أصناف بسعر اليوم</em>' : ""));
    }

    if (sendEl) {
      sendEl.style.opacity = "1";
      sendEl.removeAttribute("aria-disabled");
    }
  }

  function waText() {
    var lines = ["طلب من صفحة المرسى (معاينة):", ""];
    cart.forEach(function (x) {
      lines.push("• " + x.q + " × " + x.n + (isDaily(x.p) ? " (سعر اليوم)" : " — " + nf.format(x.p * x.q) + " ج.م"));
    });
    lines.push("");
    lines.push(dailyCount() === cart.length
      ? "الإجمالي: بيتحدد على التليفون"
      : "الإجمالي: " + nf.format(cartTotal()) + " ج.م" + (dailyCount() ? " + أصناف بسعر اليوم" : ""));
    lines.push(TERMS);
    return lines.join("\n");
  }

  function flashCart() {
    var b = document.getElementById("cartBtn");
    if (!b) return;
    b.classList.add("is-pop");
    window.setTimeout(function () { b.classList.remove("is-pop"); }, 420);
  }

  /* ---------- سكشن السلة (٦ أطباق معلّقة) ---------- */
  var currentCat = 0;

  function renderBasket() {
    var dishesEl = document.getElementById("dishes");
    var chipsEl = document.getElementById("basketChips");
    var hintEl = document.getElementById("basketHint");
    if (!dishesEl || !chipsEl) return;

    chipsEl.innerHTML = MENU.map(function (c, i) {
      return '<button class="chip' + (i === currentCat ? " is-active" : "") + '" type="button" role="tab" data-i="' + i + '">' + c.name + "</button>";
    }).join("");
    if (!chipsEl.dataset.wired) {
      chipsEl.dataset.wired = "1";
      chipsEl.addEventListener("click", function (e) {
        var chip = e.target.closest(".chip");
        if (!chip) return;
        currentCat = +chip.dataset.i;
        chipsEl.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("is-active", c === chip); });
        renderBasket();
      });
    }

    if (!MENU.length) return;
    if (currentCat >= MENU.length) currentCat = 0;
    var cat = MENU[currentCat];
    var ordered = cat.items
      .map(function (it, i) { return { it: it, i: i, img: dishImage(it.n, cat.id) }; })
      .sort(function (a, b) { return (a.img ? 0 : 1) - (b.img ? 0 : 1) || a.i - b.i; });
    var shown = ordered.slice(0, 6);

    dishesEl.innerHTML = shown.map(function (row, idx) {
      return tileHTML(row.it, cat.id, currentCat, row.i, -idx * 0.6);
    }).join("");

    if (hintEl) {
      var extra = cat.items.length - shown.length;
      hintEl.innerHTML = extra > 0
        ? "وفيه <b>" + extra + "</b> صنف كمان في القسم ده — تحت في المنيو كله."
        : "دوس على أي طبق تشوف تفاصيله.";
    }
  }

  /* ---------- المنيو كله بنفس ستايل السلة ---------- */
  function renderFullMenu() {
    var catsEl = document.getElementById("menuCats");
    var chipsEl = document.getElementById("menuChips");
    if (!catsEl || !chipsEl) return;

    chipsEl.innerHTML = MENU.map(function (c) {
      return '<button class="chip" type="button" data-target="' + c.id + '">' + c.name + "</button>";
    }).join("");

    catsEl.innerHTML = MENU.map(function (cat, ci) {
      var tiles = cat.items.map(function (it, ii) { return tileHTML(it, cat.id, ci, ii, 0); }).join("");
      return '<section class="cat cat--visual" id="' + cat.id + '">' +
        '<div class="cat-head"><h3>' + cat.name + "</h3>" +
        '<span class="count">' + nf.format(cat.items.length) + ' صنف</span><span class="rule"></span></div>' +
        (cat.note ? '<p class="cat-note">' + cat.note + "</p>" : "") +
        '<div class="dishes dishes--grid">' + tiles + "</div></section>";
    }).join("");

    if (!chipsEl.dataset.wired) {
      chipsEl.dataset.wired = "1";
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
  }

  /* ---------- شيت الطبق ---------- */
  var sheet = document.getElementById("sheet");
  var backdrop = document.getElementById("sheetBackdrop");
  var cartSheet = document.getElementById("cartSheet");
  var lastFocus = null;
  var current = { cat: 0, i: 0 };

  function openSheet(catIdx, itemIdx) {
    var cat = MENU[catIdx];
    if (!cat) return;
    var it = cat.items[itemIdx];
    if (!it) return;
    current = { cat: catIdx, i: itemIdx };
    lastFocus = document.activeElement;

    document.getElementById("sheetCat").textContent = cat.name;
    document.getElementById("sheetName").textContent = it.n;
    var descEl = document.getElementById("sheetDesc");
    descEl.textContent = it.d || "";
    descEl.hidden = !it.d;
    var todayPrice = it.t !== null && it.t !== undefined ? it.t : null;
    var basePrice = it.p === undefined ? null : it.p;
    document.getElementById("sheetPrice").innerHTML = basePrice !== null
      ? nf.format(todayPrice !== null ? todayPrice : basePrice) + '<span class="cur"> ج.م</span>'
      : (todayPrice !== null
        ? 'سعر اليوم: <b>' + nf.format(todayPrice) + '</b><span class="cur"> ج.م</span>'
        : 'اسأل عن سعر النهاردة <span class="cur">— بيتأكد على التليفون</span>');


    var img = dishImage(it.n, cat.id);
    var mediaEl = document.querySelector(".sheet-media");
    var imgEl = document.getElementById("sheetImg");
    if (img) { imgEl.src = img; mediaEl.style.display = ""; }
    else { mediaEl.style.display = "none"; }

    showSheet(sheet);
  }

  function showSheet(el) {
    sheet.hidden = true;
    cartSheet.hidden = true;
    el.hidden = false;
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    var btn = el.querySelector(".sheet-close");
    if (btn) btn.focus();
  }

  function closeSheets() {
    sheet.hidden = true;
    cartSheet.hidden = true;
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  function openCart() {
    paintCart();
    lastFocus = document.activeElement;
    showSheet(cartSheet);
  }

  /* ---------- أحداث ---------- */
  function wireEvents() {
    document.addEventListener("click", function (e) {
      var callBtn = e.target.closest("[data-preview-call]");
      if (callBtn) { e.preventDefault(); showPreviewNotice(); return; }
      var tile = e.target.closest(".dish");
      if (tile && tile.dataset.cat !== undefined) { openSheet(+tile.dataset.cat, +tile.dataset.i); return; }
      var qbtn = e.target.closest(".ci-qty button");
      if (qbtn) { changeQty(qbtn.dataset.k, +qbtn.dataset.d); return; }
    });

    document.getElementById("sheetAdd").addEventListener("click", function () {
      addToCart(current.cat, current.i);
      closeSheets();
    });
    document.getElementById("cartBtn").addEventListener("click", openCart);
    document.getElementById("cartBtn2").addEventListener("click", openCart);
    document.getElementById("cartClose").addEventListener("click", closeSheets);
    document.getElementById("cartSend").addEventListener("click", sendOrder);
    document.getElementById("cartClear").addEventListener("click", function () {
      cart = []; saveCart(cart); paintCart();
    });
    var refreshBtn = document.getElementById("menuRefresh");
    if (refreshBtn) refreshBtn.addEventListener("click", function () { loadSheet(true); });
    document.getElementById("sheetClose").addEventListener("click", closeSheets);
    backdrop.addEventListener("click", closeSheets);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheets(); });
  }

  function custValue(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function sendOrder() {
    var result = document.getElementById("demoResult");
    if (!cart.length) return;
    var name = custValue("cName"), addr = custValue("cAddr"), tel = custValue("cPhone");
    var missing = [];
    if (!name) missing.push("الاسم");
    if (!addr) missing.push("العنوان");
    if (!tel) missing.push("الرقم");
    if (missing.length) {
      result.hidden = false;
      result.innerHTML = '<p class="demo-warn">ناقص: ' + missing.join(" · ") + "</p>";
      return;
    }

    var rows = cart.map(function (x) {
      return "<li><b>" + x.q + "×</b> " + x.n + (isDaily(x.p) ? " — السعر يتأكد على التليفون" : " — " + nf.format(x.p * x.q) + " ج.م") + "</li>";
    }).join("");
    result.hidden = false;
    result.innerHTML =
      '<div class="demo-card">' +
      '<span class="demo-tag">نموذج تجريبي</span>' +
      '<h4>ملخص الطلب</h4>' +
      "<ul>" + rows + "</ul>" +
      '<p class="demo-total">الإجمالي: ' + (dailyCount() === cart.length
        ? "<b>بيتحدد على التليفون</b>"
        : "<b>" + nf.format(cartTotal()) + " ج.م</b>" + (dailyCount() ? " <em>+ أصناف بسعر اليوم</em>" : "")) + "</p>" +
      '<p class="demo-terms">' + TERMS + "</p>" +
      '<p class="demo-cust">' + name + " · " + tel + "<br>" + addr + "</p>" +
      '<p class="demo-note">ده نموذج تجريبي — الطلب مش بيتبعت للمطعم.</p>' +
      "</div>";
    result.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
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

  function loadSea() {
    if (reduced()) return;
    var nav = navigator;
    if (nav.connection && (nav.connection.saveData || /2g/.test(nav.connection.effectiveType || ""))) return;
    var go = function () {
      var s = document.createElement("script");
      s.type = "module";
      s.src = "sea.js";
      s.onerror = function () {};
      document.body.appendChild(s);
    };
    if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 1800 });
    else window.setTimeout(go, 900);
  }

  function boot() {
    renderBasket();
    renderFullMenu();
    paintCart();
    wireEvents();
    wireReveal();
    wireChrome();
    makeBubbles();
    paintUpdated();
    loadSheet(false);
    if (document.readyState === "complete") loadSea();
    else window.addEventListener("load", loadSea, { once: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
