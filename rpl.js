// RPL shared page code. The same file is used by every RPL site.

/* ── safe HTML: every value put into html`...` is escaped unless it is html itself ── */
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ENT[c]);
const put = v => v instanceof Safe ? v.s : Array.isArray(v) ? v.map(put).join('') : v === false || v == null || v === true ? '' : esc(v);
export const html = (parts, ...values) => new Safe(parts.reduce((out, p, i) => out + put(values[i - 1]) + p));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function render(target, content) {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return null;
  el.innerHTML = put(content);
  // Bar widths come from data, so they are set here instead of in the markup.
  $$('[data-w]', el).forEach(b => { b.style.width = `${Math.max(0, Math.min(100, Number(b.dataset.w) || 0))}%`; });
  return el;
}
// Team logos that fail to load are taken out quietly.
document.addEventListener('error', e => { if (e.target instanceof HTMLImageElement && e.target.matches('.crest')) e.target.style.visibility = 'hidden'; }, true);

/* ── inside the main site the top bar is not needed ── */
export const embedded = (() => { try { return window.top !== window.self; } catch { return true; } })();
if (embedded) document.documentElement.classList.add('embedded');

/* ── clicks and changes: <button data-do="name"> runs handlers.name(element, event) ── */
export function actions(handlers) {
  const run = kind => e => {
    const el = e.target.closest?.(`[data-${kind}]`);
    if (!el || el.disabled) return;
    const fn = handlers[el.dataset[kind]];
    if (!fn) return;
    if (kind === 'submit') e.preventDefault();
    if (kind === 'do' && el.tagName === 'A') e.preventDefault();
    Promise.resolve(fn(el, e)).catch(err => toast(err.message || 'Something went wrong. Try again.', 'bad'));
  };
  document.addEventListener('click', run('do'));
  document.addEventListener('change', run('change'));
  document.addEventListener('input', run('input'));
  document.addEventListener('submit', run('submit'));
}
export const debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
export async function busy(button, work) {
  if (button?.getAttribute('aria-busy') === 'true') return;
  button?.setAttribute('aria-busy', 'true'); if (button) button.disabled = true;
  try { return await work(); } finally { if (button) { button.removeAttribute('aria-busy'); button.disabled = false; } }
}

/* ── requests ── */
export class ApiError extends Error { constructor(message, status, data) { super(message); this.status = status; this.data = data; } }
const inFlight = new Map();
async function send(url, { method = 'GET', body, headers = {}, timeout = 25000 } = {}) {
  let res;
  try {
    res = await fetch(url, { method, headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...headers }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(timeout) });
  } catch (err) {
    throw new ApiError(err.name === 'TimeoutError' ? 'This is taking too long. Try again in a moment.' : 'Could not connect. Check your internet and try again.', 0);
  }
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : {}; } catch { /* handled below */ }
  if (!res.ok) throw new ApiError(data?.error || `The server could not do that (${res.status}). Try again.`, res.status, data);
  if (data === null) throw new ApiError('The server sent something unreadable. Try again.', res.status);
  return data;
}
export function api(url, options = {}) {
  if (options.method && options.method !== 'GET') return send(url, options);
  const key = url + (options.headers?.Authorization || '');
  if (inFlight.has(key)) return inFlight.get(key);
  // Reads are safe to repeat, so a dropped connection or a server hiccup gets a second and third try.
  const job = (async () => {
    for (let n = 0; ; n++) {
      try { return await send(url, options); } catch (err) {
        if (n >= (options.retries ?? 2) || (err.status && err.status < 500)) throw err;
        await new Promise(r => setTimeout(r, 700 * 2 ** n));
      }
    }
  })().finally(() => inFlight.delete(key));
  inFlight.set(key, job);
  return job;
}

/* ── small remembered things; storage can be blocked, which is fine ── */
export const store = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { /* kept in memory only */ } },
};

