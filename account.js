const capacity = 10;
const duplicateAccountMessage = 'This account is already in this lobby. Switch to the original tab or leave there first.';

function accountInLobby(code, name, exceptSeat) {
  if (!name) return false;
  for (let i = 1; i <= capacity; i++) {
    if (i === exceptSeat || (i > 1 && !localStorage.getItem('aux-seat-' + code + '-' + i))) continue;
    const key = 'aux-name-' + code + '-' + i;
    // Older tabs only store the public profile. Streamer seats have no public profile.
    const account = localStorage.getItem(key + '-account') || JSON.parse(localStorage.getItem(key + '-profile'))?.name;
    if (account?.toLowerCase() === name.toLowerCase()) return true;
  }
  return false;
}

const accountSession = (() => {
  const button = document.createElement('button');
  button.id = 'account-button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></svg>
    <img hidden width="24" height="24" alt=""><span>Profile</span><strong class="title-badge" hidden></strong>`;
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
      <div class="guest-benefits">Sign in to customize your name, earn titles and track your stats.</div>
      <button class="action" id="guest-signin">Sign in</button>
    </section>
    <form id="credentials" method="post" hidden>
      <small class="account-scope" hidden></small>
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
  const scope = form.querySelector('.account-scope');
  if (location.protocol === 'https:') {
    scope.hidden = false;
    scope.textContent = 'Playing online for the first time? Create an online account. Local profiles stay on your device.';
  }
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
  guest.querySelector('#guest-signin').onclick = showSignIn;
  function showSignIn() {
    if (!dialog.open) dialog.showModal();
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
    showTitle(button.querySelector('.title-badge'), visible ? title : '');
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
        signal: AbortSignal.timeout(method === 'GET' ? 15000 : 30000),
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
        if (response.status === 401 && method === 'POST' && location.protocol === 'https:') {
          status.textContent += ' Use your online account name, not your nickname.';
        }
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
    } catch (error) {
      if (current === revision) status.textContent = error.name === 'TimeoutError'
        ? 'The account server took too long to respond. Please try again.'
        : 'Could not connect to the account server.';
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
    if (!(result?.finished || result?.outcome?.winner) || !result.accounts || !result.raters || !result.songs) return;
    const accounts = { ...result.accounts };
    if (privateName && !accounts[privatePlayerId]) accounts[privatePlayerId] = privateName;
    for (const record of accountResults(result, accounts)) {
      const { name } = record;
      const key = resultPrefix + name + ':' + result.id;
      localStorage.setItem(key, JSON.stringify({ ...record, roundId: result.id }));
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
      Object.assign(profile, rankUnlocks(stats, profile.titles.includes('Owner')));
      loadProfile.rewards(profile);
    }
    window.dispatchEvent(new CustomEvent('profilestats', { detail: { name, stats } }));
  }
  return { queueResults, showSignIn, get ready() { return ready; }, get name() { return profile?.name; },
    get guestAvatar() { return guestAlbum()?.src; } };
})();

function accountResults(result, accounts) {
  const { series, songs, raters, outcome, imposterId } = result;
  const standings = series?.scores ?? [];
  const records = new Map();
  if (imposterId) {
    for (const { owner } of standings) {
      const name = accounts[owner.id];
      if (!name || records.has(name)) continue;
      const bluff = owner.id === imposterId;
      records.set(name, { name, mode: 'imposter', stars: 0, best: 0,
        role: bluff ? 'impostor' : 'innocent', gameWon: bluff === (outcome.winner === 'Impostor') });
    }
  } else {
    const mode = series?.reverse ? 'reverse' : 'standard';
    const best = Math.max(0, ...songs.map(song => song.score));
    const top = Math.max(0, ...standings.map(entry => entry.score));
    for (const id of raters) {
      const name = accounts[id];
      if (!name) continue;
      const record = records.get(name) ?? { name, mode, best, stars: 0 };
      record.stars = Math.max(record.stars, songs.find(song => song.owner.id === id)?.score ?? 0);
      if (series && series.number === series.total) {
        record.gameWon ||= top > 0 && standings.some(entry => entry.owner.id === id && entry.score === top);
      }
      records.set(name, record);
    }
  }
  return records.values();
}
