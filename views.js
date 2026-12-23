'use strict';
/* JuniorPro — écrans */

/* ---------- listes de référence */
const DIAGS = ['Paludisme simple', 'Paludisme grave', 'Hypertension artérielle', 'Hypertension artérielle déséquilibrée', 'Diabète de type 2', 'Diabète de type 1', 'Infection respiratoire aiguë', 'Pneumopathie', 'Angine', 'Rhinopharyngite', 'Gastro-entérite', 'Gastrite / ulcère', 'Infection urinaire', 'IST', 'Lombalgie', 'Troubles musculo-squelettiques', 'Céphalées / migraine', 'Anémie', 'Dermatose', 'Fièvre typhoïde', 'Asthme', 'Conjonctivite', 'Otite', 'Grossesse', 'Troubles anxio-dépressifs', 'Traumatisme / plaie', 'Drépanocytose', 'Parasitose intestinale'];
const EXPOS = ['Bruit', 'Poussières', 'Produits chimiques / solvants', 'Fumées (soudage, combustion)', 'Pesticides', 'Vibrations', 'Port de charges lourdes', 'Postures pénibles', 'Travail en hauteur', 'Travail de nuit / posté', 'Travail sur écran', 'Conduite de véhicule / engins', 'Chaleur', 'Rayonnements', 'Agents biologiques', 'Stress professionnel'];
const HABITS = ['Tabac', 'Alcool', 'Sédentarité', 'Alimentation riche en sel', 'Automédication', 'Autres'];
const EXAMS = [
  ['Bilan biologique', [
    ['Hématologie', ['NFS', 'VS', 'Groupe sanguin / Rhésus', 'TP / TCA', "Électrophorèse de l'hémoglobine"]],
    ['Biochimie', ['Glycémie à jeun', 'HbA1c', 'Urée', 'Créatinine', 'Ionogramme sanguin', 'Bilan lipidique', 'Transaminases (ASAT/ALAT)', 'Gamma GT', 'Acide urique', 'CRP']],
    ['Parasitologie / sérologies', ['Goutte épaisse / TDR paludisme', 'Sérodiagnostic de Widal', 'Sérologie VIH', 'AgHBs', 'Ac anti-VHC', 'TPHA / VDRL', 'Toxoplasmose', 'Rubéole']],
    ['Urines et selles', ['Bandelette urinaire', 'ECBU', 'Protéinurie de 24 h', 'Examen parasitologique des selles']],
    ['Hormonologie', ['β-HCG', 'TSH', 'PSA']],
  ]],
  ['Bilan morphologique', [
    ['Radiographie', ['Thorax de face', 'Rachis', 'Membres', 'Abdomen sans préparation', 'Bassin']],
    ['Échographie', ['Abdominale', 'Pelvienne', 'Obstétricale', 'Thyroïdienne', 'Rénale', 'Doppler']],
    ['Cardiologie', ['ECG', 'Échocardiographie', 'MAPA / Holter']],
    ['Imagerie en coupe', ['Scanner', 'IRM']],
    ['Explorations fonctionnelles', ['Spirométrie', 'Audiogramme', 'Test de vision', "Fond d'œil", 'Mammographie']],
  ]],
];
const CERT_MODELS = [
  ['Certificat de repos', '', "Je soussigné(e), {medecin}, certifie avoir examiné ce jour {civ} {patient}, né(e) le {naissance}.\n\nSon état de santé nécessite un repos médical de {jours} jour(s), du {du} au {au} inclus, sauf complications.\n\nEn foi de quoi, le présent certificat lui est délivré pour servir et valoir ce que de droit."],
  ["Certificat d'aptitude physique", '', "Je soussigné(e), {medecin}, certifie avoir examiné ce jour {civ} {patient}, né(e) le {naissance}.\n\nJe n'ai constaté à l'examen clinique aucune contre-indication apparente à {objet}.\n\nCertificat établi à la demande de l'intéressé(e) et remis en main propre pour servir et valoir ce que de droit."],
  ["Certificat d'inaptitude physique", '', "Je soussigné(e), {medecin}, certifie avoir examiné ce jour {civ} {patient}, né(e) le {naissance}.\n\nSon état de santé actuel le/la rend inapte à {objet} pour une durée de {jours} jour(s), à compter du {du}.\n\nCertificat établi à la demande de l'intéressé(e) pour servir et valoir ce que de droit."],
  ['Certificat médical prénuptial', '', "Je soussigné(e), {medecin}, certifie avoir examiné ce jour {civ} {patient}, né(e) le {naissance}, dans le cadre de l'examen médical prénuptial.\n\nLes résultats de l'examen clinique et des examens complémentaires ont été communiqués à l'intéressé(e).\n\nCertificat délivré pour servir et valoir ce que de droit."],
  ['Certificat de coups et blessures', '', "Je soussigné(e), {medecin}, certifie avoir examiné ce jour {civ} {patient}, né(e) le {naissance}, qui déclare avoir été victime de {objet} le {du}.\n\nL'examen clinique retrouve : {constat}.\n\nCes lésions entraînent une incapacité totale de travail (ITT) de {jours} jour(s), sauf complications.\n\nCertificat établi à la demande de l'intéressé(e) et remis en main propre pour servir et valoir ce que de droit."],
  ['Certificat médical initial', '', "Je soussigné(e), {medecin}, certifie avoir examiné ce jour {civ} {patient}, né(e) le {naissance}, {profession}.\n\nConstatations : {constat}.\n\nSoins et arrêt de travail : {jours} jour(s), du {du} au {au}, sauf complications.\n\nCertificat établi pour servir et valoir ce que de droit."],
];
const SOON = {
  agenda: ['Agenda', 2], societes: ['Sociétés', 2], salaries: ['Salariés', 2], visites: ['Visites médicales du travail', 2], atmp: ['Accidents & maladies professionnelles', 2], lieux: ['Visites des lieux', 2],
  sensib: ['Sensibilisations', 3], stats: ['Statistiques épidémiologiques', 3], rapports: ['Rapports', 3], compta: ['Comptabilité', 3],
};

/* ---------- icônes */
const I = {
  pulse: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>',
  menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  lock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  agenda: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="10" width="36" height="32" rx="4" fill="#fff" stroke="#12302E" stroke-width="2"/><rect x="6" y="10" width="36" height="9" rx="4" fill="#E0574F"/><rect x="13" y="6" width="4" height="9" rx="2" fill="#12302E"/><rect x="31" y="6" width="4" height="9" rx="2" fill="#12302E"/><path d="M14 27h6M14 34h6M26 27h8M26 34h8" stroke="#9DCFC8" stroke-width="3" stroke-linecap="round"/></svg>',
  patients: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="8" width="30" height="36" rx="4" fill="#F7E7D7" stroke="#A85A2A" stroke-width="2"/><rect x="17" y="5" width="14" height="7" rx="2" fill="#12302E"/><circle cx="17" cy="22" r="2.5" fill="#0F766E"/><circle cx="17" cy="30" r="2.5" fill="#0F766E"/><circle cx="17" cy="38" r="2.5" fill="#0F766E"/><path d="M23 22h10M23 30h10M23 38h7" stroke="#E0574F" stroke-width="2.5" stroke-linecap="round"/></svg>',
  ordo: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="6" width="26" height="36" rx="3" fill="#fff" stroke="#12302E" stroke-width="2"/><text x="13" y="21" font-family="Manrope,Arial" font-weight="800" font-size="12" fill="#0F766E">Rx</text><path d="M13 28h16M13 34h11" stroke="#9DCFC8" stroke-width="2.5" stroke-linecap="round"/><rect x="29" y="26" width="13" height="18" rx="3" fill="#F2A65A"/><rect x="28" y="23" width="15" height="5" rx="1.5" fill="#E0574F"/></svg>',
  certif: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="6" width="30" height="36" rx="3" fill="#fff" stroke="#12302E" stroke-width="2"/><path d="M13 15h18M13 21h18M13 27h11" stroke="#9DCFC8" stroke-width="2.5" stroke-linecap="round"/><circle cx="35" cy="35" r="8" fill="#0F766E"/><path d="M31 35l3 3 5-6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bilan: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M19 5h10M21 5v12L10 38a4 4 0 0 0 3.5 6h21a4 4 0 0 0 3.5-6L27 17V5" fill="#fff" stroke="#12302E" stroke-width="2" stroke-linejoin="round"/><path d="M14 31h20l4 7a4 4 0 0 1-3.5 6h-21A4 4 0 0 1 10 38z" fill="#E0574F"/></svg>',
  societes: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="14" width="18" height="30" fill="#0F766E"/><rect x="24" y="6" width="18" height="38" fill="#12302E"/><g fill="#CDEBE6"><rect x="10" y="19" width="4" height="4"/><rect x="16" y="19" width="4" height="4"/><rect x="10" y="27" width="4" height="4"/><rect x="16" y="27" width="4" height="4"/><rect x="28" y="11" width="4" height="4"/><rect x="34" y="11" width="4" height="4"/><rect x="28" y="19" width="4" height="4"/><rect x="34" y="19" width="4" height="4"/></g><rect x="30" y="36" width="6" height="8" fill="#F2A65A"/></svg>',
  salaries: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="20" r="8" fill="#E7B98F"/><path d="M14 18a10 10 0 0 1 20 0z" fill="#F2A65A"/><rect x="12" y="15" width="24" height="4" rx="2" fill="#D9822B"/><path d="M8 46c1-9 7-14 16-14s15 5 16 14z" fill="#0F766E"/></svg>',
  visites: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="8" width="26" height="34" rx="3" fill="#fff" stroke="#12302E" stroke-width="2"/><circle cx="16" cy="18" r="4" fill="#9DCFC8"/><path d="M24 17h6M24 22h6M12 33h18" stroke="#9DCFC8" stroke-width="2.5" stroke-linecap="round"/><circle cx="36" cy="36" r="8" fill="#F2A65A"/><path d="M36 32v4l3 2" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>',
  atmp: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6L44 41H4z" fill="#F2A65A" stroke="#12302E" stroke-width="2" stroke-linejoin="round"/><rect x="22" y="17" width="4" height="13" rx="2" fill="#12302E"/><circle cx="24" cy="35" r="2.5" fill="#12302E"/></svg>',
  lieux: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 26a14 14 0 0 1 28 0z" fill="#F2A65A"/><rect x="21" y="10" width="6" height="8" rx="2" fill="#D9822B"/><rect x="7" y="26" width="34" height="5" rx="2.5" fill="#D9822B"/><rect x="6" y="36" width="36" height="8" rx="2" fill="#0F766E"/></svg>',
  sensib: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 20l24-10v28L6 28z" fill="#0F766E"/><rect x="30" y="8" width="6" height="32" rx="3" fill="#12302E"/><path d="M10 28l3 12h6l-2-11" fill="#F2A65A"/></svg>',
  stats: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="6" width="36" height="36" rx="4" fill="#fff" stroke="#12302E" stroke-width="2"/><rect x="12" y="26" width="6" height="10" fill="#E0574F"/><rect x="21" y="16" width="6" height="20" fill="#0F766E"/><rect x="30" y="21" width="6" height="15" fill="#F2A65A"/></svg>',
  rapports: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="5" width="30" height="38" rx="3" fill="#fff" stroke="#12302E" stroke-width="2"/><circle cx="20" cy="29" r="7" fill="#0F766E"/><path d="M20 29V22a7 7 0 0 1 7 7z" fill="#F2A65A"/></svg>',
  compta: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="14" width="38" height="24" rx="3" fill="#0F766E"/><circle cx="24" cy="26" r="6" fill="#CDEBE6"/><circle cx="36" cy="36" r="8" fill="#F2A65A" stroke="#fff" stroke-width="2"/></svg>',
  reglages: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l16 6v12c0 10-7 18-16 22C15 40 8 32 8 22V10z" fill="#0F766E"/><rect x="17" y="22" width="14" height="11" rx="2" fill="#fff"/><path d="M20 22v-3a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2.5"/></svg>',
};

