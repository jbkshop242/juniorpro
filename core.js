'use strict';
/* JuniorPro — socle : utilitaires, chiffrement, stockage local, synchronisation */

/* ---------- utilitaires */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => crypto.randomUUID();
const pad = (n, l = 4) => String(n).padStart(l, '0');
function todayISO() { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
const fmtDate = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '');
function fmtLong(iso) { if (!iso) return ''; return new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
function ageOf(dob, at) {
  if (!dob) return '';
  const a = new Date(dob + 'T12:00:00'), b = at ? new Date(at + 'T12:00:00') : new Date();
  let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  if (b.getDate() < a.getDate()) m--;
  if (m < 0) return '';
  if (m < 24) return m + ' mois';
  return Math.floor(m / 12) + ' ans';
}
const money = (n) => (Number(n) || 0).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ') + ' FCFA';
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), ms); }

/* ---------- chiffrement (AES-GCM 256, clés dérivées par PBKDF2-SHA256) */
const TE = new TextEncoder(), TD = new TextDecoder();
function b64(buf) { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); }
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const randB64 = (n = 16) => b64(crypto.getRandomValues(new Uint8Array(n)));
const PHRASE_ITER = 310000, PIN_ITER = 200000;
async function deriveKey(secret, saltB64, iter) {
  const base = await crypto.subtle.importKey('raw', TE.encode(secret.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: unb64(saltB64), iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}
async function encryptWith(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, TE.encode(JSON.stringify(obj)));
  const out = new Uint8Array(12 + ct.byteLength); out.set(iv); out.set(new Uint8Array(ct), 12);
  return b64(out);
}
async function decryptWith(key, str) {
  const a = unb64(str);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: a.slice(0, 12) }, key, a.slice(12));
  return JSON.parse(TD.decode(pt));
}

/* ---------- stockage local (IndexedDB) */
let idb = null;
const reqP = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
function idbOpen() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('juniorpro', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('meta'); d.createObjectStore('rec', { keyPath: 'id' }); };
    r.onsuccess = () => { idb = r.result; res(idb); };
    r.onerror = () => rej(r.error);
  });
}
const metaGet = (k) => reqP(idb.transaction('meta').objectStore('meta').get(k));
const metaSet = (k, v) => reqP(idb.transaction('meta', 'readwrite').objectStore('meta').put(v, k));
const recAll = () => reqP(idb.transaction('rec').objectStore('rec').getAll());
const recGet = (id) => reqP(idb.transaction('rec').objectStore('rec').get(id));
const recPut = (r) => reqP(idb.transaction('rec', 'readwrite').objectStore('rec').put(r));

/* ---------- coffre : clé maîtresse dérivée de la phrase secrète, gardée localement sous le code PIN */
let MK = null;               // clé maîtresse en mémoire (uniquement déverrouillé)
const DB = new Map();        // id -> {id, kind, updated, deleted, data}
const Vault = {
  async isSetup() { return !!(await metaGet('setup')); },
  async info() { return metaGet('setup'); },
  async create(pin, phrase, salt) {
    salt = salt || randB64();
    MK = await deriveKey(phrase, salt, PHRASE_ITER);
    const check = await encryptWith(MK, { ok: 'juniorpro' });
    await Vault._wrap(pin, salt, check);
    DB.clear();
  },
  async verifyPhrase(phrase, salt, check) {
    const k = await deriveKey(phrase, salt, PHRASE_ITER);
    try { await decryptWith(k, check); return k; } catch (e) { return null; }
  },
  async adopt(key, pin, salt, check) { MK = key; await Vault._wrap(pin, salt, check); await Vault.load(); },
  async _wrap(pin, salt, check) {
    const pinSalt = randB64();
    const pk = await deriveKey(pin, pinSalt, PIN_ITER);
    const raw = await crypto.subtle.exportKey('raw', MK);
    const wrapped = await encryptWith(pk, { k: b64(raw) });
    await metaSet('setup', { salt, check, pinSalt, wrapped, fails: 0, pinLen: pin.length });
  },
  async unlock(pin) {
    const s = await metaGet('setup');
    try {
      const pk = await deriveKey(pin, s.pinSalt, PIN_ITER);
      const { k } = await decryptWith(pk, s.wrapped);
      MK = await crypto.subtle.importKey('raw', unb64(k), 'AES-GCM', true, ['encrypt', 'decrypt']);
      s.fails = 0; await metaSet('setup', s);
      await Vault.load();
      return true;
    } catch (e) { s.fails = (s.fails || 0) + 1; await metaSet('setup', s); return false; }
  },
  async recover(phrase, newPin) {
    const s = await metaGet('setup');
    const k = await Vault.verifyPhrase(phrase, s.salt, s.check);
    if (!k) return false;
    await Vault.adopt(k, newPin, s.salt, s.check);
    return true;
  },
  async changePin(newPin) { const s = await metaGet('setup'); await Vault._wrap(newPin, s.salt, s.check); },
  async load() {
    DB.clear();
    for (const r of await recAll()) {
      try { DB.set(r.id, { id: r.id, kind: r.kind, updated: r.updated, deleted: r.deleted, data: await decryptWith(MK, r.payload) }); }
      catch (e) { console.warn('Enregistrement illisible', r.id); }
    }
  },
  lock() { MK = null; DB.clear(); },
};

