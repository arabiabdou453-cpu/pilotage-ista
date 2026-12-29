'use strict';
/* =====================================================================
   Moteur de calcul : chaque règle métier est calculée ici, et seulement ici.
   ===================================================================== */

/* ---------- Dates et heures ---------- */
const pad2 = (n) => String(n).padStart(2, '0');
const D = {
  parse(s) { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); },
  iso(dt) { return dt.toISOString().slice(0, 10); },
  add(s, n) { const d = D.parse(s); d.setUTCDate(d.getUTCDate() + n); return D.iso(d); },
  diff(a, b) { return Math.round((D.parse(a) - D.parse(b)) / 86400000); },
  dow(s) { return D.parse(s).getUTCDay(); },
  fr(s) { if (!s) return '—'; const [y, m, d] = s.slice(0, 10).split('-'); return `${d}/${m}/${y}`; },
  short(s) { if (!s) return '—'; const [, m, d] = s.split('-'); return `${d}/${m}`; },
  today() { const n = new Date(); return `${n.getFullYear()}-${pad2(n.getMonth() + 1)}-${pad2(n.getDate())}`; },
  now() { const n = new Date(); return `${D.today()}T${pad2(n.getHours())}:${pad2(n.getMinutes())}`; },
  month(s) { return ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][Number(s.slice(5, 7)) - 1]; },
};
const toMin = (t) => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
const round = (x, n = 1) => (x == null || isNaN(x) ? null : Math.round(x * 10 ** n) / 10 ** n);
const pct = (a, b) => (b ? (a / b) * 100 : null);
const sum = (arr, f = (x) => x) => arr.reduce((t, x) => t + (Number(f(x)) || 0), 0);
const avg = (arr, f = (x) => x) => (arr.length ? sum(arr, f) / arr.length : null);
const norm = (s) => (s == null ? '' : String(s)).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim();

/* ---------- Stockage ---------- */
const STORE_KEY = 'ista-pilotage-v1';
let S = null;
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const st = JSON.parse(raw); if (st && st.schema === 3) { S = st; S._v = 1; return; } }
  } catch (e) { /* stockage indisponible : on repart du jeu de démonstration */ }
  S = seedState(); S._v = 1;
}
function saveState() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* lecture seule */ } }
function resetState() { S = seedState(); S._v = (S._v || 1) + 1; saveState(); }
function nextId(prefix) { S.seq = (S.seq || 5000) + 1; return prefix + S.seq; }
function commit(action, entite, detail) {
  S._v = (S._v || 1) + 1;
  S.audit.unshift({ t: D.now(), user: currentUser().nom, action, entite, detail: detail || '' });
  if (S.audit.length > 400) S.audit.length = 400;
  saveState();
}

/* ---------- Contexte : utilisateur, rôle, département ---------- */
const APP = { userId: 'U2', dept: 'MMQ', route: 'dashboard', tab: {}, f: {}, dashView: 'dept', navOpen: false };
function loadPrefs() { try { Object.assign(APP, JSON.parse(localStorage.getItem(STORE_KEY + '-prefs') || '{}'), { navOpen: false }); } catch (e) { /* */ } }
function savePrefs() { try { localStorage.setItem(STORE_KEY + '-prefs', JSON.stringify({ userId: APP.userId, dept: APP.dept, dashView: APP.dashView })); } catch (e) { /* */ } }
const currentUser = () => S.users.find((u) => u.id === APP.userId) || S.users[0];
const currentRole = () => ROLES[currentUser().role] || ROLES.qualite;
function can(mod, mode) {
  const p = currentRole().perms[mod] || '';
  if (!mode) return p !== '';
  if (mode === 'w') return p === 'w' || p === 'own';
  return p === mode;
}
const asOf = () => S.settings.dateAnalyse || D.today();
const annee = (id) => S.annees.find((a) => a.id === (id || S.anneeCourante));
const prevAnneeId = () => { const i = S.annees.findIndex((a) => a.id === S.anneeCourante); return i > 0 ? S.annees[i - 1].id : null; };
const dept = (id) => S.depts.find((d) => d.id === id);
const inDept = (deptId) => (x) => deptId === 'ALL' || x.deptId === deptId;
const byId = (list, id) => list.find((x) => x.id === id);
const ensName = (id) => { const e = byId(S.enseignants, id); return e ? `${e.prenom} ${e.nom}` : '—'; };
const etuName = (id) => { const e = byId(S.etudiants, id); return e ? `${e.nom} ${e.prenom}` : '—'; };
const catColor = (cat) => { const c = S.ref.categories.find((x) => x.nom === cat); return c ? (S.ref.couleurs[c.couleur] || '#888') : '#888'; };
const catPrio = (cat) => (S.ref.categories.find((c) => c.nom === cat) || { prio: 0 }).prio;
const halfOf = (sem) => (['S1', 'S3', 'S5', 'MS1', 'MS3'].includes(sem) ? 'S1' : 'S2');
const nbJoursEns = () => S.ref.jours.filter((j) => j.ens).length || 1;

function semOf(a, d) {
  if (d >= a.s1Debut && d <= a.s1Fin) return 'S1';
  if (d >= a.s2Debut && d <= a.s2Fin) return 'S2';
  return 'Hors semestre';
}

