
const reservation = document.querySelector('#reserva');
const picker = reservation.elements.service;
const notice = document.querySelector('#reserva-estado');

const comboGrid = document.querySelector('#comparacion');
comboGrid.innerHTML = combos.map(({id, name, price, includes, conditions}) => {
  const message = 'Hola, quisiera consultar el precio y disponibilidad de ' + name + '.';
  const whatsapp = 'https://wa.me/50585527734?text=' + encodeURIComponent(message);
  return `<article class="card combo-card"><div>
    <h3>${name}</h3>
    <p class="combo-price">${price}</p>
    <p>${includes}</p>
    <p class="combo-conditions">${conditions}</p>
    <div class="combo-actions">
      <a class="button wa-cta" href="${whatsapp}" target="_blank" rel="noopener"><img class="wa-icon" src="./assets/whatsapp.svg" alt="" width="20" height="20">Cotizá por WhatsApp</a>
      <a class="outline" href="#reservas" data-combo="${id}">Elegir servicio</a>
    </div>
  </div></article>`;
}).join('');

picker.append(new Option('Elegí un servicio', ''), ...Object.entries(options).map(([id, name]) => new Option(name, id)));
reservation.elements.date.min = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Managua'}).format(new Date());

comboGrid.addEventListener('click', event => {
  const choice = event.target.closest('[data-combo]');
  if (choice) {
    picker.value = choice.dataset.combo;
    reservation.elements.name.focus({preventScroll: true});
  }
});

reservation.addEventListener('submit', event => {
  event.preventDefault();
  const {name, plate: inputPlate, phone, service, date, time} = Object.fromEntries(new FormData(reservation));
  const plate = normalizePlate(inputPlate.trim());
  if (!name.trim() || !/^[A-Z0-9]{4,12}$/.test(plate) || !Object.hasOwn(options, service)) {
    notice.textContent = 'Completá el nombre, el servicio y una placa ficticia de 4 a 12 letras o números.';
    return;
  }
  const contact = whatsappNumber(phone);
  if (phone.trim() && !contact) {
    notice.textContent = 'Indicá un WhatsApp de Nicaragua o un número internacional con + y código de país.';
    return;
  }
  try {
    addDemoReservation({id: crypto.randomUUID(), name: name.trim(), plate, phone: contact, service, date, time});
    reservation.reset();
    notice.textContent = 'Cita pendiente. Podés verla en Administrador desde este navegador.';
  } catch {
    notice.textContent = 'No se pudo guardar la cita en este navegador.';
  }
});


const landingHeader = document.querySelector('.site-header');
const landing = document.querySelector('.leones-landing');
if (landingHeader && landing && 'ResizeObserver' in window) {
  const updateHeaderHeight = () => {
    landing.style.setProperty('--header-height', landingHeader.offsetHeight + 'px');
  };
  updateHeaderHeight();
  new ResizeObserver(updateHeaderHeight).observe(landingHeader);
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const heroSlides = [...hero.querySelectorAll('.hero-slide')];
const motionToggle = hero.querySelector('.hero-motion');
let currentSlide = 0;
let advanceTimer;
let userPaused = false;
let heroVisible = true;

function canRotate() {
  return !reducedMotion.matches && !userPaused && heroVisible && !document.hidden;
}

function scheduleSlide() {
  clearTimeout(advanceTimer);
  if (canRotate()) advanceTimer = setTimeout(advanceSlide, 6200);
}

async function advanceSlide() {
  const nextIndex = (currentSlide + 1) % heroSlides.length;
  const nextSlide = heroSlides[nextIndex];
  if (!nextSlide.hasAttribute('src')) nextSlide.src = nextSlide.dataset.src;
  try {
    await nextSlide.decode();
  } catch {
    // Keep the current image on screen if a frame cannot be loaded.
    return;
  }
  if (!canRotate()) return;

  heroSlides.forEach(slide => slide.classList.remove('is-outgoing'));
  const previousSlide = heroSlides[currentSlide];
  previousSlide.classList.add('is-outgoing');
  previousSlide.classList.remove('is-current');
  nextSlide.classList.add('is-current');
  currentSlide = nextIndex;
  scheduleSlide();
}

function updateMotion() {
  motionToggle.hidden = reducedMotion.matches;
  motionToggle.textContent = userPaused ? '▶' : 'Ⅱ';
  motionToggle.setAttribute('aria-label', userPaused ? 'Reproducir carrusel de portada' : 'Pausar carrusel de portada');
  scheduleSlide();
}

motionToggle.addEventListener('click', () => {
  userPaused = !userPaused;
  updateMotion();
});
reducedMotion.addEventListener('change', updateMotion);
document.addEventListener('visibilitychange', scheduleSlide);

const editorialEasing = 'cubic-bezier(.22, 1, .36, 1)';
if (!reducedMotion.matches && typeof Element.prototype.animate === 'function') {
  hero.querySelectorAll('.hero-line > span').forEach((line, index) => {
    line.animate([{transform: 'translateY(112%)', opacity: 0}, {transform: 'translateY(0)', opacity: 1}], {
      duration: 800, delay: 100 + 145 * index, easing: editorialEasing, fill: 'backwards',
    });
  });
}

if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    scheduleSlide();
  }, {threshold: .12}).observe(hero);

  const titleObserver = new IntersectionObserver((entries, observer) => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reducedMotion.matches || typeof target.animate !== 'function') continue;
      target.animate([{transform: 'translateY(22px)', opacity: 0}, {transform: 'translateY(0)', opacity: 1}], {
        duration: 730, easing: editorialEasing,
      });
    }
  }, {threshold: .2});
  document.querySelectorAll('.leones-landing .section h2').forEach(title => titleObserver.observe(title));
}
updateMotion();
