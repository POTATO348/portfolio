

document
  .querySelectorAll('.cert-card, .gallery-track img, .proj-img')
  .forEach(target => {

    target.addEventListener('click', () => {
      target.classList.toggle('is-color');
    });

  });