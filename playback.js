// Keep real edition names (live, remix, cover) when looking for the same recording.
function songSearchTerm(song) {
  const title = song.title.replace(/[([](?:official(?: music)?(?: video| audio| lyric video| lyrics)?|audio|lyrics?|video|visuali[sz]er|4k|hd|hq)[)\]]/gi, '')
    .replace(/\s+/g, ' ').trim();
  const artist = song.artist.replace(/(?:\s*-\s*Topic|VEVO)$/i, '').trim();
  const hasArtist = /\s[-–—|]\s/.test(title) || (' ' + normalize(title) + ' ').includes(' ' + normalize(artist) + ' ');
  return (hasArtist ? title : artist + ' ' + title).slice(0, 100);
}

function formatTime(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function songClip(song, seconds = defaultClipSeconds) {
  const duration = song.duration || Infinity;
  const startSeconds = Math.max(0, Math.min(Math.floor(song.startSeconds || 0), duration - seconds));
  return { videoId: song.id, startSeconds, endSeconds: Math.min(duration, startSeconds + seconds) };
}

function clipRange(song, seconds) {
  const { startSeconds, endSeconds } = songClip(song, seconds);
  return formatTime(startSeconds) + ' – ' + formatTime(endSeconds);
}

let youtubeAPI;
function loadYouTubeAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!youtubeAPI) {
    youtubeAPI = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      const timeout = setTimeout(() => reject(new Error('YouTube API timeout')), 5500);
      window.onYouTubeIframeAPIReady = () => {
        clearTimeout(timeout);
        resolve(window.YT);
      };
      script.onerror = () => {
        clearTimeout(timeout);
        reject(new Error('YouTube API unavailable'));
      };
      document.head.append(script);
    }).catch(() => {
      youtubeAPI = null;
      return null;
    });
  }
  return youtubeAPI;
}

