const dialog = document.querySelector('dialog');
const player = dialog.querySelector('video');
const chapters = [...dialog.querySelectorAll('[data-at]')];
const selector = dialog.querySelector('select');
const errorMessage = dialog.querySelector('.play-error');
const links = document.querySelectorAll('nav a');
const reflection = document.getElementById('reflection');

function showSection() {
  const reading = reflection.getBoundingClientRect().top < window.innerHeight * 0.45 ||
    (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.body.scrollHeight - 2);
  links[Number(reading)].setAttribute('aria-current', 'location');
  links[Number(!reading)].removeAttribute('aria-current');
}

showSection();
window.addEventListener('scroll', showSection, { passive: true });
window.addEventListener('resize', showSection);

function play() {
  errorMessage.hidden = true;
  player.play().catch(err => {
    if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') errorMessage.hidden = false;
  });
}

document.querySelector('.play').addEventListener('click', event => {
  if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  dialog.showModal();
  play();
});

dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => player.pause());

function seek(time) {
  player.currentTime = Number(time);
  play();
}
chapters.forEach(button => button.addEventListener('click', () => seek(button.dataset.at)));
selector.addEventListener('change', () => seek(selector.value));

player.addEventListener('timeupdate', () => {
  let active;
  for (const button of chapters) {
    if (player.currentTime >= Number(button.dataset.at)) active = button;
  }
  for (const button of chapters) {
    if (button === active) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }
  const value = active ? active.dataset.at : '0';
  if (selector.value !== value) selector.value = value;
});
