const accountSession = (() => {
  const button = document.createElement('button');
  button.id = 'account-button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></svg>
    <img hidden width="24" height="24" alt=""><span>Profile</span><strong class="owner-title" hidden>Owner</strong>`;
  const dialog = document.createElement('dialog');
  dialog.id = 'account-dialog';
  dialog.setAttribute('aria-labelledby', 'account-title');
  dialog.innerHTML = `
    <h2 id="account-title">Profile</h2>
    <section id="guest-profile">
      <div class="profile-preview">
        <img width="74" height="74" alt="Guest profile picture">
        <div><b>Guest</b><small aria-live="polite"></small></div>
      </div>
      <div class="picture-actions">
        <button id="guest-random" aria-label="Random album cover"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-7q1-2 3-2h3m-3-3 3 3-3 3"/></svg>Random</button>
      </div>
      <div class="locked-options">
        ${['Lifetime stats', 'Nickname', 'Name style', 'Name color', 'Title'].map(label => `
          <button type="button" class="locked-option">
            <span>${label}</span>
            <small><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3"/>
              <path d="M7 10V7a5 5 0 0 1 10 0v3"/></svg>Unlocked by signing in</small>
          </button>`).join('')}
      </div>
      <button class="action" id="guest-signin">Sign in for more options</button>
    </section>
    <form id="credentials" method="post" hidden>
      <label>Name<input name="username" autocomplete="username" maxlength="20" required spellcheck="false" autocapitalize="none"></label>
      <label>Password<input type="password" name="password" autocomplete="current-password" minlength="8" maxlength="128" required placeholder="At least 8 characters"></label>
      <label hidden>Confirm password<input type="password" name="confirmPassword" autocomplete="new-password" maxlength="128" required disabled placeholder="Repeat your password"></label>
      <label class="remember-login"><input type="checkbox" name="stayLoggedIn">Stay logged in <small>30 days</small></label>
      <button class="action" type="submit">Sign in</button>
      <button type="button" id="switch-account">Create account</button>
    </form>
    <p role="status"></p>
    <button id="sign-out" hidden>Sign out</button>
    <form method="dialog"><button class="close">Close</button></form>`;
  document.querySelector('#user-tools').append(button);
  document.body.append(dialog);
  const status = dialog.querySelector('p');
  const form = dialog.querySelector('#credentials');
  const toggle = dialog.querySelector('#switch-account');
  const logout = dialog.querySelector('#sign-out');
  const username = form.elements.username;
  const password = form.elements.password;
  const confirmation = form.elements.confirmPassword;
  const submit = form.querySelector('[type=submit]');
  const loadProfile = createProfileEditor(dialog, data => update('PUT', data));
  let profile = null;
  let registering = false;
  let revision = 0;
  let busy = false;
  const guest = dialog.querySelector('#guest-profile');
  const coverKey = 'aux-guest-cover';
  function guestAlbum() {
    const src = sessionStorage.getItem(coverKey);
    return guestAlbums.find(album => album.src === src);
  }

  function chooseAlbum(album) {
    sessionStorage.setItem(coverKey, album.src);
    render({});
    window.dispatchEvent(new Event('guestcoverchange'));
  }
  guest.querySelector('#guest-random').onclick = () => {
    const current = guestAlbum();
    const options = guestAlbums.filter(album => album !== current);
    chooseAlbum(options[Math.floor(Math.random() * options.length)]);
  };
  for (const option of guest.querySelectorAll('.locked-option, #guest-signin')) {
    option.onclick = showSignIn;
  }
  function showSignIn() {
    if (location.protocol === 'file:') {
      status.textContent = 'Open AUX CLASH at http://localhost:5500 to sign in.';
      return;
    }
    guest.hidden = true;
    form.hidden = false;
    setMode(false);
    username.focus();
  }

  function setMode(create) {
    registering = create;
    password.value = '';
    password.autocomplete = create ? 'new-password' : 'current-password';
    confirmation.value = '';
    confirmation.disabled = !create;
    confirmation.parentElement.hidden = !create;
    form.elements.stayLoggedIn.parentElement.hidden = create;
    form.elements.stayLoggedIn.checked = false;
    dialog.querySelector('h2').textContent = submit.textContent = create ? 'Create account' : 'Sign in';
    toggle.textContent = create ? 'Already registered? Sign in' : 'Create account';
    status.textContent = '';
  }

  function render(data) {
    if (profile && profile.name === data.name && profile.stats.played > data.stats.played) {
      data.stats = profile.stats;
    }
    profile = data.name ? data : null;
    const { name, nickname, avatar, title, color } = data;
    const visible = name && !preferences.streamer;
    button.querySelector('.owner-title').hidden = !visible || title !== 'Owner';
    const image = button.querySelector('img');
    const album = !name && guestAlbum();
    const picture = name ? avatar : album?.src;
    image.hidden = preferences.streamer || !picture;
    if (!image.hidden) image.src = picture;
    else image.removeAttribute('src');
    button.classList.toggle('has-profile', Boolean(visible));
    applyNameStyle(button.querySelector('span'), visible ? data.nameStyle : 'solid', visible ? color : '');
    loadProfile(profile);
    const wasSignedIn = !logout.hidden;
    logout.hidden = !name;
    button.querySelector('span').textContent = visible ? nickname : 'Profile';
    if (name) {
      guest.hidden = form.hidden = true;
      dialog.querySelector('h2').textContent = 'Profile';
      status.textContent = preferences.streamer ? 'Turn off streamer mode to edit your profile.' : '';
    } else if (wasSignedIn || !dialog.open || form.hidden) {
      setMode(false);
      form.hidden = true;
      guest.hidden = false;
      dialog.querySelector('h2').textContent = 'Profile';
      guest.querySelector('img').src = album?.src || 'aux-mascot.png';
      guest.querySelector('small').textContent = album ? album.title + ' \u2014 ' + album.artist : 'Random album cover';
    }
  }

  async function update(method = 'GET', changes) {
    if (busy) return;
    const current = ++revision;
    busy = method !== 'GET';
    if (busy) status.textContent = 'Please wait…';
    submit.disabled = toggle.disabled = logout.disabled = busy;
    try {
      if (location.protocol === 'file:') {
        form.hidden = true;
        status.textContent = 'Open AUX CLASH at http://localhost:5500 to sign in.';
        return;
      }
      const response = await fetch('/api/account', {
        signal: method === 'GET' ? AbortSignal.timeout(4000) : undefined,
        method, headers: { 'X-Aux-Clash': 'account', 'Content-Type': 'application/json' },
        body: method === 'PUT' ? JSON.stringify(changes) : method === 'POST' ? JSON.stringify({
          action: registering ? 'register' : 'login', name: username.value, password: password.value,
          stayLoggedIn: !registering && form.elements.stayLoggedIn.checked
        }) : undefined
      });
      const data = await response.json();
      if (current !== revision) return;
      if (!response.ok) {
        status.textContent = data.error || 'Account service unavailable. Please try again.';
        password.value = '';
        confirmation.value = '';
        if (!form.hidden) password.focus();
        return;
      }
      render(data);
      if (profile) {
        updateStats(profile.name, profile.stats);
        flushResults();
      }
      if (busy) {
        form.reset();
        dialog.close();
        if (method === 'POST' || method === 'PUT') window.dispatchEvent(new CustomEvent('signin', { detail: data }));
        if (method === 'DELETE') window.dispatchEvent(new Event('signout'));
      }
      return profile;
    } catch {
      if (current === revision) status.textContent = 'Could not connect to the account server.';
    } finally {
      if (current === revision) {
        busy = false;
        submit.disabled = toggle.disabled = logout.disabled = false;
      }
    }
  }

  button.onclick = () => {
    if (busy) return;
    render(profile || {});
    flushResults();
    dialog.showModal();
  };
  toggle.onclick = () => {
    setMode(!registering);
    username.focus();
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (registering && password.value !== confirmation.value) {
      status.textContent = 'Passwords do not match. Please try again.';
      confirmation.focus();
      confirmation.select();
      return;
    }
    update('POST');
  };
  form.oninput = () => {
    if (!busy) status.textContent = '';
  };
  dialog.onclose = () => {
    form.reset();
    if (!form.hidden) setMode(false);
  };
  logout.onclick = () => update('DELETE');
  // Share the initial session lookup with the lobby, including history restores.
  let pending;
  function refresh() {
    if (!pending) pending = update().finally(() => { pending = null; });
    return pending;
  }
  const resultPrefix = 'aux-result-';
  const pendingNotice = dialog.querySelector('#stats-pending');
  function pendingKey() {
    return profile && Object.keys(localStorage).find(k => k.startsWith(resultPrefix + profile.name + ':'));
  }
  function showPending() {
    pendingNotice.hidden = !pendingKey();
    pendingNotice.textContent = pendingNotice.hidden ? '' : 'Round saved on this device. Waiting to sync stats…';
  }
  const statsChannel = new BroadcastChannel('aux-profile-stats');
  statsChannel.onmessage = ({ data }) => updateStats(data.name, data.stats);
  let sending = false;
  let retryTimer;
  let retryDelay = 2000;

  // The host can leave before the other tabs render the final standings.
  // Keep each account's result until its own authenticated request succeeds.
  function queueResults(result, privatePlayerId, privateName) {
    if (!result?.finished || !result.accounts || !result.raters || !result.songs) return;
    const accounts = { ...result.accounts };
    if (privateName && !accounts[privatePlayerId]) accounts[privatePlayerId] = privateName;
    const scores = new Map();
    for (const id of result.raters) {
      if (accounts[id]) scores.set(accounts[id], 0);
    }
    let best = 0;
    for (const song of result.songs) {
      best = Math.max(best, song.score);
      const name = accounts[song.owner.id];
      if (scores.has(name)) scores.set(name, Math.max(scores.get(name), song.score));
    }
    for (const [name, stars] of scores) {
      const key = resultPrefix + name + ':' + result.id;
      localStorage.setItem(key, JSON.stringify({ name, roundId: result.id, stars, best }));
    }
    flushResults();
  }

  async function flushResults() {
    showPending();
    if (sending || !profile) return;
    sending = true;
    clearTimeout(retryTimer);
    try {
      while (profile) {
        const name = profile.name;
        const key = pendingKey();
        if (!key) break;
        const body = localStorage.getItem(key);
        if (!body) continue;
        const response = await fetch('/api/account', {
          method: 'PATCH', keepalive: true, signal: AbortSignal.timeout(8000),
          headers: { 'X-Aux-Clash': 'account', 'Content-Type': 'application/json' }, body
        });
        if (!response.ok) throw new Error('Round save failed (' + response.status + ')');
        const stats = await response.json();
        localStorage.removeItem(key);
        retryDelay = 2000;
        updateStats(name, stats);
        statsChannel.postMessage({ name, stats });
      }
    } catch (error) {
      console.warn('Round statistics pending. Retrying.', error);
      retryTimer = setTimeout(flushResults, retryDelay);
      retryDelay = Math.min(60000, retryDelay * 2);
    } finally {
      sending = false;
      showPending();
    }
  }
  window.addEventListener('online', flushResults);
  window.addEventListener('storage', event => {
    if (!event.key?.startsWith(resultPrefix)) return;
    if (event.newValue) flushResults();
    else showPending();
  });
  // Recover finished rounds left by an older tab. SQLite deduplicates by round and account.
  function recoverRound(value, snapshot) {
    if (!value?.startsWith('{')) return;
    try {
      const saved = JSON.parse(value);
      queueResults(snapshot ? saved.round : saved);
    } catch (error) {
      console.warn('Could not restore a saved round.', error);
    }
  }
  recoverRound(sessionStorage.getItem('aux-last-round'), true);
  for (const key of Object.keys(localStorage)) {
    if (/^aux-lobby-[A-Z0-9]{6}$/.test(key)) recoverRound(localStorage.getItem(key), false);
  }
  let ready = refresh();
  window.addEventListener('pageshow', event => {
    if (event.persisted) ready = refresh();
  });
  window.addEventListener('preferencechange', ({ detail }) => {
    if (detail === 'streamer') refresh();
  });
  window.addEventListener('focus', () => {
    if (!dialog.open) refresh();
  });
  function updateStats(name, stats) {
    if (profile?.name === name && !(profile.stats?.played > stats.played)) {
      profile.stats = stats;
      renderStats(dialog.querySelector('.career-stats'), stats);
    }
    window.dispatchEvent(new CustomEvent('profilestats', { detail: { name, stats } }));
  }
  return { queueResults, get ready() { return ready; }, get guestAvatar() { return guestAlbum()?.src; } };
})();