/* ---------- R1-R3 : calendrier généré ---------- */
const _cal = {};
function calendar(anneeId) {
  anneeId = anneeId || S.anneeCourante;
  const key = anneeId + '|' + S._v;
  if (_cal[anneeId] && _cal[anneeId].key === key) return _cal[anneeId].val;
  const a = annee(anneeId);
  let start = a.rentree; while (D.dow(start) !== 0) start = D.add(start, -1);
  const evs = S.events.filter((e) => e.anneeId === anneeId && !e.estModele && e.debut && e.fin);
  const nEns = nbJoursEns(); const H = S.settings.heuresParSemaine;
  const days = {}; const weeks = [];
  for (let i = 0; i < 52; i++) {
    const ws = D.add(start, 7 * i); const we = D.add(ws, 6);
    const cov = evs.filter((e) => e.debut <= we && e.fin >= ws);
    const cands = S.settings.evenementsCourtsIgnores ? cov.filter((e) => D.diff(e.fin, e.debut) >= 1) : cov;
    const dom = cands.slice().sort((x, y) => catPrio(y.categorie) - catPrio(x.categorie))[0];
    let jp = 0; let jl = 0; let jImp = 0; const semCount = {};
    for (let k = 0; k < 7; k++) {
      const d = D.add(ws, k); const sem = semOf(a, d); semCount[sem] = (semCount[sem] || 0) + 1;
      const prevu = !!S.ref.jours[D.dow(d)].ens && sem !== 'Hors semestre';
      const dEvs = evs.filter((e) => e.debut <= d && e.fin >= d);
      const perdu = prevu && dEvs.some((e) => e.impact === 'Oui');
      const imprevu = perdu && dEvs.some((e) => e.impact === 'Oui' && !['Vacances', 'Examens', 'Délibération'].includes(e.categorie));
      days[d] = { prevu, perdu, eff: prevu && !perdu, sem, imprevu, week: i, evs: dEvs };
      if (prevu) jp++; if (perdu) jl++; if (imprevu) jImp++;
    }
    const top = Object.entries(semCount).sort((x, y) => y[1] - x[1])[0];
    const inSem = Object.entries(semCount).filter(([s]) => s !== 'Hors semestre').sort((x, y) => y[1] - x[1])[0];
    const je = jp - jl;
    weeks.push({ i, code: 'W' + (i + 1), ws, we, type: dom ? dom.categorie : 'Hors semestre', evs: cov,
      semestre: inSem && inSem[1] >= 3 ? inSem[0] : top[0], jp, jl, jImp, je, hPrev: round((H * je) / nEns, 2) });
  }
  const effDays = (sem) => Object.values(days).filter((x) => x.eff && x.sem === sem).length;
  const val = { a, weeks, days, nEns, effS1: effDays('S1'), effS2: effDays('S2'), semEns: weeks.filter((w) => w.type === 'Enseignement').length,
    hPrevAnnuel: sum(weeks, (w) => w.hPrev) };
  _cal[anneeId] = { key, val };
  return val;
}
function currentHalf(a, d) { const s = semOf(a, d); if (s !== 'Hors semestre') return s; return d < a.s2Debut ? 'S1' : 'S2'; }
function theoreticalProgress(cal, half, d) {
  const all = Object.entries(cal.days).filter(([, v]) => v.eff && v.sem === half);
  if (!all.length) return 0;
  return (all.filter(([k]) => k <= d).length / all.length) * 100;
}

/* ---------- R5 : retard ---------- */
const retard = (s) => (s.debutReel && s.heurePrevue ? Math.max(0, toMin(s.debutReel) - toMin(s.heurePrevue)) : 0);

/* ---------- R4 : échéances ---------- */
function echStatus(e, d) {
  d = d || asOf();
  const jr = e.limite ? D.diff(e.limite, d) : null;
  if (e.realiseLe) return { statut: 'Terminé', jr, aTemps: e.realiseLe <= e.limite };
  if (jr != null && jr < 0) return { statut: 'En retard', jr };
  if (jr != null && jr <= S.settings.seuilUrgentJours) return { statut: 'Urgent', jr };
  return { statut: 'À faire', jr };
}

