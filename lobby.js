const capacity = 10;
const guestSeats = Array.from({ length: capacity - 1 }, (_, index) => index + 2);
const grid = document.querySelector('.lobby-grid');
const room = document.querySelector('#room');
const settings = document.querySelector('#settings-dialog');
const start = document.querySelector('#start');
const waiting = document.querySelector('#waiting');
const notice = document.querySelector('.lobby-error');

function newCode() {
  let code;
  do {
    code = crypto.randomUUID().slice(0, 6).toUpperCase();
  } while (localStorage.getItem('aux-lobby-' + code));
  return code;
}

const lobbyParams = new URLSearchParams(location.search);
const requestedCode = lobbyParams.get('code') ?? history.state?.roomCode ??
  (lobbyParams.has('join') ? sessionStorage.getItem('aux-private-join') || '' : null);
sessionStorage.removeItem('aux-private-join');
const code = requestedCode ?? newCode();
function displayCode() {
  room.value = preferences.streamer ? '••••••' : code;
  const url = new URL(location.href);
  url.search = preferences.streamer ? '' : '?code=' + code;
  history.replaceState({ ...history.state, roomCode: code }, '', url);
}
window.addEventListener('preferencechange', ({ detail }) => {
  if (detail === 'streamer' && seat) displayCode();
});
const lobbyKey = 'aux-lobby-' + code;
const seatPrefix = 'aux-seat-' + code + '-';
const namePrefix = 'aux-name-' + code + '-';
const nameDialog = document.querySelector('#name-dialog');
const nameInput = document.querySelector('#player-name');
let playerName = '';
let seatAccount;

nameDialog.oncancel = event => event.preventDefault();
document.querySelector('#name-form').onsubmit = event => {
  event.preventDefault();
  const value = nameInput.value.trim();
  if (!seat || !value) return;
  playerName = value;
  saveSeatName();
  history.replaceState({ ...history.state, playerName }, '');
  nameDialog.close();
  renderPlayers();
  displayLobby();
};

window.addEventListener('signin', ({ detail }) => {
  if (!seat) return;
  seatAccount = detail.name;
  if (preferences.streamer) return;
  playerName = detail.nickname;
  saveSeatName(detail);
  renderPlayers();
});

window.addEventListener('signout', () => {
  if (!seat) return;
  seatAccount = null;
  saveSeatName();
  renderPlayers();
});

window.addEventListener('guestcoverchange', () => {
  if (!seat || seatAccount) return;
  saveSeatName();
  renderPlayers();
});

window.addEventListener('profilestats', ({ detail: { name, stats } }) => {
  if (!seat || name !== seatAccount) return;
  const key = namePrefix + seat + '-profile';
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved?.name !== name || saved.stats?.played >= stats.played) return;
  localStorage.setItem(key, JSON.stringify({ ...saved, stats }));
  renderPlayers();
});

function saveSeatName(profile) {
  const key = namePrefix + seat;
  if (profile && !preferences.streamer) {
    const { name, titles, title, color, avatar, nameStyle, stats } = profile;
    localStorage.setItem(key + '-profile', JSON.stringify({ name, titles, title, color, avatar, nameStyle, stats }));
  } else if (!seatAccount && !preferences.streamer && accountSession.guestAvatar) {
    localStorage.setItem(key + '-profile', JSON.stringify({ avatar: accountSession.guestAvatar }));
  } else localStorage.removeItem(key + '-profile');
  localStorage.setItem(key, playerName);
}

function seatProfile(index, includeDetails = false) {
  const key = namePrefix + index;
  const profile = JSON.parse(localStorage.getItem(key + '-profile') || '{}');
  return {
    ...(includeDetails && { accountName: profile.name, titles: profile.titles || [], stats: profile.stats }),
    name: localStorage.getItem(key) || (index === 1 ? 'Host' : 'Player ' + index),
    playerTitle: profile.title || '',
    color: profile.color || '',
    nameStyle: profile.nameStyle || 'solid',
    avatar: profile.avatar || ''
  };
}

