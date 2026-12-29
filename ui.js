'use strict';
/* =====================================================================
   Interface : navigation, vues, formulaires, graphiques.
   Les vues ne calculent rien : elles lisent metrics(), kpiTable(), alerts().
   ===================================================================== */

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => (s == null ? '' : String(s)).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NF = {}; const nf = (d) => (NF[d] || (NF[d] = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d })));
const fN = (v, d = 0) => (v == null || v === '' || isNaN(v) ? '—' : nf(d).format(v));
const fP = (v, d = 1) => (v == null || isNaN(v) ? '—' : nf(d).format(v) + ' %');
const fH = (v) => (v == null || isNaN(v) ? '—' : nf(1).format(v) + ' h');
function fK(def, v) {
  if (v == null || isNaN(v)) return '—';
  if (def.unite === '%') return fP(v);
  if (def.unite === 'h') return fH(v);
  if (def.unite === 'min') return nf(1).format(v) + ' min';
  if (def.unite === 'j') return fN(v) + ' j';
  return fN(v, Number.isInteger(v) ? 0 : 1);
}
const unitHtml = (def) => (def.unite === '%' ? '%' : def.unite === 'h' ? 'h' : def.unite === 'min' ? 'min' : def.unite === 'j' ? 'j' : '');
const valOnly = (def, v) => (v == null || isNaN(v) ? '—' : nf(def.unite === '' && Number.isInteger(v) ? 0 : 1).format(v));

/* ---------- Pastilles d'état : toujours icône + libellé ---------- */
const ST = { ok: ['ok', '✓', 'Conforme'], warn: ['warn', '!', 'Attention'], crit: ['crit', '✕', 'Critique'], info: ['info', '·', 'Suivi'] };
const stChip = (st, short) => `<span class="chip ${ST[st][0]}"${short ? ` title="${ST[st][2]}"` : ''}><span class="ic" aria-hidden="true">${ST[st][1]}</span>${short ? `<span class="sr">${ST[st][2]}</span>` : ST[st][2]}</span>`;
const chip = (cls, txt, ic) => `<span class="chip ${cls}">${ic ? `<span class="ic" aria-hidden="true">${ic}</span>` : ''}${esc(txt)}</span>`;
const GRAV = { Critique: ['crit', '✕'], Haute: ['serious', '!'], Normale: ['warn', '!'], Faible: ['info', '·'] };
const gravChip = (g) => chip(GRAV[g][0], g, GRAV[g][1]);
const SEA = { 'Réalisée': ['ok', '✓'], 'Partiellement réalisée': ['warn', '½'], 'Non réalisée': ['crit', '✕'] };
const seaChip = (s) => (SEA[s] ? chip(SEA[s][0], s, SEA[s][1]) : esc(s));
const ECH = { 'Terminé': ['ok', '✓'], 'En retard': ['crit', '✕'], 'Urgent': ['serious', '!'], 'À faire': ['info', '·'] };
const echChip = (s) => chip(ECH[s][0], s, ECH[s][1]);
const STG = { 'Validé': 'ok', 'Terminé': 'ok', 'Placé': 'acc', 'En cours': 'acc', 'Recherche en cours': 'warn', 'Non planifié': 'info', 'Non validé': 'crit' };
const stgChip = (s) => chip(STG[s] || 'info', s);
const DEC = { 'Admis': 'ok', 'Admis avec dette': 'acc', 'Ajourné': 'warn', 'Exclu': 'crit', 'Abandon': 'crit', 'Transfert hors ISTA': 'info', 'Doublon': 'line' };
const decChip = (d) => chip(DEC[d] || 'info', d);
const yn = (v) => (v === 'Oui' ? chip('ok', 'Oui', '✓') : chip('line', v || 'Non'));
const swatch = (cat) => `<span class="sw" style="background:${catColor(cat)}"></span>`;

/* ---------- Icônes ---------- */
const IC = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  calendrier: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  seances: '<path d="M9 2h6v4H9z"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  enseignants: '<circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.1a4 4 0 0 1 0 7.8M21 21v-2a4 4 0 0 0-3-3.9"/>',
  etudiants: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  stages: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  echeances: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  kpi: '<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>',
  rapports: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  admin: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const BRAND = `<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#1d5fa6"/><path d="M8 27a12 12 0 0 1 24 0" fill="none" stroke="#fff" stroke-width="2"/><g stroke="#fff" stroke-width="1.6"><path d="M10.2 20.6l2 1.2M14.6 16.3l1.2 2M20 14.8v2.4M25.4 16.3l-1.2 2M29.8 20.6l-2 1.2"/></g><path d="M20 27l6-8" stroke="#7fd1a8" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="27" r="2.4" fill="#fff"/></svg>`;

const NAV = [
  ['Pilotage', [['dashboard', 'Tableau de bord']]],
  ['Enseignement', [['calendrier', 'Calendrier académique'], ['seances', 'Suivi pédagogique'], ['enseignants', 'Enseignants et modules']]],
  ['Scolarité', [['etudiants', 'Étudiants'], ['stages', 'Stages et entreprises']]],
  ['Suivi', [['echeances', 'Échéances'], ['kpi', 'KPI et alertes'], ['rapports', 'Rapports et exports']]],
  ['Système', [['admin', 'Administration']]],
];
const TITLES = Object.fromEntries(NAV.flatMap(([, it]) => it));

/* ---------- Contexte ---------- */
const INSTITUT_ROLES = ['directeur', 'qualite', 'admin'];
function ctxDept() { const u = currentUser(); if (u.deptId && !INSTITUT_ROLES.includes(u.role)) return u.deptId; return APP.dept || 'MMQ'; }
const deptLabel = (id) => (id === 'ALL' ? 'Institut (tous départements)' : `Département ${dept(id).court}`);
const editDept = () => (ctxDept() === 'ALL' ? 'MMQ' : ctxDept());
const tabOf = (v, def) => APP.tab[v] || def;

