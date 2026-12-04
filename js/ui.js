/* ui.js — controls wired to window.Scene.state */
window.SceneUI = (function () {
  'use strict';

  var els = {};

  function fmtSpeed(v) { return v.toFixed(1) + '×'; }

  function syncLabels() {
    var s = window.Scene.state;
    els.toggleLabels.textContent = 'Labels: ' + (s.labels ? 'on' : 'off');
    els.toggleLabels.setAttribute('aria-pressed', String(s.labels));
  }

  function syncPause() {
    var s = window.Scene.state;
    els.togglePause.textContent = s.paused ? 'Play' : 'Pause';
    els.togglePause.setAttribute('aria-pressed', String(s.paused));
  }

  function syncSpeed() {
    var s = window.Scene.state;
    els.speedSlider.value = s.speed;
    els.speedValue.textContent = fmtSpeed(s.speed);
  }

  function resetView() {
    var s = window.Scene.state;
    s.zoom = 1; s.panX = 0; s.panY = 0; s.speed = 1;
    s.selected = -1;
    syncSpeed();
    if (els.infoPanel) els.infoPanel.hidden = true;
  }

  function init() {
    var state = window.Scene && window.Scene.state;
    if (!state) return;

    els.toggleLabels = document.getElementById('toggle-labels');
    els.togglePause = document.getElementById('toggle-pause');
    els.speedSlider = document.getElementById('speed-slider');
    els.speedValue = document.getElementById('speed-value');
    els.resetViewBtn = document.getElementById('reset-view');
    els.infoPanel = document.getElementById('info-panel');

    if (els.toggleLabels) {
      els.toggleLabels.addEventListener('click', function () {
        state.labels = !state.labels;
        syncLabels();
      });
    }

    if (els.togglePause) {
      els.togglePause.addEventListener('click', function () {
        state.paused = !state.paused;
        syncPause();
      });
    }

    if (els.speedSlider) {
      els.speedSlider.addEventListener('input', function () {
        var v = parseFloat(els.speedSlider.value);
        if (!isNaN(v)) state.speed = v;
        syncSpeed();
      });
    }

    if (els.resetViewBtn) {
      els.resetViewBtn.addEventListener('click', resetView);
    }

    window.addEventListener('keydown', function (e) {
      var t = e.target || document.activeElement;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        state.paused = !state.paused;
        syncPause();
      } else if (e.key === 'l' || e.key === 'L') {
        state.labels = !state.labels;
        syncLabels();
      } else if (e.key === 'r' || e.key === 'R') {
        resetView();
      }
    });

    syncLabels(); syncPause(); syncSpeed();
  }

  return { init: init };
})();