/* ---------- Métriques et KPI (toutes les vues lisent ce résultat) ---------- */
function metrics(deptId, d) {
  d = d || asOf();
  const yr = S.anneeCourante; const a = annee(yr); const cal = calendar(yr);
  const f = inDept(deptId);
  const depts = deptId === 'ALL' ? S.depts : [dept(deptId)];
  const niveaux = []; depts.forEach((dp) => dp.niveaux.forEach((n) => niveaux.push({ dept: dp.id, niveau: n })));
  const v = {}; const det = {};

  /* Séances */
  const sea = S.seances.filter((s) => s.anneeId === yr && f(s) && s.date <= d);
  const plan = sea.filter((s) => s.recuperation !== 'Oui');
  const real = plan.filter((s) => s.statut === 'Réalisée');
  const part = plan.filter((s) => s.statut === 'Partiellement réalisée');
  const non = plan.filter((s) => s.statut === 'Non réalisée');
  const rec = sea.filter((s) => s.recuperation === 'Oui');
  v.ENS_PREV = plan.length; v.ENS_REAL = real.length; v.ENS_PART = part.length; v.ENS_NON = non.length;
  v.ENS_TAUX = pct(real.length, plan.length); v.ENS_RECUP = rec.length;
  v.ENS_TRECUP = non.length ? Math.min(100, pct(rec.length, non.length)) : 100;
  v.X_ABS_ENS = non.filter((s) => s.motif === 'Absence enseignant').length;

  /* Volume horaire */
  const nEns = cal.nEns; const H = S.settings.heuresParSemaine;
  const effToDate = Object.entries(cal.days).filter(([k, x]) => k <= d && x.eff).length;
  const half = currentHalf(a, d);
  const theo = theoreticalProgress(cal, half, d);
  const mods = S.modules.filter((m) => f(m) && m.actif === 'Oui');
  const prevNiveau = (dp, niv) => {
    if (S.settings.methodeVolume === 'maquette') {
      return sum(mods.filter((m) => m.deptId === dp && m.niveau === niv), (m) => {
        const h = halfOf(m.semestre); const tot = Number(m.cm) + Number(m.td) + Number(m.tp) + Number(m.atelier);
        const allDays = h === 'S1' ? cal.effS1 : cal.effS2;
        const el = Object.entries(cal.days).filter(([k, x]) => k <= d && x.eff && x.sem === h).length;
        return allDays ? (tot * el) / allDays : 0;
      });
    }
    return (effToDate * H) / nEns;
  };
  const annualNiveau = (dp, niv) => (S.settings.methodeVolume === 'maquette'
    ? sum(mods.filter((m) => m.deptId === dp && m.niveau === niv), (m) => Number(m.cm) + Number(m.td) + Number(m.tp) + Number(m.atelier))
    : cal.hPrevAnnuel);
  det.niveaux = niveaux.map((n) => {
    const hs = sea.filter((s) => s.deptId === n.dept && s.niveau === n.niveau);
    const prev = prevNiveau(n.dept, n.niveau); const realH = sum(hs, (s) => s.heures); const an = annualNiveau(n.dept, n.niveau);
    return { ...n, prev, real: realH, annuel: an, taux: pct(realH, prev), tauxAn: pct(realH, an) };
  });
  v.VH_PREV = sum(det.niveaux, (n) => n.prev); v.VH_REAL = sum(sea, (s) => s.heures);
  v.VH_ECART = v.VH_PREV - v.VH_REAL; v.VH_TAUX = pct(v.VH_REAL, v.VH_PREV);
  v.VH_TAUX_AN = pct(v.VH_REAL, sum(det.niveaux, (n) => n.annuel));

  /* Courbe cumulée par semaine (semestre en cours) */
  const weeksHalf = cal.weeks.filter((w) => w.semestre === half || (w.type !== 'Hors semestre' && w.semestre === half));
  let cp = 0; let cr = 0;
  det.courbe = weeksHalf.map((w) => {
    const wDays = Object.entries(cal.days).filter(([k, x]) => k >= w.ws && k <= w.we && x.eff).length;
    const prevW = S.settings.methodeVolume === 'maquette'
      ? sum(det.niveaux, (n) => {
        const allDays = half === 'S1' ? cal.effS1 : cal.effS2;
        const tot = sum(mods.filter((m) => m.deptId === n.dept && m.niveau === n.niveau && halfOf(m.semestre) === half), (m) => Number(m.cm) + Number(m.td) + Number(m.tp) + Number(m.atelier));
        return allDays ? (tot * wDays) / allDays : 0;
      })
      : ((wDays * H) / nEns) * niveaux.length;
    const realW = sum(sea.filter((s) => s.date >= w.ws && s.date <= w.we), (s) => s.heures);
    cp += prevW; cr += realW;
    return { code: w.code, ws: w.ws, we: w.we, type: w.type, prevW, realW, prev: cp, real: w.ws <= d ? cr : null, past: w.ws <= d };
  });

  /* Programmes */
  const modsHalf = mods.filter((m) => halfOf(m.semestre) === half);
  det.modules = modsHalf.map((m) => {
    const ss = S.seances.filter((s) => s.moduleId === m.id && s.anneeId === yr && s.date <= d).sort((x, y) => (x.date + x.heurePrevue).localeCompare(y.date + y.heurePrevue));
    const decl = ss.filter((s) => s.statut !== 'Non réalisée' && s.avancement != null && s.avancement !== '');
    const av = decl.length ? Number(decl[decl.length - 1].avancement) : 0;
    let maxSoFar = 0; let baisse = false;
    decl.forEach((s) => { if (Number(s.avancement) < maxSoFar) baisse = true; maxSoFar = Math.max(maxSoFar, Number(s.avancement)); });
    const marge = S.settings.margeRisqueModule;
    return { m, av, n: ss.length, heures: sum(ss, (s) => s.heures), baisse, nonCom: ss.length === 0,
      risque: ss.length > 0 && av < theo - marge, theo, nonReal: ss.filter((s) => s.statut === 'Non réalisée' && s.recuperation !== 'Oui').length,
      recup: ss.filter((s) => s.recuperation === 'Oui').length };
  });
  det.theo = theo; det.half = half;
  const started = det.modules.filter((x) => !x.nonCom);
  v.PRG_AVG = det.modules.length ? avg(det.modules, (x) => x.av) : null;
  v.PRG_NONCOM = det.modules.filter((x) => x.nonCom).length;
  v.PRG_RISK = det.modules.filter((x) => x.risque).length;
  det.modulesStarted = started.length;

  /* Ponctualité */
  const done = sea.filter((s) => s.statut !== 'Non réalisée');
  const delays = done.map(retard);
  const pos = delays.filter((x) => x > 0);
  v.PON_RET = pos.length ? avg(pos) : 0;
  v.PON_TAUX = pct(delays.filter((x) => x > S.settings.toleranceRetardMin).length, done.length);

  /* Assiduité */
  const withEff = done.filter((s) => Number(s.effectif) > 0);
  v.ASS_EFF = avg(withEff, (s) => s.effectif); v.ASS_ABS = avg(withEff, (s) => s.absents);
  v.ASS_PRES = withEff.length ? v.ASS_EFF - v.ASS_ABS : null;
  v.ASS_TAUX = pct(sum(withEff, (s) => s.absents), sum(withEff, (s) => s.effectif));
  det.absParSemaine = cal.weeks.filter((w) => w.ws <= d && w.semestre === half).map((w) => {
    const ws = withEff.filter((s) => s.date >= w.ws && s.date <= w.we);
    return { code: w.code, ws: w.ws, taux: ws.length ? pct(sum(ws, (s) => s.absents), sum(ws, (s) => s.effectif)) : null };
  });

  /* Types de séance */
  const hType = (t) => sum(done.filter((s) => s.type === t), (s) => s.heures);
  v.TYP_COURS = hType('Cours'); v.TYP_TD = hType('TD'); v.TYP_TP = hType('TP');
  v.TYP_PART_TP = pct(v.TYP_TP, v.VH_REAL);
  det.types = S.ref.typesSeance.map((t) => ({ t, n: done.filter((s) => s.type === t).length, h: hType(t) })).filter((x) => x.n);

  /* Calendrier */
  v.CAL_SEMENS = cal.semEns;
  v.CAL_JPERD = Object.entries(cal.days).filter(([k, x]) => k <= d && x.imprevu).length;
  v.CAL_SEMEFF_S1 = cal.effS1 / nEns; v.CAL_SEMEFF_S2 = cal.effS2 / nEns;

  /* Résultats académiques (année précédente) */
  const py = prevAnneeId();
  const insP = S.inscriptions.filter((x) => x.anneeId === py && f(x) && x.decision !== 'Doublon');
  const evals = insP.filter((x) => !['Congé académique', 'En instance', 'RAS'].includes(x.decision));
  const nAd = evals.filter((x) => x.decision === 'Admis').length; const nAdD = evals.filter((x) => x.decision === 'Admis avec dette').length;
  v.RES_EFF = evals.length; v.RES_REUSS = pct(nAd + nAdD, evals.length); v.RES_SANS = pct(nAd, evals.length);
  v.RES_ABAND = pct(evals.filter((x) => x.decision === 'Abandon' || x.decision === 'Exclu').length, evals.length);
  v.RES_DIPL = insP.filter((x) => x.diplome === 'OUI').length;
  det.decisions = S.ref.decisions.map((dc) => ({ dc, n: insP.filter((x) => x.decision === dc).length })).filter((x) => x.n);
  det.resNiveaux = ['L1', 'L2', 'L3', 'M1', 'M2'].map((niv) => {
    const e = evals.filter((x) => x.niveau === niv);
    return { niv, n: e.length, reuss: pct(e.filter((x) => x.decision === 'Admis' || x.decision === 'Admis avec dette').length, e.length) };
  }).filter((x) => x.n);

  /* Stages */
  const insC = S.inscriptions.filter((x) => x.anneeId === yr && f(x) && x.decision !== 'Doublon');
  const concerned = insC.filter((x) => S.settings.stageParNiveau[x.niveau]);
  const stg = S.stages.filter((s) => s.anneeId === yr && f(s));
  const placed = stg.filter((s) => s.entrepriseId && s.convention === 'Oui');
  v.STG_CONC = concerned.length; v.STG_PLAC = placed.length; v.STG_TAUX = pct(placed.length, concerned.length);
  const durReg = (t) => ({ 'Initiation': a.stageInitiation, 'Immersion': a.stageImmersion, 'Fin de cycle': a.stageFinCycle }[t]);
  det.stagesNonConformes = stg.filter((s) => s.debut && s.fin && Math.round(D.diff(s.fin, s.debut) / 7) !== durReg(s.type));
  v.STG_DUREE = det.stagesNonConformes.length;
  det.stagesStatut = S.ref.statutsStage.map((st) => ({ st, n: stg.filter((s) => s.statut === st).length }));
  det.stagesParNiveau = ['L2', 'L3', 'M1', 'M2'].filter((n) => S.settings.stageParNiveau[n]).map((niv) => {
    const c = concerned.filter((x) => x.niveau === niv).length; const p = placed.filter((s) => s.niveau === niv).length;
    return { niv, c, p, taux: pct(p, c) };
  }).filter((x) => x.c);

  /* Entreprises (niveau institut ; les stagiaires sont filtrés par département) */
  const actives = S.entreprises.filter((e) => e.statutPartenaire === 'Actif');
  v.ENT_ACT = actives.length;
  v.ENT_CONV = S.entreprises.filter((e) => e.convention === 'Signée' && e.dateExpiration && e.dateExpiration >= d).length;
  const used = new Set(S.stages.filter(f).map((s) => s.entrepriseId).filter(Boolean));
  v.ENT_UTIL = pct(actives.filter((e) => used.has(e.id)).length, actives.length);
  det.convExp = S.entreprises.filter((e) => e.convention === 'Signée' && e.dateExpiration && e.dateExpiration >= d && D.diff(e.dateExpiration, d) <= 90);
  v.ENT_EXP = det.convExp.length;

  /* Échéances */
  const ech = S.echeances.filter((e) => e.anneeId === yr && f(e)).map((e) => ({ e, ...echStatus(e, d) }));
  det.echeances = ech;
  v.ECH_RET = ech.filter((x) => x.statut === 'En retard').length;
  v.ECH_URG = ech.filter((x) => x.statut === 'Urgent').length;
  const fin = ech.filter((x) => x.statut === 'Terminé');
  v.ECH_DELAI = fin.length ? pct(fin.filter((x) => x.aTemps).length, fin.length) : null;

  return { v, det, d, deptId };
}

