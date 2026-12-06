// inventory.js — strip tas di bawah layar: objek yang dibawa, dipilih, dan dipakai.
// Selalu menampilkan minimal dua objek saat cover diambil (kunci + kaleng minyak).
(function () {
  'use strict';
  var SC = window.LAMPU_SCENE;

  var ITEMS = {
    key: { name: 'Kunci Kuningan', desc: 'Kunci utama mercusuar' },
    oil: { name: 'Kaleng Minyak', desc: 'Minyak lampu, masih penuh' },
    matches: { name: 'Korek Api', desc: 'Korek dari peti ayah' },
  };

  var order = []; // urutan perolehan

  function add(id) {
    if (order.indexOf(id) === -1) order.push(id);
  }
  function has(id) { return order.indexOf(id) !== -1; }
  function list() { return order.slice(); }
  function reset() { order = []; }

  // Gambar satu objek di dalam slot.
  function drawItemIcon(ctx, id, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (id === 'key') {
      SC.drawKey(ctx, 0, 0, 1.4);
    } else if (id === 'oil') {
      ctx.fillStyle = '#8f8f86';
      SC.rr(ctx, -13, -14, 26, 28, 4); ctx.fill();
      ctx.fillStyle = '#a9a9a0';
      SC.rr(ctx, -13, -14, 26, 9, 4); ctx.fill();
      ctx.strokeStyle = '#5a5a52';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(13, -8); ctx.quadraticCurveTo(24, -6, 21, 6); ctx.stroke();
      ctx.fillStyle = '#c9a24a';
      SC.ellipse(ctx, -2, -16, 4, 3);
    } else if (id === 'matches') {
      ctx.fillStyle = '#7a4a2a';
      SC.rr(ctx, -12, -14, 24, 28, 3); ctx.fill();
      ctx.fillStyle = '#e8d8b0';
      SC.rr(ctx, -12, -14, 24, 8, 3); ctx.fill();
      ctx.strokeStyle = '#c94a3a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(6, 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(-6, 8); ctx.stroke();
    }
    ctx.restore();
  }

  // Strip tas: bar bawah, slot objek, nama objek terpilih, tombol suara.
  function drawStrip(ctx, t, G) {
    var S = G.state;
    var y = 664;
    ctx.save();
    ctx.fillStyle = 'rgba(16,14,24,0.88)';
    ctx.fillRect(0, y, 1280, 56);
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(0, y, 1280, 2);

    SC.text(ctx, 'TAS', 18, y + 34, 'bold 14px system-ui', '#c9a24a', 'left');

    var sx = 84;
    for (var i = 0; i < order.length; i++) {
      var id = order[i];
      var selected = S.selected === id;
      var bx = sx + i * 78;
      ctx.fillStyle = selected ? 'rgba(255,214,110,0.28)' : 'rgba(255,255,255,0.07)';
      SC.rr(ctx, bx, y + 8, 66, 40, 8); ctx.fill();
      ctx.strokeStyle = selected ? '#ffd66e' : '#6a5a48';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      SC.rr(ctx, bx, y + 8, 66, 40, 8); ctx.stroke();
      drawItemIcon(ctx, id, bx + 20, y + 28, 1);
      SC.text(ctx, ITEMS[id].name, bx + 38, y + 24, '12px system-ui', '#f2ead8', 'left');
      SC.text(ctx, selected ? 'terpilih — klik tempat' : ITEMS[id].desc, bx + 38, y + 39, '10px system-ui', '#9a8a6a', 'left');
    }
    if (order.length === 0) {
      SC.text(ctx, 'Kosong — klik kaleng minyak, peti, dan peta laut untuk mengumpulkan benda.',
        sx, y + 32, '13px system-ui', '#8a7a5a', 'left');
    }

    // Tujuan saat ini (membantu pemain, tanpa menunggu)
    var goal = goalText(S);
    SC.text(ctx, goal, 1280 - 330, y + 34, '13px system-ui', '#ffe9a8', 'left');

    // Tombol suara
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    SC.rr(ctx, 1240, y + 10, 30, 36, 8); ctx.fill();
    SC.text(ctx, G.audioMuted ? '🔇' : '🔊', 1255, y + 34, '16px system-ui', '#f2ead8', 'center');
    ctx.restore();
  }

  function goalText(S) {
    if (S.lampLit) return '✓ Lampu menyala — kapal aman!';
    if (S.lampFilled) return '→ Nyalakan lampu dengan korek api.';
    if (S.hasMatches) return '→ Isi lampu dengan kaleng minyak.';
    if (S.chestOpen) return '→ Ambil korek api di dalam peti.';
    if (S.hasKey) return '→ Buka pintu & peti dengan kunci.';
    if (S.chartRevealed) return '→ Ambil kunci di balik peta laut.';
    if (S.hasOil) return '→ Periksa pintu mercusuar.';
    return '→ Ambil kaleng minyak di samping tangga.';
  }

  // Klik di strip: pilih / batalkan pilihan objek.
  function clickAt(G, mx, my) {
    if (my < 672 || my > 712) return false;
    // Tombol suara
    if (mx >= 1240 && mx <= 1270) {
      G.audioMuted = !G.audioMuted;
      window.LAMPU_AUDIO.setMuted(G.audioMuted);
      return true;
    }
    for (var i = 0; i < order.length; i++) {
      var bx = 84 + i * 78;
      if (mx >= bx && mx <= bx + 66) {
        var id = order[i];
        G.state.selected = (G.state.selected === id) ? null : id;
        window.LAMPU_AUDIO.tick();
        return true;
      }
    }
    return false;
  }

  window.LAMPU_INVENTORY = {
    add: add, has: has, list: list, reset: reset,
    drawStrip: drawStrip, clickAt: clickAt, drawItemIcon: drawItemIcon,
  };
})();
