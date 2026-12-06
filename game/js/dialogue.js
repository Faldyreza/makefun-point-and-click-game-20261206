// dialogue.js — antrean dialog + ingatan NPC: Pip dan Nara merespons berbeda
// tergantung apa yang sudah terjadi (kunci ditemukan, peti dibuka, lampu menyala).
(function () {
  'use strict';

  var queue = [];
  var current = null;
  var shownAt = 0;
  var MIN_SHOW_MS = 1400;

  function say(speaker, text) {
    queue.push({ speaker: speaker, text: text });
    pump();
  }

  function pump() {
    if (current) return;
    if (queue.length === 0) return;
    current = queue.shift();
    shownAt = Date.now();
  }

  // Klik saat balon tampil: lanjut ke baris berikut (atau tutup bila antrean habis).
  function advance() {
    if (!current) return false;
    if (Date.now() - shownAt < MIN_SHOW_MS) return true; // tahan klik ganda
    current = null;
    pump();
    return true;
  }

  function clear() {
    queue = [];
    current = null;
  }

  function isShowing() { return !!current; }

  // ---- baris dialog per situasi (NPC mengingat apa yang sudah dilakukan) ----
  function naraIntro(G) {
    var S = G.state;
    if (S.lampLit) {
      say('Nara', 'Lihat! Sorot lampu kita menyapu ombak — Senja Bahari pasti melihatnya.');
    } else if (S.lampFilled) {
      say('Nara', 'Minyak sudah masuk. Sekarang nyalakan dengan korek itu — cepat, kapalnya dekat!');
    } else if (S.hasMatches) {
      say('Nara', 'Korek itu dari peti ayahku. Isi dulu lampu di atas sana dengan minyak.');
    } else if (S.chestOpen) {
      say('Nara', 'Peti terbuka! Ambil korek di dalamnya.');
    } else if (S.hasKey) {
      say('Nara', 'Kunci kuningan itu membuka peti kayu di bawah jendela. Di dalamnya ada korek.');
    } else if (S.chartRevealed) {
      say('Nara', 'Itu dia! Kunci kuningan di balik peta laut. Ambil!');
    } else if (S.hasOil) {
      say('Nara', 'Kaleng minyak sudah di tangan. Sekarang cari kunci peti — mungkin di balik peta laut itu.');
    } else {
      say('Nara', 'Badai makin dekat... lampu harus menyala sebelum kapal Senja Bahari tiba.');
    }
  }

  function pipTalk(G) {
    var S = G.state;
    if (S.lampLit) {
      say('Pip', 'Kraa! Kapalnya berbelok ke arah kita! Kau berhasil, Nara!');
    } else if (S.hasMatches) {
      say('Pip', 'Kraa! Korek itu kecil tapi berani. Nyalakan lampunya, Nara!');
    } else if (S.hasKey) {
      say('Pip', 'Kraa! Kunci mengilap! Peti kayu itu sudah menunggu dibuka.');
    } else if (S.chartRevealed) {
      say('Pip', 'Kraa! Aku yang melihat kilauannya di balik peta! Ambil cepat!');
    } else if (S.hasOil) {
      say('Pip', 'Kraa! Minyak sudah ada. Kunci peti? Coba lihat di balik peta laut di dinding!');
    } else {
      say('Pip', 'Kraa! Badai datang dari timur, Nara. Lampu harus menyala sebelum tengah malam!');
    }
  }

  function doorTalk(G) {
    var S = G.state;
    if (S.doorOpen) {
      say('Nara', 'Pintu sudah terbuka. Tangga menuju ruang lampu ada di dalam.');
    } else if (S.hasKey) {
      say('Nara', 'Kunci kuningan itu... pas! Gembok terbuka. Ini kunci utama mercusuar — pasti juga membuka peti kayu itu.');
      G.state.doorOpen = true;
    } else {
      say('Nara', 'Pintu mercusuar terkunci. Kuncinya pasti di sekitar sini... tunggu, ada yang berkilau di balik peta laut itu!');
      G.state.chartRevealed = true;
    }
  }

  function lampTalk(G) {
    var S = G.state;
    if (S.lampLit) {
      say('Nara', 'Lampu menyala terang! Senja Bahari aman.');
    } else if (S.lampFilled) {
      say('Nara', 'Lampunya sudah terisi minyak. Butuh api — pakai korek dari peti itu.');
    } else if (!S.doorOpen) {
      say('Nara', 'Lampunya jauh di atas sana. Masuk dulu lewat pintu mercusuar.');
    } else {
      say('Nara', 'Ruang lampu kosong melompong — tangki minyaknya kering. Isi dengan kaleng minyak itu.');
    }
  }

  window.LAMPU_DIALOGUE = {
    say: say, advance: advance, clear: clear, isShowing: isShowing,
    naraIntro: naraIntro, pipTalk: pipTalk, doorTalk: doorTalk, lampTalk: lampTalk,
    get current() { return current; },
  };
})();