const playerProfile = document.querySelector('#player-profile');
const viewPhoto = playerProfile.querySelector('.view-photo');
const profileImage = viewPhoto.querySelector('img');
let viewedSeat;

function expandPicture(expanded) {
  viewPhoto.setAttribute('aria-expanded', expanded);
  viewPhoto.setAttribute('aria-label', expanded ? 'Back to profile' : 'Enlarge profile picture');
  playerProfile.classList.toggle('expanded', expanded);
}
viewPhoto.onclick = () => expandPicture(!playerProfile.classList.contains('expanded'));
playerProfile.oncancel = event => {
  if (!playerProfile.classList.contains('expanded')) return;
  event.preventDefault();
  expandPicture(false);
};
profileImage.onerror = () => {
  if (profileImage.getAttribute('src') !== 'aux-mascot.png') profileImage.src = 'aux-mascot.png';
};

function viewPlayer(index) {
  const player = seatProfile(index, true);
  if (!playerProfile.open) {
    viewedSeat = index;
    expandPicture(false);
  }
  const source = player.avatar.startsWith('/api/avatar/') ? player.avatar + '/full' : player.avatar || 'aux-mascot.png';
  if (profileImage.getAttribute('src') !== source) profileImage.src = source;
  profileImage.alt = player.name + '’s profile picture';
  displayPlayerName(document.querySelector('#view-name'), player);
  document.querySelector('#view-account').textContent = player.accountName ? '@' + player.accountName : 'Guest';
  renderStats(playerProfile.querySelector('.career-stats'), player.stats);
  const titles = document.querySelector('#view-titles');
  titles.replaceChildren();
  for (const title of player.titles) {
    const badge = document.createElement('strong');
    if (title === 'Owner') badge.className = 'owner-title';
    badge.textContent = title;
    titles.append(badge);
  }
  if (!player.titles.length) titles.textContent = 'No titles yet';
  if (!playerProfile.open) playerProfile.showModal();
}

function displayPlayerName(element, player, showPick = false) {
  const text = document.createElement('bdi');
  text.textContent = player.name + (showPick ? '’s' : '');
  applyNameStyle(text, player.nameStyle, player.color);
  element.replaceChildren(text);
  if (showPick) element.append(' pick');
  if (player.playerTitle !== 'Owner') return;
  const badge = document.createElement('strong');
  badge.className = 'owner-title';
  badge.textContent = player.playerTitle;
  element.append(' ', badge);
}
const visibilityKey = 'aux-visibility-' + code;
const visibility = document.querySelector('#visibility');
const durationSelect = document.querySelector('#pick-duration');
const clipDurationSelect = document.querySelector('#clip-duration');
const roundCount = document.querySelector('#round-count');
const presets = document.querySelectorAll('#round-presets button');
const defaultClipSeconds = Number(clipDurationSelect.value);
const lobbySettings = [
  { key: visibilityKey, select: visibility, field: 'visibility' },
  { key: 'aux-rounds-' + code, select: roundCount, field: 'rounds' },
  { key: 'aux-duration-' + code, select: durationSelect, field: 'seconds' },
  { key: 'aux-clip-duration-' + code, select: clipDurationSelect, field: 'clipSeconds' },
  { key: 'aux-anonymous-picks-' + code, select: document.querySelector('#anonymous-picks'), field: 'anonymousPicks' }
].map(setting => ({ ...setting, initial: setting.select.value }));

function highlightPreset() {
  for (const button of presets) {
    button.setAttribute('aria-pressed', Number(button.textContent) === roundCount.valueAsNumber);
  }
}

for (const button of presets) {
  button.onclick = () => {
    if (!hosting) return;
    roundCount.value = button.textContent;
    roundCount.onchange();
  };
}
roundCount.oninput = highlightPreset;

