
(function () {
  var mq = window.matchMedia('(max-width: 860px)');
  var inited = false;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function watchTimeline(timeline, entries, markerOffset) {
    var ticking = false;
    function clamp(v) { return Math.max(0, Math.min(1, v)); }
    function paint() {
      ticking = false;
      if (!mq.matches) return;
      var vh = window.innerHeight, triggerY = vh * .62, r = timeline.getBoundingClientRect();
      timeline.style.setProperty('--m-p', clamp((triggerY - r.top - 8) / Math.max(1, r.height - 16)).toFixed(3));
      entries.forEach(function (entry) {
        var rect = entry.getBoundingClientRect();
        entry.classList.toggle('m-in', rect.top + markerOffset <= triggerY && rect.bottom > 0);
      });
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(paint); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll);
    onScroll();
    return onScroll;
  }
  function svg(paths, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>';
  }

  var ICON = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    code: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.2"/><path d="M3 7l9 6 9-6"/>'
  };
  var BRAND = {
    linkedin: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11.5H3zM9.75 9.75h3.8v1.6h.06c.53-1 1.84-2.05 3.79-2.05 4.05 0 4.8 2.67 4.8 6.13v5.82h-4v-5.16c0-1.23-.02-2.82-1.72-2.82-1.72 0-1.98 1.34-1.98 2.73v5.25h-4z"/>',
    github: '<path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.9.83.09-.64.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.9-1.29 2.74-1.02 2.74-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/>'
  };


  function buildBottomNav() {
    var items = [
      ['home', 'Home', '#home', ICON.home],
      ['about', 'About', '#about', ICON.user],
      ['skills', 'Skills', '#skills', ICON.code],
      ['projects', 'Projects', '#projects', ICON.grid],
      ['contact', 'Contact', '#contact', ICON.mail]
    ];
    var nav = el('nav', 'm-bnav');
    nav.setAttribute('aria-label', 'Primary');
    items.forEach(function (it) {
      var a = el('a', '', svg(it[3]) + '<span>' + it[1] + '</span>');
      a.href = it[2]; a.setAttribute('data-k', it[0]);
      nav.appendChild(a);
    });
    document.body.appendChild(nav);

    var ids = ['home', 'about', 'education', 'certifications', 'trainings', 'experience', 'skills', 'projects', 'gallery', 'contact'];
    var map = { home: 'home', about: 'about', education: 'about', certifications: 'about', trainings: 'about', experience: 'about', skills: 'skills', projects: 'projects', gallery: 'projects', contact: 'contact' };
    var ticking = false, current = '';
    function spy() {
      ticking = false;
      var vh = window.innerHeight, cur = 'home';
      ids.forEach(function (id) {
        var s = document.getElementById(id);
        if (s && s.getBoundingClientRect().top < vh * 0.4) cur = id;
      });
      var doc = document.documentElement;
      if (window.pageYOffset + vh >= doc.scrollHeight - 6) cur = 'contact';
      var key = map[cur];
      if (key === current) return;
      current = key;
      $$('a', nav).forEach(function (a) {
        var on = a.getAttribute('data-k') === key;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    spy();
  }

  function extendDrawer() {
    var drawer = $('.mobile-drawer');
    var menu = $('#mobileMenu');
    if (!drawer) return;
    var have = $$('a', drawer).map(function (a) { return a.getAttribute('href'); });
    [['#education', 'education'], ['#certifications', 'certifications'], ['#trainings', 'trainings']].forEach(function (l) {
      if (have.indexOf(l[0]) > -1) return;
      var a = el('a', '', l[1]); a.href = l[0];
      var exp = drawer.querySelector('a[href="#experience"]');
      if (exp) drawer.insertBefore(a, exp); else drawer.appendChild(a);
    });
    drawer.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a') && menu) menu.classList.remove('open');
    });
  }


  function socialIcons() {
    $$('.socials a').forEach(function (a) {
      if ($('.m-ico', a)) return;
      var h = a.getAttribute('href') || '';
      var key = /linkedin/i.test(h) ? 'linkedin' : (/github/i.test(h) ? 'github' : '');
      if (key) a.insertAdjacentHTML('afterbegin', svg(BRAND[key], 'm-ico'));
    });
  }


  function aboutReadMore() {
    var p = $('#about .sheet p');
    if (!p || $('.m-more', p.parentNode)) return;
    p.classList.add('m-clamp');
    var b = el('button', 'm-more', 'Read more');
    b.type = 'button'; b.setAttribute('aria-expanded', 'false');
    p.parentNode.appendChild(b);
    b.addEventListener('click', function () {
      var open = p.classList.toggle('m-expanded');
      b.textContent = open ? 'Read less' : 'Read more';
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

 
  function education() {
    var sheet = $('#education .sheet');
    if (!sheet) return;
    var years = ['2022 – 2026', '2020 – 2022', '2016 – 2020'];
    var head = $('.achv-head', sheet), i = 0, afterHead = false, entries = [];
    $$('.timeline-item', sheet).forEach(function (it) {
      afterHead = head && (head.compareDocumentPosition(it) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (afterHead) { it.classList.add('m-achv'); return; }
      it.classList.add('m-edu');
      if (years[i] && !$('.m-year', it)) it.insertAdjacentHTML('afterbegin', '<span class="m-year">' + years[i] + '</span>');
      entries.push(it);
      i++;
    });
    if (entries.length) {
      var track = el('div', 'm-edu-track');
      entries[0].parentNode.insertBefore(track, entries[0]);
      entries.forEach(function (entry) { track.appendChild(entry); });
      watchTimeline(track, entries, 8);
    }
  }


  function accordion() {
    var tl = $('.experience-timeline');
    if (!tl || tl.classList.contains('m-acc')) return;
    var sheet = tl.closest('.sheet');
    var company = (sheet && $('h3', sheet)) ? $('h3', sheet).textContent.split('·')[0].trim() : '';
    var period = (sheet && $('.work-date', sheet)) ? $('.work-date', sheet).textContent.trim() : '';
    tl.classList.add('m-acc');
    var entries = $$('.job-entry', tl);
    var refresh = watchTimeline(tl, entries, 22);
    tl.addEventListener('click', function () { setTimeout(refresh, 450); });
    $$('.job-entry', tl).forEach(function (en, idx) {
      var title = $('.job-title', en);
      if (!title) return;
      var meta = el('div', 'm-meta');
      if (company) {
        var companyLabel = el('strong', 'm-company');
        companyLabel.textContent = company;
        meta.appendChild(companyLabel);
      }
      if (period) {
        var periodLabel = el('span', 'm-period');
        periodLabel.textContent = period;
        meta.appendChild(periodLabel);
      }
      title.parentNode.insertBefore(meta, title.nextSibling);
      title.setAttribute('role', 'button'); title.tabIndex = 0;
      var open = idx === 0;
      en.classList.toggle('m-open', open);
      title.setAttribute('aria-expanded', open ? 'true' : 'false');
      function toggle() {
        if (!mq.matches) return;
        var o = en.classList.toggle('m-open');
        title.setAttribute('aria-expanded', o ? 'true' : 'false');
      }
      title.addEventListener('click', toggle);
      meta.addEventListener('click', toggle);
      title.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
  }


  function skills() {
    var grid = $('#skillsGrid');
    if (!grid || grid.getAttribute('data-m')) return;
    grid.setAttribute('data-m', '1');

    var mobileCat = $$('.skill-cat', grid).filter(function (c) { return /mobile/i.test($('h3', c).textContent); })[0];
    if (mobileCat) {
      var db = el('div', 'skill-cat m-extra', '<h3>Databases</h3>');
      $$('.skill-row', mobileCat).forEach(function (r) {
        if (/sqlite|firebase/i.test(r.textContent)) { db.appendChild(r.cloneNode(true)); r.classList.add('m-dupe'); }
      });
      if (db.children.length > 1) mobileCat.parentNode.insertBefore(db, mobileCat.nextSibling);
    }
  }


  var TECH = {
    'royale fitness center': ['MongoDB', 'Express', 'React', 'Node.js'],
    'website booklist': ['HTML', 'CSS', 'JavaScript', 'LocalStorage'],
    'iris scanner mobile': ['Kotlin', 'Android', 'OCR', 'Barcode'],
    'hris timekeeping system': ['Front-End', 'Attendance', 'Timekeeping'],
    'i-ris website': ['Front-End', 'Inventory', 'Cashier']
  };
  function projects() {
    $$('.proj-card').forEach(function (c) {
      var t = $('.proj-title', c); if (!t) return;
      var projectName = t.textContent.trim().toLowerCase();
      if ($('.m-tech', c)) return;
      var list = TECH[projectName];
      var role = $('.proj-role', c);
      if (!list || !role) return;
      var box = el('div', 'm-tech', list.map(function (x) { return '<span>' + x + '</span>'; }).join(''));
      role.parentNode.insertBefore(box, role.nextSibling);
    });
  }


  function gallery() {
    var track = $('#galleryTrack');
    if (!track) return;
    var hint = $('.gallery-hint');
    if (hint && !$('.m-txt', hint)) {
      hint.innerHTML = '<span class="d-txt">' + hint.textContent + '</span><span class="m-txt">auto-scrolling · tap an image to view</span>';
    }
  }


  function contact() {
    var box = $('.contact-info');
    if (!box || $('.m-social', box)) return;
    var wrap = el('div', 'm-social');
    $$('.hero-banner .socials a').forEach(function (a) {
      var h = a.getAttribute('href') || '';
      var key = /linkedin/i.test(h) ? 'linkedin' : (/github/i.test(h) ? 'github' : '');
      if (!key) return;
      var l = el('a', '', svg(BRAND[key], 'm-ico') + (key === 'linkedin' ? 'LinkedIn' : 'GitHub'));
      l.href = h; l.target = '_blank'; l.rel = 'noopener';
      wrap.appendChild(l);
    });
    if (wrap.children.length) box.appendChild(wrap);
  }


  function addDots(cont, host) {
    if (!cont || cont.getAttribute('data-dots')) return;
    cont.setAttribute('data-dots', '1');
    var box = el('div', 'm-dots');
    host.parentNode.insertBefore(box, host.nextSibling);
    var items = [], ticking = false;

    function build() {
      items = $$(':scope > *', cont).filter(function (c) { return c.offsetParent !== null && !c.classList.contains('c-bl') && !c.classList.contains('c-br'); });
      box.innerHTML = '';
      if (items.length < 2) return;
      items.forEach(function (it, i) {
        var b = el('button'); b.type = 'button'; b.setAttribute('aria-label', 'Go to item ' + (i + 1));
        b.addEventListener('click', function () {
          var left = it.getBoundingClientRect().left - cont.getBoundingClientRect().left + cont.scrollLeft - (parseFloat(getComputedStyle(cont).paddingLeft) || 0);
          cont.scrollTo({ left: left, behavior: 'smooth' });
        });
        box.appendChild(b);
      });
      sync();
    }
    function sync() {
      ticking = false;
      if (!items.length) return;
      var cl = cont.getBoundingClientRect().left, best = 0, dist = 1e9;
      items.forEach(function (it, i) {
        var d = Math.abs(it.getBoundingClientRect().left - cl - (parseFloat(getComputedStyle(cont).paddingLeft) || 0));
        if (d < dist) { dist = d; best = i; }
      });
      if (cont.scrollLeft + cont.clientWidth >= cont.scrollWidth - 4) best = items.length - 1;
      $$('button', box).forEach(function (b, i) { b.classList.toggle('on', i === best); });
    }
    cont.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }, { passive: true });
    window.addEventListener('resize', build);
    build();
  }


  function init() {
    if (inited || !mq.matches) return;
    inited = true;
    buildBottomNav();
    extendDrawer();
    socialIcons();
    aboutReadMore();
    education();
    accordion();
    skills();
    projects();
    gallery();
    contact();
    var cg = $('#certGrid'); addDots(cg, cg);
    var sg = $('#skillsGrid'); addDots(sg, sg);
    var tr = $('#trainings .sheet'); addDots(tr, tr);
  }

  if (mq.addEventListener) mq.addEventListener('change', init); else if (mq.addListener) mq.addListener(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();