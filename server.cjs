const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { parseEnv } = require('node:util');
const account = require('./account.cjs');
const rooms = require('./rooms.cjs')(account);
const port = Number(process.env.PORT || 5500);
const hosted = process.env.RENDER === 'true' || Boolean(process.env.RENDER_EXTERNAL_HOSTNAME);
const host = hosted ? process.env.RENDER_EXTERNAL_HOSTNAME : 'localhost:' + port;
if (!host) throw new Error('Missing RENDER_EXTERNAL_HOSTNAME');
const origin = (hosted ? 'https://' : 'http://') + host;

const types = {
  'album-pool.js': 'text/javascript; charset=utf-8',
  'profile.js': 'text/javascript; charset=utf-8',
  'account.js': 'text/javascript; charset=utf-8',
  'ambience.js': 'text/javascript; charset=utf-8',
  'preferences.js': 'text/javascript; charset=utf-8',
  'afterglow.wav': 'audio/wav',
  'lobby-groove.wav': 'audio/wav',
  'playback.js': 'text/javascript; charset=utf-8',
  'game.js': 'text/javascript; charset=utf-8',
  'reverse-songs.js': 'text/javascript; charset=utf-8',
  'menu.js': 'text/javascript; charset=utf-8',
  'rooms.js': 'text/javascript; charset=utf-8',
  'index.html': 'text/html; charset=utf-8',
  'lobby.html': 'text/html; charset=utf-8',
  'lobby.css': 'text/css; charset=utf-8',
  'lobby.js': 'text/javascript; charset=utf-8',
  'style.css': 'text/css; charset=utf-8',
  'motion.js': 'text/javascript; charset=utf-8',
  'aux-clash.png': 'image/png',
  'aux-mascot.png': 'image/png',
  'logos/2-monogram.png': 'image/png',
  'aux-hands.png': 'image/png',
  'wordmark.png': 'image/png'
};
for (const name of fs.readdirSync(path.join(__dirname, 'covers'))) {
  if (/^[a-z0-9-]+\.jpg$/.test(name)) types['covers/' + name] = 'image/jpeg';
}

function keys() {
  const file = path.join(__dirname, '.env');
  const env = fs.existsSync(file) ? parseEnv(fs.readFileSync(file, 'utf8')) : {};
  return {
    youtube: process.env.YOUTUBE_API_KEY || env.YOUTUBE_API_KEY,
    musixmatch: process.env.MUSIXMATCH_API_KEY || env.MUSIXMATCH_API_KEY
  };
}

// Optionally identify a possible lyric line before searching for its video.
async function identifySong(line, key) {
  if (!key) return;
  const params = new URLSearchParams({
    q_lyrics: line, f_has_lyrics: '1', page_size: '1', format: 'json', apikey: key
  });
  const result = await fetch('https://api.musixmatch.com/ws/1.1/track.search?' + params, {
    signal: AbortSignal.timeout(3500), redirect: 'error'
  });
  if (!result.ok) return;
  const { message } = await result.json();
  if (message?.header?.status_code !== 200) return;
  const track = message.body?.track_list?.[0]?.track;
  if (track?.artist_name && track.track_name) return track.artist_name + ' - ' + track.track_name;
}

async function youtubeVideos(query, key) {
  const params = new URLSearchParams({
    q: query, part: 'snippet', type: 'video', videoCategoryId: '10',
    videoEmbeddable: 'true', videoSyndicated: 'true', safeSearch: 'strict',
    regionCode: 'DE', maxResults: '8'
  });
  const result = await fetch('https://youtube.googleapis.com/youtube/v3/search?' + params, {
    headers: { 'X-Goog-Api-Key': key },
    signal: AbortSignal.timeout(8000), redirect: 'error'
  });
  if (!result.ok) {
    const error = (await result.json()).error;
    const reason = error?.errors?.[0]?.reason;
    const code = error?.details?.[0]?.reason;
    if (reason === 'quotaExceeded' || result.status === 429) return { status: 429, error: 'quota' };
    if (code === 'API_KEY_INVALID' || result.status === 403) return { status: 502, error: 'access' };
    return { status: 502, error: 'unavailable' };
  }
  const data = await result.json();
  const songs = data.items.map(item => ({
    id: item.id.videoId, title: item.snippet.title, artist: item.snippet.channelTitle
  }));
  return { songs };
}

function couldBeLyrics(query, songs) {
  const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  if (words.length < 2 || words.includes('lyrics')) return false;
  // A line can also be the title of a different song. Keep both sets of results.
  if (words.length >= 4) return true;
  return !songs.some(song => {
    const info = (song.title + ' ' + song.artist).toLowerCase();
    return words.every(word => info.includes(word));
  });
}

