// scene.js — lukis adegan "LAMPU MERCUSUAR": langit senja badai, laut, tebing,
// mercusuar, hujan, kapal di kejauhan. Semua art prosedural, digambar dari kode.
// Satu-satunya yang dibaca file ini: state permainan (G) untuk elemen yang berubah.
(function () {
  'use strict';

  // ---- helpers gambar ----
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function poly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }
  function text(ctx, s, x, y, font, color, align) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(s, x, y);
  }

  // Hujan rintik: posisi pseudo-acak yang stabil dari indeks + waktu.
  var RAIN = [];
  for (var i = 0; i < 130; i++) {
    RAIN.push({ x: (i * 97.31) % 1280, y: (i * 57.77) % 720, l: 14 + (i % 5) * 4, s: 420 + (i % 7) * 60 });
  }

  // ---- langit senja badai ----
  function drawSky(ctx, t, G) {
    var g = ctx.createLinearGradient(0, 0, 0, 430);
    if (G.state.lampLit) {
      g.addColorStop(0, '#1c2340'); g.addColorStop(0.45, '#4a3560');
      g.addColorStop(0.75, '#a35a3d'); g.addColorStop(1, '#e08a4e');
    } else {
      g.addColorStop(0, '#232c4a'); g.addColorStop(0.45, '#5a4066');
      g.addColorStop(0.75, '#b06a44'); g.addColorStop(1, '#e89a58');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 430);

    // Matahari senja yang tenggelam di balik awan
    var sun = ctx.createRadialGradient(330, 330, 8, 330, 330, 130);
    sun.addColorStop(0, 'rgba(255,214,140,0.95)');
    sun.addColorStop(0.4, 'rgba(255,160,80,0.55)');
    sun.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(180, 180, 300, 300);

    // Awan badai berlapis, bergeser pelan
    var clouds = [
      { x: 120, y: 90, w: 420, c: 'rgba(58,52,84,0.85)' },
      { x: 620, y: 55, w: 500, c: 'rgba(48,44,74,0.9)' },
      { x: 950, y: 130, w: 380, c: 'rgba(70,58,88,0.8)' },
      { x: 380, y: 180, w: 460, c: 'rgba(84,62,88,0.55)' },
    ];
    for (var i = 0; i < clouds.length; i++) {
      var c = clouds[i];
      var drift = Math.sin(t * 0.00002 + i * 2.1) * 18;
      ctx.fillStyle = c.c;
      ellipse(ctx, c.x + drift, c.y, c.w * 0.5, 26);
      ellipse(ctx, c.x + drift + c.w * 0.28, c.y + 14, c.w * 0.34, 22);
      ellipse(ctx, c.x + drift - c.w * 0.3, c.y + 16, c.w * 0.3, 20);
    }

    // Camar jauh di langit
    ctx.strokeStyle = 'rgba(30,28,44,0.8)';
    ctx.lineWidth = 2.5;
    for (var j = 0; j < 4; j++) {
      var bx = 520 + j * 90 + Math.sin(t * 0.0004 + j) * 12;
      var by = 120 + j * 26 + Math.cos(t * 0.0005 + j * 2) * 6;
      var flap = Math.sin(t * 0.006 + j * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 12, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 6, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 6, bx + 12, by + flap);
      ctx.stroke();
    }
  }

  // ---- laut bergelombang + kapal Senja Bahari ----
  function drawSea(ctx, t, G) {
    var g = ctx.createLinearGradient(0, 400, 0, 660);
    g.addColorStop(0, '#c97a4e');
    g.addColorStop(0.25, '#5a4a6e');
    g.addColorStop(0.6, '#2c3a5e');
    g.addColorStop(1, '#1a2440');
    ctx.fillStyle = g;
    ctx.fillRect(0, 400, 1280, 260);

    // Kilau senja di air
    ctx.fillStyle = 'rgba(255,170,90,0.16)';
    for (var i = 0; i < 9; i++) {
      var w = 60 + (i % 3) * 50;
      ctx.fillRect(240 + i * 26, 408 + i * 26, w, 3);
    }

    // Ombak: garis-garis putih bergerak
    ctx.strokeStyle = 'rgba(220,230,245,0.35)';
    ctx.lineWidth = 2;
    for (var r = 0; r < 7; r++) {
      var y = 440 + r * 32;
      ctx.beginPath();
      for (var x = 0; x <= 1280; x += 16) {
        var yy = y + Math.sin(x * 0.018 + t * 0.0016 + r * 1.9) * 5;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }

    // Kapal "Senja Bahari" di kejauhan — mendekat saat lampu menyala
    var shipX = G.state.lampLit ? 210 : 150;
    var bob = Math.sin(t * 0.0012) * 3;
    ctx.save();
    ctx.translate(shipX, 448 + bob);
    ctx.fillStyle = '#2a2118';
    poly(ctx, [[-58, 0], [58, 0], [44, 16], [-46, 16]]);
    ctx.fill();
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(-8, -42, 6, 44);
    ctx.fillStyle = '#e8d8b0';
    poly(ctx, [[0, -42], [0, -12], [30, -12]]);
    ctx.fill();
    ctx.fillStyle = G.state.lampLit ? '#ffd98a' : '#5a4a34';
    ctx.fillRect(-34, -8, 10, 8);
    ctx.fillRect(-18, -8, 10, 8);
    ctx.restore();

    // Sorot lampu menyapu laut saat menyala
    if (G.state.lampLit) {
      var ang = -0.5 + Math.sin(t * 0.00035) * 0.55;
      var lx = 980, ly = 165;
      ctx.save();
      ctx.globalAlpha = 0.20;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.cos(ang) * 900, ly + Math.sin(ang) * 900 + 260);
      ctx.lineTo(lx + Math.cos(ang + 0.22) * 900, ly + Math.sin(ang + 0.22) * 900 + 260);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Pantulan sorot di air
      ctx.fillStyle = 'rgba(255,220,140,0.25)';
      ctx.fillRect(180, 470, 260, 4);
      ctx.fillRect(220, 486, 180, 3);
    }
  }

  // ---- tebing & tanah ----
  function drawCliff(ctx, t, G) {
    // Tebing kiri
    var g = ctx.createLinearGradient(0, 380, 0, 660);
    g.addColorStop(0, '#4a3a4a'); g.addColorStop(0.5, '#3a2f3e'); g.addColorStop(1, '#241f2c');
    ctx.fillStyle = g;
    poly(ctx, [[0, 400], [300, 430], [420, 480], [520, 560], [560, 660], [0, 660]]);
    ctx.fill();
    // Rumput & batu di tebing
    ctx.fillStyle = '#5d5a3a';
    for (var i = 0; i < 14; i++) {
      var gx = 20 + (i * 37) % 480;
      var gy = 470 + (i * 53) % 170;
      ctx.beginPath();
      ctx.moveTo(gx, gy); ctx.lineTo(gx + 5, gy - 12); ctx.lineTo(gx + 10, gy);
      ctx.fill();
    }
    ctx.fillStyle = '#5c5260';
    ellipse(ctx, 120, 560, 26, 14);
    ellipse(ctx, 260, 610, 34, 16);
    ellipse(ctx, 420, 600, 20, 11);

    // Tanah depan mercusuar (jalur batu)
    var tg = ctx.createLinearGradient(0, 560, 0, 660);
    tg.addColorStop(0, '#54443a'); tg.addColorStop(1, '#33291f');
    ctx.fillStyle = tg;
    ctx.fillRect(520, 560, 760, 100);
    ctx.fillStyle = '#6a5a48';
    for (var j = 0; j < 10; j++) {
      ellipse(ctx, 560 + j * 72, 600 + (j % 3) * 18, 26, 9);
    }
  }

  // ---- mercusuar ----
  function drawLighthouse(ctx, t, G) {
    var S = G.state;
    // Menara bergaris merah-putih
    ctx.fillStyle = '#e8ddc8';
    poly(ctx, [[908, 560], [1062, 560], [1044, 210], [926, 210]]);
    ctx.fill();
    ctx.fillStyle = '#a83c34';
    poly(ctx, [[918, 470], [1052, 470], [1048, 400], [922, 400]]);
    ctx.fill();
    ctx.fillStyle = '#a83c34';
    poly(ctx, [[928, 320], [1042, 320], [1038, 255], [932, 255]]);
    ctx.fill();
    // Bayangan sisi kanan menara
    ctx.fillStyle = 'rgba(60,40,50,0.25)';
    poly(ctx, [[1010, 560], [1062, 560], [1044, 210], [1004, 210]]);
    ctx.fill();
    // Galeri + atap lampu
    ctx.fillStyle = '#2e2a33';
    ctx.fillRect(888, 196, 194, 16);
    ctx.fillStyle = '#1e1c24';
    poly(ctx, [[884, 196], [1098, 196], [1062, 128], [920, 128]]);
    ctx.fill();
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(972, 112, 38, 18);
    // Ruang lampu
    ctx.fillStyle = '#22202c';
    ctx.fillRect(922, 132, 138, 64);
    if (S.lampLit) {
      var glow = ctx.createRadialGradient(991, 164, 4, 991, 164, 90);
      glow.addColorStop(0, 'rgba(255,226,140,0.95)');
      glow.addColorStop(0.35, 'rgba(255,200,90,0.5)');
      glow.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(880, 50, 230, 230);
      ctx.fillStyle = '#ffe9a8';
      ellipse(ctx, 991, 164, 26, 20);
      ctx.fillStyle = '#fff6cf';
      ellipse(ctx, 991, 164, 14, 11);
    } else {
      ctx.fillStyle = S.lampFilled ? '#8a7a4a' : '#4a4438';
      ellipse(ctx, 991, 164, 24, 18);
      ctx.strokeStyle = 'rgba(200,190,160,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(936, 132); ctx.lineTo(936, 196); ctx.moveTo(1046, 132); ctx.lineTo(1046, 196); ctx.stroke();
    }
    // Jendela bundar di menara
    ctx.fillStyle = '#2b2530';
    ellipse(ctx, 985, 440, 15, 15);
    ctx.fillStyle = S.lampLit ? '#ffd98a' : '#6a5a42';
    ellipse(ctx, 985, 440, 10, 10);

    // Peta laut berbingkai di dinding (kunci tersembunyi di baliknya)
    ctx.fillStyle = '#6a4a2a';
    ctx.fillRect(1086, 428, 66, 52);
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(1091, 433, 56, 42);
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(1096, 470); ctx.quadraticCurveTo(1112, 448, 1130, 462);
    ctx.moveTo(1100, 440); ctx.lineTo(1140, 470);
    ctx.stroke();
    ctx.fillStyle = '#a83c34';
    ellipse(ctx, 1132, 442, 3, 3);
    text(ctx, 'X', 1128, 446, 'bold 9px system-ui', '#a83c34', 'left');
    if (S.chartRevealed && !S.hasKey) {
      // Kunci kuningan berkilau di balik peta yang terangkat
      var glint = 0.6 + Math.sin(t * 0.006) * 0.4;
      ctx.fillStyle = 'rgba(255,214,110,' + glint.toFixed(2) + ')';
      ellipse(ctx, 1119, 486, 16, 6);
      drawKey(ctx, 1112, 474, 1);
    }

    // Pintu + gembok
    ctx.fillStyle = '#4a3220';
    rr(ctx, 922, 512, 74, 148, 10);
    ctx.fill();
    ctx.fillStyle = '#5d4128';
    rr(ctx, 928, 518, 62, 142, 8);
    ctx.fill();
    ctx.strokeStyle = '#33241a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(959, 518); ctx.lineTo(959, 660); ctx.stroke();
    ctx.fillStyle = '#c9a24a';
    ellipse(ctx, 984, 590, 5, 5);
    if (!S.doorOpen) {
      // Gembok kuningan
      ctx.strokeStyle = '#d8b45a';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(959, 556, 12, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#d8b45a';
      rr(ctx, 945, 556, 28, 22, 4);
      ctx.fill();
      ctx.fillStyle = '#4a3220';
      ellipse(ctx, 959, 566, 3, 4);
    } else {
      // Pintu terbuka: gelap di dalam + cahaya hangat
      ctx.fillStyle = '#14101a';
      rr(ctx, 928, 518, 62, 142, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,190,110,0.35)';
      rr(ctx, 928, 518, 62, 142, 8);
      ctx.fill();
      ctx.fillStyle = '#5d4128';
      poly(ctx, [[928, 518], [952, 528], [952, 650], [928, 660]]);
      ctx.fill();
    }

    // Tangga batu ke pintu
    ctx.fillStyle = '#6a5a48';
    ctx.fillRect(892, 640, 130, 10);
    ctx.fillRect(902, 650, 110, 10);
  }

  function drawKey(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = '#d8b45a';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, 4); ctx.lineTo(20, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(15, 11); ctx.lineTo(19, 7); ctx.moveTo(18, 14); ctx.lineTo(22, 10); ctx.stroke();
    ctx.restore();
  }

  // ---- peti kayu + kaleng minyak (objek hotspot) ----
  function drawChestAndOil(ctx, t, G) {
    var S = G.state;
    // Peti kayu tua di bawah jendela bundar
    ctx.fillStyle = '#5d3f22';
    rr(ctx, 640, 606, 128, 54, 6);
    ctx.fill();
    ctx.fillStyle = '#6e4c2a';
    rr(ctx, 640, 606, 128, 20, 6);
    ctx.fill();
    ctx.strokeStyle = '#3a2712';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(672, 606); ctx.lineTo(672, 660); ctx.moveTo(736, 606); ctx.lineTo(736, 660); ctx.stroke();
    ctx.fillStyle = '#8a8a7a';
    ctx.fillRect(700, 612, 8, 48);
    if (S.chestOpen) {
      // Tutup terbuka, korek api berkilau di dalam
      ctx.fillStyle = '#7a5632';
      poly(ctx, [[640, 606], [640, 566], [768, 566], [768, 606]]);
      ctx.fill();
      ctx.fillStyle = '#3a2712';
      ctx.fillRect(688, 592, 32, 14);
      if (!S.hasMatches) {
        var gl = 0.6 + Math.sin(t * 0.006) * 0.4;
        ctx.fillStyle = 'rgba(255,214,110,' + gl.toFixed(2) + ')';
        ellipse(ctx, 704, 596, 18, 5);
        ctx.strokeStyle = '#c94a3a';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(694, 588); ctx.lineTo(714, 600); ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#c9a24a';
      rr(ctx, 696, 620, 16, 14, 3);
      ctx.fill();
      ctx.fillStyle = '#4a3220';
      ellipse(ctx, 704, 627, 2.5, 3);
    }

    // Kaleng minyak di samping tangga (hilang saat diambil)
    if (!S.hasOil) {
      ctx.fillStyle = '#7a7a72';
      rr(ctx, 838, 622, 34, 38, 5);
      ctx.fill();
      ctx.fillStyle = '#8f8f86';
      rr(ctx, 838, 622, 34, 12, 5);
      ctx.fill();
      ctx.strokeStyle = '#5a5a52';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(872, 628); ctx.quadraticCurveTo(888, 630, 884, 646); ctx.stroke();
      ctx.fillStyle = '#c9a24a';
      ellipse(ctx, 852, 620, 5, 4);
    }
  }

  // ---- hujan ----
  function drawRain(ctx, t) {
    ctx.strokeStyle = 'rgba(200,215,240,0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (var i = 0; i < RAIN.length; i++) {
      var r = RAIN[i];
      var y = (r.y + t * r.s / 1000) % 720;
      var x = r.x + y * 0.12;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y + r.l);
    }
    ctx.stroke();
  }

  // ---- tiang camar Pip ----
  function drawPost(ctx) {
    ctx.fillStyle = '#4a3626';
    ctx.fillRect(404, 540, 14, 120);
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(392, 532, 38, 10);
  }

  window.LAMPU_SCENE = {
    drawSky: drawSky, drawSea: drawSea, drawCliff: drawCliff,
    drawLighthouse: drawLighthouse, drawChestAndOil: drawChestAndOil,
    drawRain: drawRain, drawPost: drawPost,
    drawKey: drawKey, rr: rr, ellipse: ellipse, poly: poly, text: text,
  };
})();
