const pondNav = document.querySelector('#pond-nav');
const pondMenu = document.querySelector('#pond-menu');
const widePond = matchMedia('(min-width: 901px)');
const themeButton = document.querySelector('.theme');

function setMenu(open) {
  pondNav.classList.toggle('open', open);
  pondMenu.setAttribute('aria-expanded', String(open));
  pondMenu.textContent = open ? 'close' : 'menu';
}
pondMenu.addEventListener('click', () => setMenu(pondMenu.getAttribute('aria-expanded') !== 'true'));
widePond.addEventListener('change', () => setMenu(false));

function updateThemeButton() {
  const night = document.documentElement.dataset.islandLight === 'night';
  themeButton.textContent = night ? '☀' : '☾';
  themeButton.title = night ? '切换到白天' : '切换到夜晚';
  themeButton.setAttribute('aria-label', themeButton.title);
}

try {
  if (localStorage.getItem('xinqi-pond-island-light') === 'day') {
    document.documentElement.dataset.islandLight = 'day';
  }
} catch {}

updateThemeButton();
themeButton.addEventListener('click', () => {
  const { dataset } = document.documentElement;
  dataset.islandLight = dataset.islandLight === 'night' ? 'day' : 'night';
  try { localStorage.setItem('xinqi-pond-island-light', dataset.islandLight); } catch {}
  updateThemeButton();
});
