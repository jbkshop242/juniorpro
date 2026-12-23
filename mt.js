'use strict';
/* JuniorPro — étape 2 : médecine du travail et agenda */

const VTYPES = ["Visite d'embauche", 'Visite périodique', 'Visite de pré-reprise', 'Visite à la demande'];
const APTS = ['Apte', 'Apte avec restrictions', 'Inapte temporaire', 'Inapte définitif'];
const PERIODES = [['6', 'Tous les 6 mois'], ['12', 'Tous les 12 mois'], ['24', 'Tous les 24 mois'], ['36', 'Tous les 36 mois']];
const AT_TYPES = ['Accident du travail', 'Accident de trajet', 'Maladie professionnelle'];
const LESIONS = ['Entorse / foulure', 'Plaie', 'Contusion', 'Fracture', 'Brûlure', 'Corps étranger', 'Luxation', 'Amputation', 'Intoxication', 'Électrisation'];
const SIEGES = ['Tête', 'Œil', 'Cou', 'Dos', 'Thorax', 'Abdomen', 'Épaule', 'Bras / avant-bras', 'Main / doigts', 'Hanche / bassin', 'Genou', 'Jambe', 'Cheville', 'Pied', 'Multiples'];
const LIEU_ACTS = ['Inspection des postes de travail', 'Contrôle du port des EPI', 'Inspection hygiène et sanitaires', "Étude ergonomique d'un poste", 'Vérification des trousses de secours', 'Enquête après accident', 'Mesure d’ambiance (bruit, poussières…)'];
const SUIVIS = ['À faire', 'En cours', 'Appliqué'];
const EV_CATS = [['consult', 'Consultations', '#0F766E', '#E6F4F2'], ['mt', 'Médecine du travail', '#D9822B', '#FDF1E4'], ['sp', 'Santé publique', '#2F6BB3', '#E8F0FA'], ['perso', 'Personnel / administratif', '#6B7C7A', '#EEF1F1']];