/* ── admin session ── */
export function adminSession(site, { loginUrl = '/api/login', askName = true, exchange } = {}) {
  let token = store.get(`rpl:${site}:token`), name = store.get(`rpl:${site}:name`) || '';
  const save = (t, n) => { token = t; name = n || ''; store.set(`rpl:${site}:token`, t); store.set(`rpl:${site}:name`, t ? name : null); };
  const session = {
    get on() { return !!token; }, get name() { return name; },
    headers: () => ({ Authorization: `Bearer ${token}` }),
    out() { save(null); },
    async call(url, options = {}) {
      try { return await api(url, { ...options, headers: { ...options.headers, ...session.headers() } }); } catch (err) {
        if (err.status === 401) { save(null); session.onExpire?.(); throw new ApiError('Your sign in ran out. Sign in again.', 401); }
        throw err;
      }
    },
    signIn() {
      return new Promise(resolve => {
        let ok = false;
        const box = dialog({
          title: 'Admin sign in', size: 'narrow', onClose: () => resolve(ok),
          body: html`<form class="stack" id="signin" novalidate>
            ${askName && html`<label class="field"><span>Your name</span><input name="who" maxlength="40" autocomplete="nickname" value="${name}"><small>Shown in the change log.</small></label>`}
            <label class="field"><span>Password</span><input name="password" type="password" autocomplete="current-password" required></label>
            <p class="form-error" role="alert"></p><button class="btn btn--main" type="submit">Sign in</button></form>`,
        });
        const form = $('#signin', box), error = $('.form-error', form);
        (askName && !name ? form.who : form.password).focus();
        form.addEventListener('submit', async e => {
          e.preventDefault();
          if (!form.password.value) { error.textContent = 'Enter the password.'; return; }
          error.textContent = '';
          await busy($('button', form), async () => {
            try {
              const who = askName ? form.who.value.trim() : '';
              const t = exchange ? await exchange(form.password.value, who) : (await send(loginUrl, { method: 'POST', body: { password: form.password.value, name: who } })).token;
              save(t, who); ok = true; box.close();
            } catch (err) { error.textContent = err.message; form.password.select(); }
          });
        });
      });
    },
  };
  return session;
}

/* ── messages ── */
let toastBox;
export function toast(message, kind = 'good') {
  if (!toastBox) { toastBox = document.createElement('div'); toastBox.className = 'toasts'; toastBox.setAttribute('role', 'status'); toastBox.popover = 'manual'; document.body.append(toastBox); }
  const el = document.createElement('div');
  el.className = `toast toast--${kind}`; el.textContent = message; toastBox.append(el);
  while (toastBox.children.length > 3) toastBox.firstChild.remove();
  // Re-opening keeps messages above any open dialog.
  try { toastBox.hidePopover(); } catch { /* not open yet */ } try { toastBox.showPopover(); } catch { /* old browser */ }
  setTimeout(() => el.remove(), kind === 'good' ? 3500 : 6500);
}

const X = html`<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="m4 4 10 10M14 4 4 14"/></svg>`;
export function dialog({ title, sub, body, foot, size = '', onClose }) {
  const box = document.createElement('dialog');
  box.className = size; box.tabIndex = -1; box.autofocus = true;
  render(box, html`<div class="dlg__head"><div class="grow"><h2>${title}</h2>${sub && html`<p>${sub}</p>`}</div><button class="icon" type="button" data-close aria-label="Close">${X}</button></div><div class="dlg__body">${body}</div>${foot && html`<div class="dlg__foot">${foot}</div>`}`);
  box.setAttribute('aria-label', String(title));
  let pressedOutside = false;
  box.addEventListener('pointerdown', e => { pressedOutside = e.target === box; });
  box.addEventListener('click', e => { if ((e.target === box && pressedOutside) || e.target.closest('[data-close]')) box.close(); });
  box.addEventListener('close', () => { box.remove(); if (!$('dialog[open]')) document.body.style.overflow = ''; onClose?.(); });
  document.body.append(box); box.showModal(); box.focus(); document.body.style.overflow = 'hidden';
  return box;
}
// Resolves true or false. With `type`, the person has to type that word first.
export function confirmBox({ title, body, action = 'Continue', danger = true, type }) {
  return new Promise(resolve => {
    let yes = false;
    const box = dialog({
      title, size: 'narrow', onClose: () => resolve(yes),
      body: html`<div class="stack soft"><p>${body}</p>${type && html`<label class="field"><span>Type ${type} to confirm</span><input data-word autocomplete="off" autocapitalize="off" spellcheck="false"></label>`}</div>`,
      foot: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn ${danger ? 'btn--danger' : 'btn--main'}" type="button" data-yes ${type ? html`disabled` : ''}>${action}</button>`,
    });
    const go = $('[data-yes]', box), word = $('[data-word]', box);
    word?.addEventListener('input', () => { go.disabled = word.value.trim().toLowerCase() !== String(type).toLowerCase(); });
    go.addEventListener('click', () => { yes = true; box.close(); });
    (word || $('[data-close].btn', box)).focus();
  });
}

