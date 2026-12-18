const desktop = matchMedia('(width > 900px), (width > 720px) and (orientation: landscape)');
const root = document.documentElement;
root.classList.add('js');

function syncArtboardScale() {
  const { innerWidth: width, innerHeight: height } = window;
  root.style.setProperty('--viewport-width', width + 'px');
  if (desktop.matches) {
    const scale = Math.min(width / 1440, height / 900);
    root.style.setProperty('--artboard-scale', scale);
    root.style.setProperty('--desktop-width', width / scale + 'px');
    return;
  }

  const contentHeight = document.body.offsetHeight;
  const sprigRoom = height * .88 - contentHeight;
  root.style.setProperty('--sprig-room', sprigRoom >= 52 ? sprigRoom + 'px' : '0px');
  root.style.setProperty('--artboard-scale', contentHeight > height ? (height - 1) / contentHeight : 1);
}

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
navigation.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.focus();
  }
});

const contact = document.querySelector('.contact-dialog');
document.querySelectorAll('[data-contact]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (!contact.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    contact.querySelector('h2').textContent = link.dataset.contact;
    contact.showModal();
  });
});

const masterDialog = document.querySelector('#master-dialog');
if (masterDialog && masterDialog.showModal) {
  const description = masterDialog.querySelector('.master-description');
  document.querySelectorAll('.master').forEach((card) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'master-details';
    button.textContent = 'Подробнее';
    const name = card.querySelector('h2').textContent;
    button.setAttribute('aria-label', 'Подробнее о мастере: ' + name);
    button.addEventListener('click', () => {
      masterDialog.querySelector('h2').textContent = name;
      const paragraphs = card.querySelectorAll('.master-intro hr + p, :scope > p');
      description.replaceChildren(...Array.from(paragraphs, (paragraph) => paragraph.cloneNode(true)));
      masterDialog.showModal();
      masterDialog.scrollTop = 0;
    });
    card.append(button);
  });
  root.classList.add('master-details-ready');
}

const motionAllowed = matchMedia('(prefers-reduced-motion: no-preference)');

function revealCards(cards, direction) {
  if (!motionAllowed.matches || !direction) return;
  cards.forEach((card, index) => {
    card.getAnimations().forEach(animation => animation.cancel());
    card.animate([
      { opacity: 0.45, transform: 'translateX(' + direction * 14 + 'px)' },
      { opacity: 1, transform: 'none' }
    ], {
      duration: 330,
      delay: (direction > 0 ? index : cards.length - index - 1) * 35,
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'backwards'
    });
  });
}

const slider = document.querySelector('.deal-slider');
if (slider) {
  const deals = [...slider.querySelectorAll('.deal')];
  const dots = slider.querySelector('.dots');
  const pageSize = 3;
  const count = Math.ceil(deals.length / pageSize);
  let page = 0;

  function selectPage(index) {
    const direction = Math.sign(index - page);
    page = (index + count) % count;
    deals.forEach((card, i) => {
      card.hidden = Math.floor(i / pageSize) !== page;
    });
    [...dots.children].forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === page));
    });
    syncArtboardScale();
    revealCards(deals.filter(card => !card.hidden), direction);
  }

  for (let i = 0; i < count; i++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Акции, страница ' + (i + 1));
    button.addEventListener('click', () => selectPage(i));
    dots.append(button);
  }
  slider.querySelector('.prev').addEventListener('click', () => selectPage(page - 1));
  slider.querySelector('.next').addEventListener('click', () => selectPage(page + 1));
  selectPage(0);
}

syncArtboardScale();
window.addEventListener('resize', syncArtboardScale);
document.fonts.ready.then(syncArtboardScale);

const carousel = document.querySelector('.carousel');
if (carousel) {
  const track = carousel.querySelector('.service-grid');
  const cards = [...track.children];
  const dots = [...carousel.querySelectorAll('[data-slide]')];
  const status = carousel.querySelector('[data-slide-status]');
  let current = 0;

  function select(index, announce = true) {
    current = (index + cards.length) % cards.length;
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));
    if (announce) status.textContent = cards[current].querySelector('h2').textContent;
  }

  function show(index) {
    const direction = Math.sign(index - current);
    select(index);
    if (!desktop.matches) {
      track.scrollTo({
        left: cards[current].offsetLeft - track.offsetLeft,
        behavior: motionAllowed.matches && direction ? 'smooth' : 'instant'
      });
    } else {
      for (let i = 0; i < cards.length; i++) {
        track.append(cards[(current + i) % cards.length]);
      }
      revealCards([...track.children], direction);
    }
  }

  carousel.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  });
  dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));
  carousel.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  track.addEventListener('onscrollend' in track ? 'scrollend' : 'scroll', () => {
    if (desktop.matches) return;
    const stride = cards[1].offsetLeft - cards[0].offsetLeft;
    if (stride > 0) select(Math.round(track.scrollLeft / stride), false);
  }, { passive: true });
  desktop.addEventListener('change', () => {
    track.append(...cards);
    if (desktop.matches) track.scrollLeft = 0;
    show(current);
  });
}
