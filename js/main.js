/* main.js — bootstraps the scene on load (deferred scripts); data lives in js/data.js */
(function () {
  'use strict';

  function init() {
    var steps = [['Scene', window.Scene], ['SceneInput', window.SceneInput], ['SceneUI', window.SceneUI]];
    for (var i = 0; i < steps.length; i++) {
      if (steps[i][1] && typeof steps[i][1].init === 'function') {
        try { steps[i][1].init(); } catch (err) { console.error('init failed: ' + steps[i][0], err); }
      } else {
        console.warn('window.' + steps[i][0] + ' not found or has no init() — skipped');
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