function syncLobbySettings() {
  for (const { key, select, initial } of lobbySettings) {
    select.value = localStorage.getItem(key);
    if (!select.value || !select.validity.valid) select.value = initial;
    select.disabled = !hosting;
  }
  document.querySelector('#round-settings').disabled = !hosting;
  highlightPreset();
  document.querySelector('#visibility-badge').textContent = visibility.selectedOptions[0].label;
  document.querySelector('#visibility-hint').textContent = visibility.value === 'public'
    ? 'Players can join via Find Lobby while you wait for the game to start.'
    : 'Players need the lobby code or an invite link to join.';
  document.querySelector('#summary-rounds').textContent = roundCount.valueAsNumber;
  document.querySelector('#summary-pick').textContent = durationSelect.selectedOptions[0].label;
  document.querySelector('#summary-clip').textContent = clipDurationSelect.selectedOptions[0].label;
  document.querySelector('#duration-hint').textContent = hosting
    ? 'Game settings apply to the next game.' : 'Only the host can change lobby settings.';
}

for (const { key, select, field } of lobbySettings) {
  select.onchange = () => {
    if (!hosting) return;
    if (!select.validity.valid) return syncLobbySettings();
    localStorage.setItem(key, select.value);
    history.replaceState({ ...history.state, [field]: select.value }, '');
    syncLobbySettings();
  };
}
let playerId = history.state?.playerId ?? crypto.randomUUID();
let hosting = false;
let seat;

function showNotice(message) {
  playerProfile.close();
  nameDialog.close();
  settings.close();
  grid.hidden = true;
  notice.textContent = message;
  notice.hidden = false;
}

function renderPlayers() {
  const slots = document.querySelector('#slots');
  const players = [];
  let count = 0;
  for (let i = 1; i <= capacity; i++) {
    const taken = i === 1 || localStorage.getItem(seatPrefix + i);
    const slot = document.createElement('li');
    const avatar = document.createElement('span');
    const name = document.createElement('span');
    const label = document.createElement('span');
    avatar.className = 'avatar';
    avatar.ariaHidden = 'true';
    label.className = 'slot-label';
    if (taken) {
      count++;
      slot.className = i === 1 ? 'host-slot' : 'guest-slot';
      name.className = 'player-name';
      const profile = seatProfile(i);
      displayPlayerName(name, profile);
      if (profile.avatar) {
        const picture = new Image();
        picture.alt = '';
        picture.src = profile.avatar;
        picture.onerror = () => picture.remove();
        avatar.append(picture);
      }
      const inspect = document.createElement('button');
      inspect.type = 'button';
      inspect.className = 'inspect-player';
      inspect.setAttribute('aria-haspopup', 'dialog');
      inspect.setAttribute('aria-label', 'View profile of ' + profile.name);
      inspect.title = 'View profile · ' + profile.name;
      inspect.onclick = () => viewPlayer(i);
      slot.append(inspect);
      if (i === seat) label.textContent = 'You';
      if (i === 1) {
        label.title = 'Host';
        if (!hosting) label.textContent = 'Host';
      } else {
        avatar.style.setProperty('--hue', i * 137);
      }
    } else {
      slot.className = 'open-slot';
      name.textContent = 'Open slot';
    }
    if (!taken) label.textContent = String(i).padStart(2, '0');
    slot.append(avatar, name, label);
    players.push(slot);
  }
  slots.replaceChildren(...players);
  if (playerProfile.open) {
    if (players[viewedSeat - 1].classList.contains('open-slot')) playerProfile.close();
    else viewPlayer(viewedSeat);
  }
  document.querySelector('.capacity').textContent = count + ' / ' + capacity;
}

function freeSeat() {
  return guestSeats.find(i => !localStorage.getItem(seatPrefix + i));
}

