/* =========================================================================
   DCO.io — hero globe
   A wireframe sphere on canvas: Doboj marked, routes drawn to client
   cities. Pauses when off screen, stops entirely under reduced motion.
   ========================================================================= */
(function () {
  'use strict';

  var cv = document.getElementById('globe');
  if (!cv || !cv.getContext) return;

  var ctx = cv.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var R = 0, CX = 0, CY = 0, rot = -0.35, tilt = -0.4;
  var running = true;

  var HOME = { la: 44.73, lo: 18.09 };            // Doboj
  var LINKS = [
    { la: 52.52, lo: 13.40 },                      // Berlin
    { la: 59.33, lo: 18.07 },                      // Stockholm
    { la: 47.37, lo:  8.54 },                      // Zurich
    { la: 44.82, lo: 20.46 },                      // Belgrade
    { la: 45.81, lo: 15.98 },                      // Zagreb
    { la: 25.20, lo: 55.27 },                      // Dubai
    { la: 40.71, lo: -74.01 }                      // New York
  ];

  function size() {
    var box = cv.parentNode.getBoundingClientRect();
    var d = Math.max(1, Math.min(box.width, box.height));
    cv.width = d * dpr;
    cv.height = d * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = d * 0.38;
    CX = d / 2;
    CY = d / 2;
  }

  function project(la, lo) {
    var p = la * Math.PI / 180;
    var t = lo * Math.PI / 180 + rot;
    var x = Math.cos(p) * Math.sin(t);
    var y = Math.sin(p);
    var z = Math.cos(p) * Math.cos(t);
    var y2 = y * Math.cos(tilt) - z * Math.sin(tilt);
    var z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
    return { x: CX + x * R, y: CY - y2 * R, z: z2 };
  }

  function strokePath(points, front) {
    var drawing = false;
    ctx.beginPath();
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if ((p.z > 0) !== front) { drawing = false; continue; }
      if (!drawing) { ctx.moveTo(p.x, p.y); drawing = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  function graticule(front) {
    ctx.lineWidth = front ? 0.9 : 0.7;
    ctx.strokeStyle = front ? 'rgba(170,190,255,.20)' : 'rgba(170,190,255,.06)';
    var la, lo, pts;
    for (la = -60; la <= 60; la += 30) {
      pts = [];
      for (lo = 0; lo <= 360; lo += 4) pts.push(project(la, lo));
      strokePath(pts, front);
    }
    for (lo = 0; lo < 360; lo += 20) {
      pts = [];
      for (la = -90; la <= 90; la += 4) pts.push(project(la, lo));
      strokePath(pts, front);
    }
  }

  function arc(a, b, strength) {
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.sqrt(dx * dx + dy * dy);
    var lift = 0.2 * (len / (2 * R));
    var cx = mx - dy * lift - (mx - CX) * 0.15;
    var cy = my + dx * lift - (my - CY) * 0.15;
    ctx.strokeStyle = 'rgba(46,107,255,' + strength.toFixed(3) + ')';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(cx, cy, b.x, b.y);
    ctx.stroke();
  }

  function draw() {
    var d = cv.width / dpr;
    ctx.clearRect(0, 0, d, d);

    /* atmosphere */
    var g = ctx.createRadialGradient(CX, CY, R * 0.7, CX, CY, R * 1.35);
    g.addColorStop(0, 'rgba(46,107,255,.16)');
    g.addColorStop(1, 'rgba(46,107,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(CX, CY, R * 1.35, 0, Math.PI * 2);
    ctx.fill();

    /* body */
    ctx.fillStyle = '#070A12';
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fill();

    graticule(false);
    graticule(true);

    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(75,47,255,.5)';
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.stroke();

    var home = project(HOME.la, HOME.lo);
    for (var i = 0; i < LINKS.length; i++) {
      var end = project(LINKS[i].la, LINKS[i].lo);
      if (home.z <= 0 && end.z <= 0) continue;
      arc(home, end, 0.10 + 0.16 * Math.max(home.z, end.z));
      if (end.z > 0) {
        ctx.fillStyle = 'rgba(110,210,206,.85)';
        ctx.beginPath();
        ctx.arc(end.x, end.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (home.z > 0) {
      var phase = (Date.now() % 2600) / 2600;
      ctx.strokeStyle = 'rgba(46,107,255,' + (1 - phase).toFixed(3) + ')';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(home.x, home.y, 3 + phase * 17, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#2E6BFF';
      ctx.beginPath();
      ctx.arc(home.x, home.y, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(home.x, home.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    if (running && !reduced) rot += 0.0017;
    draw();
    requestAnimationFrame(loop);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { running = e[0].isIntersecting; })
      .observe(cv);
  }

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { size(); draw(); }, 120);
  });

  size();
  loop();
})();
