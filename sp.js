'use strict';
/* JuniorPro — étape 3 : sensibilisations, statistiques, rapports, comptabilité */

const THEMES = ['Paludisme', 'Hypertension artérielle', 'Diabète et alimentation', 'Gestes et postures', 'Port des EPI', 'IST / VIH', 'Hygiène des mains', 'Addictions (tabac, alcool)', 'Premiers secours', 'Santé mentale et stress', 'Hépatites', 'Drépanocytose'];
const SENS_TYPES = ['Causerie en entreprise', 'Causerie communautaire', 'Formation secourisme', 'Journée de dépistage', 'Autre'];
const REC_CATS = ['Consultation', 'Certificat', 'Visite médicale du travail', 'Acte / soin', 'Autre recette'];
const DEP_CATS = ['Loyer', 'Consommables médicaux', 'Médicaments', 'Transport', 'Téléphone / internet', 'Électricité / eau', 'Salaires', 'Matériel', 'Autre dépense'];
const PAY_MODES = ['Espèces', 'Mobile money', 'Virement', 'Chèque'];
const num = (v) => Number(String(v ?? '').replace(/\s/g, '').replace(',', '.')) || 0;
const inRange = (d, a, b) => !!d && d >= a && d <= b;
const pct = (n, t) => (t ? Math.round((n / t) * 100) : 0);

