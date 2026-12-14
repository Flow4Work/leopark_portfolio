/*
 * Portfolio activity beacon.
 * Sends anonymous page visits and project opens to the private activity console
 * (law-lake-theta.vercel.app) so the Portfolio tab can show where visitors came from.
 * Tab-scoped visitor IDs and per-event IDs support counts and deduplication.
 */
(function () {
  if (window.__portfolioActivityLoaded) return;
  window.__portfolioActivityLoaded = true;
  window.__portfolioActivityRequested = true;
  var PRODUCTION = '/api/portfolio-events';
  var LOCAL = 'http://127.0.0.1:3700/api/portfolio-activity';
  var endpoint = PRODUCTION;
  try {
    var host = location.hostname;
    // Preview screenshots and QA must not inflate the production visitor counts.
    if (host.endsWith('.vercel.app') && host !== 'leopark-portfolio.vercel.app') return;
    if (location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1') endpoint = LOCAL;
  } catch (_) {}

  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    var bytes = crypto.getRandomValues(new Uint8Array(16)); bytes[6] = (bytes[6] & 15) | 64; bytes[8] = (bytes[8] & 63) | 128;
    var hex = Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20);
  }
  if (!window.crypto || !crypto.getRandomValues || typeof fetch !== 'function') return;
  var visitorId = uuid();
  try {
    var saved = sessionStorage.getItem('portfolio-visitor-v1');
    if (saved && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(saved)) visitorId = saved;
    sessionStorage.setItem('portfolio-visitor-v1', visitorId);
    localStorage.removeItem('portfolio-visitor-v1');
  } catch (_) {}
  var referrer = '';
  try {
    var source = new URL(document.referrer);
    if (/^https?:$/.test(source.protocol) && source.hostname !== location.hostname) referrer = source.hostname;
  } catch (_) {}
  var page = location.pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '') || '/';
  // Only unacknowledged events stay in memory; the same IDs are used on every transport.
  var pending = new Map();
  function send(action, detail, seconds) {
    var body;
    try { body = JSON.stringify({id:uuid(), visitorId:visitorId, page:page, action:action, detail:(detail || '').slice(0,150), referrer:action === 'visit' ? referrer : undefined, seconds:seconds}); } catch (_) { return; }
    // Acknowledge an ordinary first-party request. sendBeacon's true return only
    // means queued; some browsers discard that queued request without an error.
    var active = false, attempts = 0, startedAt = Date.now();
    function attempt() {
      if (attempts >= 3) return;
      attempts++;
      active = true;
      var controller = typeof AbortController === 'function' ? new AbortController() : null;
      var timeout = controller && setTimeout(function () { controller.abort(); }, 15000);
      function failed() {
        clearTimeout(timeout);
        if (attempts < 3) setTimeout(attempt, 1000 * attempts);
        else { pending.delete(body); active = false; }
      }
      try {
        fetch(endpoint, {method:'POST', credentials:'omit', keepalive:true, signal:controller ? controller.signal : undefined, headers:{'Content-Type':'text/plain;charset=UTF-8'}, body:body})
          .then(function (response) {
            clearTimeout(timeout);
            if (response.ok) { pending.delete(body); active = false; return; }
            if ([408,500,502,503,504].indexOf(response.status) !== -1) failed();
            else { pending.delete(body); active = false; }
          }).catch(failed);
      } catch (_) { failed(); }
    }
    // Reuse this body and UUID on retries; the collector deduplicates uncertain responses.
    pending.set(body, function () { if (Date.now() - startedAt > 120000) pending.delete(body); else if (!active) attempt(); });
    while (pending.size > 50) pending.delete(pending.keys().next().value);
    attempt();
  }

  function labelOf(link) {
    var name = link.querySelector('.service-name');
    var project = link.getAttribute && link.getAttribute('data-project');
    if (project) return project.trim().slice(0, 120);
    var text = (name && name.textContent ? name.textContent : link.getAttribute('aria-label') || '').trim();
    return text.replace(/\s+/g, ' ').slice(0, 120);
  }

  var visibleSince = document.hidden ? null : Date.now();
  var visibleTime = 0;
  function flushDwell() {
    if (visibleSince !== null) visibleTime += Date.now() - visibleSince;
    visibleSince = null;
    var seconds = Math.min(1800, Math.floor(visibleTime / 1000));
    if (seconds < 1) return;
    visibleTime = 0;
    // The local LAW development collector predates the first-party telemetry format.
    if (endpoint === PRODUCTION) send('dwell', '', seconds);
  }
  send('visit', page);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) flushDwell();
    else if (visibleSince === null) visibleSince = Date.now();
  });
  window.addEventListener('online', function () { pending.forEach(function (retry) { retry(); }); });
  window.addEventListener('pagehide', function () {
    flushDwell();
    pending.forEach(function (retry, body) {
      if (retry.beaconSent) return;
      try { if (navigator.sendBeacon && navigator.sendBeacon(endpoint, new Blob([body], {type:'text/plain;charset=UTF-8'}))) retry.beaconSent = true; } catch (_) {}
    });
  });
  window.addEventListener('pageshow', function (event) {
    // A back/forward-cache restore does not execute this script again.
    if (event.persisted) {
      visibleTime = 0;
      visibleSince = document.hidden ? null : Date.now();
      pending.forEach(function (retry) { retry(); });
      send('visit', page);
    }
  });

  function clicked(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    var target = event.target;
    if (!target || !target.closest) return;
    var service = target.closest('a[data-activity-service], a.screen-try-link');
    if (service) {
      var name = service.getAttribute('data-activity-service') || document.querySelector('h1')?.textContent.trim() || '서비스';
      send('view_step', '서비스 열기: ' + name);
      return;
    }
    var link = target.closest('a.work-card-link');
    if (link) {
      var label = labelOf(link);
      send('view_step', label ? '프로젝트 소개: ' + label : '프로젝트 소개 열기');
      return;
    }
    var nav = target.closest('a.header-link, a.back-link, a.header-brand, a.brand-name, nav[data-project-navigation] a');
    if (nav) {
      var navLabel = (nav.textContent || '').replace(/[↗\s]+/g, ' ').trim();
      if (navLabel) send('view_step', '이동: ' + navLabel);
    }
  }
  document.addEventListener('click', clicked, true);
  document.addEventListener('auxclick', clicked, true);
})();