/* ---------- Rendu principal ---------- */
function render() {
  const a = document.activeElement; const fid = a && a.id; let sel = null;
  try { sel = a && a.selectionStart; } catch (e) { sel = null; }
  if (!can(APP.route)) APP.route = 'dashboard';
  renderNav(); renderTop();
  let html;
  try { html = VIEWS[APP.route](); } catch (e) { console.error(e); html = `<div class="card"><p>Erreur d’affichage : ${esc(e.message)}</p></div>`; }
  $('#view').innerHTML = html;
  if (fid && !$('#modal-root').innerHTML) {
    const el = document.getElementById(fid);
    if (el && el !== document.body) { el.focus(); try { if (sel != null) el.setSelectionRange(sel, sel); } catch (e) { /* */ } }
  }
}
function renderNav() {
  const al = alerts(ctxDept()).filter((x) => x.etat === 'Ouverte' && (x.r.gravite === 'Critique' || x.r.gravite === 'Haute')).length;
  $('#nav').className = 'nav' + (APP.navOpen ? ' open' : '');
  $('#nav').innerHTML = `<div class="brand">${BRAND}<div><b>Pilotage ISTA</b><small>Suivi pédagogique, stages et qualité</small></div></div>`
    + NAV.map(([sec, items]) => {
      const vis = items.filter(([id]) => can(id));
      if (!vis.length) return '';
      return `<div class="nav-sec">${sec}</div>` + vis.map(([id, lab]) => `<a href="#${id}" data-action="go" data-r="${id}" ${APP.route === id ? 'aria-current="page"' : ''}>${icon(id)}<span>${lab}</span>${id === 'kpi' && al ? `<span class="badge" title="Alertes critiques ou hautes ouvertes">${al}</span>` : ''}</a>`).join('');
    }).join('')
    + `<div class="nav-foot">Année ${esc(S.anneeCourante)}<br>Données fictives de démonstration</div>`;
  $('#scrim-root').innerHTML = APP.navOpen ? '<div class="scrim" data-action="scrim"></div>' : '';
}
function renderTop() {
  const u = currentUser(); const locked = u.deptId && !INSTITUT_ROLES.includes(u.role);
  const dOpts = (locked ? [] : [['ALL', 'Institut (tous)']]).concat(S.depts.filter((d) => !locked || d.id === u.deptId).map((d) => [d.id, d.court + ' · ' + d.nom]));
  $('#topbar').innerHTML = `<button class="btn ghost menu-btn" data-action="menu" aria-label="Ouvrir le menu">${icon('menu')}</button>
    <h1>${esc(TITLES[APP.route] || '')}</h1>
    <div class="ctx">
      <label class="mini">Département<select id="ctx-dept" data-change="ctx-dept" ${locked ? 'disabled' : ''}>${dOpts.map(([v, l]) => `<option value="${v}" ${ctxDept() === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
      <label class="mini">Profil (démo)<select id="ctx-user" data-change="ctx-user">${S.users.map((x) => `<option value="${x.id}" ${x.id === u.id ? 'selected' : ''}>${esc(ROLES[x.role].nom)} · ${esc(x.nom)}</option>`).join('')}</select></label>
      <label class="mini">Date d’analyse<input type="date" id="ctx-date" data-change="ctx-date" value="${asOf()}"></label>
    </div>`;
}

/* ---------- Composants génériques ---------- */
function tabs(v, list) {
  const cur = tabOf(v, list[0][0]);
  return `<div class="tabs" role="tablist">${list.map(([id, l]) => `<button role="tab" aria-selected="${id === cur}" data-action="tab" data-v="${v}" data-tab="${id}">${l}</button>`).join('')}</div>`;
}
function table(id, cols, rows, o = {}) {
  const sort = APP.f[id + ':sort'];
  if (sort) {
    const c = cols.find((x) => x.k === sort.k);
    if (c) {
      const val = c.sv || ((r) => r[c.k]);
      rows = rows.slice().sort((a, b) => { const x = val(a); const y = val(b); if (x == null || x === '') return 1; if (y == null || y === '') return -1; return (x < y ? -1 : x > y ? 1 : 0) * sort.dir; });
    }
  }
  const lim = APP.f[id + ':lim'] || o.limit || 60;
  const shown = rows.slice(0, lim);
  const head = cols.map((c) => `<th class="${c.n ? 'n' : ''} ${c.nosort ? '' : 'sortable'}" ${c.nosort ? '' : `data-action="sort" data-t="${id}" data-k="${c.k}"`} scope="col">${c.label}${sort && sort.k === c.k ? (sort.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('');
  const body = shown.length ? shown.map((r) => `<tr class="${o.rowClass ? o.rowClass(r) : ''} ${o.onRow ? 'clickable' : ''}" ${o.onRow ? `data-action="${o.onRow}" data-id="${esc(r.id)}"` : ''}>${cols.map((c) => `<td class="${c.n ? 'n' : ''} ${c.cls || ''}">${c.r ? c.r(r) : esc(r[c.k])}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${cols.length}" class="empty">${o.empty || 'Aucune ligne ne correspond aux filtres.'}</td></tr>`;
  return `<div class="tbl-wrap"><table class="tbl">${o.caption ? `<caption class="sr">${o.caption}</caption>` : ''}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>
    ${o.nofoot ? '' : `<div class="tbl-foot"><span>${fN(rows.length)} ligne${rows.length > 1 ? 's' : ''}${rows.length > lim ? ` · ${fN(lim)} affichées` : ''}</span>${rows.length > lim ? `<button class="btn sm" data-action="more" data-t="${id}">Afficher ${fN(Math.min(100, rows.length - lim))} de plus</button>` : ''}</div>`}`;
}
const fsel = (key, label, opts, all = 'Tous') => `<label>${label}<select id="f-${key}" data-f="${key}"><option value="">${all}</option>${opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${APP.f[key] === v ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select></label>`;
const fsearch = (key, ph) => `<label class="grow">Recherche<input type="search" id="f-${key}" data-f="${key}" placeholder="${ph}" value="${esc(APP.f[key] || '')}"></label>`;
const match = (q, ...vals) => !q || vals.some((v) => norm(v).includes(norm(q)));
const actBtns = (e, id, editable, extra = '') => (editable ? `<span class="actions">${extra}<button class="icon-btn" data-action="edit" data-e="${e}" data-id="${esc(id)}">Modifier</button><button class="icon-btn danger" data-action="del" data-e="${e}" data-id="${esc(id)}">Supprimer</button></span>` : extra);
const cardH = (title, sub, right) => `<div class="card-h"><h2>${title}</h2>${sub ? `<span class="sub">${sub}</span>` : ''}${right ? `<div class="right">${right}</div>` : ''}</div>`;

/* Fenêtres */
let MODAL = null;
function openModal({ title, body, foot, wide }) {
  $('#modal-root').innerHTML = `<div class="overlay" data-action="overlay"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="mdl-t">
    <div class="modal-h"><h2 id="mdl-t">${title}</h2><button class="icon-btn" data-action="close" aria-label="Fermer">✕</button></div>
    <div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ''}</div></div>`;
  const f = $('#modal-root input:not([disabled]):not([type=hidden]), #modal-root select:not([disabled]), #modal-root textarea');
  setTimeout(() => (f ? f.focus() : $('#modal-root .modal-h button').focus()), 0);
}
function closeModal() { $('#modal-root').innerHTML = ''; MODAL = null; }
function confirmBox(text, onYes, yesLabel = 'Confirmer', danger = true) {
  MODAL = { onYes };
  openModal({ title: 'Confirmation', body: `<p>${text}</p>`, foot: `<button class="btn" data-action="close">Annuler</button><button class="btn ${danger ? 'primary' : 'primary'}" data-action="confirm-yes">${yesLabel}</button>` });
}
function fieldHtml(f, v) {
  if (f.section) return `<div class="field full"><span style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--ink-3);border-bottom:1px solid var(--line-soft);padding-bottom:4px">${f.section}</span></div>`;
  const id = 'fld-' + f.k; const req = f.req ? ' <i aria-hidden="true">*</i>' : '';
  if (f.t === 'check') return `<label class="field check ${f.span || ''}"><input type="checkbox" id="${id}" ${v === 'Oui' || v === true ? 'checked' : ''} ${f.dis ? 'disabled' : ''}> ${f.label}</label>`;
  let input;
  if (f.t === 'select') {
    input = `<select id="${id}" ${f.dis ? 'disabled' : ''}>${f.empty !== false ? '<option value="">—</option>' : ''}${f.opts.map((o) => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(v ?? '') === String(val) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
  } else if (f.t === 'textarea') input = `<textarea id="${id}" ${f.dis ? 'disabled' : ''}>${esc(v ?? '')}</textarea>`;
  else input = `<input type="${f.t || 'text'}" id="${id}" value="${esc(v ?? '')}" ${f.step ? `step="${f.step}"` : ''} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.dis ? 'disabled' : ''} ${f.req ? 'required' : ''}>`;
  return `<label class="field ${f.span || ''}"><span>${f.label}${req}</span>${input}${f.hint ? `<span class="hint">${f.hint}</span>` : ''}</label>`;
}
function openForm({ title, fields, values = {}, onSubmit, submitLabel = 'Enregistrer', wide, intro = '' }) {
  MODAL = { fields, onSubmit, confirmed: false, submitLabel };
  openModal({ title, wide, body: `${intro}<form id="mform" class="form-grid" novalidate>${fields.map((f) => fieldHtml(f, values[f.k])).join('')}<button type="submit" hidden></button></form><div class="msgs" id="mmsgs" aria-live="polite"></div>`,
    foot: `<button class="btn" data-action="close">Annuler</button><button class="btn primary" data-action="submit-form" id="msubmit">${submitLabel}</button>` });
}
function readForm() {
  const o = {};
  MODAL.fields.forEach((f) => {
    if (!f.k) return; const el = document.getElementById('fld-' + f.k); if (!el) return;
    if (f.t === 'check') o[f.k] = el.checked ? 'Oui' : 'Non';
    else if (f.t === 'number') o[f.k] = el.value === '' ? '' : Number(el.value);
    else o[f.k] = el.value.trim();
  });
  return o;
}
function submitForm() {
  if (!MODAL || !MODAL.onSubmit) return;
  const vals = readForm();
  const errs = MODAL.fields.filter((f) => f.req && (vals[f.k] === '' || vals[f.k] == null)).map((f) => `${f.label} : champ obligatoire.`);
  let res = errs.length ? { errors: errs } : MODAL.onSubmit(vals, MODAL.confirmed);
  res = res || {};
  const box = $('#mmsgs');
  if (res.errors && res.errors.length) { box.innerHTML = res.errors.map((e) => `<div class="msg err">${esc(e)}</div>`).join('') + (res.warnings || []).map((w) => `<div class="msg wrn">${esc(w)}</div>`).join(''); MODAL.confirmed = false; $('#msubmit').textContent = MODAL.submitLabel; return; }
  if (res.warnings && res.warnings.length && !MODAL.confirmed) {
    box.innerHTML = res.warnings.map((w) => `<div class="msg wrn">${esc(w)}</div>`).join('');
    MODAL.confirmed = true; $('#msubmit').textContent = 'Enregistrer malgré les avertissements'; return;
  }
  closeModal(); render(); toast(res.toast || 'Enregistré.');
}
let toastT = null;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3200); }

/* Export CSV (Excel, séparateur point-virgule) */
function exportCSV(name, cols, rows) {
  const csv = toCSV(cols, rows);
  try {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name.replace(/[^\w-]+/g, '_') + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  } catch (e) { /* téléchargement bloqué */ }
  openModal({ title: `Export : ${esc(name)}`, wide: true,
    body: `<p class="small muted">${fN(rows.length)} lignes, séparateur point-virgule, encodage UTF-8 (ouvrable dans Excel). Le téléchargement démarre si votre navigateur l’autorise ; sinon copiez le contenu ci-dessous.</p><textarea id="csv-out" readonly style="min-height:280px">${esc(csv.replace(/^﻿/, ''))}</textarea>`,
    foot: `<button class="btn" data-action="copy" data-src="csv-out">Copier</button><button class="btn primary" data-action="close">Fermer</button>` });
}

/* ---------- Graphiques (SVG à l'échelle, thème par jetons) ---------- */
function niceMax(v) { if (v <= 0) return 1; const p = 10 ** Math.floor(Math.log10(v)); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
function curveChart(c, d) {
  const W = 760; const H = 250; const L = 50; const Rm = 58; const T = 14; const B = 32; const n = c.length; if (!n) return '<p class="empty">Aucune semaine à afficher.</p>';
  const iw = W - L - Rm; const ih = H - T - B; const bw = iw / n;
  const maxV = niceMax(Math.max(1, ...c.map((x) => x.prev), ...c.map((x) => x.real || 0)));
  const x = (i) => L + (i + 0.5) * bw; const y = (v) => T + ih - (v / maxV) * ih;
  let g = '';
  c.forEach((w, i) => { if (w.type !== 'Enseignement') g += `<rect x="${L + i * bw}" y="${T}" width="${bw}" height="${ih}" fill="${catColor(w.type)}" fill-opacity=".13"/>`; });
  for (let k = 0; k <= 4; k++) { const v = (maxV * k) / 4; g += `<line class="grid-l" x1="${L}" x2="${W - Rm}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 3.5}" text-anchor="end">${fN(v)}</text>`; }
  const step = Math.ceil(n / 10);
  c.forEach((w, i) => { if (i % step === 0) g += `<text x="${x(i)}" y="${H - 12}" text-anchor="middle">${w.code}</text>`; });
  const pP = c.map((w, i) => `${x(i)},${y(w.prev)}`).join(' ');
  const rr = c.map((w, i) => ({ w, i })).filter((o) => o.w.real != null);
  g += `<polyline points="${pP}" fill="none" stroke="var(--ink-3)" stroke-width="2" stroke-dasharray="5 4"/>`;
  const last = c.length - 1;
  g += `<text x="${x(last) + 8}" y="${y(c[last].prev) + 4}" style="fill:var(--ink-2)">${fN(c[last].prev)} h</text>`;
  if (rr.length) {
    g += `<polyline points="${rr.map((o) => `${x(o.i)},${y(o.w.real)}`).join(' ')}" fill="none" stroke="var(--s1)" stroke-width="2.2" stroke-linejoin="round"/>`;
    const e = rr[rr.length - 1];
    g += `<circle cx="${x(e.i)}" cy="${y(e.w.real)}" r="4.5" fill="var(--s1)" stroke="var(--surface)" stroke-width="2"/><text x="${x(e.i) + 8}" y="${y(e.w.real) - 8}" style="fill:var(--ink)">${fN(e.w.real)} h</text>`;
    const ti = c.findIndex((w) => w.ws <= d && D.add(w.ws, 6) >= d);
    if (ti >= 0) g += `<line x1="${x(ti)}" x2="${x(ti)}" y1="${T}" y2="${T + ih}" stroke="var(--ink-2)" stroke-dasharray="2 3"/><text x="${x(ti)}" y="${T + 10}" text-anchor="middle" style="fill:var(--ink-2)">aujourd’hui</text>`;
  }
  g += `<line class="axis" x1="${L}" x2="${W - Rm}" y1="${T + ih}" y2="${T + ih}"/>`;
  c.forEach((w, i) => { g += `<rect class="hit" x="${L + i * bw}" y="${T}" width="${bw}" height="${ih}" data-tip="${esc(`${w.code} · du ${D.short(w.ws)} au ${D.short(w.we)}\nSemaine : ${w.type}\nPrévu cumulé : ${fN(w.prev)} h (+${fN(w.prevW, 1)} h)\nRéalisé cumulé : ${w.real == null ? '—' : fN(w.real) + ' h (+' + fN(w.realW, 1) + ' h)'}`)}"/>`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Heures prévues et réalisées cumulées par semaine">${g}</svg>`;
}
function spark(points, maxHint) {
  const W = 260; const H = 56; const P = 4; const vals = points.map((p) => p.taux);
  const max = niceMax(Math.max(maxHint || 0, ...vals.filter((v) => v != null)));
  const n = points.length; if (!n) return '';
  const x = (i) => P + (i * (W - 2 * P)) / Math.max(1, n - 1); const y = (v) => H - P - (v / max) * (H - 2 * P);
  const pts = points.map((p, i) => (p.taux == null ? null : [x(i), y(p.taux)])).filter(Boolean);
  if (!pts.length) return '';
  const area = `M${pts[0][0]},${H - P} ` + pts.map((p) => `L${p[0]},${p[1]}`).join(' ') + ` L${pts[pts.length - 1][0]},${H - P} Z`;
  const thr = S.settings.seuilAbsence;
  const e = pts[pts.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" style="max-width:${W}px" role="img" aria-label="Taux d’absence par semaine">
    <line x1="${P}" x2="${W - P}" y1="${y(thr)}" y2="${y(thr)}" stroke="var(--crit)" stroke-dasharray="3 3" stroke-opacity=".7"/>
    <path d="${area}" fill="var(--s1)" fill-opacity=".14"/><polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="var(--s1)" stroke-width="2"/>
    <circle cx="${e[0]}" cy="${e[1]}" r="3.5" fill="var(--s1)" stroke="var(--surface)" stroke-width="1.5"/>
    ${points.map((p, i) => `<rect class="hit" x="${x(i) - 8}" y="0" width="16" height="${H}" data-tip="${esc(`${p.code} · semaine du ${D.short(p.ws)}\nTaux d’absence : ${fP(p.taux)}`)}"/>`).join('')}</svg>`;
}
function progressRows(mods, theo, marge) {
  if (!mods.length) return '<p class="empty">Aucun module actif ce semestre.</p>';
  const lo = Math.max(0, theo - marge);
  return `<div class="bars">${mods.map((x) => {
    const cls = x.nonCom ? '' : x.risque ? 'crit' : x.av >= theo ? 'ok' : '';
    const flag = x.nonCom ? chip('warn', 'non commencé', '!') : x.risque ? chip('crit', 'à risque', '✕') : '';
    return `<div class="bar-row" data-tip="${esc(`${x.m.code} · ${x.m.intitule} (${x.m.niveau})\nAvancement déclaré : ${fP(x.av, 0)}\nThéorique à date : ${fP(theo, 0)}\nSéances : ${x.n} · ${fH(x.heures)}${x.baisse ? '\nAvancement déclaré en baisse : à vérifier' : ''}`)}">
      <span class="lbl"><span class="mono small">${x.m.code}</span> ${esc(x.m.intitule)}</span>
      <span class="track"><span class="band" style="left:${lo}%;width:${theo - lo}%"></span><span class="fill ${cls}" style="width:${Math.min(100, x.av)}%"></span><span class="tick" style="left:calc(${theo}% - 1px)"></span></span>
      <span class="val">${fP(x.av, 0)}</span></div>${flag ? `<div style="margin:-4px 0 2px;font-size:11px">${flag}</div>` : ''}`;
  }).join('')}</div>`;
}
function hbars(rows, o = {}) {
  const max = o.max || niceMax(Math.max(1, ...rows.map((r) => r.v || 0)));
  return `<div class="bars">${rows.map((r) => `<div class="bar-row" data-tip="${esc(r.tip || `${r.l} : ${o.fmt ? o.fmt(r.v) : fN(r.v)}`)}"><span class="lbl">${esc(r.l)}</span><span class="track">${r.target != null ? `<span class="tick" style="left:calc(${(r.target / max) * 100}% - 1px)"></span>` : ''}<span class="fill ${r.cls || ''}" style="width:${Math.min(100, ((r.v || 0) / max) * 100)}%"></span></span><span class="val">${o.fmt ? o.fmt(r.v) : fN(r.v)}</span></div>`).join('')}</div>`;
}
function stack(segs) {
  const tot = sum(segs, (s) => s.n);
  if (!tot) return '<p class="empty">Aucune donnée.</p>';
  return `<div class="stack" role="img" aria-label="${esc(segs.map((s) => `${s.l} ${s.n}`).join(', '))}">${segs.filter((s) => s.n).map((s) => `<span style="width:${(s.n / tot) * 100}%;background:${s.c}" data-tip="${esc(`${s.l} : ${fN(s.n)} (${fP(pct(s.n, tot), 0)})`)}"></span>`).join('')}</div>
    <div class="legend" style="margin-top:8px">${segs.map((s) => `<span><span class="sw" style="background:${s.c}"></span>${esc(s.l)}&nbsp;<b class="mono">${fN(s.n)}</b></span>`).join('')}</div>`;
}
function weekStrip(cal, d) {
  return `<div class="weekstrip">${cal.weeks.map((w) => `<div class="wk ${w.ws <= d && w.we >= d ? 'now' : ''}" style="background:${w.type === 'Hors semestre' ? 'var(--surface-2)' : catColor(w.type)}" data-tip="${esc(`${w.code} · du ${D.fr(w.ws)} au ${D.fr(w.we)}\n${w.type} · ${w.semestre}\nJours effectifs : ${w.je}/${w.jp}${w.evs.length ? '\n' + w.evs.map((e) => '• ' + e.intitule).join('\n') : ''}`)}"></div>`).join('')}</div>`;
}
function catLegend(cats) {
  return `<div class="legend">${cats.map((c) => `<span>${swatch(c)}${esc(c)}</span>`).join('')}<span><span class="sw" style="background:var(--surface-2)"></span>Hors semestre</span></div>`;
}

/* ---------- Tuile KPI ---------- */
function tile(k, sub) {
  if (!k) return '';
  const { def, val, obj, st, delta } = k;
  const unit = unitHtml(def);
  const dl = delta == null || Math.abs(delta) < 0.05 ? '<span class="trend">= stable sur 7 j</span>'
    : `<span class="trend">${delta > 0 ? '▲' : '▼'} ${nf(1).format(Math.abs(delta))}${def.unite === '%' ? ' pt' : def.unite ? ' ' + def.unite : ''} sur 7 j</span>`;
  return `<div class="tile st-${st}" data-tip="${esc(`${def.libelle}\n${def.formule}`)}">
    <div class="tile-lbl">${esc(def.libelle)}</div>
    <div class="tile-val">${valOnly(def, val)}${unit ? `<small>${unit}</small>` : ''}</div>
    <div class="tile-meta">${stChip(st)}${obj != null && def.sens !== 'info' ? `<span>objectif ${def.sens === 'min' ? '≤' : '≥'} ${fK(def, obj)}</span>` : ''}</div>
    <div class="tile-meta">${sub ? `<span>${sub}</span>` : ''}</div>
    <div class="tile-meta">${dl}</div></div>`;
}

/* =====================================================================
   VUES
   ===================================================================== */
const VIEWS = {};

/* ---------- 1. Tableau de bord ---------- */
VIEWS.dashboard = () => {
  const u = currentUser(); const dir = INSTITUT_ROLES.includes(u.role);
  const view = dir ? APP.dashView : 'dept';
  const seg = dir ? `<div class="seg" role="group" aria-label="Vue du tableau de bord"><button data-action="dashview" data-v="dept" aria-pressed="${view === 'dept'}">Chef de département</button><button data-action="dashview" data-v="dir" aria-pressed="${view === 'dir'}">Direction</button></div>` : '';
  return (view === 'dir' ? dashDirection(seg) : dashDept(ctxDept(), seg));
};
function dashDept(dId, seg) {
  const m = metrics(dId); const kt = Object.fromEntries(kpiTable(dId).map((k) => [k.def.code, k]));
  const al = alerts(dId, m); const cal = calendar(); const d = m.d;
  const wk = cal.weeks.find((w) => w.ws <= d && w.we >= d);
  const v = m.v;
  const head = `<div class="card-h" style="margin:0"><h2 style="font-size:20px">${esc(deptLabel(dId))}</h2>
    <span class="sub">${wk ? `${wk.code} · du ${D.fr(wk.ws)} au ${D.fr(wk.we)} · ${wk.type}` : ''} · ${m.det.half} · avancement théorique ${fP(m.det.theo, 0)}</span><div class="right">${seg}</div></div>`;
  const tiles = `<div class="tiles">
    ${tile(kt.VH_TAUX, `${fH(v.VH_REAL)} réalisées sur ${fH(v.VH_PREV)}`)}
    ${tile(kt.ENS_TAUX, `${fN(v.ENS_REAL)} réalisées, ${fN(v.ENS_PART)} partielles, ${fN(v.ENS_NON)} non réalisées`)}
    ${tile(kt.PRG_AVG, `${fN(v.PRG_RISK)} module(s) à risque, ${fN(v.PRG_NONCOM)} non commencé(s)`)}
    ${tile(kt.PON_RET, `${fP(v.PON_TAUX)} des séances en retard`)}
    ${tile(kt.ASS_TAUX, `≈ ${fN(v.ASS_ABS, 1)} absents pour ${fN(v.ASS_EFF, 0)} étudiants par séance`)}
    ${tile(kt.STG_TAUX, `${fN(v.STG_PLAC)} placés sur ${fN(v.STG_CONC)} concernés`)}
  </div>`;
  const curve = `<div class="card">${cardH(`Volume horaire cumulé, semestre ${m.det.half.slice(1)}`, S.settings.methodeVolume === 'maquette' ? 'prévu selon les volumes des modules' : 'prévu : 36 h par semaine et par niveau, au prorata des jours effectifs')}
    <div class="legend" style="margin-bottom:6px"><span><span class="ln dash" style="border-color:var(--ink-3)"></span>Prévu cumulé</span><span><span class="ln" style="border-color:var(--s1)"></span>Réalisé cumulé</span><span><span class="sw" style="background:${catColor('Vacances')};opacity:.6"></span>Semaine sans enseignement (couleur de l’évènement)</span></div>
    ${curveChart(m.det.courbe, d)}</div>`;
  const alertsCard = `<div class="card">${cardH('Alertes', `${al.filter((a) => a.etat === 'Ouverte').length} ouvertes`, `<button class="btn sm" data-action="goto" data-r="kpi" data-tab="alertes">Gérer les alertes</button>`)}
    <div class="list">${al.length ? al.slice(0, 6).map((a) => `<div class="li">${gravChip(a.r.gravite)}<div class="grow"><div class="t">${esc(a.r.libelle)}</div><div class="s">Valeur ${fN(a.val, 1)} · seuil ${a.r.op} ${fN(a.r.seuil)} · ${esc(a.etat)}</div></div></div>`).join('') : '<p class="empty">Aucune alerte déclenchée.</p>'}</div></div>`;
  const prog = `<div class="card">${cardH('Avancement des programmes', `semestre en cours · trait = théorique à date, zone = tolérance de ${S.settings.margeRisqueModule} pts`, `<button class="btn sm" data-action="goto" data-r="seances" data-tab="avancement">Détail</button>`)}
    ${progressRows(m.det.modules.slice().sort((a, b) => (a.av - a.theo) - (b.av - b.theo)), m.det.theo, S.settings.margeRisqueModule)}</div>`;
  const seances = `<div class="card">${cardH('Séances déclarées', `${fN(v.ENS_PREV)} prévues · ${fN(v.ENS_RECUP)} récupérations`)}
    ${stack([{ l: 'Réalisées', n: v.ENS_REAL, c: 'var(--ok)' }, { l: 'Partielles', n: v.ENS_PART, c: 'var(--warn)' }, { l: 'Non réalisées', n: v.ENS_NON, c: 'var(--crit)' }])}
    <h3 style="font-size:13px;margin:16px 0 8px">Heures réalisées par type</h3>
    ${hbars(m.det.types.map((t) => ({ l: t.t, v: t.h, tip: `${t.t} : ${fH(t.h)} sur ${t.n} séances` })), { fmt: fH })}
    <h3 style="font-size:13px;margin:16px 0 4px">Taux d’absence des étudiants par semaine</h3>
    <div class="small muted" style="margin-bottom:4px">Pointillé : seuil de ${fP(S.settings.seuilAbsence, 0)}</div>
    ${spark(m.det.absParSemaine, S.settings.seuilAbsence * 1.5)}</div>`;
  const niv = `<div class="card">${cardH('Volume horaire par niveau', 'prévu à date, réalisé et taux annuel')}
    ${table('dash-niv', [
    { k: 'niveau', label: 'Niveau', r: (r) => `${esc(r.niveau)}${dId === 'ALL' ? ` <span class="muted small">${r.dept}</span>` : ''}` },
    { k: 'prev', label: 'Prévu à date', n: 1, r: (r) => fH(r.prev) },
    { k: 'real', label: 'Réalisé', n: 1, r: (r) => fH(r.real) },
    { k: 'taux', label: 'Taux à date', n: 1, r: (r) => fP(r.taux) },
    { k: 'annuel', label: 'Prévu annuel', n: 1, r: (r) => fH(r.annuel) },
    { k: 'tauxAn', label: 'Taux annuel', n: 1, r: (r) => fP(r.tauxAn) },
  ], m.det.niveaux.map((x, i) => ({ id: i, ...x })), { nofoot: true })}</div>`;
  const ech = m.det.echeances.filter((x) => x.statut !== 'Terminé').sort((a, b) => a.jr - b.jr).slice(0, 6);
  const echCard = `<div class="card">${cardH('Échéances administratives', `${fN(v.ECH_RET)} en retard · ${fN(v.ECH_URG)} urgentes`, `<button class="btn sm" data-action="goto" data-r="echeances" data-tab="kanban">Kanban</button>`)}
    <div class="list">${ech.map((x) => `<div class="li">${echChip(x.statut)}<div class="grow"><div class="t">${esc(x.e.activite)}</div><div class="s">${esc(x.e.responsable)} · limite ${D.fr(x.e.limite)}</div></div><span class="mono small">${x.jr < 0 ? `${-x.jr} j de retard` : `J−${x.jr}`}</span></div>`).join('') || '<p class="empty">Aucune échéance ouverte.</p>'}</div></div>`;
  const res = `<div class="card">${cardH(`Résultats ${prevAnneeId()}`, `réussite ${fP(v.RES_REUSS)} · objectif ${fP(S.settings.objectifReussite, 0)}`)}
    ${hbars(m.det.resNiveaux.map((r) => ({ l: r.niv, v: r.reuss, target: S.settings.objectifReussite, cls: r.reuss >= S.settings.objectifReussite ? 'ok' : r.reuss >= S.settings.objectifReussite - 10 ? 'warn' : 'crit', tip: `${r.niv} : ${fP(r.reuss)} de réussite (${r.n} évalués)\nObjectif ${fP(S.settings.objectifReussite, 0)}` })), { max: 100, fmt: (x) => fP(x, 0) })}
    <div style="margin-top:14px">${stack(m.det.decisions.filter((x) => x.dc !== 'Doublon').map((x, i) => ({ l: x.dc, n: x.n, c: ({ 'Admis': 'var(--ok)', 'Admis avec dette': 'var(--s1)', 'Ajourné': 'var(--warn)', 'Exclu': 'var(--crit)', 'Abandon': 'var(--serious)' })[x.dc] || 'var(--ink-3)' })))}</div></div>`;
  const stg = `<div class="card">${cardH('Stages', `${fN(v.STG_PLAC)} placés sur ${fN(v.STG_CONC)}`, `<button class="btn sm" data-action="goto" data-r="stages" data-tab="suivi">Suivi</button>`)}
    ${hbars(m.det.stagesParNiveau.map((r) => ({ l: `${r.niv} · ${S.settings.stageParNiveau[r.niv]}`, v: r.taux, cls: r.taux >= 60 ? '' : 'crit', tip: `${r.niv} : ${r.p} placés sur ${r.c}` })), { max: 100, fmt: (x) => fP(x, 0) })}
    <div style="margin-top:14px">${stack(m.det.stagesStatut.filter((x) => x.n).map((x) => ({ l: x.st, n: x.n, c: ({ 'Placé': 'var(--s1)', 'Recherche en cours': 'var(--warn)', 'Non planifié': 'var(--ink-3)', 'Validé': 'var(--ok)', 'En cours': 'var(--s3)', 'Terminé': 'var(--ok)', 'Non validé': 'var(--crit)' })[x.st] })))}</div></div>`;
  const limit = `<p class="note"><b>Limite connue :</b> sans emploi du temps importé, les séances prévues sont les séances déclarées (règle R8). Les valeurs sont calculées à la date d’analyse du ${D.fr(d)}.</p>`;
  return head + tiles + `<div class="grid g-wide">${curve}${alertsCard}</div><div class="grid g-wide">${prog}${seances}</div><div class="grid g2">${niv}${echCard}</div><div class="grid g2">${res}${stg}</div>` + limit;
}
function dashDirection(seg) {
  const kt = Object.fromEntries(kpiTable('ALL').map((k) => [k.def.code, k])); const all = metrics('ALL'); const d = all.d;
  const rows = S.depts.map((dp) => { const m = metrics(dp.id); const k = Object.fromEntries(kpiTable(dp.id).map((x) => [x.def.code, x])); return { id: dp.id, dp, m, k, al: alerts(dp.id, m) }; });
  const cell = (k) => `<span style="display:inline-flex;gap:6px;align-items:center;justify-content:flex-end">${fK(k.def, k.val)} ${stChip(k.st, true)}</span>`;
  const cmp = `<div class="card">${cardH('Comparaison des départements', 'chaque pastille compare la valeur à l’objectif : ✓ conforme · ! attention · ✕ critique')}
    ${table('dir-cmp', [
    { k: 'dp', label: 'Département', r: (r) => `<b>${esc(r.dp.court)}</b><div class="muted small" style="min-width:180px">${esc(r.dp.nom)}</div>`, sv: (r) => r.dp.court },
    { k: 'vh', label: 'Taux horaire à date', n: 1, r: (r) => cell(r.k.VH_TAUX), sv: (r) => r.k.VH_TAUX.val },
    { k: 'ens', label: 'Réalisation des séances', n: 1, r: (r) => cell(r.k.ENS_TAUX), sv: (r) => r.k.ENS_TAUX.val },
    { k: 'prg', label: 'Avancement moyen', n: 1, r: (r) => cell(r.k.PRG_AVG), sv: (r) => r.k.PRG_AVG.val },
    { k: 'risk', label: 'Modules à risque', n: 1, r: (r) => cell(r.k.PRG_RISK), sv: (r) => r.k.PRG_RISK.val },
    { k: 'abs', label: 'Absences', n: 1, r: (r) => cell(r.k.ASS_TAUX), sv: (r) => r.k.ASS_TAUX.val },
    { k: 'res', label: `Réussite ${prevAnneeId()}`, n: 1, r: (r) => cell(r.k.RES_REUSS), sv: (r) => r.k.RES_REUSS.val },
    { k: 'stg', label: 'Placement en stage', n: 1, r: (r) => cell(r.k.STG_TAUX), sv: (r) => r.k.STG_TAUX.val },
    { k: 'ech', label: 'Échéances en retard', n: 1, r: (r) => cell(r.k.ECH_RET), sv: (r) => r.k.ECH_RET.val },
    { k: 'al', label: 'Alertes ouvertes', n: 1, r: (r) => fN(r.al.filter((a) => a.etat === 'Ouverte').length), sv: (r) => r.al.length },
  ], rows, { nofoot: true })}</div>`;
  const tiles = `<div class="tiles">${tile(kt.VH_TAUX, `${fH(all.v.VH_REAL)} sur ${fH(all.v.VH_PREV)}`)}${tile(kt.ENS_TAUX, `${fN(all.v.ENS_PREV)} séances déclarées`)}${tile(kt.PRG_RISK, `sur ${all.det.modules.length} modules actifs`)}${tile(kt.RES_REUSS, `${fN(all.v.RES_EFF)} étudiants évalués`)}${tile(kt.STG_TAUX, `${fN(all.v.STG_PLAC)} placés sur ${fN(all.v.STG_CONC)}`)}${tile(kt.ECH_RET, `${fN(all.v.ECH_URG)} urgentes`)}</div>`;
  const cal = calendar();
  const cats = [...new Set(cal.weeks.map((w) => w.type))].filter((t) => t !== 'Hors semestre');
  const yearCard = `<div class="card">${cardH(`Année ${S.anneeCourante} en un coup d’œil`, `${cal.semEns} semaines de type Enseignement · ${fN(cal.effS1 / cal.nEns, 1)} + ${fN(cal.effS2 / cal.nEns, 1)} semaines effectives`)}${weekStrip(cal, d)}<div style="margin-top:10px">${catLegend(cats)}</div></div>`;
  const allAl = rows.flatMap((r) => r.al.map((a) => ({ ...a, dp: r.dp }))).filter((a) => a.r.gravite === 'Critique' || a.r.gravite === 'Haute');
  const alCard = `<div class="card">${cardH('Alertes prioritaires de l’institut', `${allAl.length} critiques ou hautes`)}<div class="list">${allAl.slice(0, 10).map((a) => `<div class="li">${gravChip(a.r.gravite)}<div class="grow"><div class="t">${esc(a.r.libelle)}</div><div class="s">${esc(a.dp.court)} · valeur ${fN(a.val, 1)} · ${esc(a.etat)}</div></div></div>`).join('') || '<p class="empty">Aucune alerte prioritaire.</p>'}</div></div>`;
  const ech = rows.flatMap((r) => r.m.det.echeances.filter((x) => x.statut === 'En retard' || x.statut === 'Urgent').map((x) => ({ ...x, dp: r.dp }))).sort((a, b) => a.jr - b.jr);
  const echCard = `<div class="card">${cardH('Échéances en retard ou urgentes', 'tous départements')}<div class="list">${ech.map((x) => `<div class="li">${echChip(x.statut)}<div class="grow"><div class="t">${esc(x.e.activite)}</div><div class="s">${esc(x.dp.court)} · ${esc(x.e.responsable)} · limite ${D.fr(x.e.limite)}</div></div><span class="mono small">${x.jr < 0 ? `${-x.jr} j de retard` : `J−${x.jr}`}</span></div>`).join('') || '<p class="empty">Rien à signaler.</p>'}</div></div>`;
  const head = `<div class="card-h" style="margin:0"><h2 style="font-size:20px">Direction de l’institut</h2><span class="sub">${S.depts.length} départements · date d’analyse ${D.fr(d)}</span><div class="right">${seg}</div></div>`;
  return head + tiles + cmp + `<div class="grid g2">${alCard}${echCard}</div>` + yearCard;
}

/* ---------- 2. Calendrier académique ---------- */
VIEWS.calendrier = () => {
  const t = tabOf('calendrier', 'semaines');
  const body = { parametres: calParams, agenda: calAgenda, semaines: calWeeks, mois: calMonth, semestres: calSemestres }[t]();
  return tabs('calendrier', [['semaines', 'Semaines'], ['mois', 'Mois'], ['semestres', 'Semestres'], ['agenda', 'Agenda des évènements'], ['parametres', 'Paramètres de l’année']]) + body;
};
const ANNEE_FIELDS = [
  { section: 'Dates de l’année' }, { k: 'libelle', label: 'Année universitaire' }, { k: 'rentree', label: 'Date de rentrée', t: 'date' },
  { k: 's1Debut', label: 'Début du S1', t: 'date' }, { k: 's1Fin', label: 'Fin du S1', t: 'date' }, { k: 's2Debut', label: 'Début du S2', t: 'date' }, { k: 's2Fin', label: 'Fin du S2', t: 'date' },
  { section: 'Vacances' }, { k: 'vacHiverDebut', label: 'Hiver : début', t: 'date' }, { k: 'vacHiverFin', label: 'Hiver : fin', t: 'date' },
  { k: 'vacPrintempsDebut', label: 'Printemps : début', t: 'date' }, { k: 'vacPrintempsFin', label: 'Printemps : fin', t: 'date' }, { k: 'vacEteDebut', label: 'Été : début', t: 'date' }, { k: 'vacEteFin', label: 'Été : fin', t: 'date' },
  { section: 'Organisation pédagogique' }, { k: 'semEns', label: 'Semaines d’enseignement par semestre', t: 'number', min: 1 }, { k: 'semExam', label: 'Semaines d’examens par semestre', t: 'number', min: 0 },
  { k: 'semRattrapage', label: 'Semaines de rattrapage', t: 'number', min: 0 },
  { section: 'Durée réglementaire des stages (semaines)' }, { k: 'stageInitiation', label: 'Initiation', t: 'number', min: 1 }, { k: 'stageImmersion', label: 'Immersion', t: 'number', min: 1 }, { k: 'stageFinCycle', label: 'Fin de cycle', t: 'number', min: 1 },
];
function calParams() {
  const a = annee(); const cal = calendar(); const w = can('calendrier', 'w');
  const next = S.annees.find((x) => x.libelle === nextYearLabel(a.libelle));
  return `<div class="grid g-wide"><div class="card">${cardH(`Année ${esc(a.libelle)}`, a.statut === 'active' ? 'année active' : esc(a.statut), w ? `<button class="btn primary" data-action="save-annee">Enregistrer</button>` : '')}
    <form class="form-grid" id="annee-form" onsubmit="return false">${ANNEE_FIELDS.map((f) => fieldHtml(Object.assign({}, f, { dis: !w }), a[f.k])).join('')}</form>
    <p class="note" style="margin-top:12px">Les vacances, examens et jours fériés de l’agenda déterminent les jours perdus. Modifier une date ici ne déplace pas les évènements de l’agenda : mettez-les à jour dans l’onglet Agenda.</p></div>
    <div class="card">${cardH('Contrôle du calendrier généré')}
      <div class="kv"><span>Jours d’enseignement par semaine</span><b>${cal.nEns} (${S.ref.jours.filter((j) => j.ens).map((j) => j.nom.slice(0, 3)).join(', ')})</b></div>
      <div class="kv"><span>Semaines d’enseignement prévues (paramètres)</span><b>${a.semEns * 2}</b></div>
      <div class="kv"><span>Semaines de type « Enseignement » (calendrier)</span><b>${cal.semEns}</b></div>
      <div class="kv"><span>Jours effectifs S1 · S2</span><b>${cal.effS1} · ${cal.effS2}</b></div>
      <div class="kv"><span>Semaines effectives S1 · S2</span><b>${fN(cal.effS1 / cal.nEns, 1)} · ${fN(cal.effS2 / cal.nEns, 1)}</b></div>
      <div class="kv"><span>Objectif de semaines effectives</span><b>${S.settings.objectifSemainesEffectives}</b></div>
      <div class="kv"><span>Volume annuel prévu par niveau</span><b>${fH(cal.hPrevAnnuel)}</b></div>
      <div class="kv"><span>Méthode du classeur (semaines × 36 h)</span><b>${fH(cal.semEns * S.settings.heuresParSemaine)}</b></div>
      ${a.semEns * 2 !== cal.semEns ? `<p class="msg wrn" style="margin-top:10px">Écart entre les paramètres (${a.semEns * 2} semaines) et le calendrier (${cal.semEns} semaines de type Enseignement). Une semaine avec un jour férié prend le type du jour férié (règle R1) : activez l’option dans Administration › Paramètres de calcul pour l’ignorer.</p>` : ''}
      ${w && a.statut === 'active' ? `<div style="margin-top:14px">${next ? `<p class="small muted">L’année ${esc(next.libelle)} est préparée.</p>` : `<button class="btn" data-action="new-year">Préparer l’année ${esc(nextYearLabel(a.libelle))}</button><p class="small muted" style="margin-top:6px">Crée l’année suivante (dates décalées de 52 semaines) et recopie les modèles d’imprévus.</p>`}</div>` : ''}
    </div></div>`;
}
function nextYearLabel(l) { const [a, b] = l.split('-').map(Number); return `${a + 1}-${b + 1}`; }
function calAgenda() {
  const w = can('calendrier', 'w'); const q = APP.f.evq; const c = APP.f.evcat;
  const evs = S.events.filter((e) => e.anneeId === S.anneeCourante && !e.estModele && match(q, e.intitule, e.categorie, e.pilote) && (!c || e.categorie === c))
    .map((e) => ({ ...e, dur: D.diff(e.fin, e.debut) + 1 })).sort((a, b) => a.debut.localeCompare(b.debut));
  const models = S.events.filter((e) => e.estModele);
  return `<div class="filters">${fsearch('evq', 'Intitulé, catégorie, pilote…')}${fsel('evcat', 'Catégorie', S.ref.categories.map((x) => x.nom), 'Toutes')}
    <span style="margin-left:auto"></span>${w ? `<button class="btn primary" data-action="new" data-e="evenement">Ajouter un évènement</button>` : ''}</div>
    ${table('ev', [
    { k: 'debut', label: 'Début', r: (r) => `<span class="mono">${D.fr(r.debut)}</span>`, cls: 'nowrap' },
    { k: 'fin', label: 'Fin', r: (r) => `<span class="mono">${D.fr(r.fin)}</span>`, cls: 'nowrap' },
    { k: 'dur', label: 'Jours', n: 1 },
    { k: 'categorie', label: 'Catégorie', r: (r) => `<span class="nowrap">${swatch(r.categorie)}${esc(r.categorie)}</span>`, sv: (r) => catPrio(r.categorie) },
    { k: 'intitule', label: 'Intitulé' },
    { k: 'pilote', label: 'Pilote' },
    { k: 'priorite', label: 'Priorité' },
    { k: 'impact', label: 'Impact sur les cours', r: (r) => yn(r.impact) },
    { k: 'recup', label: 'Récupération', r: (r) => yn(r.recup) },
    { k: 'semestre', label: 'Semestre' },
    { k: 'a', label: '', nosort: 1, r: (r) => actBtns('evenement', r.id, w) },
  ], evs)}
    <div class="card">${cardH('Modèles d’évènements imprévus', 'à déclarer quand l’évènement survient : les jours perdus et les dettes de récupération sont recalculés')}
      <div class="grid g3">${models.map((e) => `<div class="kcard"><div>${swatch(e.categorie)}<b>${esc(e.intitule)}</b></div><div class="small muted">${esc(e.categorie)} · ${esc(e.pilote)} · priorité ${esc(e.priorite)}</div>${w ? `<div><button class="btn sm" data-action="imprevu" data-id="${e.id}">Déclarer</button></div>` : ''}</div>`).join('')}</div></div>`;
}
function calWeeks() {
  const cal = calendar(); const d = asOf(); const dId = ctxDept();
  const nNiv = (dId === 'ALL' ? S.depts : [dept(dId)]).reduce((t, x) => t + x.niveaux.length, 0);
  const sea = S.seances.filter((s) => s.anneeId === S.anneeCourante && inDept(dId)(s));
  const sem = APP.f.wsem;
  const rows = cal.weeks.filter((w) => !sem || w.semestre === sem).map((w) => {
    const real = sum(sea.filter((s) => s.date >= w.ws && s.date <= w.we), (s) => s.heures);
    const prev = w.hPrev * nNiv;
    return { id: w.code, ...w, real, prev, taux: w.ws <= d && prev ? pct(real, prev) : null, obs: w.evs.filter((e) => e.categorie !== 'Enseignement').map((e) => e.intitule).join(' · ') };
  });
  return `<div class="filters">${fsel('wsem', 'Semestre', ['S1', 'S2', 'Hors semestre'])}<span class="small muted" style="align-self:center">W1 commence le ${D.fr(cal.weeks[0].ws)} · semaines du dimanche au samedi · ${esc(deptLabel(dId))} (${nNiv} niveaux)</span>
    <span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="semaines">Exporter</button></div>
    ${table('wk', [
    { k: 'code', label: 'Semaine', r: (r) => `<b class="mono">${r.code}</b>` },
    { k: 'ws', label: 'Du', r: (r) => `<span class="mono">${D.fr(r.ws)}</span>`, cls: 'nowrap' },
    { k: 'we', label: 'Au', r: (r) => `<span class="mono">${D.fr(r.we)}</span>`, cls: 'nowrap' },
    { k: 'type', label: 'Type d’activité', r: (r) => `<span class="nowrap">${r.type === 'Hors semestre' ? '<span class="sw" style="background:var(--surface-2)"></span>' : swatch(r.type)}${esc(r.type)}</span>` },
    { k: 'semestre', label: 'Semestre' },
    { k: 'jp', label: 'Jours prévus', n: 1 }, { k: 'jl', label: 'Perdus', n: 1 }, { k: 'je', label: 'Effectifs', n: 1 },
    { k: 'hPrev', label: 'Prévu / niveau', n: 1, r: (r) => fH(r.hPrev) },
    { k: 'prev', label: 'Prévu dépt', n: 1, r: (r) => fH(r.prev) },
    { k: 'real', label: 'Réalisé', n: 1, r: (r) => (r.ws <= d ? fH(r.real) : '—') },
    { k: 'taux', label: 'Taux', n: 1, r: (r) => fP(r.taux, 0) },
    { k: 'obs', label: 'Observation', r: (r) => `<span class="small">${esc(r.obs)}</span>` },
  ], rows, { limit: 60, rowClass: (r) => (r.ws <= d && r.we >= d ? 'hl' : '') })}`;
}
function calMonth() {
  const cal = calendar(); const d = asOf();
  const ym = APP.f.calMonth || d.slice(0, 7);
  const first = ym + '-01'; let start = first; while (D.dow(start) !== 0) start = D.add(start, -1);
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const day = D.add(start, i); if (i >= 35 && day.slice(0, 7) !== ym) break;
    const info = cal.days[day];
    const evs = S.events.filter((e) => !e.estModele && e.debut && e.debut <= day && e.fin >= day && e.categorie !== 'Enseignement').sort((a, b) => catPrio(b.categorie) - catPrio(a.categorie));
    const ens = S.ref.jours[D.dow(day)].ens;
    const cls = ['day', day.slice(0, 7) !== ym ? 'out' : '', !ens || !info || info.sem === 'Hors semestre' ? 'off' : '', info && info.perdu ? 'lost' : '', day === d ? 'today' : '', evs.length ? 'has' : ''].join(' ');
    cells.push(`<div class="${cls}" style="${evs.length ? `--dot:${catColor(evs[0].categorie)}` : ''}" data-tip="${esc(`${D.fr(day)} · ${S.ref.jours[D.dow(day)].nom}\n${info ? (info.eff ? 'Jour d’enseignement effectif' : info.perdu ? 'Jour perdu' : info.prevu ? '' : 'Pas d’enseignement') : ''}${evs.length ? '\n' + evs.map((e) => '• ' + e.intitule).join('\n') : ''}`)}"><span class="d">${Number(day.slice(8))}</span>${evs.slice(0, 2).map((e) => `<span class="pill" style="background:${catColor(e.categorie)}">${esc(e.intitule)}</span>`).join('')}</div>`);
  }
  const lbl = `${D.month(first)} ${first.slice(0, 4)}`;
  const monthDays = Object.entries(cal.days).filter(([k]) => k.startsWith(ym));
  return `<div class="card">${cardH(lbl.charAt(0).toUpperCase() + lbl.slice(1), `${monthDays.filter(([, x]) => x.eff).length} jours effectifs · ${monthDays.filter(([, x]) => x.perdu).length} jours perdus`, `<button class="btn sm" data-action="cal-month" data-d="-1" aria-label="Mois précédent">‹ Précédent</button><button class="btn sm" data-action="cal-month" data-d="0">Ce mois</button><button class="btn sm" data-action="cal-month" data-d="1" aria-label="Mois suivant">Suivant ›</button>`)}
    <div class="month">${S.ref.jours.map((j) => `<div class="dh">${j.nom.slice(0, 3)}</div>`).join('')}${cells.join('')}</div>
    <div class="legend" style="margin-top:10px"><span><span class="sw" style="background:var(--surface);"></span>Jour d’enseignement</span><span><span class="sw" style="background:var(--surface-2)"></span>Sans enseignement</span><span><span class="sw" style="background:repeating-linear-gradient(135deg,var(--surface-3),var(--surface-3) 2px,var(--surface) 2px,var(--surface) 4px)"></span>Jour perdu</span></div></div>`;
}
function calSemestres() {
  const cal = calendar(); const d = asOf();
  const block = (sem) => {
    const ws = cal.weeks.filter((w) => w.semestre === sem);
    const eff = sem === 'S1' ? cal.effS1 : cal.effS2;
    const lost = sum(ws, (w) => w.jl);
    const types = {}; ws.forEach((w) => { types[w.type] = (types[w.type] || 0) + 1; });
    return `<div class="card">${cardH(`Semestre ${sem.slice(1)}`, `${ws.length} semaines · du ${D.fr(ws[0] && ws[0].ws)} au ${D.fr(ws[ws.length - 1] && ws[ws.length - 1].we)}`)}
      <div style="display:grid;grid-template-columns:repeat(${ws.length},minmax(0,1fr));gap:2px">${ws.map((w) => `<div class="wk" style="height:36px;border-radius:2px;background:${catColor(w.type)};${w.ws <= d && w.we >= d ? 'outline:2px solid var(--ink);outline-offset:1px' : ''}" data-tip="${esc(`${w.code} · du ${D.fr(w.ws)} au ${D.fr(w.we)}\n${w.type}\nJours effectifs ${w.je}/${w.jp}`)}"></div>`).join('')}</div>
      <div class="legend" style="margin:10px 0 12px">${Object.entries(types).map(([t, n]) => `<span>${swatch(t)}${esc(t)} <b class="mono">&nbsp;${n}</b></span>`).join('')}</div>
      <div class="kv"><span>Jours prévus</span><b>${sum(ws, (w) => w.jp)}</b></div>
      <div class="kv"><span>Jours perdus (vacances, examens, fériés, imprévus)</span><b>${lost}</b></div>
      <div class="kv"><span>Jours effectifs</span><b>${eff}</b></div>
      <div class="kv"><span>Semaines effectives (÷ ${cal.nEns} jours)</span><b>${fN(eff / cal.nEns, 1)} ${stChip(kpiStatus({ sens: 'max', seuil: 1 }, eff / cal.nEns, S.settings.objectifSemainesEffectives))}</b></div>
      <div class="kv"><span>Objectif</span><b>${S.settings.objectifSemainesEffectives} semaines</b></div></div>`;
  };
  return `<div class="grid g2">${block('S1')}${block('S2')}</div>`;
}

/* ---------- 3. Suivi pédagogique ---------- */
VIEWS.seances = () => {
  const t = tabOf('seances', 'liste');
  const body = { liste: seaList, avancement: seaProgress, rattrapages: seaRecup, import: () => importPanel('form') }[t]();
  const own = can('seances', 'own');
  return tabs('seances', [['liste', 'Séances'], ['avancement', 'Avancement des modules'], ['rattrapages', 'Rattrapages'], ...(own ? [] : [['import', 'Import du formulaire']])]) + body;
};
const canEditSeance = (s) => can('seances', 'w') && (!can('seances', 'own') || s.enseignantId === currentUser().enseignantId);
function seaList() {
  const dId = ctxDept(); const own = can('seances', 'own'); const me = currentUser().enseignantId;
  const f = APP.f;
  let rows = S.seances.filter((s) => s.anneeId === S.anneeCourante && inDept(dId)(s) && (!own || s.enseignantId === me));
  rows = rows.filter((s) => (!f.sniv || s.niveau === f.sniv) && (!f.sst || s.statut === f.sst) && (!f.sens || s.enseignantId === f.sens) && (!f.smod || s.moduleId === f.smod) && (!f.styp || s.type === f.styp)
    && match(f.sq, byId(S.modules, s.moduleId)?.intitule, s.moduleId, ensName(s.enseignantId), s.chapitre, s.salle))
    .map((s) => ({ ...s, ret: retard(s) })).sort((a, b) => (b.date + b.heurePrevue).localeCompare(a.date + a.heurePrevue));
  const mods = S.modules.filter((m) => inDept(dId)(m));
  const ens = S.enseignants.filter((e) => inDept(dId)(e));
  return `<div class="filters">${fsearch('sq', 'Module, enseignant, chapitre, salle…')}${fsel('sniv', 'Niveau', S.ref.niveaux)}${fsel('sst', 'Statut', S.ref.statutsSeance)}${fsel('styp', 'Type', S.ref.typesSeance)}
    ${own ? '' : fsel('sens', 'Enseignant', ens.map((e) => [e.id, `${e.nom} ${e.prenom}`]))}${fsel('smod', 'Module', mods.map((m) => [m.id, m.code]))}
    <span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="seances">Exporter</button>${can('seances', 'w') ? `<button class="btn primary" data-action="new" data-e="seance">Déclarer une séance</button>` : ''}</div>
    ${table('sea', [
    { k: 'date', label: 'Date', r: (r) => `<span class="mono">${D.fr(r.date)}</span>`, cls: 'nowrap' },
    { k: 'heurePrevue', label: 'Heure', r: (r) => `<span class="mono">${r.heurePrevue}</span>` },
    { k: 'moduleId', label: 'Module', r: (r) => `<span class="mono small">${esc(r.moduleId)}</span> ${esc(byId(S.modules, r.moduleId)?.intitule || '')}` },
    { k: 'enseignantId', label: 'Enseignant', r: (r) => esc(ensName(r.enseignantId)), sv: (r) => ensName(r.enseignantId) },
    { k: 'type', label: 'Type', r: (r) => `${esc(r.type)}${r.recuperation === 'Oui' ? ' ' + chip('acc', 'récup.') : ''}` },
    { k: 'groupe', label: 'Groupe', r: (r) => `${esc(r.niveau)} · ${esc(r.groupe)}` },
    { k: 'statut', label: 'Statut', r: (r) => seaChip(r.statut) + (r.motif ? `<div class="small muted">${esc(r.motif)}</div>` : '') },
    { k: 'ret', label: 'Retard', n: 1, r: (r) => (r.ret ? `${r.ret} min` : '—') },
    { k: 'heures', label: 'Heures', n: 1, r: (r) => fN(r.heures, 2) },
    { k: 'absents', label: 'Absents', n: 1, r: (r) => (r.effectif ? `${r.absents}/${r.effectif}` : '—'), sv: (r) => pct(r.absents, r.effectif) },
    { k: 'avancement', label: 'Avancement', n: 1, r: (r) => (r.avancement === '' || r.avancement == null ? '—' : r.avancement + ' %') },
    { k: 'source', label: 'Source', r: (r) => `<span class="small muted">${esc(r.source || '')}</span>` },
    { k: 'a', label: '', nosort: 1, r: (r) => actBtns('seance', r.id, canEditSeance(r)) },
  ], rows)}`;
}
function seaProgress() {
  const m = metrics(ctxDept());
  const rows = m.det.modules.map((x) => ({ id: x.m.id, ...x, code: x.m.code, intitule: x.m.intitule, niveau: x.m.niveau, resp: ensName(x.m.responsableId), ecart: x.av - x.theo, vol: Number(x.m.cm) + Number(x.m.td) + Number(x.m.tp) + Number(x.m.atelier) }));
  return `<div class="grid g-wide"><div class="card">${cardH(`Avancement au ${D.fr(m.d)}`, `théorique ${fP(m.det.theo, 0)} · marge de tolérance ${S.settings.margeRisqueModule} pts`)}${progressRows(rows.slice().sort((a, b) => a.ecart - b.ecart), m.det.theo, S.settings.margeRisqueModule)}</div>
    <div class="card">${cardH('Comment lire')}<div class="report small"><p>Le trait noir indique l’avancement théorique : la part des jours d’enseignement effectifs du semestre déjà écoulée.</p><p>La zone teintée couvre la tolérance. Une barre qui s’arrête avant la zone signale un module <b>à risque</b>.</p><p>L’avancement est la dernière valeur cumulée déclarée par l’enseignant. Une valeur en baisse est signalée dans Administration › Qualité des données.</p></div></div></div>
    ${table('prog', [
    { k: 'code', label: 'Module', r: (r) => `<span class="mono small">${r.code}</span> ${esc(r.intitule)}` },
    { k: 'niveau', label: 'Niveau' }, { k: 'resp', label: 'Responsable' },
    { k: 'vol', label: 'Volume', n: 1, r: (r) => fH(r.vol) },
    { k: 'n', label: 'Séances', n: 1 }, { k: 'heures', label: 'Heures', n: 1, r: (r) => fH(r.heures) },
    { k: 'av', label: 'Avancement', n: 1, r: (r) => fP(r.av, 0) }, { k: 'ecart', label: 'Écart au théorique', n: 1, r: (r) => `${r.ecart > 0 ? '+' : ''}${fN(r.ecart, 0)} pts` },
    { k: 'nonReal', label: 'Non réalisées', n: 1 }, { k: 'recup', label: 'Récupérées', n: 1 },
    { k: 'st', label: 'État', nosort: 1, r: (r) => (r.nonCom ? chip('warn', 'Non commencé', '!') : r.risque ? chip('crit', 'À risque', '✕') : chip('ok', 'Dans la tolérance', '✓')) },
  ], rows, { nofoot: true })}`;
}
function seaRecup() {
  const dId = ctxDept(); const own = can('seances', 'own'); const me = currentUser().enseignantId;
  const sea = S.seances.filter((s) => s.anneeId === S.anneeCourante && inDept(dId)(s) && (!own || s.enseignantId === me));
  const groups = {};
  sea.forEach((s) => {
    const k = s.moduleId + '|' + s.groupe; const g = groups[k] || (groups[k] = { id: k, moduleId: s.moduleId, groupe: s.groupe, niveau: s.niveau, dues: [], recup: 0 });
    if (s.statut === 'Non réalisée' && s.recuperation !== 'Oui') g.dues.push(s);
    if (s.recuperation === 'Oui') g.recup++;
  });
  const rows = Object.values(groups).filter((g) => g.dues.length).map((g) => ({ ...g, nDue: g.dues.length, reste: Math.max(0, g.dues.length - g.recup) })).sort((a, b) => b.reste - a.reste);
  const todo = rows.filter((r) => r.reste > 0).flatMap((r) => r.dues.slice(r.recup).map((s) => ({ ...s })));
  const tot = sum(rows, (r) => r.nDue); const done = sum(rows, (r) => Math.min(r.recup, r.nDue));
  return `<div class="tiles"><div class="tile"><div class="tile-lbl">Séances à récupérer</div><div class="tile-val">${fN(tot)}</div></div><div class="tile"><div class="tile-lbl">Récupérées</div><div class="tile-val">${fN(done)}</div></div><div class="tile ${tot - done ? 'st-warn' : 'st-ok'}"><div class="tile-lbl">Reste à récupérer</div><div class="tile-val">${fN(tot - done)}</div></div><div class="tile"><div class="tile-lbl">Taux de récupération</div><div class="tile-val">${fN(pct(done, tot), 0)}<small>%</small></div></div></div>
    <div class="card">${cardH('Dettes de récupération par module et groupe', 'une séance non réalisée crée une dette ; une séance déclarée « récupération » la solde')}
    ${table('recup', [
    { k: 'moduleId', label: 'Module', r: (r) => `<span class="mono small">${r.moduleId}</span> ${esc(byId(S.modules, r.moduleId)?.intitule || '')}` },
    { k: 'groupe', label: 'Groupe', r: (r) => `${r.niveau} · ${r.groupe}` },
    { k: 'nDue', label: 'Non réalisées', n: 1 }, { k: 'recup', label: 'Récupérées', n: 1 }, { k: 'reste', label: 'Reste', n: 1 },
    { k: 'st', label: 'État', nosort: 1, r: (r) => (r.reste ? chip('warn', 'À planifier', '!') : chip('ok', 'Soldé', '✓')) },
  ], rows, { nofoot: true, empty: 'Aucune séance à récupérer.' })}</div>
    <div class="card">${cardH('Séances à planifier', `${todo.length} séance(s)`)}
    ${table('todo', [
    { k: 'date', label: 'Date perdue', r: (r) => `<span class="mono">${D.fr(r.date)}</span>` },
    { k: 'moduleId', label: 'Module', r: (r) => `<span class="mono small">${r.moduleId}</span> ${esc(byId(S.modules, r.moduleId)?.intitule || '')}` },
    { k: 'enseignantId', label: 'Enseignant', r: (r) => esc(ensName(r.enseignantId)) }, { k: 'groupe', label: 'Groupe', r: (r) => `${r.niveau} · ${r.groupe}` },
    { k: 'motif', label: 'Motif' },
    { k: 'a', label: '', nosort: 1, r: (r) => (canEditSeance(r) ? `<button class="btn sm" data-action="recup" data-id="${r.id}">Déclarer la récupération</button>` : '') },
  ], todo, { nofoot: true, empty: 'Rien à planifier.' })}</div>`;
}

/* Import (formulaire Google ou PROGRES) */
let IMPORT = { form: { text: '', res: null }, progres: { text: '', res: null } };
function importPanel(kind) {
  const st = IMPORT[kind]; const r = st.res;
  const isForm = kind === 'form';
  const report = r ? (r.error ? `<div class="msg err">${esc(r.error)}</div>` : `<div class="card">${cardH(r.applied ? 'Import terminé' : 'Analyse du fichier', `${r.lus} lignes lues`)}
    <div class="tiles"><div class="tile st-ok"><div class="tile-lbl">${r.applied ? 'Créées' : 'À créer'}</div><div class="tile-val">${r.created.length}</div></div><div class="tile ${r.rejected.length ? 'st-crit' : ''}"><div class="tile-lbl">Rejetées</div><div class="tile-val">${r.rejected.length}</div></div><div class="tile ${r.warned.length ? 'st-warn' : ''}"><div class="tile-lbl">Avec avertissement</div><div class="tile-val">${r.warned.length}</div></div></div>
    ${r.rejected.length || r.warned.length ? `<div class="msgs" style="margin-top:12px">${r.rejected.map((x) => `<div class="msg err">Ligne ${x.line} rejetée : ${esc(x.raison)}</div>`).join('')}${r.warned.map((x) => `<div class="msg wrn">Ligne ${x.line} : ${esc(x.raison)}</div>`).join('')}</div>` : ''}
    ${!r.applied && r.created.length ? `<div style="margin-top:12px"><button class="btn primary" data-action="import-run" data-kind="${kind}" data-dry="0">Importer ${r.created.length} ${isForm ? 'séance(s)' : 'étudiant(s)'}</button></div>` : ''}</div>`) : '';
  return `<div class="grid g-wide"><div class="card">${cardH(isForm ? 'Importer les réponses du formulaire de séances' : 'Importer un export PROGRES', 'CSV ou copier-coller depuis le tableur')}
    <div style="display:grid;gap:10px"><label class="field"><span>Fichier CSV</span><input type="file" id="imp-file-${kind}" accept=".csv,.txt,text/csv" data-change="import-file" data-kind="${kind}"></label>
    <label class="field"><span>Ou collez le contenu</span><textarea id="imp-text-${kind}" data-change="import-text" data-kind="${kind}" style="min-height:180px" placeholder="Horodateur;Enseignant;Module;…">${esc(st.text)}</textarea></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-action="import-sample" data-kind="${kind}">Charger un exemple</button><button class="btn primary" data-action="import-run" data-kind="${kind}" data-dry="1">Analyser</button></div></div></div>
    <div class="card">${cardH('Ce que fait l’import')}<div class="report small">${isForm
    ? '<p>Les colonnes sont reconnues par leur intitulé, quel que soit leur ordre. Le second champ « Type de séance » du formulaire est lu comme le <b>mode</b> (présentielle, en ligne).</p><p>L’enseignant et le module, saisis en texte libre, sont rapprochés des listes. Une ligne qui ne correspond à rien est rejetée avec son motif.</p><p>Chaque ligne passe les contrôles de la saisie : doublon, absents supérieurs à l’effectif, durée incohérente, avancement hors bornes.</p>'
    : '<p>Colonnes attendues : matricule, nom, prénom, sexe, niveau, date de naissance. Seuls les champs utiles au suivi sont conservés (minimisation des données).</p><p>Les matricules déjà présents sont rejetés. Chaque étudiant créé reçoit une inscription pour l’année ' + esc(S.anneeCourante) + ' dans le département ' + esc(editDept()) + '.</p>'}</div></div></div>${report}`;
}

/* ---------- 4. Enseignants et modules ---------- */
VIEWS.enseignants = () => {
  const t = tabOf('enseignants', 'enseignants');
  return tabs('enseignants', [['enseignants', 'Enseignants'], ['modules', 'Modules']]) + (t === 'modules' ? modList() : ensList());
};
function ensStats(e) {
  const mods = S.modules.filter((m) => m.responsableId === e.id && m.actif === 'Oui');
  const prev = sum(mods, (m) => Number(m.cm) + Number(m.td) + Number(m.tp) + Number(m.atelier));
  const sea = S.seances.filter((s) => s.enseignantId === e.id && s.anneeId === S.anneeCourante);
  const real = sum(sea, (s) => s.heures);
  const stg = S.stages.filter((s) => s.encadreurId === e.id && s.anneeId === S.anneeCourante).length;
  const done = sea.filter((s) => s.statut !== 'Non réalisée');
  return { mods, prev, real, taux: pct(real, prev), stg, n: sea.length, nonReal: sea.filter((s) => s.statut === 'Non réalisée' && s.motif === 'Absence enseignant').length, ret: avg(done.map(retard).filter((x) => x > 0)) || 0 };
}
function ensList() {
  const w = can('enseignants', 'w'); const f = APP.f;
  const rows = S.enseignants.filter((e) => inDept(ctxDept())(e) && match(f.eq, e.nom, e.prenom, e.code, e.specialite) && (!f.egr || e.grade === f.egr) && (!f.est || e.activite === f.est))
    .map((e) => ({ ...e, st: ensStats(e) }));
  return `<div class="filters">${fsearch('eq', 'Nom, code, spécialité…')}${fsel('egr', 'Grade', S.ref.grades)}${fsel('est', 'Activité', S.ref.statutsActivite)}<span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="enseignants">Exporter</button>${w ? '<button class="btn primary" data-action="new" data-e="enseignant">Ajouter un enseignant</button>' : ''}</div>
    ${table('ens', [
    { k: 'code', label: 'Code', r: (r) => `<span class="mono small">${r.code}</span>` },
    { k: 'nom', label: 'Nom', r: (r) => `<b>${esc(r.nom)}</b> ${esc(r.prenom)}` },
    { k: 'grade', label: 'Grade' }, { k: 'statut', label: 'Statut' }, { k: 'specialite', label: 'Spécialité' },
    { k: 'mods', label: 'Modules', n: 1, r: (r) => r.st.mods.length, sv: (r) => r.st.mods.length },
    { k: 'prev', label: 'Volume prévu', n: 1, r: (r) => fH(r.st.prev), sv: (r) => r.st.prev },
    { k: 'real', label: 'Réalisé', n: 1, r: (r) => fH(r.st.real), sv: (r) => r.st.real },
    { k: 'taux', label: 'Taux', n: 1, r: (r) => fP(r.st.taux, 0), sv: (r) => r.st.taux },
    { k: 'ret', label: 'Retard moyen', n: 1, r: (r) => (r.st.ret ? fN(r.st.ret, 0) + ' min' : '—'), sv: (r) => r.st.ret },
    { k: 'stg', label: 'Stagiaires', n: 1, r: (r) => r.st.stg, sv: (r) => r.st.stg },
    { k: 'activite', label: 'Activité', r: (r) => (r.activite === 'Actif' ? chip('ok', 'Actif') : chip('info', r.activite)) },
    { k: 'a', label: '', nosort: 1, r: (r) => actBtns('enseignant', r.id, w) },
  ], rows, { onRow: 'view-ens' })}`;
}
function modList() {
  const w = can('enseignants', 'w'); const f = APP.f;
  const rows = S.modules.filter((m) => inDept(ctxDept())(m) && match(f.mq, m.code, m.intitule, ensName(m.responsableId)) && (!f.mniv || m.niveau === f.mniv) && (!f.msem || m.semestre === f.msem))
    .map((m) => ({ ...m, total: Number(m.cm) + Number(m.td) + Number(m.tp) + Number(m.atelier) }));
  const av = Object.fromEntries(metrics(ctxDept()).det.modules.map((x) => [x.m.id, x]));
  return `<div class="filters">${fsearch('mq', 'Code, intitulé, responsable…')}${fsel('mniv', 'Niveau', S.ref.niveaux)}${fsel('msem', 'Semestre', S.ref.semestres)}<span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="modules">Exporter</button>${w ? '<button class="btn primary" data-action="new" data-e="module">Ajouter un module</button>' : ''}</div>
    ${table('mod', [
    { k: 'code', label: 'Code', r: (r) => `<span class="mono small">${r.code}</span>` }, { k: 'intitule', label: 'Intitulé' },
    { k: 'niveau', label: 'Niveau' }, { k: 'semestre', label: 'Sem.' }, { k: 'ue', label: 'UE' },
    { k: 'credits', label: 'Crédits', n: 1 }, { k: 'coef', label: 'Coef.', n: 1 }, { k: 'mode', label: 'Mode' },
    { k: 'cm', label: 'CM', n: 1, r: (r) => fN(r.cm, 1) }, { k: 'td', label: 'TD', n: 1, r: (r) => fN(r.td, 1) }, { k: 'tp', label: 'TP', n: 1, r: (r) => fN(r.tp, 1) }, { k: 'atelier', label: 'Atelier', n: 1, r: (r) => fN(r.atelier, 1) },
    { k: 'total', label: 'Total', n: 1, r: (r) => `<b>${fN(r.total, 1)}</b>` },
    { k: 'responsableId', label: 'Responsable', r: (r) => esc(ensName(r.responsableId)), sv: (r) => ensName(r.responsableId) },
    { k: 'av', label: 'Avancement', n: 1, r: (r) => (av[r.id] ? fP(av[r.id].av, 0) : '—'), sv: (r) => (av[r.id] ? av[r.id].av : null) },
    { k: 'actif', label: 'Actif', r: (r) => yn(r.actif) }, { k: 'mutualise', label: 'Mutualisé', r: (r) => esc(r.mutualise) },
    { k: 'a', label: '', nosort: 1, r: (r) => actBtns('module', r.id, w) },
  ], rows)}`;
}

/* ---------- 5. Étudiants ---------- */
VIEWS.etudiants = () => {
  const t = tabOf('etudiants', 'liste');
  const w = can('etudiants', 'w');
  const body = { liste: etuList, resultats: etuResults, promotion: etuPromotion, import: () => importPanel('progres') }[t]();
  return tabs('etudiants', [['liste', 'Liste'], ['resultats', 'Résultats annuels'], ['promotion', 'Promotion de niveau'], ...(w ? [['import', 'Import PROGRES']] : [])]) + body;
};
function etuRows(year) {
  const f = APP.f;
  return S.inscriptions.filter((x) => x.anneeId === year && inDept(ctxDept())(x)).map((x) => ({ ...x, e: byId(S.etudiants, x.etudiantId) })).filter((x) => x.e)
    .filter((x) => (!f.univ || x.niveau === f.univ) && (!f.ugrp || x.groupe === f.ugrp) && (!f.ust || x.statut === f.ust) && (!f.udec || x.decision === f.udec) && match(f.uq, x.e.matricule, x.e.nom, x.e.prenom))
    .map((x) => ({ ...x, id: x.e.id, insId: x.id, matricule: x.e.matricule, nom: x.e.nom, prenom: x.e.prenom, genre: x.e.genre }));
}
function etuList() {
  const year = APP.f.uyear || S.anneeCourante; const w = can('etudiants', 'w');
  const rows = etuRows(year);
  const yearOpts = S.annees.map((a) => a.id);
  return `<div class="filters"><label>Année<select id="f-uyear" data-f="uyear">${yearOpts.map((y) => `<option ${y === year ? 'selected' : ''}>${y}</option>`).join('')}</select></label>${fsearch('uq', 'Matricule, nom, prénom…')}${fsel('univ', 'Niveau', S.ref.niveaux)}${fsel('ugrp', 'Groupe', ['G1', 'G2', 'G3'])}${fsel('ust', 'Statut', S.ref.statutsPedagogiques)}${fsel('udec', 'Décision', S.ref.decisions, 'Toutes')}
    <span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="etudiants">Exporter</button>${w ? '<button class="btn primary" data-action="new" data-e="etudiant">Inscrire un étudiant</button>' : ''}</div>
    <p class="small muted">${fN(rows.length)} inscrits · ${fN(rows.filter((r) => r.genre === 'Féminin').length)} étudiantes · ${fN(rows.filter((r) => r.dettes > 0).length)} avec dettes</p>
    ${table('etu', [
    { k: 'matricule', label: 'Matricule', r: (r) => `<span class="mono small">${r.matricule}</span>` },
    { k: 'nom', label: 'Nom', r: (r) => `<b>${esc(r.nom)}</b> ${esc(r.prenom)}` }, { k: 'genre', label: 'Genre' },
    { k: 'niveau', label: 'Niveau' }, { k: 'groupe', label: 'Groupe' }, { k: 'statut', label: 'Statut pédagogique' },
    { k: 'decision', label: 'Décision', r: (r) => decChip(r.decision) }, { k: 'moyenne', label: 'Moyenne', n: 1, r: (r) => fN(r.moyenne, 2) },
    { k: 'dettes', label: 'Dettes', n: 1 }, { k: 'diplome', label: 'Diplômé' }, { k: 'mention', label: 'Mention' },
  ], rows, { onRow: 'view-etu' })}`;
}
function etuResults() {
  const year = APP.f.ryear || prevAnneeId() || S.anneeCourante;
  const ins = S.inscriptions.filter((x) => x.anneeId === year && inDept(ctxDept())(x));
  const nivs = S.ref.niveaux.filter((n) => ins.some((x) => x.niveau === n));
  const decs = S.ref.decisions.filter((d) => ins.some((x) => x.decision === d));
  const rows = nivs.map((n) => {
    const r = { id: n, niveau: n }; const sub = ins.filter((x) => x.niveau === n);
    decs.forEach((d) => { r[d] = sub.filter((x) => x.decision === d).length; });
    const ev = sub.filter((x) => !['Congé académique', 'En instance', 'RAS', 'Doublon'].includes(x.decision));
    r.total = sub.length; r.eval = ev.length; r.reuss = pct(ev.filter((x) => x.decision === 'Admis' || x.decision === 'Admis avec dette').length, ev.length);
    r.moy = avg(sub.filter((x) => x.moyenne != null), (x) => x.moyenne); r.dipl = sub.filter((x) => x.diplome === 'OUI').length;
    return r;
  });
  const mentions = ['Très bien', 'Bien', 'Assez bien', 'Passable'].map((mn) => ({ l: mn, v: ins.filter((x) => x.mention === mn).length }));
  return `<div class="filters"><label>Année<select id="f-ryear" data-f="ryear">${S.annees.map((a) => `<option ${a.id === year ? 'selected' : ''}>${a.id}</option>`).join('')}</select></label><span class="small muted" style="align-self:center">Réussite = (admis + admis avec dette) ÷ évalués, hors congés académiques, « En instance » et doublons</span><span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="resultats">Exporter</button></div>
    ${table('res', [
    { k: 'niveau', label: 'Niveau', r: (r) => `<b>${r.niveau}</b>` }, { k: 'total', label: 'Inscrits', n: 1 },
    ...decs.map((d) => ({ k: d, label: d, n: 1, r: (r) => (r[d] ? fN(r[d]) : '<span class="muted">0</span>') })),
    { k: 'eval', label: 'Évalués', n: 1 }, { k: 'reuss', label: 'Réussite', n: 1, r: (r) => `${fP(r.reuss)} ${stChip(kpiStatus({ sens: 'max', seuil: 10 }, r.reuss, S.settings.objectifReussite), true)}` },
    { k: 'moy', label: 'Moyenne', n: 1, r: (r) => fN(r.moy, 2) }, { k: 'dipl', label: 'Diplômés', n: 1 },
  ], rows, { nofoot: true, empty: 'Aucun résultat pour cette année.' })}
    <div class="grid g2"><div class="card">${cardH('Taux de réussite par niveau', `objectif ${fP(S.settings.objectifReussite, 0)}`)}${hbars(rows.map((r) => ({ l: r.niveau, v: r.reuss, target: S.settings.objectifReussite, cls: r.reuss >= S.settings.objectifReussite ? 'ok' : 'crit' })), { max: 100, fmt: (x) => fP(x, 0) })}</div>
    <div class="card">${cardH('Mentions des admis')}${hbars(mentions)}</div></div>`;
}
let PROMO = null;
function etuPromotion() {
  const ids = S.annees.map((a) => a.id);
  const src = APP.f.psrc || prevAnneeId() || ids[0];
  const tgt = ids[ids.indexOf(src) + 1];
  if (!tgt) return `<div class="filters"><label>Année source<select id="f-psrc" data-f="psrc">${ids.map((y) => `<option ${y === src ? 'selected' : ''}>${y}</option>`).join('')}</select></label></div><p class="note">L’année suivant ${esc(src)} n’existe pas encore. Préparez-la depuis Calendrier académique › Paramètres de l’année.</p>`;
  const plan = promotionPlan(src, tgt, ctxDept()); PROMO = { src, tgt, plan };
  const cnt = {}; plan.forEach((p) => { cnt[p.action] = (cnt[p.action] || 0) + 1; });
  const toCreate = plan.filter((p) => p.niveau && !p.deja);
  const ACT = { Passage: 'ok', Réinscription: 'acc', Redoublement: 'warn', Réintégration: 'acc', Diplômé: 'ok', Sortie: 'crit', Ignorer: 'line', 'À traiter': 'serious' };
  return `<div class="filters"><label>Année source<select id="f-psrc" data-f="psrc">${ids.slice(0, -1).map((y) => `<option ${y === src ? 'selected' : ''}>${y}</option>`).join('')}</select></label><span class="small muted" style="align-self:center">vers ${esc(tgt)} · ${esc(deptLabel(ctxDept()))}</span>
    <span style="margin-left:auto"></span>${can('etudiants', 'w') ? `<button class="btn primary" data-action="promo-apply" ${toCreate.length ? '' : 'disabled'}>Générer ${toCreate.length} inscription(s) en ${esc(tgt)}</button>` : ''}</div>
    <div class="tiles">${Object.entries(cnt).map(([a, n]) => `<div class="tile"><div class="tile-lbl">${chip(ACT[a] || 'info', a)}</div><div class="tile-val">${n}</div></div>`).join('')}</div>
    ${toCreate.length === 0 ? `<p class="note">Toutes les inscriptions proposées existent déjà en ${esc(tgt)} : la promotion a été appliquée. Le tableau sert de contrôle.</p>` : ''}
    ${table('promo', [
    { k: 'mat', label: 'Matricule', r: (r) => `<span class="mono small">${esc(r.e?.matricule)}</span>`, sv: (r) => r.e?.matricule },
    { k: 'nom', label: 'Étudiant', r: (r) => `${esc(r.e?.nom)} ${esc(r.e?.prenom)}`, sv: (r) => r.e?.nom },
    { k: 'niv', label: `Niveau ${src}`, r: (r) => r.ins.niveau, sv: (r) => r.ins.niveau },
    { k: 'dec', label: 'Décision', r: (r) => decChip(r.ins.decision), sv: (r) => r.ins.decision },
    { k: 'action', label: 'Proposition', r: (r) => chip(ACT[r.action] || 'info', r.action) },
    { k: 'niveau', label: `Niveau ${tgt}`, r: (r) => esc(r.niveau || '—') },
    { k: 'dettes', label: 'Dettes', n: 1 },
    { k: 'note', label: 'Remarque', r: (r) => `<span class="small">${esc(r.note)}</span>` },
  ], plan.map((p, i) => ({ id: i, ...p })))}`;
}

/* ---------- 6. Stages et entreprises ---------- */
VIEWS.stages = () => {
  const t = tabOf('stages', 'suivi');
  return tabs('stages', [['suivi', 'Suivi des stages'], ['entreprises', 'Entreprises partenaires'], ['conventions', 'Conventions']]) + ({ suivi: stgList, entreprises: entList, conventions: convList }[t]());
};
function stgList() {
  const w = can('stages', 'w'); const f = APP.f; const a = annee(); const m = metrics(ctxDept());
  const dur = (t) => ({ 'Initiation': a.stageInitiation, 'Immersion': a.stageImmersion, 'Fin de cycle': a.stageFinCycle }[t]);
  const rows = S.stages.filter((s) => s.anneeId === (f.gyear || S.anneeCourante) && inDept(ctxDept())(s)).map((s) => {
    const e = byId(S.etudiants, s.etudiantId); const ent = byId(S.entreprises, s.entrepriseId);
    const sem = s.debut && s.fin ? Math.round(D.diff(s.fin, s.debut) / 7) : null;
    return { ...s, nom: e ? `${e.nom} ${e.prenom}` : '—', mat: e?.matricule, ent: ent?.raison || '', sem, conforme: sem == null || sem === dur(s.type) };
  }).filter((s) => (!f.gniv || s.niveau === f.gniv) && (!f.gst || s.statut === f.gst) && (!f.gtyp || s.type === f.gtyp) && match(f.gq, s.nom, s.mat, s.ent));
  const v = m.v;
  return `<div class="tiles"><div class="tile"><div class="tile-lbl">Étudiants concernés</div><div class="tile-val">${fN(v.STG_CONC)}</div></div><div class="tile"><div class="tile-lbl">Placés (entreprise + convention)</div><div class="tile-val">${fN(v.STG_PLAC)}</div></div>
    ${tile(kpiTable(ctxDept()).find((k) => k.def.code === 'STG_TAUX'))}<div class="tile ${v.STG_DUREE ? 'st-warn' : 'st-ok'}"><div class="tile-lbl">Durées non conformes</div><div class="tile-val">${fN(v.STG_DUREE)}</div></div></div>
    <div class="filters"><label>Année<select id="f-gyear" data-f="gyear">${S.annees.map((y) => `<option ${y.id === (f.gyear || S.anneeCourante) ? 'selected' : ''}>${y.id}</option>`).join('')}</select></label>${fsearch('gq', 'Étudiant, matricule, entreprise…')}${fsel('gniv', 'Niveau', S.ref.niveaux)}${fsel('gtyp', 'Type', S.ref.typesStage)}${fsel('gst', 'Statut', S.ref.statutsStage)}
    <span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="stages">Exporter</button>${w ? '<button class="btn primary" data-action="new" data-e="stage">Ajouter un stage</button>' : ''}</div>
    ${table('stg', [
    { k: 'nom', label: 'Étudiant', r: (r) => `<b>${esc(r.nom)}</b><div class="small muted mono">${esc(r.mat)}</div>` },
    { k: 'niveau', label: 'Niveau' }, { k: 'type', label: 'Type' },
    { k: 'ent', label: 'Entreprise', r: (r) => esc(r.ent || '—') },
    { k: 'statut', label: 'Statut', r: (r) => stgChip(r.statut) },
    { k: 'debut', label: 'Début', r: (r) => `<span class="mono">${D.fr(r.debut)}</span>`, cls: 'nowrap' },
    { k: 'sem', label: 'Durée', n: 1, r: (r) => (r.sem == null ? '—' : `${r.sem} sem.${r.conforme ? '' : ' ' + chip('warn', 'non conforme', '!')}`) },
    { k: 'convention', label: 'Convention', r: (r) => yn(r.convention) },
    { k: 'encadreurId', label: 'Encadreur ISTA', r: (r) => (r.encadreurId ? esc(ensName(r.encadreurId)) : '<span class="muted">à désigner</span>'), sv: (r) => ensName(r.encadreurId) },
    { k: 'rapport', label: 'Rapport', r: (r) => esc(r.rapport) }, { k: 'soutenance', label: 'Soutenance', r: (r) => esc(r.soutenance) },
    { k: 'note', label: 'Note', n: 1, r: (r) => fN(r.note, 2) },
    { k: 'a', label: '', nosort: 1, r: (r) => actBtns('stage', r.id, w) },
  ], rows)}`;
}
function entStats(e) {
  const st = S.stages.filter((s) => s.entrepriseId === e.id);
  const last = st.slice().sort((a, b) => (b.debut || '').localeCompare(a.debut || ''))[0];
  return { total: st.length, enCours: st.filter((s) => s.anneeId === S.anneeCourante).length, last, lastYear: last ? last.anneeId : '' };
}
const convState = (e) => (e.convention !== 'Signée' ? ['info', 'Non signée', '·'] : e.dateExpiration < asOf() ? ['crit', 'Expirée', '✕'] : D.diff(e.dateExpiration, asOf()) <= 90 ? ['warn', 'Expire bientôt', '!'] : ['ok', 'Active', '✓']);
function entList() {
  const w = can('stages', 'w'); const f = APP.f;
  const rows = S.entreprises.filter((e) => match(f.nq, e.raison, e.secteur, e.wilaya, e.code) && (!f.nsec || e.secteur === f.nsec) && (!f.nst || e.statut === f.nst)).map((e) => ({ ...e, st: entStats(e) }));
  return `<div class="filters">${fsearch('nq', 'Raison sociale, secteur, wilaya…')}${fsel('nsec', 'Secteur', S.ref.secteurs)}${fsel('nst', 'Statut', S.ref.statutsEntreprise)}<span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="entreprises">Exporter</button>${w ? '<button class="btn primary" data-action="new" data-e="entreprise">Ajouter une entreprise</button>' : ''}</div>
    ${table('ent', [
    { k: 'code', label: 'Code', r: (r) => `<span class="mono small">${r.code}</span>` }, { k: 'raison', label: 'Raison sociale', r: (r) => `<b>${esc(r.raison)}</b>` },
    { k: 'secteur', label: 'Secteur' }, { k: 'statut', label: 'Statut' }, { k: 'wilaya', label: 'Wilaya' },
    { k: 'conv', label: 'Convention', r: (r) => { const c = convState(r); return chip(c[0], c[1], c[2]); }, sv: (r) => r.dateExpiration },
    { k: 'dateExpiration', label: 'Expiration', r: (r) => `<span class="mono">${D.fr(r.dateExpiration)}</span>`, cls: 'nowrap' },
    { k: 'tot', label: 'Stagiaires accueillis', n: 1, r: (r) => r.st.total, sv: (r) => r.st.total },
    { k: 'enc', label: `En ${S.anneeCourante}`, n: 1, r: (r) => r.st.enCours, sv: (r) => r.st.enCours },
    { k: 'last', label: 'Dernier accueil', r: (r) => esc(r.st.lastYear || '—') },
    { k: 'satisfaction', label: 'Satisfaction' }, { k: 'strategique', label: 'Stratégique', r: (r) => yn(r.strategique) },
    { k: 'a', label: '', nosort: 1, r: (r) => actBtns('entreprise', r.id, w) },
  ], rows, { onRow: 'view-ent' })}`;
}
function convList() {
  const d = asOf();
  const rows = S.entreprises.map((e) => ({ ...e, jr: e.dateExpiration ? D.diff(e.dateExpiration, d) : null })).sort((a, b) => (a.jr == null) - (b.jr == null) || a.jr - b.jr);
  return `<div class="card">${cardH('Échéancier des conventions', 'triées par date d’expiration')}<div class="list">${rows.map((e) => { const c = convState(e); return `<div class="li">${chip(c[0], c[1], c[2])}<div class="grow"><div class="t">${esc(e.raison)}</div><div class="s">${esc(e.secteur)} · ${esc(e.wilaya)}${e.dateSignature ? ` · signée le ${D.fr(e.dateSignature)}` : ''}</div></div><span class="mono small">${e.jr == null ? '—' : e.jr < 0 ? `expirée depuis ${-e.jr} j` : `expire dans ${e.jr} j`}</span></div>`; }).join('')}</div></div>`;
}

/* ---------- 7. Échéances ---------- */
VIEWS.echeances = () => {
  const t = tabOf('echeances', 'liste'); const w = can('echeances', 'w');
  const list = S.echeances.filter((e) => e.anneeId === S.anneeCourante && inDept(ctxDept())(e)).map((e) => ({ ...e, ...echStatus(e) }));
  const head = `<div class="filters"><span class="small muted" style="align-self:center">Statut et jours restants calculés à la date d’analyse · seuil « Urgent » : ${S.settings.seuilUrgentJours} jours</span><span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="echeances">Exporter</button>${w ? '<button class="btn primary" data-action="new" data-e="echeance">Ajouter une échéance</button>' : ''}</div>`;
  const doneBtn = (e) => (w && e.statut !== 'Terminé' ? `<button class="btn sm" data-action="ech-done" data-id="${e.id}">Marquer réalisée</button>` : '');
  if (t === 'kanban') {
    const cols = ['En retard', 'Urgent', 'À faire', 'Terminé'];
    return tabs('echeances', [['liste', 'Liste'], ['kanban', 'Kanban']]) + head + `<div class="kanban">${cols.map((c) => { const it = list.filter((e) => e.statut === c).sort((a, b) => a.limite.localeCompare(b.limite)); return `<div class="col"><h3>${echChip(c)}<span class="mono muted">${it.length}</span></h3>${it.map((e) => `<div class="kcard"><div class="t">${esc(e.activite)}</div><div class="small muted">${esc(e.responsable)} · priorité ${esc(e.priorite)}</div><div class="small"><span class="mono">${D.fr(e.limite)}</span> · ${e.statut === 'Terminé' ? `réalisée le ${D.fr(e.realiseLe)}` : e.jr < 0 ? `${-e.jr} j de retard` : `J−${e.jr}`}</div>${doneBtn(e) ? `<div>${doneBtn(e)}</div>` : ''}</div>`).join('') || '<p class="empty small">Vide</p>'}</div>`; }).join('')}</div>`;
  }
  return tabs('echeances', [['liste', 'Liste'], ['kanban', 'Kanban']]) + head + table('ech', [
    { k: 'activite', label: 'Activité', r: (r) => `<b>${esc(r.activite)}</b>` }, { k: 'responsable', label: 'Responsable' },
    { k: 'debut', label: 'Début', r: (r) => `<span class="mono">${D.fr(r.debut)}</span>`, cls: 'nowrap' },
    { k: 'limite', label: 'Date limite', r: (r) => `<span class="mono">${D.fr(r.limite)}</span>`, cls: 'nowrap' },
    { k: 'realiseLe', label: 'Réalisée le', r: (r) => `<span class="mono">${D.fr(r.realiseLe)}</span>`, cls: 'nowrap' },
    { k: 'statut', label: 'Statut', r: (r) => echChip(r.statut), sv: (r) => ({ 'En retard': 0, 'Urgent': 1, 'À faire': 2, 'Terminé': 3 })[r.statut] },
    { k: 'priorite', label: 'Priorité', sv: (r) => S.ref.priorites.indexOf(r.priorite) },
    { k: 'jr', label: 'Jours restants', n: 1, r: (r) => (r.statut === 'Terminé' ? '—' : fN(r.jr)) },
    { k: 'a', label: '', nosort: 1, r: (r) => actBtns('echeance', r.id, w, doneBtn(r)) },
  ], list.sort((a, b) => a.limite.localeCompare(b.limite)));
};

/* ---------- 8. KPI et alertes ---------- */
VIEWS.kpi = () => {
  const t = tabOf('kpi', 'indicateurs');
  return tabs('kpi', [['indicateurs', 'Indicateurs'], ['alertes', 'Alertes'], ['regles', 'Règles d’alerte'], ['definitions', 'Définitions et objectifs']]) + ({ indicateurs: kpiView, alertes: alertView, regles: rulesView, definitions: defsView }[t]());
};
function kpiView() {
  const kt = kpiTable(ctxDept()); const cats = [...new Set(kt.map((k) => k.def.cat))];
  const f = APP.f.kst;
  const cnt = { ok: 0, warn: 0, crit: 0, info: 0 }; kt.forEach((k) => cnt[k.st]++);
  S.kpiComments = S.kpiComments || {};
  const w = can('kpi', 'w');
  return `<div class="filters">${fsel('kst', 'Statut', [['crit', 'Critique'], ['warn', 'Attention'], ['ok', 'Conforme'], ['info', 'Suivi']])}<span class="small muted" style="align-self:center">${cnt.crit} critiques · ${cnt.warn} en attention · ${cnt.ok} conformes · ${cnt.info} en suivi · ${esc(deptLabel(ctxDept()))} · tendance = variation sur 7 jours</span><span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="kpi">Exporter</button></div>
    ${cats.map((c) => { const it = kt.filter((k) => k.def.cat === c && (!f || k.st === f)); if (!it.length) return ''; return `<div class="card" style="padding:0">${`<div style="padding:12px 16px 0">${cardH(esc(c))}</div>`}<div class="tbl-wrap" style="border:0;border-top:1px solid var(--line);border-radius:0 0 8px 8px"><table class="tbl kpi-t"><colgroup><col style="width:30%"><col style="width:11%"><col style="width:11%"><col style="width:10%"><col style="width:9%"><col style="width:11%"><col style="width:18%"></colgroup><thead><tr><th>Indicateur</th><th class="n">Valeur</th><th class="n">Objectif</th><th class="n">Écart</th><th class="n">Tendance</th><th>Statut</th><th>Commentaire</th></tr></thead><tbody>
      ${it.map((k) => { const key = ctxDept() + '|' + k.def.code; return `<tr><td data-tip="${esc(k.def.formule)}">${esc(k.def.libelle)}<div class="small muted mono">${k.def.code}</div></td><td class="n"><b>${fK(k.def, k.val)}</b></td><td class="n">${k.def.sens === 'info' ? '—' : (k.def.sens === 'min' ? '≤ ' : '≥ ') + fK(k.def, k.obj)}</td><td class="n">${k.ecart == null ? '—' : (k.ecart > 0 ? '+' : '') + fK(k.def, k.ecart)}</td><td class="n">${k.delta == null ? '—' : Math.abs(k.delta) < 0.05 ? '=' : (k.delta > 0 ? '▲ ' : '▼ ') + fN(Math.abs(k.delta), 1)}</td><td>${stChip(k.st)}</td><td style="min-width:200px">${w ? `<input type="text" id="kc-${k.def.code}" data-change="kpi-comment" data-key="${esc(key)}" value="${esc(S.kpiComments[key] || '')}" placeholder="Ajouter un commentaire">` : esc(S.kpiComments[key] || '')}</td></tr>`; }).join('')}
      </tbody></table></div></div>`; }).join('')}`;
}
function alertView() {
  const dId = ctxDept(); const al = alerts(dId); const w = can('kpi', 'w');
  return `<p class="small muted">Alertes déclenchées pour ${esc(deptLabel(dId))} à la date du ${D.fr(asOf())}. Une alerte acquittée reste visible tant que sa condition est vraie.</p>
    ${table('al', [
    { k: 'g', label: 'Gravité', r: (r) => gravChip(r.r.gravite), sv: (r) => ['Critique', 'Haute', 'Normale', 'Faible'].indexOf(r.r.gravite) },
    { k: 'l', label: 'Alerte', r: (r) => `<b>${esc(r.r.libelle)}</b><div class="small muted">Règle ${r.r.code} · ${esc(S.kpiDefs.find((k) => k.code === r.r.kpi)?.libelle || 'Séances non réalisées pour absence d’enseignant')}</div>` },
    { k: 'val', label: 'Valeur', n: 1, r: (r) => fN(r.val, 1) }, { k: 's', label: 'Seuil', n: 1, r: (r) => `${r.r.op} ${fN(r.r.seuil)}` },
    { k: 'etat', label: 'État', r: (r) => chip(r.etat === 'Ouverte' ? 'serious' : r.etat === 'Acquittée' ? 'warn' : 'ok', r.etat) },
    { k: 'a', label: '', nosort: 1, r: (r) => (w ? `<span class="actions">${r.etat !== 'Acquittée' ? `<button class="icon-btn" data-action="alert-state" data-key="${esc(r.key)}" data-s="Acquittée">Acquitter</button>` : ''}${r.etat !== 'Traitée' ? `<button class="icon-btn" data-action="alert-state" data-key="${esc(r.key)}" data-s="Traitée">Marquer traitée</button>` : ''}${r.etat !== 'Ouverte' ? `<button class="icon-btn" data-action="alert-state" data-key="${esc(r.key)}" data-s="Ouverte">Rouvrir</button>` : ''}</span>` : '') },
  ], al.map((a) => ({ id: a.key, ...a })), { nofoot: true, empty: 'Aucune alerte déclenchée.' })}`;
}
function rulesView() {
  const w = can('kpi', 'w');
  const kOpts = S.kpiDefs.map((k) => [k.code, `${k.code} · ${k.libelle}`]).concat([['X_ABS_ENS', 'X_ABS_ENS · Séances non réalisées pour absence d’enseignant']]);
  return `<p class="small muted">Les cinq premières règles reprennent l’onglet « alertes » du classeur ; les suivantes sont des ajouts proposés.</p>${table('rules', [
    { k: 'actif', label: 'Active', nosort: 1, r: (r) => `<input type="checkbox" id="ra-${r.code}" data-change="rule" data-code="${r.code}" data-k="actif" ${r.actif ? 'checked' : ''} ${w ? '' : 'disabled'} aria-label="Activer la règle ${r.code}">` },
    { k: 'code', label: 'Code', r: (r) => `<span class="mono">${r.code}</span>` },
    { k: 'libelle', label: 'Libellé', r: (r) => `${esc(r.libelle)} ${r.source === 'ajout' ? chip('line', 'ajout') : ''}` },
    { k: 'kpi', label: 'Indicateur', r: (r) => `<span class="small">${esc(kOpts.find((o) => o[0] === r.kpi)?.[1] || r.kpi)}</span>` },
    { k: 'op', label: 'Condition', r: (r) => (w ? `<select id="ro-${r.code}" data-change="rule" data-code="${r.code}" data-k="op" style="width:auto"><option ${r.op === '>' ? 'selected' : ''}>&gt;</option><option ${r.op === '<' ? 'selected' : ''}>&lt;</option></select>` : esc(r.op)) },
    { k: 'seuil', label: 'Seuil', r: (r) => (w ? `<input type="number" id="rs-${r.code}" data-change="rule" data-code="${r.code}" data-k="seuil" value="${r.seuil}" style="width:90px">` : r.seuil) },
    { k: 'gravite', label: 'Gravité', r: (r) => (w ? `<select id="rg-${r.code}" data-change="rule" data-code="${r.code}" data-k="gravite" style="width:auto">${S.ref.priorites.map((p) => `<option ${p === r.gravite ? 'selected' : ''}>${p}</option>`).join('')}</select>` : gravChip(r.gravite)) },
  ], S.alertRules.map((r) => ({ id: r.code, ...r })), { nofoot: true })}`;
}
function defsView() {
  const w = can('kpi', 'w');
  return `<p class="small muted">Objectif : valeur visée. Tolérance : écart admis avant de passer de « Attention » à « Critique ». Les règles « à valider » sont déduites des valeurs du classeur et doivent être confirmées par le département.</p>${table('defs', [
    { k: 'code', label: 'Code', r: (r) => `<span class="mono small">${r.code}</span>` }, { k: 'cat', label: 'Catégorie' }, { k: 'libelle', label: 'Indicateur' },
    { k: 'formule', label: 'Formule', r: (r) => `<span class="small">${esc(r.formule)}</span>` },
    { k: 'sens', label: 'Sens', r: (r) => ({ max: 'Plus haut = mieux', min: 'Plus bas = mieux', info: 'Suivi' })[r.sens] },
    { k: 'objectif', label: 'Objectif', r: (r) => (r.sens === 'info' ? '—' : typeof r.objectif === 'string' ? `<span class="small">${r.objectif === 'auto' ? 'théorique à date' : 'paramètre ' + esc(r.objectif.slice(6))}</span>` : w ? `<input type="number" id="ko-${r.code}" data-change="kdef" data-code="${r.code}" data-k="objectif" value="${r.objectif}" style="width:80px">` : r.objectif) },
    { k: 'seuil', label: 'Tolérance', r: (r) => (r.sens === 'info' ? '—' : w ? `<input type="number" id="kt-${r.code}" data-change="kdef" data-code="${r.code}" data-k="seuil" value="${r.seuil}" style="width:80px">` : r.seuil) },
    { k: 'unite', label: 'Unité' },
    { k: 'regle', label: 'Règle', r: (r) => (r.regle === 'confirmée' ? chip('ok', 'confirmée', '✓') : chip('warn', 'à valider', '?')) },
  ], S.kpiDefs.map((k) => ({ id: k.code, ...k })), { limit: 100 })}`;
}

/* ---------- 9. Rapports et exports ---------- */
const EXPORTS = {
  seances: ['Séances', () => [[
    { label: 'Date', k: 'date' }, { label: 'Heure prévue', k: 'heurePrevue' }, { label: 'Module', k: 'moduleId' }, { label: 'Intitulé', csv: (r) => byId(S.modules, r.moduleId)?.intitule }, { label: 'Enseignant', csv: (r) => ensName(r.enseignantId) },
    { label: 'Type', k: 'type' }, { label: 'Mode', k: 'mode' }, { label: 'Récupération', k: 'recuperation' }, { label: 'Niveau', k: 'niveau' }, { label: 'Groupe', k: 'groupe' }, { label: 'Salle', k: 'salle' },
    { label: 'Début réel', k: 'debutReel' }, { label: 'Fin réelle', k: 'finReel' }, { label: 'Statut', k: 'statut' }, { label: 'Motif', k: 'motif' }, { label: 'Retard (min)', csv: (r) => retard(r) },
    { label: 'Heures', csv: (r) => String(r.heures).replace('.', ',') }, { label: 'Chapitre', k: 'chapitre' }, { label: 'Avancement (%)', k: 'avancement' }, { label: 'Effectif', k: 'effectif' }, { label: 'Absents', k: 'absents' }, { label: 'Source', k: 'source' },
  ], S.seances.filter((s) => s.anneeId === S.anneeCourante && inDept(ctxDept())(s))]],
  modules: ['Modules', () => [[{ label: 'Code', k: 'code' }, { label: 'Intitulé', k: 'intitule' }, { label: 'Niveau', k: 'niveau' }, { label: 'Semestre', k: 'semestre' }, { label: 'UE', k: 'ue' }, { label: 'Crédits', k: 'credits' }, { label: 'Coefficient', k: 'coef' }, { label: 'Mode', k: 'mode' }, { label: 'CM', k: 'cm' }, { label: 'TD', k: 'td' }, { label: 'TP', k: 'tp' }, { label: 'Atelier', k: 'atelier' }, { label: 'Total', csv: (r) => Number(r.cm) + Number(r.td) + Number(r.tp) + Number(r.atelier) }, { label: 'Responsable', csv: (r) => ensName(r.responsableId) }, { label: 'Actif', k: 'actif' }, { label: 'Mutualisé', k: 'mutualise' }], S.modules.filter(inDept(ctxDept()))]],
  enseignants: ['Enseignants', () => [[{ label: 'Code', k: 'code' }, { label: 'Nom', k: 'nom' }, { label: 'Prénom', k: 'prenom' }, { label: 'Grade', k: 'grade' }, { label: 'Statut', k: 'statut' }, { label: 'Spécialité', k: 'specialite' }, { label: 'E-mail', k: 'email' }, { label: 'Volume prévu', csv: (r) => ensStats(r).prev }, { label: 'Volume réalisé', csv: (r) => ensStats(r).real }, { label: 'Stagiaires encadrés', csv: (r) => ensStats(r).stg }, { label: 'Activité', k: 'activite' }], S.enseignants.filter(inDept(ctxDept()))]],
  etudiants: ['Étudiants', () => [[{ label: 'Matricule', k: 'matricule' }, { label: 'Nom', k: 'nom' }, { label: 'Prénom', k: 'prenom' }, { label: 'Genre', k: 'genre' }, { label: 'Niveau', k: 'niveau' }, { label: 'Groupe', k: 'groupe' }, { label: 'Statut', k: 'statut' }, { label: 'Décision', k: 'decision' }, { label: 'Moyenne', k: 'moyenne' }, { label: 'Dettes', k: 'dettes' }, { label: 'Diplômé', k: 'diplome' }, { label: 'Mention', k: 'mention' }], etuRows(APP.f.uyear || S.anneeCourante)]],
  resultats: ['Résultats annuels', () => [[{ label: 'Année', k: 'anneeId' }, { label: 'Matricule', k: 'matricule' }, { label: 'Nom', k: 'nom' }, { label: 'Prénom', k: 'prenom' }, { label: 'Niveau', k: 'niveau' }, { label: 'Décision', k: 'decision' }, { label: 'Moyenne', k: 'moyenne' }, { label: 'Dettes', k: 'dettes' }, { label: 'Diplômé', k: 'diplome' }, { label: 'Mention', k: 'mention' }], etuRows(APP.f.ryear || prevAnneeId())]],
  stages: ['Stages', () => [[{ label: 'Matricule', csv: (r) => byId(S.etudiants, r.etudiantId)?.matricule }, { label: 'Étudiant', csv: (r) => etuName(r.etudiantId) }, { label: 'Année', k: 'anneeId' }, { label: 'Niveau', k: 'niveau' }, { label: 'Type', k: 'type' }, { label: 'Entreprise', csv: (r) => byId(S.entreprises, r.entrepriseId)?.raison }, { label: 'Statut', k: 'statut' }, { label: 'Début', k: 'debut' }, { label: 'Fin', k: 'fin' }, { label: 'Convention', k: 'convention' }, { label: 'Encadreur ISTA', csv: (r) => (r.encadreurId ? ensName(r.encadreurId) : '') }, { label: 'Encadreur entreprise', k: 'encadreurEntreprise' }, { label: 'Rapport', k: 'rapport' }, { label: 'Soutenance', k: 'soutenance' }, { label: 'Note', k: 'note' }, { label: 'Validation', k: 'validation' }], S.stages.filter(inDept(ctxDept()))]],
  entreprises: ['Entreprises partenaires', () => [[{ label: 'Code', k: 'code' }, { label: 'Raison sociale', k: 'raison' }, { label: 'Secteur', k: 'secteur' }, { label: 'Statut', k: 'statut' }, { label: 'Commune', k: 'commune' }, { label: 'Wilaya', k: 'wilaya' }, { label: 'Responsable', k: 'responsable' }, { label: 'Convention', k: 'convention' }, { label: 'Signature', k: 'dateSignature' }, { label: 'Expiration', k: 'dateExpiration' }, { label: 'Stagiaires accueillis', csv: (r) => entStats(r).total }, { label: 'Satisfaction', k: 'satisfaction' }, { label: 'Stratégique', k: 'strategique' }, { label: 'Statut partenaire', k: 'statutPartenaire' }], S.entreprises]],
  echeances: ['Échéances', () => [[{ label: 'Activité', k: 'activite' }, { label: 'Responsable', k: 'responsable' }, { label: 'Début', k: 'debut' }, { label: 'Date limite', k: 'limite' }, { label: 'Réalisée le', k: 'realiseLe' }, { label: 'Statut', csv: (r) => echStatus(r).statut }, { label: 'Priorité', k: 'priorite' }, { label: 'Jours restants', csv: (r) => echStatus(r).jr }], S.echeances.filter((e) => e.anneeId === S.anneeCourante && inDept(ctxDept())(e))]],
  kpi: ['KPI', () => [[{ label: 'Code', csv: (r) => r.def.code }, { label: 'Catégorie', csv: (r) => r.def.cat }, { label: 'Indicateur', csv: (r) => r.def.libelle }, { label: 'Valeur', csv: (r) => (r.val == null ? '' : String(round(r.val, 2)).replace('.', ',')) }, { label: 'Unité', csv: (r) => r.def.unite }, { label: 'Objectif', csv: (r) => (r.obj == null ? '' : String(round(r.obj, 2)).replace('.', ',')) }, { label: 'Statut', csv: (r) => ST[r.st][2] }, { label: 'Règle', csv: (r) => r.def.regle }], kpiTable(ctxDept())]],
  semaines: ['Calendrier des semaines', () => [[{ label: 'Semaine', k: 'code' }, { label: 'Début', k: 'ws' }, { label: 'Fin', k: 'we' }, { label: 'Type', k: 'type' }, { label: 'Semestre', k: 'semestre' }, { label: 'Jours prévus', k: 'jp' }, { label: 'Jours perdus', k: 'jl' }, { label: 'Jours effectifs', k: 'je' }, { label: 'Heures prévues par niveau', csv: (r) => String(r.hPrev).replace('.', ',') }, { label: 'Évènements', csv: (r) => r.evs.map((e) => e.intitule).join(' | ') }], calendar().weeks]],
  audit: ['Journal d’audit', () => [[{ label: 'Date', k: 't' }, { label: 'Utilisateur', k: 'user' }, { label: 'Action', k: 'action' }, { label: 'Entité', k: 'entite' }, { label: 'Détail', k: 'detail' }], S.audit]],
};
VIEWS.rapports = () => {
  const card = (k, desc) => `<div class="kcard"><div class="t">${EXPORTS[k][0]}</div><div class="small muted">${desc}</div><div><button class="btn sm" data-action="export" data-x="${k}">Exporter en CSV (Excel)</button></div></div>`;
  return `<div class="grid g-wide"><div class="card">${cardH('Synthèse pour le conseil de département', esc(deptLabel(ctxDept())), `<button class="btn" data-action="copy" data-src="report-text">Copier le texte</button>`)}<div class="report" id="report-text">${synthese(ctxDept())}</div></div>
    <div class="card">${cardH('Exports', 'filtrés sur le département sélectionné')}<div class="grid" style="gap:10px">
    ${card('seances', 'Toutes les séances déclarées, avec retard calculé.')}${card('kpi', 'Valeur, objectif et statut des indicateurs.')}${card('modules', 'Maquette : volumes CM, TD, TP, atelier.')}${card('enseignants', 'Volumes prévus et réalisés par enseignant.')}${card('etudiants', 'Liste de l’année sélectionnée dans Étudiants.')}${card('resultats', 'Décisions annuelles de l’année précédente.')}${card('stages', 'Placement, conventions, encadrement.')}${card('entreprises', 'Partenaires et conventions.')}${card('echeances', 'Échéances et statuts calculés.')}${card('semaines', 'Calendrier de 52 semaines.')}${card('audit', 'Qui a modifié quoi, et quand.')}
    </div><p class="note" style="margin-top:12px">Dans la version de production, ces rapports sont aussi générés en PDF côté serveur, avec l’en-tête de l’institut.</p></div></div>`;
};
function synthese(dId) {
  const m = metrics(dId); const v = m.v; const al = alerts(dId, m);
  const risk = m.det.modules.filter((x) => x.risque).map((x) => `${x.m.code} (${fP(x.av, 0)})`);
  const nc = m.det.modules.filter((x) => x.nonCom).map((x) => x.m.code);
  const ech = m.det.echeances.filter((x) => x.statut === 'En retard').map((x) => x.e.activite);
  return `<p><b>${esc(deptLabel(dId))}</b> · situation au ${D.fr(m.d)}, semestre ${m.det.half.slice(1)} (avancement théorique ${fP(m.det.theo, 0)}).</p>
    <h3>Enseignements</h3><ul><li>${fN(v.ENS_PREV)} séances déclarées : ${fN(v.ENS_REAL)} réalisées (${fP(v.ENS_TAUX)}), ${fN(v.ENS_PART)} partielles, ${fN(v.ENS_NON)} non réalisées dont ${fN(v.X_ABS_ENS)} pour absence d’enseignant.</li>
    <li>${fH(v.VH_REAL)} réalisées pour ${fH(v.VH_PREV)} prévues à date (${fP(v.VH_TAUX)}) ; ${fP(v.VH_TAUX_AN)} du volume annuel.</li>
    <li>${fN(v.ENS_RECUP)} séances de récupération, taux de récupération ${fP(v.ENS_TRECUP, 0)}.</li>
    <li>Retard moyen ${fN(v.PON_RET, 1)} min ; ${fP(v.PON_TAUX)} des séances commencent en retard. Absences des étudiants : ${fP(v.ASS_TAUX)}.</li></ul>
    <h3>Programmes</h3><ul><li>Avancement moyen ${fP(v.PRG_AVG, 0)} pour ${fP(m.det.theo, 0)} attendus.</li><li>Modules à risque : ${risk.length ? esc(risk.join(', ')) : 'aucun'}.</li><li>Modules non commencés : ${nc.length ? esc(nc.join(', ')) : 'aucun'}.</li></ul>
    <h3>Étudiants et stages</h3><ul><li>Réussite ${prevAnneeId()} : ${fP(v.RES_REUSS)} (objectif ${fP(S.settings.objectifReussite, 0)}), ${fN(v.RES_DIPL)} diplômés.</li><li>Stages : ${fN(v.STG_PLAC)} étudiants placés sur ${fN(v.STG_CONC)} (${fP(v.STG_TAUX)}).</li></ul>
    <h3>Points d’attention</h3><ul>${al.slice(0, 6).map((a) => `<li>${esc(a.r.gravite)} : ${esc(a.r.libelle)} (valeur ${fN(a.val, 1)}).</li>`).join('') || '<li>Aucune alerte.</li>'}${ech.length ? `<li>Échéances en retard : ${esc(ech.join(' ; '))}.</li>` : ''}</ul>`;
}

/* ---------- 10. Administration ---------- */
VIEWS.admin = () => {
  const t = tabOf('admin', 'qualite');
  return tabs('admin', [['qualite', 'Qualité des données'], ['parametres', 'Paramètres de calcul'], ['referentiels', 'Référentiels'], ['utilisateurs', 'Utilisateurs et rôles'], ['imports', 'Imports'], ['audit', 'Journal d’audit']])
    + ({ qualite: admQuality, parametres: admSettings, referentiels: admRefs, utilisateurs: admUsers, imports: admImports, audit: admAudit }[t]());
};
function admQuality() {
  const ch = dataChecks();
  return `<div class="grid g-wide"><div class="card">${cardH('Contrôles automatiques', 'recalculés à chaque affichage')}<div class="list">${ch.map((c) => `<div class="li">${c.n ? gravChip(c.gravite) : chip('ok', 'OK', '✓')}<div class="grow"><div class="t">${esc(c.titre)} <span class="mono muted">· ${c.n}</span></div>${c.detail ? `<div class="s">${esc(c.detail)}</div>` : ''}${c.n ? `<div class="s">${c.items.slice(0, 4).map((x) => esc(x.date ? `${D.fr(x.date)} ${x.moduleId} (${x.avancement} %)` : x.raison || x.intitule || (x.etudiantId ? etuName(x.etudiantId) : x.id))).join(' · ')}${c.n > 4 ? ' …' : ''}</div>` : ''}</div></div>`).join('')}</div></div>
    <div class="card">${cardH('Incohérences du classeur corrigées', 'par construction dans l’application')}<div class="list">${CORRECTIONS.map(([t, d]) => `<div class="li">${chip('ok', 'corrigé', '✓')}<div class="grow"><div class="t">${esc(t)}</div><div class="s">${esc(d)}</div></div></div>`).join('')}</div></div></div>`;
}
const SETTING_FIELDS = [
  ['dateAnalyse', 'Date d’analyse (vide = aujourd’hui)', 'date'], ['heuresParSemaine', 'Heures par semaine d’enseignement', 'number'],
  ['methodeVolume', 'Méthode du volume prévu', 'select', [['classeur', '36 h par semaine et par niveau (classeur)'], ['maquette', 'Volumes des modules (maquette)']]],
  ['seuilUrgentJours', 'Seuil « Urgent » des échéances (jours)', 'number'], ['toleranceRetardMin', 'Tolérance de retard (minutes)', 'number'],
  ['margeRisqueModule', 'Marge avant « module à risque » (points)', 'number'], ['objectifReussite', 'Objectif de réussite (%)', 'number'],
  ['seuilAbsence', 'Seuil d’absence des étudiants (%)', 'number'], ['objectifSemainesEffectives', 'Objectif de semaines effectives par semestre', 'number'],
  ['heureMin', 'Première heure de cours', 'time'], ['heureMax', 'Dernière heure de début de cours', 'time'],
  ['evenementsCourtsIgnores', 'Un évènement d’un jour ne change pas le type de la semaine', 'check'],
];
function admSettings() {
  const w = can('admin', 'w') || currentUser().role === 'chef';
  return `<div class="grid g-wide"><div class="card">${cardH('Paramètres de calcul', 'appliqués immédiatement à tous les indicateurs')}<div class="form-grid">
    ${SETTING_FIELDS.map(([k, l, t, o]) => (t === 'check' ? `<label class="field check full"><input type="checkbox" id="set-${k}" data-change="setting" data-k="${k}" ${S.settings[k] ? 'checked' : ''} ${w ? '' : 'disabled'}> ${l}</label>`
    : t === 'select' ? `<label class="field span2"><span>${l}</span><select id="set-${k}" data-change="setting" data-k="${k}" ${w ? '' : 'disabled'}>${o.map(([v, lb]) => `<option value="${v}" ${S.settings[k] === v ? 'selected' : ''}>${lb}</option>`).join('')}</select></label>`
      : `<label class="field"><span>${l}</span><input type="${t}" id="set-${k}" data-change="setting" data-k="${k}" value="${esc(S.settings[k])}" ${w ? '' : 'disabled'}></label>`)).join('')}
    <div class="field full"><span>Stage exigé par niveau</span><div class="form-grid">${S.ref.niveaux.map((n) => `<label class="field"><span>${n}</span><select id="set-stage-${n}" data-change="stage-map" data-n="${n}" ${w ? '' : 'disabled'}><option value="">Aucun</option>${S.ref.typesStage.map((t) => `<option ${S.settings.stageParNiveau[n] === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`).join('')}</div><span class="hint">Correspondance niveau-stage à confirmer avec le département.</span></div>
    </div></div>
    <div class="card">${cardH('Règles de calcul', 'déduites des valeurs du classeur')}<div class="list">${REGLES.map((r) => `<div class="li">${r.statut === 'confirmée' ? chip('ok', 'confirmée', '✓') : chip('warn', 'à valider', '?')}<div class="grow"><div class="t"><span class="mono small">${r.id}</span> ${esc(r.titre)}</div><div class="s">${esc(r.texte)}</div></div></div>`).join('')}</div></div></div>`;
}
function admRefs() {
  const w = can('admin', 'w');
  const lists = [['priorites', 'Priorités'], ['pilotes', 'Pilotes'], ['niveaux', 'Niveaux'], ['semestres', 'Semestres'], ['typesSeance', 'Types de séance'], ['motifs', 'Motifs de séance non réalisée'], ['grades', 'Grades'], ['statutsEnseignant', 'Statut enseignant'], ['statutsActivite', 'Statut d’activité'], ['modesEnseignement', 'Mode d’enseignement'], ['secteurs', 'Secteurs d’activité'], ['statutsEntreprise', 'Statut d’entreprise'], ['satisfaction', 'Satisfaction'], ['statutsPedagogiques', 'Statut pédagogique'], ['decisions', 'Décision annuelle'], ['statutsStage', 'Statut de stage (proposition)']];
  const colorOpts = Object.keys(S.ref.couleurs);
  return `<div class="grid g2"><div class="card">${cardH('Catégories d’évènements', 'priorité d’affichage : la plus haute donne son type à la semaine')}
    ${table('cats', [
    { k: 'nom', label: 'Catégorie', r: (r) => `${swatch(r.nom)}${esc(r.nom)} ${r.ajout ? chip('acc', 'ajoutée') : ''}` },
    { k: 'prio', label: 'Priorité', r: (r) => (w ? `<input type="number" id="cp-${r.i}" data-change="cat" data-i="${r.i}" data-k="prio" value="${r.prio}" style="width:80px">` : r.prio) },
    { k: 'couleur', label: 'Couleur', r: (r) => (w ? `<select id="cc-${r.i}" data-change="cat" data-i="${r.i}" data-k="couleur">${colorOpts.map((c) => `<option ${c === r.couleur ? 'selected' : ''}>${c}</option>`).join('')}</select>` : esc(r.couleur)) },
  ], S.ref.categories.map((c, i) => ({ id: i, i, ...c })), { nofoot: true })}</div>
    <div class="card">${cardH('Palette', 'codes hexadécimaux · « proposition » : absent du classeur')}
    ${table('pal', [
    { k: 'nom', label: 'Couleur', r: (r) => `<span class="sw" style="background:${r.hex}"></span>${esc(r.nom)} ${S.ref.couleursProposees.includes(r.nom) ? chip('warn', 'proposition') : ''}` },
    { k: 'hex', label: 'Code', r: (r) => (w ? `<input type="text" id="ph-${r.i}" data-change="palette" data-nom="${esc(r.nom)}" value="${r.hex}" style="width:110px;font-family:var(--f-data)">` : `<span class="mono">${r.hex}</span>`) },
  ], Object.entries(S.ref.couleurs).map(([nom, hex], i) => ({ id: i, i, nom, hex })), { nofoot: true })}
    <h3 style="font-size:13px;margin:16px 0 8px">Jours d’enseignement</h3><div style="display:flex;gap:12px;flex-wrap:wrap">${S.ref.jours.map((j, i) => `<label class="check"><input type="checkbox" id="jr-${i}" data-change="jour" data-i="${i}" ${j.ens ? 'checked' : ''} ${w ? '' : 'disabled'}> ${j.nom}</label>`).join('')}</div>
    <p class="hint small muted" style="margin-top:6px">Ce réglage alimente le calendrier, les jours effectifs et le volume prévu.</p></div></div>
    <div class="grid g2">${lists.map(([k, l]) => `<div class="card">${cardH(l, `${S.ref[k].length} valeurs`)}<div class="chips-edit">${S.ref[k].map((v, i) => `<span class="chip line">${esc(v)}${w ? `<button data-action="ref-del" data-list="${k}" data-i="${i}" aria-label="Retirer ${esc(v)}">×</button>` : ''}</span>`).join('')}</div>
      ${w ? `<div style="display:flex;gap:6px;margin-top:10px"><input type="text" id="ref-new-${k}" placeholder="Nouvelle valeur"><button class="btn sm" data-action="ref-add" data-list="${k}">Ajouter</button></div>` : ''}</div>`).join('')}</div>`;
}
function admUsers() {
  const w = can('admin', 'w'); const mods = NAV.flatMap(([, it]) => it);
  const lab = { r: 'Lecture', w: 'Écriture', own: 'Ses séances', '': '—' };
  return `<div class="card">${cardH('Utilisateurs', 'comptes de démonstration ; en production : authentification de l’université')}${table('usr', [
    { k: 'nom', label: 'Nom', r: (r) => `<b>${esc(r.nom)}</b>` },
    { k: 'role', label: 'Rôle', r: (r) => (w ? `<select id="ur-${r.id}" data-change="user" data-id="${r.id}" data-k="role">${Object.entries(ROLES).map(([k, x]) => `<option value="${k}" ${k === r.role ? 'selected' : ''}>${x.nom}</option>`).join('')}</select>` : esc(ROLES[r.role].nom)) },
    { k: 'deptId', label: 'Département', r: (r) => (w ? `<select id="ud-${r.id}" data-change="user" data-id="${r.id}" data-k="deptId"><option value="">Institut</option>${S.depts.map((d) => `<option ${d.id === r.deptId ? 'selected' : ''}>${d.id}</option>`).join('')}</select>` : esc(r.deptId || 'Institut')) },
    { k: 'enseignantId', label: 'Fiche enseignant', r: (r) => esc(r.enseignantId ? ensName(r.enseignantId) : '—') },
  ], S.users, { nofoot: true })}</div>
    <div class="card">${cardH('Droits par rôle')}<div class="tbl-wrap"><table class="tbl matrix"><thead><tr><th>Rôle</th>${mods.map(([, l]) => `<th class="n">${l}</th>`).join('')}</tr></thead><tbody>${Object.values(ROLES).map((r) => `<tr><td><b>${r.nom}</b></td>${mods.map(([id]) => `<td class="n small">${lab[r.perms[id] || '']}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}
function admImports() {
  return table('imp', [
    { k: 'date', label: 'Date', r: (r) => `<span class="mono">${D.fr(r.date)} ${r.date.slice(11, 16)}</span>` }, { k: 'source', label: 'Source' }, { k: 'utilisateur', label: 'Utilisateur' },
    { k: 'lus', label: 'Lues', n: 1 }, { k: 'crees', label: 'Créées', n: 1 }, { k: 'rejetes', label: 'Rejetées', n: 1 },
    { k: 'rapport', label: 'Rapport d’erreurs', nosort: 1, r: (r) => `<span class="small">${r.rapport.slice(0, 3).map((x) => `L${x.line} : ${esc(x.raison)}`).join('<br>')}${r.rapport.length > 3 ? '<br>…' : ''}</span>` },
  ], S.imports.slice().reverse(), { nofoot: false });
}
function admAudit() {
  const w = can('admin', 'w');
  return `<div class="filters">${fsearch('aq', 'Utilisateur, action, entité…')}<span style="margin-left:auto"></span><button class="btn" data-action="export" data-x="audit">Exporter</button>${w ? '<button class="btn danger" data-action="reset-demo">Réinitialiser les données de démonstration</button>' : ''}</div>`
    + table('aud', [{ k: 't', label: 'Date', r: (r) => `<span class="mono">${D.fr(r.t)} ${r.t.slice(11, 16)}</span>`, cls: 'nowrap' }, { k: 'user', label: 'Utilisateur' }, { k: 'action', label: 'Action' }, { k: 'entite', label: 'Entité' }, { k: 'detail', label: 'Détail', r: (r) => `<span class="small">${esc(r.detail)}</span>` }],
      S.audit.filter((a) => match(APP.f.aq, a.user, a.action, a.entite, a.detail)).map((a, i) => ({ id: i, ...a })));
}

/* =====================================================================
   FORMULAIRES D'ENTITÉS
   ===================================================================== */
const deptField = () => (ctxDept() === 'ALL' ? [{ k: 'deptId', label: 'Département', t: 'select', opts: S.depts.map((d) => [d.id, d.court]), req: true, empty: false }] : []);
const ENTITIES = {
  evenement: { ajout: 'Ajouter un évènement', list: () => S.events, perm: 'calendrier', nom: 'l’évènement', prefix: 'EV',
    fields: () => [{ k: 'intitule', label: 'Intitulé', req: true, span: 'span2' }, { k: 'categorie', label: 'Catégorie', t: 'select', opts: S.ref.categories.map((c) => c.nom), req: true },
      { k: 'debut', label: 'Début', t: 'date', req: true }, { k: 'fin', label: 'Fin', t: 'date', req: true }, { k: 'pilote', label: 'Pilote', t: 'select', opts: S.ref.pilotes },
      { k: 'priorite', label: 'Priorité', t: 'select', opts: S.ref.priorites }, { k: 'impact', label: 'Impact sur les enseignements', t: 'select', opts: ['Oui', 'Non'], empty: false },
      { k: 'recup', label: 'Récupération nécessaire', t: 'select', opts: ['Oui', 'Non'], empty: false }, { k: 'semestre', label: 'Semestre', t: 'select', opts: ['S1', 'S2', 'Hors semestre'] }],
    defaults: () => ({ anneeId: S.anneeCourante, impact: 'Non', recup: 'Non', priorite: 'Normale' }),
    validate: (v) => (v.fin < v.debut ? { errors: ['La date de fin précède la date de début.'] } : null),
    label: (r) => r.intitule },
  echeance: { ajout: 'Ajouter une échéance', list: () => S.echeances, perm: 'echeances', nom: 'l’échéance', prefix: 'ECH',
    fields: () => [...deptField(), { k: 'activite', label: 'Activité', req: true, span: 'span2' }, { k: 'responsable', label: 'Responsable', req: true }, { k: 'debut', label: 'Début', t: 'date' },
      { k: 'limite', label: 'Date limite', t: 'date', req: true }, { k: 'realiseLe', label: 'Réalisée le', t: 'date' }, { k: 'priorite', label: 'Priorité', t: 'select', opts: S.ref.priorites }],
    defaults: () => ({ anneeId: S.anneeCourante, deptId: editDept(), priorite: 'Normale' }), label: (r) => r.activite },
  enseignant: { ajout: 'Ajouter un enseignant', list: () => S.enseignants, perm: 'enseignants', nom: 'l’enseignant', prefix: 'ENS-',
    fields: () => [...deptField(), { k: 'code', label: 'Code', req: true }, { k: 'nom', label: 'Nom', req: true }, { k: 'prenom', label: 'Prénom', req: true }, { k: 'grade', label: 'Grade', t: 'select', opts: S.ref.grades },
      { k: 'statut', label: 'Statut', t: 'select', opts: S.ref.statutsEnseignant }, { k: 'specialite', label: 'Spécialité' }, { k: 'domaine', label: 'Domaine de compétence' },
      { k: 'email', label: 'E-mail', t: 'email' }, { k: 'telephone', label: 'Téléphone' }, { k: 'bureau', label: 'Bureau' }, { k: 'recrutement', label: 'Date de recrutement', t: 'date' },
      { k: 'encadreur', label: 'Encadreur de stage', t: 'select', opts: ['Oui', 'Non'], empty: false }, { k: 'activite', label: 'Statut d’activité', t: 'select', opts: S.ref.statutsActivite, empty: false },
      { k: 'observations', label: 'Observations', t: 'textarea', span: 'full' }],
    defaults: () => ({ deptId: editDept(), code: `ENS-${editDept()}-${String(S.enseignants.filter((e) => e.deptId === editDept()).length + 1).padStart(2, '0')}`, activite: 'Actif', encadreur: 'Oui', statut: 'Permanent' }),
    validate: (v, ex) => (S.enseignants.some((e) => e.code === v.code && e !== ex) ? { errors: ['Ce code est déjà utilisé.'] } : null),
    refs: (r) => S.seances.filter((s) => s.enseignantId === r.id).length + S.modules.filter((m) => m.responsableId === r.id).length,
    idFrom: (v) => v.code, label: (r) => `${r.prenom} ${r.nom}` },
  module: { ajout: 'Ajouter un module', list: () => S.modules, perm: 'enseignants', nom: 'le module', prefix: 'MOD',
    fields: () => [...deptField(), { k: 'code', label: 'Code', req: true }, { k: 'intitule', label: 'Intitulé', req: true, span: 'span2' }, { k: 'niveau', label: 'Année d’étude', t: 'select', opts: S.ref.niveaux, req: true },
      { k: 'semestre', label: 'Semestre', t: 'select', opts: S.ref.semestres, req: true }, { k: 'ue', label: 'UE' }, { k: 'credits', label: 'Crédits ECTS', t: 'number', min: 0 }, { k: 'coef', label: 'Coefficient', t: 'number', min: 0 },
      { k: 'mode', label: 'Mode d’enseignement', t: 'select', opts: S.ref.modesEnseignement }, { k: 'cm', label: 'Volume CM (h)', t: 'number', step: 0.5, min: 0 }, { k: 'td', label: 'Volume TD (h)', t: 'number', step: 0.5, min: 0 },
      { k: 'tp', label: 'Volume TP (h)', t: 'number', step: 0.5, min: 0 }, { k: 'atelier', label: 'Atelier (h)', t: 'number', step: 0.5, min: 0 },
      { k: 'responsableId', label: 'Enseignant responsable', t: 'select', opts: S.enseignants.filter((e) => inDept(ctxDept())(e)).map((e) => [e.id, `${e.nom} ${e.prenom}`]) },
      { k: 'actif', label: 'Module actif', t: 'select', opts: ['Oui', 'Non'], empty: false }, { k: 'mutualise', label: 'Module mutualisé', t: 'select', opts: ['Oui', 'Non'], empty: false },
      { k: 'observations', label: 'Observations', t: 'textarea', span: 'full' }],
    defaults: () => ({ deptId: editDept(), cm: 0, td: 0, tp: 0, atelier: 0, actif: 'Oui', mutualise: 'Non', mode: 'Présentiel' }),
    validate: (v, ex) => (S.modules.some((m) => m.code === v.code && m !== ex) ? { errors: ['Ce code est déjà utilisé.'] } : null),
    refs: (r) => S.seances.filter((s) => s.moduleId === r.id).length, idFrom: (v) => v.code, label: (r) => r.intitule },
  entreprise: { ajout: 'Ajouter une entreprise', list: () => S.entreprises, perm: 'stages', nom: 'l’entreprise', prefix: 'ENT-',
    fields: () => [{ k: 'raison', label: 'Raison sociale', req: true, span: 'span2' }, { k: 'secteur', label: 'Secteur', t: 'select', opts: S.ref.secteurs }, { k: 'domaine', label: 'Domaine' },
      { k: 'statut', label: 'Statut', t: 'select', opts: S.ref.statutsEntreprise }, { k: 'adresse', label: 'Adresse', span: 'span2' }, { k: 'commune', label: 'Commune' }, { k: 'wilaya', label: 'Wilaya' },
      { k: 'telephone', label: 'Téléphone' }, { k: 'email', label: 'E-mail', t: 'email' }, { k: 'site', label: 'Site web' }, { k: 'responsable', label: 'Responsable' }, { k: 'fonction', label: 'Fonction' },
      { k: 'contactRH', label: 'Contact RH' }, { k: 'encadreur', label: 'Encadreur principal' },
      { section: 'Convention' }, { k: 'convention', label: 'Convention', t: 'select', opts: ['Signée', 'Non signée', 'En cours de signature'] }, { k: 'dateSignature', label: 'Date de signature', t: 'date' }, { k: 'dateExpiration', label: 'Date d’expiration', t: 'date' },
      { section: 'Partenariat' }, { k: 'satisfaction', label: 'Satisfaction de l’entreprise', t: 'select', opts: S.ref.satisfaction }, { k: 'recrute', label: 'Recrute d’anciens diplômés', t: 'select', opts: ['Oui', 'Non'], empty: false },
      { k: 'nbRecrutes', label: 'Nombre recrutés', t: 'number', min: 0 }, { k: 'strategique', label: 'Partenaire stratégique', t: 'select', opts: ['Oui', 'Non'], empty: false },
      { k: 'statutPartenaire', label: 'Statut du partenaire', t: 'select', opts: ['Actif', 'Inactif'], empty: false }, { k: 'observations', label: 'Observations', t: 'textarea', span: 'full' }],
    defaults: () => ({ code: 'ENT-' + String(S.entreprises.length + 1).padStart(2, '0'), convention: 'Non signée', satisfaction: 'Non évaluée', recrute: 'Non', nbRecrutes: 0, strategique: 'Non', statutPartenaire: 'Actif' }),
    validate: (v) => (v.dateExpiration && v.dateSignature && v.dateExpiration < v.dateSignature ? { errors: ['La date d’expiration précède la signature.'] } : null),
    refs: (r) => S.stages.filter((s) => s.entrepriseId === r.id).length, idFrom: (v, d) => d.code, label: (r) => r.raison },
  stage: { ajout: 'Ajouter un stage', list: () => S.stages, perm: 'stages', nom: 'le stage', prefix: 'STG',
    fields: () => {
      const ins = S.inscriptions.filter((x) => x.anneeId === S.anneeCourante && inDept(ctxDept())(x));
      return [{ k: 'etudiantId', label: 'Étudiant', t: 'select', req: true, span: 'span2', opts: ins.map((x) => [x.etudiantId, `${etuName(x.etudiantId)} · ${x.niveau}`]).sort((a, b) => a[1].localeCompare(b[1])) },
        { k: 'type', label: 'Type de stage', t: 'select', opts: S.ref.typesStage, req: true }, { k: 'statut', label: 'Statut', t: 'select', opts: S.ref.statutsStage, empty: false },
        { k: 'entrepriseId', label: 'Entreprise d’accueil', t: 'select', opts: S.entreprises.map((e) => [e.id, e.raison]), span: 'span2' }, { k: 'convention', label: 'Convention signée', t: 'select', opts: ['Oui', 'Non'], empty: false },
        { k: 'debut', label: 'Début', t: 'date' }, { k: 'fin', label: 'Fin', t: 'date' },
        { k: 'encadreurId', label: 'Encadreur ISTA', t: 'select', opts: S.enseignants.filter((e) => e.encadreur === 'Oui' && inDept(ctxDept())(e)).map((e) => [e.id, `${e.nom} ${e.prenom}`]) },
        { k: 'encadreurEntreprise', label: 'Encadreur entreprise' }, { k: 'rapport', label: 'Rapport déposé', t: 'select', opts: ['Oui', 'Non'], empty: false }, { k: 'soutenance', label: 'Soutenance réalisée', t: 'select', opts: ['Oui', 'Non'], empty: false },
        { k: 'note', label: 'Note', t: 'number', min: 0, max: 20, step: 0.25 }, { k: 'validation', label: 'Validation', t: 'select', opts: ['Oui', 'Non'] }, { k: 'dateValidation', label: 'Date de validation', t: 'date' },
        { k: 'observation', label: 'Observation', t: 'textarea', span: 'full' }];
    },
    defaults: () => ({ anneeId: S.anneeCourante, statut: 'Non planifié', convention: 'Non', rapport: 'Non', soutenance: 'Non', numero: 1 }),
    validate: (v) => {
      const errors = []; const warnings = [];
      if (v.fin && v.debut && v.fin < v.debut) errors.push('La date de fin précède la date de début.');
      if (v.note !== '' && (v.note < 0 || v.note > 20)) errors.push('La note doit être comprise entre 0 et 20.');
      if ((v.statut === 'Placé' || v.statut === 'En cours') && !v.entrepriseId) errors.push('Un stage placé doit avoir une entreprise d’accueil.');
      if (v.entrepriseId && v.convention !== 'Oui') warnings.push('Sans convention signée, l’étudiant ne compte pas comme placé.');
      const a = annee(); const reg = { 'Initiation': a.stageInitiation, 'Immersion': a.stageImmersion, 'Fin de cycle': a.stageFinCycle }[v.type];
      if (v.debut && v.fin && Math.round(D.diff(v.fin, v.debut) / 7) !== reg) warnings.push(`Durée de ${Math.round(D.diff(v.fin, v.debut) / 7)} semaines pour une durée réglementaire de ${reg} semaines.`);
      return { errors, warnings };
    },
    before: (v) => { const ins = S.inscriptions.find((x) => x.etudiantId === v.etudiantId && x.anneeId === S.anneeCourante); if (ins) { v.niveau = ins.niveau; v.deptId = ins.deptId; } },
    label: (r) => etuName(r.etudiantId) },
  user: { ajout: 'Ajouter un utilisateur', list: () => S.users, perm: 'admin', nom: 'l’utilisateur', prefix: 'U', fields: () => [], label: (r) => r.nom },
};

function openEntityForm(type, id, preset) {
  if (type === 'seance') return openSeanceForm(id, preset);
  if (type === 'etudiant') return openEtudiantForm(id);
  const E = ENTITIES[type]; const ex = id ? byId(E.list(), id) : null;
  const values = ex ? { ...ex } : { ...E.defaults(), ...(preset || {}) };
  openForm({ title: ex ? `Modifier ${E.nom}` : E.ajout,
    fields: E.fields(), values, wide: true,
    onSubmit: (v, confirmed) => {
      const res = E.validate ? E.validate(v, ex) : null;
      if (res && ((res.errors && res.errors.length) || (res.warnings && res.warnings.length && !confirmed))) return res;
      if (E.before) E.before(v, ex);
      if (ex) { Object.assign(ex, v); commit('Modification', type, E.label(ex)); return { toast: 'Modifications enregistrées.' }; }
      const rec = Object.assign({}, E.defaults(), v);
      rec.id = E.idFrom ? E.idFrom(v, rec) : nextId(E.prefix);
      if (byId(E.list(), rec.id)) rec.id = nextId(E.prefix);
      E.list().push(rec); commit('Création', type, E.label(rec));
      return { toast: 'Ajouté.' };
    } });
}
function deleteEntity(type, id) {
  if (type === 'seance') { const s = byId(S.seances, id); return confirmBox(`Supprimer la séance du ${D.fr(s.date)} (${esc(s.moduleId)}, ${esc(s.groupe)}) ?`, () => { S.seances.splice(S.seances.indexOf(s), 1); commit('Suppression', 'seance', `${s.date} ${s.moduleId}`); toast('Séance supprimée.'); }, 'Supprimer'); }
  const E = ENTITIES[type]; const list = E.list(); const r = byId(list, id); if (!r) return;
  const n = E.refs ? E.refs(r) : 0;
  if (n) { openModal({ title: 'Suppression impossible', body: `<p>${n} enregistrement(s) font référence à ${esc(E.label(r))}. Pour préserver l’historique, passez-le plutôt en inactif.</p>`, foot: '<button class="btn primary" data-action="close">Compris</button>' }); return; }
  confirmBox(`Supprimer ${esc(E.label(r))} ?`, () => { list.splice(list.indexOf(r), 1); commit('Suppression', type, E.label(r)); toast('Supprimé.'); }, 'Supprimer');
}
function seanceFields(own) {
  const dId = ctxDept();
  return [{ section: 'Séance' },
    { k: 'enseignantId', label: 'Enseignant', t: 'select', req: true, dis: own, opts: S.enseignants.filter((e) => inDept(dId)(e)).map((e) => [e.id, `${e.nom} ${e.prenom}`]) },
    { k: 'moduleId', label: 'Module', t: 'select', req: true, span: 'span2', opts: S.modules.filter((m) => inDept(dId)(m) && m.actif === 'Oui' && (!own || m.responsableId === currentUser().enseignantId || S.seances.some((s) => s.moduleId === m.id && s.enseignantId === currentUser().enseignantId))).map((m) => [m.id, `${m.code} · ${m.intitule} (${m.niveau})`]) },
    { k: 'type', label: 'Type de séance', t: 'select', opts: S.ref.typesSeance, req: true }, { k: 'mode', label: 'Mode', t: 'select', opts: S.ref.modesSeance, empty: false },
    { k: 'recuperation', label: 'Séance de récupération', t: 'select', opts: ['Non', 'Oui'], empty: false },
    { k: 'date', label: 'Date', t: 'date', req: true }, { k: 'heurePrevue', label: 'Heure prévue', t: 'time', req: true }, { k: 'salle', label: 'Salle' },
    { k: 'groupe', label: 'Groupe', t: 'select', opts: ['Section', 'G1', 'G2', 'G3'], req: true },
    { section: 'Déroulement' },
    { k: 'statut', label: 'Statut', t: 'select', opts: S.ref.statutsSeance, req: true, empty: false }, { k: 'motif', label: 'Motif si partielle ou non réalisée', t: 'select', opts: S.ref.motifs },
    { k: 'debutReel', label: 'Début réel', t: 'time' }, { k: 'finReel', label: 'Fin réelle', t: 'time' },
    { k: 'heures', label: 'Heures réalisées', t: 'number', step: 0.05, min: 0, hint: 'Calculées à partir des horaires si laissées vides.' },
    { k: 'chapitre', label: 'Chapitre traité', span: 'span2' },
    { k: 'avancement', label: 'Avancement cumulé du module (%)', t: 'number', min: 0, max: 100, hint: 'Ne diminue jamais d’une séance à l’autre.' },
    { section: 'Présence' }, { k: 'effectif', label: 'Effectif total', t: 'number', min: 0 }, { k: 'absents', label: 'Nombre d’absents', t: 'number', min: 0 },
    { k: 'observations', label: 'Observations', t: 'textarea', span: 'full' }];
}
function openSeanceForm(id, preset) {
  const own = can('seances', 'own'); const ex = id ? byId(S.seances, id) : null;
  const values = ex ? { ...ex } : Object.assign({ enseignantId: own ? currentUser().enseignantId : '', mode: 'Présentielle', recuperation: 'Non', statut: 'Réalisée', date: asOf() > D.today() ? D.today() : asOf(), groupe: 'Section' }, preset || {});
  openForm({ title: ex ? 'Modifier la séance' : 'Déclarer une séance', fields: seanceFields(own), values, wide: true,
    intro: '<p class="small muted">Remplace le formulaire Google : les listes évitent les fautes de frappe et les contrôles s’appliquent avant l’enregistrement.</p>',
    onSubmit: (v, confirmed) => {
      if (own) v.enseignantId = currentUser().enseignantId;
      if ((v.heures === '' || v.heures == null) && v.debutReel && v.finReel && v.statut !== 'Non réalisée') v.heures = round((toMin(v.finReel) - toMin(v.debutReel)) / 60, 2);
      if (v.statut === 'Non réalisée') { v.heures = 0; }
      v.heures = v.heures === '' ? 0 : v.heures; v.effectif = v.effectif === '' ? 0 : v.effectif; v.absents = v.absents === '' ? 0 : v.absents;
      const res = validateSeance(v, ex && ex.id);
      if (res.errors.length || (res.warnings.length && !confirmed)) return res;
      const m = byId(S.modules, v.moduleId);
      Object.assign(v, { niveau: m.niveau, deptId: m.deptId, anneeId: S.anneeCourante });
      if (ex) { Object.assign(ex, v); commit('Modification', 'seance', `${v.date} ${v.moduleId} ${v.groupe}`); return { toast: 'Séance modifiée.' }; }
      S.seances.push(Object.assign(v, { id: nextId('SEA'), horodatage: D.now(), auteur: currentUser().nom, source: 'Saisie' }));
      commit('Création', 'seance', `${v.date} ${v.moduleId} ${v.groupe}`);
      return { toast: 'Séance déclarée.' };
    } });
}
const ETU_FIELDS = () => [{ section: 'Identité' }, { k: 'matricule', label: 'Matricule', req: true }, { k: 'nom', label: 'Nom', req: true }, { k: 'prenom', label: 'Prénom', req: true },
  { k: 'genre', label: 'Genre', t: 'select', opts: S.ref.genres }, { k: 'dateNaissance', label: 'Date de naissance', t: 'date' }, { k: 'lieuNaissance', label: 'Lieu de naissance' },
  { k: 'email', label: 'E-mail', t: 'email' }, { k: 'telephone', label: 'Téléphone' },
  { section: 'Inscription' }, ...deptField(), { k: 'niveau', label: 'Année d’étude', t: 'select', opts: S.ref.niveaux, req: true }, { k: 'groupe', label: 'Groupe', t: 'select', opts: ['G1', 'G2', 'G3'] },
  { k: 'statut', label: 'Statut pédagogique', t: 'select', opts: S.ref.statutsPedagogiques, empty: false }, { k: 'decision', label: 'Décision annuelle', t: 'select', opts: S.ref.decisions, empty: false },
  { k: 'moyenne', label: 'Moyenne annuelle', t: 'number', min: 0, max: 20, step: 0.01 }, { k: 'dettes', label: 'Nombre de dettes', t: 'number', min: 0 },
  { k: 'diplome', label: 'Diplômé', t: 'select', opts: S.ref.diplome, empty: false }, { k: 'mention', label: 'Mention', t: 'select', opts: ['Très bien', 'Bien', 'Assez bien', 'Passable'] },
  { k: 'situation', label: 'Situation' }, { k: 'observation', label: 'Observation', t: 'textarea', span: 'full' }];
function openEtudiantForm(id) {
  const year = APP.f.uyear || S.anneeCourante;
  const e = id ? byId(S.etudiants, id) : null; const ins = e ? S.inscriptions.find((x) => x.etudiantId === e.id && x.anneeId === year) : null;
  const values = e ? { ...e, ...(ins || {}), id: e.id } : { genre: 'Féminin', niveau: 'L1', groupe: 'G1', statut: 'Actif', decision: 'En instance', dettes: 0, diplome: 'Pas concerné', deptId: editDept() };
  openForm({ title: e ? `${esc(e.nom)} ${esc(e.prenom)} · inscription ${year}` : `Inscrire un étudiant en ${year}`, fields: ETU_FIELDS(), values, wide: true,
    onSubmit: (v) => {
      if (S.etudiants.some((x) => x.matricule === v.matricule && x !== e)) return { errors: ['Ce matricule existe déjà : un étudiant ne peut avoir qu’une fiche.'] };
      if (v.moyenne !== '' && (v.moyenne < 0 || v.moyenne > 20)) return { errors: ['La moyenne doit être comprise entre 0 et 20.'] };
      const idf = ['matricule', 'nom', 'prenom', 'genre', 'dateNaissance', 'lieuNaissance', 'email', 'telephone'];
      const insf = ['niveau', 'groupe', 'statut', 'decision', 'moyenne', 'dettes', 'diplome', 'mention', 'situation', 'observation'];
      const pickf = (keys) => Object.fromEntries(keys.map((k) => [k, v[k] === '' && (k === 'moyenne') ? null : v[k]]));
      if (e) {
        Object.assign(e, pickf(idf));
        if (ins) Object.assign(ins, pickf(insf)); else S.inscriptions.push({ id: nextId('INS'), etudiantId: e.id, anneeId: year, deptId: v.deptId || e.deptId, ...pickf(insf) });
        commit('Modification', 'etudiant', `${e.matricule} ${e.nom}`); return { toast: 'Fiche mise à jour.' };
      }
      const ne = { id: nextId('ETU'), deptId: v.deptId || editDept(), source: 'Saisie', ...pickf(idf) };
      S.etudiants.push(ne); S.inscriptions.push({ id: nextId('INS'), etudiantId: ne.id, anneeId: year, deptId: ne.deptId, ...pickf(insf) });
      commit('Création', 'etudiant', `${ne.matricule} ${ne.nom}`); return { toast: 'Étudiant inscrit.' };
    } });
}

/* Fiches (lecture) */
function viewEtudiant(id) {
  const e = byId(S.etudiants, id); if (!e) return;
  const ins = S.inscriptions.filter((x) => x.etudiantId === id).sort((a, b) => a.anneeId.localeCompare(b.anneeId));
  const st = S.stages.filter((s) => s.etudiantId === id);
  openModal({ title: `${esc(e.nom)} ${esc(e.prenom)}`, wide: true,
    body: `<dl class="dl"><dt>Matricule</dt><dd class="mono">${esc(e.matricule)}</dd><dt>Genre</dt><dd>${esc(e.genre)}</dd><dt>Naissance</dt><dd>${D.fr(e.dateNaissance)}${e.lieuNaissance ? ' à ' + esc(e.lieuNaissance) : ''}</dd><dt>Département</dt><dd>${esc(dept(e.deptId)?.nom || '')}</dd><dt>Source</dt><dd>${esc(e.source)}</dd></dl>
    <h3 style="font-size:14px">Parcours</h3>${table('fiche-ins', [{ k: 'anneeId', label: 'Année' }, { k: 'niveau', label: 'Niveau' }, { k: 'groupe', label: 'Groupe' }, { k: 'statut', label: 'Statut' }, { k: 'decision', label: 'Décision', r: (r) => decChip(r.decision) }, { k: 'moyenne', label: 'Moyenne', n: 1, r: (r) => fN(r.moyenne, 2) }, { k: 'dettes', label: 'Dettes', n: 1 }, { k: 'diplome', label: 'Diplômé' }, { k: 'observation', label: 'Observation' }], ins, { nofoot: true })}
    <h3 style="font-size:14px">Stages</h3>${table('fiche-stg', [{ k: 'anneeId', label: 'Année' }, { k: 'type', label: 'Type' }, { k: 'statut', label: 'Statut', r: (r) => stgChip(r.statut) }, { k: 'ent', label: 'Entreprise', r: (r) => esc(byId(S.entreprises, r.entrepriseId)?.raison || '—') }, { k: 'note', label: 'Note', n: 1, r: (r) => fN(r.note, 2) }], st, { nofoot: true, empty: 'Aucun stage.' })}`,
    foot: `${can('etudiants', 'w') ? `<button class="btn" data-action="edit" data-e="etudiant" data-id="${e.id}">Modifier</button>` : ''}<button class="btn primary" data-action="close">Fermer</button>` });
}
function viewEnseignant(id) {
  const e = byId(S.enseignants, id); if (!e) return; const st = ensStats(e);
  openModal({ title: `${esc(e.prenom)} ${esc(e.nom)}`, wide: true,
    body: `<div class="tiles"><div class="tile"><div class="tile-lbl">Volume prévu (modules responsables)</div><div class="tile-val">${fN(st.prev, 1)}<small>h</small></div></div><div class="tile"><div class="tile-lbl">Réalisé</div><div class="tile-val">${fN(st.real, 1)}<small>h</small></div></div><div class="tile"><div class="tile-lbl">Séances déclarées</div><div class="tile-val">${st.n}</div></div><div class="tile"><div class="tile-lbl">Stagiaires encadrés</div><div class="tile-val">${st.stg}</div></div></div>
    <dl class="dl"><dt>Code</dt><dd class="mono">${esc(e.code)}</dd><dt>Grade · statut</dt><dd>${esc(e.grade)} · ${esc(e.statut)}</dd><dt>Spécialité</dt><dd>${esc(e.specialite)}</dd><dt>Domaine</dt><dd>${esc(e.domaine)}</dd><dt>Contact</dt><dd>${esc(e.email)} · ${esc(e.telephone)} · bureau ${esc(e.bureau)}</dd><dt>Recrutement</dt><dd>${D.fr(e.recrutement)}</dd><dt>Activité</dt><dd>${esc(e.activite)}</dd></dl>
    <h3 style="font-size:14px">Modules dont il est responsable</h3><div class="list">${st.mods.map((m) => `<div class="li"><span class="mono small">${m.code}</span><div class="grow">${esc(m.intitule)} <span class="muted small">${m.niveau} · ${m.semestre}</span></div></div>`).join('') || '<p class="empty">Aucun.</p>'}</div>`,
    foot: `${can('enseignants', 'w') ? `<button class="btn" data-action="edit" data-e="enseignant" data-id="${e.id}">Modifier</button>` : ''}<button class="btn primary" data-action="close">Fermer</button>` });
}
function viewEntreprise(id) {
  const e = byId(S.entreprises, id); if (!e) return; const c = convState(e);
  const st = S.stages.filter((s) => s.entrepriseId === id);
  openModal({ title: esc(e.raison), wide: true,
    body: `<dl class="dl"><dt>Secteur · statut</dt><dd>${esc(e.secteur)} · ${esc(e.statut)}</dd><dt>Adresse</dt><dd>${esc(e.adresse)}, ${esc(e.commune)} (${esc(e.wilaya)})</dd><dt>Contact</dt><dd>${esc(e.responsable)}, ${esc(e.fonction)} · ${esc(e.telephone)} · ${esc(e.email)}</dd><dt>Convention</dt><dd>${chip(c[0], c[1], c[2])} ${e.dateSignature ? `signée le ${D.fr(e.dateSignature)}, expire le ${D.fr(e.dateExpiration)}` : ''}</dd><dt>Satisfaction</dt><dd>${esc(e.satisfaction)}</dd><dt>Recrutement de diplômés</dt><dd>${esc(e.recrute)}${e.nbRecrutes ? ` (${e.nbRecrutes})` : ''}</dd></dl>
    <h3 style="font-size:14px">Stagiaires accueillis</h3>${table('fiche-ent', [{ k: 'anneeId', label: 'Année' }, { k: 'etu', label: 'Étudiant', r: (r) => esc(etuName(r.etudiantId)) }, { k: 'niveau', label: 'Niveau' }, { k: 'type', label: 'Type' }, { k: 'statut', label: 'Statut', r: (r) => stgChip(r.statut) }, { k: 'note', label: 'Note', n: 1, r: (r) => fN(r.note, 2) }], st, { nofoot: true, empty: 'Aucun stagiaire accueilli.' })}`,
    foot: `${can('stages', 'w') ? `<button class="btn" data-action="edit" data-e="entreprise" data-id="${e.id}">Modifier</button>` : ''}<button class="btn primary" data-action="close">Fermer</button>` });
}

/* =====================================================================
   ÉVÈNEMENTS
   ===================================================================== */
const ACTIONS = {
  go: (el, ev) => { ev.preventDefault(); APP.route = el.dataset.r; APP.navOpen = false; try { history.replaceState(null, '', '#' + APP.route); } catch (e) { /* */ } render(); $('#view').focus({ preventScroll: true }); window.scrollTo(0, 0); },
  goto: (el) => { APP.route = el.dataset.r; APP.tab[el.dataset.r] = el.dataset.tab; render(); window.scrollTo(0, 0); },
  menu: () => { APP.navOpen = !APP.navOpen; renderNav(); },
  scrim: () => { APP.navOpen = false; renderNav(); },
  tab: (el) => { APP.tab[el.dataset.v] = el.dataset.tab; render(); },
  sort: (el) => { const k = el.dataset.t + ':sort'; const cur = APP.f[k]; APP.f[k] = { k: el.dataset.k, dir: cur && cur.k === el.dataset.k ? -cur.dir : 1 }; render(); },
  more: (el) => { const k = el.dataset.t + ':lim'; APP.f[k] = (APP.f[k] || 60) + 100; render(); },
  dashview: (el) => { APP.dashView = el.dataset.v; savePrefs(); render(); },
  close: () => closeModal(),
  overlay: (el, ev) => { if (ev.target === el) closeModal(); },
  'submit-form': () => submitForm(),
  'confirm-yes': () => { const f = MODAL && MODAL.onYes; closeModal(); if (f) { f(); render(); } },
  copy: (el) => {
    const src = document.getElementById(el.dataset.src); if (!src) return;
    const text = src.value != null && src.tagName === 'TEXTAREA' ? src.value : src.innerText;
    const fallback = () => { try { const r = document.createRange(); r.selectNodeContents(src); const s = getSelection(); s.removeAllRanges(); s.addRange(r); if (src.select) src.select(); } catch (e) { /* */ } toast('Texte sélectionné : copiez-le avec Ctrl+C.'); };
    try { navigator.clipboard.writeText(text).then(() => toast('Copié dans le presse-papiers.'), fallback); } catch (e) { fallback(); }
  },
  new: (el) => openEntityForm(el.dataset.e),
  edit: (el) => openEntityForm(el.dataset.e, el.dataset.id),
  del: (el) => deleteEntity(el.dataset.e, el.dataset.id),
  'view-etu': (el) => viewEtudiant(el.dataset.id),
  'view-ens': (el) => viewEnseignant(el.dataset.id),
  'view-ent': (el) => viewEntreprise(el.dataset.id),
  'ech-done': (el) => { const e = byId(S.echeances, el.dataset.id); e.realiseLe = asOf(); commit('Réalisation', 'echeance', e.activite); render(); toast('Échéance marquée réalisée.'); },
  'alert-state': (el) => { S.alertStates[el.dataset.key] = { etat: el.dataset.s, t: D.now(), user: currentUser().nom }; commit('Alerte : ' + el.dataset.s, 'alerte', el.dataset.key); render(); },
  'cal-month': (el) => {
    const dd = Number(el.dataset.d); if (!dd) { APP.f.calMonth = asOf().slice(0, 7); render(); return; }
    const [y, m] = (APP.f.calMonth || asOf().slice(0, 7)).split('-').map(Number); const t = new Date(Date.UTC(y, m - 1 + dd, 1));
    APP.f.calMonth = t.toISOString().slice(0, 7); render();
  },
  imprevu: (el) => { const t = byId(S.events, el.dataset.id); openEntityForm('evenement', null, { intitule: t.intitule, categorie: t.categorie, pilote: t.pilote, priorite: t.priorite, impact: t.impact, recup: t.recup, debut: asOf(), fin: asOf(), semestre: semOf(annee(), asOf()), modele: t.intitule }); },
  'save-annee': () => {
    const a = annee(); const v = {};
    ANNEE_FIELDS.forEach((f) => { if (!f.k) return; const el = document.getElementById('fld-' + f.k); if (el) v[f.k] = f.t === 'number' ? Number(el.value) : el.value; });
    const errs = [];
    if (v.s1Fin <= v.s1Debut) errs.push('La fin du S1 doit suivre son début.');
    if (v.s2Debut <= v.s1Fin) errs.push('Le S2 doit commencer après la fin du S1.');
    if (v.s2Fin <= v.s2Debut) errs.push('La fin du S2 doit suivre son début.');
    if (errs.length) { toast(errs.join(' ')); return; }
    Object.assign(a, v); commit('Modification', 'annee', a.libelle); render(); toast('Paramètres de l’année enregistrés : calendrier recalculé.');
  },
  'new-year': () => {
    const a = annee(); const lbl = nextYearLabel(a.libelle); const sh = (s) => (s ? D.add(s, 364) : s);
    confirmBox(`Préparer l’année ${lbl} ? Les dates seront décalées de 52 semaines (même jour de la semaine) et restent modifiables. L’année ${esc(a.libelle)} reste active.`, () => {
      const n = { ...a, id: lbl, libelle: lbl, statut: 'en préparation' };
      ['rentree', 's1Debut', 's1Fin', 's2Debut', 's2Fin', 'vacHiverDebut', 'vacHiverFin', 'vacPrintempsDebut', 'vacPrintempsFin', 'vacEteDebut', 'vacEteFin'].forEach((k) => { n[k] = sh(a[k]); });
      S.annees.push(n);
      S.events.filter((e) => e.anneeId === a.id && (e.categorie === 'Enseignement' || e.categorie === 'Vacances')).forEach((e) => S.events.push({ ...e, id: nextId('EV'), anneeId: lbl, debut: sh(e.debut), fin: sh(e.fin) }));
      commit('Création', 'annee', lbl); toast(`Année ${lbl} préparée.`);
    }, 'Préparer', false);
  },
  recup: (el) => { const s = byId(S.seances, el.dataset.id); openSeanceForm(null, { enseignantId: s.enseignantId, moduleId: s.moduleId, type: s.type, groupe: s.groupe, salle: s.salle, effectif: s.effectif, recuperation: 'Oui', statut: 'Réalisée', observations: `Récupération de la séance du ${D.fr(s.date)}` }); },
  'import-sample': (el) => { const k = el.dataset.kind; IMPORT[k].text = k === 'form' ? sampleFormCSV() : sampleProgresCSV(); IMPORT[k].res = null; render(); },
  'import-run': (el) => {
    const k = el.dataset.kind; const dry = el.dataset.dry === '1'; const st = IMPORT[k];
    const ta = document.getElementById('imp-text-' + k); if (ta) st.text = ta.value;
    if (!st.text.trim()) { toast('Choisissez un fichier ou collez son contenu.'); return; }
    const r = k === 'form' ? importForm(st.text, dry) : importProgres(st.text, editDept(), dry);
    st.res = r;
    if (!dry && !r.error) {
      r.applied = true;
      S.imports.push({ id: nextId('LOT'), source: k === 'form' ? 'Google Form' : 'PROGRES', date: D.now(), utilisateur: currentUser().nom, lus: r.lus, crees: r.created.length, rejetes: r.rejected.length, rapport: r.rejected });
      commit('Import', k === 'form' ? 'seances' : 'etudiants', `${r.created.length} créées, ${r.rejected.length} rejetées`);
      toast(`${r.created.length} ligne(s) importée(s).`);
    }
    render();
  },
  'promo-apply': () => {
    if (!PROMO) return; const { tgt, plan } = PROMO; const todo = plan.filter((p) => p.niveau && !p.deja);
    confirmBox(`Créer ${todo.length} inscription(s) pour ${tgt} ? Les étudiants sortants et diplômés ne sont pas réinscrits.`, () => {
      todo.forEach((p) => S.inscriptions.push({ id: nextId('INS'), etudiantId: p.ins.etudiantId, anneeId: tgt, deptId: p.ins.deptId, niveau: p.niveau, groupe: p.ins.groupe || 'G1', statut: p.statut, decision: 'En instance', moyenne: null, dettes: p.dettes, diplome: 'Pas concerné', mention: '', situation: '', observation: p.action === 'Redoublement' ? 'Redoublant' : '' }));
      commit('Promotion annuelle', 'inscriptions', `${todo.length} inscriptions ${PROMO.src} → ${tgt}`); toast(`${todo.length} inscriptions créées.`);
    }, 'Générer', false);
  },
  export: (el) => { const [name, fn] = EXPORTS[el.dataset.x]; const [cols, rows] = fn(); exportCSV(`${name} ${ctxDept()} ${asOf()}`, cols, rows); },
  'ref-add': (el) => { const k = el.dataset.list; const inp = document.getElementById('ref-new-' + k); const v = inp && inp.value.trim(); if (!v) return; if (S.ref[k].includes(v)) { toast('Cette valeur existe déjà.'); return; } S.ref[k].push(v); commit('Référentiel', k, 'Ajout : ' + v); render(); },
  'ref-del': (el) => { const k = el.dataset.list; const i = Number(el.dataset.i); const v = S.ref[k][i]; confirmBox(`Retirer « ${esc(v)} » de la liste ? Les enregistrements existants gardent leur valeur.`, () => { S.ref[k].splice(i, 1); commit('Référentiel', k, 'Retrait : ' + v); }, 'Retirer'); },
  'reset-demo': () => confirmBox('Remplacer toutes les données par le jeu de démonstration initial ? Vos saisies seront perdues.', () => { resetState(); IMPORT = { form: { text: '', res: null }, progres: { text: '', res: null } }; toast('Données de démonstration réinitialisées.'); }, 'Réinitialiser'),
};
const CHANGES = {
  'ctx-dept': (el) => { APP.dept = el.value; savePrefs(); render(); },
  'ctx-user': (el) => { APP.userId = el.value; const u = currentUser(); if (u.deptId && !INSTITUT_ROLES.includes(u.role)) APP.dept = u.deptId; if (!INSTITUT_ROLES.includes(u.role)) APP.dashView = 'dept'; savePrefs(); render(); toast(`Profil : ${ROLES[u.role].nom}.`); },
  'ctx-date': (el) => { S.settings.dateAnalyse = el.value; S._v++; saveState(); render(); },
  setting: (el) => {
    const k = el.dataset.k; const f = SETTING_FIELDS.find((x) => x[0] === k);
    S.settings[k] = f[2] === 'check' ? el.checked : f[2] === 'number' ? Number(el.value) : el.value;
    commit('Paramètre', k, String(S.settings[k])); render();
  },
  'stage-map': (el) => { S.settings.stageParNiveau[el.dataset.n] = el.value; commit('Paramètre', 'stageParNiveau', `${el.dataset.n} → ${el.value || 'aucun'}`); render(); },
  rule: (el) => { const r = S.alertRules.find((x) => x.code === el.dataset.code); const k = el.dataset.k; r[k] = k === 'actif' ? el.checked : k === 'seuil' ? Number(el.value) : el.value; commit('Règle d’alerte', r.code, `${k} = ${r[k]}`); render(); },
  kdef: (el) => { const d = S.kpiDefs.find((x) => x.code === el.dataset.code); d[el.dataset.k] = Number(el.value); commit('Définition KPI', d.code, `${el.dataset.k} = ${el.value}`); render(); },
  'kpi-comment': (el) => { S.kpiComments = S.kpiComments || {}; S.kpiComments[el.dataset.key] = el.value; commit('Commentaire KPI', el.dataset.key, el.value); },
  cat: (el) => { const c = S.ref.categories[Number(el.dataset.i)]; c[el.dataset.k] = el.dataset.k === 'prio' ? Number(el.value) : el.value; commit('Référentiel', 'catégorie', `${c.nom} : ${el.dataset.k} = ${el.value}`); render(); },
  palette: (el) => { if (!/^#[0-9a-f]{6}$/i.test(el.value)) { toast('Code attendu au format #RRGGBB.'); render(); return; } S.ref.couleurs[el.dataset.nom] = el.value.toUpperCase(); commit('Référentiel', 'palette', `${el.dataset.nom} = ${el.value}`); render(); },
  jour: (el) => { S.ref.jours[Number(el.dataset.i)].ens = el.checked; commit('Référentiel', 'jours', `${S.ref.jours[Number(el.dataset.i)].nom} : ${el.checked ? 'enseigné' : 'non enseigné'}`); render(); },
  user: (el) => { const u = byId(S.users, el.dataset.id); u[el.dataset.k] = el.value; commit('Utilisateur', u.nom, `${el.dataset.k} = ${el.value}`); render(); },
  'import-file': (el) => {
    const f = el.files && el.files[0]; if (!f) return; const k = el.dataset.kind;
    const rd = new FileReader(); rd.onload = () => { IMPORT[k].text = String(rd.result); IMPORT[k].res = null; render(); toast(`Fichier « ${f.name} » chargé : lancez l’analyse.`); }; rd.readAsText(f, 'utf-8');
  },
  'import-text': (el) => { IMPORT[el.dataset.kind].text = el.value; },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]'); if (!el) return;
  const fn = ACTIONS[el.dataset.action]; if (!fn) return;
  if (el.tagName === 'A') ev.preventDefault();
  fn(el, ev);
});
document.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.dataset && el.dataset.change && CHANGES[el.dataset.change]) CHANGES[el.dataset.change](el, ev);
  else if (el.dataset && el.dataset.f && el.tagName === 'SELECT') { APP.f[el.dataset.f] = el.value; render(); }
  if (MODAL && MODAL.fields && (el.id === 'fld-debutReel' || el.id === 'fld-finReel')) {
    const a = $('#fld-debutReel'); const b = $('#fld-finReel'); const h = $('#fld-heures');
    if (a && b && h && a.value && b.value && toMin(b.value) > toMin(a.value)) h.value = round((toMin(b.value) - toMin(a.value)) / 60, 2);
  }
  if (MODAL && MODAL.fields && el.id === 'fld-moduleId') {
    const m = byId(S.modules, el.value); const resp = $('#fld-enseignantId');
    if (m && resp && !resp.value && !resp.disabled) resp.value = m.responsableId;
  }
});
let inputT = null;
document.addEventListener('input', (ev) => {
  const el = ev.target;
  if (MODAL && MODAL.confirmed && el.closest && el.closest('#mform')) { MODAL.confirmed = false; $('#msubmit').textContent = MODAL.submitLabel; $('#mmsgs').innerHTML = ''; }
  if (el.dataset && el.dataset.f && el.tagName === 'INPUT') { APP.f[el.dataset.f] = el.value; Object.keys(APP.f).filter((k) => k.endsWith(':lim')).forEach((k) => delete APP.f[k]); clearTimeout(inputT); inputT = setTimeout(render, 120); }
});
document.addEventListener('submit', (ev) => { if (ev.target.id === 'mform') { ev.preventDefault(); submitForm(); } });
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { if ($('#modal-root').innerHTML) closeModal(); else if (APP.navOpen) { APP.navOpen = false; renderNav(); } }
  if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('tr.clickable')) ev.target.click();
});
/* Infobulles */
const tip = $('#tip');
document.addEventListener('mouseover', (ev) => {
  const el = ev.target.closest && ev.target.closest('[data-tip]'); if (!el) { tip.hidden = true; return; }
  const lines = el.dataset.tip.split('\n');
  tip.innerHTML = `<b>${esc(lines[0])}</b>${lines.length > 1 ? '<br>' + lines.slice(1).map(esc).join('<br>') : ''}`; tip.hidden = false;
});
document.addEventListener('mousemove', (ev) => {
  if (tip.hidden) return;
  const w = tip.offsetWidth; const h = tip.offsetHeight;
  let x = ev.clientX + 14; let y = ev.clientY + 14;
  if (x + w > innerWidth - 8) x = ev.clientX - w - 14; if (y + h > innerHeight - 8) y = ev.clientY - h - 14;
  tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, y) + 'px';
});
document.addEventListener('mouseleave', () => { tip.hidden = true; });
window.addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });

/* Démarrage */
loadState(); loadPrefs();
if (!byId(S.users, APP.userId)) APP.userId = 'U2';
const h0 = (location.hash || '').slice(1); if (TITLES[h0]) APP.route = h0;
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TITLES[h] && h !== APP.route) { APP.route = h; render(); } });
render();
