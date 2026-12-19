const navLinks=[...document.querySelectorAll('.section-nav a')];
const sections=[...document.querySelectorAll('.guide-section')];
const nav=document.querySelector('.section-nav');
function syncNavigation(){
  const limit=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)+1;
  const current=sections.findLast(section=>section.getBoundingClientRect().top<=limit)||sections[0];
  const active=navLinks.find(link=>link.hash==='#'+current.id);
  if(!active||active.hasAttribute('aria-current'))return;
  nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  active.setAttribute('aria-current','location');
  const bounds=active.getBoundingClientRect();
  if(bounds.left<0||bounds.right>nav.clientWidth)nav.scrollLeft+=bounds.left+(bounds.width-nav.clientWidth)/2;
}
window.addEventListener('scroll',syncNavigation,{passive:true});
window.addEventListener('resize',syncNavigation);
window.addEventListener('load',syncNavigation);
syncNavigation();

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px 50px 0px', threshold:0.04});
  for (const section of sections) {
    for (const target of section.firstElementChild.children) {
      target.classList.add('reveal');
      observer.observe(target);
    }
  }
  document.documentElement.classList.add('reveal-ready');
}

document.querySelectorAll('.guide-section .diagram').forEach(diagram => {
  const width = diagram.scrollWidth;
  const height = diagram.offsetHeight;
  const viewport = document.createElement('div');
  viewport.className = 'diagram-viewport';
  viewport.style.maxWidth = width + 'px';
  diagram.before(viewport);
  viewport.append(diagram);
  diagram.style.width = width + 'px';
  diagram.style.transformOrigin = 'top left';
  function fit() {
    const scale = Math.min(1, viewport.clientWidth / width);
    diagram.style.transform = 'scale(' + scale + ')';
    viewport.style.height = height * scale + 'px';
  }
  new ResizeObserver(fit).observe(viewport);
  fit();
});

const planerkaOrigin = '';
const form = document.querySelector('.subscription-form');
const consents = form.querySelector('.consents');
const message = form.querySelector('[role=status]');
const submit = form.querySelector('button');

form.addEventListener('focusin', () => {
  if (planerkaOrigin) consents.hidden = false;
  else message.textContent = 'Подписка пока недоступна. Адрес не отправлен.';
});
form.querySelector('a').href = planerkaOrigin + '/privacy';
form.querySelector('[type=checkbox]').disabled = !planerkaOrigin;

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!planerkaOrigin || submit.disabled) return;
  submit.disabled = true;
  message.textContent = 'Отправляем…';
  try {
    const response = await fetch(planerkaOrigin + '/styleguide/subscriptions', {
      method: 'POST',
      body: new FormData(form),
      credentials: 'omit'
    });
    const data = await response.json();
    if (response.status === 422) {
      message.textContent = data.error;
      return;
    }
    if (response.status !== 201 || !data.subscribed) throw Error();
    form.querySelector('.subscription-row').hidden = true;
    consents.hidden = true;
    message.textContent = 'Вы подписаны, сообщим о запуске.';
  } catch {
    message.textContent = 'Не удалось подтвердить подписку. Попробуйте позже.';
  } finally {
    submit.disabled = false;
  }
});
