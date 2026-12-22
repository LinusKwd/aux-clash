// Each tab represents a separate player, even on the same computer.
const preferences = (() => {
  const key = 'aux-preferences';
  const touchDevice = matchMedia('(pointer: coarse) and (hover: none)').matches;
  function readPreferences() {
    const values = {
      songs: 100, lobby: 20, muted: false, streamer: false,
      performanceMode: touchDevice
    };
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      for (const name of Object.keys(values)) {
        const value = saved?.[name];
        if (typeof value !== typeof values[name]) continue;
        if (typeof value === 'number' && !(value >= 0 && value <= 100)) continue;
        values[name] = value;
      }
    } catch { /* Ignore malformed saved preferences. */ }
    return values;
  }
  let values = readPreferences();
  function showPerformanceNotice() {
    const noticeKey = 'aux-performance-notice';
    if (!touchDevice || !values.performanceMode || sessionStorage.getItem(noticeKey)) return;
    const notice = document.createElement('div');
    notice.id = 'performance-notice';
    notice.setAttribute('role', 'status');
    notice.setAttribute('popover', 'manual');
    document.body.append(notice);
    notice.showPopover?.();
    notice.textContent = 'Performance mode is now enabled.';
    sessionStorage.setItem(noticeKey, 'shown');
    setTimeout(() => notice.remove(), 3200);
  }
  window.addEventListener('pagehide', () => document.querySelector('#performance-notice')?.remove());
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      values = readPreferences();
      refresh();
    }
    showPerformanceNotice();
  });

  const button = document.createElement('button');
  button.id = 'preferences-button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
    <path d="M10 2h4l.6 2.4 2 .9 2.2-1.2 2.8 2.8-1.2 2.2.9 2 2.2.6v4l-2.2.6-.9 2 1.2 2.2-2.8 2.8-2.2-1.2-2 .9-.6 2.4h-4L9.4 23l-2-.9-2.2 1.2-2.8-2.8 1.2-2.2-.9-2-2.2-.6v-4l2.2-.6.9-2-1.2-2.2 2.8-2.8 2.2 1.2 2-.9Z" transform="translate(1.8 .35) scale(.85)"/>
    <circle cx="12" cy="12" r="3.5"/></svg>
    <span>Settings</span>`;
  const panel = document.createElement('dialog');
  panel.id = 'preferences';
  panel.setAttribute('aria-labelledby', 'preferences-title');
  panel.innerHTML = `
    <header>
      <h2 id="preferences-title">Player settings</h2>
      <p>Only you · Saved in this tab</p>
    </header>
    <section aria-labelledby="audio-heading">
      <h3 id="audio-heading">Audio</h3>
      <label>Mute all music <input type="checkbox" name="muted" role="switch"></label>
      <label>Song previews &amp; clips <span></span>
        <input type="range" name="songs" aria-label="Song previews and clips"></label>
      <label>Lobby &amp; menu music <span></span>
        <input type="range" name="lobby" aria-label="Lobby and menu music"></label>
    </section>
    <section aria-labelledby="display-heading">
      <h3 id="display-heading">Display &amp; privacy</h3>
      <label>Performance mode <input type="checkbox" name="performanceMode" role="switch" aria-describedby="performance-info"></label>
      <p id="performance-info">Fewer background images and no animations.</p>
      <label>Streamer mode <input type="checkbox" name="streamer" role="switch" aria-describedby="streamer-info"></label>
      <p id="streamer-info">Hide your profile and lobby code on screen.</p>
    </section>
    <form method="dialog"><button class="action">Done</button></form>`;
  const toolbar = document.createElement('div');
  toolbar.id = 'user-tools';
  toolbar.append(button);
  document.body.append(toolbar, panel);
  button.onclick = () => panel.showModal();
  function refresh() {
    document.documentElement.classList.toggle('performance-mode', values.performanceMode);
    button.classList.toggle('private-mode', values.streamer);
    button.title = 'Settings' + (values.streamer ? ' · Streamer mode' : '');
    button.setAttribute('aria-label', button.title + (values.muted ? ' · Muted' : ''));
    for (const input of panel.querySelectorAll('input')) {
      const value = values[input.name];
      if (input.type === 'checkbox') input.checked = value;
      else {
        input.value = value;
        input.previousElementSibling.textContent = value + '%';
        input.disabled = values.muted;
      }
    }
  }
  panel.oninput = ({ target }) => {
    values[target.name] = target.type === 'checkbox' ? target.checked : target.valueAsNumber;
    sessionStorage.setItem(key, JSON.stringify(values));
    refresh();
    if (!values.performanceMode) document.querySelector('#performance-notice')?.remove();
    window.dispatchEvent(new CustomEvent('preferencechange', { detail: target.name }));
  };
  refresh();
  return {
    get performanceMode() { return values.performanceMode; },
    get streamer() { return values.streamer; },
    volume(channel) { return values.muted ? 0 : values[channel]; }
  };
})();

// Shared by the main menu and waiting lobby.
(() => {
  const help = document.createElement('button');
  help.id = 'how-to-play';
  help.type = 'button';
  help.textContent = 'How to Play';
  help.setAttribute('aria-haspopup', 'dialog');
  help.setAttribute('aria-controls', 'game-guide');
  const guide = document.createElement('dialog');
  guide.id = 'game-guide';
  guide.setAttribute('aria-labelledby', 'guide-title');
  guide.innerHTML = `
    <h2 id="guide-title">How to Play</h2>
    <h3>Standard</h3>
    <p>Pick a song that fits the prompt and choose your clip. Rate each other’s picks from 1 to 5 stars. Collect the most stars across all rounds to win.</p>
    <h3>Reverse</h3>
    <p>Everyone hears the same song. Write a prompt that fits it, then rate each other’s prompts. The highest total wins.</p>
    <h3>Impostor <small>3+ players</small></h3>
    <p>Innocents see the prompt. The Impostor gets one hint and tries to blend in. Pick songs, listen, then vote someone out or skip. Ties skip.</p>
    <p>Catch the Impostor to win. The Impostor wins by reaching the final two or surviving all rounds.</p>
    <form method="dialog"><button class="close">Close</button></form>`;
  document.querySelector('main').append(help);
  document.body.append(guide);
  help.onclick = () => guide.showModal();
})();
