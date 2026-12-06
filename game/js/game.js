// game.js — mesin permainan "LAMPU MERCUSUAR": state machine, input mouse +
// keyboard, loop gambar, logika menang, dan preset ?shot= untuk screenshot.
// Rantai puzzle: minyak → kunci (balik peta) → buka pintu & peti → korek →
// isi lampu → nyalakan lampu → MENANG.
(function () {
  'use strict';

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var G = {
    canvas: canvas,
    state: freshState(),
    mouse: { x: 0, y: 0, inside: false },
    audioMuted: false,
    dialogue: window.LAMPU_DIALOGUE,
  };
  window.LAMPU_GAME_STATE = G; // untuk pengujian otomatis (playtest)

  function freshState() {
    return {
      hasOil: false, hasKey: false, chartRevealed: false,
      doorOpen: false, chestOpen: false, hasMatches: false,
      lampFilled: false, lampLit: false, won: false,
      selected: null, hover: null, hoverSpot: null,
      winAt: 0,
    };
  }

  // ---- kombinasi objek + hotspot ----
  function useOnChest(G) {
    var S = G.state;
    if (S.chestOpen) {
      if (!S.hasMatches) {
        S.hasMatches = true;
        window.LAMPU_INVENTORY.add('matches');
        window.LAMPU_DIALOGUE.say('Nara', 'Korek api! Masih kering di dalam peti. Sekarang isi lampu dengan minyak, lalu nyalakan.');
        window.LAMPU_AUDIO.chime();
      } else {
        window.LAMPU_DIALOGUE.say('Nara', 'Peti sudah kosong — koreknya sudah di tanganku.');
      }
      return;
    }
    if (S.selected === 'key' || S.hasKey) {
      S.chestOpen = true;
      S.selected = null;
      window.LAMPU_AUDIO.unlock();
      window.LAMPU_DIALOGUE.say('Nara', 'Klik! Peti terbuka. Ada korek api di dalamnya — peninggalan ayahku.');
    } else {
      window.LAMPU_AUDIO.thud();
      window.LAMPU_DIALOGUE.say('Nara', 'Peti kayu tua ini terkunci. Butuh kunci kuningan.');
    }
  }

  function useOnLamp(G) {
    var S = G.state;
    if (S.lampLit) {
      window.LAMPU_DIALOGUE.lampTalk(G);
      return;
    }
    if (!S.doorOpen) {
      window.LAMPU_DIALOGUE.lampTalk(G);
      return;
    }
    if (!S.lampFilled) {
      if (S.selected === 'oil' || S.hasOil) {
        S.lampFilled = true;
        S.selected = null;
        window.LAMPU_AUDIO.thud();
        window.LAMPU_DIALOGUE.say('Nara', 'Minyak mengalir ke tangki lampu... penuh! Sekarang apinya — pakai korek itu.');
      } else {
        window.LAMPU_DIALOGUE.lampTalk(G);
      }
      return;
    }
    // Sudah terisi: butuh korek
    if (S.selected === 'matches' || S.hasMatches) {
      S.lampLit = true;
      S.won = true;
      S.winAt = Date.now();
      S.selected = null;
      window.LAMPU_AUDIO.flame();
      window.LAMPU_DIALOGUE.clear();
      window.LAMPU_DIALOGUE.say('Nara', 'MENYALA! Sorot lampu menyapu ombak — Senja Bahari melihat kita!');
    } else {
      window.LAMPU_DIALOGUE.lampTalk(G);
    }
  }

  // ---- input ----
  function toGame(e) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }

  canvas.addEventListener('mousemove', function (e) {
    var p = toGame(e);
    G.mouse.x = p.x; G.mouse.y = p.y; G.mouse.inside = true;
    var h = window.LAMPU_HOTSPOTS.at(G, p.x, p.y);
    G.state.hoverSpot = h;
    G.state.hover = h ? h.id : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  });
  canvas.addEventListener('mouseleave', function () {
    G.mouse.inside = false;
    G.state.hoverSpot = null;
    G.state.hover = null;
  });

  canvas.addEventListener('click', function (e) {
    window.LAMPU_AUDIO.ensure();
    window.LAMPU_AUDIO.startAmbient();
    var p = toGame(e);
    // Balon dialog aktif: klik apa pun melanjutkan dialog dulu.
    if (window.LAMPU_DIALOGUE.isShowing()) {
      window.LAMPU_DIALOGUE.advance();
      return;
    }
    // Layar menang: tombol Main lagi.
    if (G.state.won) {
      if (p.x >= 540 && p.x <= 740 && p.y >= 470 && p.y <= 522) restart();
      return;
    }
    // Strip tas (termasuk tombol suara).
    if (window.LAMPU_INVENTORY.clickAt(G, p.x, p.y)) return;
    // Hotspot.
    var h = window.LAMPU_HOTSPOTS.at(G, p.x, p.y);
    if (h) {
      window.LAMPU_AUDIO.tick();
      h.onClick(G);
      return;
    }
    // Klik kosong: Nara berkomentar ringan (sekali-sekali).
    if (Math.random() < 0.4) {
      window.LAMPU_DIALOGUE.say('Nara', 'Hanya batu dan ombak di sana. Fokus ke mercusuar.');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'm' || e.key === 'M') {
      G.audioMuted = !G.audioMuted;
      window.LAMPU_AUDIO.setMuted(G.audioMuted);
    }
    if (e.key === 'Escape') {
      G.state.selected = null;
      window.LAMPU_DIALOGUE.advance();
    }
  });

  function restart() {
    G.state = freshState();
    window.LAMPU_INVENTORY.reset();
    window.LAMPU_DIALOGUE.clear();
    window.LAMPU_DIALOGUE.say('Nara', 'Badai makin dekat... lampu harus menyala sebelum kapal Senja Bahari tiba.');
  }

  // ---- preset ?shot= untuk screenshot (keadaan nyata dari kode game sendiri) ----
  function applyShotPreset() {
    var q = new URLSearchParams(location.search).get('shot');
    if (!q) return;
    var S = G.state;
    if (q === 'cover') {
      // Kaleng minyak BELUM diambil: ketiga hotspot berlabel tetap terlihat,
      // sementara tas sudah berisi kunci + korek (2 objek).
      S.hasKey = true; S.hasMatches = true; S.doorOpen = true; S.chestOpen = true;
      S.chartRevealed = true;
      window.LAMPU_INVENTORY.add('key');
      window.LAMPU_INVENTORY.add('matches');
      window.LAMPU_DIALOGUE.say('Nara', 'Korek itu dari peti ayahku. Isi dulu lampu di atas sana dengan minyak.');
    } else if (q === 'dialogue') {
      S.hasOil = true;
      window.LAMPU_INVENTORY.add('oil');
      window.LAMPU_DIALOGUE.say('Nara', 'Badai makin dekat... lampu harus menyala sebelum kapal Senja Bahari tiba.');
    } else if (q === 'puzzle') {
      S.hasOil = true; S.hasKey = true; S.doorOpen = true; S.chestOpen = true;
      window.LAMPU_INVENTORY.add('oil');
      window.LAMPU_INVENTORY.add('key');
      S.selected = 'key';
      window.LAMPU_DIALOGUE.say('Nara', 'Klik! Peti terbuka. Ada korek api di dalamnya — peninggalan ayahku.');
    } else if (q === 'victory') {
      S.hasOil = true; S.hasKey = true; S.doorOpen = true; S.chestOpen = true;
      S.hasMatches = true; S.lampFilled = true; S.lampLit = true; S.won = true;
      S.winAt = Date.now();
      window.LAMPU_INVENTORY.add('oil');
      window.LAMPU_INVENTORY.add('key');
      window.LAMPU_INVENTORY.add('matches');
      window.LAMPU_DIALOGUE.say('Nara', 'MENYALA! Sorot lampu menyapu ombak — Senja Bahari melihat kita!');
    }
  }

  // ---- loop gambar ----
  var lastGull = 0;
  function frame(t) {
    var SC = window.LAMPU_SCENE;
    // Langit + laut + tebing + mercusuar + objek
    SC.drawSky(ctx, t, G);
    SC.drawSea(ctx, t, G);
    SC.drawCliff(ctx, t, G);
    SC.drawPost(ctx);
    SC.drawChestAndOil(ctx, t, G);
    SC.drawLighthouse(ctx, t, G);
    // Karakter
    window.LAMPU_CHAR.drawPip(ctx, t, G);
    window.LAMPU_CHAR.drawNara(ctx, t, G);
    // Hujan di atas segalanya (kecuali menang: hujan reda)
    if (!G.state.lampLit) SC.drawRain(ctx, t);
    // Hover + label hotspot
    window.LAMPU_HOTSPOTS.drawHover(ctx, t, G);
    window.LAMPU_HOTSPOTS.drawLabels(ctx, t, G);
    // Judul kecil
    SC.text(ctx, 'LAMPU MERCUSUAR', 1262, 36, 'bold 20px system-ui', 'rgba(255,233,168,0.9)', 'right');
    SC.text(ctx, 'malam terakhir sang penjaga', 1262, 58, '13px system-ui', 'rgba(255,233,168,0.65)', 'right');
    // Tas + balon dialog + petunjuk kursor
    window.LAMPU_INVENTORY.drawStrip(ctx, t, G);
    window.LAMPU_CHAR.drawBubble(ctx, G);
    window.LAMPU_HOTSPOTS.drawCursorHint(ctx, G);
    // Layar menang
    if (G.state.won) drawWin(ctx, t);
    // Camar bersuara sesekali
    if (t - lastGull > 14000) {
      lastGull = t;
      window.LAMPU_AUDIO.gull();
    }
    requestAnimationFrame(frame);
  }

  function drawWin(ctx, t) {
    var SC = window.LAMPU_SCENE;
    ctx.save();
    ctx.fillStyle = 'rgba(10,12,24,0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    var pulse = 0.85 + Math.sin(t * 0.003) * 0.15;
    ctx.globalAlpha = pulse;
    SC.text(ctx, 'LAMPU MENYALA!', 640, 250, 'bold 64px system-ui', '#ffe9a8', 'center');
    ctx.globalAlpha = 1;
    SC.text(ctx, 'Kapal Senja Bahari melihat sorotmu dan berbelok ke pelabuhan yang aman.', 640, 300, '20px system-ui', '#f2ead8', 'center');
    SC.text(ctx, 'Nara tersenyum. Pip berputar gembira di langit. Malam ini, pulau ini selamat.', 640, 332, '20px system-ui', '#f2ead8', 'center');
    SC.text(ctx, '— TAMAT —', 640, 380, 'bold 18px system-ui', '#c9a24a', 'center');
    // Tombol Main lagi
    ctx.fillStyle = '#a83c34';
    SC.rr(ctx, 540, 470, 200, 52, 12); ctx.fill();
    ctx.strokeStyle = '#ffd66e';
    ctx.lineWidth = 2;
    SC.rr(ctx, 540, 470, 200, 52, 12); ctx.stroke();
    SC.text(ctx, 'MAIN LAGI', 640, 503, 'bold 20px system-ui', '#fff2d8', 'center');
    ctx.restore();
  }

  // ---- mulai ----
  applyShotPreset();
  if (!new URLSearchParams(location.search).get('shot')) {
    window.LAMPU_DIALOGUE.say('Nara', 'Badai makin dekat... lampu harus menyala sebelum kapal Senja Bahari tiba.');
  }
  requestAnimationFrame(frame);

  window.LAMPU_GAME = { useOnChest: useOnChest, useOnLamp: useOnLamp, restart: restart, G: G };
})();
