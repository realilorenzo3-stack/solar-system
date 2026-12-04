/* scene-core.js — existing #scene canvas inside #scene-wrap; shared state + layers. */
(function () {
  var canvas = null, ctx = null, parentEl = null, rafId = null;
  var cssW = 0, cssH = 0, dpr = 1, lastTime = null;

  function designHalf() { return (window.SOLAR_DATA && window.SOLAR_DATA.DESIGN_HALF) || 620; }
  function sunRadius() { return (window.SOLAR_DATA && window.SOLAR_DATA.SUN_R) || 46; }

  function resize() {
    if (!canvas || !parentEl) return;
    var rect = parentEl.getBoundingClientRect();
    cssW = Math.max(1, rect.width); cssH = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
  }

  function designScale() { return (Math.min(cssW, cssH) / 2 - 18) / designHalf(); }

  function drawSun() {
    var R = sunRadius();
    var glow = ctx.createRadialGradient(0, 0, R * 0.4, 0, 0, R * 2.2);
    glow.addColorStop(0, 'rgba(255,214,90,0.55)');
    glow.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, R * 2.2, 0, Math.PI * 2); ctx.fill();
    var sun = ctx.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R);
    sun.addColorStop(0, '#fff6c8'); sun.addColorStop(0.55, '#ffd34d'); sun.addColorStop(1, '#ff9d2e');
    ctx.fillStyle = sun;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
  }

  function draw() {
    if (!ctx || !parentEl) return;
    var state = window.Scene.state;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, cssW, cssH);

    var scala = designScale() * state.zoom;
    var cx = cssW / 2 + state.panX, cy = cssH / 2 + state.panY;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scala, scala);

    drawSun();
    var layers = window.Scene.layers || [];
    for (var i = 0; i < layers.length; i++) { try { layers[i](ctx, state); } catch (e) {} }
    ctx.restore();

    window.Scene.view = { cx: cx, cy: cy, scale: scala };
  }

  function loop(now) {
    var state = window.Scene.state;
    if (lastTime == null) lastTime = now;
    var dt = Math.min((now - lastTime) / 1000, 0.1); // seconds, clamped
    lastTime = now;
    if (!state.paused) state.time += dt * state.speed;
    draw();
    rafId = requestAnimationFrame(loop);
  }

  window.Scene = {
    init: init, canvas: null, ctx: null,
    state: { time: 0, speed: 1, paused: false, labels: true, zoom: 1, panX: 0, panY: 0, selected: -1 },
    layers: [], view: { cx: 0, cy: 0, scale: 1 }
  };

  function init() {
    if (canvas) return; // already initialized — avoid double loop/listeners
    canvas = document.getElementById('scene');
    parentEl = canvas && canvas.parentElement ? canvas.parentElement : null;
    if (!canvas || !parentEl) return;
    ctx = canvas.getContext('2d');
    window.Scene.canvas = canvas;
    window.Scene.ctx = ctx;
    resize();
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(loop);
  }
})();
