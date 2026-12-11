/**
 * TrafficGrants.ai — Intelligence Pages Password Gate
 * --------------------------------------------------------------------
 * Client-side password gate (deterrent-only) for the four
 * intelligence-related pages:
 *   - ATP_Application_Pathway.html
 *   - atp-intelligence-module.html
 *   - ss4a-intelligence-module.html
 *   - hsip-intelligence-module.html
 *
 * IMPORTANT: This is a DETERRENT, not real security. Anyone with
 * browser dev tools can bypass it. The password hash is stored in
 * the source. Do not put truly sensitive data behind this gate.
 *
 * To rotate the password:
 *   echo -n 'newPasswordHere' | shasum -a 256
 *   then update EXPECTED_SHA256_HEX below.
 *
 * Once unlocked in a browser session, the user can navigate freely
 * between the four gated pages (sessionStorage). Closing the browser
 * (or all tabs of the site) re-locks. Use a different STORAGE_KEY
 * suffix to invalidate all existing sessions on a password change.
 * --------------------------------------------------------------------
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'tg_intel_gate_v1';
  // SHA-256 of the gate password
  var EXPECTED_SHA256_HEX =
    '40d69dde7a01b584997be1da8977932b7703e0a8e79ffdd564f44ee200a9e7ea';

  // ── SHA-256 via Web Crypto API ────────────────────────────────────
  function sha256Hex(text) {
    var enc = new TextEncoder();
    var data = enc.encode(text);
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      var bytes = new Uint8Array(buf);
      var hex = '';
      for (var i = 0; i < bytes.length; i++) {
        hex += bytes[i].toString(16).padStart(2, '0');
      }
      return hex;
    });
  }

  // ── Session check ─────────────────────────────────────────────────
  function isUnlocked() {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === EXPECTED_SHA256_HEX;
    } catch (e) {
      return false;
    }
  }

  function setUnlocked() {
    try {
      sessionStorage.setItem(STORAGE_KEY, EXPECTED_SHA256_HEX);
    } catch (e) {
      // sessionStorage might be blocked; gate will re-prompt next nav
    }
  }

  function unlock() {
    setUnlocked();
    document.documentElement.removeAttribute('data-tg-intel-gate');
    var overlay = document.getElementById('tg-intel-gate-overlay');
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
  }

  // ── Build the overlay UI ──────────────────────────────────────────
  function buildOverlay() {
    if (document.getElementById('tg-intel-gate-overlay')) return;

    var overlay = document.createElement('div');
    overlay.id = 'tg-intel-gate-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'tg-intel-gate-heading');

    overlay.innerHTML = [
      '<div class="tg-intel-gate-card">',
      '  <a href="index.html" class="tg-intel-gate-logo" aria-label="TrafficGrants.ai home">',
      '    TrafficGrants<span class="tg-intel-gate-dot"></span><span class="tg-intel-gate-ai">ai</span>',
      '  </a>',
      '  <div class="tg-intel-gate-eyebrow">Grant Intelligence</div>',
      '  <h2 id="tg-intel-gate-heading" class="tg-intel-gate-heading">Password required</h2>',
      '  <p class="tg-intel-gate-sub">This page is part of the TrafficGrants.ai grant intelligence module library. Enter the password to continue.</p>',
      '  <form id="tg-intel-gate-form" class="tg-intel-gate-form" autocomplete="off">',
      '    <label class="tg-intel-gate-label" for="tg-intel-gate-input">Password</label>',
      '    <input id="tg-intel-gate-input" name="password" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" required>',
      '    <div id="tg-intel-gate-error" class="tg-intel-gate-error" role="alert" aria-live="polite" hidden>That password didn\'t match. Try again.</div>',
      '    <button type="submit" class="tg-intel-gate-btn">Unlock</button>',
      '  </form>',
      '  <p class="tg-intel-gate-foot"><a href="index.html">← Back to TrafficGrants.ai</a></p>',
      '</div>',
    ].join('');

    document.body.appendChild(overlay);

    var form = document.getElementById('tg-intel-gate-form');
    var input = document.getElementById('tg-intel-gate-input');
    var err = document.getElementById('tg-intel-gate-error');
    var btn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.hidden = true;
      btn.disabled = true;
      var originalLabel = btn.textContent;
      btn.textContent = 'Checking…';
      sha256Hex(input.value).then(function (hex) {
        if (hex === EXPECTED_SHA256_HEX) {
          unlock();
        } else {
          err.hidden = false;
          input.value = '';
          input.focus();
        }
      }).catch(function () {
        err.textContent = 'Password check failed. Try again.';
        err.hidden = false;
      }).finally(function () {
        btn.disabled = false;
        btn.textContent = originalLabel;
      });
    });

    // Focus the input when overlay appears
    setTimeout(function () {
      try { input.focus(); } catch (e) {}
    }, 0);
  }

  // ── Boot ──────────────────────────────────────────────────────────
  function boot() {
    if (isUnlocked()) {
      document.documentElement.removeAttribute('data-tg-intel-gate');
      return;
    }
    if (document.body) {
      buildOverlay();
    } else {
      document.addEventListener('DOMContentLoaded', buildOverlay, { once: true });
    }
  }

  boot();
})();