function kpiObjective(def, m) {
  if (def.objectif === 'auto') return m.det.theo;
  if (typeof def.objectif === 'string' && def.objectif.startsWith('param:')) return Number(S.settings[def.objectif.slice(6)]);
  return def.objectif;
}
function kpiStatus(def, val, obj) {
  if (def.sens === 'info' || val == null || obj == null || isNaN(val)) return 'info';
  const tol = Number(def.seuil) || 0;
  if (def.sens === 'max') { if (val >= obj - 1e-9) return 'ok'; if (val >= obj - tol) return 'warn'; return 'crit'; }
  if (val <= obj + 1e-9) return 'ok'; if (val <= obj + tol) return 'warn'; return 'crit';
}
function kpiTable(deptId) {
  const m = metrics(deptId); const prev = metrics(deptId, D.add(m.d, -7));
  return S.kpiDefs.map((def) => {
    const val = m.v[def.code]; const obj = kpiObjective(def, m);
    const before = prev.v[def.code];
    const delta = val != null && before != null ? val - before : null;
    return { def, val, obj, st: kpiStatus(def, val, obj), delta, ecart: obj != null && val != null && def.sens !== 'info' ? val - obj : null };
  });
}

/* ---------- Alertes ---------- */
function alerts(deptId, m) {
  m = m || metrics(deptId);
  const out = [];
  S.alertRules.filter((r) => r.actif).forEach((r) => {
    const val = m.v[r.kpi];
    if (val == null) return;
    const hit = r.op === '<' ? val < r.seuil : val > r.seuil;
    if (!hit) return;
    const key = `${r.code}|${deptId}`;
    const st = S.alertStates[key] || { etat: 'Ouverte' };
    out.push({ r, val, key, etat: st.etat, note: st.note || '', deptId });
  });
  const order = { Critique: 0, Haute: 1, Normale: 2, Faible: 3 };
  return out.sort((x, y) => order[x.r.gravite] - order[y.r.gravite]);
}

