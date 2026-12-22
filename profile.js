// The server checks unlocks on save. The profile uses the same thresholds
// when a new result arrives without a full account refresh.
const auxRanks = [
  { title: 'First Spin', tier: 1, goal: 1, metric: 'rounds', target: 'round played', style: 'peach', color: 'Peach', shades: '#ffe2bc, #ff917a' },
  { title: 'Crate Digger', tier: 2, goal: 5, metric: 'roundWins', target: 'round wins', style: 'lagoon', color: 'Lagoon', shades: '#69ffe0, #52baff' },
  { title: 'Hook Magnet', tier: 2, goal: 50, metric: 'stars', target: 'stars', style: 'bubblegum', color: 'Bubblegum', shades: '#ff93d8, #c697ff' },
  { title: 'Flip Side', tier: 3, goal: 5, metric: 'reverse', target: 'Reverse round wins', style: 'ice', color: 'Ice', shades: '#70cbff, #ffffff, #99eeff' },
  { title: 'Ghost Track', tier: 3, goal: 3, metric: 'impostor', target: 'wins as Impostor', style: 'phantom', color: 'Phantom', shades: '#d8a4ff, #ff637a' },
  { title: 'Sound Sleuth', tier: 3, goal: 5, metric: 'innocent', target: 'wins as Innocent', style: 'aurora', color: 'Aurora', shades: '#caff6c, #44f7ae, #7dfffc' },
  { title: 'Crowd Mover', tier: 4, goal: 25, metric: 'standard', target: 'Standard round wins', style: 'sunset', color: 'Sunset', shades: '#ffcf70, #ff8172, #ff86d9' },
  { title: 'Platinum Press', tier: 4, goal: 500, metric: 'stars', target: 'stars', style: 'platinum', color: 'Platinum', shades: '#9ab6de, #ffffff, #b1b8dc, #f8ffff' },
  { title: 'Headliner', tier: 5, goal: 50, metric: 'gameWins', target: 'game wins', style: 'electric', color: 'Electric', shades: '#60efff, #a59aff, #ff82f4' },
  { title: 'AUX Legend', tier: 5, goal: 100, metric: 'gameWins', target: 'game wins', style: 'gold', color: 'Gold', shades: '#ffb52e, #fff4a8, #ffd24d, #ffad24, #fff4a8' }
];

function rankProgress(stats) {
  const { standard, reverse, imposter } = stats?.modes ?? {};
  const modes = [standard, reverse, imposter?.impostor, imposter?.innocent];
  const totals = {
    rounds: (standard?.played ?? 0) + (reverse?.played ?? 0),
    roundWins: stats?.wins, stars: stats?.stars,
    standard: standard?.wins, reverse: reverse?.wins,
    impostor: imposter?.impostor?.gameWins, innocent: imposter?.innocent?.gameWins,
    gameWins: modes.reduce((total, mode) => total + (mode?.gameWins ?? 0), 0)
  };
  return auxRanks.map(rank => ({ ...rank, progress: totals[rank.metric] ?? 0 }));
}

function rankUnlocks(stats, owner) {
  const earned = owner ? auxRanks : rankProgress(stats).filter(rank => rank.progress >= rank.goal);
  return {
    titles: [...(owner ? ['Owner'] : []), ...earned.map(rank => rank.title)],
    styles: ['solid', ...(owner ? ['rainbow', 'galaxy', 'owner'] : []), ...earned.map(rank => rank.style)]
  };
}

if (typeof module !== 'undefined') module.exports = { auxRanks, rankProgress, rankUnlocks };

function applyNameStyle(element, style, color) {
  element.dataset.nameStyle = style || 'solid';
  element.style.color = element.dataset.nameStyle === 'solid' ? color || '' : '';
  const rank = auxRanks.find(item => item.style === style);
  element.classList.toggle('rank-color', Boolean(rank));
  if (rank) element.style.setProperty('--shades', rank.shades);
  else element.style.removeProperty('--shades');
}

