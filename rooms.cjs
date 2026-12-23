const { randomUUID } = require('node:crypto');

// Active rooms belong to one web service process. Never send membership tokens
// or the account behind a streamer seat to the other players.
module.exports = function createRooms(account) {
  const rooms = new Map();
  function remove(room, member) {
    if (member.seat === 1) return rooms.delete(room.code);
    room.members.delete(member.token);
    const key = 'aux-name-' + room.code + '-' + member.seat;
    for (const k of [key, key + '-profile', 'aux-seat-' + room.code + '-' + member.seat]) delete room.state[k];
    room.version++;
  }
  const sweep = setInterval(() => {
    for (const room of rooms.values()) {
      for (const member of room.members.values()) {
        if (member.until < Date.now()) remove(room, member);
      }
    }
  }, 5000);
  sweep.unref();

  function eligible(room, name) {
    return room.members.size < 10 && room.state['aux-visibility-' + room.code] === 'public' &&
      room.state['aux-lobby-' + room.code] === 'waiting' && !duplicate(room, name);
  }
  function duplicate(room, name, except) {
    return name && [...room.members.values()].some(m => m !== except && m.name === name);
  }
  function apply(room, member, changes) {
    const { code, state } = room;
    const host = member.seat === 1;
    const own = 'aux-name-' + code + '-' + member.seat;
    const key = 'aux-lobby-' + code;
    const settings = ['mode','visibility','rounds','duration','clip-duration','anonymous-picks'].map(k => 'aux-' + k + '-' + code);
    const next = { ...state };
    let roundId = room.roundId;
    for (const [k, value] of Object.entries(changes)) {
      if (value !== null && typeof value !== 'string') return false;
      if (k === key && host) {
        const round = value === 'waiting' ? null : JSON.parse(value);
        if (value !== 'waiting' && (!/^[a-f0-9-]{36}$/.test(round?.id) || round.hostId !== member.id)) return false;
        if (roundId && roundId !== round?.id) {
          for (const old of Object.keys(next)) if (old.includes('-' + roundId + '-')) delete next[old];
        }
        roundId = round?.id;
      } else if (k === own + '-profile') {
        const profile = JSON.parse(value);
        if (profile?.name && profile.name.toLowerCase() !== member.name) return false;
        if (profile?.avatar && !/^(?:\/api\/avatar\/[a-f0-9]{32}|covers\/[a-z0-9-]+\.jpg)$/.test(profile.avatar)) return false;
        if (profile?.titles && !Array.isArray(profile.titles)) return false;
      } else if (k === own || (host && settings.includes(k))) {
        if (value === null || value.length > 80) return false;
      } else {
        const match = /^aux-(pick|stars|clip-vote|vote|ballot|skip-results)-([a-f0-9-]{36})-(?:(\d{1,3})-)?(host|[a-f0-9-]{36})$/.exec(k);
        if (!match) return false;
        if (match[2] !== roundId) continue;
        if (!(host && value === null) && match[4] !== (host && match[1] === 'vote' ? 'host' : member.id)) return false;
        if (match[1] === 'pick' && value !== null) {
          if (value.length > 8192 || !JSON.parse(value)) return false;
        } else if (value?.length > 64) return false;
      }
      if (value === null) delete next[k];
      else next[k] = value;
    }
    if (Object.keys(next).length > 600 || JSON.stringify(next).length > 512000) return false;
    room.state = next;
    room.roundId = roundId;
    room.version++;
    return true;
  }

  return async (req, res) => {
    const send = (status, data) => res.writeHead(status, {
      'Content-Type': 'application/json', 'Cache-Control': 'no-store'
    }).end(JSON.stringify(typeof data === 'string' ? { error: data } : data));
    const data = await account.readJson(req, 256000);
    if (!data) return send(400, 'Invalid room request.');
    const { action, code, token, changes } = data;
    const name = ['create','join','find','identify','resume'].includes(action)
      ? (await account.sessionFor(req)).name?.toLowerCase() : undefined;
    if (action === 'find') {
      const options = [...rooms.values()].filter(room => eligible(room, name));
      return send(200, { code: options[Math.floor(Math.random() * options.length)]?.code || null });
    }
    if (typeof code !== 'string' || !/^[A-Z0-9]{6}$/.test(code)) return send(400, 'Invalid lobby code.');
    let room = rooms.get(code);
    if (action === 'create') {
      if (room) return send(409, 'Code already in use. Create a new lobby.');
      if (rooms.size >= 300) return send(503, 'Server full. Try again later.');
      room = { code, state: { ['aux-lobby-' + code]: 'waiting' }, members: new Map(), version: 0 };
      rooms.set(code, room);
    }
    if (!room) return send(404, 'Lobby not found. Ask the host for a new code.');
    let member = room.members.get(token);
    if (action === 'create' || action === 'join') {
      if (duplicate(room, name)) return send(409, 'This account is already in this lobby.');
      if (room.members.size >= 10) return send(409, 'Lobby full.');
      if (data.find && !eligible(room, name)) return send(409, 'This lobby is no longer available.');
      let seat = 1;
      while ([...room.members.values()].some(m => m.seat === seat)) seat++;
      member = { seat, id: randomUUID(), token: randomUUID(), name };
      room.members.set(member.token, member);
      if (seat > 1) room.state['aux-seat-' + code + '-' + seat] = member.id;
      room.version++;
    } else if (!member) return send(410, 'Your seat expired. Please rejoin.');
    else if (action === 'leave') {
      remove(room, member);
      return send(200, {});
    } else if (action === 'identify' || action === 'resume') {
      if (duplicate(room, name, member)) return send(409, 'This account is already in this lobby.');
      member.name = name;
      if (action === 'resume') {
        room.members.delete(token);
        member.token = randomUUID();
        room.members.set(member.token, member);
      }
    } else if (action === 'pause') {
      member.until = Date.now() + 12000;
      return send(200, {});
    } else if (action !== 'sync') return send(400, 'Unknown room action.');
    member.until = Date.now() + 60000;
    if (changes && Object.keys(changes).length) {
      try {
        if (!apply(room, member, changes)) return send(400, 'Invalid lobby update.');
      } catch { return send(400, 'Invalid lobby update.'); }
    }
    const { id, seat } = member;
    return send(200, { id, seat, token: member.token, version: room.version, serverTime: Date.now(),
      state: data.version === room.version ? undefined : room.state });
  };
};
