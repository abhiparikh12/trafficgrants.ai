/**
 * TrafficGrants.ai — First-visit site disclosure
 * --------------------------------------------------------------------
 * Shown once per browser (localStorage) on any page that includes this
 * script. Skipped in iframes / hub embeds. Deferred after intel-gate.js
 * so the disclosure stacks above the password overlay; a short delay
 * avoids losing focus to the intel gate’s autofocus.
 * --------------------------------------------------------------------
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'tg_blanket_site_disclosure_v1';
  var OVERLAY_ID = 'tg-site-blanket-disclosure-overlay';

  function skip() {
    try {
      if (window.self !== window.top) return true;
    } catch (e) {
      return true;
    }
    if (document.documentElement.classList.contains('tg-hub-embed')) return true;
    try {
      if (window.localStorage.getItem(STORAGE_KEY)) return true;
    } catch (e) {
      /* private mode / blocked storage — show each time is acceptable */
    }
    return false;
  }

  function persistAck() {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {
      /* ignore */
    }
  }

  function removeOverlay(root) {
    if (root && root.parentNode) root.parentNode.removeChild(root);
    try {
      document.body.style.overflow = '';
    } catch (e) {
      /* ignore */
    }
  }

  function build() {
    if (document.getElementById(OVERLAY_ID)) return;

    var root = document.createElement('div');
    root.id = OVERLAY_ID;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'tg-site-disclosure-title');

    root.innerHTML =
      '<style>' +
      '#' +
      OVERLAY_ID +
      '{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:rgba(20,32,55,0.55);backdrop-filter:saturate(120%) blur(6px);-webkit-backdrop-filter:saturate(120%) blur(6px);font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-card{max-width:520px;width:100%;max-height:min(86vh,640px);overflow:auto;background:#fff;border:1px solid #e8e2d1;border-radius:4px;box-shadow:0 24px 64px rgba(20,32,55,0.25);color:#142037;padding:28px 26px 22px;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;line-height:1.25;color:#003F7F;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-sub{font-size:0.8125rem;color:#5a6578;margin:0 0 18px;line-height:1.45;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-body{font-size:0.9375rem;line-height:1.6;color:#142037;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-body p{margin:0 0 12px;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-body ul{margin:8px 0 12px 1.1rem;padding:0;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-body li{margin:6px 0;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-actions{margin-top:20px;padding-top:16px;border-top:1px solid #e8e2d1;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-row{display:flex;gap:10px;align-items:flex-start;margin-bottom:14px;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-row input{margin-top:3px;width:18px;height:18px;flex-shrink:0;accent-color:#003F7F;cursor:pointer;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-row label{font-size:0.875rem;line-height:1.45;cursor:pointer;color:#3b4a66;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-btn{width:100%;padding:12px 16px;font-size:0.9375rem;font-weight:600;border:0;border-radius:3px;cursor:pointer;font-family:inherit;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-btn:disabled{opacity:0.45;cursor:not-allowed;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-btn-primary{background:#003F7F;color:#fff;}' +
      '#' +
      OVERLAY_ID +
      ' .tg-sd-btn-primary:not(:disabled):hover{background:#002d5c;}' +
      '</style>' +
      '<div class="tg-sd-card">' +
      '<h2 class="tg-sd-title" id="tg-site-disclosure-title">Important disclosures</h2>' +
      '<p class="tg-sd-sub">Please read and acknowledge before using TrafficGrants.ai.</p>' +
      '<div class="tg-sd-body">' +
      '<p><strong>Informational only.</strong> This site summarizes publicly available transportation funding programs, deadlines, and related topics. It is not legal, financial, engineering, procurement, or compliance advice.</p>' +
      '<p><strong>No guarantee.</strong> Grant rules, eligibility, and dates change. Always confirm requirements, forms, and deadlines with the official administering agency or your qualified professionals.</p>' +
      '<p><strong>No warranty.</strong> Content is provided &quot;as is&quot; without warranties of any kind. Your use of the site is at your own risk.</p>' +
      '<p><strong>Not an agency.</strong> TrafficGrants.ai is not a government entity and does not award or administer grants.</p>' +
      '</div>' +
      '<div class="tg-sd-actions">' +
      '<div class="tg-sd-row">' +
      '<input type="checkbox" id="tg-site-disclosure-ack" autocomplete="off">' +
      '<label for="tg-site-disclosure-ack">I have read and understand the disclosures above.</label>' +
      '</div>' +
      '<button type="button" class="tg-sd-btn tg-sd-btn-primary" id="tg-site-disclosure-continue" disabled>Continue to site</button>' +
      '</div>' +
      '</div>';

    document.body.appendChild(root);
    try {
      document.body.style.overflow = 'hidden';
    } catch (e) {
      /* ignore */
    }

    var chk = document.getElementById('tg-site-disclosure-ack');
    var btn = document.getElementById('tg-site-disclosure-continue');

    function syncBtn() {
      btn.disabled = !(chk && chk.checked);
    }

    if (chk) {
      chk.addEventListener('change', syncBtn);
      chk.addEventListener('keydown', function (e) {
        if (e.key === ' ') e.stopPropagation();
      });
    }
    if (btn) {
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        persistAck();
        removeOverlay(root);
      });
    }

    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') e.preventDefault();
    });

    root.addEventListener('click', function (e) {
      if (e.target === root) e.stopPropagation();
    });

    syncBtn();
    setTimeout(function () {
      try {
        if (chk) chk.focus();
      } catch (e) {
        /* ignore */
      }
    }, 0);
  }

  function boot() {
    if (skip()) return;
    setTimeout(build, 140);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