function showTitle(badge, title) {
  const rank = auxRanks.find(item => item.title === title);
  badge.className = 'title-badge ' + (rank ? 'rank-title' : 'owner-title');
  badge.hidden = !rank && title !== 'Owner';
  badge.textContent = title || '';
  if (rank) {
    badge.dataset.tier = rank.tier;
    badge.dataset.rank = rank.style;
    badge.style.setProperty('--badge-color', rank.shades.split(',')[0]);
    badge.style.setProperty('--badge-shades', rank.shades);
  } else {
    delete badge.dataset.tier;
    delete badge.dataset.rank;
    badge.style.removeProperty('--badge-color');
    badge.style.removeProperty('--badge-shades');
  }
}

function renderRanks(section, profile, selection) {
  const ranks = rankProgress(profile.stats);
  const unlocked = ranks.filter(rank => profile.titles.includes(rank.title)).length;
  section.replaceChildren();
  section.parentElement.querySelector('.rank-count').textContent = unlocked + ' / ' + ranks.length + ' unlocked';
  function choice(value, label) {
    const row = document.createElement('button');
    row.type = 'button';
    row.value = value;
    row.disabled = Boolean(value) && !profile.titles.includes(value);
    row.setAttribute('aria-pressed', value === selection.value);
    row.onclick = () => {
      selection.value = value;
      for (const item of section.children) item.setAttribute('aria-pressed', item === row);
      selection.dispatchEvent(new Event('change'));
    };
    const badge = document.createElement('strong');
    if (value) showTitle(badge, value);
    else badge.textContent = label;
    row.append(badge);
    section.append(row);
    return row;
  }
  choice('', 'No title');
  if (profile.titles.includes('Owner')) choice('Owner');
  for (const rank of ranks) {
    const row = choice(rank.title);
    const target = document.createElement('small');
    target.textContent = rank.goal + ' ' + rank.target + ' · ' + rank.color;
    row.append(target);
    if (row.disabled) {
      const progress = document.createElement('span');
      progress.textContent = rank.progress + ' / ' + rank.goal;
      row.append(progress);
    }
  }
  const active = section.querySelector('[aria-pressed=true]');
  section.scrollTop = active ? active.offsetTop : 0;
}

function renderStats(container, stats) {
  container.hidden = !stats;
  container.replaceChildren();
  if (!stats) return;
  // Lobby snapshots and older servers can still send either earlier format.
  const modes = stats.modes ? { ...stats.modes } : { standard: stats };
  if (modes.legacy) {
    const standard = { ...modes.standard };
    for (const field of ['played', 'wins', 'stars']) {
      standard[field] = (standard[field] ?? 0) + (modes.legacy[field] ?? 0);
    }
    modes.standard = standard;
  }
  const labels = { standard: 'Standard', reverse: 'Reverse', imposter: 'Impostor' };
  const tabs = document.createElement('div');
  tabs.className = 'stat-tabs';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'Game mode');
  const grid = document.createElement('dl');
  grid.className = 'stat-grid';
  grid.setAttribute('aria-live', 'polite');
  container.append(tabs, grid);
  const rate = (wins, played) => played ? Math.round(wins * 100 / played) + '%' : '–';
  function select(mode) {
    container.dataset.mode = mode;
    for (const button of tabs.children) button.setAttribute('aria-pressed', button.value === mode);
    const data = modes[mode] ?? {};
    const { played = 0, wins = 0, stars = 0, games = 0, gameWins = 0 } = data;
    const values = mode === 'imposter'
      ? ['impostor', 'innocent'].flatMap(role => {
          const label = role === 'impostor' ? 'Impostor' : 'Innocent';
          const { games = 0, gameWins = 0 } = data[role] ?? {};
          return [[label + ' games', games], [label + ' wins', gameWins], ['Win rate', rate(gameWins, games)]];
        })
      : [['Games', games], ['Game wins', gameWins], ['Game win rate', rate(gameWins, games)],
         ['Rounds', played], ['Round wins', wins], ['Round win rate', rate(wins, played)], ['Stars', stars]];
    grid.replaceChildren();
    for (const [label, value] of values) {
      const item = document.createElement('div');
      const term = document.createElement('dt');
      const total = document.createElement('dd');
      term.textContent = label;
      total.textContent = value.toLocaleString();
      if (label === 'Stars') item.className = 'stat-stars';
      item.append(term, total);
      grid.append(item);
    }
  }
  for (const [mode, label] of Object.entries(labels)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = mode;
    button.textContent = label;
    button.onclick = () => select(mode);
    tabs.append(button);
  }
  select(container.dataset.mode || 'standard');
}

