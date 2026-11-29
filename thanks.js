/* =========================================================
   OVERSIZE.MA — صفحة الشكر
   ========================================================= */
const CONFIG = {
  WHATSAPP_NUMBER: "212614595012",
  META_PIXEL_ID: "",
  TIKTOK_PIXEL_ID: "",
  CURRENCY: "MAD",
  PRODUCT_ID: "puffer-oversize-2026",
  PRODUCT_NAME: "جاكيط شتوي منفوش بقصة Oversize",
  PRICE: 279
};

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
  })(window, document, "ttq");
})();

(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  let order = null;
  try {
    order = JSON.parse(sessionStorage.getItem("oversize_last_order") || "null");
  } catch (err) { order = null; }

  function trackLead(value) {
    if (CONFIG.META_PIXEL_ID && typeof window.fbq === "function") {
      window.fbq("track", "Lead", {
        content_ids: [CONFIG.PRODUCT_ID],
        content_type: "product",
        content_name: CONFIG.PRODUCT_NAME,
        value: value,
        currency: CONFIG.CURRENCY
      });
    }
    if (CONFIG.TIKTOK_PIXEL_ID && window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("Lead", {
        content_id: CONFIG.PRODUCT_ID,
        content_type: "product",
        content_name: CONFIG.PRODUCT_NAME,
        value: value,
        currency: CONFIG.CURRENCY
      });
    }
  }

  function waUrl(p) {
    const lines = ["سلام، صيفطت طلب فـ OVERSIZE.MA."];
    if (p) {
      lines.push("الاسم: " + p.name);
      lines.push("الهاتف: " + p.phone);
      lines.push("العرض: " + p.offer);
      lines.push("اللون: " + p.color1 + " — المقاس: " + p.size1);
      if (p.qty === 2) lines.push("اللون الثاني: " + p.color2 + " — المقاس: " + p.size2);
      lines.push("المجموع: " + p.total + " درهم");
    }
    return "https://wa.me/" + CONFIG.WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  if (order && order.name) {
    const qty = Number(order.qty) || 1;
    const total = Number(order.total) || (qty === 2 ? 499 : CONFIG.PRICE);
    const recap = $("#recap");

    let html = "";
    html += '<div class="line"><span>الاسم</span><b>' + escapeHtml(order.name) + "</b></div>";
    html += '<div class="line"><span>الهاتف</span><b dir="ltr">' + escapeHtml(order.phone) + "</b></div>";
    html += '<div class="line"><span>المدينة</span><b>' + escapeHtml(order.city) + "</b></div>";
    html += '<div class="line"><span>العرض</span><b>' + escapeHtml(order.offer) + "</b></div>";
    html += '<div class="line"><span>الجاكيط الأول</span><b>' + escapeHtml(order.color1) + " · " + escapeHtml(order.size1) + "</b></div>";
    if (qty === 2) {
      html += '<div class="line"><span>الجاكيط الثاني</span><b>' + escapeHtml(order.color2) + " · " + escapeHtml(order.size2) + "</b></div>";
    }
    html += '<div class="line"><span>المجموع</span><b>' + total + " درهم</b></div>";

    recap.innerHTML = html;
    $("#recapWrap").hidden = false;

    let fired = false;
    try { fired = sessionStorage.getItem("oversize_lead_fired") === "1"; } catch (err) { fired = false; }
    if (!fired) {
      trackLead(total);
      try { sessionStorage.setItem("oversize_lead_fired", "1"); } catch (err) { /* تجاهل */ }
    }
  } else {
    $("#recapWrap").hidden = true;
  }

  $("#thanksWa").href = waUrl(order);
})();