function availableForSearch() {
  return localStorage.getItem(visibilityKey) === 'public' &&
    localStorage.getItem(lobbyKey) === 'waiting' && Boolean(freeSeat());
}

// Only a live host can answer, even if a closed tab left data in localStorage.
let discovery;
function listenForPlayers() {
  discovery = new BroadcastChannel('aux-find-lobby');
  discovery.onmessage = ({ data }) => {
    if (data === 'find' && availableForSearch()) discovery.postMessage({ code });
  };
}

function enterLobby(profile) {
  // Recheck under the room lock in case the last seat was taken during navigation.
  if (new URLSearchParams(location.search).has('find') && !availableForSearch()) {
    location.replace('index.html?find');
    return false;
  }
  // Only the original history entry can reopen the room after a reload.
  const exists = localStorage.getItem(lobbyKey);
  let guestName = history.state?.playerName || '';
  hosting = !exists && (requestedCode === null || history.state?.hosting === true);
  if (!hosting && (!exists || !/^[A-Z0-9]{6}$/.test(code))) {
    showNotice('This lobby has closed. Return to the menu to join another one.');
    return false;
  }
  if (hosting) {
    seat = 1;
    listenForPlayers();
    for (const { key, initial, field } of lobbySettings) {
      localStorage.setItem(key, history.state?.[field] || initial);
    }
  } else {
    // A duplicated tab inherits history.state but needs its own seat and pick.
    if (guestSeats.some(i => localStorage.getItem(seatPrefix + i) === playerId) || history.state?.hosting) {
      playerId = crypto.randomUUID();
      guestName = '';
    }
    seat = freeSeat();
    if (!seat) {
      showNotice('Lobby full. All ' + capacity + ' slots are taken.');
      return false;
    }
  }
  // Keep the manual nickname separate so signing out cannot restore an account name.
  seatAccount = profile?.name;
  playerName = profile && !preferences.streamer ? profile.nickname : guestName;
  saveSeatName(profile);
  if (hosting) localStorage.setItem(lobbyKey, 'waiting');
  else localStorage.setItem(seatPrefix + seat, playerId);
  syncLobbySettings();
  const state = { hosting, playerId, playerName: guestName };
  for (const { field, select } of lobbySettings) state[field] = select.value;
  history.replaceState(state, '');
  displayCode();
  notice.hidden = true;
  grid.hidden = false;
  renderPlayers();
  if (!playerName) nameDialog.showModal();
  return true;
}

function releaseSeat() {
  if (!seat || (!hosting && localStorage.getItem(seatPrefix + seat) !== playerId)) return;
  localStorage.removeItem(namePrefix + seat);
  localStorage.removeItem(namePrefix + seat + '-profile');
  if (hosting) {
    discovery.close();
    for (const { key } of lobbySettings) localStorage.removeItem(key);
    localStorage.removeItem(lobbyKey);
  } else {
    localStorage.removeItem(seatPrefix + seat);
  }
  seat = null;
}

document.querySelector('#settings').onclick = () => settings.showModal();

const copyStatus = document.querySelector('#copy-status');
let copyTimer;
async function copyInvite(value, isLink) {
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(value);
    copyStatus.textContent = isLink ? 'Link copied!' : 'Code copied!';
  } catch {
    if (preferences.streamer) {
      copyStatus.textContent = 'Copy failed';
    } else if (isLink) {
      copyStatus.textContent = '';
      window.prompt('Copy invite link', value);
    } else {
      const selection = window.getSelection();
      selection.selectAllChildren(room);
      copyStatus.textContent = 'Code selected';
    }
  }
  copyTimer = setTimeout(() => { copyStatus.textContent = ''; }, 1800);
}

document.querySelector('#copy').onclick = () => copyInvite(code, false);
document.querySelector('#copy-link').onclick = () => {
  const invite = new URL('lobby.html', location.href);
  invite.searchParams.set('code', code);
  return copyInvite(invite.href, true);
};