function createProfileEditor(dialog, save) {
  const form = document.createElement('form');
  form.id = 'profile-editor';
  form.hidden = true;
  form.innerHTML = `
    <div class="profile-preview">
      <img width="74" height="74" alt="">
      <div><b></b><strong class="title-badge" hidden></strong><small></small></div>
    </div>
    <small class="profile-sharing" id="stats-pending" aria-live="polite" hidden></small>
    <div class="profile-nav" role="group" aria-label="Profile sections">
      <button type="button" aria-controls="profile-edit">Edit</button>
      <button type="button" aria-controls="profile-style">Style</button>
      <button type="button" aria-controls="profile-stats">Stats</button>
    </div>
    <section id="profile-edit">
      <div class="picture-actions">
        <button type="button" id="upload-picture">Gallery</button>
        <button type="button" id="pick-cover">Album cover</button>
        <button type="button" id="clear-picture">Reset</button>
        <input type="file" accept="image/*" hidden>
      </div>
      <label>Nickname<input name="nickname" required maxlength="20" autocomplete="off" spellcheck="false"></label>
      <small class="profile-sharing">Lobby players can see your @username, stats, unlocked titles and full picture.</small>
    </section>
    <section id="profile-style" hidden>
      <fieldset class="profile-title">
        <legend>Title <small class="rank-count"></small></legend>
        <input type="hidden" name="playerTitle">
        <div class="rank-list" role="group" aria-label="Choose a title"></div>
      </fieldset>
      <button type="button" class="match-style" hidden></button>
      <fieldset hidden><legend>Name style</legend><div class="name-styles"></div></fieldset>
      <fieldset><legend>Name color</legend><div class="swatches"></div></fieldset>
    </section>
    <section id="profile-stats" hidden>
      <section class="career-stats" aria-label="Lifetime stats" hidden></section>
    </section>
    <button class="action" type="submit">Save profile</button>`;
  dialog.querySelector('[role=status]').before(form);
  const status = dialog.querySelector('[role=status]');
  const nickname = form.elements.nickname;
  const title = form.elements.playerTitle;
  const photo = form.querySelector('img');
  const file = form.querySelector('[type=file]');
  const submit = form.querySelector('[type=submit]');
  const match = form.querySelector('.match-style');
  const navigation = form.querySelector('.profile-nav');
  function showPanel(id) {
    for (const button of navigation.children) {
      const panel = button.getAttribute('aria-controls');
      button.setAttribute('aria-pressed', panel === id);
      form.querySelector('#' + panel).hidden = panel !== id;
    }
    if (id === 'profile-style') {
      const list = form.querySelector('.rank-list');
      list.scrollTop = list.querySelector('[aria-pressed=true]')?.offsetTop || 0;
    }
  }
  for (const button of navigation.children) {
    button.onclick = () => showPanel(button.getAttribute('aria-controls'));
  }
  nickname.oninvalid = () => showPanel('profile-edit');
  match.onclick = () => {
    nameStyle = match.value;
    preview();
  };
  const colors = { Cream: '#fff6e6', Lime: '#ccff37', Mint: '#53efbd', Sky: '#65ccff',
    Lilac: '#c09aff', Pink: '#ff89cc', Red: '#ff616a', Orange: '#ffa45b' };
  let avatar, largeAvatar, color, nameStyle, accountName, pictureRequest = 0;
  const styles = form.querySelector('.name-styles');
  const styleLabels = { solid: 'Solid', rainbow: 'Rainbow', galaxy: 'Galaxy', owner: 'Red Glow',
    ...Object.fromEntries(auxRanks.map(rank => [rank.style, rank.color])) };
  const palette = form.querySelector('.swatches');
  for (const [label, value] of Object.entries(colors)) {
    const swatch = document.createElement('button');
    swatch.type = 'button';
    swatch.title = label;
    swatch.setAttribute('aria-label', label);
    swatch.value = value;
    swatch.style.backgroundColor = value;
    swatch.onclick = () => { color = value; preview(); };
    palette.append(swatch);
  }
  const custom = document.createElement('input');
  custom.type = 'color';
  custom.setAttribute('aria-label', 'Custom name color');
  custom.oninput = () => { color = custom.value; preview(); };
  palette.append(custom);

  function preview() {
    const name = form.querySelector('b');
    name.textContent = nickname.value.trim() || 'Nickname';
    applyNameStyle(name, nameStyle, color);
    palette.parentElement.hidden = nameStyle !== 'solid';
    for (const button of styles.children) {
      button.setAttribute('aria-pressed', button.value === nameStyle);
    }
    showTitle(form.querySelector('.title-badge'), title.value);
    const rank = auxRanks.find(item => item.title === title.value);
    match.hidden = !rank || nameStyle === rank.style;
    if (!match.hidden) {
      match.value = rank.style;
      match.textContent = 'Match name color · ' + rank.color;
    }
    custom.value = color;
    for (const swatch of palette.querySelectorAll('button')) {
      swatch.setAttribute('aria-pressed', swatch.value === color);
    }
  }
  nickname.oninput = title.onchange = preview;

  function setPicture(src, full) {
    avatar = src;
    largeAvatar = full;
    photo.src = src || 'aux-mascot.png';
    form.querySelector('#clear-picture').disabled = !src;
  }

  // Keep the entire frame for the profile, without sending the original file metadata.
  async function preparePicture(src, fallback) {
    const request = ++pictureRequest;
    submit.disabled = true;
    status.textContent = 'Preparing picture…';
    try {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.referrerPolicy = 'no-referrer';
      image.src = src;
      try { await image.decode(); }
      catch (error) {
        if (!fallback) throw error;
        image.src = fallback;
        await image.decode();
      }
      if (request !== pictureRequest) return;
      const size = Math.min(image.naturalWidth, image.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 160;
      canvas.getContext('2d').drawImage(image, (image.naturalWidth - size) / 2,
        (image.naturalHeight - size) / 2, size, size, 0, 0, 160, 160);
      const thumb = canvas.toDataURL('image/jpeg', .88);
      const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      setPicture(thumb, canvas.toDataURL('image/jpeg', .9));
      status.textContent = '';
    } catch {
      if (request === pictureRequest) status.textContent = 'Cannot open this picture. Try another image.';
    } finally {
      if (request === pictureRequest) submit.disabled = false;
    }
  }
  form.querySelector('#upload-picture').onclick = () => file.click();
  file.onchange = async () => {
    const chosen = file.files[0];
    if (!chosen) return;
    file.value = '';
    if (chosen.size > 20 * 1024 * 1024) {
      status.textContent = 'Select an image up to 20 MB.';
      return;
    }
    const url = URL.createObjectURL(chosen);
    try { await preparePicture(url); } finally { URL.revokeObjectURL(url); }
  };
  form.querySelector('#clear-picture').onclick = () => {
    pictureRequest++;
    setPicture('');
    submit.disabled = false;
    status.textContent = '';
  };
  const picker = createCoverPicker(preparePicture);
  form.querySelector('#pick-cover').onclick = () => picker.showModal();
  form.onsubmit = event => {
    event.preventDefault();
    if (!submit.disabled) save({ name: accountName, nickname: nickname.value.trim(), color, nameStyle, title: title.value, avatar, largeAvatar });
  };
  function load(profile) {
    pictureRequest++;
    submit.disabled = false;
    form.hidden = !profile?.name || preferences.streamer;
    if (form.hidden) {
      accountName = null;
      form.reset();
      setPicture('');
      return;
    }
    if (accountName !== profile.name) showPanel('profile-edit');
    accountName = profile.name;
    form.querySelector('.profile-preview small').textContent = '@' + accountName;
    nickname.value = profile.nickname;
    color = profile.color;
    nameStyle = profile.nameStyle || 'solid';
    setPicture(profile.avatar);
    load.rewards(profile, profile.title);
  }

  // Live unlocks should not discard a nickname, photo or color being edited.
  load.rewards = (profile, selected = title.value) => {
    if (form.hidden || profile.name !== accountName) return;
    renderStats(form.querySelector('.career-stats'), profile.stats);
    title.value = profile.titles.includes(selected) ? selected : '';
    renderRanks(form.querySelector('.rank-list'), profile, title);
    styles.replaceChildren();
    for (const style of profile.styles || ['solid']) {
      const option = document.createElement('button');
      option.type = 'button';
      option.value = style;
      const label = document.createElement('span');
      label.textContent = styleLabels[style];
      applyNameStyle(label, style);
      option.append(label);
      option.onclick = () => { nameStyle = style; preview(); };
      styles.append(option);
    }
    styles.parentElement.hidden = styles.childElementCount < 2;
    preview();
  };
  return load;
}

function createCoverPicker(choose) {
  const picker = document.createElement('dialog');
  picker.id = 'cover-picker';
  picker.setAttribute('aria-labelledby', 'cover-heading');
  picker.innerHTML = `
    <h2 id="cover-heading">Album cover</h2>
    <form role="search">
      <input type="search" aria-label="Album or artist" placeholder="Album or artist" maxlength="100">
      <button>Search</button>
    </form>
    <p role="status"></p><div class="cover-results"></div>
    <form method="dialog"><button class="close">Back</button></form>`;
  document.body.append(picker);
  const input = picker.querySelector('input');
  const results = picker.querySelector('.cover-results');
  const status = picker.querySelector('p');
  const local = albums.map(slug => ({ src: 'covers/' + slug + '.jpg', label: slug.replaceAll('-', ' ') }));
  let search;
  function show(items, message) {
    status.textContent = message;
    results.replaceChildren();
    for (const { src, label, large } of items) {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = label;
      const cover = new Image();
      cover.alt = label;
      cover.loading = 'lazy';
      cover.referrerPolicy = 'no-referrer';
      cover.src = src;
      button.append(cover);
      button.onclick = () => { picker.close(); choose(large || src, large ? src : null); };
      results.append(button);
    }
    results.scrollTop = 0;
  }
  function reset() {
    search?.abort();
    input.value = '';
    show(local, 'Featured covers · Search more on Deezer');
  }
  picker.onclose = reset;
  input.oninput = () => { if (!input.value) reset(); };
  picker.querySelector('form').onsubmit = async event => {
    event.preventDefault();
    const q = input.value.trim();
    if (!q) return reset();
    search?.abort();
    search = new AbortController();
    const { signal } = search;
    status.textContent = 'Searching Deezer…';
    try {
      const response = await fetch('/api/albums?q=' + encodeURIComponent(q),
        { signal, headers: { 'X-Aux-Clash': 'albums' } });
      if (!response.ok) throw new Error();
      const items = await response.json();
      if (!signal.aborted) show(items, items.length ? 'Covers from Deezer' : 'No results. Try another album or artist.');
    } catch {
      if (!signal.aborted) show(local, 'Search unavailable. Try a featured cover.');
    }
  };
  reset();
  return picker;
}
