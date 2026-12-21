function applyNameStyle(element, style, color) {
  element.dataset.nameStyle = style || 'solid';
  element.style.color = element.dataset.nameStyle === 'solid' ? color || '' : '';
}

function renderStats(container, stats) {
  container.hidden = !stats;
  container.replaceChildren();
  if (!stats) return;
  const { played, wins, stars } = stats;
  const rate = played ? Math.round(wins * 100 / played) + '%' : '–';
  for (const [label, value] of [['Rounds', played], ['Wins', wins], ['Stars', stars], ['Win rate', rate]]) {
    const item = document.createElement('div');
    const term = document.createElement('dt');
    const total = document.createElement('dd');
    term.textContent = label;
    total.textContent = value.toLocaleString();
    item.append(term, total);
    container.append(item);
  }
}

function createProfileEditor(dialog, save) {
  const form = document.createElement('form');
  form.id = 'profile-editor';
  form.hidden = true;
  form.innerHTML = `
    <div class="profile-preview">
      <img width="74" height="74" alt="">
      <div><b></b><strong class="owner-title" hidden>Owner</strong><small></small></div>
    </div>
    <dl class="career-stats" aria-label="Lifetime stats" hidden></dl>
    <small class="profile-sharing" id="stats-pending" aria-live="polite" hidden></small>
    <div class="picture-actions">
      <button type="button" id="upload-picture">Gallery</button>
      <button type="button" id="pick-cover">Album cover</button>
      <button type="button" id="clear-picture">Reset</button>
      <input type="file" accept="image/*" hidden>
    </div>
    <small class="profile-sharing">Lobby players can see your @username, stats, unlocked titles and full picture.</small>
    <label>Nickname<input name="nickname" required maxlength="20" autocomplete="off" spellcheck="false"></label>
    <fieldset hidden><legend>Name style</legend><div class="name-styles"></div></fieldset>
    <fieldset><legend>Name color</legend><div class="swatches"></div></fieldset>
    <label class="profile-title">Title<select name="playerTitle"></select></label>
    <button class="action" type="submit">Save profile</button>`;
  dialog.querySelector('[role=status]').before(form);
  const status = dialog.querySelector('[role=status]');
  const nickname = form.elements.nickname;
  const title = form.elements.playerTitle;
  const photo = form.querySelector('img');
  const file = form.querySelector('[type=file]');
  const submit = form.querySelector('[type=submit]');
  const colors = { Cream: '#fff6e6', Lime: '#ccff37', Mint: '#53efbd', Sky: '#65ccff',
    Lilac: '#c09aff', Pink: '#ff89cc', Red: '#ff616a', Orange: '#ffa45b' };
  let avatar, largeAvatar, color, nameStyle, accountName, pictureRequest = 0;
  const styles = form.querySelector('.name-styles');
  const styleLabels = { solid: 'Solid', rainbow: 'Rainbow', galaxy: 'Galaxy', owner: 'Red Glow' };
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
    form.querySelector('.owner-title').hidden = title.value !== 'Owner';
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
  return function load(profile) {
    pictureRequest++;
    submit.disabled = false;
    form.hidden = !profile?.name || preferences.streamer;
    if (form.hidden) {
      form.reset();
      setPicture('');
      return;
    }
    accountName = profile.name;
    renderStats(form.querySelector('.career-stats'), profile.stats);
    form.querySelector('small').textContent = '@' + accountName;
    nickname.value = profile.nickname;
    title.replaceChildren(new Option('None', ''), ...profile.titles.map(t => new Option(t, t)));
    title.value = profile.title;
    color = profile.color;
    nameStyle = profile.nameStyle || 'solid';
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
    setPicture(profile.avatar);
    preview();
  };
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