/* ---------- outils */
const societes = () => Data.list('societe').sort((a, b) => String(a.nom).localeCompare(String(b.nom), 'fr'));
const societeOptions = (sel) => '<option value="">— Aucune —</option>' + societes().map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.nom)}</option>`).join('');
const posteOf = (socId, posteId) => { const s = Data.get(socId); return s && (s.postes || []).find((p) => p.id === posteId); };
const posteOptions = (socId, sel) => { const s = Data.get(socId); return '<option value="">— Poste —</option>' + ((s && s.postes) || []).map((p) => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(p.nom)}</option>`).join(''); };
const salariesOf = (socId) => Data.list('patient').filter((p) => p.trav && p.trav.societeId === socId);
const visitesOf = (pid) => Data.list('consult').filter((c) => c.mt && c.patientId === pid).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
function addMonths(iso, n) { if (!iso || !n) return ''; const d = new Date(iso + 'T12:00:00'); const day = d.getDate(); d.setMonth(d.getMonth() + Number(n)); if (d.getDate() < day) d.setDate(0); return d.toISOString().slice(0, 10); }
function daysBetween(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
/* Échéance de la prochaine visite d'un salarié */
function dueOf(p) {
  const v = visitesOf(p.id)[0];
  if (v && v.prochaine) return { date: v.prochaine, label: 'Visite périodique', last: v };
  if (v) return { date: '', label: '—', last: v };
  return { date: (p.trav && p.trav.embauche) || todayISO(), label: "Visite d'embauche", last: null };
}
function dueStatus(date) {
  if (!date) return ['Non planifiée', ''];
  const d = daysBetween(todayISO(), date);
  if (d < 0) return [`En retard (${fmtDate(date)})`, 'bad'];
  if (d <= 30) return [fmtDate(date), 'warn'];
  return [fmtDate(date), 'ok'];
}
const aptClass = (a) => (a === 'Apte' ? 'ok' : a === 'Apte avec restrictions' ? 'warn' : a ? 'bad' : '');

/* ---------- fiche d'aptitude imprimable */
function aptSheet(c) {
  const p = Data.get(c.patientId) || {};
  const s = Data.get(c.societeId) || {};
  const po = posteOf(c.societeId, c.posteId) || {};
  return `<div class="sheet">${sheetHead(c.date)}<div class="ttl">FICHE D’APTITUDE MÉDICALE</div>
    <div class="sub">${esc(c.visiteType || 'Visite médicale du travail')}</div>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <tr><td style="padding:4px 0;width:38%">Nom et prénom</td><td><b>${esc(fullName(p))}</b></td></tr>
      <tr><td style="padding:4px 0">Date de naissance</td><td>${fmtDate(p.dob) || '—'}</td></tr>
      <tr><td style="padding:4px 0">Matricule</td><td>${esc((p.trav && p.trav.matricule) || '—')}</td></tr>
      <tr><td style="padding:4px 0">Société</td><td>${esc(s.nom || '—')}</td></tr>
      <tr><td style="padding:4px 0">Poste de travail</td><td>${esc(po.nom || p.profession || '—')}</td></tr>
    </table>
    <div style="border:2px solid var(--brand);border-radius:8px;padding:12px 16px"><div style="font-size:12px;color:#555">Avis du médecin du travail</div><div style="font:800 20px Manrope,Inter,system-ui,sans-serif;margin-top:2px">${esc(c.aptitude || '—')}</div>
      ${c.restrictions ? `<div class="body" style="margin-top:8px">${esc(c.restrictions)}</div>` : ''}</div>
    <div>Prochaine visite prévue : <b>${fmtDate(c.prochaine) || 'à déterminer'}</b></div>
    <div class="small" style="color:#555">Ce document ne comporte aucune information médicale couverte par le secret médical.</div>
    ${sheetSig()}</div>`;
}

/* =========================================================
   SOCIÉTÉS
   ========================================================= */
ROUTES.societes = (m) => {
  const list = societes();
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Médecine du travail · ${list.length} société(s) suivie(s)</div><h1>Sociétés</h1></div><a class="btn pri" href="#/societe/new">+ Nouvelle société</a></div>
    ${list.length ? `<div class="grid lg">${list.map((s) => {
      const sal = salariesOf(s.id);
      const late = sal.filter((p) => { const d = dueOf(p).date; return d && d < todayISO(); }).length;
      const ok = sal.length ? Math.round(((sal.length - late) / sal.length) * 100) : 0;
      return `<a class="card" href="#/societe/${s.id}" style="text-decoration:none;color:inherit;margin:0;display:flex;flex-direction:column;gap:10px">
        <div><h2 style="margin:0">${esc(s.nom)}</h2><div class="muted small">${esc([s.secteur, s.lieu].filter(Boolean).join(' · '))}</div></div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;border-top:1px solid var(--line);padding-top:10px">
          <div><div class="small muted">Salariés</div><b style="font-size:18px">${sal.length}${s.effectif ? '/' + esc(s.effectif) : ''}</b></div>
          <div><div class="small muted">Visites à jour</div><b style="font-size:18px">${sal.length ? ok + ' %' : '—'}</b></div>
          <div><div class="small muted">En retard</div><b style="font-size:18px;color:${late ? 'var(--bad)' : 'var(--brand-dk)'}">${late}</b></div></div></a>`;
    }).join('')}</div>` : '<div class="card empty">Aucune société pour l’instant. Ajoutez la première société que vous suivez.</div>'}`;
};

ROUTES.societe = (m, r) => {
  const isNew = r.id === 'new';
  const s = isNew ? { postes: [] } : Data.get(r.id);
  if (!s) { m.innerHTML = '<div class="empty">Société introuvable.</div>'; return; }
  s.postes = s.postes || [];
  let postes = JSON.parse(JSON.stringify(s.postes));
  const sal = isNew ? [] : salariesOf(s.id);
  const yr = todayISO().slice(0, 4);
  const late = sal.filter((p) => { const d = dueOf(p).date; return d && d < todayISO(); });
  const restr = sal.filter((p) => { const v = visitesOf(p.id)[0]; return v && v.aptitude && v.aptitude !== 'Apte'; });
  const ats = Data.list('atmp').filter((a) => a.societeId === s.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const lx = Data.list('visitelieu').filter((x) => x.societeId === s.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  m.innerHTML = `<div class="page-head"><div><div class="crumb"><a href="#/societes">Sociétés</a> / ${isNew ? 'Nouvelle' : 'Fiche'}</div><h1>${isNew ? 'Nouvelle société' : esc(s.nom)}</h1>${!isNew && s.secteur ? `<div class="muted">${esc(s.secteur)}${s.effectif ? ' · ' + esc(s.effectif) + ' salariés' : ''}</div>` : ''}</div>
    ${isNew ? '' : `<div class="actions"><button class="btn" id="bilanSoc">Bilan annuel ${yr}</button><a class="btn" href="#/lieux/new?soc=${s.id}">+ Visite des lieux</a><a class="btn pri" href="#/patient/new?soc=${s.id}">+ Salarié</a></div>`}</div>
    ${isNew ? '' : `<div class="grid sm" style="margin-bottom:18px;grid-template-columns:repeat(auto-fill,minmax(160px,1fr))">
      <div class="card" style="margin:0"><div class="small muted">Salariés suivis</div><b style="font-size:24px">${sal.length}</b></div>
      <div class="card" style="margin:0"><div class="small muted">Visites en retard</div><b style="font-size:24px;color:${late.length ? 'var(--bad)' : 'inherit'}">${late.length}</b></div>
      <div class="card" style="margin:0"><div class="small muted">Restrictions / inaptitudes</div><b style="font-size:24px">${restr.length}</b></div>
      <div class="card" style="margin:0"><div class="small muted">Accidents ${yr}</div><b style="font-size:24px">${ats.filter((a) => (a.date || '').startsWith(yr) && a.type !== 'Maladie professionnelle').length}</b></div></div>`}
    <form id="sf">
    <div class="card"><h2>Informations</h2><div class="grid">
      ${F('Nom *', 'nom', s.nom, 'required')}${F('Secteur d’activité', 'secteur', s.secteur, 'placeholder="BTP, transport, services…"')}${F('Lieu', 'lieu', s.lieu, 'placeholder="Adresse, ville"')}${F('Téléphone', 'tel', s.tel, 'type="tel"')}
      ${F('N° d’immatriculation (RCCM…)', 'immat', s.immat)}${F('Contact RH', 'contact', s.contact)}${F('Effectif déclaré', 'effectif', s.effectif, 'inputmode="numeric"')}${F('Contrat (FCFA / an)', 'contrat', s.contrat, 'inputmode="numeric"')}${F('Client depuis', 'depuis', s.depuis, 'type="date"')}</div>
      <div style="margin-top:12px">${FT('Descriptif', 'descriptif', s.descriptif, 3, 'placeholder="Activité, sites, conditions de travail…"')}</div></div>
    <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Postes de travail et expositions</h2><button type="button" class="btn sm" id="addPoste">+ Poste</button></div>
      <p class="small muted" style="margin-top:0">La fréquence des visites sert à calculer automatiquement la date de la prochaine visite de chaque salarié.</p>
      <div id="postes" style="display:flex;flex-direction:column;gap:12px"></div></div>
    <div class="actions" style="margin-bottom:18px">${isNew ? '' : '<button type="button" class="btn danger" id="delS">Supprimer la société</button>'}<button class="btn pri">${isNew ? 'Créer la société' : 'Enregistrer la fiche'}</button></div>
    </form>
    ${isNew ? '' : `
    <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">Salariés</h2><a class="btn sm" href="#/salaries?soc=${s.id}">Voir tout</a></div>${salTable(sal)}</div>
    <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">Visites des lieux</h2><a class="btn sm" href="#/lieux/new?soc=${s.id}">+ Visite des lieux</a></div>${lx.length ? `<div class="scroll"><table class="t"><tbody>${lx.slice(0, 6).map((x) => `<tr class="click" data-href="#/lieux/${x.id}"><td>${fmtDate(x.date)}</td><td>${esc(x.activite)}</td><td class="muted">${esc((x.decisions || '').split('\n')[0])}</td><td><span class="pill ${x.suivi === 'Appliqué' ? 'ok' : x.suivi === 'En cours' ? 'warn' : 'bad'}">${esc(x.suivi || 'À faire')}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Aucune visite des lieux.</div>'}</div>
    <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">Accidents et maladies professionnelles</h2><a class="btn sm" href="#/atmp/new?soc=${s.id}">+ Déclarer</a></div>${ats.length ? atTable(ats.slice(0, 6)) : '<div class="empty">Aucun accident ni maladie professionnelle.</div>'}</div>`}`;

  const drawPostes = () => {
    $('#postes').innerHTML = postes.length ? postes.map((p, i) => `<div style="border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:10px;background:#FBFDFD">
      <div class="prow">
        <label class="f">Poste<input data-i="${i}" data-k="nom" value="${esc(p.nom)}" placeholder="Ex. Soudeur"></label>
        <label class="f">Effectif<input data-i="${i}" data-k="effectif" value="${esc(p.effectif)}" inputmode="numeric"></label>
        <label class="f">Visites<select data-i="${i}" data-k="periodicite">${PERIODES.map(([v, l]) => `<option value="${v}" ${String(p.periodicite || 12) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <button type="button" class="btn sm ghost" data-rm="${i}" aria-label="Retirer le poste" style="color:var(--bad)">×</button></div>
      <details ${p.expositions && p.expositions.length ? '' : 'open'}><summary style="cursor:pointer;font-size:13px;font-weight:600">Expositions (${(p.expositions || []).length}) : <span class="muted" style="font-weight:400">${esc((p.expositions || []).join(', ') || 'aucune')}</span></summary>
        <div style="display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:8px">${[...new Set([...EXPOS, ...(p.expositions || [])])].map((x) => `<label class="chk"><input type="checkbox" data-i="${i}" data-ex="${esc(x)}" ${(p.expositions || []).includes(x) ? 'checked' : ''}>${esc(x)}</label>`).join('')}</div>
        <div class="row" style="margin-top:6px"><input class="in" data-autre="${i}" placeholder="Autre exposition…" style="max-width:280px"><button type="button" class="btn sm" data-addex="${i}">Ajouter</button></div></details></div>`).join('') : '<div class="empty">Aucun poste. Ajoutez les postes de la société et leurs expositions.</div>';
  };
  drawPostes();
  const box = $('#postes');
  box.oninput = (e) => { const el = e.target; if (el.dataset.k) postes[+el.dataset.i][el.dataset.k] = el.value; };
  box.onchange = (e) => { const el = e.target; if (el.dataset.ex !== undefined) { const p = postes[+el.dataset.i]; p.expositions = p.expositions || []; if (el.checked) p.expositions.push(el.dataset.ex); else p.expositions = p.expositions.filter((x) => x !== el.dataset.ex); } else if (el.dataset.k) postes[+el.dataset.i][el.dataset.k] = el.value; };
  box.onclick = (e) => {
    const rm = e.target.closest('[data-rm]'); if (rm) { const p = postes[+rm.dataset.rm]; if (!p.nom || confirm(`Retirer le poste « ${p.nom} » ?`)) { postes.splice(+rm.dataset.rm, 1); drawPostes(); } return; }
    const ad = e.target.closest('[data-addex]'); if (ad) { const i = +ad.dataset.addex; const v = $(`[data-autre="${i}"]`).value.trim(); if (v) { const p = postes[i]; p.expositions = [...new Set([...(p.expositions || []), v])]; drawPostes(); $$('#postes details')[i].open = true; } }
  };
  $('#addPoste').onclick = () => { postes.push({ id: uid(), nom: '', periodicite: '12', expositions: [] }); drawPostes(); const ins = $$('#postes input[data-k="nom"]'); ins[ins.length - 1].focus(); };
  $('#sf').onsubmit = async (e) => {
    e.preventDefault();
    const v = readForm(e.target);
    const data = Object.assign({}, s, { nom: v.nom, secteur: v.secteur, lieu: v.lieu, tel: v.tel, immat: v.immat, contact: v.contact, effectif: v.effectif, contrat: v.contrat, depuis: v.depuis, descriptif: v.descriptif }, { postes: postes.filter((p) => p.nom && p.nom.trim()) });
    await Data.save('societe', data);
    toast(isNew ? 'Société créée' : 'Fiche enregistrée');
    if (isNew) location.hash = '#/societe/' + data.id; else render();
  };
  if (!isNew) {
    $('#delS').onclick = async () => {
      if (sal.length && !confirm(`${sal.length} salarié(s) sont rattachés à cette société. Leurs dossiers seront conservés mais détachés. Continuer ?`)) return;
      if (!sal.length && !confirm('Supprimer cette société ?')) return;
      for (const p of sal) { p.trav = Object.assign({}, p.trav, { societeId: '', posteId: '' }); await Data.save('patient', p); }
      await Data.remove(s.id); location.hash = '#/societes';
    };
    $('#bilanSoc').onclick = () => printSheet(socBilanSheet(s, yr));
  }
};
function salTable(sal) {
  if (!sal.length) return '<div class="empty">Aucun salarié rattaché.</div>';
  return `<div class="scroll"><table class="t"><thead><tr><th>Salarié</th><th>Matricule</th><th>Poste</th><th>Dernier avis</th><th>Prochaine visite</th></tr></thead><tbody>${sal.sort(byName).map((p) => {
    const d = dueOf(p); const [lab, cls] = dueStatus(d.date); const po = posteOf(p.trav.societeId, p.trav.posteId);
    return `<tr class="click" data-href="#/patient/${p.id}"><td><b>${esc(fullName(p))}</b><div class="small muted">${esc(ageOf(p.dob))}</div></td><td>${esc(p.trav.matricule)}</td><td>${esc((po && po.nom) || p.profession || '')}</td><td>${d.last && d.last.aptitude ? `<span class="pill ${aptClass(d.last.aptitude)}">${esc(d.last.aptitude)}</span>` : '<span class="muted small">Aucune visite</span>'}</td><td><span class="pill ${cls}">${esc(d.last ? lab : "Embauche · " + lab)}</span></td></tr>`;
  }).join('')}</tbody></table></div>`;
}
function socBilanSheet(s, yr) {
  const sal = salariesOf(s.id);
  const vis = Data.list('consult').filter((c) => c.mt && c.societeId === s.id && (c.date || '').startsWith(yr));
  const cnt = (arr, k) => arr.reduce((o, x) => { const v = x[k] || '—'; o[v] = (o[v] || 0) + 1; return o; }, {});
  const byType = cnt(vis, 'visiteType'), byApt = cnt(vis, 'aptitude');
  const ats = Data.list('atmp').filter((a) => a.societeId === s.id && (a.date || '').startsWith(yr));
  const itt = ats.reduce((n, a) => n + (Number(a.itt) || 0), 0);
  const lx = Data.list('visitelieu').filter((x) => x.societeId === s.id && (x.date || '').startsWith(yr));
  const late = sal.filter((p) => { const d = dueOf(p).date; return d && d < todayISO(); }).length;
  const row = (l, v) => `<tr><td style="padding:4px 0">${l}</td><td style="text-align:right"><b>${v}</b></td></tr>`;
  const tbl = (o) => Object.entries(o).map(([k, v]) => row(esc(k), v)).join('') || row('—', 0);
  return `<div class="sheet">${sheetHead(todayISO())}<div class="ttl">BILAN ANNUEL DE MÉDECINE DU TRAVAIL ${yr}</div><div class="sub">${esc(s.nom)}${s.secteur ? ' · ' + esc(s.secteur) : ''}</div>
    <div><b style="color:var(--brand-dk)">1. Effectif et suivi</b><table style="width:100%;border-collapse:collapse">${row('Effectif déclaré', esc(s.effectif || '—'))}${row('Salariés suivis', sal.length)}${row('Visites réalisées en ' + yr, vis.length)}${row('Visites en retard à ce jour', late)}</table></div>
    <div class="ex"><div><b style="color:var(--brand-dk)">2. Visites par type</b><table style="width:100%;border-collapse:collapse">${tbl(byType)}</table></div><div><b style="color:var(--brand-dk)">3. Avis d’aptitude</b><table style="width:100%;border-collapse:collapse">${tbl(byApt)}</table></div></div>
    <div><b style="color:var(--brand-dk)">4. Accidents et maladies professionnelles</b><table style="width:100%;border-collapse:collapse">${row('Accidents du travail', ats.filter((a) => a.type === 'Accident du travail').length)}${row('Accidents de trajet', ats.filter((a) => a.type === 'Accident de trajet').length)}${row('Maladies professionnelles', ats.filter((a) => a.type === 'Maladie professionnelle').length)}${row('Total des jours d’ITT', itt)}</table></div>
    <div><b style="color:var(--brand-dk)">5. Visites des lieux de travail et recommandations</b>${lx.length ? lx.map((x) => `<div style="margin-top:6px"><u>${fmtDate(x.date)} · ${esc(x.activite)}</u>${x.decisions ? `<div class="body">${esc(x.decisions)}</div>` : ''}<div class="small">Suivi : ${esc(x.suivi || 'À faire')}</div></div>`).join('') : '<div class="muted">Aucune visite des lieux cette année.</div>'}</div>
    <div class="small" style="color:#555">Données collectives et anonymes : aucune information médicale individuelle n’est communiquée à l’employeur.</div>
    ${sheetSig()}</div>`;
}

/* =========================================================
   SALARIÉS
   ========================================================= */
ROUTES.salaries = (m, r) => {
  let soc = r.q.get('soc') || '', filter = 'tous', q = '';
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Médecine du travail</div><h1>Salariés</h1></div><a class="btn pri" id="newSal" href="#/patient/new">+ Salarié</a></div>
    <div class="row" style="margin-bottom:12px"><label class="f" style="flex:2 1 240px">Rechercher<input id="sq" type="search" placeholder="Nom, matricule…"></label><label class="f" style="flex:1 1 200px">Société<select id="ssoc"><option value="">Toutes</option>${societes().map((s) => `<option value="${s.id}" ${s.id === soc ? 'selected' : ''}>${esc(s.nom)}</option>`).join('')}</select></label></div>
    <div class="tabs" id="stabs">${[['tous', 'Tous'], ['retard', 'Visite en retard'], ['mois', 'Visite dans les 30 jours'], ['restr', 'Restrictions / inaptes']].map(([k, l]) => `<button data-f="${k}" class="${k === filter ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="card" style="padding:6px 16px 12px"><div id="slist"></div></div>
    <p class="small muted">Un salarié est un dossier patient rattaché à une société : il garde le même dossier médical complet.</p>`;
  const draw = () => {
    $('#newSal').href = '#/patient/new' + (soc ? '?soc=' + soc : '');
    const t = todayISO(), ql = q.toLowerCase();
    let ps = Data.list('patient').filter((p) => p.trav && p.trav.societeId && (!soc || p.trav.societeId === soc));
    if (ql) ps = ps.filter((p) => [fullName(p), p.trav.matricule].join(' ').toLowerCase().includes(ql));
    if (filter === 'retard') ps = ps.filter((p) => { const d = dueOf(p).date; return d && d < t; });
    if (filter === 'mois') ps = ps.filter((p) => { const d = dueOf(p).date; return d && d >= t && daysBetween(t, d) <= 30; });
    if (filter === 'restr') ps = ps.filter((p) => { const v = visitesOf(p.id)[0]; return v && v.aptitude && v.aptitude !== 'Apte'; });
    $('#slist').innerHTML = ps.length ? `<div class="scroll"><table class="t"><thead><tr><th>Salarié</th><th>Société · poste</th><th>Dernier avis</th><th>Prochaine visite</th><th></th></tr></thead><tbody>${ps.sort(byName).map((p) => {
      const d = dueOf(p); const [lab, cls] = dueStatus(d.date); const s = Data.get(p.trav.societeId) || {}; const po = posteOf(p.trav.societeId, p.trav.posteId);
      return `<tr class="click" data-href="#/patient/${p.id}"><td><b>${esc(fullName(p))}</b><div class="small muted">${esc([p.trav.matricule, ageOf(p.dob)].filter(Boolean).join(' · '))}</div></td><td>${esc(s.nom || '')}<div class="small muted">${esc((po && po.nom) || p.profession || '')}</div></td><td>${d.last && d.last.aptitude ? `<span class="pill ${aptClass(d.last.aptitude)}">${esc(d.last.aptitude)}</span>` : '<span class="muted small">Aucune visite</span>'}</td><td><span class="pill ${cls}">${esc(d.last ? lab : 'Embauche · ' + lab)}</span></td><td><a class="btn sm" href="#/consult/new?p=${p.id}&mt=1">Visite</a></td></tr>`;
    }).join('')}</tbody></table></div>` : `<div class="empty">${societes().length ? 'Aucun salarié ne correspond.' : 'Créez d’abord une société, puis ajoutez ses salariés.'}</div>`;
  };
  draw();
  $('#sq').oninput = (e) => { q = e.target.value; draw(); };
  $('#ssoc').onchange = (e) => { soc = e.target.value; draw(); };
  $('#stabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; $$('#stabs button').forEach((x) => x.classList.toggle('on', x === b)); draw(); };
};

/* =========================================================
   VISITES MÉDICALES
   ========================================================= */
ROUTES.visites = (m) => {
  const t = todayISO();
  const sal = Data.list('patient').filter((p) => p.trav && p.trav.societeId);
  const dues = sal.map((p) => ({ p, d: dueOf(p) })).filter((x) => x.d.date).sort((a, b) => a.d.date.localeCompare(b.d.date));
  const late = dues.filter((x) => x.d.date < t), soon = dues.filter((x) => x.d.date >= t && daysBetween(t, x.d.date) <= 60);
  const done = Data.list('consult').filter((c) => c.mt).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 30);
  const dueRows = (arr) => arr.length ? `<div class="scroll"><table class="t"><tbody>${arr.map(({ p, d }) => { const s = Data.get(p.trav.societeId) || {}; const [lab, cls] = dueStatus(d.date); return `<tr><td><a href="#/patient/${p.id}"><b>${esc(fullName(p))}</b></a><div class="small muted">${esc(s.nom || '')}</div></td><td>${esc(d.label)}</td><td><span class="pill ${cls}">${esc(lab)}</span></td><td style="text-align:right"><a class="btn sm pri" href="#/consult/new?p=${p.id}&mt=1">Faire la visite</a></td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">Rien à signaler.</div>';
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Médecine du travail</div><h1>Visites médicales</h1></div><a class="btn pri" href="#/salaries">Choisir un salarié</a></div>
    <p class="muted" style="margin-top:-8px">Une visite médicale est une consultation complète (même dossier que la médecine générale), avec en plus le type de visite et l’avis d’aptitude.</p>
    <div class="card"><h2 style="color:var(--bad)">En retard (${late.length})</h2>${dueRows(late)}</div>
    <div class="card"><h2>À prévoir dans les 60 jours (${soon.length})</h2>${dueRows(soon)}</div>
    <div class="card"><h2>Visites réalisées</h2>${done.length ? `<div class="scroll"><table class="t"><thead><tr><th>Date</th><th>Salarié</th><th>Type</th><th>Avis</th><th>Prochaine</th></tr></thead><tbody>${done.map((c) => `<tr class="click" data-href="#/consult/${c.id}"><td>${fmtDate(c.date)}</td><td><b>${esc(fullName(Data.get(c.patientId)))}</b><div class="small muted">${esc((Data.get(c.societeId) || {}).nom || '')}</div></td><td>${esc(c.visiteType)}</td><td>${c.aptitude ? `<span class="pill ${aptClass(c.aptitude)}">${esc(c.aptitude)}</span>` : '—'}</td><td>${fmtDate(c.prochaine) || '—'}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Aucune visite enregistrée.</div>'}</div>`;
};

/* =========================================================
   ACCIDENTS ET MALADIES PROFESSIONNELLES
   ========================================================= */
function atTable(list) {
  return `<div class="scroll"><table class="t"><thead><tr><th>Date</th><th>Type</th><th>Salarié · société</th><th>Lésion / maladie</th><th>ITT</th><th>Suivi</th></tr></thead><tbody>${list.map((a) => `<tr class="click" data-href="#/atmp/${a.id}"><td>${fmtDate(a.date)}</td><td>${esc(a.type)}</td><td><b>${esc(fullName(Data.get(a.patientId)))}</b><div class="small muted">${esc((Data.get(a.societeId) || {}).nom || '')}</div></td><td>${esc(a.type === 'Maladie professionnelle' ? a.maladie : [a.nature, a.siege].filter(Boolean).join(' · '))}</td><td>${a.itt ? esc(a.itt) + ' j' : '—'}</td><td><span class="pill ${a.suivi === 'En arrêt' ? 'warn' : a.suivi ? 'ok' : ''}">${esc(a.suivi || '—')}</span></td></tr>`).join('')}</tbody></table></div>`;
}
ROUTES.atmp = (m, r) => {
  if (r.id) return atForm(m, r);
  const yr = r.q.get('y') || todayISO().slice(0, 4);
  let type = '';
  const years = [...new Set([todayISO().slice(0, 4), ...Data.list('atmp').map((a) => (a.date || '').slice(0, 4)).filter(Boolean)])].sort().reverse();
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Médecine du travail</div><h1>Accidents &amp; maladies professionnelles</h1></div><a class="btn pri" href="#/atmp/new">+ Déclarer</a></div>
    <div class="row" style="margin-bottom:12px"><label class="f" style="max-width:160px">Année<select id="ay">${years.map((y) => `<option ${y === yr ? 'selected' : ''}>${y}</option>`).join('')}</select></label></div>
    <div class="tabs" id="atabs"><button data-t="" class="on">Tous</button>${AT_TYPES.map((t) => `<button data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="card" id="alist"></div>`;
  const draw = () => {
    const y = $('#ay').value;
    const list = Data.list('atmp').filter((a) => (a.date || '').startsWith(y) && (!type || a.type === type)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const itt = list.reduce((n, a) => n + (Number(a.itt) || 0), 0);
    $('#alist').innerHTML = (list.length ? `<p class="muted small" style="margin-top:0">${list.length} déclaration(s) · ${itt} jour(s) d’ITT au total</p>` + atTable(list) : '<div class="empty">Aucune déclaration pour cette sélection.</div>');
  };
  draw();
  $('#ay').onchange = draw;
  $('#atabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; type = b.dataset.t; $$('#atabs button').forEach((x) => x.classList.toggle('on', x === b)); draw(); };
};
function atForm(m, r) {
  const isNew = r.id === 'new';
  const a = isNew ? { type: 'Accident du travail', date: todayISO(), societeId: r.q.get('soc') || '', patientId: r.q.get('p') || '', suivi: 'En arrêt' } : Data.get(r.id);
  if (!a) { m.innerHTML = '<div class="empty">Déclaration introuvable.</div>'; return; }
  const salOpts = (socId, sel) => '<option value="">— Choisir —</option>' + Data.list('patient').filter((p) => !socId || (p.trav && p.trav.societeId === socId)).sort(byName).map((p) => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(fullName(p))}${p.trav && p.trav.matricule ? ' — ' + esc(p.trav.matricule) : ''}</option>`).join('');
  m.innerHTML = `<div class="page-head"><div><div class="crumb"><a href="#/atmp">Accidents &amp; MP</a> / ${isNew ? 'Nouvelle déclaration' : fmtDate(a.date)}</div><h1>${isNew ? 'Nouvelle déclaration' : esc(a.type)}</h1></div></div>
    <form id="af"><div class="card">
      <div class="tabs" id="atype">${AT_TYPES.map((t) => `<button type="button" data-t="${esc(t)}" class="${t === a.type ? 'on' : ''}">${esc(t)}</button>`).join('')}</div><input type="hidden" name="type" value="${esc(a.type)}">
      <div class="grid"><label class="f">Société<select name="societeId" id="aSoc">${societeOptions(a.societeId)}</select></label><label class="f">Salarié *<select name="patientId" id="aPat" required>${salOpts(a.societeId, a.patientId)}</select></label>
        ${F('Date', 'date', a.date, 'type="date" required')}${F('Heure', 'heure', a.heure, 'type="time"')}</div></div>
    <div class="card" id="atBox"><h2>L’accident</h2><div class="grid">${F('Lieu de l’accident', 'lieu', a.lieu)}<label class="f">Nature des lésions<input name="nature" list="lesions" value="${esc(a.nature)}"></label><label class="f">Siège<input name="siege" list="sieges" value="${esc(a.siege)}"></label>${F('ITT (jours)', 'itt', a.itt, 'inputmode="numeric"')}</div>
      <div class="grid lg" style="margin-top:12px">${FT('Circonstances', 'circonstances', a.circonstances, 3)}${FT('Témoins', 'temoins', a.temoins, 3)}</div>
      <datalist id="lesions">${LESIONS.map((x) => `<option value="${esc(x)}">`).join('')}</datalist><datalist id="sieges">${SIEGES.map((x) => `<option value="${esc(x)}">`).join('')}</datalist></div>
    <div class="card" id="mpBox"><h2>La maladie professionnelle</h2><div class="grid lg">${F('Maladie', 'maladie', a.maladie, 'placeholder="Ex. hypoacousie due au bruit"')}${F('Agent causal / exposition', 'agent', a.agent)}${F('Date de première constatation', 'constatation', a.constatation, 'type="date"')}${F('Ancienneté d’exposition', 'anciennete', a.anciennete)}</div></div>
    <div class="card"><h2>Suivi</h2><div class="row" style="gap:6px 22px">${CB('Déclaré à la sécurité sociale', 'declare', '1', a.declare)}${CB('Certificat médical initial établi', 'certInit', '1', a.certInit)}${CB('Visite de reprise prévue', 'reprise', '1', a.reprise)}</div>
      <div class="grid lg" style="margin-top:12px">${FS('État', 'suivi', a.suivi, ['En arrêt', 'Repris', 'Reprise avec aménagement', 'Reclassé', 'Clos'])}${FT('Observations', 'obs', a.obs, 2)}</div>
      <div class="actions" style="margin-top:14px">${isNew ? '' : '<button type="button" class="btn danger" id="delA">Supprimer</button>'}<button type="button" class="btn" id="certA">Certificat initial</button><button class="btn pri">Enregistrer</button></div></div></form>`;
  const f = $('#af');
  const showType = () => { const mp = f.type.value === 'Maladie professionnelle'; $('#atBox').classList.toggle('hidden', mp); $('#mpBox').classList.toggle('hidden', !mp); };
  showType();
  $('#atype').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; f.type.value = b.dataset.t; $$('#atype button').forEach((x) => x.classList.toggle('on', x === b)); showType(); };
  $('#aSoc').onchange = (e) => { $('#aPat').innerHTML = salOpts(e.target.value, ''); };
  $('#aPat').onchange = (e) => { const p = Data.get(e.target.value); if (p && p.trav && p.trav.societeId && !f.societeId.value) f.societeId.value = p.trav.societeId; };
  const save = async () => {
    if (!f.reportValidity()) return null;
    const v = readForm(f);
    if (!v.societeId) { const p = Data.get(v.patientId); if (p && p.trav) v.societeId = p.trav.societeId || ''; }
    Object.assign(a, v); await Data.save('atmp', a); return a;
  };
  f.onsubmit = async (e) => { e.preventDefault(); if (await save()) { toast('Déclaration enregistrée'); location.hash = '#/atmp'; } };
  $('#certA').onclick = async () => { const x = await save(); if (x) { const cm = Data.list('certmodel').find((c) => /initial/i.test(c.title)); location.hash = `#/certifs?p=${x.patientId}`; if (cm) setTimeout(() => { const sel = $('#cf [name=modelId]'); if (sel) { sel.value = cm.id; sel.dispatchEvent(new Event('change', { bubbles: true })); } }, 50); } };
  const d = $('#delA'); if (d) d.onclick = async () => { if (confirm('Supprimer cette déclaration ?')) { await Data.remove(a.id); location.hash = '#/atmp'; } };
}

/* =========================================================
   VISITES DES LIEUX
   ========================================================= */
function lieuSheet(x) {
  const s = Data.get(x.societeId) || {};
  return `<div class="sheet">${sheetHead(x.date)}<div class="ttl">COMPTE RENDU DE VISITE DES LIEUX DE TRAVAIL</div><div class="sub">${esc(s.nom || '')}${x.site ? ' · ' + esc(x.site) : ''}</div>
    <div>Date de la visite : <b>${fmtDate(x.date)}</b>${x.accompagne ? `<br>Accompagné par : ${esc(x.accompagne)}` : ''}<br>Activité réalisée : <b>${esc(x.activite)}</b></div>
    <div><b style="color:var(--brand-dk)">Constats</b><div class="body">${esc(x.constats || '—')}</div></div>
    <div><b style="color:var(--brand-dk)">Décisions et recommandations</b><div class="body">${esc(x.decisions || '—')}</div>${x.echeance ? `<div>À réaliser avant le : <b>${fmtDate(x.echeance)}</b></div>` : ''}</div>
    ${sheetSig()}</div>`;
}
ROUTES.lieux = (m, r) => {
  if (r.id) return lieuForm(m, r);
  let soc = '';
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Médecine du travail</div><h1>Visites des lieux de travail</h1></div><a class="btn pri" href="#/lieux/new">+ Nouvelle visite</a></div>
    <div class="row" style="margin-bottom:12px"><label class="f" style="max-width:260px">Société<select id="lsoc"><option value="">Toutes</option>${societes().map((s) => `<option value="${s.id}">${esc(s.nom)}</option>`).join('')}</select></label></div>
    <div class="card" id="llist"></div>`;
  const draw = () => {
    const list = Data.list('visitelieu').filter((x) => !soc || x.societeId === soc).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    $('#llist').innerHTML = list.length ? `<div class="scroll"><table class="t"><thead><tr><th>Date</th><th>Société · site</th><th>Activité</th><th>Constat principal</th><th>Décision</th><th>Suivi</th></tr></thead><tbody>${list.map((x) => `<tr class="click" data-href="#/lieux/${x.id}"><td>${fmtDate(x.date)}</td><td><b>${esc((Data.get(x.societeId) || {}).nom || '')}</b><div class="small muted">${esc(x.site)}</div></td><td>${esc(x.activite)}</td><td>${esc((x.constats || '').split('\n')[0])}</td><td>${esc((x.decisions || '').split('\n')[0])}</td><td><span class="pill ${x.suivi === 'Appliqué' ? 'ok' : x.suivi === 'En cours' ? 'warn' : 'bad'}">${esc(x.suivi || 'À faire')}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Aucune visite des lieux enregistrée.</div>';
  };
  draw();
  $('#lsoc').onchange = (e) => { soc = e.target.value; draw(); };
};
function lieuForm(m, r) {
  const isNew = r.id === 'new';
  const x = isNew ? { societeId: r.q.get('soc') || '', date: todayISO(), suivi: 'À faire' } : Data.get(r.id);
  if (!x) { m.innerHTML = '<div class="empty">Visite introuvable.</div>'; return; }
  m.innerHTML = `<div class="page-head"><div><div class="crumb"><a href="#/lieux">Visites des lieux</a> / ${isNew ? 'Nouvelle' : fmtDate(x.date)}</div><h1>${isNew ? 'Nouvelle visite des lieux' : 'Visite des lieux'}</h1></div></div>
    <form id="lf" class="card"><div class="grid"><label class="f">Société *<select name="societeId" required>${societeOptions(x.societeId)}</select></label>${F('Site / atelier', 'site', x.site)}${F('Date', 'date', x.date, 'type="date" required')}${F('Accompagné par', 'accompagne', x.accompagne, 'placeholder="Responsable HSE, RH…"')}</div>
      <div style="margin-top:12px"><label class="f">Activité réalisée<input name="activite" list="lacts" value="${esc(x.activite)}" placeholder="Choisir ou écrire"></label><datalist id="lacts">${LIEU_ACTS.map((a) => `<option value="${esc(a)}">`).join('')}</datalist></div>
      <div class="grid lg" style="margin-top:12px">${FT('Constats', 'constats', x.constats, 5)}${FT('Décisions et recommandations', 'decisions', x.decisions, 5)}</div>
      <div class="grid" style="margin-top:12px">${FS('Suivi des décisions', 'suivi', x.suivi, SUIVIS)}${F('À réaliser avant le', 'echeance', x.echeance, 'type="date"')}</div>
      <div class="actions" style="margin-top:14px">${isNew ? '' : '<button type="button" class="btn danger" id="delL">Supprimer</button>'}<button type="button" class="btn" id="saveL">Enregistrer</button><button class="btn pri">Enregistrer et imprimer le compte rendu</button></div></form>`;
  const f = $('#lf');
  const save = async () => { if (!f.reportValidity()) return false; Object.assign(x, readForm(f)); await Data.save('visitelieu', x); toast('Visite des lieux enregistrée'); if (isNew) history.replaceState(null, '', '#/lieux/' + x.id); return true; };
  f.onsubmit = async (e) => { e.preventDefault(); if (await save()) printSheet(lieuSheet(x)); };
  $('#saveL').onclick = save;
  const d = $('#delL'); if (d) d.onclick = async () => { if (confirm('Supprimer cette visite des lieux ?')) { await Data.remove(x.id); location.hash = '#/lieux'; } };
}

/* =========================================================
   AGENDA
   ========================================================= */
function occursOn(ev, d) {
  if (!ev.date || d < ev.date || (ev.jusqu && d > ev.jusqu)) return false;
  if (!ev.recur || ev.recur === 'none') return ev.date === d;
  const a = new Date(ev.date + 'T12:00:00'), b = new Date(d + 'T12:00:00');
  if (ev.recur === 'hebdo') return a.getDay() === b.getDay();
  if (ev.recur === 'mensuel') return a.getDate() === b.getDate();
  return false;
}
function agendaItems(d) {
  const items = Data.list('event').filter((ev) => occursOn(ev, d)).map((ev) => ({ ...ev, _ev: true }));
  for (const c of Data.list('consult')) if (c.rdv === d) items.push({ titre: 'RDV : ' + fullName(Data.get(c.patientId)), cat: 'consult', href: '#/patient/' + c.patientId, auto: true });
  for (const p of Data.list('patient')) if (p.trav && p.trav.societeId) { const du = dueOf(p); if (du.date === d && du.date >= todayISO()) items.push({ titre: 'Visite : ' + fullName(p), lieu: (Data.get(p.trav.societeId) || {}).nom, cat: 'mt', href: `#/consult/new?p=${p.id}&mt=1`, auto: true }); }
  for (const x of Data.list('visitelieu')) if (x.date === d && x.date >= todayISO()) items.push({ titre: 'Visite des lieux', lieu: (Data.get(x.societeId) || {}).nom, cat: 'mt', href: '#/lieux/' + x.id, auto: true });
  return items.sort((a, b) => String(a.debut || '99').localeCompare(String(b.debut || '99')));
}
const catOf = (k) => EV_CATS.find((c) => c[0] === k) || EV_CATS[3];
function isoOf(d) { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); }
ROUTES.agenda = (m, r) => {
  let view = r.q.get('v') || 'semaine';
  let ref = r.q.get('d') || todayISO();
  let editing = null;
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Programme de travail</div><h1>Agenda</h1></div>
      <div class="actions" style="align-items:center"><div class="tabs" id="avw" style="margin:0"><button data-v="semaine">Semaine</button><button data-v="mois">Mois</button></div><button class="btn pri" id="addEv">+ Activité</button></div></div>
    <div class="row small" style="gap:8px 18px;margin-bottom:12px">${EV_CATS.map(([, l, c]) => `<span style="display:flex;gap:6px;align-items:center"><span style="width:12px;height:12px;border-radius:3px;background:${c}"></span>${l}</span>`).join('')}</div>
    <div id="evForm"></div><div class="card" id="cal"></div>
    <div class="card"><h2>Programme récurrent</h2><div id="recur"></div></div>`;
  const evForm = (ev) => {
    editing = ev;
    if (!ev) { $('#evForm').innerHTML = ''; return; }
    $('#evForm').innerHTML = `<form class="card" id="ef" style="border:2px solid var(--brand)"><h2>${ev.id ? 'Modifier l’activité' : 'Nouvelle activité'}</h2>
      <div class="grid">${F('Intitulé *', 'titre', ev.titre, 'required placeholder="Ex. Consultations au cabinet"')}${FS('Catégorie', 'cat', ev.cat || 'consult', EV_CATS.map(([k, l]) => [k, l]))}${F('Lieu', 'lieu', ev.lieu)}${F('Date', 'date', ev.date, 'type="date" required')}${F('Début', 'debut', ev.debut, 'type="time"')}${F('Fin', 'fin', ev.fin, 'type="time"')}
        ${FS('Répétition', 'recur', ev.recur || 'none', [['none', 'Une seule fois'], ['hebdo', 'Chaque semaine (même jour)'], ['mensuel', 'Chaque mois (même date)']])}${F('Jusqu’au (facultatif)', 'jusqu', ev.jusqu, 'type="date"')}</div>
      ${FT('Notes', 'notes', ev.notes, 2)}
      <div class="actions" style="margin-top:12px">${ev.id ? '<button type="button" class="btn danger" id="delEv">Supprimer</button>' : ''}<button type="button" class="btn" id="cancelEv">Annuler</button><button class="btn pri">Enregistrer</button></div></form>`;
    $('#ef').onsubmit = async (e) => { e.preventDefault(); Object.assign(editing, readForm(e.target)); await Data.save('event', editing); toast('Activité enregistrée'); evForm(null); draw(); };
    $('#cancelEv').onclick = () => evForm(null);
    const d = $('#delEv'); if (d) d.onclick = async () => { if (confirm('Supprimer cette activité' + (editing.recur && editing.recur !== 'none' ? ' et toutes ses répétitions' : '') + ' ?')) { await Data.remove(editing.id); evForm(null); draw(); } };
    $('#ef').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const chip = (it) => { const [, , c, bg] = catOf(it.cat); return `<${it.href ? `a href="${it.href}"` : `button type="button" data-ev="${it.id}"`} style="display:block;width:100%;text-align:left;padding:7px 8px;border-radius:7px;background:${bg};border:none;border-left:4px solid ${c};font-size:12px;line-height:1.35;color:var(--ink);text-decoration:none;cursor:pointer">${it.debut ? `<b>${esc(it.debut)}${it.fin ? '–' + esc(it.fin) : ''}</b><br>` : ''}${esc(it.titre)}${it.lieu ? `<br><span class="muted">${esc(it.lieu)}</span>` : ''}</${it.href ? 'a' : 'button'}>`; };
  const draw = () => {
    $$('#avw button').forEach((b) => b.classList.toggle('on', b.dataset.v === view));
    const t = todayISO();
    const base = new Date(ref + 'T12:00:00');
    let html = '';
    if (view === 'semaine') {
      const mon = new Date(base); mon.setDate(base.getDate() - ((base.getDay() + 6) % 7));
      const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return isoOf(d); });
      html = `<div class="row" style="justify-content:space-between;margin-bottom:12px"><button class="btn sm" data-nav="-7" aria-label="Semaine précédente">‹</button><h2 style="margin:0">Semaine du ${fmtLong(days[0])}</h2><button class="btn sm" data-nav="7" aria-label="Semaine suivante">›</button></div>
        <div class="scroll"><div style="display:grid;grid-template-columns:repeat(7,minmax(120px,1fr));gap:8px;min-width:860px">${days.map((d) => { const dt = new Date(d + 'T12:00:00'); return `<div style="display:flex;flex-direction:column;gap:6px"><button type="button" data-day="${d}" style="padding:7px;border-radius:8px;border:none;background:${d === t ? 'var(--brand)' : 'var(--bg)'};color:${d === t ? '#fff' : 'inherit'};font-weight:700;font-size:13px;cursor:pointer">${dt.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' })}</button>${agendaItems(d).map(chip).join('')}</div>`; }).join('')}</div></div>`;
    } else {
      const first = new Date(base.getFullYear(), base.getMonth(), 1, 12);
      const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
      const cells = Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
      html = `<div class="row" style="justify-content:space-between;margin-bottom:12px"><button class="btn sm" data-nav="-m" aria-label="Mois précédent">‹</button><h2 style="margin:0;text-transform:capitalize">${first.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2><button class="btn sm" data-nav="+m" aria-label="Mois suivant">›</button></div>
        <div class="scroll"><div style="display:grid;grid-template-columns:repeat(7,minmax(96px,1fr));gap:5px;min-width:700px">${['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'].map((w) => `<div class="small muted" style="text-align:center;font-weight:700">${w}</div>`).join('')}
        ${cells.map((dt) => { const d = isoOf(dt); const inM = dt.getMonth() === first.getMonth(); const its = agendaItems(d); return `<div style="min-height:92px;border:1px solid var(--line);border-radius:8px;padding:5px;background:${d === t ? '#E6F4F2' : inM ? '#fff' : '#F7F9F9'};display:flex;flex-direction:column;gap:3px"><button type="button" data-day="${d}" style="border:none;background:none;text-align:left;padding:0;font-size:12px;font-weight:700;color:${inM ? 'var(--ink)' : '#9AAFAC'};cursor:pointer">${dt.getDate()}</button>${its.slice(0, 3).map((it) => { const [, , c] = catOf(it.cat); return `<div style="font-size:11px;padding:2px 5px;border-radius:4px;background:${c};color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.titre)}</div>`; }).join('')}${its.length > 3 ? `<div class="small muted">+${its.length - 3}</div>` : ''}</div>`; }).join('')}</div></div>`;
    }
    $('#cal').innerHTML = html;
    const rec = Data.list('event').filter((e) => e.recur && e.recur !== 'none');
    $('#recur').innerHTML = rec.length ? rec.map((e) => `<div class="row" style="justify-content:space-between;padding:10px 0;border-top:1px solid #EDF3F2"><span><b>${esc(e.titre)}</b><br><span class="small muted">${e.recur === 'hebdo' ? 'Chaque ' + new Date(e.date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long' }) : 'Le ' + new Date(e.date + 'T12:00:00').getDate() + ' de chaque mois'}${e.debut ? ' · ' + esc(e.debut) + (e.fin ? '–' + esc(e.fin) : '') : ''}${e.lieu ? ' · ' + esc(e.lieu) : ''}${e.jusqu ? ' · jusqu’au ' + fmtDate(e.jusqu) : ''}</span></span><button class="btn sm" data-ev="${e.id}">Modifier</button></div>`).join('') : '<div class="muted small">Aucune activité répétée. Créez par exemple « Consultations au cabinet » chaque lundi, ou « Visite Entreprise A » chaque mois.</div>';
  };
  draw();
  $('#avw').onclick = (e) => { const b = e.target.closest('button'); if (b) { view = b.dataset.v; draw(); } };
  $('#addEv').onclick = () => evForm({ date: ref, cat: 'consult', recur: 'none' });
  m.addEventListener('click', (e) => {
    const nv = e.target.closest('[data-nav]');
    if (nv && nv.closest('#cal')) { const d = new Date(ref + 'T12:00:00'); if (nv.dataset.nav === '-m' || nv.dataset.nav === '+m') d.setMonth(d.getMonth() + (nv.dataset.nav === '+m' ? 1 : -1), 1); else d.setDate(d.getDate() + Number(nv.dataset.nav)); ref = isoOf(d); draw(); return; }
    const day = e.target.closest('[data-day]'); if (day) { if (view === 'mois') { ref = day.dataset.day; view = 'semaine'; draw(); } else evForm({ date: day.dataset.day, cat: 'consult', recur: 'none' }); return; }
    const evb = e.target.closest('[data-ev]'); if (evb) { const ev = Data.get(evb.dataset.ev); if (ev) evForm({ ...ev }); }
  });
};
