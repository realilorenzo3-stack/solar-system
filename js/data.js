/* ============================================================
   Solar System — static scene data (no logic)
   All values are approximate/rounded; the scene is NOT to scale.
   ========================================================== */
window.SOLAR_DATA = {
  SUN_R: 46,            /* Sun radius in design units */
  DESIGN_HALF: 620,     /* half-extent of the design space around the Sun */
  PLANETS: [
    { name: "Mercury", r: 7,   dist: 115, color: "#b8a99e", light: "#d9cfc4", dark: "#6f645c", periodYears: 0.241, diameterKm: 4879, moonsLabel: "0 (none)", distanceLabel: "≈57.9M km (0.39 AU)" },
    { name: "Venus",   r: 11,  dist: 162, color: "#e6c07b", light: "#f4ddab", dark: "#9a7440", periodYears: 0.615, diameterKm: 12104, moonsLabel: "0 (none)", distanceLabel: "≈108.2M km (0.72 AU)" },
    { name: "Earth",   r: 12,  dist: 210, color: "#3fa66a", light: "#8fe08e", dark: "#1d5f80", periodYears: 1.000, diameterKm: 12742, moonsLabel: "1 (Moon)", distanceLabel: "≈149.6M km (1.00 AU)" },
    { name: "Mars",    r: 9,   dist: 262, color: "#c1440e", light: "#e0703a", dark: "#6e2812", periodYears: 1.881, diameterKm: 6794, moonsLabel: "2 (Phobos & Deimos)", distanceLabel: "≈227.9M km (1.52 AU)" },
    { name: "Jupiter", r: 25,  dist: 335, color: "#d98a4b", light: "#f2bd7e", dark: "#8a5a28", periodYears: 11.862, diameterKm: 139820, moonsLabel: "≈95 (many)", distanceLabel: "≈778.5M km (5.20 AU)" },
    { name: "Saturn",  r: 21,  dist: 415, color: "#e3c989", light: "#f6e3b0", dark: "#a8874c", periodYears: 29.447, diameterKm: 116460, moonsLabel: "≈140 (many)", distanceLabel: "≈1.43B km (9.58 AU)" },
    { name: "Uranus",  r: 13,  dist: 485, color: "#9fe3dd", light: "#d8f5ef", dark: "#4a9b96", periodYears: 84.016, diameterKm: 50724, moonsLabel: "≈28 (many)", distanceLabel: "≈2.87B km (19.2 AU)" },
    { name: "Neptune", r: 12,  dist: 555, color: "#3a6fd8", light: "#7fa4ef", dark: "#1d3f8c", periodYears: 164.79, diameterKm: 49244, moonsLabel: "≈16 (many)", distanceLabel: "≈4.50B km (30.1 AU)" }
  ]
};
