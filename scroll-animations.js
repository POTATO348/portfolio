

const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      } else {
        entry.target.classList.remove('in-view');
      }
    });
  },
  {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  }
);

document.querySelectorAll('.reveal').forEach(element => {
  revealObserver.observe(element);
});



(function () {
  const timeline = document.querySelector('.experience-timeline');

  if (!timeline) return;

  const entries = [
    ...timeline.querySelectorAll('.job-entry')
  ];

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (
    reduceMotion ||
    !('IntersectionObserver' in window)
  ) {
    entries.forEach(element => {
      element.classList.add('is-visible');
    });

    timeline.style.setProperty('--tl-p', 1);

    return;
  }

  const TRIGGER = 0.8;
  const STAGGER = 0.14;

  timeline.classList.add('tl-ready');
  timeline.style.setProperty('--tl-p', 0);




  const io = new IntersectionObserver(
    records => {
      const entering = records
        .filter(record => record.isIntersecting)
        .sort(
          (a, b) =>
            a.boundingClientRect.top -
            b.boundingClientRect.top
        );

      entering.forEach((record, index) => {
        record.target.style.setProperty(
          '--tl-delay',
          (index * STAGGER).toFixed(2) + 's'
        );

        record.target.classList.add('is-visible');
      });

      records
        .filter(record => !record.isIntersecting)
        .forEach(record => {
          record.target.style.setProperty(
            '--tl-delay',
            '0s'
          );

          record.target.classList.remove('is-visible');
        });
    },
    {
      threshold: 0,
      rootMargin:
        '0px 0px -' +
        ((1 - TRIGGER) * 100) +
        '% 0px'
    }
  );

  entries.forEach(element => {
    io.observe(element);
  });




  let current = 0;
  let target = 0;
  let rafId = 0;

  function computeTarget() {
    const rect = timeline.getBoundingClientRect();

    const lineTop = rect.top + 8;
    const lineH = Math.max(rect.height - 16, 1);

    target = Math.min(
      Math.max(
        (window.innerHeight * TRIGGER - lineTop) / lineH,
        0
      ),
      1
    );
  }

  function tick() {
    rafId = 0;

    computeTarget();

    current += (target - current) * 0.16;

    if (Math.abs(target - current) < 0.0008) {
      current = target;
    }

    timeline.style.setProperty(
      '--tl-p',
      current.toFixed(4)
    );

    if (current !== target) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function schedule() {
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  window.addEventListener('scroll', schedule, {
    passive: true
  });

  window.addEventListener('resize', schedule, {
    passive: true
  });

  window.addEventListener('load', schedule);

  schedule();
})();




const heroSection = document.querySelector('.hero-banner');

if (heroSection) {
  let heroWasOutOfView = false;

  const heroObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && heroWasOutOfView) {
        heroSection.classList.add('hero-reentering');
      } else if (!entry.isIntersecting) {
        heroWasOutOfView = true;

        heroSection.classList.remove('hero-reentering');
      }
    },
    {
      threshold: 0.15
    }
  );

  heroObserver.observe(heroSection);
}



const aboutObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      entry.target
        .querySelectorAll('.about-reveal')
        .forEach(element => {
          element.classList.toggle(
            'about-visible',
            entry.isIntersecting
          );
        });
    });
  },
  {
    threshold: 0.18
  }
);

const aboutSection = document.getElementById('about');

if (aboutSection) {
  aboutObserver.observe(aboutSection);
}