/* ---------- R14 : contrôles de saisie d'une séance ---------- */
function validateSeance(s, editingId) {
  const errors = []; const warnings = [];
  const req = { enseignantId: 'Enseignant', moduleId: 'Module', type: 'Type de séance', date: 'Date', heurePrevue: 'Heure prévue', groupe: 'Groupe', statut: 'Statut' };
  Object.entries(req).forEach(([k, l]) => { if (!s[k]) errors.push(`${l} : champ obligatoire.`); });
  const eff = Number(s.effectif) || 0; const abs = Number(s.absents) || 0;
  if (abs > eff) errors.push(`Le nombre d’absents (${abs}) dépasse l’effectif total (${eff}).`);
  if (s.avancement !== '' && s.avancement != null && (Number(s.avancement) < 0 || Number(s.avancement) > 100)) errors.push('L’avancement cumulé doit être compris entre 0 et 100.');
  if (s.debutReel && s.finReel) {
    const dur = (toMin(s.finReel) - toMin(s.debutReel)) / 60;
    if (dur <= 0) errors.push('L’heure de fin doit suivre l’heure de début.');
    else if (Number(s.heures) > dur + 0.01) errors.push(`Heures réalisées (${s.heures} h) supérieures à la durée réelle (${round(dur, 2)} h).`);
  }
  if (s.statut === 'Non réalisée' && Number(s.heures) > 0) errors.push('Une séance non réalisée ne peut pas compter d’heures.');
  if (s.statut !== 'Réalisée' && !s.motif) warnings.push('Indiquez le motif de la séance partielle ou non réalisée.');
  const dup = S.seances.find((x) => x.id !== editingId && x.enseignantId === s.enseignantId && x.moduleId === s.moduleId && x.date === s.date && x.heurePrevue === s.heurePrevue && x.groupe === s.groupe);
  if (dup) errors.push('Doublon : une séance existe déjà pour cet enseignant, ce module, cette date, cette heure et ce groupe.');
  if (s.heurePrevue && (s.heurePrevue < S.settings.heureMin || s.heurePrevue > S.settings.heureMax)) warnings.push(`Heure prévue hors de la plage ${S.settings.heureMin}–${S.settings.heureMax}.`);
  if (s.date) {
    const cal = calendar(); const day = cal.days[s.date];
    if (!day || day.sem === 'Hors semestre') warnings.push('La date est hors semestre.');
    else if (!S.ref.jours[D.dow(s.date)].ens) warnings.push(`Le ${S.ref.jours[D.dow(s.date)].nom.toLowerCase()} n’est pas un jour d’enseignement.`);
    else if (day.perdu && s.recuperation !== 'Oui') warnings.push('Cette date est couverte par un évènement qui suspend les enseignements.');
    if (s.date > D.today()) warnings.push('La date est dans le futur.');
  }
  if (s.moduleId && s.avancement !== '' && s.avancement != null) {
    const before = S.seances.filter((x) => x.id !== editingId && x.moduleId === s.moduleId && x.date <= s.date && x.statut !== 'Non réalisée');
    const max = before.length ? Math.max(...before.map((x) => Number(x.avancement) || 0)) : 0;
    if (Number(s.avancement) < max) warnings.push(`Avancement en baisse : ${max} % déjà déclaré pour ce module.`);
  }
  return { errors, warnings };
}

/* ---------- R10 : promotion annuelle ---------- */
const NIVEAU_SUIVANT = { L1: 'L2', L2: 'L3', L3: null, M1: 'M2', M2: null };
function promotionPlan(srcYear, tgtYear, deptId) {
  const src = S.inscriptions.filter((x) => x.anneeId === srcYear && inDept(deptId)(x));
  const seen = {}; const doublons = new Set();
  src.forEach((x) => { const e = byId(S.etudiants, x.etudiantId); const k = e ? e.matricule : x.etudiantId; if (seen[k]) doublons.add(k); seen[k] = true; });
  const already = new Set(S.inscriptions.filter((x) => x.anneeId === tgtYear).map((x) => x.etudiantId));
  const done = new Set();
  return src.map((x) => {
    const e = byId(S.etudiants, x.etudiantId);
    const r = { ins: x, e, action: '', niveau: '', statut: 'Actif', dettes: 0, note: '' };
    if (x.decision === 'Doublon' || done.has(x.etudiantId)) { r.action = 'Ignorer'; r.note = 'Doublon de matricule'; return r; }
    done.add(x.etudiantId);
    const dp = dept(x.deptId);
    switch (x.decision) {
      case 'Admis': case 'Admis avec dette': {
        const nx = NIVEAU_SUIVANT[x.niveau]; r.dettes = x.dettes || 0;
        if (nx) { r.action = 'Passage'; r.niveau = nx; }
        else if (x.decision === 'Admis avec dette') { r.action = 'Réinscription'; r.niveau = x.niveau; r.note = 'Dette de fin de cycle (règle à valider)'; }
        else if (x.niveau === 'L3' && dp && dp.niveaux.includes('M1')) { r.action = 'Diplômé'; r.niveau = ''; r.note = 'Licence obtenue · passage en M1 si inscrit'; }
        else { r.action = 'Diplômé'; r.note = x.niveau === 'M2' ? 'Master obtenu' : 'Licence obtenue'; }
        break;
      }
      case 'Ajourné': r.action = 'Redoublement'; r.niveau = x.niveau; r.dettes = x.dettes || 0; break;
      case 'Congé académique': r.action = 'Réintégration'; r.niveau = x.niveau; r.statut = 'Réintégré'; break;
      case 'Exclu': case 'Abandon': case 'Transfert hors ISTA': r.action = 'Sortie'; r.note = x.decision; break;
      default: r.action = 'À traiter'; r.note = `Décision « ${x.decision} » : à saisir avant clôture`;
    }
    if (e && doublons.has(e.matricule)) r.note = (r.note ? r.note + ' · ' : '') + 'matricule présent plusieurs fois';
    if (already.has(x.etudiantId) && r.niveau) { r.deja = true; r.note = (r.note ? r.note + ' · ' : '') + 'déjà inscrit en ' + tgtYear; }
    return r;
  });
}

