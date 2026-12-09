const desktop = matchMedia('(min-width: 1081px)');
function syncArtboardScale() {
  const scale = desktop.matches ? document.documentElement.clientWidth / 1440 : 1;
  document.documentElement.style.setProperty('--artboard-scale', scale);
}
syncArtboardScale();
window.addEventListener('resize', syncArtboardScale);
document.documentElement.classList.add('js');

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

const carousel = document.querySelector('.carousel');
if (carousel) {
  const track = carousel.querySelector('.service-grid');
  const cards = [...track.children];
  const dots = [...carousel.querySelectorAll('[data-slide]')];
  const status = carousel.querySelector('[data-slide-status]');
  const mobile = matchMedia('(max-width: 720px)');
  let current = 0;

  function select(index, announce = true) {
    current = (index + cards.length) % cards.length;
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));
    if (announce) status.textContent = cards[current].querySelector('h2').textContent;
  }

  function show(index) {
    select(index);
    if (mobile.matches) {
      track.scrollLeft = cards[current].offsetLeft - track.offsetLeft;
    } else {
      for (let i = 0; i < cards.length; i++) {
        track.append(cards[(current + i) % cards.length]);
      }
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
  track.addEventListener('scroll', () => {
    if (!mobile.matches) return;
    const stride = cards[1].offsetLeft - cards[0].offsetLeft;
    if (stride > 0) select(Math.round(track.scrollLeft / stride), false);
  }, { passive: true });
  mobile.addEventListener('change', () => {
    track.append(...cards);
    if (!mobile.matches) track.scrollLeft = 0;
    show(current);
  });
}
