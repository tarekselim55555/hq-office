// الإعداد والاتصال والتخزين
export const CONFIG = {
  supabaseUrl: 'https://kgzdxtalukcfafjgixhu.supabase.co',
  supabaseKey: 'sb_publishable_Z7zWu72BSzDEkMYXzLS2eg_xdSn4aiM',
  rowId: 'hq'
};

/* ---------- الدخول بحساب المالك (رابط إيميل) ---------- */
const AUTH_KEY = 'hq-office-auth-v1';

export const auth = {
  access: null, refresh: null, email: null, expires: 0,
  listeners: [],
  on(fn) { this.listeners.push(fn); },
  emit() { this.listeners.forEach((f) => { try { f(this); } catch (e) {} }); },
  get signedIn() { return !!this.access && Date.now() < (this.expires - 10000); },
  load() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        this.access = s.access || null; this.refresh = s.refresh || null;
        this.email = s.email || null; this.expires = s.expires || 0;
      }
    } catch (e) {}
    return this;
  },
  persist() {
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify({ access: this.access, refresh: this.refresh, email: this.email, expires: this.expires }));
    } catch (e) {}
  },
  clear() { this.access = null; this.refresh = null; this.email = null; this.expires = 0; localStorage.removeItem(AUTH_KEY); },
  headers() {
    return { apikey: CONFIG.supabaseKey, Authorization: 'Bearer ' + (this.signedIn ? this.access : CONFIG.supabaseKey) };
  },
  async sendLink(email) {
    const res = await fetch(`${CONFIG.supabaseUrl}/auth/v1/otp`, {
      method: 'POST',
      headers: { apikey: CONFIG.supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, create_user: true })
    });
    if (!res.ok) {
      let msg = 'HTTP ' + res.status;
      try { const j = await res.json(); msg = j.msg || j.message || j.error_description || msg; } catch (e) {}
      throw new Error(msg);
    }
    return true;
  },
  async fromUrl() {
    const hash = location.hash || '';
    if (!/[#&]access_token=/.test(hash)) return false;
    const p = new URLSearchParams(hash.replace(/^#/, ''));
    this.access = p.get('access_token');
    this.refresh = p.get('refresh_token');
    const exp = parseInt(p.get('expires_in') || '3600', 10);
    this.expires = Date.now() + exp * 1000;
    await this.fetchWho();
    this.persist();
    history.replaceState(null, '', location.pathname + location.search);
    this.emit();
    return true;
  },
  async fetchWho() {
    try {
      const res = await fetch(`${CONFIG.supabaseUrl}/auth/v1/user`, { headers: { apikey: CONFIG.supabaseKey, Authorization: 'Bearer ' + this.access } });
      if (res.ok) { const u = await res.json(); this.email = u.email || ''; }
    } catch (e) {}
  },
  async refreshSession() {
    if (!this.refresh) return false;
    try {
      const res = await fetch(`${CONFIG.supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { apikey: CONFIG.supabaseKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: this.refresh })
      });
      if (!res.ok) { this.clear(); this.emit(); return false; }
      const j = await res.json();
      this.access = j.access_token;
      this.refresh = j.refresh_token || this.refresh;
      this.expires = Date.now() + (j.expires_in || 3600) * 1000;
      if (j.user && j.user.email) this.email = j.user.email;
      this.persist(); this.emit();
      return true;
    } catch (e) { return false; }
  },
  async signOut() {
    try { await fetch(`${CONFIG.supabaseUrl}/auth/v1/logout`, { method: 'POST', headers: { apikey: CONFIG.supabaseKey, Authorization: 'Bearer ' + this.access } }); } catch (e) {}
    this.clear(); this.emit();
  }
};
auth.load();

const LOCAL_KEY = 'hq-office-state-v1';
const SESSION_KEY = 'hq-office-session-v1';

export const STATUS = {
  new: { label: 'جديدة', cls: 'st-new' },
  prog: { label: 'قيد التنفيذ', cls: 'st-prog' },
  review: { label: 'بانتظار المراجعة', cls: 'st-review' },
  done: { label: 'مكتملة', cls: 'st-done' }
};

export const PERSON_STATUS = {
  active: { label: 'شغال دلوقتي', color: '#48b978' },
  ready: { label: 'جاهز، مفيش تشغيل', color: '#6b7c96' },
  review: { label: 'مستني مراجعة', color: '#e0a33e' },
  meeting: { label: 'في اجتماع', color: '#8b7be8' },
  paused: { label: 'موقوف', color: '#59677d' }
};

export const KIND = {
  owner: { label: 'المالك', cls: 'gold' },
  assistant: { label: 'مساعد AI', cls: 'live' },
  agent: { label: 'دور AI', cls: 'off' },
  advisor: { label: 'شخصية للعرض', cls: 'demo' },
  person: { label: 'شخص حقيقي', cls: 'live' }
};

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

export function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export function fmtDate(iso) {
  if (!iso) return 'بدون موعد';
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return String(iso);
  return `${d} ${AR_MONTHS[m - 1]} ${y}`;
}

export function relTime(iso) {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const mins = Math.round((Date.now() - then) / 60000);
  if (mins < 2) return 'دلوقتي';
  if (mins < 60) return `قبل ${mins} دقيقة`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `قبل ${hrs} ساعة`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `قبل ${days} يوم`;
  return fmtDate(new Date(then).toISOString().slice(0, 10));
}

export function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

export const store = {
  state: null,
  updatedAt: null,
  mode: 'loading', // loading | cloud | local
  dirty: false,
  timer: null,
  listeners: [],

  on(fn) { this.listeners.push(fn); },
  emit(evt) { this.listeners.forEach((f) => f(evt)); },

  async load(seedFn) {
    if (!auth.signedIn) {
      this.state = seedFn();
      this.mode = 'demo';
      this.updatedAt = null;
      this.dirty = false;
      return this.state;
    }
    const headers = auth.headers();
    try {
      const res = await fetch(
        `${CONFIG.supabaseUrl}/rest/v1/office_state?id=eq.${CONFIG.rowId}&select=state,updated_at`,
        { headers }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = await res.json();
      if (rows.length && rows[0].state) {
        this.state = rows[0].state;
        this.updatedAt = rows[0].updated_at;
        this.mode = 'cloud';
      } else {
        this.state = seedFn();
        this.mode = 'cloud';
        await this.saveNow();
      }
      return this.state;
    } catch (err) {
      this.state = seedFn();
      this.mode = 'demo';
      return this.state;
    }
  },

  touch() {
    this.dirty = true;
    this.emit('saving');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.saveNow(), 650);
  },

  async saveNow() {
    if (!this.state) return;
    if (this.mode === 'demo') {
      this.dirty = false;
      this.emit('saved', 'demo');
      return;
    }
    this.state.meta = this.state.meta || {};
    this.state.meta.updatedAt = new Date().toISOString();
    localStorage.setItem(LOCAL_KEY, JSON.stringify(this.state));
    if (this.mode === 'local') {
      this.dirty = false;
      this.emit('saved', 'local');
      return;
    }
    try {
      const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/office_state`, {
        method: 'POST',
        headers: {
          ...auth.headers(),
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=representation'
        },
        body: JSON.stringify([{
          id: CONFIG.rowId,
          state: this.state,
          updated_at: new Date().toISOString()
        }])
      });
      if (res.status === 401 || res.status === 403) {
        this.denied = true;
        this.dirty = false;
        this.mode = 'local';
        this.emit('saved', 'denied');
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this.dirty = false;
      this.denied = false;
      this.mode = 'cloud';
      this.emit('saved', 'cloud');
    } catch (err) {
      this.mode = 'local';
      this.dirty = false;
      this.emit('saved', 'local');
    }
  },

  async pull() {
    if (this.dirty || this.mode !== 'cloud') return false;
    try {
      const res = await fetch(
        `${CONFIG.supabaseUrl}/rest/v1/office_state?id=eq.${CONFIG.rowId}&select=state,updated_at`,
        { headers: auth.headers() }
      );
      if (!res.ok) return false;
      const rows = await res.json();
      if (!rows.length) return false;
      const remoteAt = rows[0].updated_at;
      const localAt = this.state && this.state.meta && this.state.meta.updatedAt;
      if (remoteAt && remoteAt !== this.updatedAt && (!localAt || remoteAt > localAt)) {
        this.state = rows[0].state;
        this.updatedAt = remoteAt;
        this.emit('remote');
        return true;
      }
    } catch (e) { /* offline, ignore */ }
    return false;
  }
};

export const session = {
  role: 'owner',
  personId: 'selim',
  projectId: null,
  view: '3d',

  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(SESSION_KEY) || '{}');
      this.role = raw.role || 'owner';
      this.personId = raw.personId || 'selim';
      this.projectId = raw.projectId || null;
      this.view = raw.view || '3d';
    } catch (e) { /* defaults */ }
  },
  save() {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        role: this.role, personId: this.personId, projectId: this.projectId, view: this.view
      }));
    } catch (e) { /* ignore */ }
  }
};