/* ---------- Contrôle qualité des données ---------- */
function dataChecks() {
  const out = [];
  const push = (gravite, titre, items, detail) => out.push({ gravite, titre, n: items.length, items, detail });
  const yr = S.anneeCourante;
  const baisse = []; const byMod = {};
  S.seances.filter((s) => s.anneeId === yr && s.statut !== 'Non réalisée').sort((a, b) => (a.date + a.heurePrevue).localeCompare(b.date + b.heurePrevue)).forEach((s) => {
    const mx = byMod[s.moduleId] || 0; if (Number(s.avancement) < mx) baisse.push(s); byMod[s.moduleId] = Math.max(mx, Number(s.avancement) || 0);
  });
  push('Haute', 'Avancement de module déclaré en baisse', baisse, 'Séances dont l’avancement cumulé est inférieur à une déclaration précédente du même module.');
  const keys = {}; const dups = [];
  S.seances.forEach((s) => { const k = [s.enseignantId, s.moduleId, s.date, s.heurePrevue, s.groupe].join('|'); if (keys[k]) dups.push(s); keys[k] = 1; });
  push('Haute', 'Séances en double', dups, 'Même enseignant, module, date, heure et groupe.');
  push('Critique', 'Absents supérieurs à l’effectif', S.seances.filter((s) => Number(s.absents) > Number(s.effectif)), '');
  push('Normale', 'Heures réalisées incohérentes avec les horaires', S.seances.filter((s) => s.debutReel && s.finReel && Number(s.heures) > (toMin(s.finReel) - toMin(s.debutReel)) / 60 + 0.01), '');
  const mats = {}; const dupMat = [];
  S.inscriptions.filter((x) => x.anneeId === prevAnneeId()).forEach((x) => { const e = byId(S.etudiants, x.etudiantId); if (!e) return; if (mats[e.matricule]) dupMat.push(x); mats[e.matricule] = 1; });
  push('Normale', 'Matricules en double dans l’historique', dupMat, 'Lignes marquées « Doublon », ignorées par la promotion annuelle.');
  push('Normale', 'Modules sans enseignant responsable', S.modules.filter((m) => !byId(S.enseignants, m.responsableId)), '');
  push('Haute', 'Stages placés sans convention signée', S.stages.filter((s) => s.anneeId === yr && s.entrepriseId && s.convention !== 'Oui'), 'Le stage ne compte pas comme placé tant que la convention n’est pas signée.');
  push('Normale', 'Partenaires actifs avec convention expirée', S.entreprises.filter((e) => e.statutPartenaire === 'Actif' && e.convention === 'Signée' && e.dateExpiration && e.dateExpiration < asOf()), '');
  push('Faible', 'Décisions hors référentiel', S.inscriptions.filter((x) => !S.ref.decisions.includes(x.decision)), '');
  return out;
}

/* Incohérences du classeur corrigées par construction */
const CORRECTIONS = [
  ['Catégorie « Délibération »', 'Utilisée dans l’agenda mais absente du référentiel : ajoutée (priorité 55, Bleu nuit).'],
  ['« Abondon »', 'Valeur normalisée en « Abandon » ; l’import accepte encore l’ancienne graphie.'],
  ['Jours d’enseignement par semaine', 'Le suivi comptait 5 jours, le calendrier 6 : un seul réglage (référentiel des jours) alimente désormais tous les calculs.'],
  ['Semaines d’enseignement', 'Les paramètres annoncent 2 × 16 semaines, le calendrier en compte 27 : les deux valeurs sont affichées côte à côte.'],
  ['Taux de réalisation', 'Le taux annuel (172 ÷ 972) sous-estime l’avancement en début d’année : ajout d’un taux « à date ».'],
  ['Échéances sans année', 'Les dates jour/mois sont stockées en dates complètes.'],
  ['Enseignant et module en texte libre', 'La saisie choisit dans les listes ; l’import rapproche les textes et rejette ce qui ne correspond pas.'],
  ['Second champ « Type de séance »', 'Il contenait le mode (présentielle, en ligne) : renommé « Mode ».'],
  ['« oui », « Non », « partiellement »', 'Statut de séance harmonisé : Réalisée, Partiellement réalisée, Non réalisée.'],
  ['Copies de listes d’étudiants', 'Trois onglets (historique, 2027, travail) remplacés par une fiche étudiant et une inscription par année.'],
  ['Calculs dupliqués', 'Chaque indicateur est calculé une seule fois et lu par toutes les vues.'],
];

/* ---------- CSV ---------- */
function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const first = text.split(/\r?\n/)[0] || '';
  const delim = [';', ',', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === delim) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}