/* ── tabs: <div role="tablist"><button role="tab" data-tab="x">, panels are [data-panel="x"] ── */
export function tabs(list, { onShow, hash = true, start } = {}) {
  const el = typeof list === 'string' ? $(list) : list;
  const buttons = $$('[data-tab]', el), names = () => buttons.filter(b => !b.hidden).map(b => b.dataset.tab);
  let current = null;
  const show = (name, { push = true } = {}) => {
    if (!names().includes(name)) name = names()[0];
    buttons.forEach(b => { const on = b.dataset.tab === name; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && el.scrollWidth > el.clientWidth) el.scrollLeft = b.offsetLeft - 24; });
    $$('[data-panel]').forEach(p => { if (buttons.some(b => b.dataset.tab === p.dataset.panel)) p.hidden = p.dataset.panel !== name; });
    if (hash && push && location.hash.slice(1) !== name) history.replaceState(null, '', `#${name}`);
    if (current !== name) { current = name; onShow?.(name); }
  };
  el.setAttribute('role', 'tablist');
  el.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); });
  el.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
    const all = names(), next = all[(all.indexOf(current) + step + all.length) % all.length];
    show(next); buttons.find(b => b.dataset.tab === next).focus();
  });
  if (hash) window.addEventListener('hashchange', () => show(location.hash.slice(1), { push: false }));
  show(start || (hash && location.hash.slice(1)) || buttons[0].dataset.tab, { push: false });
  return { show, get current() { return current; } };
}

/* ── small pieces ── */
export const loading = label => html`<div class="load" role="status"><div class="spin"></div><span class="vh">${label || 'Loading'}</span></div>`;
export const empty = (title, text, extra) => html`<div class="empty"><strong>${title}</strong>${text}${extra && html`<div>${extra}</div>`}</div>`;
export const failed = (err, act) => empty('This did not load', err.message, act && html`<button class="btn" type="button" data-do="${act}">Try again</button>`);
export const pager = (page, pages, act = 'page') => pages > 1 && html`<div class="pager"><button class="btn btn--s" type="button" data-do="${act}" data-to="${page - 1}" ${page <= 1 && html`disabled`}>Previous</button><span>Page ${page} of ${pages}</span><button class="btn btn--s" type="button" data-do="${act}" data-to="${page + 1}" ${page >= pages && html`disabled`}>Next</button></div>`;
export const options = (list, selected) => list.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return html`<option value="${v}" ${String(v) === String(selected ?? '') && html`selected`}>${l}</option>`; });
export const plural = (n, one, many = one + 's') => `${Number(n).toLocaleString('en-US')} ${n === 1 ? one : many}`;
export const day = (t, year = true) => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(year && { year: 'numeric' }) }); };
export const when = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); };
export const ago = t => { const s = (Date.now() - new Date(t)) / 1000; if (!(s >= 0)) return 'just now'; return s < 60 ? 'just now' : s < 3600 ? `${plural(Math.floor(s / 60), 'minute')} ago` : s < 86400 ? `${plural(Math.floor(s / 3600), 'hour')} ago` : `${plural(Math.floor(s / 86400), 'day')} ago`; };
