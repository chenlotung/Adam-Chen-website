/* =============================================================
   Adam Chen · Fortune Electric — digital business card
   - current year
   - "download card image" : renders the card onto a <canvas>
     and saves a PNG (no external libraries, works offline)
   ============================================================= */
(function () {
  'use strict';

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- data (single source of truth for the PNG) ---------- */
  var D = {
    brandCN: '華城電機',
    brandEN: 'FORTUNE ELECTRIC',
    companyCN: '華城電機股份有限公司',
    companyEN: 'FORTUNE ELECTRIC CO., LTD.',
    roleCN: '執行長室 ｜ 能源管理系統開發中心 ｜ 硬體設計工程師',
    roleEN: 'CEO Office ｜ EMS Development Center ｜ Electrical Engineer',
    nameCN: '陳洛桐',
    nameEN: 'Adam Chen',
    phone: '02-2655-9520 #9709',
    web: 'fortune.com.tw',
    mail: 'adam.chen@fortune.com.tw',
    tax: '統一編號 33284077',
    addrCN: '115602 臺北市南港區三重路66號11樓（南港辦公室）',
    addrEN: '11F., No. 66, Sanchong Rd., Nangang Dist., Taipei City 115602, Taiwan (R.O.C.)',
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

  /* ---------- helpers ---------- */
  function svgToImage(svg) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  /* serialise an inline <svg> from the page into a standalone, coloured SVG */
  function inlineSvg(el, fill) {
    var c = el.cloneNode(true);
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    c.setAttribute('fill', fill);
    c.removeAttribute('aria-hidden');
    return new XMLSerializer().serializeToString(c);
  }

  function setFont(ctx, weight, size) { ctx.font = weight + ' ' + size + 'px ' + FONT; }

  /* letter-spaced text (ctx.letterSpacing is not universally supported) */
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

  /* shrink-to-fit single line */
  function fitText(ctx, text, maxW, weight, size, min) {
    var s = size;
    setFont(ctx, weight, s);
    while (ctx.measureText(text).width > maxW && s > (min || 9)) {
      s -= 0.5;
      setFont(ctx, weight, s);
    }
    return s;
  }

  /* ---------- the renderer ---------- */
  var W = 1000, H = 560, LEFT = 350, SCALE = 3;

  function renderCard() {
    var canvas = document.createElement('canvas');
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    var ctx = canvas.getContext('2d');
    ctx.scale(SCALE, SCALE);
    ctx.textBaseline = 'alphabetic';

    var logoP = svgToImage(LOGO_SVG);
    var iconEls = Array.prototype.slice.call(document.querySelectorAll('.icons__item svg'));
    var contactEls = Array.prototype.slice.call(document.querySelectorAll('.contact__icon svg'));
    var iconsP = Promise.all(iconEls.map(function (el) { return svgToImage(inlineSvg(el, '#ffffff')); }));
    var cicoP = Promise.all(contactEls.map(function (el) { return svgToImage(inlineSvg(el, NAVY)); }));

    return Promise.all([logoP, iconsP, cicoP]).then(function (res) {
      var logo = res[0], icons = res[1], cico = res[2];

      /* ---- white base ---- */
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      /* ================= LEFT : brand ================= */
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
      ctx.drawImage(logo, cx - 52, 62, 104, 87);

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      setFont(ctx, '800', 34);
      spaced(ctx, D.brandCN, cx, 205, 7);

      ctx.fillStyle = 'rgba(255,255,255,.78)';
      setFont(ctx, '600', 12);
      spaced(ctx, D.brandEN, cx, 233, 3.6);

      /* industry marks */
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

      /* ================= RIGHT : details ================= */
      var X = LEFT + 36, RX = W - 36, CW = RX - X, RX_W = RX;

      /* watermark */
      ctx.save();
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(27,58,143,.055)';
      setFont(ctx, '800', 96);
      ctx.fillText('FORTUNE', RX_W, 548);
      ctx.restore();
      ctx.textAlign = 'left';

      /* header */
      ctx.drawImage(logo, X, 36, 62, 52);
      var hx = X + 62 + 14;
      ctx.fillStyle = RED;
      fitText(ctx, D.companyCN, RX - hx, '800', 26, 16);
      ctx.fillText(D.companyCN, hx, 66);
      ctx.fillStyle = NAVY_INK;
      fitText(ctx, D.companyEN, RX - hx, '700', 16, 11);
      ctx.fillText(D.companyEN, hx, 89);

      /* rule */
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X, 116.5);
      ctx.lineTo(RX, 116.5);
      ctx.stroke();

      /* role */
      ctx.fillStyle = GREY2;
      fitText(ctx, D.roleCN, CW, '600', 13.5, 10);
      ctx.fillText(D.roleCN, X, 140);
      ctx.fillStyle = GREY;
      fitText(ctx, D.roleEN, CW, '400', 12, 9);
      ctx.fillText(D.roleEN, X, 160);

      /* name */
      ctx.fillStyle = NAVY_INK;
      setFont(ctx, '800', 32);
      var nameW = 0;
      Array.from(D.nameCN).forEach(function (ch) { nameW += ctx.measureText(ch).width + 5; });
      spaced(ctx, D.nameCN, X + nameW / 2, 206, 5);
      ctx.fillStyle = INK;
      setFont(ctx, '700', 18);
      ctx.fillText(D.nameEN, X + nameW + 10, 206);

      /* contact rows */
      var rows = [D.phone, D.web, D.mail, D.tax];
      var ty = 248, tx = X + 26;
      rows.forEach(function (txt, i) {
        if (cico[i]) ctx.drawImage(cico[i], X, ty - 12, 16, 16);
        ctx.fillStyle = TEXT;
        fitText(ctx, txt, RX - tx, '400', 14.5, 10);
        ctx.fillText(txt, tx, ty);
        ty += 30;
      });

      /* address */
      if (cico[4]) ctx.drawImage(cico[4], X, ty - 12, 16, 16);
      ctx.fillStyle = TEXT;
      fitText(ctx, D.addrCN, RX - tx, '400', 14.5, 10);
      ctx.fillText(D.addrCN, tx, ty);
      ctx.fillStyle = GREY;
      fitText(ctx, D.addrEN, RX - tx, '400', 12.5, 9);
      ctx.fillText(D.addrEN, tx, ty + 19);

      /* certs */
      var px = X, py = 448;
      ctx.lineWidth = 1;
      D.certs.forEach(function (c) {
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

      /* footer note inside card */
      ctx.fillStyle = '#9aa3b2';
      setFont(ctx, '400', 10.5);
      ctx.fillText('fortune.com.tw', X, H - 26);

      return canvas;
    });
  }

  /* ---------- download wiring ---------- */
  var btn = document.getElementById('btn-image');
  var note = document.getElementById('dl-note');

  function say(msg) { if (note) note.textContent = msg || ''; }

  if (btn) {
    btn.addEventListener('click', function () {
      btn.disabled = true;
      var label = btn.textContent;
      btn.textContent = '產生中…';
      say('');

      renderCard().then(function (canvas) {
        return new Promise(function (resolve) {
          if (canvas.toBlob) canvas.toBlob(resolve, 'image/png');
          else resolve(null);
        }).then(function (blob) {
          var url = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
          var a = document.createElement('a');
          a.href = url;
          a.download = 'Adam-Chen-陳洛桐-華城電機.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          if (blob) setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          say('已下載名片圖片（1000 × 560，3 倍解析度）。');
        });
      }).catch(function (err) {
        say('圖片產生失敗，請改用瀏覽器的「列印／另存為 PDF」。');
        console.error(err);
      }).then(function () {
        btn.disabled = false;
        btn.textContent = label;
      });
    });
  }

  /* expose for testing */
  window.__renderCard = renderCard;
})();