function toCSV(cols, rows) {
  const esc = (v) => { const s = v == null ? '' : String(v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return '﻿' + [cols.map((c) => esc(c.label)).join(';'), ...rows.map((r) => cols.map((c) => esc(c.csv ? c.csv(r) : r[c.k])).join(';'))].join('\r\n');
}

/* ---------- Import des réponses du Google Form ---------- */
const FORM_FIELDS = [
  ['horodatage', ['horodateur', 'horodatage', 'timestamp']], ['enseignant', ['enseignant']], ['module', ['module', 'matiere']],
  ['type', ['type de seance']], ['recuperation', ['seance de recuperation', 'recuperation']], ['date', ['date de la seance', 'date']],
  ['heurePrevue', ['heure prevue']], ['salle', ['salle']], ['groupe', ['groupe']], ['debutReel', ['heure reelle de debut', 'debut reel']],
  ['finReel', ['heure reelle de fin', 'fin reelle']], ['statut', ['seance realisee']], ['motif', ['motif']], ['chapitre', ['chapitre']],
  ['avancement', ['avancement', 'pourcentage']], ['heures', ['nombre d heures', 'heures realisees']], ['observations', ['observation']],
  ['niveau', ['niveau']], ['effectif', ['nombre d etudiants total', 'effectif']], ['absents', ['absents']],
];
function mapHeaders(headers) {
  const used = new Set(); const map = {};
  headers.forEach((h, i) => {
    const n = norm(h); let best = null; let bestLen = 0;
    FORM_FIELDS.forEach(([k, al]) => al.forEach((a) => { if (n.includes(a) && a.length > bestLen) { best = k; bestLen = a.length; } }));
    if (best === 'type' && used.has('type')) best = 'mode';
    if (best && !used.has(best)) { used.add(best); map[best] = i; }
  });
  return map;
}
const parseDateAny = (s) => {
  s = (s || '').trim(); let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return `${m[3]}-${pad2(m[2])}-${pad2(m[1])}`;
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[0] : '';
};
const parseTime = (s) => { const m = (s || '').match(/(\d{1,2})[:hH](\d{2})/); return m ? `${pad2(m[1])}:${m[2]}` : ''; };
const parseNum = (s) => { if (s == null || s === '') return ''; const n = Number(String(s).replace('%', '').replace(',', '.').trim()); return isNaN(n) ? '' : n; };
function matchEnseignant(txt) {
  const n = norm(txt); if (!n) return null;
  return S.enseignants.find((e) => [norm(e.nom + ' ' + e.prenom), norm(e.prenom + ' ' + e.nom), norm(e.code)].some((k) => k === n || n.includes(k)))
    || S.enseignants.find((e) => n.includes(norm(e.nom)) && n.includes(norm(e.prenom)));
}
function matchModule(txt) {
  const n = norm(txt); if (!n) return null;
  return S.modules.find((m) => norm(m.code) === n || norm(m.intitule) === n) || S.modules.find((m) => n.includes(norm(m.code)) || n.includes(norm(m.intitule)));
}
function statutFromForm(v) { const n = norm(v); if (n.startsWith('oui') || n.startsWith('realis')) return 'Réalisée'; if (n.startsWith('part')) return 'Partiellement réalisée'; if (n.startsWith('non')) return 'Non réalisée'; return ''; }
function modeFromForm(v) { const n = norm(v); if (n.includes('ligne') || n.includes('distance')) return 'En ligne'; if (n.includes('hybr')) return 'Hybride'; return 'Présentielle'; }
function importForm(text, dryRun) {
  const rows = parseCSV(text); if (rows.length < 2) return { error: 'Le fichier ne contient aucune réponse.' };
  const map = mapHeaders(rows[0]);
  const missing = ['enseignant', 'module', 'date'].filter((k) => map[k] == null);
  if (missing.length) return { error: `Colonnes introuvables : ${missing.join(', ')}.` };
  const get = (r, k) => (map[k] != null ? (r[map[k]] || '').trim() : '');
  const created = []; const rejected = []; const warned = [];
  rows.slice(1).forEach((r, i) => {
    const line = i + 2;
    const ens = matchEnseignant(get(r, 'enseignant')); const mod = matchModule(get(r, 'module'));
    if (!ens) { rejected.push({ line, raison: `Enseignant inconnu : « ${get(r, 'enseignant')} »` }); return; }
    if (!mod) { rejected.push({ line, raison: `Module inconnu : « ${get(r, 'module')} »` }); return; }
    const s = {
      id: nextId('SEA'), anneeId: S.anneeCourante, deptId: mod.deptId, enseignantId: ens.id, moduleId: mod.id,
      type: S.ref.typesSeance.find((t) => norm(t) === norm(get(r, 'type'))) || 'Cours', mode: modeFromForm(get(r, 'mode')),
      recuperation: norm(get(r, 'recuperation')).startsWith('oui') ? 'Oui' : 'Non', date: parseDateAny(get(r, 'date')), heurePrevue: parseTime(get(r, 'heurePrevue')),
      salle: get(r, 'salle'), groupe: get(r, 'groupe') || 'Section', niveau: get(r, 'niveau') || mod.niveau, debutReel: parseTime(get(r, 'debutReel')), finReel: parseTime(get(r, 'finReel')),
      statut: statutFromForm(get(r, 'statut')) || 'Réalisée', motif: get(r, 'motif'), chapitre: get(r, 'chapitre'), avancement: parseNum(get(r, 'avancement')),
      heures: parseNum(get(r, 'heures')) || 0, effectif: parseNum(get(r, 'effectif')) || 0, absents: parseNum(get(r, 'absents')) || 0, observations: get(r, 'observations'),
      horodatage: parseDateAny(get(r, 'horodatage')) ? parseDateAny(get(r, 'horodatage')) + 'T00:00' : D.now(), auteur: ens.id, source: 'Google Form',
    };
    if (!s.date) { rejected.push({ line, raison: 'Date illisible' }); return; }
    const vr = validateSeance(s);
    if (vr.errors.length) { rejected.push({ line, raison: vr.errors.join(' ') }); return; }
    if (vr.warnings.length) warned.push({ line, raison: vr.warnings.join(' ') });
    created.push(s);
  });
  if (!dryRun && created.length) S.seances.push(...created);
  return { lus: rows.length - 1, created, rejected, warned };
}
function sampleFormCSV() {
  const m = S.modules.find((x) => x.id === 'ETA301'); const e = byId(S.enseignants, m.responsableId);
  const ex = S.seances.find((s) => s.moduleId === 'INC301');
  const exE = byId(S.enseignants, ex.enseignantId); const exM = byId(S.modules, ex.moduleId);
  const H = ['Horodateur', 'Enseignant', 'Module', 'Type de séance', 'Séance de récupération', 'Date de la séance', 'Heure prévue', 'Salle', 'Groupe', 'Heure réelle de début', 'Heure réelle de fin', 'Séance réalisée', 'Motif si partielle ou non réalisée', 'Chapitre traité', 'Pourcentage d’avancement cumulé du module', 'Nombre d’heures réalisées', 'Observations', 'Niveau', 'Nombre d’étudiants total', 'Nombre d’étudiants absents', 'Type de séance'];
  const rows = [
    ['27/10/2026 17:02', `${e.nom} ${e.prenom}`, m.intitule, 'TP', 'Non', '27/10/2026', '13:10', 'Labo 2', 'G2', '13:15', '14:40', 'oui', '', 'Étalonnage d’un manomètre', '40', '1,4', '', 'L3', '14', '1', 'présentielle'],
    ['27/10/2026 18:10', 'Enseignant inconnu', m.intitule, 'Cours', 'Non', '27/10/2026', '08:00', 'Salle 104', 'Section', '08:00', '09:30', 'oui', '', '', '35', '1,5', '', 'L3', '28', '2', 'présentielle'],
    ['26/10/2026 12:45', `${e.nom} ${e.prenom}`, m.intitule, 'TP', 'Non', '26/10/2026', '09:40', 'Labo 1', 'G1', '09:40', '11:10', 'oui', '', 'Vérification d’une balance', '38', '1,5', '', 'L3', '14', '17', 'présentielle'],
    [ex.horodatage.replace('T', ' '), `${exE.nom} ${exE.prenom}`, exM.intitule, ex.type, 'Non', D.fr(ex.date), ex.heurePrevue, ex.salle, ex.groupe, ex.debutReel, ex.finReel, 'oui', '', ex.chapitre, String(ex.avancement), String(ex.heures).replace('.', ','), '', ex.niveau, String(ex.effectif), String(ex.absents), 'présentielle'],
    ['28/10/2026 10:30', `${e.prenom} ${e.nom}`, m.code, 'Cours', 'Non', '28/10/2026', '08:00', 'Salle 110', 'Section', '08:20', '09:30', 'partiellement', 'Panne de matériel', 'Traçabilité métrologique', '41', '1,1', 'Vidéoprojecteur en panne', 'L3', '28', '3', 'présentielle'],
  ];
  return [H, ...rows].map((r) => r.map((c) => (/[;"]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(';')).join('\n');
}

/* ---------- Import PROGRES (nouveaux inscrits) ---------- */
function importProgres(text, deptId, dryRun) {
  const rows = parseCSV(text); if (rows.length < 2) return { error: 'Le fichier ne contient aucune ligne.' };
  const h = rows[0].map(norm);
  const col = (...names) => h.findIndex((x) => names.some((n) => x === n || x.includes(n)));
  const c = { mat: col('matricule'), nom: col('nom'), prenom: col('prenom'), genre: col('sexe', 'genre'), niveau: col('niveau'), naiss: col('date de naissance', 'naissance') };
  if (c.prenom === c.nom) c.nom = h.findIndex((x) => x === 'nom');
  if (c.mat < 0 || c.nom < 0 || c.prenom < 0) return { error: 'Colonnes « matricule », « nom » et « prénom » obligatoires.' };
  const existing = new Set(S.etudiants.map((e) => e.matricule));
  const created = []; const rejected = [];
  rows.slice(1).forEach((r, i) => {
    const mat = (r[c.mat] || '').trim();
    if (!mat) { rejected.push({ line: i + 2, raison: 'Matricule vide' }); return; }
    if (existing.has(mat)) { rejected.push({ line: i + 2, raison: `Matricule ${mat} déjà présent` }); return; }
    existing.add(mat);
    const g = norm(r[c.genre] || ''); const niv = (r[c.niveau] || 'L1').trim().toUpperCase();
    const e = { id: nextId('ETU'), matricule: mat, nom: (r[c.nom] || '').trim().toUpperCase(), prenom: (r[c.prenom] || '').trim(), genre: g.startsWith('f') ? 'Féminin' : 'Masculin',
      dateNaissance: c.naiss >= 0 ? parseDateAny(r[c.naiss]) : '', lieuNaissance: '', email: '', telephone: '', deptId, source: 'PROGRES' };
    created.push({ e, ins: { id: nextId('INS'), etudiantId: e.id, anneeId: S.anneeCourante, deptId, niveau: S.ref.niveaux.includes(niv) ? niv : 'L1', groupe: 'G1', statut: 'Actif',
      decision: 'En instance', moyenne: null, dettes: 0, diplome: 'Pas concerné', mention: '', situation: '', observation: 'Import PROGRES' } });
  });
  if (!dryRun) created.forEach((x) => { S.etudiants.push(x.e); S.inscriptions.push(x.ins); });
  return { lus: rows.length - 1, created, rejected, warned: [] };
}
function sampleProgresCSV() {
  const any = S.etudiants[3];
  return ['Matricule;Nom;Prénom;Sexe;Niveau;Date de naissance',
    '202609990011;SAIDI;Rym;F;L1;14/03/2008', '202609990012;MERABET;Akram;M;L1;02/11/2007', '202609990013;BOUKHARI;Ines;F;L1;21/06/2008',
    `${any.matricule};${any.nom.toUpperCase()};${any.prenom};M;L1;01/01/2008`].join('\n');
}
