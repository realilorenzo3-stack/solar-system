/* scene-draw.js — layers for the solar system (stars, orbits, planets) */
(function () {
  var TAU = Math.PI * 2;

  function planets() { return (window.SOLAR_DATA && window.SOLAR_DATA.PLANETS) || []; }

  // ---- stars: generated once, random positions in [-1400, 1400] ----
  var starCache = null;
  function genStars() {
    if (starCache) return starCache;
    var list = [];
    for (var i = 0; i < 220; i++) {
      list.push({
        x: Math.random() * 2800 - 1400,
        y: Math.random() * 2800 - 1400,
        r: 0.4 + Math.random() * 1.2,
        a: 0.3 + Math.random() * 0.7,
        ph: Math.random() * TAU
      });
    }
    starCache = list;
    return list;
  }

  function drawStars(ctx, state) {
    var list = genStars();
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      var tw = Math.sin(state.time * 2 + s.ph); // leggero scintillio
      ctx.globalAlpha = s.a * (0.55 + 0.45 * tw);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ---- orbits: thin circle per planet ----
  function drawOrbits(ctx, state) {
    var list = planets();
    var k = (window.Scene.view && window.Scene.view.scale) || 1; // scala reale incl. design
    for (var i = 0; i < list.length; i++) {
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1 / k; // sottile in termini di zoom
      ctx.beginPath(); ctx.arc(0, 0, list[i].dist, 0, TAU); ctx.stroke();
    }
  }

  // ---- planets: gradiente radiale + anello Saturno + highlight + label ----
  function drawPlanets(ctx, state) {
    var list = planets();
    var k = (window.Scene.view && window.Scene.view.scale) || 1; // scala reale incl. design
    window.Scene.planetPos = [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      var ang = state.time * (TAU / (p.periodYears * 20)) + i;
      var x = Math.cos(ang) * p.dist, y = Math.sin(ang) * p.dist;

      // Saturno: anello ellittico (dietro al pianeta)
      if (p.name === 'Saturn') {
        ctx.strokeStyle = 'rgba(230,220,180,0.75)';
        ctx.lineWidth = Math.max(2 / state.zoom, p.r * 0.22);
        ctx.beginPath();
        ctx.ellipse(x, y, p.r * 1.9, p.r * 0.55, -0.35, 0, TAU);
        ctx.stroke();
      }

      // corpo pianeta: light -> color -> dark
      var g = ctx.createRadialGradient(x - p.r * 0.35, y - p.r * 0.35, p.r * 0.1, x, y, p.r);
      g.addColorStop(0, p.light);
      g.addColorStop(0.55, p.color);
      g.addColorStop(1, p.dark);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, TAU); ctx.fill();

      // anello di evidenziazione se selezionato
      if (state.selected === i) {
        ctx.strokeStyle = '#ffd34d';
        ctx.lineWidth = 2 / k;
        ctx.beginPath(); ctx.arc(x, y, p.r + 5 / state.zoom, 0, TAU); ctx.stroke();
      }

      // posizione salvata per i click (in unità di design)
      window.Scene.planetPos.push({ x: x, y: y, r: p.r });

      // label sotto il pianeta (font diviso per lo zoom)
      if (state.labels) {
        ctx.fillStyle = '#cfd8ff';
        ctx.font = Math.max(12 / k, 1) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(p.name, x, y + p.r + 6 / k);
      }
    }
  }

  window.Scene.layers.push(drawStars, drawOrbits, drawPlanets);
})();
