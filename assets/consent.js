/*!
 * Testovex cookie consent. Google Analytics is NOT loaded, and no analytics cookie is set, until the visitor accepts.
 * The choice is kept in one first-party cookie (tvx_consent) shared by testovex.com and app.testovex.com.
 * Exposes window.tvxConsent.open() so a "Cookie settings" link can reopen the choice.
 */
(function () {
  "use strict";
  var GA_ID = "G-9PG67C1FXD";
  var COOKIE = "tvx_consent";
  var DAYS = 180;
  var PRIVACY = "https://testovex.com/privacy-policy";
  // In the web app (data-scope="app") the banner is shown on the sign-in and invite screens only, never over the
  // signed-in workspace, where it would cover buttons. "Cookie settings" in the sidebar can still open it.
  var SCOPE = (document.currentScript && document.currentScript.getAttribute("data-scope")) || "";
  var APP_PUBLIC = /^\/(login|forgot-password|reset-password|invite)(\/|$)/;
  var forced = false;

  function readChoice() {
    var m = document.cookie.match(new RegExp("(?:^|; )" + COOKIE + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  }
  function cookieDomain() {
    var h = location.hostname;
    return h === "testovex.com" || /\.testovex\.com$/.test(h) ? "; domain=.testovex.com" : "";
  }
  function saveChoice(v) {
    var secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = COOKIE + "=" + v + "; max-age=" + DAYS * 86400 + "; path=/; SameSite=Lax" + cookieDomain() + secure;
  }
  function expire(name, domain) {
    document.cookie = name + "=; max-age=0; path=/" + (domain ? "; domain=" + domain : "");
  }
  function clearAnalyticsCookies() {
    var names = document.cookie.split("; ").map(function (c) { return c.split("=")[0]; })
      .filter(function (n) { return n === "_ga" || n.indexOf("_ga_") === 0 || n === "_gid" || n.indexOf("_gat") === 0; });
    var host = location.hostname;
    var domains = ["", host, "." + host, ".testovex.com", "testovex.com"];
    names.forEach(function (n) { domains.forEach(function (d) { expire(n, d); }); });
  }

  var loaded = false;
  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
    window["ga-disable-" + GA_ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
  }
  function stopAnalytics() {
    window["ga-disable-" + GA_ID] = true;
    clearAnalyticsCookies();
  }

  function injectStyle() {
    if (document.getElementById("tvx-consent-style")) return;
    var st = document.createElement("style");
    st.id = "tvx-consent-style";
    st.textContent =
      "#tvx-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:760px;margin:0 auto;" +
      "background:#0F172A;color:#E2E8F0;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:16px 18px;" +
      "box-shadow:0 12px 40px rgba(0,0,0,.45);font:14px/1.5 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}" +
      "#tvx-consent h2{margin:0 0 4px;font-size:15px;font-weight:700;color:#fff}" +
      "#tvx-consent p{margin:0 0 12px;color:#CBD5E1}" +
      "#tvx-consent a{color:#A5B4FC;text-decoration:underline}" +
      "#tvx-consent .tvx-row{display:flex;gap:10px;flex-wrap:wrap}" +
      "#tvx-consent button{flex:1 1 140px;cursor:pointer;font:inherit;font-weight:600;padding:9px 14px;border-radius:8px;" +
      "background:#1E293B;color:#fff;border:1px solid #64748B}" +
      "#tvx-consent button:hover{background:#334155}" +
      "#tvx-consent button:focus-visible{outline:2px solid #A5B4FC;outline-offset:2px}";
    document.head.appendChild(st);
  }

  function closeBanner() {
    var el = document.getElementById("tvx-consent");
    if (el) el.remove();
  }
  function choose(v) {
    forced = false;
    saveChoice(v);
    closeBanner();
    if (v === "granted") loadAnalytics(); else stopAnalytics();
  }
  function openBanner() {
    if (document.getElementById("tvx-consent")) return;
    injectStyle();
    var d = document.createElement("div");
    d.id = "tvx-consent";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", "Cookie consent");
    d.innerHTML =
      "<h2>Cookies and analytics</h2>" +
      "<p>We use cookies that are needed to keep you signed in. With your permission we also use Google Analytics to " +
      "understand how our website and app are used. No analytics cookie is set unless you accept. " +
      "<a href=\"" + PRIVACY + "\" target=\"_blank\" rel=\"noopener\">Privacy Policy</a></p>" +
      "<div class=\"tvx-row\"><button type=\"button\" data-c=\"denied\">Reject analytics</button>" +
      "<button type=\"button\" data-c=\"granted\">Accept analytics</button></div>";
    d.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-c]") : null;
      if (b) choose(b.getAttribute("data-c"));
    });
    document.body.appendChild(d);
  }

  function addFooterLink() {
    var link = document.querySelector("footer a[href*='privacy-policy']");
    if (!link || document.getElementById("tvx-cookie-settings")) return;
    var a = document.createElement("a");
    a.id = "tvx-cookie-settings";
    a.href = "#cookie-settings";
    a.textContent = "Cookie settings";
    a.className = link.className;
    a.addEventListener("click", function (e) { e.preventDefault(); openBanner(); });
    link.parentNode.insertBefore(a, link.nextSibling);
    link.parentNode.insertBefore(document.createTextNode(" "), a);
  }

  function syncBanner() {
    if (readChoice() && !forced) { closeBanner(); return; }
    if (forced || SCOPE !== "app" || APP_PUBLIC.test(location.pathname)) openBanner(); else closeBanner();
  }

  window.tvxConsent = { open: function () { forced = true; openBanner(); }, choice: readChoice };

  function init() {
    // Automated browsers that announce themselves get no banner and no analytics.
    if (navigator.webdriver === true) return;
    var c = readChoice();
    if (c === "granted") loadAnalytics();
    else if (c === "denied") stopAnalytics();
    else {
      syncBanner();
      if (SCOPE === "app") setInterval(syncBanner, 400);
    }
    addFooterLink();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