async function searchYouTube(query, response) {
  function json(status, data) {
    response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify(data));
  }

  try {
    const { youtube: key, musixmatch } = keys();
    if (!key || !query) return json(200, { enabled: Boolean(key) });
    if (query.length > 100) return json(400, { error: 'Search is too long.' });

    const direct = await youtubeVideos(query, key);
    if (direct.error) return json(direct.status, { error: direct.error });
    let additional = [];
    if (!response.destroyed && couldBeLyrics(query, direct.songs)) {
      const match = await identifySong(query, musixmatch).catch(() => undefined);
      const alternate = match || query + ' lyrics';
      if (!response.destroyed && alternate.toLowerCase() !== query.toLowerCase()) {
        const extra = await youtubeVideos(alternate, key).catch(() => null);
        additional = extra?.songs || [];
      }
    }
    const songs = new Map();
    for (let i = 0; i < Math.max(direct.songs.length, additional.length); i++) {
      for (const song of [direct.songs[i], additional[i]]) {
        if (song && !songs.has(song.id)) songs.set(song.id, song);
      }
    }
    json(200, { enabled: true, songs: [...songs.values()] });
  } catch {
    json(503, { error: 'YouTube search unavailable.' });
  }
}

async function findAlbums(query, response) {
  response.setHeader('Content-Type', 'application/json');
  if (!query || query.length > 100) return response.writeHead(400).end('[]');
  try {
    const url = new URL('https://api.deezer.com/search/album');
    url.searchParams.set('q', query);
    url.searchParams.set('limit', '30');
    const result = await fetch(url, { signal: AbortSignal.timeout(6000), redirect: 'error' });
    const { data } = await result.json();
    if (!result.ok || !Array.isArray(data)) throw new Error('Album search failed');
    const covers = data.filter(a => /^https:\/\/cdn-images\.dzcdn\.net\/images\/cover\/[a-f0-9]+\/[\w.-]+\.jpg$/.test(a.cover_medium))
      .map(a => ({ label: a.title + ' · ' + a.artist.name, src: a.cover_medium,
        large: a.cover_xl?.startsWith('https://cdn-images.dzcdn.net/images/cover/') ? a.cover_xl : null }));
    response.end(JSON.stringify(covers));
  } catch {
    response.writeHead(503).end('[]');
  }
}

const server = http.createServer(async (request, response) => {
  try {
    await handle(request, response);
  } catch {
    if (!response.headersSent) response.writeHead(503);
    response.end();
  }
});
if (require.main === module) server.listen(port, hosted ? '0.0.0.0' : '127.0.0.1');
module.exports = server;

function handle(request, response) {
  if (request.url === '/health' && request.method === 'GET') return response.end('ok');
  const numericHost = !hosted && request.headers.host === '127.0.0.1:' + port;
  if (request.headers.host !== host && !numericHost) {
    return response.writeHead(403).end();
  }
  const route = request.url.split('?')[0];
  if (route === '/api/account/rooms') {
    if (numericHost || request.method !== 'POST' || request.headers.origin !== origin ||
        request.headers['x-aux-clash'] !== 'room') return response.writeHead(403).end();
    return rooms(request, response);
  }
  if (route === '/api/account' || route === '/api/account/import-linus') {
    if (numericHost) return response.writeHead(403).end();
    return account(request, response, origin);
  }
  if (!['GET', 'HEAD'].includes(request.method)) return response.writeHead(405).end();
  const picture = /^\/api\/avatar\/([a-f0-9]{32})(\/full)?$/.exec(route);
  if (picture) return account.avatar(picture[1], response, Boolean(picture[2]));
  if (route === '/api/albums') {
    if (request.headers['x-aux-clash'] !== 'albums') return response.writeHead(403).end();
    return findAlbums(new URL(request.url, origin).searchParams.get('q')?.trim(), response);
  }
  // Use one browser origin for local lobbies. YouTube rejects many embeds on a numeric IP.
  if (numericHost && ['/', '/index.html', '/lobby.html', '/game.html'].includes(route)) {
    return response.writeHead(302, {
      Location: origin + request.url,
      'Cache-Control': 'no-store'
    }).end();
  }
  if (route === '/api/youtube') {
    if (request.headers['x-aux-clash'] !== 'search') return response.writeHead(403).end();
    const params = new URL(request.url, origin).searchParams;
    return searchYouTube(params.get('q')?.trim(), response);
  }
  // Both routes share the same shell so the tab keeps its seat during a round.
  const name = route === '/game.html' ? 'lobby.html' : route.slice(1) || 'index.html';
  if (!Object.hasOwn(types, name)) {
    response.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(__dirname, name), (error, data) => {
    if (error) {
      response.writeHead(404).end();
      return;
    }
    // Audio elements seek to the saved loop position when changing pages.
    const range = types[name] === 'audio/wav' && /^bytes=(\d+)-(\d*)$/.exec(request.headers.range);
    if (range) {
      const start = Number(range[1]);
      const end = Math.min(Number(range[2] || data.length - 1), data.length - 1);
      if (start > end) {
        response.writeHead(416, { 'Content-Range': 'bytes */' + data.length }).end();
        return;
      }
      response.writeHead(206, {
        'Content-Type': types[name],
        'Accept-Ranges': 'bytes',
        'Content-Range': 'bytes ' + start + '-' + end + '/' + data.length,
        'Content-Length': end - start + 1
      });
      response.end(data.subarray(start, end + 1));
      return;
    }
    response.writeHead(200, {
      'Content-Type': types[name],
      'Cache-Control': 'no-cache',
      'Content-Length': data.length
    });
    response.end(data);
  });
}
