/* =============================================================================
   Google Analytics 4 for homegrab.ge, only after the visitor agrees
   -----------------------------------------------------------------------------
   Nothing is requested from Google and no cookie is set until „თანახმა ვარ“ is
   pressed. The answer is kept in localStorage (hg-consent: yes | no) and can be
   changed from the „ქუქი-ფაილები“ button this file adds to the footer.

   Runs on homegrab.ge only, so local previews never reach the reports.
   What is collected is described in privacy.html §12: change both together.

   Events: install_click        link to the Chrome Web Store
           agency_signup_click  link to manager.homegrab.ge
   Both carry placement: header | menu | hero | pricing | footer | content
   ========================================================================== */

(function () {
  "use strict";

  var GA_ID = "G-TZ8LNT1YGP";
  if (location.hostname !== "homegrab.ge") return;

  var KEY = "hg-consent";
  var root = document.documentElement;
  var memory = null; // the answer for this page view when localStorage is blocked
  var loaded = false;
  var banner = null;
  var footBtn = null;

  var TEXT = {
    ka: {
      label: "ქუქი-ფაილები",
      href: "/privacy.html#analytics",
      body: "ვიზიტების დასათვლელად ვიყენებთ Google Analytics-ის ქუქი-ფაილებს, მხოლოდ შენი თანხმობით.",
      more: "დაწვრილებით",
      yes: "თანახმა ვარ",
      no: "უარი"
    },
    en: {
      label: "Cookies",
      href: "/privacy.html#analytics-en",
      body: "We use Google Analytics cookies to count visits, only if you agree.",
      more: "Learn more",
      yes: "Accept",
      no: "Decline"
    }
  };

  function saved() {
    try { return localStorage.getItem(KEY) || memory; } catch (e) { return memory; }
  }
  function save(v) {
    memory = v;
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  /* --- Google tag ---------------------------------------------------------- */
  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    window["ga-disable-" + GA_ID] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted" // start() only runs after a yes
    });
    gtag("js", new Date());
    gtag("config", GA_ID, {
      // Host-only cookies: manager.homegrab.ge never receives them.
      cookie_domain: "none",
      cookie_expires: 395 * 24 * 60 * 60,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
  }

  function stop() {
    window["ga-disable-" + GA_ID] = true;
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^_ga(_|$)/.test(name)) document.cookie = name + "=; Max-Age=0; path=/";
    });
  }

  /* --- Click counts -------------------------------------------------------- */
  function placement(a) {
    if (a.closest(".mnav")) return "menu";
    if (a.closest(".hdr")) return "header";
    if (a.closest(".hero")) return "hero";
    if (a.closest("#pricing")) return "pricing";
    if (a.closest(".ftr")) return "footer";
    return "content";
  }
  function onClick(e) {
    if (e.type === "auxclick" && e.button !== 1) return; // middle click opens a tab
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || !loaded || saved() !== "yes") return;
    var name = a.hostname === "chromewebstore.google.com" ? "install_click"
      : a.hostname === "manager.homegrab.ge" ? "agency_signup_click" : null;
    if (name) gtag("event", name, { placement: placement(a), site_language: root.lang });
  }

  /* --- Banner -------------------------------------------------------------- */
  function make(tag, cls) {
    var el = document.createElement(tag);
    el.className = cls;
    if (tag === "button") el.type = "button";
    return el;
  }

  function translate() {
    var t = TEXT[root.lang === "en" ? "en" : "ka"];
    if (footBtn) footBtn.textContent = t.label;
    if (!banner) return;
    banner.setAttribute("aria-label", t.label);
    banner.querySelector(".consent-body").textContent = t.body;
    banner.querySelector(".consent-more").textContent = t.more;
    banner.querySelector(".consent-more").href = t.href;
    banner.querySelector(".consent-yes").textContent = t.yes;
    banner.querySelector(".consent-no").textContent = t.no;
  }

  function answer(v, hadFocus) {
    save(v);
    if (v === "yes") start(); else stop();
    banner.remove();
    banner = null;
    if (hadFocus && footBtn) footBtn.focus();
  }

  function ask(focus) {
    if (!banner) {
      banner = make("section", "consent");
      banner.tabIndex = -1;
      var p = make("p", "consent-text");
      var more = make("a", "consent-more");
      p.append(make("span", "consent-body"), " ", more);
      var btns = make("div", "consent-btns");
      var no = make("button", "btn btn-ghost consent-no");
      var yes = make("button", "btn btn-primary consent-yes");
      no.addEventListener("click", function () { answer("no", focus); });
      yes.addEventListener("click", function () { answer("yes", focus); });
      btns.append(no, yes);
      banner.append(p, btns);
      document.body.appendChild(banner);
      translate();
    }
    if (focus) banner.focus();
  }

  function init() {
    var links = document.querySelector(".ftr-links");
    if (links) {
      footBtn = make("button", "ftr-btn");
      footBtn.addEventListener("click", function () { ask(true); });
      links.appendChild(footBtn);
    }
    translate();
    // app.js switches the language by setting <html lang>.
    new MutationObserver(translate).observe(root, { attributes: true, attributeFilter: ["lang"] });

    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);

    var v = saved();
    if (v === "yes") start();
    else if (v !== "no") ask(false);
  }

  init(); // loaded with defer: the page is already parsed
})();