/* ---------- petits composants */
const fullName = (p) => (p ? [String(p.nom || '').toUpperCase(), p.prenoms].filter(Boolean).join(' ') : '—');
const byName = (a, b) => fullName(a).localeCompare(fullName(b), 'fr');
const F = (label, name, val, attrs = '') => `<label class="f">${label}<input name="${name}" value="${esc(val)}" ${attrs}></label>`;
const FT = (label, name, val, rows = 2, attrs = '') => `<label class="f">${label}<textarea name="${name}" rows="${rows}" ${attrs}>${esc(val)}</textarea></label>`;
const FS = (label, name, val, opts, attrs = '') => `<label class="f">${label}<select name="${name}" ${attrs}>${opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val ?? '') ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select></label>`;
const CB = (label, name, val, on) => `<label class="chk"><input type="checkbox" name="${name}" value="${esc(val)}" ${on ? 'checked' : ''}>${esc(label)}</label>`;
function setPath(o, path, v) { const ks = path.split('.'); let c = o; ks.slice(0, -1).forEach((k) => { c = c[k] = c[k] || {}; }); c[ks[ks.length - 1]] = v; }
function getPath(o, path) { return path.split('.').reduce((c, k) => (c ? c[k] : undefined), o); }
function readForm(f) {
  const o = {};
  for (const el of f.elements) {
    if (!el.name || el.disabled || el.type === 'file') continue;
    if (el.type === 'checkbox') {
      if (el.name.endsWith('[]')) { const k = el.name.slice(0, -2); const a = getPath(o, k) || []; if (el.checked) a.push(el.value); setPath(o, k, a); }
      else setPath(o, el.name, el.checked);
    } else if (el.type === 'radio') { if (el.checked) setPath(o, el.name, el.value); }
    else setPath(o, el.name, el.value.trim());
  }
  return o;
}
function patientOptions(sel, withEmpty = true) {
  return (withEmpty ? '<option value="">— Choisir un patient —</option>' : '') + Data.list('patient').sort(byName).map((p) => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(fullName(p))}${p.num ? ' — ' + esc(p.num) : ''}</option>`).join('');
}
const civ = (p) => (p && p.sexe === 'Féminin' ? 'Mme' : 'M.');
function lieux() { const s = Data.settings(); return (s.lieux || 'Cabinet, Domicile du patient').split(',').map((x) => x.trim()).filter(Boolean); }
function consultsOf(pid) { return Data.list('consult').filter((c) => c.patientId === pid).sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.created - a.created); }
function docsOf(pid) { return ['ordo', 'certif', 'bilan'].flatMap((k) => Data.list(k).filter((d) => d.patientId === pid).map((d) => ({ ...d, _k: k }))).sort((a, b) => (b.date || '').localeCompare(a.date || '')); }

/* ---------- feuille imprimable */
function sheetHead(dateISO, extra) {
  const s = Data.settings();
  const lines = [
    `<b>${esc(s.medecin || 'Dr [Nom du médecin]')}</b>`,
    esc([s.titre, s.specialite].filter(Boolean).join(' · ')),
    s.ordre ? 'N° d’ordre : ' + esc(s.ordre) : '',
    esc([s.adresse, s.ville].filter(Boolean).join(', ')),
    s.tel ? 'Tél. : ' + esc(s.tel) : '',
    esc(s.email || ''),
  ].filter(Boolean).join('<br>');
  return `<div class="hd"><div class="doc">${lines}</div><div class="dt">${s.ville ? esc(s.ville) + ', le ' : 'Le '}<b>${fmtDate(dateISO)}</b>${extra ? '<br>' + extra : ''}</div></div>`;
}
function sheetSig() {
  const s = Data.settings();
  if (s.cachetAfficher === false) return '<div class="sig"></div>';
  const w = { S: 150, M: 210, L: 280 }[s.cachetTaille || 'M'];
  return `<div class="sig">${s.cachet ? `<img src="${esc(s.cachet)}" style="width:${w}px" alt="Cachet et signature">` : '<div class="ph">Signature et cachet</div>'}</div>`;
}
function printSheet(html) {
  $('#print').innerHTML = html;
  document.body.classList.add('printing');
  setTimeout(() => window.print(), 60);
}
window.addEventListener('afterprint', () => document.body.classList.remove('printing'));

/* =========================================================
   VERROUILLAGE ET PREMIER DÉMARRAGE
   ========================================================= */
let pinBuf = '';
function lockFrame(inner) {
  document.body.classList.remove('printing');
  $('#app').innerHTML = `<div class="lock"><div class="box"><div class="logo"><i>${I.pulse}</i>Junior<span style="color:#7EE0D3">Pro</span></div>${inner}</div></div>`;
}
async function showLock() {
  Vault.lock();
  if (!(await Vault.isSetup())) return showSetup();
  const s = await Vault.info();
  if ((s.fails || 0) >= 5) return showRecover('Trop d’essais. Entrez votre phrase secrète pour choisir un nouveau code.');
  pinBuf = '';
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
  lockFrame(`<p id="lockMsg">Entrez votre code</p><div class="dots" id="dots"></div><div class="err" id="lockErr"></div>
    <div class="pad">${keys.map((k) => k ? `<button data-k="${k}" class="${k === '⌫' ? 'x' : ''}" aria-label="${k === '⌫' ? 'Effacer' : k}">${k}</button>` : '<span></span>').join('')}</div>
    <a id="forgot">Code oublié ?</a>`);
  const len = s.pinLen || 4;
  const draw = () => { $('#dots').innerHTML = Array.from({ length: len }, (_, i) => `<span class="${i < pinBuf.length ? 'f' : ''}"></span>`).join(''); };
  draw();
  const press = async (k) => {
    if (k === '⌫') pinBuf = pinBuf.slice(0, -1); else if (pinBuf.length < len) pinBuf += k;
    draw();
    if (pinBuf.length === len) {
      $('#lockMsg').textContent = 'Ouverture…';
      const ok = await Vault.unlock(pinBuf);
      pinBuf = '';
      if (ok) return enterApp();
      const s2 = await Vault.info();
      if ((s2.fails || 0) >= 5) return showRecover('Trop d’essais. Entrez votre phrase secrète pour choisir un nouveau code.');
      $('#lockMsg').textContent = 'Entrez votre code'; $('#lockErr').textContent = `Code incorrect (${5 - s2.fails} essai(s) restant(s))`; draw();
    }
  };
  $$('.pad button').forEach((b) => b.addEventListener('click', () => press(b.dataset.k)));
  document.onkeydown = (e) => { if (!$('.pad')) return; if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); };
  $('#forgot').onclick = () => showRecover();
}
function pinFields() {
  return `<label class="f">Choisissez un code (4 à 6 chiffres)<input class="in" id="pin1" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>
  <label class="f">Retapez le code<input class="in" id="pin2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>`;
}
function readPin() {
  const a = $('#pin1').value.trim(), b = $('#pin2').value.trim();
  if (!/^\d{4,6}$/.test(a)) throw new Error('Le code doit contenir 4 à 6 chiffres.');
  if (a !== b) throw new Error('Les deux codes ne sont pas identiques.');
  return a;
}
function showRecover(msg) {
  lockFrame(`<p>${esc(msg || 'Entrez votre phrase secrète (celle notée sur papier) pour choisir un nouveau code.')}</p>
    <label class="f">Phrase secrète<input class="in" id="phr" type="password" autocomplete="off"></label>${pinFields()}
    <div class="err" id="err"></div><button class="btn pri" id="go">Valider</button><a id="back">Retour</a>`);
  $('#back').onclick = showLock;
  $('#go').onclick = async () => {
    try {
      const pin = readPin(); $('#go').disabled = true; $('#go').textContent = 'Vérification…';
      const ok = await Vault.recover($('#phr').value.trim(), pin);
      if (!ok) throw new Error('Phrase secrète incorrecte.');
      toast('Nouveau code enregistré'); enterApp();
    } catch (e) { $('#err').textContent = e.message; $('#go').disabled = false; $('#go').textContent = 'Valider'; }
  };
}
function showSetup() {
  lockFrame(`<p>Bienvenue. Comment voulez-vous commencer ?</p>
    <div class="opts">
      <button class="opt" data-m="new"><b>Premier appareil</b><small>Je commence JuniorPro sur cet appareil</small></button>
      <button class="opt" data-m="join"><b>J'utilise déjà JuniorPro sur un autre appareil</b><small>Récupérer mes données grâce à la synchronisation</small></button>
      <button class="opt" data-m="restore"><b>Restaurer une sauvegarde</b><small>À partir d'un fichier de sauvegarde JuniorPro</small></button>
    </div>`);
  $$('.opt').forEach((b) => b.onclick = () => ({ new: setupNew, join: setupJoin, restore: setupRestore }[b.dataset.m])());
}
function phraseFields() {
  return `<label class="f">Phrase secrète (au moins 12 caractères)<input class="in" id="ph1" type="password" autocomplete="new-password"></label>
  <label class="f">Retapez la phrase secrète<input class="in" id="ph2" type="password" autocomplete="new-password"></label>`;
}
function setupNew() {
  lockFrame(`<p>Choisissez une <b>phrase secrète</b> : elle chiffre toutes vos données. Notez-la sur papier et gardez-la en lieu sûr : elle sert à installer JuniorPro sur un autre appareil et à retrouver l'accès si vous oubliez votre code.</p>
    ${phraseFields()}${pinFields()}<div class="err" id="err"></div><button class="btn pri" id="go">Créer mon coffre JuniorPro</button><a id="back">Retour</a>`);
  $('#back').onclick = showSetup;
  $('#go').onclick = async () => {
    try {
      const p1 = $('#ph1').value.trim();
      if (p1.length < 12) throw new Error('La phrase secrète doit faire au moins 12 caractères.');
      if (p1 !== $('#ph2').value.trim()) throw new Error('Les deux phrases ne sont pas identiques.');
      const pin = readPin();
      $('#go').disabled = true; $('#go').textContent = 'Création du coffre…';
      await Vault.create(pin, p1);
      await seedDefaults();
      toast('Coffre créé. Pensez à compléter vos Réglages.');
      enterApp('#/reglages');
    } catch (e) { $('#err').textContent = e.message; $('#go').disabled = false; $('#go').textContent = 'Créer mon coffre JuniorPro'; }
  };
}
function syncFields() {
  const C = window.APP_CONFIG || {};
  const adv = !(C.supabaseUrl && C.supabaseKey);
  return `<div class="${adv ? '' : 'hidden'}" style="width:100%;display:flex;flex-direction:column;gap:12px">
      <label class="f">Adresse du serveur (Project URL)<input class="in" id="sUrl" value="${esc(C.supabaseUrl || '')}"></label>
      <label class="f">Clé publique (publishable key)<input class="in" id="sKey" value="${esc(C.supabaseKey || '')}"></label></div>
    <label class="f">E-mail du compte de synchronisation<input class="in" id="sEmail" type="email" autocomplete="username"></label>
    <label class="f">Mot de passe du compte<input class="in" id="sPass" type="password" autocomplete="current-password"></label>`;
}
function setupJoin() {
  lockFrame(`<p>Connectez-vous avec le compte de synchronisation créé sur votre premier appareil, puis entrez votre phrase secrète.</p>
    ${syncFields()}<label class="f">Phrase secrète<input class="in" id="phr" type="password" autocomplete="off"></label>${pinFields()}
    <div class="err" id="err"></div><button class="btn pri" id="go">Récupérer mes données</button><a id="back">Retour</a>`);
  $('#back').onclick = showSetup;
  $('#go').onclick = async () => {
    const btn = $('#go');
    try {
      const pin = readPin();
      btn.disabled = true; btn.textContent = 'Connexion…';
      await Sync.login($('#sUrl').value, $('#sKey').value, $('#sEmail').value, $('#sPass').value, false);
      const prof = await Sync.getProfile();
      if (!prof) throw new Error('Aucune donnée trouvée pour ce compte. Commencez par « Premier appareil » sur votre autre appareil, puis activez la synchronisation dans Réglages.');
      btn.textContent = 'Vérification de la phrase…';
      const key = await Vault.verifyPhrase($('#phr').value.trim(), prof.salt, prof.check_ct);
      if (!key) throw new Error('Phrase secrète incorrecte.');
      await Vault.adopt(key, pin, prof.salt, prof.check_ct);
      SYNC.profileOk = true; await metaSet('sync', SYNC);
      btn.textContent = 'Récupération des données…';
      await Sync.pull();
      Sync.setState('ok', 'Synchronisé');
      enterApp();
    } catch (e) { $('#err').textContent = e.message; btn.disabled = false; btn.textContent = 'Récupérer mes données'; }
  };
}
function setupRestore() {
  lockFrame(`<p>Choisissez votre fichier de sauvegarde, puis entrez la phrase secrète utilisée lors de sa création.</p>
    <label class="f">Fichier de sauvegarde<input class="in" id="file" type="file" accept=".json,application/json"></label>
    <label class="f">Phrase secrète<input class="in" id="phr" type="password" autocomplete="off"></label>${pinFields()}
    <div class="err" id="err"></div><button class="btn pri" id="go">Restaurer</button><a id="back">Retour</a>`);
  $('#back').onclick = showSetup;
  $('#go').onclick = async () => {
    const btn = $('#go');
    try {
      const f = $('#file').files[0]; if (!f) throw new Error('Choisissez le fichier de sauvegarde.');
      const pin = readPin();
      btn.disabled = true; btn.textContent = 'Vérification…';
      const j = await Backup.read(f);
      const key = await Vault.verifyPhrase($('#phr').value.trim(), j.salt, j.check);
      if (!key) throw new Error('Phrase secrète incorrecte pour cette sauvegarde.');
      await Vault.adopt(key, pin, j.salt, j.check);
      const n = await Backup.merge(j);
      toast(`${n} élément(s) restauré(s)`);
      enterApp();
    } catch (e) { $('#err').textContent = e.message; btn.disabled = false; btn.textContent = 'Restaurer'; }
  };
}
async function seedDefaults() {
  await Data.saveSettings({ medecin: 'Dr KIKOLE D. Junior', titre: 'Médecin', ordre: '644/CDOMK/02', lieux: 'Cabinet, Domicile du patient', cachetTaille: 'M', cachetAfficher: true });
  let i = 0; for (const [title, , body] of CERT_MODELS) await Data.save('certmodel', { title, body, created: Date.now() + i++ });
}

