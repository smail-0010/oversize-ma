/* =========================================================
   OVERSIZE.MA — إعدادات المتجر
   ========================================================= */
const CONFIG = {
  // ضع رابط Google Apps Script هنا بعد النشر (انظر README.md).
  // إذا بقي كما هو، سيرسل النموذج الطلب عبر واتساب تلقائياً.
  ORDER_ENDPOINT: "PASTE_APPS_SCRIPT_URL_HERE",

  // رقم واتساب بالصيغة الدولية بدون علامة +.
  WHATSAPP_NUMBER: "212614595012",

  // معرفات البيكسل (اختيارية). اتركها فارغة لتعطيل التتبع.
  META_PIXEL_ID: "",
  TIKTOK_PIXEL_ID: "",

  PRICE: 279,
  PAIR_PRICE: 499,
  PAIR_OLD_PRICE: 558,
  CURRENCY: "MAD",
  PRODUCT_ID: "puffer-oversize-2026",
  PRODUCT_NAME: "جاكيط شتوي منفوش بقصة Oversize"
};

/* =========================================================
   البيكسل (اختياري)
   ========================================================= */
(function initMetaPixel() {
  const id = CONFIG.META_PIXEL_ID;
  if (!id) return;
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v;
    s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  window.fbq("init", id);
  window.fbq("track", "PageView");
  window.fbq("track", "ViewContent", {
    content_ids: [CONFIG.PRODUCT_ID],
    content_type: "product",
    content_name: CONFIG.PRODUCT_NAME,
    value: CONFIG.PRICE,
    currency: CONFIG.CURRENCY
  });
})();

(function initTikTokPixel() {
  const id = CONFIG.TIKTOK_PIXEL_ID;
  if (!id) return;
  (function (w, d, t) {
    w.TiktokAnalyticsObject = t;
    const ttq = w[t] = w[t] || [];
    ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie"];
    ttq.setAndDefer = function (t, e) {
      t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); };
    };
    for (let i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
    ttq.load = function (e, n) {
      const r = "https://analytics.tiktok.com/i18n/pixel/events.js";
      ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r;
      ttq._t = ttq._t || {}; ttq._t[e] = +new Date();
      ttq._o = ttq._o || {}; ttq._o[e] = n || {};
      const o = d.createElement("script");
      o.type = "text/javascript"; o.async = !0;
      o.src = r + "?sdkid=" + e + "&lib=" + t;
      const a = d.getElementsByTagName("script")[0];
      a.parentNode.insertBefore(o, a);
    };
    ttq.load(id);
    ttq.page();
    ttq.track("ViewContent", {
      content_id: CONFIG.PRODUCT_ID,
      content_type: "product",
      content_name: CONFIG.PRODUCT_NAME,
      value: CONFIG.PRICE,
      currency: CONFIG.CURRENCY
    });
  })(window, document, "ttq");
})();

