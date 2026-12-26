/* Vertex network background — fatihcil.com
   Siyah zemin üzerinde tema turuncusu (#dd9933) noktalar ve
   yakınlık bazlı bağlantı çizgileri. Bağımsız, kütüphanesiz. */
(function () {
  "use strict";

  var ACCENT = { r: 221, g: 153, b: 51 }; // #dd9933 — tema vurgu rengi
  var LINK_DIST = 150;
  var SPEED = 0.35;
  var DOT_MIN = 1.2;
  var DOT_MAX = 2.4;

  var canvas = document.getElementById("vertex-bg");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0;
  var dots = [];
  var reduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function densityCount() {
    // ekran alanına göre nokta sayısı (mobilde daha az)
    return Math.max(28, Math.min(90, Math.round((W * H) / 22000)));
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = densityCount();
    while (dots.length < n) dots.push(newDot(true));
    dots.length = n;
  }

  function newDot(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : (Math.random() < 0.5 ? -4 : H + 4),
      vx: (Math.random() - 0.5) * SPEED * 2,
      vy: (Math.random() - 0.5) * SPEED * 2,
      r: DOT_MIN + Math.random() * (DOT_MAX - DOT_MIN),
    };
  }

  function step() {
    ctx.clearRect(0, 0, W, H);
    var i, j, d, a, dx, dy, dist;
    for (i = 0; i < dots.length; i++) {
      d = dots[i];
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < -10) d.x = W + 10; else if (d.x > W + 10) d.x = -10;
      if (d.y < -10) d.y = H + 10; else if (d.y > H + 10) d.y = -10;
    }
    ctx.lineWidth = 1;
    for (i = 0; i < dots.length - 1; i++) {
      for (j = i + 1; j < dots.length; j++) {
        dx = dots[i].x - dots[j].x;
        dy = dots[i].y - dots[j].y;
        if (Math.abs(dx) > LINK_DIST || Math.abs(dy) > LINK_DIST) continue;
        dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > LINK_DIST) continue;
        a = (1 - dist / LINK_DIST) * 0.22;
        ctx.strokeStyle =
          "rgba(" + ACCENT.r + "," + ACCENT.g + "," + ACCENT.b + "," + a.toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(dots[i].x, dots[i].y);
        ctx.lineTo(dots[j].x, dots[j].y);
        ctx.stroke();
      }
    }
    for (i = 0; i < dots.length; i++) {
      d = dots[i];
      ctx.fillStyle = "rgba(" + ACCENT.r + "," + ACCENT.g + "," + ACCENT.b + ",0.75)";
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  var raf;
  function loop() {
    step();
    raf = window.requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize);
  resize();
  if (reduced) {
    step(); // hareket azaltma tercihinde tek statik kare
  } else {
    loop();
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
      } else {
        loop();
      }
    });
  }
})();
