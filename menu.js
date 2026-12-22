const dialog = document.querySelector('#join-dialog');
const entry = document.querySelector('#entry');
const statusText = document.querySelector('#status');
const codeInput = document.querySelector('#code');
const findButton = document.querySelector('#find-lobby');
const findLabel = findButton.querySelector('span');
const joinHint = onlineRooms ? 'Enter a lobby code or find a public lobby.' :
  'Join by code or find a random public lobby in another tab of this browser.';
let searchChannel;
let matchTimer;

function showJoin() {
  entry.reset();
  codeInput.type = preferences.streamer ? 'password' : 'text';
  statusText.textContent = joinHint;
  dialog.showModal();
}

function stopSearch() {
  clearTimeout(matchTimer);
  searchChannel?.close();
  searchChannel = null;
  entry.inert = false;
  findLabel.textContent = 'Find Lobby';
  statusText.textContent = joinHint;
}

function startSearch() {
  entry.inert = true;
  findLabel.textContent = 'Cancel search';
  statusText.textContent = 'Searching for a public lobby… You’ll join automatically when a spot opens.';
  if (onlineRooms) {
    let timer;
    const search = searchChannel = { close: () => clearTimeout(timer) };
    async function find() {
      try {
        const result = await roomRequest({ action: 'find' });
        if (search !== searchChannel) return;
        if (result.code) {
          stopSearch();
          sessionStorage.setItem('aux-private-join', result.code);
          location.assign('lobby.html?join&find');
          return;
        }
        statusText.textContent = 'Waiting for an available public lobby…';
      } catch {
        if (search !== searchChannel) return;
        statusText.textContent = 'Reconnecting to the lobby server…';
      }
      timer = setTimeout(find, 2500);
    }
    find();
    return;
  }
  const candidates = new Set();
  searchChannel = new BroadcastChannel('aux-find-lobby');
  const channel = searchChannel;
  searchChannel.onmessage = async ({ data }) => {
    if (!/^[A-Z0-9]{6}$/.test(data?.code)) return;
    await accountSession.ready;
    if (channel !== searchChannel || candidates.has(data.code) || accountInLobby(data.code, accountSession.name)) return;
    candidates.add(data.code);
    if (candidates.size > 1) return;
    // Give the other hosts time to respond before choosing a room.
    matchTimer = setTimeout(() => {
      if (!dialog.open) return;
      const available = [...candidates].filter(code => !accountInLobby(code, accountSession.name));
      candidates.clear();
      if (!available.length) return;
      const code = available[Math.floor(Math.random() * available.length)];
      stopSearch();
      dialog.close();
      sessionStorage.setItem('aux-private-join', code);
      location.assign('lobby.html?join&find');
    }, 150);
  };
  searchChannel.postMessage('find');
}

// Wake the search when a host goes public, a game ends or a seat opens.
window.addEventListener('storage', ({ key, newValue }) => {
  if (onlineRooms || !searchChannel) return;
  if ((key?.startsWith('aux-visibility-') && newValue === 'public') ||
      (key?.startsWith('aux-lobby-') && newValue === 'waiting') ||
      (key?.startsWith('aux-seat-') && newValue === null) ||
      (key?.endsWith('-account') && newValue === null)) {
    searchChannel.postMessage('find');
  }
});

document.querySelector('#join').onclick = showJoin;
findButton.onclick = () => searchChannel ? stopSearch() : startSearch();
dialog.oncancel = stopSearch;
dialog.querySelector('.close').onclick = () => {
  stopSearch();
  dialog.close();
};
window.addEventListener('pagehide', stopSearch);

if (new URLSearchParams(location.search).has('find')) {
  history.replaceState(null, '', location.pathname);
  showJoin();
  startSearch();
  findButton.focus();
}

entry.onsubmit = async event => {
  event.preventDefault();
  await accountSession.ready;
  if (!dialog.open || searchChannel) return;
  const code = codeInput.value.toUpperCase();
  if (!onlineRooms && !localStorage.getItem('aux-lobby-' + code)) {
    statusText.textContent = 'Lobby not found. Check the code.';
    return;
  }
  if (!onlineRooms && accountInLobby(code, accountSession.name)) {
    statusText.textContent = duplicateAccountMessage;
    return;
  }
  dialog.close();
  if (preferences.streamer) {
    sessionStorage.setItem('aux-private-join', code);
    location.assign('lobby.html?join');
    return;
  }
  location.assign('lobby.html?code=' + code);
};
