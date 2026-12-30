import { $, html, render, actions, tabs, day, plural } from './rpl.js';
import { teamName, logo } from './league.js';
import { TEAM_RANKINGS, PLAYER_RANKINGS } from './data.js';

const LISTS = { teams: TEAM_RANKINGS, players: PLAYER_RANKINGS };
const view = { teams: { at: TEAM_RANKINGS.length - 1, pick: null }, players: { at: PLAYER_RANKINGS.length - 1, pick: null } };
let tab = 'teams';

const name = k => (tab === 'teams' ? teamName(k) : k);
const crest = (k, big) => (tab === 'teams' && logo(k) ? html`<img class="${big ? 'crest crest--big' : 'crest'}" src="${logo(k)}" alt="" width="96" height="96" loading="lazy">` : '');
const stats = (e, n) => (e.r?.[n] ? e.r[n].split(' · ').join(', ') : '');

// How far a team or player moved since the release before
function move(before, k, now) {
  if (!before) return '';
  const was = before.t.indexOf(k);
  if (was < 0) return html`<span class="tag tag--info">New</span>`;
  if (was === now) return html`<span class="tag">Same</span>`;
  return was > now ? html`<span class="tag tag--good">Up ${was - now}</span>` : html`<span class="tag tag--bad">Down ${now - was}</span>`;
}

// Rank history as a line. Anything outside the top 10 sits on the bottom line.
function history(list, at, k) {
  const W = Math.max(860, list.length * 47), left = 44, step = list.length > 1 ? (W - left - 30) / (list.length - 1) : 0;
  const x = n => Math.round(left + n * step), y = r => 18 + (r - 1) * 17, ranks = list.map(e => { const p = e.t.indexOf(k); return p < 0 ? 11 : p + 1; });
  return html`<div class="chart" tabindex="0" role="group" aria-label="Rank history of ${name(k)}"><svg viewBox="0 0 ${W} 226" width="${W}" height="226">
    ${[1, 5, 10, 11].map(r => html`<line class="${r === 11 ? 'rule rule--out' : 'rule'}" x1="${left - 12}" x2="${W - 10}" y1="${y(r)}" y2="${y(r)}"/><text x="0" y="${y(r) + 4}">${r === 11 ? 'Out' : r}</text>`)}
    <polyline points="${ranks.map((r, n) => `${x(n)},${y(r)}`).join(' ')}"/>
    ${ranks.map((r, n) => html`<g class="dot ${n === at ? 'dot--on' : ''} ${r > 10 ? 'dot--out' : ''}" data-do="release" data-to="${n}"><title>${list[n].l}: ${r > 10 ? 'not ranked' : `number ${r}`}</title><circle class="hit" cx="${x(n)}" cy="${y(r)}" r="17"/><circle cx="${x(n)}" cy="${y(r)}" r="${n === at ? 8 : r > 10 ? 3.5 : 5}"/></g><text class="${n === at ? 'on' : ''}" x="${x(n)}" y="219" text-anchor="middle">${list[n].l.replace(' Final', ' F')}</text>`)}
  </svg></div>`;
}

const count = (list, key) => { const seen = {}; list.forEach(e => key(e).forEach(k => { seen[k] = (seen[k] || 0) + 1; })); return Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, 5); };
const board = (title, rows) => html`<section><h3>${title}</h3><ul class="rows">${rows.map(([k, n]) => html`<li>${crest(k)}<b class="grow">${name(k)}</b><span>${n}</span></li>`)}</ul></section>`;

function draw() {
  const list = LISTS[tab], v = view[tab], e = list[v.at], before = list[v.at - 1];
  const pick = v.pick && list.some(x => x.t.includes(v.pick)) ? v.pick : e.t[0];
  const top = (k, n) => html`<button type="button" class="top3 ${n ? '' : 'top3--first'} ${k === pick ? 'is-picked' : ''}" data-do="pick" data-to="${k}" aria-pressed="${String(k === pick)}"><span class="place">${n + 1}</span>${crest(k, true)}<span class="top3__text"><b>${name(k)}</b><span class="group">${move(before, k, n)}<span class="soft small">${stats(e, n)}</span></span></span></button>`;
  render($(`[data-panel="${tab}"]`), html`
    <div class="releases"><div class="tabs tabs--sub" role="group" aria-label="Releases">${list.map((x, n) => html`<button type="button" data-do="release" data-to="${n}" aria-pressed="${String(n === v.at)}">${x.l}</button>`).reverse()}</div></div>
    <div class="title title--release"><h2>${e.l}</h2><p>${day(e.d)}${before && `, compared with ${before.l}`}</p><span class="group end"><button class="btn btn--s" type="button" data-do="release" data-to="${v.at - 1}" ${v.at === 0 && html`disabled`}>Older</button><button class="btn btn--s" type="button" data-do="release" data-to="${v.at + 1}" ${v.at === list.length - 1 && html`disabled`}>Newer</button></span></div>
    <div class="podium">${e.t.slice(0, 3).map(top)}</div>
    ${e.t.length > 3 && html`<ol class="ranks">${e.t.slice(3).map((k, n) => html`<li><button type="button" class="${k === pick ? 'is-picked' : ''}" data-do="pick" data-to="${k}" aria-pressed="${String(k === pick)}"><span class="place">${n + 4}</span>${crest(k)}<span class="grow"><b>${name(k)}</b><span class="soft small">${stats(e, n + 3)}</span></span>${move(before, k, n + 3)}</button></li>`)}</ol>`}
    <section class="card block"><div class="title"><h3>${name(pick)}, rank history</h3><p>Pick any ${tab === 'teams' ? 'team' : 'player'} above to see theirs</p></div>${history(list, v.at, pick)}</section>
    <div class="cols block">${board('Most times at number 1', count(list, x => [x.t[0]]))}${board('Most times in the top 10', count(list, x => x.t))}</div>`);
  const now = $(`[data-panel="${tab}"] .releases [aria-pressed=true]`), row = now?.parentElement;
  if (row) row.scrollLeft = now.offsetLeft - row.offsetLeft - row.clientWidth / 2 + now.clientWidth / 2;
  const on = $(`[data-panel="${tab}"] .dot--on .hit`), chart = $(`[data-panel="${tab}"] .chart`);
  if (on && chart) chart.scrollLeft = on.getAttribute('cx') - chart.clientWidth / 2;
}
function release(n) { const v = view[tab]; v.at = Math.max(0, Math.min(LISTS[tab].length - 1, n)); draw(); }

actions({ release: b => release(+b.dataset.to), pick: b => { view[tab].pick = b.dataset.to; const k = b.dataset.to; draw(); [...document.querySelectorAll(`[data-panel="${tab}"] [data-do=pick]`)].find(x => x.dataset.to === k)?.focus({ preventScroll: true }); } });
addEventListener('keydown', e => { if (e.target.closest?.('input,select,.tabs,.chart') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowLeft') release(view[tab].at - 1); if (e.key === 'ArrowRight') release(view[tab].at + 1); });
tabs('#tabs', { onShow: t => { tab = t; draw(); } });
