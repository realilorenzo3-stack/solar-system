/* scene-input.js — mouse/wheel interaction on #scene; click planets + pan/zoom. */
(function () {
  var inited = false;

  function toDesign(e) {
    var canvas = window.Scene && window.Scene.canvas;
    if (!canvas) return null;
    var rect = canvas.getBoundingClientRect();
    var view = (window.Scene && window.Scene.view) || { cx: 0, cy: 0, scale: 1 };
    return { x: (e.clientX - rect.left - view.cx) / view.scale, y: (e.clientY - rect.top - view.cy) / view.scale };
  }

  function closeInfo() {
    var panel = document.getElementById('info-panel');
    if (panel) panel.hidden = true;
    if (window.Scene && window.Scene.state) window.Scene.state.selected = -1;
  }

  function openInfo(i) {
    var p = ((window.SOLAR_DATA || {}).PLANETS || [])[i];
    if (!p) return closeInfo();
    document.getElementById('info-title').textContent = p.name || 'Planet';
    document.getElementById('info-diameter').textContent = p.diameterKm != null ? Number(p.diameterKm).toLocaleString() + ' km' : '—';
    document.getElementById('info-moons').textContent = p.moonsLabel || '—';
    document.getElementById('info-period').textContent = p.periodYears != null ? (p.periodYears === 1 ? '1 year' : String(p.periodYears) + ' years') : '—';
    document.getElementById('info-distance').textContent = p.distanceLabel || '—';
    var panel = document.getElementById('info-panel');
    if (panel) panel.hidden = false;
    if (window.Scene && window.Scene.state) window.Scene.state.selected = i;
  }

  function findPlanet(pt) {
    var list = (window.Scene && window.Scene.planetPos) || [], best = -1, bestD = Infinity;
    for (var i = 0; i < list.length; i++) {
      var p = list[i]; if (!p) continue;
      var r = p.r != null ? p.r : (p.radius || 0);
      var d = Math.hypot(pt.x - (p.x || 0), pt.y - (p.y || 0));
      if (d <= r + 8 && d < bestD) { best = i; bestD = d; }
    }
    return best;
  }

  window.SceneInput = { init: function () {
    if (inited) return; inited = true;
    var canvas = document.getElementById('scene');
    var panel = document.getElementById('info-panel');
    var closeBtn = document.getElementById('info-close');
    if (!canvas || !window.Scene) return;
    var downX = 0, downY = 0, lastX = 0, lastY = 0, moved = false, didDrag = false, dragging = false;

    canvas.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      downX = lastX = e.clientX; downY = lastY = e.clientY; moved = false; didDrag = false; dragging = true;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging || !window.Scene) return;
      var total = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (total > 4 && !moved) { moved = true; didDrag = true; }
      if (!moved) return;
      var s = window.Scene.state;
      s.panX += e.clientX - lastX; s.panY += e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener('pointerup', function () {
      dragging = false; moved = false; /* keep didDrag for the click */ setTimeout(function () { didDrag = false; }, 0);
    });

    canvas.addEventListener('click', function (e) {
      if (didDrag) return;
      var pt = toDesign(e); if (!pt) return;
      var i = findPlanet(pt);
      if (i >= 0) openInfo(i); else closeInfo();
    });

    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      var s = window.Scene && window.Scene.state; if (!s) return;
      var z = s.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1);
      s.zoom = Math.min(4, Math.max(0.5, z));
    }, { passive: false });

    if (closeBtn) closeBtn.addEventListener('click', closeInfo);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeInfo(); });
  }};
})();