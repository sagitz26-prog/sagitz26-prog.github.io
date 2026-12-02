// Hl - marketing-page measurement: campaign attribution, consent-gated GA4 + Meta Pixel, one event API.
// Loaded only on the sales pages (/ and /designs), never on guests' invitations or the couple's editor.
// Until the IDs below are filled in, nothing third-party loads: events only go to window.dataLayer.
(function () {
  'use strict';
  var IDS = { ga4: '', pixel: '' }; // fill in: ga4 'G-XXXXXXXXXX', pixel '1234567890'

  /* ---- campaign attribution: first + last touch, kept on this device for 90 days ---- */
  var AK = 'hl-attrib-v1', KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid'];
  var q = new URLSearchParams(location.search), hit = {}, a = {};
  try { a = JSON.parse(localStorage.getItem(AK) || '{}') || {}; } catch (e) {}
  KEYS.forEach(function (k) { var v = q.get(k); if (v) hit[k] = String(v).slice(0, 150); });
  var ref = document.referrer && document.referrer.indexOf(location.host) < 0 ? document.referrer.slice(0, 200) : '';
  if (Object.keys(hit).length || (ref && !a.first)) {
    var touch = Object.assign({ at: new Date().toISOString(), page: location.pathname, ref: ref }, hit);
    if (!a.first || Date.now() - Date.parse(a.first.at) > 90 * 864e5) a.first = touch;
    a.last = touch;
    try { localStorage.setItem(AK, JSON.stringify(a)); } catch (e) {}
  }
  var cookie = function (n) { var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]+)')); return m ? m[1] : ''; };
  // what the order and reminder forms send along, so the admin sees which campaign brought each order
  Z.attrib = function () {
    var fbc = cookie('_fbc') || (a.last && a.last.fbclid ? 'fb.1.' + Date.parse(a.last.at) + '.' + a.last.fbclid : '');
    return { first: a.first || null, last: a.last || null, fbp: cookie('_fbp'), fbc: fbc, page: location.pathname };
  };

  /* ---- consent-gated tags ---- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  var loaded = { ga4: false, pixel: false };
  function load(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }
  function apply() {
    var c = (Z.consent && Z.consent()) || {};
    if (IDS.ga4 && (loaded.ga4 || c.stat || c.mkt)) { // nothing goes to Google before the visitor allowed statistics or marketing
      if (!loaded.ga4) {
        loaded.ga4 = true;
        gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });
        gtag('js', new Date()); gtag('config', IDS.ga4);
        load('https://www.googletagmanager.com/gtag/js?id=' + IDS.ga4);
      }
      var m = c.mkt ? 'granted' : 'denied';
      gtag('consent', 'update', { analytics_storage: c.stat ? 'granted' : 'denied', ad_storage: m, ad_user_data: m, ad_personalization: m });
    }
    if (IDS.pixel && c.mkt && !loaded.pixel) { // the pixel loads only after "marketing" was allowed
      loaded.pixel = true;
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', IDS.pixel); fbq('track', 'PageView');
    }
    if (IDS.pixel && loaded.pixel && typeof fbq === 'function') fbq('consent', c.mkt ? 'grant' : 'revoke');
  }
  apply();
  document.addEventListener('hl:consent', apply);

  /* ---- one event API: GA4 names in, Meta standard events out ---- */
  var META = { view_item_list: 'ViewContent', begin_checkout: 'InitiateCheckout', generate_lead: 'Lead', contact: 'Contact' };
  Z.track = function (name, p) {
    p = Object.assign({ currency: 'ILS' }, p || {});
    var eid = p.event_id; delete p.event_id;
    dataLayer.push(Object.assign({ event: name }, p));
    if (IDS.ga4 && loaded.ga4) gtag('event', name, p);
    if (META[name] && typeof fbq === 'function') fbq('track', META[name], { value: p.value, currency: 'ILS', content_name: p.item_name || p.lead_type || '' }, eid ? { eventID: eid } : undefined);
  };

  // every WhatsApp / phone link on the sales pages counts as a contact
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('a[href*="wa.me"], a[href^="tel:"]');
    if (l) Z.track('contact', { method: l.href.indexOf('wa.me') >= 0 ? 'whatsapp' : 'phone', source: l.getAttribute('data-src') || location.pathname });
  }, true);
})();
