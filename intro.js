(function () {
  var intro = document.getElementById('digitalIntro');
  if (!intro) {
    document.body.classList.remove('intro-active');
    return;
  }

  var skip = document.getElementById('introSkip');
  var canvas = document.getElementById('introParticles');
  var mark = document.getElementById('introMark');
  var fill = document.getElementById('introProgressFill');
  var progress = document.getElementById('introProgress');
  var percentLabel = document.getElementById('introPercent');
  var statusLabel = document.getElementById('introStatus');
  var assetCount = document.getElementById('introAssetCount');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var minDuration = reduceMotion ? 900 : 4800;
  var fallbackDuration = 15000;
  var startTime = performance.now();
  var lastUiUpdate = 0;
  var raf = 0;
  var fallbackTimer = 0;
  var readyTimer = 0;
  var removeTimer = 0;
  var completed = false;
  var exiting = false;
  var safeMode = false;
  var fontsReady = false;
  var pageReady = document.readyState === 'complete';
  var failedAssets = 0;
  var lastProgress = 0;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var particles = [];
  var ambient = [];
  var cleanups = [];
  var live = true;
  var imageList = Array.prototype.slice.call(document.images).filter(function (image) {
    return image.getAttribute('src') && image.loading !== 'lazy';
  });
  var imageStates = imageList.map(function (image) {
    return { image: image, done: false };
  });
  var imagesComplete = 0;
  var mobileQuery = window.matchMedia('(max-width: 600px)');

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateProgress(force) {
    var now = performance.now();
    if (!live || exiting || (completed && !safeMode) || (!force && now - lastUiUpdate < 120)) return;
    lastUiUpdate = now;
    var completedWeight = (fontsReady ? 15 : 0) +
      (imageStates.length ? 65 * imagesComplete / imageStates.length : 65) +
      (pageReady ? 20 : 0);
    var value = Math.floor(completedWeight);
    var allReady = fontsReady && imagesComplete === imageStates.length && pageReady;
    var elapsed = now - startTime;

    if (allReady && elapsed >= minDuration && !safeMode) {
      value = 100;
    } else {
      value = Math.min(value, 98);
    }
    lastProgress = Math.max(lastProgress, value);
    fill.style.width = lastProgress + '%';
    percentLabel.textContent = String(lastProgress).padStart(2, '0') + '%';
    progress.setAttribute('aria-valuenow', String(lastProgress));
    progress.classList.toggle('is-active', lastProgress > 0 && !safeMode);
    progress.classList.toggle('is-indeterminate', safeMode);

    if (safeMode) {
      statusLabel.textContent = 'CONNECTION DELAYED // OPENING IN SAFE MODE';
      assetCount.textContent = 'RESOURCES STILL LOADING';
      return;
    }
    assetCount.textContent = imagesComplete + ' / ' + imageStates.length + ' ASSETS';
    if (allReady && elapsed < minDuration) {
      statusLabel.textContent = 'FINALIZING EXPERIENCE...';
    } else if (pageReady && imagesComplete === imageStates.length && !fontsReady) {
      statusLabel.textContent = 'PREPARING INTERFACE...';
    } else if (imagesComplete < imageStates.length) {
      statusLabel.textContent = fontsReady ? 'LOADING ASSETS...' : 'INITIALIZING SYSTEM...';
    } else if (!pageReady) {
      statusLabel.textContent = 'ESTABLISHING CONNECTION...';
    } else if (failedAssets) {
      statusLabel.textContent = 'READY // ' + failedAssets + ' ASSET' + (failedAssets === 1 ? '' : 'S') + ' UNAVAILABLE';
    } else {
      statusLabel.textContent = 'FINALIZING EXPERIENCE...';
    }
    if (lastProgress === 100) completeIntro(false);
  }

  function settleImage(state, failed) {
    if (state.done) return;
    state.done = true;
    imagesComplete++;
    if (failed) failedAssets++;
    state.image.removeEventListener('load', state.onLoad);
    state.image.removeEventListener('error', state.onError);
    updateProgress(true);
  }

  imageStates.forEach(function (state) {
    state.onLoad = function () { settleImage(state, false); };
    state.onError = function () { settleImage(state, true); };
    state.image.addEventListener('load', state.onLoad);
    state.image.addEventListener('error', state.onError);
    cleanups.push(function () {
      state.image.removeEventListener('load', state.onLoad);
      state.image.removeEventListener('error', state.onError);
    });
    if (state.image.complete) settleImage(state, state.image.naturalWidth === 0);
  });

  function markPageReady() {
    pageReady = true;
    window.removeEventListener('load', markPageReady);
    updateProgress(true);
  }
  if (!pageReady) window.addEventListener('load', markPageReady, { once: true });
  cleanups.push(function () { window.removeEventListener('load', markPageReady); });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      fontsReady = true;
      if (live) {
        resizeCanvas();
        updateProgress(true);
      }
    });
  } else {
    fontsReady = true;
  }

  function sampleLogo() {
    if (!ctx || !mark || !width || !height) return [];
    var rect = mark.getBoundingClientRect();
    var style = window.getComputedStyle(mark);
    var fontSize = parseFloat(style.fontSize) || 140;
    var offscreen = document.createElement('canvas');
    offscreen.width = Math.ceil(width);
    offscreen.height = Math.ceil(height);
    var off = offscreen.getContext('2d', { willReadFrequently: true });
    if (!off) return [];
    off.font = style.fontWeight + ' ' + fontSize + 'px ' + style.fontFamily;
    off.textAlign = 'center';
    off.textBaseline = 'middle';
    off.fillStyle = '#fff';
    off.fillText('AGD', width / 2, rect.top + rect.height / 2);

    var imageData = off.getImageData(0, 0, offscreen.width, offscreen.height).data;
    var step = mobileQuery.matches ? 7 : 5;
    var points = [];
    for (var y = 0; y < offscreen.height; y += step) {
      for (var x = 0; x < offscreen.width; x += step) {
        if (imageData[(y * offscreen.width + x) * 4 + 3] > 100) points.push({ x: x, y: y });
      }
    }
    var cap = mobileQuery.matches ? 190 : 520;
    if (points.length > cap) {
      var stride = Math.ceil(points.length / cap);
      points = points.filter(function (_, index) { return index % stride === 0; });
    }
    return points;
  }

  function buildParticles() {
    if (!ctx || reduceMotion || !live) return;
    var targets = sampleLogo();
    particles = targets.map(function (target) {
      var angle = Math.random() * Math.PI * 2;
      var radius = Math.max(width, height) * (.28 + Math.random() * .42);
      return {
        x: width / 2 + Math.cos(angle) * radius,
        y: height / 2 + Math.sin(angle) * radius,
        px: width / 2 + Math.cos(angle) * radius,
        py: height / 2 + Math.sin(angle) * radius,
        vx: (Math.random() - .5) * 1.4,
        vy: (Math.random() - .5) * 1.4,
        tx: target.x,
        ty: target.y,
        size: .7 + Math.random() * 1.25,
        phase: Math.random() * Math.PI * 2,
        delay: Math.random() * .3
      };
    });
  }

  function resizeCanvas() {
    if (!canvas || !ctx || !live) return;
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(mobileQuery.matches ? 1.25 : 1.6, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = mobileQuery.matches ? 34 : 92;
    ambient = Array.from({ length: count }, function () {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: .45 + Math.random() * 1.3,
        alpha: .12 + Math.random() * .42,
        speed: .12 + Math.random() * .32,
        phase: Math.random() * Math.PI * 2
      };
    });
    buildParticles();
  }

  function render(now) {
    if (!live || exiting || !ctx || reduceMotion) return;
    var elapsed = now - startTime;
    var assembly = clamp((elapsed - 700) / 1700, 0, 1);
    ctx.clearRect(0, 0, width, height);

    ambient.forEach(function (dot) {
      dot.y -= dot.speed * .24;
      dot.x += Math.sin(elapsed * .00035 + dot.phase) * .12;
      if (dot.y < -4) { dot.y = height + 4; dot.x = Math.random() * width; }
      var alpha = dot.alpha * clamp(elapsed / 1100, 0, 1) * (.68 + Math.sin(elapsed * .001 + dot.phase) * .32);
      ctx.fillStyle = 'rgba(255,66,82,' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
      ctx.fill();
    });

    particles.forEach(function (dot) {
      var pull = clamp((assembly - dot.delay) / .72, 0, 1);
      dot.px = dot.x;
      dot.py = dot.y;
      var spring = .012 + pull * .075;
      dot.vx += (dot.tx - dot.x) * spring;
      dot.vy += (dot.ty - dot.y) * spring;
      dot.vx *= .84;
      dot.vy *= .84;
      dot.x += dot.vx;
      dot.y += dot.vy;
      var alpha = clamp((elapsed - 300) / 800, 0, 1) * (.18 + pull * .78);
      var shimmer = .75 + Math.sin(elapsed * .003 + dot.phase) * .25;
      if (pull > .1 && (Math.abs(dot.x - dot.px) + Math.abs(dot.y - dot.py)) > .45) {
        ctx.strokeStyle = 'rgba(255,66,82,' + (alpha * .12).toFixed(3) + ')';
        ctx.lineWidth = .65;
        ctx.beginPath();
        ctx.moveTo(dot.px, dot.py);
        ctx.lineTo(dot.x, dot.y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,168,174,' + (alpha * shimmer).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.size * (1 + pull * .35), 0, Math.PI * 2);
      ctx.fill();
      if (pull > .75 && dot.size > 1.45) {
        ctx.fillStyle = 'rgba(255,255,255,' + (alpha * .36).toFixed(3) + ')';
        ctx.fillRect(dot.x - .45, dot.y - .45, .9, .9);
      }
    });
    updateProgress();
  }

  function updatePhase(now) {
    if (!live || exiting) return;
    var elapsed = now - startTime;
    if (elapsed >= 800) intro.classList.add('is-assembling');
    if (elapsed >= 2300) intro.classList.add('is-revealed');
  }

  function cleanup() {
    live = false;
    if (raf) window.cancelAnimationFrame(raf);
    window.clearTimeout(fallbackTimer);
    window.clearTimeout(readyTimer);
    window.removeEventListener('resize', onResize);
    intro.removeEventListener('pointermove', onPointerMove);
    intro.removeEventListener('pointerleave', onPointerLeave);
    if (skip) skip.removeEventListener('click', onSkip);
    document.removeEventListener('keydown', onKeyDown);
    cleanups.forEach(function (removeListener) { removeListener(); });
    cleanups = [];
  }

  function revealPortfolio(immediate) {
    if (exiting) return;
    exiting = true;
    cleanup();
    document.body.classList.remove('intro-active');
    document.body.classList.add('page-entering');
    window.setTimeout(function () { document.body.classList.remove('page-entering'); }, 2200);
    if (immediate) {
      intro.remove();
      return;
    }
    intro.classList.add('is-exiting');
    removeTimer = window.setTimeout(function () {
      intro.remove();
      window.clearTimeout(removeTimer);
    }, 1000);
  }

  function completeIntro(fallback) {
    if (completed || exiting) return;
    completed = true;
    if (fallback) {
      safeMode = true;
      intro.classList.add('intro-safe-mode');
      updateProgress(true);
      readyTimer = window.setTimeout(function () { revealPortfolio(false); }, 800);
      return;
    }
    intro.classList.add('is-ready');
    statusLabel.textContent = failedAssets
      ? 'READY // ' + failedAssets + ' ASSET' + (failedAssets === 1 ? '' : 'S') + ' UNAVAILABLE'
      : 'SYSTEM READY';
    assetCount.textContent = failedAssets ? 'FALLBACKS ENABLED' : 'ALL RESOURCES ONLINE';
    readyTimer = window.setTimeout(function () { revealPortfolio(false); }, reduceMotion ? 700 : 1350);
  }

  function animationFrame(now) {
    raf = 0;
    if (!live || exiting) return;
    updatePhase(now);
    render(now);
    if (live && !exiting) raf = window.requestAnimationFrame(animationFrame);
  }
  function onResize() {
    resizeCanvas();
    if (raf) window.cancelAnimationFrame(raf);
    raf = window.requestAnimationFrame(animationFrame);
  }
  function onPointerMove(event) {
    if (!finePointer) return;
    intro.style.setProperty('--intro-x', event.clientX + 'px');
    intro.style.setProperty('--intro-y', event.clientY + 'px');
  }
  function onPointerLeave() {
    intro.style.setProperty('--intro-x', '50%');
    intro.style.setProperty('--intro-y', '50%');
  }
  function onSkip() { revealPortfolio(true); }
  function onKeyDown(event) {
    if (event.key === 'Escape') revealPortfolio(true);
  }

  if (skip) skip.addEventListener('click', onSkip);
  document.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize, { passive: true });
  if (finePointer) {
    intro.addEventListener('pointermove', onPointerMove, { passive: true });
    intro.addEventListener('pointerleave', onPointerLeave);
  }
  if (skip) skip.focus();
  resizeCanvas();
  fallbackTimer = window.setTimeout(function () { completeIntro(true); }, fallbackDuration);
  raf = window.requestAnimationFrame(animationFrame);
  updateProgress(true);
})();