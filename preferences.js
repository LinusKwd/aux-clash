// Each tab represents a separate player, even on the same computer.
const preferences = (() => {
  const key = 'aux-preferences';
  function readPreferences() {
    const values = { songs: 100, lobby: 20, muted: false, streamer: false };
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
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      values = readPreferences();
      refresh();
    }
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
    <h2 id="preferences-title">Settings</h2>
    <p>Only you · Saved in this tab</p>
    <label>Song previews &amp; clips <span></span>
      <input type="range" name="songs" aria-label="Song previews and clips"></label>
    <label>Lobby &amp; menu music <span></span>
      <input type="range" name="lobby" aria-label="Lobby and menu music"></label>
    <label>Mute all music <input type="checkbox" name="muted" role="switch"></label>
    <label>Streamer mode <input type="checkbox" name="streamer" role="switch"></label>
    <p>Hides the lobby code on screen and in the address bar. Music stays unchanged.</p>
    <form method="dialog"><button class="action">Done</button></form>`;
  const toolbar = document.createElement('div');
  toolbar.id = 'user-tools';
  toolbar.append(button);
  document.body.append(toolbar, panel);
  button.onclick = () => panel.showModal();
  function refresh() {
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
    window.dispatchEvent(new CustomEvent('preferencechange', { detail: target.name }));
  };
  refresh();
  return {
    get streamer() { return values.streamer; },
    volume(channel) { return values.muted ? 0 : values[channel]; }
  };
})();