/* =========================================================
   منطق الصفحة
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const testMode = params.has("test");

  const state = {
    qty: 1,
    color1: "بيج",
    size1: "",
    color2: "أسود",
    size2: ""
  };
  let submitting = false;
  let checkoutFired = false;

  const form = $("#orderForm");
  const nameInput = $("#name");
  const phoneInput = $("#phone");
  const city = $("#city");
  const cityOther = $("#cityOther");
  const cityOtherWrap = $("#cityOtherWrap");
  const address = $("#address");
  const consent = $("#consent");
  const submitBtn = $("#submitBtn");
  const errorBox = $("#formError");
  const errorWa = $("#errorWa");
  const secondItem = $("#secondItem");
  const sizeGate = $("#sizeGate");
  const sumHint = $("#sumHint");

  const COLOR_IMAGES = {
    "أسود": { src: "images/black.webp", w: 1170, h: 1462, alt: "جاكيت بافر أسود بقصة Oversize، صورة أمامية على خلفية رمادية" },
    "أخضر": { src: "images/green.webp", w: 1170, h: 1202, alt: "زوجان يرتديان جاكيت شتوي أخضر بقصة Oversize" },
    "أزرق فاتح": { src: "images/light-blue.webp", w: 1145, h: 1168, alt: "زوجان يرتديان جاكيت شتوي أزرق فاتح بقصة Oversize" },
    "بيج": { src: "images/beige.webp", w: 1170, h: 1462, alt: "جاكيت بافر بيج بقصة Oversize، صورة أمامية على خلفية رمادية" }
  };

  /* ---------- صور الگاليري (حقيقية) ---------- */
  const GALLERY = [
    { src: "images/black.webp", w: 1170, h: 1462, color: "أسود", label: "أسود · القدام",
      alt: "جاكيت بافر أسود بقصة Oversize، صورة أمامية على خلفية رمادية" },
    { src: "images/black-collar.webp", w: 923, h: 1154, color: "أسود", label: "أسود · الياقة والسحاب",
      alt: "ياقة عالية وسحاب معدني فجاكيط أسود Oversize — تصويرة من قريب" },
    { src: "images/black-fabric.webp", w: 873, h: 1092, color: "أسود", label: "أسود · القماش",
      alt: "قماش جاكيط أسود Oversize من قريب: حشو وخياطة" },
    { src: "images/beige.webp", w: 1170, h: 1462, color: "بيج", label: "بيج · القدام",
      alt: "جاكيت بافر بيج بقصة Oversize، صورة أمامية على خلفية رمادية" },
    { src: "images/beige-collar.webp", w: 923, h: 1154, color: "بيج", label: "بيج · الياقة والسحاب",
      alt: "ياقة عالية وسحاب فجاكيط بيج Oversize — تصويرة من قريب" },
    { src: "images/beige-fabric.webp", w: 873, h: 1092, color: "بيج", label: "بيج · القماش",
      alt: "قماش جاكيط بيج Oversize من قريب: حشو وخياطة" },
    { src: "images/green.webp", w: 1170, h: 1202, color: "أخضر", label: "أخضر",
      alt: "زوجان كيلبسو جاكيط شتوي أخضر بقصة Oversize" },
    { src: "images/light-blue.webp", w: 1145, h: 1168, color: "أزرق فاتح", label: "أزرق فاتح",
      alt: "زوجان كيلبسو جاكيط شتوي أزرق فاتح بقصة Oversize" }
  ];

  /* ---------- الگاليري ---------- */
  const galImg = $("#galImg");
  const galLabel = $("#galLabel");
  const galCount = $("#galCount");
  const galThumbs = $("#galThumbs");
  const galStage = $("#galleryStage");
  let galIndex = Math.max(0, GALLERY.findIndex((g) => g.color === state.color1));

  function galShow(i) {
    galIndex = (i + GALLERY.length) % GALLERY.length;
    const item = GALLERY[galIndex];
    galImg.src = item.src;
    galImg.alt = item.alt;
    galImg.width = item.w;
    galImg.height = item.h;
    galLabel.textContent = item.label;
    galCount.textContent = (galIndex + 1) + " / " + GALLERY.length;
    Array.from(galThumbs.children).forEach((t, j) => t.setAttribute("aria-current", String(j === galIndex)));
    new Image().src = GALLERY[(galIndex + 1) % GALLERY.length].src;
  }

  if (galImg && galThumbs) {
    GALLERY.forEach((g, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "gal-thumb";
      b.setAttribute("aria-label", "شوف: " + g.label);
      const im = document.createElement("img");
      im.src = g.src;
      im.alt = "";
      im.loading = "lazy";
      im.width = g.w;
      im.height = g.h;
      b.append(im);
      b.addEventListener("click", () => galShow(i));
      galThumbs.append(b);
    });

    $("#galPrev").addEventListener("click", () => galShow(galIndex - 1));
    $("#galNext").addEventListener("click", () => galShow(galIndex + 1));

    let galTx = null;
    galStage.addEventListener("touchstart", (e) => { galTx = e.touches[0].clientX; }, { passive: true });
    galStage.addEventListener("touchend", (e) => {
      if (galTx === null) return;
      const d = e.changedTouches[0].clientX - galTx;
      galTx = null;
      if (Math.abs(d) > 40) galShow(galIndex + (d < 0 ? 1 : -1));
    }, { passive: true });

    galShow(galIndex);
  }

  const PHONE_RE = /^(0|\+212|00212)[67]\d{8}$/;
  const cleanPhone = (v) => v.replace(/[\s\-().]/g, "");
  const normalizePhone = (v) => {
    const p = cleanPhone(v);
    if (p.startsWith("+212")) return "0" + p.slice(4);
    if (p.startsWith("00212")) return "0" + p.slice(5);
    if (p.startsWith("212") && p.length === 12) return "0" + p.slice(3);
    return p;
  };
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const priceFor = (qty) => qty === 2 ? CONFIG.PAIR_PRICE : CONFIG.PRICE;
  const isSizeReady = () => state.qty === 2 ? Boolean(state.size1 && state.size2) : Boolean(state.size1);
  const endpointReady = () => {
    const url = String(CONFIG.ORDER_ENDPOINT || "").trim();
    return Boolean(url) && !/PASTE_APPS_SCRIPT_URL_HERE/i.test(url);
  };

  /* ---------- عرض الملخص ---------- */
  function render() {
    const qty = state.qty;
    const total = priceFor(qty);

    $("#sumUnit").textContent = qty === 2 ? "جوج جاكيطات Oversize" : "جاكيط Oversize";
    $("#sumUnitPrice").textContent = total + " درهم";
    $("#sumQty").textContent = qty;
    $("#sumTotal").textContent = total + " درهم";

    const items = $("#sumItems");
    if (qty === 2) {
      items.innerHTML =
        '<div class="line"><span>الجاكيط الأول</span><b>' + escapeHtml(state.color1) + " · " + escapeHtml(state.size1 || "—") + "</b></div>" +
        '<div class="line"><span>الجاكيط الثاني</span><b>' + escapeHtml(state.color2) + " · " + escapeHtml(state.size2 || "—") + "</b></div>";
    } else {
      items.innerHTML =
        '<div class="line"><span>اللون</span><b>' + escapeHtml(state.color1) + "</b></div>" +
        '<div class="line"><span>المقاس</span><b>' + escapeHtml(state.size1 || "—") + "</b></div>";
    }

    $("#sumOld").hidden = qty !== 2;
    $("#sumSave").hidden = qty !== 2;

    const ready = isSizeReady();
    sumHint.hidden = ready;
    sizeGate.hidden = ready;
    submitBtn.disabled = !ready || submitting;
  }

  /* ---------- اختيار اللون ---------- */
  function setColor(which, value) {
    state[which] = value;
    if (which === "color1") {
      $$("[data-color]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.color === value)));
      $$('[data-pick="color1"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
      const pic = COLOR_IMAGES[value];
      if (pic) {
        const hero = $("#heroImage");
        hero.src = pic.src;
        hero.alt = pic.alt;
        hero.width = pic.w;
        hero.height = pic.h;
      }
      const gi = GALLERY.findIndex((g) => g.color === value);
      if (gi > -1) galShow(gi);
    } else {
      $$('[data-pick="color2"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
    }
    render();
  }

  /* ---------- اختيار المقاس ---------- */
  function setSize(which, value) {
    state[which] = value;
    $$('[data-pick="' + which + '"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
    if (which === "size1") {
      $$("[data-size]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.size === value)));
    }
    render();
  }

  /* ---------- اختيار العرض ---------- */
  function setQty(qty) {
    state.qty = qty;
    $$(".qty-toggle [data-qty]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.qty) === qty)));
    secondItem.hidden = qty !== 2;
    render();
  }

  /* ---------- ربط الأحداث ---------- */
  $$("[data-color]").forEach((b) => b.addEventListener("click", () => setColor("color1", b.dataset.color)));
  $$('[data-pick="color1"]').forEach((b) => b.addEventListener("click", () => setColor("color1", b.dataset.value)));
  $$('[data-pick="color2"]').forEach((b) => b.addEventListener("click", () => setColor("color2", b.dataset.value)));

  $$("[data-size]").forEach((b) => b.addEventListener("click", () => {
    setSize("size1", b.dataset.size);
    document.getElementById("order").scrollIntoView({ behavior: "smooth", block: "start" });
  }));

  $$('[data-pick="size1"]').forEach((b) => b.addEventListener("click", () => {
    setSize("size1", b.dataset.value);
    b.closest(".f")?.classList.remove("invalid");
  }));
  $$('[data-pick="size2"]').forEach((b) => b.addEventListener("click", () => {
    setSize("size2", b.dataset.value);
    b.closest(".f")?.classList.remove("invalid");
  }));

  $$(".qty-toggle [data-qty]").forEach((b) => b.addEventListener("click", () => setQty(Number(b.dataset.qty))));
  $$("[data-offer]").forEach((b) => b.addEventListener("click", () => {
    setQty(Number(b.dataset.offer));
    document.getElementById("order").scrollIntoView({ behavior: "smooth", block: "start" });
  }));

  city.addEventListener("change", () => {
    const other = city.value === "أخرى";
    cityOtherWrap.hidden = !other;
    cityOther.required = other;
    if (!other) cityOther.value = "";
  });

  /* ---------- التحقق ---------- */
  function mark(field, ok) {
    const el = document.querySelector('.f[data-field="' + field + '"]');
    if (el) el.classList.toggle("invalid", !ok);
    return ok;
  }

  function validate() {
    let ok = true;
    ok = mark("name", nameInput.value.trim().length >= 3) && ok;
    ok = mark("phone", PHONE_RE.test(cleanPhone(phoneInput.value))) && ok;
    ok = mark("city", Boolean(city.value)) && ok;
    if (city.value === "أخرى") ok = mark("cityOther", cityOther.value.trim().length >= 2) && ok;
    ok = mark("address", address.value.trim().length >= 10) && ok;
    ok = mark("size1", Boolean(state.size1)) && ok;
    if (state.qty === 2) ok = mark("size2", Boolean(state.size2)) && ok;
    ok = mark("consent", consent.checked) && ok;

    if (!ok) {
      const first = document.querySelector(".f.invalid");
      if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return ok;
  }

  $$("#orderForm input, #orderForm select, #orderForm textarea").forEach((el) => {
    const clear = () => el.closest(".f")?.classList.remove("invalid");
    el.addEventListener("input", clear);
    el.addEventListener("change", clear);
  });

  /* ---------- بيانات الطلب ---------- */
  const utm = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "ttclid"]
    .reduce((o, k) => {
      if (params.get(k)) o[k] = params.get(k);
      return o;
    }, {});

  function buildPayload() {
    const qty = state.qty;
    return {
      name: nameInput.value.trim(),
      phone: normalizePhone(phoneInput.value),
      city: city.value === "أخرى" ? cityOther.value.trim() : city.value,
      address: address.value.trim(),
      offer: qty === 2 ? "جوج جاكيطات" : "جاكيط واحد",
      qty: qty,
      color1: state.color1,
      size1: state.size1,
      color2: qty === 2 ? state.color2 : "",
      size2: qty === 2 ? state.size2 : "",
      total: priceFor(qty),
      currency: CONFIG.CURRENCY,
      timestamp: new Date().toISOString(),
      page: location.href,
      utm: JSON.stringify(utm)
    };
  }

  function buildWhatsAppUrl(p) {
    const lines = [
      "طلب جديد — OVERSIZE.MA",
      "الاسم: " + p.name,
      "الهاتف: " + p.phone,
      "المدينة: " + p.city,
      "العنوان: " + p.address,
      "العرض: " + p.offer,
      "اللون: " + p.color1 + " — المقاس: " + p.size1
    ];
    if (p.qty === 2) lines.push("اللون الثاني: " + p.color2 + " — المقاس: " + p.size2);
    lines.push("المجموع: " + p.total + " درهم (الدفع عند الاستلام)");
    return "https://wa.me/" + CONFIG.WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  function trackEvent(name, data) {
    if (CONFIG.META_PIXEL_ID && typeof window.fbq === "function") window.fbq("track", name, data);
    if (CONFIG.TIKTOK_PIXEL_ID && window.ttq && typeof window.ttq.track === "function") window.ttq.track(name, data);
  }

  form.addEventListener("focusin", () => {
    if (checkoutFired) return;
    checkoutFired = true;
    trackEvent("InitiateCheckout", {
      content_ids: [CONFIG.PRODUCT_ID],
      content_type: "product",
      value: priceFor(state.qty),
      currency: CONFIG.CURRENCY
    });
  });

  function showError(payload) {
    errorWa.href = buildWhatsAppUrl(payload);
    errorBox.hidden = false;
    errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ---------- إرسال الطلب ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!validate()) return;

    const payload = buildPayload();
    submitting = true;
    errorBox.hidden = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "كنصيفطو الطلب...";

    try {
      if (endpointReady()) {
        await fetch(CONFIG.ORDER_ENDPOINT, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });
      } else if (!testMode) {
        // وضع واتساب: يعمل فوراً قبل ربط Google Apps Script.
        window.open(buildWhatsAppUrl(payload), "_blank", "noopener");
      }

      try {
        sessionStorage.setItem("oversize_last_order", JSON.stringify(payload));
      } catch (err) { /* تجاهل */ }

      if (testMode) console.log("TEST PAYLOAD", payload);
      location.href = "thanks.html";
    } catch (err) {
      console.error(err);
      submitting = false;
      submitBtn.textContent = "تأكيد الطلب";
      render();
      showError(payload);
    }
  });

  /* ---------- الشريط السفلي ---------- */
  const sticky = $("#stickyBar");
  const orderSection = $("#order");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      sticky.classList.toggle("is-visible", !entries[0].isIntersecting);
    }, { threshold: 0.05 }).observe(orderSection);
  } else {
    sticky.classList.add("is-visible");
  }

  /* ---------- واتساب ---------- */
  const waText = encodeURIComponent("سلام، بغيت نسول على جاكيط Oversize");
  const waUrl = "https://wa.me/" + CONFIG.WHATSAPP_NUMBER + "?text=" + waText;
  $("#waFloat").href = waUrl;
  $("#footWa").href = waUrl;

  /* ---------- بداية ---------- */
  render();
})();