/* ---------- périodes */
function periodOf(kind, ref, from, to) {
  const t = ref || todayISO(); const y = +t.slice(0, 4), mo = +t.slice(5, 7);
  const last = (yy, mm) => new Date(yy, mm, 0).getDate();
  if (kind === 'mois') return [`${y}-${pad(mo, 2)}-01`, `${y}-${pad(mo, 2)}-${last(y, mo)}`];
  if (kind === 'trim') { const q = Math.floor((mo - 1) / 3); return [`${y}-${pad(q * 3 + 1, 2)}-01`, `${y}-${pad(q * 3 + 3, 2)}-${last(y, q * 3 + 3)}`]; }
  if (kind === 'annee') return [`${y}-01-01`, `${y}-12-31`];
  return [from || `${y}-01-01`, to || t];
}
function periodLabel(a, b) { return a.slice(0, 7) === b.slice(0, 7) && a.endsWith('-01') ? new Date(a + 'T12:00:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : `du ${fmtDate(a)} au ${fmtDate(b)}`; }
function periodPicker(id, st) {
  return `<div class="row" id="${id}" style="margin-bottom:14px">
    <label class="f" style="max-width:190px">Période<select name="kind">${[['mois', 'Mois'], ['trim', 'Trimestre'], ['annee', 'Année'], ['perso', 'Personnalisée']].map(([v, l]) => `<option value="${v}" ${st.kind === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="f" style="max-width:190px">${st.kind === 'perso' ? 'Du' : 'Contenant le'}<input type="date" name="ref" value="${esc(st.kind === 'perso' ? st.from : st.ref)}"></label>
    ${st.kind === 'perso' ? `<label class="f" style="max-width:190px">Au<input type="date" name="to" value="${esc(st.to)}"></label>` : ''}</div>`;
}
function readPeriod(box, st) { const k = $('[name=kind]', box).value; const r = $('[name=ref]', box).value; const to = $('[name=to]', box); if (k === 'perso') { st.from = r || st.from; st.to = (to && to.value) || st.to || todayISO(); } else st.ref = r || todayISO(); st.kind = k; }

/* ---------- barres */
function bars(rows, color = 'var(--brand)', total) {
  if (!rows.length) return '<div class="empty small">Aucune donnée sur la période.</div>';
  const max = Math.max(...rows.map((r) => r[1]), 1);
  return `<div style="display:flex;flex-direction:column;gap:8px">${rows.map(([l, n]) => `<div style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) 74px;gap:10px;align-items:center;font-size:13px"><span>${esc(l)}</span><div style="height:12px;border-radius:4px;background:#EDF3F2"><div style="height:12px;border-radius:4px;background:${color};width:${Math.max(2, Math.round((n / max) * 100))}%"></div></div><span style="text-align:right;font-weight:600">${n}${total ? ` · ${pct(n, total)} %` : ''}</span></div>`).join('')}</div>`;
}
const countBy = (arr, fn) => { const o = new Map(); for (const x of arr) { const ks = [].concat(fn(x)).filter((k) => k !== undefined && k !== null && k !== ''); for (const k of ks) o.set(k, (o.get(k) || 0) + 1); } return [...o.entries()].sort((a, b) => b[1] - a[1]); };
const kpi = (l, v, s) => `<div class="card" style="margin:0"><div class="small muted">${l}</div><div style="font:800 26px Manrope,Inter,system-ui,sans-serif;margin-top:2px">${v}</div>${s ? `<div class="small muted">${s}</div>` : ''}</div>`;
const kgrid = (items) => `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(160px,1fr));margin-bottom:18px">${items.join('')}</div>`;

/* ---------- calcul des statistiques */
const AGE_BANDS = [['0–4', 0, 4], ['5–14', 5, 14], ['15–24', 15, 24], ['25–34', 25, 34], ['35–49', 35, 49], ['50–64', 50, 64], ['65 et +', 65, 200]];
function yearsAt(dob, at) { if (!dob) return null; const a = new Date(dob + 'T12:00:00'), b = new Date((at || todayISO()) + 'T12:00:00'); let y = b.getFullYear() - a.getFullYear(); if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) y--; return y; }
function computeStats(a, b, opt = {}) {
  const pats = new Map(Data.list('patient').map((p) => [p.id, p]));
  let cs = Data.list('consult').filter((c) => inRange(c.date, a, b));
  if (opt.dom === 'mg') cs = cs.filter((c) => !c.mt);
  if (opt.dom === 'mt') cs = cs.filter((c) => c.mt);
  if (opt.lieu) cs = cs.filter((c) => (c.lieu || '') === opt.lieu);
  if (opt.soc) cs = cs.filter((c) => c.societeId === opt.soc || ((pats.get(c.patientId) || {}).trav || {}).societeId === opt.soc);
  const firstOf = {}; for (const c of Data.list('consult')) if (!firstOf[c.patientId] || c.date < firstOf[c.patientId]) firstOf[c.patientId] = c.date;
  const pids = [...new Set(cs.map((c) => c.patientId))];
  const ps = pids.map((id) => pats.get(id)).filter(Boolean);
  const ages = cs.map((c) => yearsAt((pats.get(c.patientId) || {}).dob, c.date)).filter((x) => x !== null);
  const H = ps.filter((p) => p.sexe === 'Masculin').length, Fm = ps.filter((p) => p.sexe === 'Féminin').length;
  const pyr = AGE_BANDS.map(([l, lo, hi]) => { const inB = (p) => { const y = yearsAt(p.dob, b); return y !== null && y >= lo && y <= hi; }; return [l, ps.filter((p) => p.sexe === 'Masculin' && inB(p)).length, ps.filter((p) => p.sexe === 'Féminin' && inB(p)).length]; });
  // dernière consultation de chaque patient dans la période, pour les facteurs de risque
  const lastC = {}; for (const c of cs) if (!lastC[c.patientId] || c.date > lastC[c.patientId].date) lastC[c.patientId] = c;
  const has = (p, re) => re.test([(p.ant || {}).medicaux, ...cs.filter((c) => c.patientId === p.id).map((c) => [c.diagnostic, c.diagAssocies].join(' '))].join(' '));
  const imc = (p) => { const c = lastC[p.id]; return c && c.const ? num(c.const.imc) : 0; };
  const adults = ps.filter((p) => (yearsAt(p.dob, b) ?? 99) >= 15);
  const habit = (h) => ps.filter((p) => ((p.ant || {}).habitudes || []).includes(h)).length;
  const risks = [
    ['Hypertension artérielle', ps.filter((p) => has(p, /hta|hypertension/i)).length],
    ['Diabète', ps.filter((p) => has(p, /diab/i)).length],
    ['Surpoids (IMC 25 à 29,9)', adults.filter((p) => imc(p) >= 25 && imc(p) < 30).length],
    ['Obésité (IMC 30 et +)', adults.filter((p) => imc(p) >= 30).length],
    ['Tabac', habit('Tabac')], ['Alcool', habit('Alcool')], ['Sédentarité', habit('Sédentarité')], ['Automédication', habit('Automédication')],
  ];
  // évolution sur 12 mois glissants jusqu'à la fin de période
  const end = new Date(b + 'T12:00:00'); const months = [];
  for (let i = 11; i >= 0; i--) { const d = new Date(end.getFullYear(), end.getMonth() - i, 1, 12); months.push(d.toISOString().slice(0, 7)); }
  const allC = Data.list('consult');
  const topDiag = (countBy(cs, (c) => c.diagnostic)[0] || [])[0];
  const evo = months.map((mo) => [mo, allC.filter((c) => (c.date || '').startsWith(mo)).length, topDiag ? allC.filter((c) => (c.date || '').startsWith(mo) && c.diagnostic === topDiag).length : 0]);
  // médecine du travail
  const mt = cs.filter((c) => c.mt);
  const ats = Data.list('atmp').filter((x) => inRange(x.date, a, b) && (!opt.soc || x.societeId === opt.soc));
  const sens = Data.list('sensib').filter((x) => inRange(x.date, a, b) && x.statut !== 'Prévue' && (!opt.soc || x.societeId === opt.soc));
  const lieuxV = Data.list('visitelieu').filter((x) => inRange(x.date, a, b) && (!opt.soc || x.societeId === opt.soc));
  return {
    a, b, cs, ps, mt, ats, sens, lieuxV, months, evo, topDiag, pyr, risks,
    n: cs.length, patients: ps.length, nouveaux: pids.filter((id) => inRange(firstOf[id], a, b)).length,
    ageMoy: ages.length ? Math.round(ages.reduce((s, x) => s + x, 0) / ages.length) : null,
    H, F: Fm, enfants: cs.filter((c) => (yearsAt((pats.get(c.patientId) || {}).dob, c.date) ?? 99) < 15).length,
    diags: countBy(cs, (c) => c.diagnostic).slice(0, 10),
    motifs: countBy(cs.filter((c) => !c.mt), (c) => (c.motif || '').trim().replace(/^./, (x) => x.toUpperCase())).slice(0, 8),
    pros: countBy(ps, (p) => p.profession).slice(0, 8),
    lieux: countBy(cs, (c) => c.lieu || 'Non précisé'),
    matri: countBy(ps, (p) => p.matrimonial || 'Non précisé'),
    orient: cs.filter((c) => (c.orientation || '').trim()).length,
    vtypes: countBy(mt, (c) => c.visiteType), apts: countBy(mt, (c) => c.aptitude || 'Non renseigné'),
    expos: countBy(cs, (c) => c.expositions || []).slice(0, 8),
    atTypes: countBy(ats, (x) => x.type), sieges: countBy(ats.filter((x) => x.type !== 'Maladie professionnelle'), (x) => x.siege).slice(0, 6),
    itt: ats.reduce((s, x) => s + num(x.itt), 0),
    sensN: sens.length, sensH: sens.reduce((s, x) => s + num(x.hommes), 0), sensF: sens.reduce((s, x) => s + num(x.femmes), 0), themes: countBy(sens, (x) => x.theme),
    certifs: Data.list('certif').filter((x) => inRange(x.date, a, b)).length,
  };
}

/* =========================================================
   SENSIBILISATIONS
   ========================================================= */
ROUTES.sensib = (m, r) => {
  if (r.id) return sensForm(m, r);
  const list = Data.list('sensib').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const yr = todayISO().slice(0, 4);
  const done = list.filter((x) => x.statut !== 'Prévue' && (x.date || '').startsWith(yr));
  const part = done.reduce((s, x) => s + num(x.hommes) + num(x.femmes), 0);
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Santé publique</div><h1>Sensibilisations</h1></div><a class="btn pri" href="#/sensib/new">+ Nouvelle séance</a></div>
    ${kgrid([kpi('Séances réalisées ' + yr, done.length), kpi('Personnes sensibilisées', part), kpi('Séances prévues', list.filter((x) => x.statut === 'Prévue' && x.date >= todayISO()).length)])}
    <div class="card">${list.length ? `<div class="scroll"><table class="t"><thead><tr><th>Date</th><th>Thème</th><th>Type · lieu</th><th>Participants</th><th>Statut</th></tr></thead><tbody>${list.map((x) => `<tr class="click" data-href="#/sensib/${x.id}"><td>${fmtDate(x.date)}</td><td><b>${esc(x.theme)}</b></td><td>${esc(x.type)}<div class="small muted">${esc([(Data.get(x.societeId) || {}).nom, x.lieu].filter(Boolean).join(' · '))}</div></td><td>${x.statut === 'Prévue' ? (x.inscrits ? esc(x.inscrits) + ' inscrits' : '—') : `${num(x.hommes) + num(x.femmes)} <span class="small muted">(${num(x.hommes)} H · ${num(x.femmes)} F)</span>`}</td><td><span class="pill ${x.statut === 'Prévue' ? 'warn' : 'ok'}">${esc(x.statut || 'Réalisée')}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Aucune séance enregistrée.</div>'}</div>`;
};
function sensForm(m, r) {
  const isNew = r.id === 'new';
  const x = isNew ? { date: todayISO(), type: SENS_TYPES[0], statut: 'Réalisée' } : Data.get(r.id);
  if (!x) { m.innerHTML = '<div class="empty">Séance introuvable.</div>'; return; }
  m.innerHTML = `<div class="page-head"><div><div class="crumb"><a href="#/sensib">Sensibilisations</a> / ${isNew ? 'Nouvelle séance' : fmtDate(x.date)}</div><h1>${isNew ? 'Nouvelle séance' : esc(x.theme || 'Séance')}</h1></div></div>
    <form id="xf" class="card"><div class="grid">
      <label class="f">Thème *<input name="theme" list="themes" value="${esc(x.theme)}" required placeholder="Choisir ou écrire"></label><datalist id="themes">${THEMES.map((t) => `<option value="${esc(t)}">`).join('')}</datalist>
      ${FS('Type', 'type', x.type, SENS_TYPES)}<label class="f">Société (facultatif)<select name="societeId">${societeOptions(x.societeId)}</select></label>${F('Lieu', 'lieu', x.lieu, 'placeholder="Atelier, quartier, école…"')}
      ${F('Date', 'date', x.date, 'type="date" required')}${F('Heure', 'heure', x.heure, 'type="time"')}${FS('Statut', 'statut', x.statut, ['Réalisée', 'Prévue'])}${F('Inscrits (si prévue)', 'inscrits', x.inscrits, 'inputmode="numeric"')}
      ${F('Participants hommes', 'hommes', x.hommes, 'inputmode="numeric"')}${F('Participants femmes', 'femmes', x.femmes, 'inputmode="numeric"')}</div>
      <div class="grid lg" style="margin-top:12px">${FT('Messages clés', 'messages', x.messages, 4)}${FT('Observations (questions, difficultés, suites à donner)', 'obs', x.obs, 4)}</div>
      <div class="actions" style="margin-top:14px">${isNew ? '' : '<button type="button" class="btn danger" id="delX">Supprimer</button>'}<button type="button" class="btn" id="prX">Imprimer le compte rendu</button><button class="btn pri">Enregistrer</button></div></form>`;
  const f = $('#xf');
  const save = async () => { if (!f.reportValidity()) return false; Object.assign(x, readForm(f)); await Data.save('sensib', x); toast('Séance enregistrée'); if (isNew) history.replaceState(null, '', '#/sensib/' + x.id); return true; };
  f.onsubmit = async (e) => { e.preventDefault(); if (await save()) location.hash = '#/sensib'; };
  $('#prX').onclick = async () => { if (await save()) printSheet(`<div class="sheet">${sheetHead(x.date)}<div class="ttl">COMPTE RENDU DE SENSIBILISATION</div><div class="sub">${esc(x.theme)}</div>
    <div>Type : <b>${esc(x.type)}</b><br>Lieu : <b>${esc([(Data.get(x.societeId) || {}).nom, x.lieu].filter(Boolean).join(' · ') || '—')}</b><br>Date : <b>${fmtDate(x.date)}</b>${x.heure ? ' à ' + esc(x.heure) : ''}<br>Participants : <b>${num(x.hommes) + num(x.femmes)}</b> (${num(x.hommes)} hommes, ${num(x.femmes)} femmes)</div>
    <div><b style="color:var(--brand-dk)">Messages clés</b><div class="body">${esc(x.messages || '—')}</div></div><div><b style="color:var(--brand-dk)">Observations</b><div class="body">${esc(x.obs || '—')}</div></div>${sheetSig()}</div>`); };
  const d = $('#delX'); if (d) d.onclick = async () => { if (confirm('Supprimer cette séance ?')) { await Data.remove(x.id); location.hash = '#/sensib'; } };
}

/* =========================================================
   STATISTIQUES
   ========================================================= */
const statState = { kind: 'mois', ref: '', from: '', to: '', dom: '', lieu: '', soc: '' };
ROUTES.stats = (m) => {
  const st = statState; st.ref = st.ref || todayISO();
  const draw = () => {
    const [a, b] = periodOf(st.kind, st.ref, st.from, st.to);
    const S = computeStats(a, b, st);
    const ratio = S.F ? (S.H / S.F).toFixed(2).replace('.', ',') : '—';
    const maxPyr = Math.max(1, ...S.pyr.map(([, h, f]) => Math.max(h, f)));
    const maxEvo = Math.max(1, ...S.evo.map((x) => x[1]));
    m.innerHTML = `<div class="page-head"><div><div class="crumb">Calculées automatiquement à partir des consultations, visites et actions enregistrées</div><h1>Statistiques épidémiologiques</h1></div>
        <div class="actions"><button class="btn" id="csv">Exporter (tableur)</button><a class="btn pri" href="#/rapports">Faire un rapport</a></div></div>
      <div id="per">${periodPicker('pp', st)}</div>
      <div class="row" style="margin:-4px 0 16px">
        <label class="f" style="max-width:200px">Domaine<select id="fDom"><option value="">Tous</option><option value="mg" ${st.dom === 'mg' ? 'selected' : ''}>Médecine générale</option><option value="mt" ${st.dom === 'mt' ? 'selected' : ''}>Médecine du travail</option></select></label>
        <label class="f" style="max-width:220px">Lieu de consultation<select id="fLieu"><option value="">Tous</option>${[...new Set(Data.list('consult').map((c) => c.lieu).filter(Boolean))].map((l) => `<option ${l === st.lieu ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="f" style="max-width:220px">Société<select id="fSoc"><option value="">Toutes</option>${societes().map((s) => `<option value="${s.id}" ${s.id === st.soc ? 'selected' : ''}>${esc(s.nom)}</option>`).join('')}</select></label></div>
      <p class="muted" style="margin-top:-6px">Période : <b>${esc(periodLabel(a, b))}</b></p>
      ${kgrid([kpi('Consultations', S.n, `${S.mt.length} visite(s) de médecine du travail`), kpi('Patients distincts', S.patients, `dont ${S.nouveaux} nouveau(x)`), kpi('Âge moyen', S.ageMoy === null ? '—' : S.ageMoy + ' ans'), kpi('Sex-ratio H/F', ratio, `${S.H} H · ${S.F} F`), kpi('Moins de 15 ans', pct(S.enfants, S.n) + ' %', `${S.enfants} consultation(s)`), kpi('Patients référés', S.orient), kpi('Certificats délivrés', S.certifs)])}
      <h2 style="color:var(--brand-dk);margin:6px 0 12px">Morbidité et population</h2>
      <div class="grid lg">
        <div class="card" style="margin:0"><h3 style="margin-bottom:12px">Top 10 des pathologies (diagnostics retenus)</h3>${bars(S.diags, 'var(--brand)', S.n)}</div>
        <div class="card" style="margin:0"><h3 style="margin-bottom:12px">Motifs de consultation les plus fréquents</h3>${bars(S.motifs, '#2F6BB3', S.n - S.mt.length)}</div>
        <div class="card" style="margin:0"><h3 style="margin-bottom:12px">Répartition par profession</h3>${bars(S.pros, '#D9822B', S.patients)}</div>
        <div class="card" style="margin:0"><h3 style="margin-bottom:12px">Lieux de consultation</h3>${bars(S.lieux, '#6B7C7A', S.n)}<h3 style="margin:16px 0 12px">Situation matrimoniale</h3>${bars(S.matri, '#6B7C7A', S.patients)}</div>
      </div>
      <div class="grid lg" style="margin-top:18px">
        <div class="card" style="margin:0"><h3>Pyramide des âges (patients vus)</h3><div class="row small" style="gap:14px;margin:6px 0 12px"><span>■ <span style="color:var(--brand)">Hommes</span> ${S.H}</span><span>■ <span style="color:#D9822B">Femmes</span> ${S.F}</span></div>
          <div style="display:flex;flex-direction:column;gap:6px">${S.pyr.slice().reverse().map(([l, h, f]) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 62px minmax(0,1fr);gap:8px;align-items:center;font-size:12px"><div style="display:flex;justify-content:flex-end;align-items:center;gap:6px"><span>${h || ''}</span><div style="height:14px;border-radius:4px 0 0 4px;background:var(--brand);width:${(h / maxPyr) * 100}%"></div></div><b style="text-align:center">${l}</b><div style="display:flex;align-items:center;gap:6px"><div style="height:14px;border-radius:0 4px 4px 0;background:#D9822B;width:${(f / maxPyr) * 100}%"></div><span>${f || ''}</span></div></div>`).join('')}</div></div>
        <div class="card" style="margin:0"><h3>Évolution sur 12 mois</h3><div class="row small" style="gap:14px;margin:6px 0 12px"><span style="color:#5EA89F">■ Consultations</span>${S.topDiag ? `<span style="color:#E0574F">■ ${esc(S.topDiag)}</span>` : ''}</div>
          <div style="display:flex;align-items:flex-end;gap:5px;height:160px;border-bottom:1px solid var(--line)">${S.evo.map(([mo, c, d]) => `<div title="${mo} : ${c} consultation(s)" style="flex:1;display:flex;gap:2px;align-items:flex-end;height:100%"><div style="flex:1;background:#9DCFC8;border-radius:3px 3px 0 0;height:${(c / maxEvo) * 100}%"></div><div style="flex:1;background:#E0574F;border-radius:3px 3px 0 0;height:${(d / maxEvo) * 100}%"></div></div>`).join('')}</div>
          <div style="display:flex;gap:5px;font-size:10px;color:var(--muted);margin-top:4px">${S.evo.map(([mo]) => `<span style="flex:1;text-align:center">${new Date(mo + '-15').toLocaleDateString('fr-FR', { month: 'short' })}</span>`).join('')}</div></div>
      </div>
      <h2 style="color:var(--brand-dk);margin:22px 0 12px">Facteurs de risque et habitudes de vie <span class="small muted" style="font-weight:400">(parmi les ${S.patients} patients vus)</span></h2>
      ${kgrid(S.risks.map(([l, n]) => kpi(l, pct(n, l.startsWith('Surpoids') || l.startsWith('Obésité') ? S.ps.filter((p) => (yearsAt(p.dob, b) ?? 99) >= 15).length : S.patients) + ' %', `${n} patient(s)`)))}
      <h2 style="color:var(--brand-dk);margin:6px 0 12px">Médecine du travail</h2>
      ${kgrid([kpi('Visites réalisées', S.mt.length), kpi('Aptes', pct((S.apts.find((x) => x[0] === 'Apte') || [0, 0])[1], S.mt.length) + ' %'), kpi('Accidents du travail', S.ats.filter((x) => x.type === 'Accident du travail').length, `${S.ats.filter((x) => x.type === 'Accident de trajet').length} de trajet`), kpi('Jours d’ITT', S.itt), kpi('Maladies professionnelles', S.ats.filter((x) => x.type === 'Maladie professionnelle').length), kpi('Visites des lieux', S.lieuxV.length)])}
      <div class="grid lg">
        <div class="card" style="margin:0"><h3 style="margin-bottom:12px">Visites par type</h3>${bars(S.vtypes, 'var(--brand)')}</div>
        <div class="card" style="margin:0"><h3 style="margin-bottom:12px">Avis d’aptitude</h3>${bars(S.apts, '#D9822B', S.mt.length)}</div>
        <div class="card" style="margin:0"><h3 style="margin-bottom:12px">Expositions les plus fréquentes</h3>${bars(S.expos, '#D9822B')}</div>
        <div class="card" style="margin:0"><h3 style="margin-bottom:12px">Siège des lésions (accidents)</h3>${bars(S.sieges, '#E0574F')}</div>
      </div>
      <h2 style="color:var(--brand-dk);margin:22px 0 12px">Santé publique</h2>
      ${kgrid([kpi('Séances de sensibilisation', S.sensN), kpi('Personnes sensibilisées', S.sensH + S.sensF, `${S.sensH} H · ${S.sensF} F`)])}
      <div class="card"><h3 style="margin-bottom:12px">Thèmes abordés</h3>${bars(S.themes, '#2F6BB3')}</div>`;
    const pp = $('#pp'); pp.onchange = () => { readPeriod(pp, st); draw(); };
    $('#fDom').onchange = (e) => { st.dom = e.target.value; draw(); };
    $('#fLieu').onchange = (e) => { st.lieu = e.target.value; draw(); };
    $('#fSoc').onchange = (e) => { st.soc = e.target.value; draw(); };
    $('#csv').onclick = () => exportCSV(S);
  };
  draw();
};
function exportCSV(S) {
  const rows = [['Indicateur', 'Valeur'], ['Période', `${fmtDate(S.a)} - ${fmtDate(S.b)}`], ['Consultations', S.n], ['Patients distincts', S.patients], ['Nouveaux patients', S.nouveaux], ['Âge moyen', S.ageMoy ?? ''], ['Hommes', S.H], ['Femmes', S.F], ['Consultations moins de 15 ans', S.enfants], [''], ['Diagnostic', 'Cas']];
  S.diags.forEach((d) => rows.push(d)); rows.push([''], ['Tranche d’âge', 'Hommes', 'Femmes']); S.pyr.forEach((x) => rows.push(x));
  rows.push([''], ['Facteur de risque', 'Patients']); S.risks.forEach((x) => rows.push(x));
  rows.push([''], ['Type de visite (MT)', 'Nombre']); S.vtypes.forEach((x) => rows.push(x)); rows.push(['Avis d’aptitude', 'Nombre']); S.apts.forEach((x) => rows.push(x));
  rows.push([''], ['Accidents et MP', 'Nombre']); S.atTypes.forEach((x) => rows.push(x)); rows.push(['Jours d’ITT', S.itt]);
  rows.push([''], ['Sensibilisations', S.sensN], ['Personnes sensibilisées', S.sensH + S.sensF]);
  const csv = '\ufeff' + rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `JuniorPro-statistiques-${S.a}-${S.b}.csv`; document.body.appendChild(a); a.click(); a.remove();
  toast('Fichier exporté : il s’ouvre dans Excel');
}

/* =========================================================
   RAPPORTS
   ========================================================= */
const repState = { kind: 'mois', ref: '', from: '', to: '', soc: '', sec: { act: true, morb: true, pop: true, risk: true, mt: true, sp: true, compta: false } };
const SECTIONS = [['act', 'Activité de consultation'], ['morb', 'Morbidité (pathologies)'], ['pop', 'Population (âge, sexe)'], ['risk', 'Facteurs de risque'], ['mt', 'Médecine du travail'], ['sp', 'Sensibilisations'], ['compta', 'Bilan comptable']];
function reportSheet(st) {
  const [a, b] = periodOf(st.kind, st.ref, st.from, st.to);
  const S = computeStats(a, b, { soc: st.soc });
  const so = Data.get(st.soc);
  const tr = (l, v) => `<tr><td style="padding:3px 0">${l}</td><td style="text-align:right;font-weight:600">${v}</td></tr>`;
  const tb = (rows, tot) => `<table style="width:100%;border-collapse:collapse;font-size:13px">${rows.length ? rows.map(([l, n]) => tr(esc(l), n + (tot ? ` (${pct(n, tot)} %)` : ''))).join('') : tr('—', 0)}</table>`;
  const h = (n, t) => `<div style="font-weight:800;color:var(--brand-dk);margin-top:4px">${n}. ${t}</div>`;
  let i = 0; const out = [];
  if (st.sec.act) out.push(`${h(++i, 'Activité de consultation')}<table style="width:100%;border-collapse:collapse;font-size:13px">${tr('Consultations', S.n)}${tr('dont visites de médecine du travail', S.mt.length)}${tr('Patients distincts', S.patients)}${tr('Nouveaux patients', S.nouveaux)}${tr('Certificats délivrés', S.certifs)}${tr('Patients référés', S.orient)}</table>`);
  if (st.sec.morb) out.push(`${h(++i, 'Morbidité : principales pathologies')}${tb(S.diags, S.n)}`);
  if (st.sec.pop) out.push(`${h(++i, 'Population')}<table style="width:100%;border-collapse:collapse;font-size:13px">${tr('Hommes / femmes', `${S.H} / ${S.F}`)}${tr('Âge moyen', S.ageMoy === null ? '—' : S.ageMoy + ' ans')}${tr('Consultations d’enfants de moins de 15 ans', S.enfants)}</table><table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:4px"><tr><td class="small">Tranche d’âge</td><td class="small" style="text-align:right">Hommes</td><td class="small" style="text-align:right">Femmes</td></tr>${S.pyr.map(([l, hh, ff]) => `<tr><td>${l}</td><td style="text-align:right">${hh}</td><td style="text-align:right">${ff}</td></tr>`).join('')}</table>`);
  if (st.sec.risk) out.push(`${h(++i, 'Facteurs de risque et habitudes de vie')}${tb(S.risks, S.patients)}`);
  if (st.sec.mt) out.push(`${h(++i, 'Médecine du travail')}<div class="ex"><div><u>Visites par type</u>${tb(S.vtypes)}</div><div><u>Avis d’aptitude</u>${tb(S.apts, S.mt.length)}</div></div><table style="width:100%;border-collapse:collapse;font-size:13px">${tr('Accidents du travail', S.ats.filter((x) => x.type === 'Accident du travail').length)}${tr('Accidents de trajet', S.ats.filter((x) => x.type === 'Accident de trajet').length)}${tr('Maladies professionnelles', S.ats.filter((x) => x.type === 'Maladie professionnelle').length)}${tr('Jours d’ITT', S.itt)}${tr('Visites des lieux de travail', S.lieuxV.length)}</table>`);
  if (st.sec.sp) out.push(`${h(++i, 'Sensibilisations')}<table style="width:100%;border-collapse:collapse;font-size:13px">${tr('Séances réalisées', S.sensN)}${tr('Personnes sensibilisées', `${S.sensH + S.sensF} (${S.sensH} H, ${S.sensF} F)`)}</table>${S.themes.length ? `<div class="small" style="margin-top:4px">Thèmes : ${S.themes.map(([t, n]) => `${esc(t)} (${n})`).join(', ')}</div>` : ''}`);
  if (st.sec.compta) { const C = comptaTotals(a, b); out.push(`${h(++i, 'Bilan comptable')}<table style="width:100%;border-collapse:collapse;font-size:13px">${tr('Recettes du cabinet', money(C.rec))}${tr('Facturation sociétés encaissée', money(C.fac))}${tr('Dépenses', money(C.dep))}${tr('Solde', money(C.rec + C.fac - C.dep))}${tr('Factures en attente de paiement', money(C.attente))}</table>`); }
  return `<div class="sheet">${sheetHead(todayISO())}<div class="ttl">RAPPORT D’ACTIVITÉ</div><div class="sub">Période ${esc(periodLabel(a, b))}${so ? ' · ' + esc(so.nom) : ''}</div>${out.join('')}
    <div class="small" style="color:#555">Données agrégées et anonymes, calculées à partir des dossiers enregistrés dans JuniorPro.</div>${sheetSig()}</div>`;
}
ROUTES.rapports = (m) => {
  const st = repState; st.ref = st.ref || todayISO();
  const draw = () => {
    m.innerHTML = `<div class="page-head"><div><div class="crumb">Santé publique</div><h1>Rapports</h1></div></div>
      <div class="row" style="align-items:flex-start;gap:20px">
        <div class="card" style="flex:1 1 300px;margin:0"><h2>Paramètres</h2>${periodPicker('rp', st)}
          <label class="f" style="margin-bottom:12px">Société (facultatif)<select id="rSoc"><option value="">Toute l’activité</option>${societes().map((s) => `<option value="${s.id}" ${s.id === st.soc ? 'selected' : ''}>${esc(s.nom)}</option>`).join('')}</select></label>
          <fieldset class="box"><legend>Sections à inclure</legend><div style="display:flex;flex-direction:column">${SECTIONS.map(([k, l]) => `<label class="chk"><input type="checkbox" data-sec="${k}" ${st.sec[k] ? 'checked' : ''}>${l}</label>`).join('')}</div></fieldset>
          <div class="actions" style="margin-top:14px"><button class="btn pri" id="rPrint">Imprimer / enregistrer en PDF</button></div></div>
        <div class="preview-wrap" style="flex:1.4 1 400px"><div id="rPrev"></div></div></div>`;
    $('#rPrev').innerHTML = reportSheet(st);
    const rp = $('#rp'); rp.onchange = () => { readPeriod(rp, st); draw(); };
    $('#rSoc').onchange = (e) => { st.soc = e.target.value; draw(); };
    $$('[data-sec]').forEach((c) => c.onchange = () => { st.sec[c.dataset.sec] = c.checked; $('#rPrev').innerHTML = reportSheet(st); });
    $('#rPrint').onclick = () => printSheet(reportSheet(st));
  };
  draw();
};

/* =========================================================
   COMPTABILITÉ
   ========================================================= */
function comptaTotals(a, b) {
  const mv = Data.list('compta').filter((x) => inRange(x.date, a, b));
  const fa = Data.list('facture');
  const rec = mv.filter((x) => x.sens === 'recette').reduce((s, x) => s + num(x.montant), 0);
  const dep = mv.filter((x) => x.sens === 'depense').reduce((s, x) => s + num(x.montant), 0);
  const fac = fa.filter((x) => x.statut === 'Payée' && inRange(x.paye || x.date, a, b)).reduce((s, x) => s + factTotal(x), 0);
  const attente = fa.filter((x) => x.statut !== 'Payée' && x.statut !== 'Annulée').reduce((s, x) => s + factTotal(x), 0);
  return { mv, rec, dep, fac, attente };
}
const factTotal = (x) => (x.lignes || []).reduce((s, l) => s + num(l.qte || 1) * num(l.pu), 0);
const compState = { kind: 'mois', ref: '', from: '', to: '', tab: 'mv' };
ROUTES.compta = (m, r) => {
  if (r.id) return factureForm(m, r);
  const st = compState; st.ref = st.ref || todayISO();
  const s = Data.settings(); const T = s.tarifs || {};
  const draw = () => {
    const [a, b] = periodOf(st.kind, st.ref, st.from, st.to);
    const C = comptaTotals(a, b);
    const facts = Data.list('facture').sort((x, y) => (y.date || '').localeCompare(x.date || ''));
    m.innerHTML = `<div class="page-head"><div><div class="crumb">Gestion</div><h1>Comptabilité</h1></div>
        <div class="actions"><button class="btn" data-add="depense">+ Dépense</button><a class="btn" href="#/compta/new">+ Facture société</a><button class="btn pri" data-add="recette">+ Recette</button></div></div>
      ${periodPicker('cp', st)}<p class="muted" style="margin-top:-6px">Période : <b>${esc(periodLabel(a, b))}</b> · montants en FCFA</p>
      <div class="row" style="margin-bottom:14px;gap:8px"><span class="small muted">Encaissement rapide :</span>${[['Consultation', T.consult], ['Certificat', T.certif], ['Visite médicale du travail', T.visite]].map(([c, v]) => `<button class="btn sm" data-quick="${esc(c)}" data-amt="${esc(v || '')}">${esc(c)}${v ? ' · ' + money(v) : ''}</button>`).join('')}</div>
      <div id="mvForm"></div>
      ${kgrid([kpi('Recettes du cabinet', money(C.rec)), kpi('Facturation sociétés encaissée', money(C.fac)), kpi('Dépenses', money(C.dep)), `<div class="card dark" style="margin:0"><div class="small" style="color:var(--navtx)">Solde de la période</div><div style="font:800 24px Manrope,Inter,system-ui,sans-serif;margin-top:2px;color:${C.rec + C.fac - C.dep < 0 ? '#FFB4A9' : '#7EE0D3'}">${money(C.rec + C.fac - C.dep)}</div></div>`, kpi('Factures en attente', money(C.attente), 'toutes périodes')])}
      <div class="tabs" id="ctab"><button data-t="mv" class="${st.tab === 'mv' ? 'on' : ''}">Mouvements</button><button data-t="fa" class="${st.tab === 'fa' ? 'on' : ''}">Factures sociétés</button><button data-t="cat" class="${st.tab === 'cat' ? 'on' : ''}">Par catégorie</button><button data-t="tar" class="${st.tab === 'tar' ? 'on' : ''}">Tarifs</button></div>
      <div class="card" id="cbody"></div>`;
    const body = $('#cbody');
    if (st.tab === 'mv') {
      const mv = C.mv.sort((x, y) => (y.date || '').localeCompare(x.date || '') || (y.created || 0) - (x.created || 0));
      body.innerHTML = mv.length ? `<div class="scroll"><table class="t"><thead><tr><th>Date</th><th>Libellé</th><th>Catégorie</th><th>Mode</th><th style="text-align:right">Montant</th></tr></thead><tbody>${mv.map((x) => `<tr class="click" data-mv="${x.id}"><td>${fmtDate(x.date)}</td><td>${esc(x.libelle || x.categorie)}${x.patientId ? `<div class="small muted">${esc(fullName(Data.get(x.patientId)))}</div>` : ''}</td><td>${esc(x.categorie)}</td><td>${esc(x.mode || '')}</td><td style="text-align:right;font-weight:700;color:${x.sens === 'depense' ? 'var(--bad)' : 'var(--brand-dk)'}">${x.sens === 'depense' ? '− ' : '+ '}${money(x.montant)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Aucun mouvement sur la période.</div>';
    } else if (st.tab === 'fa') {
      body.innerHTML = facts.length ? `<div class="scroll"><table class="t"><thead><tr><th>N°</th><th>Date</th><th>Société</th><th>Objet</th><th style="text-align:right">Montant</th><th>Statut</th></tr></thead><tbody>${facts.map((x) => `<tr class="click" data-href="#/compta/${x.id}"><td><b>${esc(x.num)}</b></td><td>${fmtDate(x.date)}</td><td>${esc((Data.get(x.societeId) || {}).nom || '')}</td><td>${esc(x.objet || '')}</td><td style="text-align:right;font-weight:700">${money(factTotal(x))}</td><td><span class="pill ${x.statut === 'Payée' ? 'ok' : x.statut === 'Impayée' ? 'bad' : 'warn'}">${esc(x.statut)}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Aucune facture. Créez une facture pour une société suivie.</div>';
    } else if (st.tab === 'cat') {
      const rc = countSum(C.mv.filter((x) => x.sens === 'recette')), dc = countSum(C.mv.filter((x) => x.sens === 'depense'));
      body.innerHTML = `<div class="grid lg"><div><h3 style="margin-bottom:10px">Recettes</h3>${sumBars(rc, 'var(--brand)')}</div><div><h3 style="margin-bottom:10px">Dépenses</h3>${sumBars(dc, '#E0574F')}</div></div>`;
    } else {
      body.innerHTML = `<form id="tf"><p class="muted small" style="margin-top:0">Ces tarifs remplissent automatiquement l’encaissement rapide.</p><div class="grid">${F('Consultation (FCFA)', 'consult', T.consult, 'inputmode="numeric"')}${F('Certificat (FCFA)', 'certif', T.certif, 'inputmode="numeric"')}${F('Visite médicale du travail (FCFA)', 'visite', T.visite, 'inputmode="numeric"')}</div><div class="actions" style="margin-top:12px"><button class="btn pri">Enregistrer les tarifs</button></div></form>`;
      $('#tf').onsubmit = async (e) => { e.preventDefault(); await Data.saveSettings({ tarifs: readForm(e.target) }); toast('Tarifs enregistrés'); ROUTES.compta(m, r); };
    }
    const cp = $('#cp'); cp.onchange = () => { readPeriod(cp, st); draw(); };
    $('#ctab').onclick = (e) => { const bt = e.target.closest('button'); if (bt) { st.tab = bt.dataset.t; draw(); } };
    $$('[data-add]').forEach((bt) => bt.onclick = () => mvForm({ sens: bt.dataset.add, date: todayISO(), categorie: bt.dataset.add === 'recette' ? REC_CATS[0] : DEP_CATS[0], mode: 'Espèces' }));
    $$('[data-quick]').forEach((bt) => bt.onclick = () => mvForm({ sens: 'recette', date: todayISO(), categorie: bt.dataset.quick, montant: bt.dataset.amt, mode: 'Espèces' }));
    $$('[data-mv]').forEach((tr) => tr.onclick = () => mvForm({ ...Data.get(tr.dataset.mv) }));
  };
  const mvForm = (x) => {
    const rec = x.sens === 'recette';
    $('#mvForm').innerHTML = `<form class="card" id="mf" style="border:2px solid ${rec ? 'var(--brand)' : '#E0574F'}"><h2>${x.id ? 'Modifier' : rec ? 'Nouvelle recette' : 'Nouvelle dépense'}</h2>
      <div class="grid">${F('Date', 'date', x.date, 'type="date" required')}<label class="f">Catégorie<input name="categorie" list="cats" value="${esc(x.categorie)}" required></label><datalist id="cats">${(rec ? REC_CATS : DEP_CATS).map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
        ${F('Montant (FCFA) *', 'montant', x.montant, 'inputmode="numeric" required')}${FS('Mode de paiement', 'mode', x.mode, PAY_MODES)}${F('Libellé', 'libelle', x.libelle, 'placeholder="Facultatif"')}
        ${rec ? `<label class="f">Patient (facultatif)<select name="patientId">${patientOptions(x.patientId)}</select></label>` : ''}</div>
      <div class="actions" style="margin-top:12px">${x.id ? '<button type="button" class="btn danger" id="mDel">Supprimer</button>' : ''}<button type="button" class="btn" id="mCancel">Annuler</button><button class="btn pri">Enregistrer</button></div></form>`;
    $('#mf').onsubmit = async (e) => { e.preventDefault(); const v = readForm(e.target); v.montant = String(num(v.montant)); Object.assign(x, v); await Data.save('compta', x); toast(rec ? 'Recette enregistrée' : 'Dépense enregistrée'); draw(); };
    $('#mCancel').onclick = () => { $('#mvForm').innerHTML = ''; };
    const d = $('#mDel'); if (d) d.onclick = async () => { if (confirm('Supprimer ce mouvement ?')) { await Data.remove(x.id); draw(); } };
    $('#mf [name=montant]').focus();
  };
  draw();
};
function countSum(mv) { const o = new Map(); for (const x of mv) o.set(x.categorie || 'Autre', (o.get(x.categorie || 'Autre') || 0) + num(x.montant)); return [...o.entries()].sort((a, b) => b[1] - a[1]); }
function sumBars(rows, color) { if (!rows.length) return '<div class="empty small">Aucune donnée.</div>'; const max = Math.max(...rows.map((r) => r[1]), 1); return `<div style="display:flex;flex-direction:column;gap:8px">${rows.map(([l, n]) => `<div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) 120px;gap:10px;align-items:center;font-size:13px"><span>${esc(l)}</span><div style="height:12px;border-radius:4px;background:#EDF3F2"><div style="height:12px;border-radius:4px;background:${color};width:${Math.max(2, (n / max) * 100)}%"></div></div><span style="text-align:right;font-weight:600">${money(n)}</span></div>`).join('')}</div>`; }

function factureSheet(x) {
  const so = Data.get(x.societeId) || {};
  const tot = factTotal(x);
  return `<div class="sheet">${sheetHead(x.date, 'Facture N° <b>' + esc(x.num) + '</b>')}<div class="ttl">FACTURE</div>
    <div style="align-self:flex-end;min-width:240px;border:1px solid #ccc;border-radius:6px;padding:10px 14px;font-size:13px"><b>${esc(so.nom || '')}</b>${so.lieu ? '<br>' + esc(so.lieu) : ''}${so.immat ? '<br>N° ' + esc(so.immat) : ''}${so.contact ? '<br>À l’attention de : ' + esc(so.contact) : ''}</div>
    ${x.objet ? `<div>Objet : <b>${esc(x.objet)}</b></div>` : ''}
    <table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="background:#EDF3F2"><th style="text-align:left;padding:6px">Désignation</th><th style="padding:6px;text-align:right">Qté</th><th style="padding:6px;text-align:right">Prix unitaire</th><th style="padding:6px;text-align:right">Montant</th></tr></thead>
      <tbody>${(x.lignes || []).filter((l) => l.lib).map((l) => `<tr><td style="padding:6px;border-bottom:1px solid #eee">${esc(l.lib)}</td><td style="padding:6px;text-align:right;border-bottom:1px solid #eee">${num(l.qte || 1)}</td><td style="padding:6px;text-align:right;border-bottom:1px solid #eee">${money(l.pu)}</td><td style="padding:6px;text-align:right;border-bottom:1px solid #eee">${money(num(l.qte || 1) * num(l.pu))}</td></tr>`).join('')}
      <tr><td colspan="3" style="padding:8px 6px;text-align:right;font-weight:800">TOTAL</td><td style="padding:8px 6px;text-align:right;font-weight:800">${money(tot)}</td></tr></tbody></table>
    ${x.echeance ? `<div>À régler avant le <b>${fmtDate(x.echeance)}</b>.</div>` : ''}${x.note ? `<div class="body">${esc(x.note)}</div>` : ''}
    ${sheetSig()}</div>`;
}
function factureForm(m, r) {
  const isNew = r.id === 'new';
  const x = isNew ? { date: todayISO(), statut: 'Envoyée', lignes: [{ lib: 'Forfait médecine du travail', qte: '1', pu: '' }] } : Data.get(r.id);
  if (!x) { m.innerHTML = '<div class="empty">Facture introuvable.</div>'; return; }
  x.lignes = x.lignes && x.lignes.length ? x.lignes : [{ lib: '', qte: '1', pu: '' }];
  m.innerHTML = `<div class="page-head"><div><div class="crumb"><a href="#/compta">Comptabilité</a> / Facture</div><h1>${isNew ? 'Nouvelle facture' : 'Facture ' + esc(x.num)}</h1></div></div>
    <div class="row" style="align-items:flex-start;gap:20px"><form class="card" id="ff" style="flex:1 1 320px;margin:0"><div style="display:flex;flex-direction:column;gap:12px">
      <label class="f">Société *<select name="societeId" required>${societeOptions(x.societeId)}</select></label>
      <div class="grid sm">${F('Date', 'date', x.date, 'type="date"')}${F('À régler avant le', 'echeance', x.echeance, 'type="date"')}</div>
      ${F('Objet', 'objet', x.objet, 'placeholder="Ex. Suivi médical du personnel – décembre 2026"')}
      <div><div style="font-size:13px;font-weight:600;margin-bottom:6px">Lignes</div><div id="fl" style="display:flex;flex-direction:column;gap:8px"></div><button type="button" class="btn sm" id="flAdd" style="margin-top:8px">+ Ligne</button></div>
      ${FT('Mention (facultatif)', 'note', x.note, 2)}
      <div class="grid sm">${FS('Statut', 'statut', x.statut, ['Envoyée', 'Payée', 'Impayée', 'Annulée'])}${F('Payée le', 'paye', x.paye, 'type="date"')}</div>
      <div class="actions">${isNew ? '' : '<button type="button" class="btn danger" id="fDel">Supprimer</button>'}<button type="button" class="btn" id="fSave">Enregistrer</button><button class="btn pri">Enregistrer et imprimer</button></div></div></form>
      <div class="preview-wrap" style="flex:1.3 1 380px"><div id="fPrev"></div></div></div>`;
  const f = $('#ff');
  const drawL = () => { $('#fl').innerHTML = x.lignes.map((l, i) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 60px 110px 32px;gap:6px"><input class="in" data-i="${i}" data-k="lib" value="${esc(l.lib)}" placeholder="Désignation" aria-label="Désignation"><input class="in" data-i="${i}" data-k="qte" value="${esc(l.qte)}" inputmode="numeric" aria-label="Quantité"><input class="in" data-i="${i}" data-k="pu" value="${esc(l.pu)}" inputmode="numeric" placeholder="Prix" aria-label="Prix unitaire"><button type="button" class="btn sm ghost" data-rm="${i}" aria-label="Retirer" style="color:var(--bad);padding:0">×</button></div>`).join(''); };
  const prev = () => { Object.assign(x, readForm(f)); $('#fPrev').innerHTML = factureSheet({ ...x, num: x.num || Data.nextNum('facture', 'F-' + (x.date || todayISO()).slice(0, 4) + '-') }); };
  drawL(); prev();
  $('#fl').oninput = (e) => { const el = e.target; if (el.dataset.i) { x.lignes[+el.dataset.i][el.dataset.k] = el.value; prev(); } };
  $('#fl').onclick = (e) => { const bt = e.target.closest('[data-rm]'); if (bt) { x.lignes.splice(+bt.dataset.rm, 1); if (!x.lignes.length) x.lignes.push({ lib: '', qte: '1', pu: '' }); drawL(); prev(); } };
  $('#flAdd').onclick = () => { x.lignes.push({ lib: '', qte: '1', pu: '' }); drawL(); };
  f.oninput = (e) => { if (!e.target.dataset.i) prev(); };
  f.onchange = (e) => { if (e.target.name === 'statut' && e.target.value === 'Payée' && !f.paye.value) f.paye.value = todayISO(); prev(); };
  const save = async () => {
    if (!f.reportValidity()) return false;
    Object.assign(x, readForm(f)); x.lignes = x.lignes.filter((l) => l.lib && l.lib.trim());
    if (!x.num) x.num = Data.nextNum('facture', 'F-' + (x.date || todayISO()).slice(0, 4) + '-');
    await Data.save('facture', x); toast('Facture ' + x.num + ' enregistrée');
    if (isNew) history.replaceState(null, '', '#/compta/' + x.id);
    return true;
  };
  f.onsubmit = async (e) => { e.preventDefault(); if (await save()) printSheet(factureSheet(x)); };
  $('#fSave').onclick = save;
  const d = $('#fDel'); if (d) d.onclick = async () => { if (confirm('Supprimer cette facture ?')) { await Data.remove(x.id); location.hash = '#/compta'; } };
}

/* ---------- l'agenda montre aussi les sensibilisations prévues */
const _agendaItems = agendaItems;
agendaItems = function (d) { // eslint-disable-line no-func-assign
  const items = _agendaItems(d);
  for (const x of Data.list('sensib')) if (x.date === d && x.statut === 'Prévue') items.push({ titre: 'Sensibilisation : ' + (x.theme || ''), lieu: [(Data.get(x.societeId) || {}).nom, x.lieu].filter(Boolean).join(' · '), debut: x.heure, cat: 'sp', href: '#/sensib/' + x.id, auto: true });
  return items.sort((a, b) => String(a.debut || '99').localeCompare(String(b.debut || '99')));
};
