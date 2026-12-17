

const barTimers = new WeakMap();

const barObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      const bars = entry.target.querySelectorAll('.ruler-fill');

      const timers = barTimers.get(entry.target) || [];

  

      timers.forEach(timer => {
        clearTimeout(timer);
      });

      barTimers.set(entry.target, []);


      if (entry.isIntersecting) {

   

        bars.forEach(bar => {
          bar.style.width = '0%';
        });


        requestAnimationFrame(() => {
          const nextTimers = [];

          bars.forEach((bar, index) => {
            nextTimers.push(
              setTimeout(() => {
                bar.style.width = bar.dataset.w || '0%';
              }, index * 90)
            );
          });

          barTimers.set(entry.target, nextTimers);
        });

      } else {



        bars.forEach(bar => {
          bar.style.width = '0%';
        });

      }
    });
  },
  {
    threshold: 0.25
  }
);


document.querySelectorAll('.skill-cat').forEach(category => {
  barObserver.observe(category);
});