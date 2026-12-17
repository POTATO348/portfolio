// Dark and light theme toggle

const root = document.documentElement;

const aboutAvatar = document.getElementById('aboutAvatar');
const heroAvatar = document.getElementById('heroAvatar');

const themeLogo = document.getElementById('themeLogo');
const themeLabel = document.getElementById('themeLabel');
const themeLabelMobile = document.getElementById('themeLabelMobile');

let aboutAvatarHovered = false;
let aboutAvatarTapped = false;

let heroAvatarHovered = false;
let heroAvatarTapped = false;


// Update hero avatar image based on theme and hover state

function updateHeroAvatarSource() {
  if (!heroAvatar) return;

  const theme =
    root.getAttribute('data-theme') === 'light'
      ? 'light'
      : 'dark';

  const source =
    heroAvatarHovered || heroAvatarTapped
      ? heroAvatar.dataset[`${theme}Hover`]
      : heroAvatar.dataset[theme];

  if (
    source &&
    heroAvatar.src !== new URL(source, document.baseURI).href
  ) {
    heroAvatar.src = source;
  }
}


// Hero avatar events

if (heroAvatar) {
  heroAvatar.addEventListener('click', () => {
    if (window.matchMedia('(hover: none)').matches) {
      heroAvatarHovered = false;
    }

    heroAvatarTapped = !heroAvatarTapped;

    updateHeroAvatarSource();
  });

  heroAvatar.addEventListener('mouseenter', () => {
    heroAvatarHovered = true;
    updateHeroAvatarSource();
  });

  heroAvatar.addEventListener('mouseleave', () => {
    heroAvatarHovered = false;
    updateHeroAvatarSource();
  });
}




function updateAboutAvatarSource() {
  if (!aboutAvatar) return;

  const theme =
    root.getAttribute('data-theme') === 'light'
      ? 'light'
      : 'dark';

  const source =
    aboutAvatarHovered || aboutAvatarTapped
      ? aboutAvatar.dataset[`${theme}Hover`]
      : aboutAvatar.dataset[theme];

  if (
    source &&
    aboutAvatar.src !== new URL(source, document.baseURI).href
  ) {
    aboutAvatar.src = source;
  }
}




if (aboutAvatar) {
  aboutAvatar.addEventListener('click', () => {
    if (window.matchMedia('(hover: none)').matches) {
      aboutAvatarHovered = false;
    }

    aboutAvatarTapped = !aboutAvatarTapped;

    updateAboutAvatarSource();
  });

  aboutAvatar.addEventListener('mouseenter', () => {
    aboutAvatarHovered = true;
    updateAboutAvatarSource();
  });

  aboutAvatar.addEventListener('mouseleave', () => {
    aboutAvatarHovered = false;
    updateAboutAvatarSource();
  });

  aboutAvatar.addEventListener('focus', () => {
    aboutAvatarHovered = true;
    updateAboutAvatarSource();
  });

  aboutAvatar.addEventListener('blur', () => {
    aboutAvatarHovered = false;
    updateAboutAvatarSource();
  });
}




function applyTheme(theme) {
  root.setAttribute('data-theme', theme);

  if (themeLabel) {
    themeLabel.textContent = theme;
  }

  if (themeLabelMobile) {
    themeLabelMobile.textContent = theme + ' mode';
  }

  if (themeLogo) {
    const source =
      theme === 'light'
        ? themeLogo.dataset.light
        : themeLogo.dataset.dark;

    if (
      source &&
      themeLogo.src !== new URL(source, document.baseURI).href
    ) {
      themeLogo.src = source;
    }
  }

  updateHeroAvatarSource();
  updateAboutAvatarSource();

  try {
    localStorage.setItem('ad-theme', theme);
  } catch (error) {
   
  }
}




function getPreferredTheme() {
  try {
    const saved = localStorage.getItem('ad-theme');

    if (saved) {
      return saved;
    }
  } catch (error) {
   
  }

  return 'dark';
}




applyTheme(getPreferredTheme());




function toggleTheme() {
  const next =
    root.getAttribute('data-theme') === 'light'
      ? 'dark'
      : 'light';

  applyTheme(next);
}




const themeToggle = document.getElementById('themeToggle');

if (themeToggle) {
  themeToggle.addEventListener('click', toggleTheme);
}




const themeToggleMobile =
  document.getElementById('themeToggleMobile');

if (themeToggleMobile) {
  themeToggleMobile.addEventListener('click', toggleTheme);
}