/* ---------- données */
const Data = {
  list(kind) { const out = []; for (const r of DB.values()) if (r.kind === kind && !r.deleted) out.push(r.data); return out; },
  get(id) { const r = DB.get(id); return r && !r.deleted ? r.data : null; },
  async save(kind, data, id) {
    data.id = id || data.id || uid();
    if (!data.created) data.created = Date.now();
    const r = { id: data.id, kind, data, updated: Date.now(), deleted: false };
    DB.set(r.id, r);
    await recPut({ id: r.id, kind, updated: r.updated, deleted: false, dirty: 1, payload: await encryptWith(MK, data) });
    Sync.schedule();
    return data;
  },
  async remove(id) {
    const r = DB.get(id); if (!r) return;
    r.deleted = true; r.updated = Date.now();
    await recPut({ id: r.id, kind: r.kind, updated: r.updated, deleted: true, dirty: 1, payload: await encryptWith(MK, r.data) });
    Sync.schedule();
  },
  settings() { return Data.get('settings') || {}; },
  async saveSettings(patch) { const s = Object.assign({}, Data.settings(), patch); return Data.save('settings', s, 'settings'); },
  nextNum(kind, prefix, field = 'num') {
    let max = 0;
    for (const d of Data.list(kind)) { const m = String(d[field] || '').match(/(\d+)$/); if (m && String(d[field]).startsWith(prefix)) max = Math.max(max, +m[1]); }
    return prefix + pad(max + 1);
  },
  async pendingCount() { return (await recAll()).filter((r) => r.dirty).length; },
};

