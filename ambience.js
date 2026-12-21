(() => {
  const lobby = document.querySelector('.lobby-shell');
  const music = new Audio('lobby-groove.wav');
  music.loop = true;
  const positionKey = 'aux-lobby-groove-time';
  function restorePosition() {
    const position = Number(sessionStorage.getItem(positionKey));
    if (Number.isFinite(position) && position >= 0) music.currentTime = position;
  }
  restorePosition();

  const grid = document.querySelector('.lobby-grid');
  function sync() {
    music.volume = 0.8 * (preferences.volume('lobby') / 100);
    if (!preferences.volume('lobby') || (document.hidden && !document.hasFocus()) || lobby?.hidden || grid?.hidden) {
      music.pause();
    } else if (music.paused) {
      // Some browsers require a user gesture before the first audible play.
      music.play().catch(error => {
        if (!['NotAllowedError', 'AbortError'].includes(error.name)) console.warn(error);
      });
    }
  }

  const observer = new MutationObserver(sync);
  for (const element of [lobby, grid]) {
    if (element) observer.observe(element, { attributeFilter: ['hidden'] });
  }
  for (const event of ['click', 'keydown', 'pointerup', 'visibilitychange']) {
    document.addEventListener(event, sync, true);
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) restorePosition();
    sync();
  });
  window.addEventListener('preferencechange', sync);
  window.addEventListener('pagehide', () => {
    music.pause();
    sessionStorage.setItem(positionKey, String(music.currentTime));
  });
  sync();
})();

// Generate the roll locally so the last hit lines up with the shared reveal time.
function playDrumroll(durationMs, remainingMs) {
  if (!window.AudioContext || document.hidden) return;
  const context = new AudioContext();
  const gain = context.createGain();
  const source = context.createBufferSource();
  const seconds = durationMs / 1000;
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.ceil((seconds + 1) * rate), rate);
  const samples = buffer.getChannelData(0);
  const tau = 2 * Math.PI;

  // Alternate sticks, accelerating into a crescendo. Each hit has a pitched
  // drum head and a short, bright burst of snare wire noise.
  let beat = 0;
  for (let start = 0; start < seconds - .065;) {
    const progress = start / seconds;
    const velocity = (.22 + .55 * progress) * (beat % 4 === 0 ? 1 : .75);
    const pitch = beat % 2 ? 181 : 194;
    const offset = Math.floor(start * rate);
    let previous = 0;
    for (let i = 0; i < .16 * rate; i++) {
      const t = i / rate;
      const noise = Math.random() * 2 - 1;
      const wires = (noise - .57 * previous) * Math.exp(-32 * t);
      const head = Math.sin(tau * (pitch * t + .75 * (1 - Math.exp(-100 * t)))) * Math.exp(-40 * t);
      samples[offset + i] += velocity * (.35 * wires + .48 * head);
      previous = noise;
    }
    beat++;
    start += .107 - .072 * progress;
  }

  // A low impact and a short shimmering chord mark the winner.
  const impact = Math.floor(seconds * rate);
  for (let i = impact; i < samples.length; i++) {
    const t = (i - impact) / rate;
    const bass = Math.sin(tau * (64 * t + 3 * (1 - Math.exp(-34 * t))));
    const chord = Math.sin(tau * 523.25 * t) + Math.sin(tau * 659.25 * t) + Math.sin(tau * 784 * t);
    samples[i] += .49 * bass * Math.exp(-10 * t) + .09 * chord * Math.exp(-5 * t)
      + .27 * (Math.random() * 2 - 1) * Math.exp(-9 * t);
  }
  source.buffer = buffer;
  source.connect(gain).connect(context.destination);
  function sync() {
    gain.gain.value = document.hidden ? 0 : preferences.volume('songs') / 100;
  }
  function stop() {
    source.onended = null;
    document.removeEventListener('visibilitychange', sync);
    window.removeEventListener('preferencechange', sync);
    if (context.state !== 'closed') context.close();
  }
  source.onended = stop;
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('preferencechange', sync);
  sync();
  source.start(0, Math.max(0, (durationMs - remainingMs) / 1000));
  return stop;
}
