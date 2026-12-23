// The published service shares rooms across devices. Keep file previews and
// localhost games functional offline, without a network round trip per move.
const onlineRooms = location.protocol === 'https:' || window.AUX_ONLINE === true;

async function roomRequest(data, keepalive = false) {
  const sent = performance.now();
  const res = await fetch('/api/account/rooms', {
    method: 'POST', keepalive, headers: { 'X-Aux-Clash': 'room', 'Content-Type': 'application/json' },
    body: JSON.stringify(data), signal: AbortSignal.timeout(12000)
  });
  const result = await res.json();
  if (!res.ok) throw Object.assign(new Error(result.error), { status: res.status });
  if (Number.isFinite(result.serverTime)) {
    result.roundTrip = performance.now() - sent;
    result.clockOrigin = result.serverTime - (sent + result.roundTrip / 2);
  }
  return result;
}

class SharedRoom {
  // Use the fastest sample to limit network jitter. Refresh after device sleep.
  bestTrip = Infinity;
  syncClock(sample) {
    if (!Number.isFinite(sample.clockOrigin)) return;
    if (sample.roundTrip > this.bestTrip && Math.abs(sample.clockOrigin - this.clockOrigin) < 1000) return;
    this.clockOrigin = sample.clockOrigin;
    this.bestTrip = sample.roundTrip;
  }
  now() {
    return this.clockOrigin == null ? Date.now() : Math.floor(this.clockOrigin + performance.now());
  }
  data = {};
  pending = {};
  active = true;
  busy = false;
  getItem(key) { return this.data[key] ?? null; }
  setItem(key, value) {
    if (this.getItem(key) === value) return;
    if (value === null) delete this.data[key];
    else this.data[key] = value;
    this.pending[key] = value;
    this.schedule(0);
  }
  removeItem(key) { this.setItem(key, null); }
  schedule(ms) {
    clearTimeout(this.timer);
    if (this.active) this.timer = setTimeout(() => this.sync(), ms);
  }
  async sync() {
    if (!this.active || this.busy) return;
    this.busy = true;
    const changes = this.pending;
    this.pending = {};
    let delay = 450;
    try {
      const result = await roomRequest({ ...this.auth, action: 'sync', version: this.version, changes });
      if (!this.active) return;
      this.syncClock(result);
      const { state, version } = result;
      this.version = version;
      if (state) {
        const before = this.data;
        const keys = new Set([...Object.keys(before), ...Object.keys(state)]);
        for (const key of Object.keys(this.pending)) {
          if (key in before) state[key] = before[key];
          else delete state[key];
        }
        this.data = state;
        for (const key of keys) {
          if (before[key] !== state[key]) window.dispatchEvent(new StorageEvent('storage',
            { key, oldValue: before[key] ?? null, newValue: state[key] ?? null }));
        }
      }
    } catch (error) {
      if (!this.active) return;
      if (error.status && error.status < 500) {
        this.active = false;
        showPage(false);
        resetRound();
        showNotice(error.message);
        return;
      }
      this.pending = { ...changes, ...this.pending };
      delay = 1500;
    } finally {
      this.busy = false;
      this.schedule(delay === 450 && Object.keys(this.pending).length ? 0 : delay);
    }
  }
  close(leave) {
    clearTimeout(this.timer);
    this.active = false;
    if (this.auth) roomRequest({ ...this.auth, action: leave ? 'leave' : 'pause' }, true).catch(() => {});
  }
}
