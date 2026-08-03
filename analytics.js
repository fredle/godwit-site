/* Godwit Data — Google Analytics 4 with UK-compliant consent gate.
   Nothing is loaded and no cookie is set until the visitor accepts.

   To activate: replace GA_ID below with the Measurement ID from
   Google Analytics (Admin -> Data streams -> your web stream). It looks
   like G-XXXXXXXXXX. While the placeholder is in place this file is inert:
   no tag, no banner, no cookies. */

(function () {
  'use strict';

  var GA_ID = 'G-EW3857NY63';
  var STORE_KEY = 'godwit-consent-v1';

  // Stay completely inert until a real ID is set: no tag, no banner, no storage.
  // Compared against the exact placeholder, since a real ID may contain an X.
  if (GA_ID === 'G-' + 'XXXXXXXXXX' || !/^G-[A-Z0-9]{6,}$/.test(GA_ID)) return;

  var store = {
    get: function () {
      try { return localStorage.getItem(STORE_KEY); } catch (e) { return null; }
    },
    set: function (v) {
      try { localStorage.setItem(STORE_KEY, v); } catch (e) { /* private mode */ }
    }
  };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  // Consent Mode v2 — everything denied until the visitor says otherwise.
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500
  });

  var loaded = false;
  function loadGtag() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }

  function grant() {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    loadGtag();
  }

  var choice = store.get();
  if (choice === 'granted') { grant(); return; }
  if (choice === 'denied') { return; }

  // No decision recorded — ask.
  function buildBanner() {
    var css = document.createElement('style');
    css.textContent = [
      '.gw-consent{position:fixed;left:0;right:0;bottom:0;z-index:9999;',
      'background:var(--card,#F6F8F4);color:var(--fg,#14231F);',
      'border-top:1px solid var(--line,#D5DBD3);',
      'padding:16px 20px;font-size:14px;line-height:1.5;',
      'box-shadow:0 -4px 24px rgba(0,0,0,.10)}',
      '.gw-consent__wrap{max-width:1080px;margin:0 auto;display:flex;gap:18px;',
      'align-items:center;justify-content:space-between;flex-wrap:wrap}',
      '.gw-consent p{margin:0;max-width:62ch}',
      '.gw-consent a{color:inherit}',
      '.gw-consent__actions{display:flex;gap:10px;flex-shrink:0}',
      '.gw-consent button{font:inherit;cursor:pointer;border-radius:4px;',
      'padding:9px 18px;border:1px solid var(--line,#D5DBD3);',
      'background:transparent;color:inherit}',
      '.gw-consent button.gw-accept{background:var(--accent,#A64B2A);',
      'color:var(--accent-contrast,#FBF9F6);border-color:var(--accent,#A64B2A)}',
      '.gw-consent button:focus-visible{outline:2px solid var(--accent,#A64B2A);',
      'outline-offset:2px}',
      '@media (max-width:640px){.gw-consent__wrap{flex-direction:column;',
      'align-items:flex-start}.gw-consent__actions{width:100%}',
      '.gw-consent button{flex:1}}'
    ].join('');
    document.head.appendChild(css);

    var bar = document.createElement('div');
    bar.className = 'gw-consent';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Cookie consent');
    bar.innerHTML =
      '<div class="gw-consent__wrap">' +
      '<p>We’d like to set analytics cookies to understand how this site is ' +
      'used. They are not set unless you accept, and we don’t use them for ' +
      'advertising. See our <a href="/privacy.html">privacy notice</a>.</p>' +
      '<div class="gw-consent__actions">' +
      '<button type="button" class="gw-decline">Decline</button>' +
      '<button type="button" class="gw-accept">Accept</button>' +
      '</div></div>';

    function close() { if (bar.parentNode) bar.parentNode.removeChild(bar); }

    bar.querySelector('.gw-accept').addEventListener('click', function () {
      store.set('granted'); grant(); close();
    });
    bar.querySelector('.gw-decline').addEventListener('click', function () {
      store.set('denied'); close();
    });

    document.body.appendChild(bar);
    bar.querySelector('.gw-accept').focus();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildBanner);
  } else {
    buildBanner();
  }
})();
