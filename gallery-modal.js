

const track = document.getElementById('galleryTrack');

function createGalleryGroup(isDuplicate) {
  const group = document.createElement('div');

  group.className = 'gallery-group';

  if (isDuplicate) {
    group.setAttribute('aria-hidden', 'true');
  }

  window.galleryImgs.forEach((src, index) => {
    const img = document.createElement('img');

    img.src = src;
    img.alt = isDuplicate ? '' : `Gallery image ${index + 1}`;

    img.onerror = function () {
      this.src =
        'https://placehold.co/220x150/131c30/ffb454?text=Photo';
    };

    img.addEventListener('click', () => {
      openShots(window.galleryImgs, 'Gallery', index);
    });

    group.appendChild(img);
  });

  return group;
}

if (track) {
  track.appendChild(createGalleryGroup(false));
  track.appendChild(createGalleryGroup(true));
}


// Modal elements

const viewModal = document.getElementById('viewModal');
const modalImg = document.getElementById('modalImg');
const modalCaption = document.getElementById('modalCaption');

let currentSet = [];
let currentIndex = 0;
let currentLabel = '';
let currentCertLabels = [];
let currentCertView = false;
const mobileShotGrid = document.getElementById('mobileShotGrid');


// Open project/gallery images

function openShots(set, label, startIndex = 0) {
  if (!viewModal) return;

  currentSet = set;
  currentLabel = label;
  currentIndex = startIndex;
  currentCertLabels = [];
  currentCertView = false;
  activeMobileShotTile = null;
  viewModal.classList.remove('cert-view', 'mobile-shot-grid-open', 'mobile-shot-detail-open');
  if (mobileShotGrid) {
    mobileShotGrid.hidden = true;
    mobileShotGrid.replaceChildren();
  }

  if (
    mobileShotGrid &&
    label === 'IRIS Scanner' &&
    set === window.irisShots &&
    window.matchMedia('(max-width: 860px)').matches
  ) {
    renderMobileShotGrid();
    viewModal.classList.add('mobile-shot-grid-open', 'open');
    return;
  }

  renderModal();
  viewModal.classList.add('open');
}

function renderMobileShotGrid() {
  const heading = document.createElement('h2');
  heading.className = 'mobile-shot-grid-title';
  heading.textContent = currentLabel;

  const hint = document.createElement('span');
  hint.textContent = currentSet.length + ' screenshots · tap any image to view';
  heading.appendChild(hint);
  mobileShotGrid.appendChild(heading);

  currentSet.forEach((src, index) => {
    const tile = document.createElement('button');
    const image = document.createElement('img');
    tile.type = 'button';
    tile.className = 'mobile-shot-tile';
    tile.setAttribute('aria-label', 'View IRIS Scanner screenshot ' + (index + 1) + ' of ' + currentSet.length);
    image.src = src;
    image.alt = 'IRIS Scanner screenshot ' + (index + 1);
    image.loading = 'lazy';
    image.decoding = 'async';
    tile.appendChild(image);
    tile.addEventListener('click', () => openMobileShotDetail(index));
    mobileShotGrid.appendChild(tile);
  });

  mobileShotGrid.hidden = false;
}

function openMobileShotDetail(index) {
  currentIndex = index;
  renderModal();
  mobileShotGrid.hidden = true;
  viewModal.classList.remove('mobile-shot-grid-open');
  viewModal.classList.add('mobile-shot-detail-open');
}


// Display current image

function renderModal() {
  if (!modalImg || !modalCaption || currentSet.length === 0) {
    return;
  }

  modalImg.src = currentSet[currentIndex];

  modalImg.onerror = function () {
    this.src =
      'https://placehold.co/700x500/131c30/ffb454?text=Image';
  };

  const caption = currentCertView
    ? currentCertLabels[currentIndex]
    : currentLabel;

  modalCaption.textContent =
    caption + ' — ' + (currentIndex + 1) + ' / ' + currentSet.length;
}


// Close modal

function closeModal() {
  if (!viewModal) return;

  viewModal.classList.remove('open', 'cert-view', 'mobile-shot-grid-open', 'mobile-shot-detail-open');
  currentCertView = false;
  if (mobileShotGrid) {
    mobileShotGrid.hidden = true;
    mobileShotGrid.replaceChildren();
  }
}


// Modal buttons

const modalClose = document.getElementById('modalClose');
const modalPrev = document.getElementById('modalPrev');
const modalNext = document.getElementById('modalNext');

if (modalClose) {
  modalClose.addEventListener('click', closeModal);
}

if (modalPrev) {
  modalPrev.addEventListener('click', () => {
    if (currentSet.length === 0) return;

    currentIndex =
      (currentIndex - 1 + currentSet.length) % currentSet.length;

    renderModal();
  });
}

if (modalNext) {
  modalNext.addEventListener('click', () => {
    if (currentSet.length === 0) return;

    currentIndex = (currentIndex + 1) % currentSet.length;

    renderModal();
  });
}

if (viewModal) {
  viewModal.addEventListener('click', event => {
    if (event.target === viewModal) {
      closeModal();
    }
  });
}


// Certification modal

function openCertModal(src, label) {
  if (!viewModal) return;
  viewModal.classList.remove('mobile-shot-grid-open', 'mobile-shot-detail-open');
  if (mobileShotGrid) {
    mobileShotGrid.hidden = true;
    mobileShotGrid.replaceChildren();
  }

  const certCards = Array.from(
    document.querySelectorAll('#certGrid .cert-card')
  );

  const certs = certCards.map(card => {
    const image = card.querySelector('img');
    const handler = card.getAttribute('onclick');

    const match = handler?.match(
      /openCertModal\('([^']+)','([^']+)'\)/
    );

    return {
      src: match?.[1] || image?.getAttribute('src') || '',
      label: match?.[2] || image?.alt || ''
    };
  });

  currentSet = certs.map(cert => cert.src);
  currentCertLabels = certs.map(cert => cert.label);

  currentIndex = Math.max(
    0,
    currentSet.findIndex(certSrc => certSrc === src)
  );

  currentLabel = label;
  currentCertView = true;

  viewModal.classList.add('cert-view');

  renderModal();

  viewModal.classList.add('open');
}


// Certification swipe navigation

let certSwipeStartX = 0;

if (viewModal) {
  viewModal.addEventListener('pointerdown', event => {
    if (!currentCertView || event.pointerType === 'mouse') {
      return;
    }

    certSwipeStartX = event.clientX;
  });

  viewModal.addEventListener('pointerup', event => {
    if (!currentCertView || event.pointerType === 'mouse') {
      return;
    }

    const deltaX = event.clientX - certSwipeStartX;

    if (Math.abs(deltaX) < 45 || currentSet.length === 0) {
      return;
    }

    currentIndex =
      (
        currentIndex +
        (deltaX < 0 ? 1 : -1) +
        currentSet.length
      ) % currentSet.length;

    currentLabel = currentCertLabels[currentIndex];
    currentCertView = true;

    renderModal();
  });
}


// Expose functions and arrays for existing inline HTML onclick attributes.

window.openShots = openShots;
window.openCertModal = openCertModal;
window.closeModal = closeModal;

window.irisShots = window.irisShots;
window.hrisShots = window.hrisShots;