/* =========================================================
   COQUILLE DE L'APPLICATION
   ========================================================= */
const NAV = [
  ['Général', [['accueil', 'Accueil'], ['agenda', 'Agenda']]],
  ['Médecine générale', [['patients', 'Dossiers patients'], ['ordo', 'Ordonnances'], ['certifs', 'Certificats'], ['bilan', 'Bilans']]],
  ['Médecine du travail', [['societes', 'Sociétés'], ['salaries', 'Salariés'], ['visites', 'Visites médicales'], ['atmp', 'Accidents & MP'], ['lieux', 'Visites des lieux']]],
  ['Santé publique', [['sensib', 'Sensibilisations'], ['stats', 'Statistiques'], ['rapports', 'Rapports']]],
  ['Gestion', [['compta', 'Comptabilité'], ['reglages', 'Réglages']]],
];
let lastActivity = Date.now();
async function enterApp(hash) {
  document.onkeydown = null;
  $('#app').innerHTML = `<header class="topbar">
      <button class="iconbtn menubtn" id="menuBtn" aria-label="Menu">${I.menu}</button>
      <a class="logo" href="#/accueil"><i>${I.pulse}</i><b>Junior<span>Pro</span></b></a>
      <form class="search" id="searchF"><input id="q" type="search" placeholder="Rechercher un patient…" aria-label="Rechercher un patient"></form>
      <button class="syncbadge" id="syncBadge" title="Synchroniser maintenant"></button>
      <button class="iconbtn" id="lockBtn" aria-label="Verrouiller">${I.lock}</button>
    </header>
    <div class="shell"><nav class="side" id="side" aria-label="Navigation principale">${NAV.map(([g, items]) => `<div class="grp"><div class="gl">${g}</div>${items.map(([id, l, step]) => `<a href="#/${step ? 'bientot/' + id : (id === 'ordo' || id === 'bilan' ? id + '/new' : id)}" data-nav="${id}">${l}${step ? `<small>Étape ${step}</small>` : ''}</a>`).join('')}</div>`).join('')}</nav>
    <main id="main"></main></div>`;
  $('#menuBtn').onclick = () => $('#side').classList.toggle('open');
  $('#side').addEventListener('click', (e) => { if (e.target.closest('a')) $('#side').classList.remove('open'); });
  $('#lockBtn').onclick = () => { location.hash = '#/accueil'; showLock(); };
  $('#syncBadge').onclick = () => { if (Sync.configured()) Sync.now(true); else location.hash = '#/reglages'; };
  $('#searchF').onsubmit = (e) => { e.preventDefault(); location.hash = '#/patients?q=' + encodeURIComponent($('#q').value); };
  drawSync();
  if (hash) location.hash = hash; else if (!location.hash || location.hash === '#/') location.hash = '#/accueil';
  render();
  Sync.now();
}
function drawSync() {
  const b = $('#syncBadge'); if (!b) return;
  const cls = { ok: 'ok', err: 'err', wait: 'wait', busy: 'wait', idle: '', off: '' }[Sync.state] || '';
  b.className = 'syncbadge ' + cls; b.textContent = Sync.msg;
}
window.addEventListener('syncstate', drawSync);
window.addEventListener('datachanged', () => { const a = document.activeElement; if (MK && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) render(); });
['click', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, () => { lastActivity = Date.now(); }, { passive: true }));
setInterval(() => { if (MK && Date.now() - lastActivity > (Number(Data.settings().lockMin) || 15) * 60000) { location.hash = '#/accueil'; showLock(); } }, 30000);

