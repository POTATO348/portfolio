

const roles = [
  'Mobile Application Developer',
  'Front-End Developer',
  'UI/UX Designer',
  'IT Tech'
];

let ri = 0;
let ci = 0;
let deleting = false;

const roleEl = document.getElementById('typingRole');

function typeLoop() {
  if (!roleEl) return;

  const current = roles[ri];

  if (!deleting) {
    ci++;

    roleEl.innerHTML =
      current.slice(0, ci) +
      '<span class="cursor">▌</span>';

    if (ci === current.length) {
      deleting = true;
      setTimeout(typeLoop, 1300);
      return;
    }
  } else {
    ci--;

    roleEl.innerHTML =
      current.slice(0, ci) +
      '<span class="cursor">▌</span>';

    if (ci === 0) {
      deleting = false;
      ri = (ri + 1) % roles.length;
    }
  }

  setTimeout(typeLoop, deleting ? 40 : 70);
}

if (roleEl) {
  typeLoop();
}