function createPlayback(container) {
  const versions = document.querySelector('#versions');
  const replay = document.querySelector('#replay');
  const pause = document.querySelector('#pause-video');
  const fromHere = document.querySelector('#play-from-here');
  const playhead = document.querySelector('#clip-playhead');
  const reload = document.querySelector('#reload-video');
  const watch = document.querySelector('#watch');
  const note = document.querySelector('#player-note');
  const privateHost = 'https://www.youtube-nocookie.com';
  const standardHost = 'https://www.youtube.com';
  let clipSeconds;
  let onDuration;
  let onFromHere;
  let previewTimer;
  let clipRequested;
  let youtube;
  let current;
  let canReplace;
  let ready;
  let pauseReason;
  let provider;
  let timeout;

  function applyVolume() {
    if (!ready) return;
    const volume = preferences.volume('songs');
    youtube.setVolume(volume);
    if (volume === 0) youtube.mute();
    else youtube.unMute();
  }
  window.addEventListener('preferencechange', ({ detail }) => {
    if (detail === 'songs' || detail === 'muted') applyVolume();
    if (detail === 'performanceMode' && previewTimer) startPreviewClock();
  });

  // Cursor's embedded browser can report "hidden" even while the game has focus.
  function inBackground() {
    return document.hidden && !document.hasFocus();
  }

  function clearPlayer() {
    clearTimeout(timeout);
    clearInterval(previewTimer);
    previewTimer = null;
    ready = false;
    pauseReason = null;
    const previous = youtube;
    youtube = null;
    previous?.destroy();
    container.replaceChildren();
    note.textContent = '';
    for (const action of [versions, replay, pause, fromHere, playhead, reload, watch]) action.hidden = true;
  }

  function stop() {
    current = null;
    onDuration = null;
    onFromHere = null;
    clearPlayer();
  }

  function unavailable(message) {
    clearTimeout(timeout);
    clearInterval(previewTimer);
    previewTimer = null;
    note.textContent = message;
    versions.hidden = !canReplace;
    watch.hidden = false;
    reload.hidden = !current || location.protocol === 'file:';
    playhead.hidden = true;
    replay.hidden = pause.hidden = fromHere.hidden = true;
  }

  function startPreviewClock() {
    clearInterval(previewTimer);
    previewTimer = setInterval(updatePreview, preferences.performanceMode ? 500 : 250);
    updatePreview();
  }

  function updatePreview() {
    if (inBackground()) return;
    const elapsed = position();
    // YouTube often reports zero until playback actually starts.
    if (!current.duration) {
      const duration = Math.floor(youtube.getDuration());
      if (duration > 0 && Number.isFinite(duration)) onDuration(duration);
    }
    if (current.duration) {
      playhead.style.left = Math.min(100, elapsed / current.duration * 100) + '%';
      playhead.hidden = false;
    }
  }

  function position() {
    return ready ? youtube.getCurrentTime() || 0 : 0;
  }

  function updateWatchLink(clip) {
    watch.href = 'https://www.youtube.com/watch?v=' + clip.videoId + '&t=' + clip.startSeconds + 's';
  }

  function playClip() {
    if (!current) return;
    clipRequested = true;
    const clip = songClip(current, clipSeconds);
    updateWatchLink(clip);
    if (!ready || !watch.hidden) return;
    pauseReason = null;
    pause.hidden = true;
    applyVolume();
    youtube.loadVideoById(clip);
    checkProgress();
  }

  function playButton(action = 'Play', highlight = false) {
    if (onDuration) action = 'Play';
    replay.querySelector('span').textContent = action + ' clip';
    replay.querySelector('use').setAttribute('href', action === 'Replay' ? '#icon-replay' : '#icon-play');
    replay.classList.toggle('needs-play', highlight);
    replay.hidden = false;
  }

  function requirePlay() {
    clearTimeout(timeout);
    pause.hidden = true;
    note.textContent = 'Press Play clip to start the video with sound.';
    playButton('Play', true);
  }

  // An iframe can finish loading a blank document without firing a YouTube error.
  // Retry the same video once on the regular YouTube embed, never on a content restriction.
  function checkProgress() {
    clearTimeout(timeout);
    if (inBackground()) return;
    const previousPosition = position();
    timeout = setTimeout(() => {
      if (!current || inBackground()) return;
      if (ready) {
        const state = youtube.getPlayerState();
        if (state === YT.PlayerState.ENDED || position() > previousPosition + .1) return;
        if (state === YT.PlayerState.PAUSED || state === YT.PlayerState.CUED ||
            (state === YT.PlayerState.UNSTARTED && youtube.getDuration() > 0)) {
          requirePlay();
          return;
        }
      }
      if (provider === privateHost) {
        mount(standardHost);
      } else {
        clearPlayer();
        reload.hidden = false;
        unavailable('The video did not load. Retry the player or watch it on YouTube.');
      }
    }, 7500);
  }

  function setPauseLabel(paused) {
    pause.querySelector('use').setAttribute('href', paused ? '#icon-play' : '#icon-pause');
    pause.querySelector('span').textContent = paused ? 'Resume' : 'Pause';
  }

  function play() {
    if (pauseReason === 'user') {
      setPauseLabel(false);
    } else {
      note.textContent = 'Starting video…';
      playButton();
    }
    pauseReason = null;
    youtube.playVideo();
    checkProgress();
  }

  // Only the visible tab should play audio. Wait for it before timing out a background player.
  function syncPlayback() {
    if (!current || pauseReason === 'user') return;
    if (inBackground()) {
      clearTimeout(timeout);
      if (!ready) return;
      const state = youtube.getPlayerState();
      if (state === YT.PlayerState.PLAYING || state === YT.PlayerState.BUFFERING) {
        pauseReason = 'background';
        youtube.pauseVideo();
      }
    } else if (ready && pauseReason === 'background') {
      play();
    } else if (!ready && watch.hidden) {
      checkProgress();
    }
  }

  document.addEventListener('visibilitychange', syncPlayback);
  window.addEventListener('focus', syncPlayback);
  window.addEventListener('blur', () => setTimeout(syncPlayback, 0));

  pause.onclick = () => {
    if (!ready || !current || pause.hidden) return;
    if (pauseReason === 'user') return play();
    clearTimeout(timeout);
    pauseReason = 'user';
    setPauseLabel(true);
    youtube.pauseVideo();
  };

  fromHere.onclick = () => {
    if (!ready || !current || !onFromHere || fromHere.hidden) return;
    const seconds = youtube.getCurrentTime();
    if (!Number.isFinite(seconds)) return;
    onFromHere(seconds);
    playClip();
  };

  replay.onclick = () => {
    if (!ready || !current) return;
    if (onDuration || !pause.hidden || youtube.getPlayerState() === YT.PlayerState.PLAYING ||
        youtube.getPlayerState() === YT.PlayerState.ENDED) {
      playClip();
    } else {
      play();
    }
  };

  reload.onclick = () => {
    if (current) mount(provider === privateHost ? standardHost : privateHost);
  };

  function show(song, options = {}) {
    canReplace = options.isHost;
    clipSeconds = options.clipSeconds ?? defaultClipSeconds;
    const wasEditing = Boolean(onDuration);
    onDuration = options.onDuration;
    onFromHere = options.onFromHere;
    clipRequested = false;
    if (!/^[\w-]{11}$/.test(song.id)) {
      stop();
      note.textContent = 'Invalid YouTube video.';
      versions.hidden = !canReplace;
      return;
    }
    current = song;
    const clip = songClip(song, clipSeconds);
    updateWatchLink(clip);
    if (location.protocol === 'file:') {
      clearPlayer();
      unavailable('Open AUX CLASH at http://localhost:5500 for in-game playback.');
      return;
    }
    if (onDuration || wasEditing || !ready || !watch.hidden) {
      mount(privateHost);
      return;
    }
    youtube.getIframe().title = song.title;
    applyVolume();
    const background = inBackground();
    pauseReason = background ? 'background' : null;
    pause.hidden = true;
    note.textContent = background ? '' : 'Loading video…';
    playButton('Play', background);
    if (background) youtube.cueVideoById(clip);
    else youtube.loadVideoById(clip);
    checkProgress();
  }

  function mount(host) {
    clearPlayer();
    provider = host;
    reload.hidden = Boolean(onDuration);
    note.textContent = host === privateHost ? 'Loading video…' : 'Loading the standard YouTube player…';
    const frame = document.createElement('iframe');
    const clip = songClip(current, clipSeconds);
    const params = new URLSearchParams({
      origin: location.origin, enablejsapi: 1, playsinline: 1, start: clip.startSeconds,
      controls: onDuration ? 1 : 0, disablekb: onDuration ? 0 : 1, fs: 0
    });
    // Let the picker explore the whole song. Explicit previews and ratings use the selected window.
    if (!onDuration || clipRequested) params.set('end', clip.endSeconds);
    if (!preferences.volume('songs')) params.set('mute', '1');
    frame.title = current.title;
    frame.inert = !onDuration;
    frame.tabIndex = onDuration ? 0 : -1;
    frame.allow = "autoplay; encrypted-media; fullscreen 'none'; picture-in-picture 'none'";
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = host + '/embed/' + current.id + '?' + params;
    container.append(frame);
    checkProgress();

    loadYouTubeAPI().then(api => {
      if (frame.parentNode !== container) return;
      if (!api) {
        unavailable('Retry the player or open the video on YouTube.');
        return;
      }
      youtube = new api.Player(frame, {
        host,
        events: {
          onReady(event) {
            if (event.target !== youtube) return;
            ready = true;
            fromHere.hidden = !onFromHere;
            applyVolume();
            if (onDuration) startPreviewClock();
            // A manual selection may arrive while the iframe is still loading.
            if (onDuration && clipRequested) {
              if (!inBackground()) return playClip();
              youtube.cueVideoById(songClip(current, clipSeconds));
            }
            if (inBackground()) {
              pauseReason = 'background';
              note.textContent = '';
              playButton('Play', true);
            } else play();
          },
          onAutoplayBlocked(event) {
            if (event.target === youtube && pauseReason !== 'user') requirePlay();
          },
          onStateChange(event) {
            if (event.target !== youtube || !ready) return;
            const state = api.PlayerState;
            // A late buffering or playing event must not undo a manual pause.
            if (pauseReason === 'user' && event.data !== state.ENDED &&
                !(onDuration && event.data === state.PLAYING)) {
              if (event.data === state.PLAYING) youtube.pauseVideo();
              return;
            }
            if (event.data === state.PLAYING) {
              if (inBackground()) {
                pauseReason = 'background';
                youtube.pauseVideo();
                return;
              }
              pauseReason = null;
              setPauseLabel(false);
              pause.hidden = false;
              note.textContent = '';
              versions.hidden = true;
              watch.hidden = true;
              playButton('Replay');
              checkProgress();
            } else if (event.data === state.BUFFERING) {
              checkProgress();
            } else if (onDuration && event.data === state.PAUSED && pauseReason !== 'background') {
              clearTimeout(timeout);
              pauseReason = 'user';
              setPauseLabel(true);
              pause.hidden = false;
            } else if (event.data === state.PAUSED || event.data === state.ENDED) {
              clearTimeout(timeout);
              pause.hidden = true;
              if (event.data === state.ENDED) pauseReason = null;
              note.textContent = '';
              playButton(event.data === state.ENDED ? 'Replay' : 'Resume');
            }
          },
          onError(event) {
            if (event.target !== youtube) return;
            const message = [101, 150].includes(event.data) ? 'YouTube blocks embedding'
              : event.data === 153 ? 'YouTube could not verify this site' : 'Video unavailable';
            unavailable(message + ' (' + event.data + ').');
          }
        }
      });
    });
  }

  return { show, stop, playClip };
}
