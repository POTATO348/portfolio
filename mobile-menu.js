

const burgerBtn = document.getElementById('burgerBtn');
const mobileMenu = document.getElementById('mobileMenu');
const mobileOverlay = document.getElementById('mobileOverlay');
const mobileClose = document.getElementById('mobileClose');

function openMenu() {
  if (mobileMenu) {
    mobileMenu.classList.add('open');
  }
}

function closeMenu() {
  if (mobileMenu) {
    mobileMenu.classList.remove('open');
  }
}

if (burgerBtn) {
  burgerBtn.addEventListener('click', openMenu);
}

if (mobileOverlay) {
  mobileOverlay.addEventListener('click', closeMenu);
}

if (mobileClose) {
  mobileClose.addEventListener('click', closeMenu);
}

document.querySelectorAll('.mobile-drawer a').forEach(link => {
  link.addEventListener('click', closeMenu);
});