/* ---------- synchronisation chiffrée avec Supabase */
let SYNC = null;   // {url, key, email, access, refresh, exp, cursor, profileOk}
const Sync = {
  state: 'off', msg: 'Synchronisation non configurée', lastOk: null, busy: false, _t: null,
  async init() { SYNC = (await metaGet('sync')) || null; Sync.setState(SYNC && SYNC.refresh ? 'idle' : 'off'); },
  configured() { return !!(SYNC && SYNC.url && SYNC.key && SYNC.refresh); },
  setState(st, msg) {
    Sync.state = st;
    if (msg) Sync.msg = msg;
    else if (st === 'off') Sync.msg = 'Synchro non configurée';
    window.dispatchEvent(new CustomEvent('syncstate'));
  },
  async api(path, opts = {}, auth = true) {
    const h = { apikey: SYNC.key, 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (auth) { await Sync.token(); h.Authorization = 'Bearer ' + SYNC.access; }
    const r = await fetch(SYNC.url.replace(/\/+$/, '') + path, { ...opts, headers: h });
    const txt = await r.text();
    let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) { /* texte */ }
    if (!r.ok) { const m = (j && (j.msg || j.message || j.error_description || j.error)) || txt || r.status; const e = new Error(String(m)); e.status = r.status; throw e; }
    return j;
  },
  async token() {
    if (SYNC.access && Date.now() < (SYNC.exp || 0) - 60000) return;
    if (!SYNC.refresh) throw new Error('Session expirée : reconnectez-vous dans Réglages');
    const j = await Sync.api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: SYNC.refresh }) }, false);
    await Sync._session(j);
  },
  async _session(j) { SYNC.access = j.access_token; SYNC.refresh = j.refresh_token; SYNC.exp = Date.now() + (j.expires_in || 3600) * 1000; await metaSet('sync', SYNC); },
  async login(url, key, email, password, create) {
    SYNC = { url: url.trim(), key: key.trim(), email: email.trim(), cursor: null };
    if (create) {
      const j = await Sync.api('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email: SYNC.email, password }) }, false);
      if (!j || !j.access_token) { await metaSet('sync', SYNC); return 'confirm'; }
      await Sync._session(j);
    } else {
      const j = await Sync.api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: SYNC.email, password }) }, false);
      await Sync._session(j);
    }
    return 'ok';
  },
  async logout() { SYNC = null; await metaSet('sync', null); Sync.setState('off'); },
  async getProfile() { const rows = await Sync.api('/rest/v1/jp_profile?select=salt,check_ct'); return rows && rows[0]; },
  async ensureProfile() {
    if (SYNC.profileOk) return;
    const s = await Vault.info();
    const p = await Sync.getProfile();
    if (!p) await Sync.api('/rest/v1/jp_profile', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ salt: s.salt, check_ct: s.check }) });
    else if (p.salt !== s.salt) throw new Error('Ce compte de synchronisation appartient à un autre coffre JuniorPro (phrase secrète différente).');
    SYNC.profileOk = true; await metaSet('sync', SYNC);
  },
  async push() {
    const dirty = (await recAll()).filter((r) => r.dirty);
    for (let i = 0; i < dirty.length; i += 40) {
      const part = dirty.slice(i, i + 40);
      await Sync.api('/rest/v1/jp_records?on_conflict=id', {
        method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(part.map((r) => ({ id: r.id, kind: r.kind, payload: r.payload, deleted: !!r.deleted, client_updated: r.updated }))),
      });
      for (const r of part) { const cur = await recGet(r.id); if (cur && cur.updated === r.updated) { cur.dirty = 0; await recPut(cur); } }
    }
    return dirty.length;
  },
  async pull() {
    let cursor = SYNC.cursor || '1970-01-01T00:00:00Z', first = true, n = 0;
    for (;;) {
      const since = first ? new Date(new Date(cursor).getTime() - 30000).toISOString() : cursor;
      first = false;
      const rows = await Sync.api('/rest/v1/jp_records?select=id,kind,payload,deleted,client_updated,updated_at&updated_at=gt.' + encodeURIComponent(since) + '&order=updated_at.asc&limit=500');
      for (const row of rows) {
        const loc = await recGet(row.id);
        if (row.id === 'settings' && loc && loc.updated !== row.client_updated) {
          // les réglages existent sur les deux appareils : on fusionne au lieu d'écraser
          let remote; try { remote = await decryptWith(MK, row.payload); } catch (e) { continue; }
          const local = (DB.get('settings') || {}).data || {};
          const merged = row.client_updated > loc.updated ? { ...local, ...remote } : { ...remote, ...local };
          const same = JSON.stringify(merged) === JSON.stringify(remote);
          const upd = same ? row.client_updated : Math.max(loc.updated, row.client_updated) + 1;
          await recPut({ id: 'settings', kind: 'settings', payload: same ? row.payload : await encryptWith(MK, merged), updated: upd, deleted: false, dirty: same ? 0 : 1 });
          DB.set('settings', { id: 'settings', kind: 'settings', updated: upd, deleted: false, data: merged });
          n++; continue;
        }
        if (loc && (loc.updated > row.client_updated || (loc.updated === row.client_updated) || (loc.dirty && loc.updated >= row.client_updated))) continue;
        let data; try { data = await decryptWith(MK, row.payload); } catch (e) { continue; }
        await recPut({ id: row.id, kind: row.kind, payload: row.payload, updated: row.client_updated, deleted: row.deleted, dirty: 0 });
        DB.set(row.id, { id: row.id, kind: row.kind, updated: row.client_updated, deleted: row.deleted, data });
        n++;
      }
      if (rows.length) cursor = rows[rows.length - 1].updated_at;
      if (rows.length < 500) break;
    }
    SYNC.cursor = cursor; await metaSet('sync', SYNC);
    return n;
  },
  async now(manual) {
    if (!MK || !Sync.configured() || Sync.busy) return;
    if (!navigator.onLine) { const p = await Data.pendingCount(); Sync.setState('wait', p ? `Hors ligne · ${p} en attente` : 'Hors ligne'); return; }
    Sync.busy = true; Sync.setState('busy', 'Synchronisation…');
    try {
      await Sync.ensureProfile();
      await Sync.push();
      const got = await Sync.pull();
      Sync.lastOk = new Date();
      Sync.setState('ok', 'Synchronisé ' + Sync.lastOk.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
      if (got) window.dispatchEvent(new CustomEvent('datachanged'));
      if (manual) toast(got ? `${got} élément(s) reçu(s) de l'autre appareil` : 'Tout est à jour');
    } catch (e) {
      console.warn(e);
      const p = await Data.pendingCount();
      Sync.setState('err', 'Synchro impossible' + (p ? ` · ${p} en attente` : ''));
      Sync.lastError = e.message;
      if (manual) toast('Synchronisation impossible : ' + e.message, 5000);
    } finally { Sync.busy = false; }
  },
  schedule() {
    clearTimeout(Sync._t);
    if (!Sync.configured()) return;
    Data.pendingCount().then((p) => { if (Sync.state !== 'busy') Sync.setState('wait', `${p} modification(s) en attente`); });
    Sync._t = setTimeout(() => Sync.now(), 4000);
  },
};
window.addEventListener('online', () => Sync.now());
setInterval(() => Sync.now(), 120000);

/* ---------- sauvegarde / restauration (fichier chiffré) */
const Backup = {
  async exportFile() {
    const s = await Vault.info();
    const recs = (await recAll()).map(({ id, kind, payload, updated, deleted }) => ({ id, kind, payload, updated, deleted }));
    const blob = new Blob([JSON.stringify({ app: 'juniorpro', v: 1, date: new Date().toISOString(), salt: s.salt, check: s.check, records: recs })], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'JuniorPro-sauvegarde-' + todayISO() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    await metaSet('lastBackup', Date.now());
    return recs.length;
  },
  async read(file) { const j = JSON.parse(await file.text()); if (j.app !== 'juniorpro' || !Array.isArray(j.records)) throw new Error('Ce fichier n’est pas une sauvegarde JuniorPro.'); return j; },
  async merge(j) {
    let n = 0;
    for (const r of j.records) {
      const loc = await recGet(r.id);
      if (loc && loc.updated >= r.updated) continue;
      await recPut({ ...r, dirty: 1 }); n++;
    }
    await Vault.load();
    Sync.schedule();
    return n;
  },
};
