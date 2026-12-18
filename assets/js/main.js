/* =============================================================
   Adam Chen · Fortune Electric — digital business card
   - whole-page language switch (中文 / EN), remembered per browser
   - "download card image": renders the card onto a <canvas>
     and saves a PNG (no external libraries, works offline)
   ============================================================= */
(function () {
  'use strict';

  var LANG_KEY = 'fe-lang';
  var root = document.documentElement;

  function currentLang() {
    return root.getAttribute('data-lang') === 'en' ? 'en' : 'zh';
  }

  /* ---------- content (single source of truth for the PNG) ---------- */
  var D = {
    zh: {
      brand: '華城電機',
      brandSpacing: 7,
      brandSize: 34,
      company: '華城電機股份有限公司',
      companyColor: '#8c1d18',
      companySize: 26,
      role: '執行長室 ｜ 能源管理系統開發中心 ｜ 硬體設計工程師',
      name: '陳洛桐',
      nameSpacing: 5,
      tax: '統一編號 33284077',
      addr: '11502 台北市南港區三重路66號11樓',
      file: 'Adam-Chen-陳洛桐-華城電機.png',
      done: '已下載名片圖片（1000 × 560，3 倍解析度）。',
      fail: '圖片產生失敗，請改用瀏覽器的「列印／另存為 PDF」。',
      busy: '產生中…'
    },
    en: {
      brand: 'FORTUNE ELECTRIC',
      brandSpacing: 4.2,
      brandSize: 22,
      company: 'FORTUNE ELECTRIC CO., LTD.',
      companyColor: '#13306e',
      companySize: 24,
      role: 'CEO Office ｜ EMS Development Center ｜ Electrical Engineer',
      name: 'Adam Chen',
      nameSpacing: 0.5,
      tax: 'Tax ID 33284077',
      addr: '11F., No. 66, Sanchong Rd., Nangang Dist., Taipei City 11502, Taiwan (R.O.C.)',
      file: 'Adam-Chen-Fortune-Electric.png',
      done: 'Card image downloaded (1000 × 560 at 3×).',
      fail: 'Could not generate the image — please use your browser\u2019s Print / Save as PDF instead.',
      busy: 'Generating…'
    }
  };

  var COMMON = {
    phone: '02-2655-9520 #9709',
    web: 'fortune.com.tw',
    mail: 'adam.chen@fortune.com.tw',
    certs: ['ISO 9001', 'ISO 14001', 'ISO 45001', 'Six Sigma']
  };

  var FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei","Hiragino Sans TC",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
  var NAVY = '#1b3a8f', NAVY_DARK = '#12275e', NAVY_INK = '#13306e',
      RED = '#8c1d18', INK = '#1c1c1e', GREY = '#6b7280', GREY2 = '#4b5563',
      TEXT = '#374151', LINE = '#e2e6ef';

  var LOGO_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100">' +
    '<rect x="1" y="1" width="118" height="98" rx="4" fill="#1b3a8f"/>' +
    '<rect x="6" y="6" width="108" height="88" rx="2" fill="none" stroke="#ffffff" stroke-width="3"/>' +
    '<rect x="16" y="18" width="52" height="13" fill="#ffffff"/>' +
    '<rect x="35" y="31" width="14" height="51" fill="#ffffff"/>' +
    '<rect x="68" y="18" width="14" height="64" fill="#ffffff"/>' +
    '<rect x="82" y="18" width="22" height="13" fill="#ffffff"/>' +
    '<rect x="82" y="43" width="17" height="12" fill="#ffffff"/>' +
    '<rect x="82" y="69" width="22" height="13" fill="#ffffff"/></svg>';

  /* =========================================================
     language switch — switches the whole page
     ========================================================= */
  function applyLang(lang) {
    lang = (lang === 'en') ? 'en' : 'zh';
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang === 'en' ? 'en' : 'zh-Hant');

    /* text nodes carrying both languages */
    Array.prototype.forEach.call(document.querySelectorAll('[data-zh][data-en]'), function (el) {
      el.textContent = el.getAttribute(lang === 'en' ? 'data-en' : 'data-zh');
    });
    /* link titles */
    Array.prototype.forEach.call(document.querySelectorAll('[data-zh-title][data-en-title]'), function (el) {
      var t = el.getAttribute(lang === 'en' ? 'data-en-title' : 'data-zh-title');
      el.setAttribute('title', t);
      if (el.tagName === 'BUTTON') el.setAttribute('aria-label', t);
    });
    /* toggle state */
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang-btn]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang-btn') === lang));
    });

    document.title = lang === 'en'
      ? 'Adam Chen | Fortune Electric Co., Ltd.'
      : '陳洛桐 Adam Chen｜華城電機 Fortune Electric';

    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    say('');
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-lang-btn]'), function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang-btn')); });
  });

  applyLang(currentLang());

  /* footer year */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* =========================================================
     PNG renderer
     ========================================================= */
  function svgToImage(svg) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  function inlineSvg(el, fill) {
    var c = el.cloneNode(true);
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    c.setAttribute('fill', fill);
    c.removeAttribute('aria-hidden');
    return new XMLSerializer().serializeToString(c);
  }

  function setFont(ctx, weight, size) { ctx.font = weight + ' ' + size + 'px ' + FONT; }

  function spaced(ctx, text, cx, y, gap) {
    var chars = Array.from(text), total = 0, i, w = [];
    for (i = 0; i < chars.length; i++) { w[i] = ctx.measureText(chars[i]).width; total += w[i] + gap; }
    total -= gap;
    var x = cx - total / 2;
    for (i = 0; i < chars.length; i++) { ctx.fillText(chars[i], x, y); x += w[i] + gap; }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function fitText(ctx, text, maxW, weight, size, min) {
    var s = size;
    setFont(ctx, weight, s);
    while (ctx.measureText(text).width > maxW && s > (min || 9)) {
      s -= 0.5;
      setFont(ctx, weight, s);
    }
    return s;
  }

  /* wrap a string onto at most `maxLines` lines; breaks between CJK
     characters too, so Chinese addresses wrap instead of overflowing */
  function wrapLines(ctx, text, maxW, maxLines) {
    if (ctx.measureText(text).width <= maxW) return [text];
    var chars = Array.from(text), lines = [], cur = '', i, lastSpace = -1;
    for (i = 0; i < chars.length; i++) {
      var ch = chars[i], next = cur + ch;
      if (ch === ' ') lastSpace = cur.length;
      if (ctx.measureText(next).width > maxW && cur) {
        if (lastSpace > 0 && /[\u0020-\u024f]/.test(ch)) {
          lines.push(cur.slice(0, lastSpace).trim());
          cur = cur.slice(lastSpace).replace(/^\s+/, '') + ch;
        } else {
          lines.push(cur.trim());
          cur = ch;
        }
        lastSpace = -1;
        if (lines.length === maxLines - 1) { cur += chars.slice(i + 1).join(''); break; }
      } else {
        cur = next;
      }
    }
    if (cur) lines.push(cur.trim());
    return lines.slice(0, maxLines);
  }

  var W = 1000, H = 560, LEFT = 350, SCALE = 3;

  function renderCard(lang) {
    lang = lang || currentLang();
    var d = D[lang];

    var canvas = document.createElement('canvas');
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    var ctx = canvas.getContext('2d');
    ctx.scale(SCALE, SCALE);
    ctx.textBaseline = 'alphabetic';

    var iconEls = Array.prototype.slice.call(document.querySelectorAll('.icons__item svg'));
    var contactEls = Array.prototype.slice.call(document.querySelectorAll('.contact__icon svg'));

    return Promise.all([
      svgToImage(LOGO_SVG),
      Promise.all(iconEls.map(function (el) { return svgToImage(inlineSvg(el, '#ffffff')); })),
      Promise.all(contactEls.map(function (el) { return svgToImage(inlineSvg(el, NAVY)); }))
    ]).then(function (res) {
      var logo = res[0], icons = res[1], cico = res[2];

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      /* ---------- left : brand ---------- */
      var g = ctx.createLinearGradient(0, 0, LEFT, H);
      g.addColorStop(0, '#24499f');
      g.addColorStop(0.45, NAVY);
      g.addColorStop(1, NAVY_DARK);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, LEFT, H);

      ctx.strokeStyle = 'rgba(255,255,255,.3)';
      ctx.lineWidth = 1;
      roundRect(ctx, 16, 16, LEFT - 32, H - 32, 6);
      ctx.stroke();

      var cx = LEFT / 2;
      ctx.drawImage(logo, cx - 52, 150, 104, 87);

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      setFont(ctx, '800', d.brandSize);
      spaced(ctx, d.brand, cx, 290, d.brandSpacing);

      var n = icons.length, gap = 56, startX = cx - ((n - 1) * gap) / 2, iy = 452;
      ctx.strokeStyle = 'rgba(255,255,255,.75)';
      ctx.lineWidth = 1.5;
      icons.forEach(function (im, i) {
        var x = startX + i * gap;
        ctx.beginPath();
        ctx.arc(x, iy, 21, 0, Math.PI * 2);
        ctx.stroke();
        ctx.drawImage(im, x - 11, iy - 11, 22, 22);
      });

      /* ---------- right : details ---------- */
      var X = LEFT + 36, RX = W - 36, CW = RX - X;

      ctx.save();
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(27,58,143,.055)';
      setFont(ctx, '800', 96);
      ctx.fillText('FORTUNE', RX, 548);
      ctx.restore();
      ctx.textAlign = 'left';

      ctx.drawImage(logo, X, 36, 62, 52);
      var hx = X + 62 + 14;
      ctx.fillStyle = d.companyColor;
      fitText(ctx, d.company, RX - hx, '800', d.companySize, 14);
      ctx.fillText(d.company, hx, 74);

      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X, 116.5);
      ctx.lineTo(RX, 116.5);
      ctx.stroke();

      ctx.fillStyle = GREY2;
      fitText(ctx, d.role, CW, '600', 14, 10);
      ctx.fillText(d.role, X, 146);

      ctx.fillStyle = NAVY_INK;
      setFont(ctx, '800', 32);
      var nameW = 0;
      Array.from(d.name).forEach(function (ch) { nameW += ctx.measureText(ch).width + d.nameSpacing; });
      spaced(ctx, d.name, X + nameW / 2, 202, d.nameSpacing);

      var rows = [COMMON.phone, COMMON.web, COMMON.mail, d.tax];
      var ty = 248, tx = X + 26;
      rows.forEach(function (txt, i) {
        if (cico[i]) ctx.drawImage(cico[i], X, ty - 12, 16, 16);
        ctx.fillStyle = TEXT;
        fitText(ctx, txt, RX - tx, '400', 14.5, 10);
        ctx.fillText(txt, tx, ty);
        ty += 30;
      });

      if (cico[4]) ctx.drawImage(cico[4], X, ty - 12, 16, 16);
      ctx.fillStyle = TEXT;
      setFont(ctx, '400', 14.5);
      wrapLines(ctx, d.addr, RX - tx, 2).forEach(function (ln, i) {
        ctx.fillText(ln, tx, ty + i * 20);
      });

      var px = X, py = 448;
      ctx.lineWidth = 1;
      COMMON.certs.forEach(function (c) {
        setFont(ctx, '700', 11);
        var w = ctx.measureText(c).width + 20;
        if (px + w > RX) { px = X; py += 26; }
        ctx.strokeStyle = 'rgba(140,29,24,.35)';
        roundRect(ctx, px, py - 13, w, 20, 10);
        ctx.stroke();
        ctx.fillStyle = RED;
        ctx.fillText(c, px + 10, py + 1);
        px += w + 6;
      });

      ctx.fillStyle = '#9aa3b2';
      setFont(ctx, '400', 10.5);
      ctx.fillText(COMMON.web, X, H - 26);

      return canvas;
    });
  }

  /* ---------- download wiring ---------- */
  var btn = document.getElementById('btn-image');
  var note = document.getElementById('dl-note');

  function say(msg) { if (note) note.textContent = msg || ''; }

  if (btn) {
    btn.addEventListener('click', function () {
      var lang = currentLang(), d = D[lang];
      btn.disabled = true;
      var label = btn.textContent;
      btn.textContent = d.busy;
      say('');

      renderCard(lang).then(function (canvas) {
        return new Promise(function (resolve) {
          if (canvas.toBlob) canvas.toBlob(resolve, 'image/png');
          else resolve(null);
        }).then(function (blob) {
          var url = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
          var a = document.createElement('a');
          a.href = url;
          a.download = d.file;
          document.body.appendChild(a);
          a.click();
          a.remove();
          if (blob) setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          say(d.done);
        });
      }).catch(function (err) {
        say(d.fail);
        console.error(err);
      }).then(function () {
        btn.disabled = false;
        btn.textContent = label;
      });
    });
  }

  /* =========================================================
     copy-to-clipboard buttons
     ========================================================= */
  var COPY_MSG = {
    zh: { ok: '已複製：', fail: '無法複製，請手動選取文字。' },
    en: { ok: 'Copied: ', fail: 'Could not copy — please select the text manually.' }
  };
  var copyLive = document.getElementById('copy-live');

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);           /* iOS */
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove();
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        if (!legacyCopy(text)) throw new Error('copy failed');
      });
    }
    return legacyCopy(text) ? Promise.resolve() : Promise.reject(new Error('copy failed'));
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('.copy-btn') : null;
    if (!b) return;
    ev.preventDefault();
    var lang = currentLang();
    var text = b.getAttribute('data-copy') ||
               b.getAttribute(lang === 'en' ? 'data-copy-en' : 'data-copy-zh') || '';
    copyText(text).then(function () {
      b.classList.add('is-copied');
      clearTimeout(b._copyTimer);
      b._copyTimer = setTimeout(function () { b.classList.remove('is-copied'); }, 1600);
      if (copyLive) copyLive.textContent = COPY_MSG[lang].ok + text;
    }).catch(function () {
      if (copyLive) copyLive.textContent = COPY_MSG[lang].fail;
    });
  });

  window.__renderCard = renderCard;
  window.__applyLang = applyLang;
})();
