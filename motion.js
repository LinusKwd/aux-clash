const lobbyDialog = document.querySelector('#join-dialog, #settings-dialog');
const stage = document.querySelector('main');
const canvas = document.querySelector('canvas');
const context = canvas?.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let frame;
let lastDraw = 0;
let width;
let height;
let waveLeft;
let waveRight;

function reduceEffects() {
  return reducedMotion.matches || preferences.performanceMode;
}

function sizeWave() {
  const palette = getComputedStyle(canvas);
  waveLeft = palette.getPropertyValue('--lime').trim();
  waveRight = palette.getPropertyValue('--purple').trim();
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const ratio = preferences.performanceMode ? 1 : Math.min(devicePixelRatio, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

// A mirrored equalizer leaves space for the record in the middle.
function drawWave(time) {
  context.clearRect(0, 0, width, height);
  const gap = width * .16;
  const barCount = preferences.performanceMode ? 10 : 21;
  const step = (width / 2 - gap) / barCount;
  for (let i = 0; i < barCount; i++) {
    const envelope = 1 - i / barCount;
    const pulse = .5 + .24 * Math.sin(time * 4 - i * .7) + .21 * Math.cos(time * 7 + i * 2.4);
    const barHeight = 2 + height * envelope * pulse;
    const offset = gap + step * i;
    const barWidth = step * .58;
    const y = (height - barHeight) / 2;
    context.globalAlpha = .35 + .65 * envelope;
    context.fillStyle = waveLeft;
    context.fillRect(width / 2 - offset - barWidth, y, barWidth, barHeight);
    context.fillStyle = waveRight;
    context.fillRect(width / 2 + offset, y, barWidth, barHeight);
  }
}

function animate(time) {
  if (time - lastDraw >= 1000 / 30) {
    drawWave(time / 1000);
    lastDraw = time;
  }
  frame = requestAnimationFrame(animate);
}

function updateMotion() {
  cancelAnimationFrame(frame);
  if (reduceEffects()) {
    resetHands();
    if (width && height) drawWave(0);
  } else if (width && !lobbyDialog.open && !document.hidden) {
    frame = requestAnimationFrame(animate);
  }
}

function resetHands() {
  stage.style.removeProperty('--pan-x');
  stage.style.removeProperty('--pan-y');
}

stage.addEventListener('pointermove', event => {
  if (reduceEffects() || event.pointerType !== 'mouse') return;
  const x = event.clientX / innerWidth - .5;
  const y = event.clientY / innerHeight - .5;
  stage.style.setProperty('--pan-x', x * 18 + 'px');
  stage.style.setProperty('--pan-y', y * 12 + 'px');
});

stage.addEventListener('pointerleave', resetHands);
function refreshMotion() {
  resetHands();
  renderCovers();
  if (canvas) {
    sizeWave();
    updateMotion();
  }
}

window.addEventListener('preferencechange', ({ detail }) => {
  if (detail === 'performanceMode') refreshMotion();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) refreshMotion();
});
if (canvas) {
  new ResizeObserver(refreshMotion).observe(canvas);
  lobbyDialog.addEventListener('toggle', updateMotion);
  document.addEventListener('visibilitychange', updateMotion);
  reducedMotion.addEventListener('change', updateMotion);
  sizeWave();
  updateMotion();
}

// Local cover selection from Deezer, based on the most-streamed albums on Spotify.
const albums = [
  'starboy', 'sour', 'astroworld', 'divide',
  'damn', 'future-nostalgia', 'blonde', 'evolve',
  'am', 'when-we-all-fall-asleep', 'dont-smile-at-me', 'hit-me-hard-and-soft',
  'scorpion', 'lover', 'beerbongs-and-bentleys', 'midnights',
  'stoney', 'sos', 'harrys-house', 'beauty-behind-the-madness',
  'justice', 'doo-wops-and-hooligans', '1989', 'after-hours',
  'debi-tirar-mas-fotos', 'goodbye-and-good-riddance', 'fine-line', 'the-eminem-show',
  'graduation', 'un-verano-sin-ti', 'reputation', 'views',
  'born-to-die', 'hollywoods-bleeding', '21', 'a-rush-of-blood-to-the-head'
];

const reel = document.querySelector('.cover-reel');
const coversPerRow = 12;

function renderCovers() {
  const lite = preferences.performanceMode;
  if (reel.dataset.lite === String(lite)) return;
  reel.dataset.lite = lite;
  reel.replaceChildren();
  const columns = lite ? 5 : coversPerRow;
  const count = lite ? 10 : albums.length;
  for (let start = 0; start < count; start += columns) {
    const track = document.createElement('div');
    track.className = 'cover-track';
    const row = albums.slice(start, start + columns);
    // Only the scrolling wall needs a second copy for the seamless loop.
    for (const album of lite ? row : row.concat(row)) {
      const cover = new Image();
      cover.alt = '';
      cover.decoding = 'async';
      cover.src = 'covers/' + album + '.jpg';
      track.append(cover);
    }
    reel.append(track);
  }
}
renderCovers();
