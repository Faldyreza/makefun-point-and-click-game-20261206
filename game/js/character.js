// character.js — Nara si penjaga mercusuar + Pip si camar: gambar, animasi idle,
// dan balon dialog. Siluet dibaca sekilas: Nara berjas kuning hujan, Pip putih.
(function () {
  'use strict';
  var SC = window.LAMPU_SCENE;

  // ---- Nara: berdiri di depan pintu, jas hujan kuning, lentera kecil di tangan ----
  function drawNara(ctx, t, G) {
    var S = G.state;
    var x = 1108, ground = 660;
    var sway = Math.sin(t * 0.0011) * 2;
    var bob = Math.sin(t * 0.0022) * 1.5;

    ctx.save();
    ctx.translate(x + sway, ground + bob);

    // Bayangan
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    SC.ellipse(ctx, 0, 2, 34, 7);

    // Kaki / sepatu bot
    ctx.fillStyle = '#2e2620';
    SC.rr(ctx, -16, -26, 13, 26, 4); ctx.fill();
    SC.rr(ctx, 4, -26, 13, 26, 4); ctx.fill();

    // Jas hujan kuning
    ctx.fillStyle = '#d8a92c';
    SC.poly(ctx, [[-24, -30], [24, -30], [30, -104], [16, -108], [-16, -108], [-30, -104]]);
    ctx.fill();
    ctx.fillStyle = '#b8891f';
    SC.poly(ctx, [[8, -30], [24, -30], [30, -104], [20, -106]]);
    ctx.fill();
    // Kancing + ikat pinggang
    ctx.fillStyle = '#6a4a12';
    SC.ellipse(ctx, 0, -58, 3, 3);
    SC.ellipse(ctx, 0, -78, 3, 3);
    ctx.fillRect(-24, -40, 48, 5);

    // Lengan: satu memegang lentera kecil
    ctx.strokeStyle = '#d8a92c';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, -96); ctx.lineTo(-40, -66); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -96); ctx.lineTo(38, -70); ctx.stroke();

    // Lentera kecil (menyala redup)
    ctx.fillStyle = '#3a3226';
    SC.rr(ctx, 30, -78, 18, 22, 3); ctx.fill();
    var lg = ctx.createRadialGradient(39, -67, 2, 39, -67, 22);
    lg.addColorStop(0, 'rgba(255,210,120,0.9)');
    lg.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(14, -92, 50, 50);
    ctx.fillStyle = '#ffe9a8';
    SC.ellipse(ctx, 39, -67, 6, 8);

    // Kepala + topi hujan
    ctx.fillStyle = '#e8b98a';
    SC.ellipse(ctx, 0, -124, 13, 14);
    ctx.fillStyle = '#3a2a1a';
    SC.ellipse(ctx, -6, -126, 2.5, 3);
    SC.ellipse(ctx, 6, -126, 2.5, 3);
    ctx.strokeStyle = '#7a4a2a';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -118, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // Topi sou'wester kuning
    ctx.fillStyle = '#c9971f';
    SC.poly(ctx, [[-20, -132], [20, -132], [14, -148], [-14, -148]]);
    ctx.fill();
    SC.ellipse(ctx, 0, -132, 22, 6);

    // Rambut gelap keluar dari bawah topi
    ctx.fillStyle = '#2e2018';
    SC.ellipse(ctx, -13, -132, 4, 8);
    ctx.restore();

    // Label nama kecil di atas kepala saat hover (digambar game.js via hotspot)
    if (S.hover === 'nara') {
      SC.text(ctx, 'Nara — Penjaga Mercusuar', x, ground - 168, 'bold 14px system-ui', '#ffe9a8', 'center');
    }
  }

  // ---- Pip: camar putih bertengger di tiang, kadang mengepak ----
  function drawPip(ctx, t, G) {
    var S = G.state;
    var x = 411, y = 522;
    var flap = 0;
    // Kepakan sesekali (tiap ~6 detik, 1 detik mengepak)
    var cyc = (t / 1000) % 6;
    if (cyc > 5) flap = Math.sin((cyc - 5) * Math.PI * 3) * 14;

    ctx.save();
    ctx.translate(x, y);
    // Ekor
    ctx.fillStyle = '#c8ccd4';
    SC.poly(ctx, [[-14, 4], [-26, 12], [-12, 12]]);
    ctx.fill();
    // Badan putih
    ctx.fillStyle = '#f2f4f6';
    SC.ellipse(ctx, 0, 0, 16, 12);
    // Sayap (naik saat mengepak)
    ctx.fillStyle = '#d4d8de';
    ctx.save();
    ctx.translate(-2, -4);
    ctx.rotate(-0.5 - flap * 0.03);
    SC.ellipse(ctx, -6, -6, 14, 5);
    ctx.restore();
    // Kepala + paruh kuning
    ctx.fillStyle = '#f2f4f6';
    SC.ellipse(ctx, 12, -12, 9, 8);
    ctx.fillStyle = '#e8a92c';
    SC.poly(ctx, [[19, -14], [28, -11], [19, -9]]);
    ctx.fill();
    ctx.fillStyle = '#1e1c24';
    SC.ellipse(ctx, 14, -14, 2, 2);
    // Kaki oranye di tiang
    ctx.strokeStyle = '#d87828';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, 10); ctx.lineTo(-4, 14); ctx.moveTo(4, 10); ctx.lineTo(4, 14); ctx.stroke();
    ctx.restore();

    if (S.hover === 'pip') {
      SC.text(ctx, 'Pip — si camar', x, y - 44, 'bold 14px system-ui', '#ffe9a8', 'center');
    }
  }

  // ---- balon dialog di atas adegan ----
  function drawBubble(ctx, G) {
    var d = G.dialogue.current;
    if (!d) return;
    var x = 36, y = 24, w = 640, h = 92;
    ctx.save();
    // Bayangan + badan balon
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    SC.rr(ctx, x + 4, y + 5, w, h, 14); ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    SC.rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 2.5;
    SC.rr(ctx, x, y, w, h, 14); ctx.stroke();
    // Ekor balon mengarah ke pembicara
    ctx.fillStyle = '#fdf6e3';
    var tx = d.speaker === 'Pip' ? 420 : 700;
    SC.poly(ctx, [[tx, y + h - 2], [tx + 26, y + h - 2], [tx + 10, y + h + 22]]);
    ctx.fill();
    // Nama pembicara
    SC.text(ctx, d.speaker === 'Pip' ? 'PIP  ·  si camar' : 'NARA  ·  penjaga mercusuar',
      x + 20, y + 28, 'bold 13px system-ui', '#a83c34', 'left');
    // Teks (bungkus manual dua baris)
    ctx.fillStyle = '#2e2620';
    ctx.font = '16px system-ui';
    var lines = wrap(ctx, d.text, w - 40);
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x + 20, y + 54 + i * 22);
    }
    // Petunjuk lanjut
    SC.text(ctx, 'klik untuk lanjut ▸', x + w - 118, y + h - 10, '12px system-ui', '#8a7a5a', 'left');
    ctx.restore();
  }

  function wrap(ctx, s, maxW) {
    var words = s.split(' ');
    var lines = [''];
    var li = 0;
    for (var i = 0; i < words.length; i++) {
      var test = lines[li] === '' ? words[i] : lines[li] + ' ' + words[i];
      if (ctx.measureText(test).width > maxW && lines[li] !== '') {
        lines.push(words[i]);
        li++;
      } else {
        lines[li] = test;
      }
    }
    return lines;
  }

  window.LAMPU_CHAR = { drawNara: drawNara, drawPip: drawPip, drawBubble: drawBubble };
})();
