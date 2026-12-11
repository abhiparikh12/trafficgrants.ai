/**
 * Per-city client-side gate (deterrent only). Set window.TG_GATE_CITY before this script.
 * Password format: lowercase city slug + 3 digits, e.g. hayward741 (no spaces).
 * Rotate: printf '%s' 'newpassword' | shasum -a 256 → update HASHES[cityKey].
 *
 * Include this file from city pages as ../../../../auth-gate.js (relative to …/dashboard/ or …/brief/)
 * so it works on GitHub Project Pages (/repo/…) and custom domains at /, not only domain-root /auth-gate.js.
 */
(function () {
  'use strict';

  var STORAGE_PREFIX = 'tg_city_gate:';

  var HASHES = {
    hayward: '9eb9547e7d9b22539ac7bce4cb89d8ce34600066a5ae62e20b2a1c67d3dbce8d',
    antioch: 'a4ee29e6e0b608ad8178d584eb62f27a43089cc659ec12ae0d159e45fb137f42',
    brentwood: 'c334c6e04e713931d8117b3e6161697a3d6e60ee0a4e161897d90a5ba9a55977',
    danville: '19e80ea056466e7f30278371b6d2665b7bea6977bc592e938f10b29130b34a12',
    elcerrito: '465d0e8436829008723567727780fad63a1839d3cefd426e4fb79f1fc79b3b30',
    hercules: 'fb9878f58f12a9624bafa825e90fe807eca6ef25ca7b00afff8cda58f99211f3',
    martinez: '565dc246f24d31ed367df49367ca5d57d3b713f38dffa36de96e69a959455d6e',
    oakley: 'acbaddd9b314cb3cd667991dacc759e8914a626474b2b60d680fa2ce64816a28',
    pinole: 'b35c076f775c35b36c7a020f4539be5d3ced2cb3ebd5f7fb2aa838ad2168f982',
    pittsburg: 'f7d04c00fc5f8f713d5e28eb34f96bcf6eed4fe57010a489254c7d6bdad75eb0',
    pleasanthill: '4f69fbc317fa68908648edbc344f4f7259156d6d7a8361d6725f05b8b06ec440',
    richmond: 'b6b043327e8cff6bf5c8541672d2dbef1bfe0e3b44646c9f94f793b9b60b70d1',
    sanpablo: '92a73c32b4437a9e1c1b5ca0f95de643c361eb0f0d6079337060bf8e66bb95e3',
    sanramon: 'cb8fca15589a0ee3fae7d5ab5eb32f01e519933a7238347435abc0f48b1ded87',
    walnutcreek: '8e74b176397dcda86353c6a10501bade23ed8d16ff7d93b7212e236158e8aecc',
    tracy: '519e2232ca8fca54c28116ce9669cc2616c6d21cb7552c8fbf8a02c2e37b87ac',
    unioncity: '3e78bb8fe35f7f8a27b9bd1ee578d42754ede261ee239fb82f2cc691d19cfa1a',
  };

  function cityKey() {
    var k = typeof window.TG_GATE_CITY === 'string' ? window.TG_GATE_CITY.trim() : '';
    return k;
  }

  function expectedHex() {
    return HASHES[cityKey()] || '';
  }

  function storageKey() {
    return STORAGE_PREFIX + cityKey();
  }

  function unlock() {
    document.documentElement.classList.remove('tg-gate-lock');
    var el = document.getElementById('tg-city-gate-root');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function tryUnlockFromStorage() {
    try {
      if (sessionStorage.getItem(storageKey()) === '1') {
        unlock();
        return true;
      }
    } catch (e) {}
    return false;
  }

  function hexEqualsConstantTime(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length)
      return false;
    var diff = 0;
    for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }

  function bufToHex(buf) {
    var bytes = new Uint8Array(buf);
    var hex = '';
    for (var i = 0; i < bytes.length; i++) {
      var h = bytes[i].toString(16);
      hex += h.length === 1 ? '0' + h : h;
    }
    return hex;
  }

  function sha256Hex(utf8String) {
    if (!window.crypto || !crypto.subtle) return Promise.reject(new Error('crypto'));
    var enc = new TextEncoder();
    return crypto.subtle.digest('SHA-256', enc.encode(utf8String)).then(bufToHex);
  }

  function showGate() {
    var exp = expectedHex();
    if (!exp) {
      var miss = document.createElement('div');
      miss.id = 'tg-city-gate-root';
      var missLight =
        typeof document !== 'undefined' &&
        document.documentElement &&
        document.documentElement.getAttribute('data-tg-theme') === 'light';
      miss.style.cssText =
        'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,sans-serif;text-align:center;' +
        (missLight
          ? 'background:#f8fafc;color:#0f172a;'
          : 'background:#0A1628;color:#fff;');
      miss.innerHTML =
        '<p>Access configuration error (unknown city). Set <code>window.TG_GATE_CITY</code>.</p>';
      document.documentElement.appendChild(miss);
      return;
    }

    var root = document.createElement('div');
    root.id = 'tg-city-gate-root';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'tg-gate-title');
    root.innerHTML =
      '<div class="tg-gate-panel">' +
      '<div class="tg-gate-brand"><span class="tg-gate-t">traffic</span><span class="tg-gate-g">grants</span><span class="tg-gate-a">.ai</span></div>' +
      '<h1 id="tg-gate-title" class="tg-gate-h1">City content</h1>' +
      '<p class="tg-gate-p">Enter this city&rsquo;s access password (city + 3-digit key, all lowercase, no spaces).</p>' +
      '<form class="tg-gate-form" id="tg-gate-form" autocomplete="on">' +
      '<label class="tg-gate-label" for="tg-gate-pass">Password</label>' +
      '<input class="tg-gate-input" type="password" id="tg-gate-pass" name="password" autocomplete="current-password" required />' +
      '<p class="tg-gate-err" id="tg-gate-err" hidden>Incorrect password.</p>' +
      '<button class="tg-gate-btn" type="submit">Continue</button>' +
      '</form></div>';

    var css = document.createElement('style');
    css.textContent =
      'html.tg-gate-lock>#tg-city-gate-root{visibility:visible!important;}' +
      '#tg-city-gate-root{position:fixed;inset:0;z-index:2147483647;display:flex;visibility:visible;align-items:center;justify-content:center;padding:24px;background:linear-gradient(145deg,#0A1628 0%,#0d2045 100%);font-family:system-ui,-apple-system,sans-serif;}' +
      '.tg-gate-panel{max-width:380px;width:100%;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:28px 24px;box-shadow:0 20px 60px rgba(0,0,0,0.45);}' +
      '.tg-gate-brand{font-size:15px;font-weight:700;margin-bottom:18px;letter-spacing:0.02em;}' +
      '.tg-gate-t{color:#fff;}.tg-gate-g{color:#FFC72C;}.tg-gate-a{color:#fff;}' +
      '.tg-gate-h1{font-size:1.25rem;font-weight:600;color:#fff;margin:0 0 8px;}' +
      '.tg-gate-p{font-size:13px;color:rgba(255,255,255,0.55);line-height:1.5;margin:0 0 20px;}' +
      '.tg-gate-label{display:block;font-size:11px;font-weight:600;color:rgba(255,255,255,0.45);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px;}' +
      '.tg-gate-input{width:100%;padding:12px 14px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(0,0,0,0.25);color:#fff;font-size:15px;box-sizing:border-box;}' +
      '.tg-gate-input:focus{outline:2px solid rgba(255,199,44,0.5);border-color:#FFC72C;}' +
      '.tg-gate-err{color:#ff8a80;font-size:12px;margin:10px 0 0;}' +
      '.tg-gate-btn{margin-top:18px;width:100%;padding:12px 16px;border:none;border-radius:8px;background:#FFC72C;color:#0A1628;font-weight:700;font-size:14px;cursor:pointer;}' +
      '.tg-gate-btn:hover{filter:brightness(1.05);}' +
      '.tg-gate-btn:disabled{opacity:0.6;cursor:not-allowed;}' +
      'html[data-tg-theme="light"] #tg-city-gate-root{background:linear-gradient(145deg,#eef2f7 0%,#f8fafc 100%);}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-panel{background:#ffffff;border:1px solid #e2e8f0;box-shadow:0 20px 50px rgba(15,23,42,0.12);}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-t{color:#0f172a;}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-g{color:#b45309;}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-a{color:#0f172a;}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-h1{color:#0f172a;}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-p{color:#475569;}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-label{color:#64748b;}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-input{border-color:#cbd5e1;background:#ffffff;color:#0f172a;}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-input:focus{outline:2px solid rgba(255,199,44,0.65);border-color:#d97706;}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-err{color:#b91c1c;}' +
      'html[data-tg-theme="light"] #tg-city-gate-root .tg-gate-btn{background:#FFC72C;color:#0f172a;}';

    document.head.appendChild(css);
    document.documentElement.appendChild(root);

    var form = document.getElementById('tg-gate-form');
    var input = document.getElementById('tg-gate-pass');
    var err = document.getElementById('tg-gate-err');
    var btn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      err.hidden = true;
      var pw = input.value
        .replace(/[\u200B-\u200D\uFEFF]/g, '')
        .replace(/\s+/g, '')
        .toLowerCase();
      btn.disabled = true;
      sha256Hex(pw)
        .then(function (hex) {
          if (hexEqualsConstantTime(hex, exp)) {
            try {
              sessionStorage.setItem(storageKey(), '1');
            } catch (e) {}
            unlock();
          } else {
            err.hidden = false;
            input.value = '';
            input.focus();
          }
        })
        .catch(function () {
          err.textContent = 'This browser cannot verify the password (crypto API).';
          err.hidden = false;
        })
        .finally(function () {
          btn.disabled = false;
        });
    });

    input.focus();
  }

  function start() {
    if (!cityKey()) {
      if (!document.body) {
        document.addEventListener('DOMContentLoaded', start);
        return;
      }
      showGate();
      return;
    }
    if (tryUnlockFromStorage()) return;
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', start);
      return;
    }
    showGate();
  }

  start();
})();