const ROUTES = {};
function parseHash() { const [path, q] = location.hash.replace(/^#\/?/, '').split('?'); const parts = path.split('/'); return { name: parts[0] || 'accueil', id: parts[1], q: new URLSearchParams(q || '') }; }
function render() {
  if (!MK || !$('#main')) return;
  const r = parseHash();
  (ROUTES[r.name] || ROUTES.accueil)($('#main'), r);
  const c = r.name === 'consult' ? (Data.get(r.id) || {}) : {};
  const key = { patient: 'patients', consult: c.mt || r.q.get('mt') ? 'visites' : 'patients', certif: 'certifs', societe: 'societes', bientot: r.id }[r.name] || r.name;
  $$('nav.side a').forEach((a) => a.classList.toggle('on', a.dataset.nav === key));
}
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

/* ---------- Accueil */
ROUTES.accueil = async (m) => {
  const t = todayISO(), mo = t.slice(0, 7);
  const cs = Data.list('consult');
  const today = cs.filter((c) => c.date === t), month = cs.filter((c) => (c.date || '').startsWith(mo));
  const lb = await metaGet('lastBackup');
  const s = Data.settings();
  const tile = (href, icon, label, step) => `<a class="tile" href="${href}">${I[icon]}${label}${step ? `<span class="soon">Étape ${step}</span>` : ''}</a>`;
  const soon = (id, icon) => tile('#/bientot/' + id, icon, SOON[id][0], SOON[id][1]);
  const todo = agendaItems(t).map((it) => `<div style="padding:8px 0;border-top:1px solid #EDF3F2">${it.debut ? `<b>${esc(it.debut)}</b> · ` : ''}${it.href ? `<a href="${it.href}">${esc(it.titre)}</a>` : esc(it.titre)}${it.lieu ? ` <span class="muted small">· ${esc(it.lieu)}</span>` : ''}</div>`);
  const lateMT = Data.list('patient').filter((p) => p.trav && p.trav.societeId && (dueOf(p).date || '9') < t).length;
  if (lateMT) todo.push(`<div style="padding:8px 0;border-top:1px solid #EDF3F2"><a href="#/visites"><b style="color:var(--bad)">${lateMT} visite(s) médicale(s) en retard</b></a></div>`);
  const openLieux = Data.list('visitelieu').filter((x) => x.suivi !== 'Appliqué' && x.echeance && x.echeance <= t).length;
  if (openLieux) todo.push(`<div style="padding:8px 0;border-top:1px solid #EDF3F2"><a href="#/lieux"><b style="color:var(--warn)">${openLieux} recommandation(s) de visite des lieux à vérifier</b></a></div>`);
  m.innerHTML = `
    ${!lb || Date.now() - lb > 7 * 864e5 ? `<div class="banner"><span>${lb ? 'Dernière sauvegarde il y a plus de 7 jours.' : 'Vous n’avez encore fait aucune sauvegarde.'} Une sauvegarde protège vos données si l’appareil est perdu.</span><button class="btn sm" id="bk">Sauvegarder maintenant</button></div>` : ''}
    ${!Sync.configured() ? `<div class="banner" style="background:var(--brand-lt);color:var(--brand-dk)"><span>La synchronisation entre votre PC et votre téléphone n’est pas encore activée.</span><a class="btn sm" href="#/reglages">L’activer</a></div>` : ''}
    <div class="page-head"><div><div class="crumb">${fmtLong(t)}</div><h1>Bonjour, ${esc(s.medecin || 'Docteur')}</h1></div>
      <div class="actions"><a class="btn" href="#/patient/new">+ Nouveau patient</a><a class="btn pri" href="#/patients?pick=1">+ Nouvelle consultation</a></div></div>
    <div class="grid sm" style="margin-bottom:22px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">
      <div class="card" style="margin:0"><div class="muted small">Consultations aujourd’hui</div><div style="font:800 30px Manrope,Inter,system-ui,sans-serif">${today.length}</div></div>
      <div class="card" style="margin:0"><div class="muted small">Consultations ce mois</div><div style="font:800 30px Manrope,Inter,system-ui,sans-serif">${month.length}</div></div>
      <div class="card" style="margin:0"><div class="muted small">Dossiers patients</div><div style="font:800 30px Manrope,Inter,system-ui,sans-serif">${Data.list('patient').length}</div></div>
      <div class="card" style="margin:0"><div class="muted small">Certificats ce mois</div><div style="font:800 30px Manrope,Inter,system-ui,sans-serif">${Data.list('certif').filter((c) => (c.date || '').startsWith(mo)).length}</div></div>
    </div>
    <h2 class="gtitle">Médecine générale</h2>
    <div class="tiles">${tile('#/patients', 'patients', 'Dossiers patients')}${tile('#/ordo/new', 'ordo', 'Ordonnances')}${tile('#/certifs', 'certif', 'Certificats')}${tile('#/bilan/new', 'bilan', 'Bilans (examens)')}${tile('#/agenda', 'agenda', 'Agenda')}</div>
    <h2 class="gtitle">Médecine du travail</h2>
    <div class="tiles">${tile('#/societes', 'societes', 'Sociétés')}${tile('#/salaries', 'salaries', 'Salariés')}${tile('#/visites', 'visites', 'Visites médicales')}${tile('#/atmp', 'atmp', 'Accidents & maladies pro.')}${tile('#/lieux', 'lieux', 'Visites des lieux')}</div>
    <h2 class="gtitle">Santé publique</h2>
    <div class="tiles">${tile('#/sensib', 'sensib', 'Sensibilisations')}${tile('#/stats', 'stats', 'Statistiques')}${tile('#/rapports', 'rapports', 'Rapports')}</div>
    <h2 class="gtitle">Gestion</h2>
    <div class="tiles">${tile('#/compta', 'compta', 'Comptabilité FCFA')}${tile('#/reglages', 'reglages', 'Réglages, sauvegarde & synchro')}</div>
    ${todo.length ? `<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:8px"><h2 style="margin:0">Aujourd’hui et à faire</h2><a class="btn sm" href="#/agenda">Agenda</a></div>${todo.join('')}</div>` : ''}
    ${today.length ? `<div class="card"><h2>Consultations du jour</h2>${consultTable(today)}</div>` : ''}`;
  const bk = $('#bk', m); if (bk) bk.onclick = async () => { const n = await Backup.exportFile(); toast(`Sauvegarde créée (${n} éléments). Rangez le fichier en lieu sûr.`); render(); };
};
function consultTable(list, showPatient = true) {
  if (!list.length) return '<div class="empty">Aucune consultation.</div>';
  return `<div class="scroll"><table class="t"><thead><tr><th>Date</th>${showPatient ? '<th>Patient</th>' : ''}<th>Motif</th><th>Diagnostic</th></tr></thead><tbody>${list.map((c) => `<tr class="click" data-href="#/consult/${c.id}"><td>${fmtDate(c.date)}</td>${showPatient ? `<td><b>${esc(fullName(Data.get(c.patientId)))}</b></td>` : ''}<td>${esc(c.motif)}</td><td>${esc(c.diagnostic || '')}</td></tr>`).join('')}</tbody></table></div>`;
}
document.addEventListener('click', (e) => { const tr = e.target.closest('tr[data-href]'); if (tr && !e.target.closest('a,button')) location.hash = tr.dataset.href; });

/* ---------- Bientôt */
ROUTES.bientot = (m, r) => {
  const [name, step] = SOON[r.id] || ['Module', 2];
  m.innerHTML = `<div class="page-head"><h1>${esc(name)}</h1></div><div class="card"><p style="margin:0 0 8px"><b>Ce module arrive à l’étape ${step}.</b></p><p class="muted" style="margin:0">Il reprendra l’écran validé dans la maquette. Vos données de médecine générale sont déjà enregistrées et synchronisées.</p></div>`;
};

/* ---------- Liste des patients */
ROUTES.patients = (m, r) => {
  const q0 = r.q.get('q') || '', pick = r.q.get('pick');
  let filter = 'tous', q = q0;
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Médecine générale</div><h1>${pick ? 'Choisir le patient' : 'Dossiers patients'}</h1></div><a class="btn pri" href="#/patient/new">+ Nouveau patient</a></div>
    ${pick ? '<p class="muted" style="margin-top:-8px">Choisissez le patient pour la nouvelle consultation, ou créez son dossier.</p>' : ''}
    <div class="row" style="margin-bottom:14px"><label class="f" style="flex:1 1 260px">Rechercher<input id="pq" type="search" value="${esc(q)}" placeholder="Nom, prénom, n° de dossier, téléphone…"></label></div>
    <div class="tabs" id="ptabs">${[['tous', 'Tous'], ['jour', 'Vus aujourd’hui'], ['mois', 'Vus ce mois']].map(([k, l]) => `<button data-f="${k}" class="${k === filter ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="card" style="padding:6px 16px 12px"><div id="plist"></div></div>`;
  const draw = () => {
    const t = todayISO(), mo = t.slice(0, 7), ql = q.toLowerCase();
    const last = {}; for (const c of Data.list('consult')) if (!last[c.patientId] || c.date > last[c.patientId]) last[c.patientId] = c.date;
    let ps = Data.list('patient').filter((p) => !ql || [fullName(p), p.num, p.tel, p.profession].join(' ').toLowerCase().includes(ql));
    if (filter === 'jour') ps = ps.filter((p) => last[p.id] === t);
    if (filter === 'mois') ps = ps.filter((p) => (last[p.id] || '').startsWith(mo));
    ps.sort((a, b) => (last[b.id] || '').localeCompare(last[a.id] || '') || byName(a, b));
    $('#plist').innerHTML = ps.length ? `<div class="scroll"><table class="t"><thead><tr><th>Patient</th><th>N°</th><th>Âge · sexe</th><th>Profession</th><th>Dernière consultation</th></tr></thead><tbody>${ps.map((p) => `<tr class="click" data-href="${pick ? '#/consult/new?p=' + p.id : '#/patient/' + p.id}"><td><b>${esc(fullName(p))}</b>${p.ant && p.ant.allergies ? ' <span class="pill bad">Allergie</span>' : ''}</td><td class="muted">${esc(p.num)}</td><td>${esc([ageOf(p.dob), p.sexe ? p.sexe[0] : ''].filter(Boolean).join(' · '))}</td><td>${esc(p.profession)}</td><td>${fmtDate(last[p.id]) || '—'}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${Data.list('patient').length ? 'Aucun patient ne correspond.' : 'Aucun dossier pour l’instant. Créez votre premier patient.'}</div>`;
  };
  draw();
  $('#pq').oninput = (e) => { q = e.target.value; draw(); };
  $('#ptabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; $$('#ptabs button').forEach((x) => x.classList.toggle('on', x === b)); draw(); };
  $('#pq').focus();
};

/* ---------- Dossier patient */
ROUTES.patient = (m, r) => {
  const isNew = r.id === 'new';
  const p = isNew ? { lieu: lieux()[0], nationalite: 'Congolaise', trav: { societeId: r.q.get('soc') || '' } } : Data.get(r.id);
  if (!p) { m.innerHTML = '<div class="empty">Dossier introuvable.</div>'; return; }
  const tr = p.trav || {};
  const cs = isNew ? [] : consultsOf(p.id);
  const docs = isNew ? [] : docsOf(p.id);
  const lastC = cs[0];
  const lastTA = (cs.find((c) => c.const && c.const.ta) || {}).const;
  m.innerHTML = `<div class="page-head"><div><div class="crumb"><a href="#/patients">Dossiers patients</a> / ${isNew ? 'Nouveau' : esc(p.num)}</div><h1>${isNew ? 'Nouveau patient' : esc(fullName(p))}</h1>
      ${!isNew && p.ant && p.ant.allergies ? `<span class="pill bad" style="margin-top:6px">Allergie : ${esc(p.ant.allergies)}</span>` : ''}</div>
    ${isNew ? '' : `<div class="actions"><a class="btn" href="#/ordo/new?p=${p.id}">Ordonnance</a><a class="btn" href="#/certifs?p=${p.id}">Certificat</a><a class="btn" href="#/bilan/new?p=${p.id}">Bilan</a>${tr.societeId ? `<a class="btn pri" href="#/consult/new?p=${p.id}&mt=1">+ Visite médicale</a>` : ''}<a class="btn pri" href="#/consult/new?p=${p.id}">+ Consultation</a></div>`}</div>
    <form class="card" id="pf"><h2>État civil</h2>
      <div class="grid">
        ${FS('Lieu de consultation', 'lieu', p.lieu, [...new Set([...lieux(), p.lieu].filter(Boolean))])}
        ${F('Nom(s) *', 'nom', p.nom, 'required')}${F('Prénom(s)', 'prenoms', p.prenoms)}
        ${FS('Sexe', 'sexe', p.sexe, ['', 'Masculin', 'Féminin'])}
        ${F('Date de naissance', 'dob', p.dob, 'type="date"')}
        <div class="f" style="font-size:13px;font-weight:600;display:flex;flex-direction:column;gap:5px">Âge<div class="in" id="ageBox" style="background:var(--bg);display:flex;align-items:center">${esc(ageOf(p.dob) || '—')}</div></div>
        ${F('Adresse', 'adresse', p.adresse)}${F('Téléphone', 'tel', p.tel, 'type="tel"')}${F('Profession', 'profession', p.profession)}
        ${FS('Situation matrimoniale', 'matrimonial', p.matrimonial, ['', 'Célibataire', 'Marié(e)', 'Union libre', 'Divorcé(e)', 'Veuf / veuve'])}
        ${F('Nationalité', 'nationalite', p.nationalite)}${F('Personne à prévenir', 'contact', p.contact)}
        ${FS('Groupe sanguin', 'groupe', p.groupe, ['', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'])}${F('Assurance / prise en charge', 'assurance', p.assurance)}
      </div>
      <fieldset class="box" style="margin-top:14px"><legend>Médecine du travail (salarié d’une société suivie)</legend><div class="grid">
        <label class="f">Société<select name="trav.societeId" id="pSoc">${societeOptions(tr.societeId)}</select></label>
        <label class="f">Poste<select name="trav.posteId" id="pPoste">${posteOptions(tr.societeId, tr.posteId)}</select></label>
        ${F('Matricule', 'trav.matricule', tr.matricule)}${F('Date d’embauche', 'trav.embauche', tr.embauche, 'type="date"')}</div></fieldset>
      <div class="actions" style="margin-top:14px">${isNew ? '' : '<button type="button" class="btn danger" id="delP">Supprimer le dossier</button>'}<button class="btn pri">${isNew ? 'Créer le dossier' : 'Enregistrer l’état civil'}</button></div>
    </form>
    ${isNew ? '' : `<div class="card dark"><div class="row" style="justify-content:space-between;margin-bottom:12px"><div><h2 style="margin:0">Continuité du dossier</h2><div class="small" style="color:var(--navtx)">${cs.length ? `${cs.length} consultation(s) · première le ${fmtDate(cs[cs.length - 1].date)}` : 'Aucune consultation pour l’instant'}</div></div></div>
      <div class="kv" style="margin-bottom:12px"><div><small>Antécédents médicaux</small>${esc((p.ant && p.ant.medicaux) || '—')}</div><div><small>Dernier diagnostic</small>${esc((lastC && lastC.diagnostic) || '—')}</div><div><small>Dernière TA</small>${esc((lastTA && lastTA.ta) || '—')}</div><div><small>Dernier traitement</small>${esc(((lastC && lastC.traitement) || '—').split('\n')[0])}</div></div>
      <div class="timeline">${cs.map((c) => `<div class="it" data-go="#/consult/${c.id}"><span style="width:100px;color:var(--navtx)">${fmtDate(c.date)}</span><span style="flex:1 1 280px"><b>${esc(c.mt ? c.visiteType || 'Visite médicale' : c.motif || 'Consultation')}</b>${c.mt && c.aptitude ? ' — ' + esc(c.aptitude) : c.diagnostic ? ' — ' + esc(c.diagnostic) : ''}</span><span style="color:#7EE0D3">Ouvrir</span></div>`).join('')}</div>
      <form id="nf" style="margin-top:12px"><label class="f" style="color:#fff">Note d’évolution (suite du dossier)<textarea name="notes" rows="2" style="background:var(--nav2);border-color:#2A6560;color:#fff">${esc(p.notes)}</textarea></label><div class="actions" style="margin-top:8px"><button class="btn sm">Enregistrer la note</button></div></form>
    </div>
    <div class="card"><h2>Documents</h2>${docs.length ? `<div class="scroll"><table class="t"><thead><tr><th>Date</th><th>Document</th><th></th></tr></thead><tbody>${docs.map((d) => `<tr class="click" data-href="#/${d._k === 'certif' ? 'certif' : d._k}/${d.id}"><td>${fmtDate(d.date)}</td><td>${d._k === 'ordo' ? 'Ordonnance' : d._k === 'bilan' ? 'Demande d’examens' : esc(d.title || 'Certificat') + ' · ' + esc(d.num || '')}</td><td><a href="#/${d._k === 'certif' ? 'certif' : d._k}/${d.id}">Ouvrir</a></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Aucun document.</div>'}</div>`}`;
  const f = $('#pf');
  f.dob.oninput = () => { $('#ageBox').textContent = ageOf(f.dob.value) || '—'; };
  $('#pSoc').onchange = (e) => { $('#pPoste').innerHTML = posteOptions(e.target.value, ''); };
  $('#pPoste').onchange = (e) => { const po = posteOf($('#pSoc').value, e.target.value); if (po && !f.profession.value) f.profession.value = po.nom; };
  f.onsubmit = async (e) => {
    e.preventDefault();
    const v = readForm(f);
    const data = Object.assign({}, p, v);
    if (isNew) data.num = Data.nextNum('patient', 'P-');
    await Data.save('patient', data);
    toast(isNew ? 'Dossier créé' : 'État civil enregistré');
    if (isNew) location.hash = '#/consult/new?p=' + data.id; else render();
  };
  if (!isNew) {
    $('#nf').onsubmit = async (e) => { e.preventDefault(); p.notes = e.target.notes.value.trim(); await Data.save('patient', p); toast('Note enregistrée'); };
    $$('.timeline .it').forEach((d) => d.onclick = () => { location.hash = d.dataset.go; });
    $('#delP').onclick = async () => {
      if (!confirm(`Supprimer le dossier de ${fullName(p)} et toutes ses consultations ? Cette action est définitive.`)) return;
      for (const c of cs) await Data.remove(c.id);
      for (const d of docs) await Data.remove(d.id);
      await Data.remove(p.id); toast('Dossier supprimé'); location.hash = '#/patients';
    };
  }
};

/* ---------- Consultation */
ROUTES.consult = (m, r) => {
  const isNew = r.id === 'new';
  const c = isNew ? { patientId: r.q.get('p'), date: todayISO(), const: {}, exam: {}, expositions: [] } : Data.get(r.id);
  if (!c) { m.innerHTML = '<div class="empty">Consultation introuvable.</div>'; return; }
  const p = Data.get(c.patientId);
  if (!p) { m.innerHTML = '<div class="empty">Patient introuvable. <a href="#/patients">Retour</a></div>'; return; }
  const a = isNew ? (p.ant || {}) : (c.ant || p.ant || {});
  const g = a.gyneco || {};
  const isMT = !!(c.mt || r.q.get('mt'));
  const ptr = p.trav || {};
  if (isNew && isMT) {
    const po = posteOf(ptr.societeId, ptr.posteId); const so = Data.get(ptr.societeId);
    Object.assign(c, { mt: true, visiteType: visitesOf(p.id).length ? 'Visite périodique' : "Visite d'embauche", societeId: ptr.societeId || '', posteId: ptr.posteId || '', expositions: [...((po && po.expositions) || [])], lieu: so ? 'Infirmerie ' + so.nom : '' });
    c.motif = c.visiteType;
  }
  let nextTouched = !!c.prochaine;
  let expos = [...(c.expositions || [])];
  const linked = Data.list('ordo').concat(Data.list('bilan'), Data.list('certif')).filter((d) => d.consultId === c.id);
  m.innerHTML = `<div class="page-head"><div><div class="crumb"><a href="#/patient/${p.id}">${esc(fullName(p))}</a> / ${isNew ? 'Nouvelle consultation' : 'Consultation du ' + fmtDate(c.date)}</div>
      <h1>${isMT ? 'Visite médicale du travail' : isNew ? 'Nouvelle consultation' : 'Consultation'}</h1><div class="muted small">${esc([ageOf(p.dob, c.date), p.sexe, p.profession, p.num].filter(Boolean).join(' · '))}</div></div></div>
    <form id="cf">
    ${isMT ? `<div class="card" style="border:2px solid var(--brand)"><h2>Visite médicale du travail</h2>
      <div class="tabs" id="vtype">${VTYPES.map((t) => `<button type="button" data-t="${esc(t)}" class="${t === c.visiteType ? 'on' : ''}">${esc(t)}</button>`).join('')}</div><input type="hidden" name="visiteType" value="${esc(c.visiteType)}">
      <div class="grid lg"><label class="f">Société<select name="societeId" id="mtSoc">${societeOptions(c.societeId)}</select></label><label class="f">Poste<select name="posteId" id="mtPoste">${posteOptions(c.societeId, c.posteId)}</select></label></div>
      <p class="small muted" style="margin-bottom:0">Les expositions du poste sont reprises automatiquement dans la partie 3.</p></div>` : ''}
    <div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">1. Consultation du jour</h2></div>
      <div class="grid" style="margin-top:12px">${F('Date', 'date', c.date, 'type="date" required')}${FS('Lieu de consultation', 'lieu', c.lieu || p.lieu, [...new Set([...lieux(), c.lieu || p.lieu].filter(Boolean))])}</div>
      <div style="display:flex;flex-direction:column;gap:12px;margin-top:12px">${F('Motif de consultation', 'motif', c.motif)}${FT('Histoire de la maladie', 'hdm', c.hdm, 4)}</div></div>

    <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0">2. Antécédents</h2><span class="pill ok">Repris automatiquement pour les prochaines consultations</span></div>
      <div class="grid lg">${FT('Médicaux', 'ant.medicaux', a.medicaux, 3)}${FT('Chirurgicaux', 'ant.chirurgicaux', a.chirurgicaux, 3)}${FT('Familiaux', 'ant.familiaux', a.familiaux, 3)}<label class="f alert">Allergies<input name="ant.allergies" value="${esc(a.allergies)}" placeholder="Aucune connue"></label></div>
      ${p.sexe === 'Masculin' ? '' : `<fieldset class="box" style="margin-top:12px"><legend>Gynéco-obstétricaux</legend><div class="grid sm">${F('Gestité', 'ant.gyneco.g', g.g)}${F('Parité', 'ant.gyneco.p', g.p)}${F('Enfants vivants', 'ant.gyneco.ev', g.ev)}${F('Avortements', 'ant.gyneco.av', g.av)}${F('DDR', 'ant.gyneco.ddr', g.ddr, 'type="date"')}${FS('Contraception', 'ant.gyneco.contra', g.contra, ['', 'Aucune', 'Pilule', 'Implant', 'DIU', 'Injectable', 'Préservatif', 'Autre'])}</div></fieldset>`}
      <fieldset class="box" style="margin-top:12px"><legend>Habitudes et mode de vie</legend><div class="row" style="gap:6px 20px">${HABITS.map((h) => CB(h, 'ant.habitudes[]', h, (a.habitudes || []).includes(h))).join('')}</div>
        <input class="in" name="ant.habitudesNote" value="${esc(a.habitudesNote)}" placeholder="Précisions : paquets-années, consommation…" style="margin-top:8px"></fieldset></div>

    <div class="card"><h2>3. Expositions</h2>
      <div class="row"><label class="f" style="flex:1 1 220px">Choisir une exposition<select id="exSel"><option value="">—</option>${EXPOS.map((x) => `<option>${esc(x)}</option>`).join('')}<option value="__autre">Autres…</option></select></label>
        <label class="f" style="flex:1 1 220px">Autre : préciser<input id="exAutre" placeholder="Ex. amiante, ciment…"></label><button type="button" class="btn" id="exAdd">Ajouter</button></div>
      <div class="chips" id="exChips" style="margin-top:12px"></div></div>

    <div class="card"><h2>4. Examen physique</h2>
      <div class="grid sm">${F('TA (mmHg)', 'const.ta', c.const.ta, 'placeholder="120/80"')}${F('Pouls (bpm)', 'const.pouls', c.const.pouls, 'inputmode="numeric"')}${F('T° (°C)', 'const.temp', c.const.temp, 'inputmode="decimal"')}${F('FR (/min)', 'const.fr', c.const.fr, 'inputmode="numeric"')}${F('SpO2 (%)', 'const.spo2', c.const.spo2, 'inputmode="numeric"')}${F('Poids (kg)', 'const.poids', c.const.poids, 'inputmode="decimal"')}${F('Taille (cm)', 'const.taille', c.const.taille, 'inputmode="decimal"')}
        <div style="display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:600">IMC (auto)<div class="in" id="imc" style="background:var(--bg);display:flex;align-items:center">—</div></div>${F('Glycémie (g/L)', 'const.glyc', c.const.glyc, 'inputmode="decimal"')}</div>
      <div style="margin-top:12px">${F('Examen général', 'examGeneral', c.examGeneral)}</div>
      <div class="grid lg" style="margin-top:12px">${FT('Cardio-vasculaire', 'exam.cardio', c.exam.cardio)}${FT('Pleuro-pulmonaire', 'exam.pulmo', c.exam.pulmo)}${FT('Abdominal', 'exam.abdo', c.exam.abdo)}${FT('Neurologique', 'exam.neuro', c.exam.neuro)}${FT('ORL / Ophtalmologique', 'exam.orl', c.exam.orl)}${FT('Autres appareils', 'exam.autres', c.exam.autres)}</div></div>

    <div class="card"><h2>5. Conclusion</h2>
      ${FT('Résumé syndromique', 'resume', c.resume, 2)}
      <div class="grid lg" style="margin-top:12px"><label class="f">Diagnostic retenu (compté dans les statistiques)<input name="diagnostic" list="diags" value="${esc(c.diagnostic)}" placeholder="Choisir ou écrire"></label>${F('Diagnostics associés', 'diagAssocies', c.diagAssocies)}</div>
      <datalist id="diags">${[...new Set([...DIAGS, ...Data.list('consult').map((x) => x.diagnostic).filter(Boolean)])].map((d) => `<option value="${esc(d)}">`).join('')}</datalist></div>

    ${isMT ? `<div class="card" style="border:2px solid var(--brand)"><h2>Avis d’aptitude au poste</h2>
      <div class="grid">${APTS.map((x) => `<label class="chk" style="border:1px solid var(--line2);border-radius:10px;padding:8px 12px"><input type="radio" name="aptitude" value="${esc(x)}" ${c.aptitude === x ? 'checked' : ''}>${esc(x)}</label>`).join('')}</div>
      <div class="grid lg" style="margin-top:12px">${FT('Restrictions et recommandations à l’employeur', 'restrictions', c.restrictions, 3)}<div style="display:flex;flex-direction:column;gap:6px">${F('Prochaine visite', 'prochaine', c.prochaine, 'type="date" id="nextV"')}<span class="small muted" id="nextHint"></span></div></div></div>` : ''}
    <div class="card"><h2>6. Conduite à tenir</h2>
      <div class="grid lg">${FT('Bilan demandé', 'bilanTxt', c.bilanTxt, 3, 'placeholder="Examens demandés (le bouton « Bilan » permet de les cocher et d’imprimer la demande)"')}${FT('Traitement (un médicament par ligne : médicament : posologie)', 'traitement', c.traitement, 3)}</div>
      <div class="grid lg" style="margin-top:12px">${F('Conseils et éducation', 'conseils', c.conseils)}${F('Prochain rendez-vous', 'rdv', c.rdv, 'type="date"')}${F('Orientation / référence', 'orientation', c.orientation, 'placeholder="Cardiologue, hôpital…"')}</div>
      ${linked.length ? `<div style="margin-top:14px" class="small muted">Documents liés : ${linked.map((d) => `<a href="#/${d.lignes ? 'ordo' : d.examens ? 'bilan' : 'certif'}/${d.id}">${d.lignes ? 'Ordonnance' : d.examens ? 'Demande d’examens' : esc(d.title || 'Certificat')}</a>`).join(' · ')}</div>` : ''}
      <div class="actions" style="margin-top:16px">${isNew ? '' : '<button type="button" class="btn danger" id="delC">Supprimer</button>'}
        ${isMT ? '<button type="button" class="btn" data-after="apt">Enregistrer + fiche d’aptitude</button>' : ''}<button type="button" class="btn" data-after="bilan">Enregistrer + bilan</button><button type="button" class="btn" data-after="certif">Enregistrer + certificat</button><button type="button" class="btn" data-after="ordo">Enregistrer + ordonnance</button><button class="btn pri">Enregistrer la consultation</button></div></div>
    </form>`;
  const f = $('#cf');
  const drawEx = () => { $('#exChips').innerHTML = expos.length ? expos.map((x, i) => `<span class="chip">${esc(x)}<button type="button" data-i="${i}" aria-label="Retirer ${esc(x)}">×</button></span>`).join('') : '<span class="muted small">Aucune exposition notée</span>'; };
  drawEx();
  $('#exAdd').onclick = () => { let v = $('#exSel').value; if (v === '__autre' || !v) v = $('#exAutre').value.trim(); if (v && !expos.includes(v)) expos.push(v); $('#exSel').value = ''; $('#exAutre').value = ''; drawEx(); };
  $('#exChips').onclick = (e) => { const b = e.target.closest('button'); if (b) { expos.splice(+b.dataset.i, 1); drawEx(); } };
  const imc = () => { const w = parseFloat(String(f['const.poids'].value).replace(',', '.')), h = parseFloat(String(f['const.taille'].value).replace(',', '.')) / 100; $('#imc').textContent = w && h ? (w / (h * h)).toFixed(1).replace('.', ',') : '—'; };
  f['const.poids'].oninput = imc; f['const.taille'].oninput = imc; imc();
  if (isMT) {
    const calcNext = () => {
      const po = posteOf(f.societeId.value, f.posteId.value);
      const per = po ? Number(po.periodicite || 12) : 12;
      const auto = /embauche|périodique/i.test(f.visiteType.value) ? addMonths(f.date.value, per) : '';
      $('#nextHint').textContent = auto ? `Calculée : ${po ? 'poste ' + po.nom + ', ' : ''}visite tous les ${per} mois` : 'À fixer selon la situation';
      if (!nextTouched && auto) f.prochaine.value = auto;
    };
    $('#vtype').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; f.visiteType.value = b.dataset.t; $$('#vtype button').forEach((x) => x.classList.toggle('on', x === b)); if (!f.motif.value || VTYPES.includes(f.motif.value)) f.motif.value = b.dataset.t; calcNext(); };
    $('#mtSoc').onchange = (e) => { $('#mtPoste').innerHTML = posteOptions(e.target.value, ''); calcNext(); };
    $('#mtPoste').onchange = () => { const po = posteOf(f.societeId.value, f.posteId.value); if (po) { for (const x of po.expositions || []) if (!expos.includes(x)) expos.push(x); drawEx(); } calcNext(); };
    f.date.addEventListener('change', calcNext);
    f.prochaine.oninput = () => { nextTouched = true; };
    calcNext();
  }
  const save = async (after) => {
    if (!f.reportValidity()) return;
    const v = readForm(f);
    const ant = v.ant; delete v.ant;
    const w = parseFloat(String(v.const.poids).replace(',', '.')), h = parseFloat(String(v.const.taille).replace(',', '.')) / 100;
    v.const.imc = w && h ? +(w / (h * h)).toFixed(1) : '';
    const data = Object.assign({}, c, v, { expositions: expos, ant, patientId: p.id });
    await Data.save('consult', data);
    if (isMT) { data.mt = true; p.trav = Object.assign({}, p.trav, { societeId: v.societeId || (p.trav || {}).societeId, posteId: v.posteId || (p.trav || {}).posteId }); }
    p.ant = ant; if (v.lieu && !isMT) p.lieu = v.lieu;
    await Data.save('patient', p);
    toast(isMT ? 'Visite enregistrée' : 'Consultation enregistrée');
    if (after === 'apt') { if (!data.aptitude) toast('Pensez à cocher l’avis d’aptitude'); printSheet(aptSheet(data)); after = ''; }
    location.hash = after === 'ordo' ? `#/ordo/new?p=${p.id}&c=${data.id}` : after === 'bilan' ? `#/bilan/new?p=${p.id}&c=${data.id}` : after === 'certif' ? `#/certifs?p=${p.id}&c=${data.id}` : '#/patient/' + p.id;
  };
  f.onsubmit = (e) => { e.preventDefault(); save(); };
  $$('[data-after]', f).forEach((b) => b.onclick = () => save(b.dataset.after));
  const del = $('#delC'); if (del) del.onclick = async () => { if (confirm('Supprimer cette consultation ?')) { await Data.remove(c.id); toast('Consultation supprimée'); location.hash = '#/patient/' + p.id; } };
};

/* ---------- Ordonnance */
function ordoSheet(o) {
  const p = Data.get(o.patientId);
  const who = [`Nom et prénom : <b>${esc(fullName(p))}</b>`, p && p.dob ? `Âge : <b>${esc(ageOf(p.dob, o.date))}</b>` : '', o.enfant && o.poids ? `Poids : <b>${esc(o.poids)} kg</b>` : ''].filter(Boolean).join('&nbsp;&nbsp;&nbsp; ');
  const lines = (o.lignes || []).filter((l) => l.med);
  return `<div class="sheet">${sheetHead(o.date)}<div class="ttl">ORDONNANCE MÉDICALE</div><div>${who}</div>
    <ol>${lines.map((l) => `<li><b>${esc(l.med)}</b>${l.qte ? ', ' + esc(l.qte) : ''}${l.poso ? `<br><span style="color:#444">${esc(l.poso)}</span>` : ''}</li>`).join('') || '<li class="muted">…</li>'}</ol>
    ${o.note ? `<div class="body" style="margin-top:6px">${esc(o.note)}</div>` : ''}${sheetSig()}</div>`;
}
ROUTES.ordo = (m, r) => {
  const isNew = !r.id || r.id === 'new';
  let o = isNew ? { patientId: r.q.get('p') || '', consultId: r.q.get('c') || '', date: todayISO(), lignes: [] } : Data.get(r.id);
  if (!o) { m.innerHTML = '<div class="empty">Ordonnance introuvable.</div>'; return; }
  if (isNew && o.consultId) {
    const c = Data.get(o.consultId);
    if (c && c.traitement) o.lignes = c.traitement.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.search(/\s*[:–-]\s/); return i > 0 ? { med: l.slice(0, i).trim(), poso: l.slice(i).replace(/^\s*[:–-]\s*/, '') } : { med: l, poso: '' }; });
    if (c && c.const && c.const.poids) o.poids = c.const.poids;
  }
  if (isNew && o.patientId) { const p = Data.get(o.patientId); const ag = p && p.dob ? parseInt(ageOf(p.dob)) : 99; if (p && p.dob && (/mois/.test(ageOf(p.dob)) || ag < 15)) o.enfant = true; }
  if (!o.lignes.length) o.lignes.push({ med: '', poso: '' });
  const meds = [...new Set(Data.list('ordo').flatMap((x) => (x.lignes || []).map((l) => l.med)).filter(Boolean))];
  const recent = Data.list('ordo').sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 15);
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Médecine générale</div><h1>${isNew ? 'Nouvelle ordonnance' : 'Ordonnance du ' + fmtDate(o.date)}</h1></div></div>
    <div class="row" style="align-items:flex-start;gap:20px">
      <form class="card" id="of" style="flex:1 1 320px;margin:0">
        <div style="display:flex;flex-direction:column;gap:12px">
          <label class="f">Patient<select name="patientId" required>${patientOptions(o.patientId)}</select></label>
          <div class="row">${F('Date', 'date', o.date, 'type="date"')}<label class="chk" style="min-height:42px"><input type="checkbox" name="enfant" ${o.enfant ? 'checked' : ''}>Enfant</label>${F('Poids (kg)', 'poids', o.poids, 'inputmode="decimal" style="max-width:110px"')}</div>
          <div><div style="font-size:13px;font-weight:600;margin-bottom:6px">Médicaments</div><div id="lines" style="display:flex;flex-direction:column;gap:10px"></div>
            <button type="button" class="btn sm" id="addL" style="margin-top:10px">+ Ajouter un médicament</button></div>
          ${FT('Mention complémentaire (facultatif)', 'note', o.note, 2)}
          <datalist id="meds">${meds.map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
          <div class="actions">${isNew ? '' : '<button type="button" class="btn danger" id="delO">Supprimer</button>'}<button type="button" class="btn" id="saveO">Enregistrer</button><button class="btn pri">Enregistrer et imprimer</button></div>
          <div class="small muted">En-tête, cachet et signature se règlent dans <a href="#/reglages">Réglages</a>.</div>
        </div>
      </form>
      <div class="preview-wrap" style="flex:1.3 1 380px"><div id="prev"></div></div>
    </div>
    ${recent.length ? `<div class="card" style="margin-top:20px"><h2>Ordonnances récentes</h2><div class="scroll"><table class="t"><tbody>${recent.map((x) => `<tr class="click" data-href="#/ordo/${x.id}"><td>${fmtDate(x.date)}</td><td><b>${esc(fullName(Data.get(x.patientId)))}</b></td><td class="muted">${esc((x.lignes || []).map((l) => l.med).filter(Boolean).join(', '))}</td></tr>`).join('')}</tbody></table></div></div>` : ''}`;
  const f = $('#of');
  const drawLines = () => {
    $('#lines').innerHTML = o.lignes.map((l, i) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 34px;gap:6px;padding:10px;border-radius:10px;background:var(--bg)">
      <div style="display:flex;flex-direction:column;gap:6px"><input class="in" list="meds" data-i="${i}" data-k="med" value="${esc(l.med)}" placeholder="Médicament et dosage" aria-label="Médicament"><div style="display:grid;grid-template-columns:minmax(0,1fr) 120px;gap:6px"><input class="in" data-i="${i}" data-k="poso" value="${esc(l.poso)}" placeholder="Posologie et durée" aria-label="Posologie"><input class="in" data-i="${i}" data-k="qte" value="${esc(l.qte)}" placeholder="Quantité" aria-label="Quantité"></div></div>
      <button type="button" class="btn sm ghost" data-rm="${i}" aria-label="Retirer" style="padding:0;color:var(--bad)">×</button></div>`).join('');
  };
  const sync = () => { Object.assign(o, readForm(f)); o.lignes.forEach((l) => { delete l._; }); $('#prev').innerHTML = ordoSheet(o); };
  drawLines(); sync();
  $('#lines').oninput = (e) => { const el = e.target; if (el.dataset.i) { o.lignes[+el.dataset.i][el.dataset.k] = el.value; sync(); } };
  $('#lines').onclick = (e) => { const b = e.target.closest('[data-rm]'); if (b) { o.lignes.splice(+b.dataset.rm, 1); if (!o.lignes.length) o.lignes.push({ med: '', poso: '' }); drawLines(); sync(); } };
  $('#addL').onclick = () => { o.lignes.push({ med: '', poso: '' }); drawLines(); $(`#lines input[data-i="${o.lignes.length - 1}"]`).focus(); };
  f.oninput = (e) => { if (!e.target.dataset.i) sync(); };
  f.onchange = (e) => { if (e.target.name === 'patientId') sync(); };
  const save = async (print) => {
    sync();
    if (!o.patientId) { toast('Choisissez le patient'); return; }
    o.lignes = o.lignes.filter((l) => l.med && l.med.trim());
    if (!o.lignes.length) { toast('Ajoutez au moins un médicament'); o.lignes.push({ med: '', poso: '' }); drawLines(); return; }
    await Data.save('ordo', o);
    toast('Ordonnance enregistrée');
    if (print) printSheet(ordoSheet(o));
    if (isNew) history.replaceState(null, '', '#/ordo/' + o.id);
  };
  f.onsubmit = (e) => { e.preventDefault(); save(true); };
  $('#saveO').onclick = () => save(false);
  const del = $('#delO'); if (del) del.onclick = async () => { if (confirm('Supprimer cette ordonnance ?')) { await Data.remove(o.id); location.hash = '#/patient/' + o.patientId; } };
};

/* ---------- Certificats */
function fillCert(tpl, v) {
  const p = Data.get(v.patientId) || {};
  const s = Data.settings();
  const map = { medecin: 'Docteur ' + String(s.medecin || '').replace(/^Dr\.?\s*/i, ''), civ: civ(p), patient: fullName(p), naissance: fmtDate(p.dob) || '[date de naissance]', age: ageOf(p.dob, v.date), profession: p.profession || '', date: fmtDate(v.date), jours: v.jours || '[nombre]', du: fmtDate(v.du) || '[date]', au: fmtDate(v.au) || '[date]', objet: v.objet || '[à préciser]', constat: v.constat || '[à préciser]', ville: s.ville || '' };
  return String(tpl || '').replace(/\{(\w+)\}/g, (all, k) => (k in map ? map[k] : all));
}
function certSheet(c) {
  return `<div class="sheet">${sheetHead(c.date, c.num ? 'N° ' + esc(c.num) : '')}<div class="ttl">${esc(String(c.title || 'Certificat médical').toUpperCase())}</div><div class="body">${esc(c.body)}</div>${sheetSig()}</div>`;
}
ROUTES.certif = (m, r) => ROUTES.certifs(m, r);
ROUTES.certifs = (m, r) => {
  const models = () => Data.list('certmodel').sort((a, b) => (a.created || 0) - (b.created || 0));
  const editing = r.name === 'certif' && r.id ? Data.get(r.id) : null;
  let tab = r.q.get('tab') || 'new';
  if (editing) tab = 'new';
  const ms = models();
  let c = editing ? { ...editing } : { patientId: r.q.get('p') || '', consultId: r.q.get('c') || '', date: todayISO(), modelId: (ms[0] || {}).id, du: todayISO() };
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Médecine générale</div><h1>${editing ? esc(editing.title) + ' · ' + esc(editing.num) : 'Certificats'}</h1></div></div>
    <div class="tabs" id="ctabs">${[['new', editing ? 'Certificat' : 'Nouveau certificat'], ['reg', 'Registre'], ['mod', 'Modèles']].map(([k, l]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div><div id="cbody"></div>`;
  const body = $('#cbody');
  const drawNew = () => {
    body.innerHTML = `<div class="row" style="align-items:flex-start;gap:20px">
      <form class="card" id="cf" style="flex:1 1 320px;margin:0"><div style="display:flex;flex-direction:column;gap:12px">
        ${editing ? `<div class="pill ok" style="align-self:flex-start">${esc(editing.num)} · délivré le ${fmtDate(editing.date)}</div>` : `<label class="f">Modèle<select name="modelId">${ms.map((x) => `<option value="${x.id}" ${x.id === c.modelId ? 'selected' : ''}>${esc(x.title)}</option>`).join('')}</select></label>`}
        <label class="f">Patient<select name="patientId" required>${patientOptions(c.patientId)}</select></label>
        ${F('Date du certificat', 'date', c.date, 'type="date"')}
        ${editing ? '' : `<div class="grid sm">${F('Nombre de jours', 'jours', c.jours, 'inputmode="numeric"')}${F('Du', 'du', c.du, 'type="date"')}${F('Au', 'au', c.au, 'type="date"')}</div>
        ${F('Objet / motif (sport, emploi, agression…)', 'objet', c.objet)}${FT('Constatations', 'constat', c.constat, 2)}`}
        ${FT('Texte du certificat (modifiable avant impression)', 'body', c.body, 9)}
        <div class="actions">${editing ? '<button type="button" class="btn danger" id="delCe">Supprimer</button>' : '<button type="button" class="btn" id="regen">Régénérer le texte</button>'}<button class="btn pri">${editing ? 'Enregistrer et réimprimer' : 'Enregistrer et imprimer'}</button></div>
      </div></form>
      <div class="preview-wrap" style="flex:1.3 1 380px"><div id="prev"></div></div></div>`;
    const f = $('#cf');
    const model = () => Data.get(f.modelId ? f.modelId.value : c.modelId) || {};
    const gen = () => { const v = readForm(f); f.body.value = fillCert(model().body, v); };
    const prev = () => { const v = readForm(f); $('#prev').innerHTML = certSheet({ ...c, ...v, title: editing ? c.title : model().title, num: editing ? c.num : Data.nextNum('certif', 'CM-' + v.date.slice(0, 4) + '-') }); };
    if (!editing && !c.body) gen();
    prev();
    let touched = !!editing;
    f.body.oninput = () => { touched = true; prev(); };
    f.oninput = (e) => { if (e.target.name !== 'body' && !touched) gen(); prev(); };
    f.onchange = (e) => { if (e.target.name === 'modelId' || e.target.name === 'patientId') { if (!touched || e.target.name === 'modelId') { touched = false; gen(); } prev(); } };
    const rg = $('#regen'); if (rg) rg.onclick = () => { touched = false; gen(); prev(); };
    f.onsubmit = async (e) => {
      e.preventDefault();
      const v = readForm(f);
      if (!v.patientId) { toast('Choisissez le patient'); return; }
      const data = editing ? Object.assign(c, v) : { ...v, consultId: c.consultId, title: model().title, num: Data.nextNum('certif', 'CM-' + v.date.slice(0, 4) + '-') };
      await Data.save('certif', data);
      toast('Certificat ' + data.num + ' enregistré');
      printSheet(certSheet(data));
      if (!editing) history.replaceState(null, '', '#/certif/' + data.id);
    };
    const dl = $('#delCe'); if (dl) dl.onclick = async () => { if (confirm('Supprimer ce certificat du registre ?')) { await Data.remove(c.id); location.hash = '#/certifs?tab=reg'; } };
  };
  const drawReg = () => {
    const list = Data.list('certif').sort((a, b) => (b.date || '').localeCompare(a.date || '') || String(b.num).localeCompare(String(a.num)));
    body.innerHTML = `<div class="card">${list.length ? `<div class="scroll"><table class="t"><thead><tr><th>N°</th><th>Date</th><th>Patient</th><th>Type</th></tr></thead><tbody>${list.map((x) => `<tr class="click" data-href="#/certif/${x.id}"><td><b>${esc(x.num)}</b></td><td>${fmtDate(x.date)}</td><td>${esc(fullName(Data.get(x.patientId)))}</td><td>${esc(x.title)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Aucun certificat délivré.</div>'}</div>`;
  };
  const drawMod = () => {
    body.innerHTML = `<div class="card"><p class="muted small" style="margin-top:0">Dans le texte, ces mots entre accolades sont remplacés automatiquement : {medecin} {civ} {patient} {naissance} {age} {profession} {date} {jours} {du} {au} {objet} {constat} {ville}</p>
      <div id="mlist" style="display:flex;flex-direction:column;gap:14px"></div><div class="actions" style="margin-top:14px"><button class="btn pri" id="addM">+ Nouveau modèle</button></div></div>`;
    const draw = () => {
      $('#mlist').innerHTML = models().map((x) => `<form class="box" data-id="${x.id}" style="border:1px solid var(--line);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px">${F('Titre', 'title', x.title)}${FT('Texte', 'body', x.body, 6)}<div class="actions"><button type="button" class="btn sm danger" data-del="${x.id}">Supprimer</button><button class="btn sm pri">Enregistrer</button></div></form>`).join('');
      $$('#mlist form').forEach((fm) => {
        fm.onsubmit = async (e) => { e.preventDefault(); const x = Data.get(fm.dataset.id); Object.assign(x, readForm(fm)); await Data.save('certmodel', x); toast('Modèle enregistré'); };
      });
      $$('[data-del]').forEach((b) => b.onclick = async () => { if (confirm('Supprimer ce modèle ?')) { await Data.remove(b.dataset.del); draw(); } });
    };
    draw();
    $('#addM').onclick = async () => { await Data.save('certmodel', { title: 'Nouveau certificat', body: 'Je soussigné(e), {medecin}, certifie avoir examiné ce jour {civ} {patient}, né(e) le {naissance}.\n\n…\n\nCertificat établi pour servir et valoir ce que de droit.' }); draw(); };
  };
  const show = (t) => { tab = t; $$('#ctabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t)); ({ new: drawNew, reg: drawReg, mod: drawMod }[t])(); };
  $('#ctabs').onclick = (e) => { const b = e.target.closest('button'); if (b) { if (editing && b.dataset.t === 'new') return show('new'); if (b.dataset.t === 'new' && r.name === 'certif') { location.hash = '#/certifs'; return; } show(b.dataset.t); } };
  show(tab);
};

/* ---------- Bilans */
function bilanSheet(b) {
  const p = Data.get(b.patientId);
  const groups = EXAMS.map(([t, gs]) => [t, gs.map(([n, items]) => [n, items.filter((x) => (b.examens || []).includes(x))]).filter(([, it]) => it.length)]).filter(([, gs]) => gs.length);
  return `<div class="sheet">${sheetHead(b.date)}<div class="ttl">DEMANDE D’EXAMENS</div>
    <div>Nom et prénom : <b>${esc(fullName(p))}</b>${p && p.dob ? `&nbsp;&nbsp;&nbsp; Âge : <b>${esc(ageOf(p.dob, b.date))}</b>` : ''}${p && p.sexe ? `&nbsp;&nbsp;&nbsp; Sexe : <b>${esc(p.sexe)}</b>` : ''}</div>
    ${b.renseignements ? `<div>Renseignements cliniques : ${esc(b.renseignements)}</div>` : ''}
    ${groups.map(([t, gs]) => `<div><b style="color:var(--brand-dk)">${esc(t)}</b><div class="ex" style="margin-top:6px">${gs.map(([n, it]) => `<div><u>${esc(n)}</u> : ${it.map(esc).join(', ')}</div>`).join('')}</div></div>`).join('')}
    ${(b.autres || '').trim() ? `<div><b style="color:var(--brand-dk)">Autres examens</b><div class="body">${esc(b.autres)}</div></div>` : ''}
    ${sheetSig()}</div>`;
}
ROUTES.bilan = (m, r) => {
  const isNew = !r.id || r.id === 'new';
  const b = isNew ? { patientId: r.q.get('p') || '', consultId: r.q.get('c') || '', date: todayISO(), examens: [] } : Data.get(r.id);
  if (!b) { m.innerHTML = '<div class="empty">Demande introuvable.</div>'; return; }
  if (isNew && b.consultId) { const c = Data.get(b.consultId); if (c) b.renseignements = c.resume || c.diagnostic || c.motif || ''; }
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Examens complémentaires</div><h1>${isNew ? 'Bilan' : 'Demande d’examens du ' + fmtDate(b.date)}</h1></div></div>
    <form id="bf"><div class="card"><div class="grid lg"><label class="f">Patient<select name="patientId" required>${patientOptions(b.patientId)}</select></label>${F('Date', 'date', b.date, 'type="date"')}</div>
      <div style="margin-top:12px">${F('Renseignements cliniques', 'renseignements', b.renseignements)}</div></div>
    ${EXAMS.map(([t, gs]) => `<div class="card"><h2 style="color:var(--brand-dk)">${esc(t)}</h2><div class="grid lg">${gs.map(([n, items]) => `<fieldset class="box"><legend>${esc(n)}</legend><div style="display:flex;flex-direction:column">${items.map((x) => CB(x, 'examens[]', x, (b.examens || []).includes(x))).join('')}</div></fieldset>`).join('')}</div></div>`).join('')}
    <div class="card">${FT('Autres examens (un par ligne)', 'autres', b.autres, 3)}
      <div class="actions" style="margin-top:14px">${isNew ? '' : '<button type="button" class="btn danger" id="delB">Supprimer</button>'}<button type="button" class="btn" id="saveB">Enregistrer</button><button class="btn pri">Enregistrer et imprimer la demande</button></div></div></form>`;
  const f = $('#bf');
  const save = async (print) => {
    const v = readForm(f);
    if (!v.patientId) { toast('Choisissez le patient'); return; }
    Object.assign(b, v, { examens: v.examens || [] });
    if (!b.examens.length && !(b.autres || '').trim()) { toast('Cochez au moins un examen'); return; }
    await Data.save('bilan', b);
    if (b.consultId) { const c = Data.get(b.consultId); if (c) { c.bilanTxt = [...b.examens, ...(b.autres || '').split('\n').filter(Boolean)].join(', '); await Data.save('consult', c); } }
    toast('Demande enregistrée');
    if (print) printSheet(bilanSheet(b));
    if (isNew) history.replaceState(null, '', '#/bilan/' + b.id);
  };
  f.onsubmit = (e) => { e.preventDefault(); save(true); };
  $('#saveB').onclick = () => save(false);
  const d = $('#delB'); if (d) d.onclick = async () => { if (confirm('Supprimer cette demande ?')) { await Data.remove(b.id); location.hash = '#/patient/' + b.patientId; } };
};

/* ---------- Réglages */
function resizeImage(file, max = 900) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/png')); URL.revokeObjectURL(img.src); };
    img.onerror = () => rej(new Error('Image illisible'));
    img.src = URL.createObjectURL(file);
  });
}
ROUTES.reglages = async (m) => {
  const s = Data.settings();
  const lb = await metaGet('lastBackup');
  const C = window.APP_CONFIG || {};
  const pend = await Data.pendingCount();
  m.innerHTML = `<div class="page-head"><div><div class="crumb">Gestion</div><h1>Réglages</h1></div></div>
    <form class="card" id="hf"><h2>En-tête des documents</h2><div class="grid">
      ${F('Nom affiché', 'medecin', s.medecin)}${F('Titre', 'titre', s.titre)}${F('Spécialité (facultatif)', 'specialite', s.specialite)}${F('N° d’ordre', 'ordre', s.ordre)}
      ${F('Adresse', 'adresse', s.adresse)}${F('Ville', 'ville', s.ville)}${F('Téléphone', 'tel', s.tel)}${F('E-mail', 'email', s.email)}</div>
      <div style="margin-top:12px">${F('Lieux de consultation (séparés par des virgules)', 'lieux', s.lieux || 'Cabinet, Domicile du patient')}</div>
      <div class="actions" style="margin-top:14px"><button class="btn pri">Enregistrer l’en-tête</button></div></form>

    <div class="card"><h2>Signature et cachet</h2>
      <div class="row" style="align-items:center;gap:20px">
        <div style="flex:1 1 260px;min-height:120px;border:1px dashed var(--line2);border-radius:12px;display:flex;align-items:center;justify-content:center;padding:10px;background:#fff">${s.cachet ? `<img src="${esc(s.cachet)}" alt="Cachet et signature" style="max-width:100%;max-height:200px">` : '<span class="muted small">Aucune image : un cadre « Signature et cachet » est imprimé à la place.</span>'}</div>
        <div style="flex:1 1 260px;display:flex;flex-direction:column;gap:10px">
          <label class="f">Photo ou scan du cachet signé (fond clair)<input type="file" id="cachetF" accept="image/*"></label>
          <label class="chk"><input type="checkbox" id="cachetClean" checked>Retirer le fond (ne garder que l’encre)</label>
          ${FS('Taille sur les documents', 'cachetTaille', s.cachetTaille || 'M', [['S', 'Petit'], ['M', 'Moyen'], ['L', 'Grand']], 'id="cachetT"')}
          <label class="chk"><input type="checkbox" id="cachetOn" ${s.cachetAfficher === false ? '' : 'checked'}>Afficher sur les ordonnances et certificats</label>
          ${s.cachet ? '<button class="btn sm danger" id="cachetDel" style="align-self:flex-start">Retirer l’image</button>' : ''}
        </div></div></div>

    <div class="card" id="syncCard"><h2>Synchronisation PC ↔ téléphone</h2>
      ${Sync.configured() ? `<p style="margin-top:0">Compte : <b>${esc(SYNC.email)}</b> · État : <b>${esc(Sync.msg)}</b>${pend ? ` · ${pend} modification(s) en attente` : ''}${Sync.lastError && Sync.state === 'err' ? `<br><span class="small" style="color:var(--bad)">${esc(Sync.lastError)}</span>` : ''}</p>
        <p class="muted small">Vos données sont chiffrées sur cet appareil avant d’être envoyées. Le serveur ne stocke que des données illisibles.</p>
        <div class="actions" style="justify-content:flex-start"><button class="btn pri" id="syncNow">Synchroniser maintenant</button><button class="btn" id="syncOut">Se déconnecter</button></div>`
      : `<p class="muted" style="margin-top:0">Activez la synchronisation pour retrouver vos données sur votre autre appareil. Créez le compte une seule fois sur ce premier appareil, puis, sur l’autre appareil, choisissez « J’utilise déjà JuniorPro ».</p>
        <form id="sf" style="display:flex;flex-direction:column;gap:12px;max-width:520px">
          <div class="${C.supabaseUrl && C.supabaseKey ? 'hidden' : ''}" style="display:flex;flex-direction:column;gap:12px">${F('Adresse du serveur (Project URL)', 'url', C.supabaseUrl || '')}${F('Clé publique (publishable key)', 'key', C.supabaseKey || '')}</div>
          ${F('E-mail', 'email', '', 'type="email" required autocomplete="username"')}${F('Mot de passe (au moins 8 caractères)', 'pass', '', 'type="password" required minlength="8" autocomplete="new-password"')}
          <div class="actions" style="justify-content:flex-start"><button class="btn pri" name="create" value="1">Créer le compte et activer</button><button class="btn" name="login" value="1">J’ai déjà un compte</button></div>
          <div class="small" id="sErr" style="color:var(--bad)"></div></form>`}
    </div>

    <div class="card"><h2>Sauvegarde</h2>
      <p class="muted" style="margin-top:0">Dernière sauvegarde : <b>${lb ? new Date(lb).toLocaleString('fr-FR') : 'jamais'}</b>. Le fichier est chiffré : il faut votre phrase secrète pour le restaurer. Rangez-le sur une clé USB ou un disque externe.</p>
      <div class="actions" style="justify-content:flex-start"><button class="btn pri" id="bkOut">Créer une sauvegarde</button><label class="btn">Importer une sauvegarde<input type="file" id="bkIn" accept=".json,application/json" class="hidden"></label></div></div>

    <div class="card"><h2>Sécurité</h2>
      <div class="row">${F('Nouveau code (4 à 6 chiffres)', 'np1', '', 'id="np1" type="password" inputmode="numeric" maxlength="6"')}${F('Retapez le code', 'np2', '', 'id="np2" type="password" inputmode="numeric" maxlength="6"')}<button class="btn" id="pinChg">Changer le code</button></div>
      <div class="row" style="margin-top:12px">${FS('Verrouillage automatique après', 'lockMin', String(s.lockMin || 15), [['5', '5 minutes'], ['15', '15 minutes'], ['30', '30 minutes'], ['60', '1 heure']], 'id="lockMin"')}</div></div>
    <p class="muted small">JuniorPro · version 1.3 (étapes 1 à 3) · fonctionne hors ligne.</p>`;
  $('#hf').onsubmit = async (e) => { e.preventDefault(); await Data.saveSettings(readForm(e.target)); toast('En-tête enregistré'); };
  $('#cachetF').onchange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try { let url = await resizeImage(file, 900); if ($('#cachetClean').checked) url = await cleanBackground(url); await Data.saveSettings({ cachet: url, cachetAfficher: true }); toast('Cachet enregistré'); render(); }
    catch (err) { toast(err.message); }
  };
  $('#cachetT').onchange = async (e) => { await Data.saveSettings({ cachetTaille: e.target.value }); toast('Taille enregistrée'); };
  $('#cachetOn').onchange = async (e) => { await Data.saveSettings({ cachetAfficher: e.target.checked }); };
  const cd = $('#cachetDel'); if (cd) cd.onclick = async () => { await Data.saveSettings({ cachet: '' }); render(); };
  $('#lockMin').onchange = async (e) => { await Data.saveSettings({ lockMin: e.target.value }); toast('Réglage enregistré'); };
  $('#pinChg').onclick = async () => {
    const a = $('#np1').value.trim(), b2 = $('#np2').value.trim();
    if (!/^\d{4,6}$/.test(a)) return toast('Le code doit contenir 4 à 6 chiffres');
    if (a !== b2) return toast('Les deux codes ne sont pas identiques');
    await Vault.changePin(a); $('#np1').value = $('#np2').value = ''; toast('Nouveau code enregistré');
  };
  $('#bkOut').onclick = async () => { const n = await Backup.exportFile(); toast(`Sauvegarde créée (${n} éléments)`); };
  $('#bkIn').onchange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try { const j = await Backup.read(file); const s2 = await Vault.info(); if (j.salt !== s2.salt) throw new Error('Cette sauvegarde vient d’un autre coffre (phrase secrète différente).'); const n = await Backup.merge(j); toast(`${n} élément(s) importé(s)`); render(); }
    catch (err) { toast(err.message, 5000); }
  };
  const sf = $('#sf');
  if (sf) sf.onsubmit = async (e) => {
    e.preventDefault();
    const create = e.submitter && e.submitter.name === 'create';
    const v = readForm(sf);
    $('#sErr').textContent = '';
    try {
      const res = await Sync.login(v.url || C.supabaseUrl, v.key || C.supabaseKey, v.email, v.pass, create);
      if (res === 'confirm') { $('#sErr').style.color = 'var(--brand-dk)'; $('#sErr').textContent = 'Compte créé. Ouvrez l’e-mail de confirmation reçu, cliquez sur le lien, puis revenez ici et cliquez sur « J’ai déjà un compte ».'; return; }
      Sync.setState('idle', 'Connexion…');
      await Sync.now(true);
      render();
    } catch (err) { $('#sErr').textContent = 'Échec : ' + err.message; }
  };
  const sn = $('#syncNow'); if (sn) sn.onclick = async () => { await Sync.now(true); render(); };
  const so = $('#syncOut'); if (so) so.onclick = async () => { if (confirm('Désactiver la synchronisation sur cet appareil ? Vos données restent sur l’appareil.')) { await Sync.logout(); render(); } };
};
function cleanBackground(dataUrl) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) {
        const r = a[i], g = a[i + 1], b = a[i + 2];
        const ink = Math.max(b - (r + g) / 2, 255 - (r + g + b) / 3 - 90);
        if (ink < 22) a[i + 3] = 0; else { a[i + 3] = Math.min(255, (ink - 22) * 5); a[i] = Math.max(0, r - 40); a[i + 1] = Math.max(0, g - 40); }
      }
      x.putImageData(d, 0, 0); res(c.toDataURL('image/png'));
    };
    img.src = dataUrl;
  });
}

/* ---------- démarrage */
(async function start() {
  try {
    if (!window.isSecureContext || !crypto.subtle) throw new Error('Ce navigateur ne permet pas le chiffrement ici. Ouvrez JuniorPro avec Chrome, Edge ou Safari récent.');
    await idbOpen();
    await Sync.init();
    showLock();
  } catch (e) {
    $('#app').innerHTML = `<div class="lock"><div class="box"><h2>JuniorPro ne peut pas démarrer</h2><p>${esc(e.message)}</p></div></div>`;
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
