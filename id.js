
(function () {
  var slot = document.getElementById('idSlot');
  var layer = document.getElementById('idLayer');
  var canvas = document.getElementById('idCanvas');
  var card = document.getElementById('idCard');
  var flip = document.getElementById('idFlip');
  if (!slot || !layer || !canvas || !card || !flip) return;

  var root = document.documentElement;
  var nav = document.querySelector('header.nav');
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mqMobile = window.matchMedia('(max-width: 860px)');


  var SEG = 9;               
  var G = 3200;              
  var DAMP = 0.9972;         
  var STEP = 1 / 120;        
  var ITER = 14;             
  var BASE_ROPE = 200;       
  var CARD_W = 240;


  var S = 1, ropeLen = 200, cardLen = 380, hang = 600, extra = 0;
  var pts = [];             
  var W = 0, H = 0, dpr = 1;
  var ax = 0, ay = 0;       
  var dropY = 0, dropV = 0;  
  var active = false, shown = false, built = false;
  var drag = null;          
  var yaw = 0, yawV = 0;
  var colors = { deep: '#1d3764', rgb: '102,136,194' };

  function P(x, y, im) { return { x: x, y: y, px: x, py: y, im: im }; }

 
  function navBottom() { return nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0; }

  function layout() {
    var mobile = mqMobile.matches;
    var vh = window.innerHeight;
    var cardH = card.offsetHeight || 380;
    var s = mobile ? Math.max(0.62, Math.min(0.82, window.innerWidth / 440)) : 1;
    var fit = (vh - navBottom() - 36) / (BASE_ROPE + cardH + 20);
    S = Math.max(0.58, Math.min(s, fit));
    ropeLen = BASE_ROPE * S * (mobile ? 0.7 : 1);
    cardLen = cardH * S;
    hang = ropeLen + cardLen + 24;
    extra = mobile ? 40 : 160;              
    slot.style.height = mobile ? Math.round(hang + extra) + 'px' : '';

    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    build();
  }

  function build() {
    var a = anchor();
    rebuildAt(a.x, a.y);
    built = true;
  }
  function rebuildAt(x, y) {
    var seg = ropeLen / SEG;
    pts = [];
    for (var i = 0; i <= SEG; i++) pts.push(P(x, y + i * seg, i === 0 ? 0 : 1));
    pts[SEG].im = 0.35;
    pts.push(P(x, y + ropeLen + cardLen, 0.35));
    yaw = 0; yawV = 0;
  }

  function anchor() {
    var r = slot.getBoundingClientRect();
    var rr = mqMobile.matches ? r : (slot.parentNode.getBoundingClientRect()); 
    var nb = navBottom();
    return {
      x: r.left + r.width / 2,
      y: Math.min(nb, rr.bottom - hang),
      top: rr.top, bottom: rr.bottom, nb: nb
    };
  }

 
  function syncTheme() {
    var light = root.getAttribute('data-theme') === 'light';
    var cs = getComputedStyle(root);
    colors.deep = '#111114';
    colors.rgb = (cs.getPropertyValue('--space-rgb') || '102,136,194').trim();
  }
  if ('MutationObserver' in window) {
    new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }

  function solve(a, b, rest, rigid) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var d = Math.sqrt(dx * dx + dy * dy) || 1e-4;
    if (!rigid && d <= rest) return;        
    var w = a.im + b.im;
    if (!w) return;
    var k = (d - rest) / d;
    a.x += dx * k * (a.im / w); a.y += dy * k * (a.im / w);
    b.x -= dx * k * (b.im / w); b.y -= dy * k * (b.im / w);
  }

  function step(dt) {
    var i, p, vx, vy, n = pts.length, max = 70;
    for (i = 1; i < n; i++) {
      p = pts[i];
      vx = (p.x - p.px) * DAMP; vy = (p.y - p.py) * DAMP;
      if (vx > max) vx = max; else if (vx < -max) vx = -max;
      if (vy > max) vy = max; else if (vy < -max) vy = -max;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + G * dt * dt;
    }
    var A = pts[SEG], B = pts[SEG + 1];
    for (var it = 0; it < ITER; it++) {
      pts[0].x = ax; pts[0].y = ay;
      if (drag) {
        var t = drag.t;
        var gx = A.x + (B.x - A.x) * t, gy = A.y + (B.y - A.y) * t;
        var ddx = (drag.tx - gx) * 0.45, ddy = (drag.ty - gy) * 0.45;
        A.x += ddx * (1 - t); A.y += ddy * (1 - t);
        B.x += ddx * t;       B.y += ddy * t;
      }
      for (i = 0; i < SEG; i++) solve(pts[i], pts[i + 1], ropeLen / SEG, false);
      solve(A, B, cardLen, true);
    }
    pts[0].x = ax; pts[0].y = ay; pts[0].px = ax; pts[0].py = ay;


    var vxs = (A.x - A.px) / dt;
    var target = Math.max(-32, Math.min(32, -vxs * 0.028));
    yawV += (95 * (target - yaw) - 7.5 * yawV) * dt;
    yaw += yawV * dt;
  }


  function catmull(list, sub) {
    var out = [], n = list.length;
    for (var i = 0; i < n - 1; i++) {
      var p0 = list[Math.max(0, i - 1)], p1 = list[i], p2 = list[i + 1], p3 = list[Math.min(n - 1, i + 2)];
      for (var j = 0; j < sub; j++) {
        var t = j / sub, t2 = t * t, t3 = t2 * t;
        out.push({
          x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
          y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
        });
      }
    }
    out.push({ x: list[n - 1].x, y: list[n - 1].y });
    return out;
  }

  function trace(path, ox, oy) {
    ctx.beginPath();
    ctx.moveTo(path[0].x + ox, path[0].y + oy);
    for (var i = 1; i < path.length; i++) ctx.lineTo(path[i].x + ox, path[i].y + oy);
  }

  var EXT = 600;
  function drawLanyard(A, B) {
    var ux = B.x - A.x, uy = B.y - A.y, ul = Math.sqrt(ux * ux + uy * uy) || 1;
    ux /= ul; uy /= ul;
    var list = [{ x: pts[0].x, y: pts[0].y - EXT }];
    for (var i = 0; i <= SEG; i++) list.push({ x: pts[i].x, y: pts[i].y });
    list.push({ x: A.x + ux * 16 * S, y: A.y + uy * 16 * S }); 
    var path = catmull(list, 4);
    var w = 19 * S;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = 'round'; ctx.lineCap = 'butt';

    trace(path, 3 * S, 5 * S); ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = w; ctx.stroke();      
    trace(path, 0, 0); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = w; ctx.stroke();              
    ctx.strokeStyle = colors.deep; ctx.lineWidth = w - 3 * S; ctx.stroke();                              
    ctx.strokeStyle = 'rgba(' + colors.rgb + ',.55)'; ctx.lineWidth = 2 * S; ctx.stroke();               
    ctx.setLineDash([1.6 * S, 2.6 * S]); ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = w - 3 * S; ctx.stroke(); ctx.setLineDash([]);

  
    var label = 'ANJENEL DELUMEN  •  DEVELOPER  •  ';
    ctx.font = '600 ' + (7.5 * S).toFixed(1) + 'px "Inter", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.62)';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var tw = ctx.measureText(label).width, gap = tw + 26 * S;
    var acc = 0, next = EXT + gap * 0.45;
    for (var k = 1; k < path.length; k++) {
      var dx = path[k].x - path[k - 1].x, dy = path[k].y - path[k - 1].y;
      var sl = Math.sqrt(dx * dx + dy * dy);
      acc += sl;
      if (acc >= next) {
        ctx.save();
        ctx.translate(path[k].x, path[k].y);
        ctx.rotate(Math.atan2(dy, dx));
        ctx.fillText(label, 0, 0);
        ctx.restore();
        next += gap;
      }
    }
  }

  var curNb = 0;
  var lastGloss = '';
  function render() {
    var A = pts[SEG], B = pts[SEG + 1];
    var dx = B.x - A.x, dy = B.y - A.y;
    var theta = Math.atan2(-dx, dy);
    card.style.transform = 'translate3d(' + A.x.toFixed(2) + 'px,' + A.y.toFixed(2) + 'px,0) rotate(' + theta.toFixed(4) + 'rad) scale(' + S.toFixed(3) + ')';
    flip.style.transform = 'rotateY(' + yaw.toFixed(2) + 'deg)';
    var gx = Math.max(-10, Math.min(110, 30 - yaw * 1.6 - theta * 70)).toFixed(0) + '%';
    var gy = Math.max(-10, Math.min(110, 18 + Math.abs(yaw) * 0.8)).toFixed(0) + '%';
    var g = gx + gy;
    if (g !== lastGloss) { card.style.setProperty('--gx', gx); card.style.setProperty('--gy', gy); lastGloss = g; }
    drawLanyard(A, B);
    drawMount();
    layer.style.clipPath = 'inset(' + Math.round(curNb) + 'px 0 0 0)';   
  }

 
  function drawMount() {
    var p0 = pts[0], w = 40 * S, h = 8 * S;
    var x = p0.x - w / 2, y = p0.y - 2 * S;
    if (y + h < curNb - 2) return;
    var g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#eef0f6'); g.addColorStop(.5, '#a2a8ba'); g.addColorStop(1, '#6b7186');
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(x + 1, y + 2, w, h);
    ctx.fillStyle = g;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 3); else ctx.rect(x, y, w, h);
    ctx.fill();
  }


  function onDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    var A = pts[SEG], B = pts[SEG + 1];
    var ux = B.x - A.x, uy = B.y - A.y, len = Math.sqrt(ux * ux + uy * uy) || 1;
    var t = ((e.clientX - A.x) * ux + (e.clientY - A.y) * uy) / (len * len);
    t = Math.max(0.12, Math.min(0.96, t));
    drag = { t: t, tx: e.clientX, ty: e.clientY, id: e.pointerId };
    card.classList.add('is-dragging', 'was-dragged');
    try { card.setPointerCapture(e.pointerId); } catch (_) {}
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault();
    drag.tx = Math.max(8, Math.min(W - 8, e.clientX));
    drag.ty = Math.max(8, Math.min(H - 8, e.clientY));
  }
  function onUp(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    drag = null;
    card.classList.remove('is-dragging');
  }
  card.addEventListener('pointerdown', onDown);
  card.addEventListener('pointermove', onMove);
  card.addEventListener('pointerup', onUp);
  card.addEventListener('pointercancel', onUp);
  card.addEventListener('lostpointercapture', onUp);
  card.addEventListener('dragstart', function (e) { e.preventDefault(); });


  var last = performance.now(), acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!built) return;

    var a = anchor();
    curNb = a.nb;
    var vh = window.innerHeight;
    var want = a.top < a.nb + vh * 0.38 && a.bottom > a.nb + 30;
    var hidden = -(hang + 140);

    if (want !== active) {
      active = want;
      if (active && !shown) { dropY = reduce ? 0 : hidden; dropV = 0; rebuildAt(a.x, a.y + dropY); }
      if (active && !reduce) { 
        pts[SEG].px -= 0.35 * S; pts[SEG + 1].px -= 0.6 * S;
      }
    }
    var target = active ? 0 : hidden;
    if (reduce) { dropY = target; dropV = 0; }
    else {
      var f = 62 * (target - dropY) - 11 * dropV;    
      dropV += f * dt; dropY += dropV * dt;
    }
    var visible = active || dropY > hidden + 3;
    if (visible !== shown) {
      shown = visible;
      layer.style.visibility = shown ? 'visible' : 'hidden';
    }
    if (!shown) return;

    ax = a.x; ay = a.y + dropY;
    acc += dt;
    var n = 0;
    while (acc >= STEP && n < 8) { step(STEP); acc -= STEP; n++; }
    if (n === 8) acc = 0;
    render();
  }

  var rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 120); });
  window.addEventListener('orientationchange', function () { setTimeout(layout, 200); });
  window.addEventListener('load', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  syncTheme();
  layout();
  requestAnimationFrame(frame);
  window.__idCard = { pts: function () { return pts; }, active: function () { return active; } }; 
})();