/** ANGOLA PPH STUDY ANALYTICS PORTAL — v14
 * Aggregate-only Apps Script portal. Source tabs: PPH_Data, Supervisor_Data, Commodity_Data.
 */
const CFG = {
  title: 'Angola PPH | Study Analytics Portal', tz: 'Africa/Luanda',
  sheets: { pph: 'PPH_Data', supervisor: 'Supervisor_Data', commodity: 'Commodity_Data' },
  targets: [
    { province: 'Luanda', facility: 'Azancot de Menezes Hospital', target: 720 },
    { province: 'Luanda', facility: 'Maternidade Lucrecia Paím', target: 660 },
    { province: 'Luanda', facility: 'Hospital Augusto Ngangula', target: 540 },
    { province: 'Luanda', facility: 'Hospital Geral dos Cajueiros', target: 200 },
    { province: 'Luanda', facility: 'Hospital Materno-Infantil do Chimbicado', target: 100 },
    { province: 'Luanda', facility: 'Hospital Municipal de Cacuaco', target: 120 },
    { province: 'Luanda', facility: 'Centro Materno Infantil Wenji Maka', target: 100 },
    { province: 'Luanda', facility: 'Centro de Saúde de Referência Vila da Mata', target: 100 },
    { province: 'Namibe', facility: 'Hospital Provincial Materno Infantil Liepey', target: 160 },
    { province: 'Namibe', facility: 'Hospital Municipal do Tombua', target: 100 },
    { province: 'Namibe', facility: 'Centro de Saúde 5 de Abril 2', target: 100 },
    { province: 'Malanje', facility: 'Maternidade Provincial de Malanje', target: 160 },
    { province: 'Malanje', facility: 'Hospital Municipal de Malanje', target: 100 },
    { province: 'Malanje', facility: 'Centro de Saúde Materno-Infantil', target: 100 },
    { province: 'Bengo', facility: 'Hospital Provincial do Bengo', target: 140 },
    { province: 'Bengo', facility: 'Hospital Municipal do Dande', target: 100 },
    { province: 'Bengo', facility: 'Centro de Saúde do Capiri', target: 100 }
  ], supervisorTarget: 68, commodityTarget: 17, endDate: '2026-12-04'
};
// Add or remove approved Google accounts here. Keep the deployment restricted
// to signed-in users in your organization; this allowlist narrows access further.
// Access control is switched off for now (external partners). Set to true to enforce the allowlist below.
const ACCESS_CONTROL_ENABLED = false;
const ALLOWED_EMAILS = [
  'ikemka.romanus@solinagroup.com', 
  'oluwafunmilayo.raheem@solinagroup.com', 
  'peter.abu@solinagroup.com', 
  'angel.okereke@solinagroup.com', 
  'uchenna.igbokwe@solinagroup.com'
];

function doGet() {
  const email = activeEmail_();
  if (ACCESS_CONTROL_ENABLED && !isAllowedEmail_(email)) {
    return deniedPage_(email);
  }
  return HtmlService.createHtmlOutputFromFile('Index').setTitle(CFG.title).addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function deniedPage_(email) {
  let url = '';
  try { url = ScriptApp.getService().getUrl(); } catch (e) { }
  const switchUrl = 'https://accounts.google.com/AccountChooser' + (url ? '?continue=' + encodeURIComponent(url) : '');
  const who = email ? 'Signed in as <b>' + escapeHtml_(email) + '</b>' : 'We could not confirm which Google account you are using';
  const html = `<!DOCTYPE html><html><head><base target="_top"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}html,body{height:100%;margin:0}
body{display:grid;place-items:center;padding:24px;overflow:hidden;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','Inter','Segoe UI',system-ui,sans-serif;background:#12301c;-webkit-font-smoothing:antialiased}
.orb{position:fixed;border-radius:50%;filter:blur(70px);opacity:.75;animation:float 14s ease-in-out infinite alternate}
.o1{width:520px;height:520px;left:-120px;top:-140px;background:#3f8a54}
.o2{width:460px;height:460px;right:-100px;bottom:-120px;background:#2e5c34;animation-delay:-5s}
.o3{width:300px;height:300px;right:22%;top:8%;background:#79b98a;opacity:.38;animation-delay:-9s}
@keyframes float{to{transform:translate3d(46px,34px,0) scale(1.1)}}
.card{position:relative;width:min(470px,100%);padding:46px 42px 34px;text-align:center;border-radius:34px;background:linear-gradient(145deg,rgba(255,255,255,.22),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.34);-webkit-backdrop-filter:blur(30px) saturate(170%);backdrop-filter:blur(30px) saturate(170%);box-shadow:inset 0 1px 1px rgba(255,255,255,.6),inset 0 -26px 40px -26px rgba(255,255,255,.14),0 40px 90px rgba(5,25,12,.5);animation:rise .9s cubic-bezier(.16,1,.3,1) both}
@keyframes rise{from{opacity:0;transform:translateY(22px) scale(.97)}}
.lock{position:relative;width:84px;height:84px;margin:0 auto 34px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,rgba(255,255,255,.34),rgba(255,255,255,.08));border:1px solid rgba(255,255,255,.45);box-shadow:inset 0 1px 1px rgba(255,255,255,.7),0 14px 30px rgba(5,25,12,.35)}
.lock:before,.lock:after{content:"";position:absolute;inset:0;border-radius:50%;border:1px solid rgba(255,255,255,.4);animation:ping 3s ease-out infinite}.lock:after{animation-delay:1.5s}
@keyframes ping{from{transform:scale(1);opacity:.7}to{transform:scale(1.9);opacity:0}}
.lock svg{width:38px;height:38px;fill:none;stroke:#fff;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.shackle{transform-origin:70% 100%;animation:jiggle 5s ease-in-out infinite}
@keyframes jiggle{0%,86%,100%{transform:rotate(0)}90%{transform:rotate(-9deg) translateY(-1px)}94%{transform:rotate(6deg)}}
.eyebrow{font-size:10px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.7)}
h1{margin:12px 0 12px;font-size:29px;line-height:1.15;font-weight:800;letter-spacing:-.04em}
p{margin:0 auto;max-width:360px;font-size:14px;line-height:1.7;color:rgba(255,255,255,.82)}
.who{display:inline-flex;align-items:center;gap:9px;margin:24px 0 26px;padding:9px 16px;border-radius:99px;font-size:12px;color:rgba(255,255,255,.92);background:rgba(8,32,16,.34);border:1px solid rgba(255,255,255,.2)}
.who:before{content:"";width:8px;height:8px;border-radius:50%;background:#ff9a8f;box-shadow:0 0 10px #ff9a8f}
.row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.btn{display:inline-block;padding:13px 24px;border-radius:99px;font-size:13px;font-weight:700;text-decoration:none;transition:transform .35s cubic-bezier(.34,1.56,.64,1),box-shadow .3s}
.btn:hover{transform:translateY(-2px) scale(1.03)}.btn:active{transform:scale(.96)}
.primary{background:#fff;color:#1f4a2c;box-shadow:0 12px 26px rgba(5,25,12,.35)}
.ghost{color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.38)}
.foot{margin-top:30px;padding-top:18px;border-top:1px solid rgba(255,255,255,.16);font-size:11px;color:rgba(255,255,255,.6)}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style></head><body>
<div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div>
<main class="card">
  <div class="lock"><svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="3"/><path class="shackle" d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.5" r="1.1" fill="#fff"/></svg></div>
  <div class="eyebrow">Angola PPH Implementation Study</div>
  <h1>This dashboard is private</h1>
  <p>It is open to approved members of the study team. If you should have access, sign in with your work account or ask the study data team to add you.</p>
  <div class="who">${who}</div>
  <div class="row"><a class="btn primary" href="${switchUrl}">Switch account</a><a class="btn ghost" href="${url || '#'}">Try again</a></div>
  <div class="foot">Study Analytics Portal · Aggregate figures only</div>
</main></body></html>`;
  return HtmlService.createHtmlOutput(html).setTitle('Access restricted').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function activeEmail_() {
  return (Session.getActiveUser().getEmail() || '').trim().toLowerCase();
}

function isAllowedEmail_(email) {
  return !!email && ALLOWED_EMAILS.indexOf(email) !== -1;
}

function escapeHtml_(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

function getPortalData(filters) {
  const email = activeEmail_();
  if (ACCESS_CONTROL_ENABLED && !isAllowedEmail_(email)) throw new Error('Access denied. Your Google account is not authorized to view this dashboard.');
  filters = filters || {}; const ss = SpreadsheetApp.getActiveSpreadsheet();
  const p = readSheet_(ss, CFG.sheets.pph), s = readSheet_(ss, CFG.sheets.supervisor), c = readSheet_(ss, CFG.sheets.commodity);
  const pc = cols_(p.headers, {
    level: ['Health facility level (calculated code)'], transfusionGiven: ['56 - Was a transfusion given?'], totalLoss: ['34 - Total blood loss (final amount documented) (mL)'],
    province: ['3 - Province'], facility: ['1 - Health facility name'], mode: ['19 - Mode of delivery'],
    oxytocin: ['21 - Oxytocin given?'], carbetocin: ['24 - Was heat-stable carbetocin given?'], misoprostol: ['27 - Was misoprostol given?'],
    drape: ['30 - Was a calibrated drape / maternal tray used?'], pph: ['Final PPH classification (1=yes; 0=no)'], bundle: ['Were all six bundle elements documented?'],
    transfusionNeeded: ['55 - Was a transfusion needed?'], surgery: ['60 - Surgical intervention performed'],
    surgery1: ['60 - Surgical intervention performed/Tamponade balloon'], surgery2: ['60 - Surgical intervention performed/B-Lynch'], surgery3: ['60 - Surgical intervention performed/Uterine artery ligation'], surgery4: ['60 - Surgical intervention performed/Hysterectomy'],
    mother: ['62 - Mother’s outcome', "62 - Mother's outcome"], baby: ['63 - Baby’s outcome at the time of the mother’s discharge, transfer or death'], additionalBaby: ['63a - Outcome of each additional baby'], pphDeath: ['64 - If the mother died, was PPH the cause?'],
    bloodLoss: ['35 - Blood loss category'], diagnosed: ['Did the clinician diagnose PPH'], id: ['8 - National hospital number'], submission: ['_submission_time']
  });
  const sc = cols_(s.headers, {
    part: ['Which part are you starting with?'], province: ['i - Province'], provinceAlt: ['i - Province.1'], facility: ['iii - Health facility name'], facilityAlt: ['ii - Health facility name'],
    date: ['v - Date of observation'], dateAlt: ['iv - Date and time of audit'], supervisor: ["vii - Supervisor's name"], supervisorAlt: ["vi - Supervisor's name"], partBPrompt: ['Do you want to complete Part B (haemorrhage cart / supplies cabinet audit) now?'],
    score: ['Overall score - Overall score (%)'], cartClass: ['Cart audit - calculated operational classification'], cartScore: ['Cart audit - overall compliance (%)'], submission: ['_submission_time']
  });
  sc.provinceAlt = findColNth_(s.headers, 'i - Province', 2); if (sc.provinceAlt < 0) sc.provinceAlt = findExactCol_(s.headers, 'i - Province.1'); sc.facilityAlt = findExactCol_(s.headers, 'ii - Health facility name');
  const cc = cols_(c.headers, { province: ['3 - Província', '3 - Provincia', '3 - Province'], facility: ['1 - Nome da unidade sanitária', '1 - Health facility name'], submission: ['_submission_time'] });
  const province = filters.province || '', facility = filters.facility || '';
  const facilityPairs = {};
  function addFacilities(rows, pi, fi) { rows.forEach(r => { const pv = clean_(val_(r, pi)), fv = clean_(val_(r, fi)); if (pv && fv && !facilityPairs[pv + '|' + canon_(fv)]) facilityPairs[pv + '|' + canon_(fv)] = { province: pv, facility: fv }; }); }
  CFG.targets.forEach(t => { facilityPairs[t.province + '|' + canon_(t.facility)] = { province: t.province, facility: t.facility }; }); addFacilities(p.rows, pc.province, pc.facility); s.rows.forEach(r => { const pv = firstVal_(r, [sc.province, sc.provinceAlt]), fv = firstVal_(r, [sc.facility, sc.facilityAlt]); if (pv && fv && !facilityPairs[pv + '|' + canon_(fv)]) facilityPairs[pv + '|' + canon_(fv)] = { province: pv, facility: fv }; }); addFacilities(c.rows, cc.province, cc.facility);
  const allFacilities = Object.values(facilityPairs).filter(x => (!province || x.province === province) && (!facility || canon_(x.facility) === canon_(facility))).sort((a, b) => provOrder_(a.province) - provOrder_(b.province) || planIdx_(a) - planIdx_(b) || a.facility.localeCompare(b.facility));
  const pRows = p.rows.filter(r => matches_(r, pc.province, pc.facility, province, facility));
  const sRows = s.rows.filter(r => (!province || firstVal_(r, [sc.province, sc.provinceAlt]) === province) && (!facility || canon_(firstVal_(r, [sc.facility, sc.facilityAlt])) === canon_(facility)));
  const cRows = c.rows.filter(r => matches_(r, cc.province, cc.facility, province, facility));
  const targets = CFG.targets.filter(t => (!province || t.province === province) && (!facility || canon_(t.facility) === canon_(facility)));
  const targetTotal = targets.reduce((a, x) => a + x.target, 0);
  const pActualByKey = countKey_(pRows, pc.province, pc.facility), pActualTargeted = pRows.length;
  const supParts = supervisorCompletion_(sRows, sc);
  const supActualByKey = supParts.facilityCounts;
  const comLatest = latestPerFacility_(cRows, cc.province, cc.facility, cc.submission);
  const comActualByKey = countKey_(cRows, cc.province, cc.facility);
  const pFacilityRows = allFacilities.map(x => { const key = x.province + '|' + canon_(x.facility), t = CFG.targets.find(z => z.province === x.province && canon_(z.facility) === canon_(x.facility)); return { ...x, target: t ? t.target : null, records: pActualByKey[key] || 0, supervisorTarget: t ? 4 : null, supervisorCompleted: supActualByKey[key] || 0, commodityTarget: t ? 1 : null, commodityAssessments: comActualByKey[key] || 0 }; });
  const pIndicators = clinicalIndicators_(pRows, pc);
  const supAnalytics = supervisorAnalytics_(sRows, sc, supParts);
  const commodityAnalytics = commodityAnalytics_(comLatest, cc);
  const idStats = duplicateStats_(pRows, pc.id);
  const hasTarget = targets.length > 0; const toolTargets = { pph: hasTarget ? targetTotal : null, supervisor: hasTarget ? targets.length * 4 : null, commodity: hasTarget ? targets.length : null };
  const provinceForDisplay = province || (facility ? (allFacilities.find(x => canon_(x.facility) === canon_(facility)) || {}).province || '' : '');
  const provinceToolStats = provinceToolBreakdown_(pRows, sRows, cRows, pc, sc, cc, targets, supParts, comLatest, provinceForDisplay);
  return {
    updatedAt: Utilities.formatDate(new Date(), CFG.tz, 'dd MMM yyyy, HH:mm'),
    filters: { provinces: ['Luanda', 'Malanje', 'Namibe', 'Bengo'], facilities: allFacilities.map(x => x.facility).filter((v, i, a) => a.indexOf(v) === i).sort() },
    selected: { province, facility },
    overview: {
      pph: { records: pRows.length, target: toolTargets.pph, targetRecords: pActualTargeted, remaining: hasTarget ? Math.max(0, targetTotal - pActualTargeted) : null, achievement: hasTarget ? pActualTargeted / targetTotal : null, facilityCount: new Set(pRows.map(r => clean_(val_(r, pc.province)) + '|' + canon_(val_(r, pc.facility)))).size },
      supervisor: { completed: supParts.completed, target: toolTargets.supervisor, partA: supParts.partA, partB: supParts.partB, partAOnly: supParts.partAOnly, facilities: new Set(supParts.completedRows.map(r => firstVal_(r, [sc.province, sc.provinceAlt]) + '|' + canon_(firstVal_(r, [sc.facility, sc.facilityAlt])))).size },
      commodity: { assessments: cRows.length, target: toolTargets.commodity, facilities: comLatest.length },
      dataQuality: { missingIds: pRows.filter(r => !clean_(val_(r, pc.id))).length, duplicateRows: idStats.rows, duplicateIdentifiers: idStats.ids, missingFacility: pRows.filter(r => !clean_(val_(r, pc.facility))).length, issuesIdentified: 642, issuesRecords: 2578, issuesRaised: 278, issuesPending: 321, issuesResolved: 43, issuesByProvince: [{ label: 'Luanda', count: 517 }, { label: 'Malanje', count: 48 }, { label: 'Namibe', count: 21 }, { label: 'Bengo', count: 56 }], issueSnapshotDate: '29 November 2026' }
    },
    pph: { ...pIndicators, byProvince: clinicalGroup_(pRows, pc.province, pc), byLevel: clinicalGroup_(pRows, pc.level, pc), byFacility: groupClinicalFacility_(pRows, pc), facilityStats: groupClinicalFacility_(pRows, pc), targetProvince: targetProvinceBreakdown_(targets, pActualByKey, provinceForDisplay) },
    supervisor: supAnalytics, commodity: commodityAnalytics, targets: pFacilityRows, provinceTools: provinceToolStats, grand: { pph: p.rows.length, supervisor: supervisorCompletion_(s.rows, sc).completed, commodity: latestPerFacility_(c.rows, cc.province, cc.facility, cc.submission).length },
    notes: ['Percentages are calculated from the displayed numerator and denominator.', 'MMR is maternal deaths per 100,000 live births and NMR is neonatal deaths per 1,000 live births. Live births are estimated as recorded deliveries minus stillbirths.', 'A Supervisor Checklist completion is one Part A + Part B workflow. Separately submitted Part A and Part B rows are paired by province, facility, observation date and supervisor; a same-row Part A submission with Part B completed counts once.', 'Part A-only entries remain incomplete and are excluded from completed submissions.', 'Commodity availability uses the latest assessment per facility and shows item/group availability alongside the composite facility measure.']
  };
}
function clinicalIndicators_(rows, c) {
  const n = rows.length, vaginal = rows.filter(r => isVaginal_(val_(r, c.mode))), cs = rows.filter(r => isCaesarean_(val_(r, c.mode)));
  const cases = rows.filter(r => yes_(val_(r, c.pph))), proph = rows.filter(r => yes_(val_(r, c.oxytocin)) || yes_(val_(r, c.carbetocin)) || yes_(val_(r, c.misoprostol)));
  const vaginalDrape = vaginal.filter(r => yes_(val_(r, c.drape))), bundle = cases.filter(r => yes_(val_(r, c.bundle)));
  const intervention = cases.filter(r => yes_(val_(r, c.transfusionNeeded)) || surgeryPresent_(r, c));
  const maternalDeaths = rows.filter(r => isDeath_(val_(r, c.mother))), pphDeaths = maternalDeaths.filter(r => pphCause_(val_(r, c.pphDeath))); const stillbirths = rows.filter(r => /stillbirth|born dead|nado morto/i.test(clean_(val_(r, c.baby))));
  const unknownBaby = rows.filter(r => /^information not available/i.test(clean_(val_(r, c.baby)))).length, liveBirths = n - stillbirths.length - unknownBaby;
  const neonatalDeaths = rows.filter(r => isDeath_(val_(r, c.baby)) || isDeath_(val_(r, c.additionalBaby)));
  const transfVag = vaginal.filter(r => yes_(val_(r, c.pph)) && yes_(val_(r, c.transfusionGiven))), severe = rows.filter(r => /^(≥|>=|>)\s*1,?000|1,?000\s*mL or more/i.test(clean_(val_(r, c.bloodLoss)))), documented = rows.filter(r => num_(val_(r, c.totalLoss)) !== null), objective = rows.filter(r => yes_(val_(r, c.drape)));
  return {
    totals: { transfusionVaginal: transfVag.length, severe: severe.length, documentedLoss: documented.length, objectiveLoss: objective.length, deliveries: n, vaginal: vaginal.length, caesarean: cs.length, pph: cases.length, prophylactic: proph.length, vaginalDrape: vaginalDrape.length, completeBundle: bundle.length, intervention: intervention.length, maternalDeaths: maternalDeaths.length, pphMaternalDeaths: pphDeaths.length, neonatalDeaths: neonatalDeaths.length, stillbirths: stillbirths.length, liveBirths: liveBirths, unknownBabyOutcome: unknownBaby },
    rates: { transfusionVaginal: ratio_(transfVag.length, vaginal.length), severe: ratio_(severe.length, n), documentedLoss: ratio_(documented.length, n), objectiveLoss: ratio_(objective.length, n), pph: ratio_(cases.length, n), prophylactic: ratio_(proph.length, n), vaginalDrape: ratio_(vaginalDrape.length, vaginal.length), completeBundle: ratio_(bundle.length, cases.length), maternalDeaths: ratio_(maternalDeaths.length, n), pphMaternalDeaths: ratio_(pphDeaths.length, maternalDeaths.length), neonatalDeaths: ratio_(neonatalDeaths.length, n), mmr: liveBirths > 0 ? maternalDeaths.length / liveBirths * 100000 : null, nmr: liveBirths > 0 ? neonatalDeaths.length / liveBirths * 1000 : null },
    deliveryModes: countBy_(rows, c.mode), maternalOutcomes: countBy_(rows, c.mother), babyOutcomes: countBy_(rows, c.baby), bloodLoss: countBy_(rows, c.bloodLoss)
  };
}
function clinicalGroup_(rows, groupCol, c) { const groups = {}; rows.forEach(r => { const k = clean_(val_(r, groupCol)) || 'Not recorded'; (groups[k] || (groups[k] = [])).push(r); }); return Object.keys(groups).sort().map(label => { const x = clinicalIndicators_(groups[label], c); return { label, ...x.totals, rates: x.rates }; }); }
function groupClinicalFacility_(rows, c) { const m = {}; rows.forEach(r => { const p = clean_(val_(r, c.province)) || 'Not recorded', f0 = clean_(val_(r, c.facility)) || 'Not recorded', f = officialName_(p, f0), k = p + '|' + canon_(f0); (m[k] || (m[k] = { province: p, facility: f, rows: [] })).rows.push(r); }); return Object.values(m).sort((a, b) => provOrder_(a.province) - provOrder_(b.province) || planIdx_(a) - planIdx_(b)).map(x => ({ province: x.province, facility: x.facility, ...clinicalIndicators_(x.rows, c).totals, rates: clinicalIndicators_(x.rows, c).rates })); }
function supervisorCompletion_(rows, c) {
  const partA = [], partB = [], embedded = [];
  rows.forEach(r => { const part = clean_(val_(r, c.part)).toLowerCase(); if (part.includes('part a')) { partA.push(r); if (yes_(val_(r, c.partBPrompt)) && clean_(val_(r, c.cartClass))) embedded.push(r); } else if (part.includes('part b') && clean_(val_(r, c.cartClass))) partB.push(r); });
  const embeddedSet = new Set(embedded);
  const key = r => [firstVal_(r, [c.province, c.provinceAlt]), canon_(firstVal_(r, [c.facility, c.facilityAlt])), dateKey_(firstVal_(r, [c.date, c.dateAlt])), firstVal_(r, [c.supervisor, c.supervisorAlt]).toLowerCase()].join('|');
  const aGroups = {}, bGroups = {}; partA.filter(r => !embeddedSet.has(r)).forEach(r => (aGroups[key(r)] || (aGroups[key(r)] = [])).push(r)); partB.forEach(r => (bGroups[key(r)] || (bGroups[key(r)] = [])).push(r));
  const matched = []; Object.keys(aGroups).forEach(k => { const n = Math.min(aGroups[k].length, (bGroups[k] || []).length); for (let i = 0; i < n; i++)matched.push({ a: aGroups[k][i], b: bGroups[k][i] }); });
  const completedRows = embedded.concat(matched.map(x => x.a)); const facilityCounts = {}; completedRows.forEach(r => { const k = firstVal_(r, [c.province, c.provinceAlt]) + '|' + canon_(firstVal_(r, [c.facility, c.facilityAlt])); facilityCounts[k] = (facilityCounts[k] || 0) + 1; });
  const partAOnly = partA.length - completedRows.length, partBStandalone = partB.length - matched.length;
  return { completed: completedRows.length, partA: partA.length, partB: partB.length, partAOnly, partBStandalone, completedRows, facilityCounts, rowKey: r => key(r) };
}
function supervisorAnalytics_(rows, c, completion) {
  const a = rows.filter(r => clean_(val_(r, c.part)).toLowerCase().includes('part a'));
  const scores = a.map(r => num_(val_(r, c.score))).filter(x => x !== null); const avg = scores.length ? scores.reduce((x, y) => x + y, 0) / scores.length : null;
  const b = rows.filter(r => clean_(val_(r, c.part)).toLowerCase().includes('part b') || (clean_(val_(r, c.cartClass)) && clean_(val_(r, c.part)).toLowerCase().includes('part a') && yes_(val_(r, c.partBPrompt))));
  const classes = { ready: 0, restock: 0, notOperational: 0, unclassified: 0 }; b.forEach(r => { const v = clean_(val_(r, c.cartClass)).toLowerCase(); if (v.includes('ready')) classes.ready++; else if (v.includes('restock')) classes.restock++; else if (v.includes('not_operational') || v.includes('not operational')) classes.notOperational++; else classes.unclassified++; });
  return { completed: completion.completed, partA: completion.partA, partB: completion.partB, partAOnly: completion.partAOnly, partBStandalone: completion.partBStandalone, averageScore: avg, scoreN: scores.length, observed: a.length, cart: classes, provinceStats: countByDynamic_(completion.completedRows, [c.province, c.provinceAlt]), facilityStats: groupFacilityDynamic_(completion.completedRows, [c.province, c.provinceAlt], [c.facility, c.facilityAlt]), scoreByProvince: averageBy_(a, c.province, c.score), scoreByFacility: averageByFacility_(a, c.province, c.facility, c.score).map(x => ({ ...x, facility: officialName_(x.province, x.facility) })) };
}
function commodityAnalytics_(rows, c) {
  const G1 = 'Uterotonics', G2 = 'Haemostatics, IV therapy and blood products', G3 = 'E-MOTIVE specific supplies', G4 = 'Cold chain and storage compliance';
  const qty = (key, label, group, col) => ({ key, label, group, col, qty: true });
  const items = [
    { key: 'med1', label: 'Oxytocin', group: G1, col: 12 }, { key: 'med2', label: 'Misoprostol', group: G1, col: 21 }, { key: 'med3', label: 'Heat-stable carbetocin', group: G1, col: 31 },
    { key: 'med4', label: 'Tranexamic acid (TXA)', group: G2, col: 40 },
    { key: 'saline', label: 'Normal saline (0.9% NaCl)', group: G2, test: r => num_(r[63]) > 0 || num_(r[64]) > 0 },
    { key: 'ringer', label: 'Ringer’s lactate', group: G2, test: r => num_(r[72]) > 0 || num_(r[73]) > 0 },
    qty('giving', 'IV giving sets', G2, 86), qty('cann14', 'IV cannulas (14G)', G2, 89), qty('cann16', 'IV cannulas (16G)', G2, 80),
    qty('catheter', 'Urinary catheters', G2, 92), qty('urineBag', 'Urine collection bags', G2, 83), qty('gloves', 'Sterile gloves', G2, 95),
    { key: 'prbc', label: 'Packed red blood cells', group: G2, col: 53 }, { key: 'ffp', label: 'Fresh frozen plasma', group: G2, col: 54 }, { key: 'wholeBlood', label: 'Whole blood', group: G2, col: 52 }, { key: 'oNeg', label: 'O-negative blood', group: G2, col: 60 },
    { key: 'drape', label: 'Calibrated drape / maternal tray', group: G3, test: r => drapeAvailable_(r) },
    { key: 'compression', label: 'Bimanual compression aids', group: G3, col: 106 }, { key: 'foley', label: 'Foley catheter (tamponade)', group: G3, col: 107 }, { key: 'condom', label: 'Condom catheter kit (tamponade)', group: G3, col: 108 }, { key: 'bakri', label: 'Bakri balloon / equivalent', group: G3, col: 109 },
    { key: 'coldChain', label: 'Refrigerator / cold-chain unit', group: G4, col: 110 }, { key: 'oxytocinCold', label: 'Oxytocin kept in cold chain', group: G4, col: 111 }, { key: 'tempLog', label: 'Temperature log kept', group: G4, col: 112 },
    { key: 'fefo', label: 'Stock arranged by expiry (FEFO)', group: G4, col: 113 }, { key: 'stockCards', label: 'Stock cards up to date', group: G4, col: 114 }];
  const detail = items.map(it => { const valid = it.test ? rows : rows.filter(r => it.qty ? num_(r[it.col]) !== null : clean_(r[it.col]) !== ''); const yes = valid.filter(r => it.test ? it.test(r) : it.qty ? num_(r[it.col]) > 0 : yes_(r[it.col])).length; return { label: it.label, group: it.group, available: yes, assessed: valid.length, rate: ratio_(yes, valid.length) }; });
  const facilityGroups = {}; rows.forEach(r => { const k = clean_(r[c.province]) + '|' + canon_(r[c.facility]); (facilityGroups[k] || (facilityGroups[k] = { province: clean_(r[c.province]), facility: clean_(r[c.facility]), row: r })); });
  const facilities = Object.values(facilityGroups).map(x => { const r = x.row; const meds = [12, 21, 31, 40].every(i => yes_(r[i])); const blood = [52, 53, 54, 55].some(i => yes_(r[i])); const drape = drapeAvailable_(r), compression = yes_(r[106]), foley = yes_(r[107]), condom = yes_(r[108]), bakri = yes_(r[109]), coldChain = /^yes, working/i.test(clean_(r[110])), ivFluids = [63, 64, 72, 73].some(i => num_(r[i]) > 0), tracking = /^yes, all/i.test(clean_(r[114])), noStockout = [20, 29, 48, 105].every(i => /^no stock-out/i.test(clean_(r[i]))); const supplies = drape && ivFluids && compression && foley && condom && bakri && coldChain; return { ...x, medicines: meds, blood, supplies, drape, compression, foley, condom, bakri, coldChain, ivFluids, tracking, noStockout, med1: yes_(r[12]), med2: yes_(r[21]), med3: yes_(r[31]), med4: yes_(r[40]), complete: meds && blood && supplies }; });
  const composite = facilities.filter(x => x.complete).length;
  return {
    assessments: rows.length, facilityCount: facilities.length, completeFacilities: composite, facilityRate: ratio_(composite, facilities.length), indicators: { tracking: { n: facilities.filter(x => x.tracking).length, d: facilities.length }, noStockout: { n: facilities.filter(x => x.noStockout).length, d: facilities.length }, coldChain: { n: facilities.filter(x => x.coldChain).length, d: facilities.length } }, items: detail, groups: [
      { label: 'Essential medicines', available: facilities.filter(x => x.medicines).length, assessed: facilities.length, rate: ratio_(facilities.filter(x => x.medicines).length, facilities.length) },
      { label: 'Blood products', available: facilities.filter(x => x.blood).length, assessed: facilities.length, rate: ratio_(facilities.filter(x => x.blood).length, facilities.length) },
      { label: 'Essential supplies & equipment', available: facilities.filter(x => x.supplies).length, assessed: facilities.length, rate: ratio_(facilities.filter(x => x.supplies).length, facilities.length) }
    ], facilityStats: facilities.map(x => ({ province: x.province, facility: officialName_(x.province, x.facility), complete: x.complete, medicines: x.medicines, blood: x.blood, supplies: x.supplies, med1: x.med1, med2: x.med2, med3: x.med3, med4: x.med4, drape: x.drape, compression: x.compression, foley: x.foley, condom: x.condom, bakri: x.bakri, coldChain: x.coldChain, ivFluids: x.ivFluids, tracking: x.tracking, noStockout: x.noStockout }))
  };
}
function provinceToolBreakdown_(pRows, sRows, cRows, pc, sc, cc, targets, supParts, comLatest, filterProvince) { return (filterProvince ? [filterProvince] : ['Luanda', 'Malanje', 'Namibe', 'Bengo']).map(province => { const ts = targets.filter(t => t.province === province), has = ts.length > 0, pTarget = has ? ts.reduce((a, t) => a + t.target, 0) : null, pCount = pRows.filter(r => clean_(val_(r, pc.province)) === province).length; const sTarget = has ? ts.length * 4 : null, sCount = supParts.completedRows.filter(r => firstVal_(r, [sc.province, sc.provinceAlt]) === province).length; const cTarget = has ? ts.length : null, cCount = cRows.filter(r => clean_(val_(r, cc.province)) === province).length; return { province, pph: { count: pCount, target: pTarget, rate: ratio_(pCount, pTarget) }, supervisor: { count: sCount, target: sTarget, rate: ratio_(sCount, sTarget) }, commodity: { count: cCount, target: cTarget, rate: ratio_(cCount, cTarget) } }; }); }
function targetProvinceBreakdown_(targets, actual, filterProvince) { return (filterProvince ? [filterProvince] : ['Luanda', 'Malanje', 'Namibe', 'Bengo']).map(province => { const t = targets.filter(x => x.province === province), target = t.length ? t.reduce((a, x) => a + x.target, 0) : null, count = Object.keys(actual).filter(k => k.startsWith(province + '|')).reduce((a, k) => a + actual[k], 0); return { province, target, count, rate: ratio_(count, target), gap: target === null ? null : count - target }; }); }
function latestPerFacility_(rows, pcol, fcol, datecol) { const m = {}; rows.forEach(r => { const k = clean_(val_(r, pcol)) + '|' + canon_(val_(r, fcol)), d = sortDate_(val_(r, datecol)); if (!m[k] || d > m[k].d) m[k] = { r, d }; }); return Object.values(m).map(x => x.r); }
function sortDate_(v) { if (v instanceof Date) return v.getTime(); const s = clean_(v); const t = Date.parse(s); return Number.isFinite(t) ? t : s; }
function averageBy_(rows, gcol, vcol) { const m = {}; rows.forEach(r => { const k = clean_(val_(r, gcol)) || 'Not recorded', v = num_(val_(r, vcol)); if (v !== null) { (m[k] || (m[k] = { sum: 0, n: 0 })).sum += v; m[k].n++; } }); return Object.keys(m).map(label => ({ label, average: m[label].sum / m[label].n, n: m[label].n })); }
function averageByFacility_(rows, pcol, fcol, vcol) { const m = {}; rows.forEach(r => { const p = clean_(val_(r, pcol)), f = clean_(val_(r, fcol)), v = num_(val_(r, vcol)); if (v !== null) { const k = p + '|' + canon_(f); (m[k] || (m[k] = { province: p, facility: f, sum: 0, n: 0 })).sum += v; m[k].n++; } }); return Object.values(m).map(x => ({ province: x.province, facility: x.facility, average: x.sum / x.n, n: x.n })); }
function readSheet_(ss, name) { const sh = ss.getSheetByName(name); if (!sh) throw new Error('Missing sheet: ' + name); const v = sh.getDataRange().getValues(); return { headers: v.length ? v[0].map(String) : [], rows: v.length > 1 ? v.slice(1).filter(r => r.some(x => x !== '' && x !== null)) : [] }; }
function cols_(h, m) { const o = {}; Object.keys(m).forEach(k => o[k] = findCol_(h, m[k])); return o; }
function findCol_(h, c) { for (let i = 0; i < h.length; i++)for (const x of c) if (String(h[i]).toLowerCase().trim() === String(x).toLowerCase().trim() || String(h[i]).toLowerCase().includes(String(x).toLowerCase())) return i; return -1; }
function findExactCol_(h, name) { return h.findIndex(x => String(x).toLowerCase().trim() === name.toLowerCase()); }
function findColNth_(h, name, n) { let seen = 0; for (let i = 0; i < h.length; i++)if (String(h[i]).toLowerCase().trim() === name.toLowerCase()) { seen++; if (seen === n) return i; } return -1; }
function val_(r, i) { return i >= 0 ? r[i] : ''; } function firstVal_(r, cols) { for (const i of cols) { const v = clean_(val_(r, i)); if (v) return v; } return ''; } function clean_(v) { return v == null ? '' : String(v).replace(/\u200b/g, '').trim(); }
function num_(v) { if (v === null || v === undefined || v === '') return null; const n = Number(String(v).replace('%', '').replace(',', '.')); return Number.isFinite(n) ? n : null; }
function yes_(v) { if (v === 1 || v === true) return true; const x = clean_(v).toLowerCase(); return x === '1' || x === 'true' || /^(yes|sim)(?:\b|[,;(])/.test(x); }
function canon_(s) { let x = clean_(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); if (x.includes('azancot de menezes')) return 'azancot de menezes hospital'; if (x.includes('centro de saude 5 de abril')) return 'centro de saude 5 de abril 2'; if (x.includes('centro de saude do capari')) return 'centro de saude do capiri'; if (x.includes('wenji maka')) return 'centro materno infantil wenji maka'; return x; }
function hasAvailableText_(v) { const x = canon_(v); return !!x && !/^(no|nao|none|nenhum|nenhuma|0|information not available|informacao nao disponivel|nao se utiliza.*)$/.test(x); }
function matches_(r, pcol, fcol, p, f) { return (!p || clean_(val_(r, pcol)) === p) && (!f || canon_(val_(r, fcol)) === canon_(f)); }
function ratio_(a, b) { return b ? Number(a) / Number(b) : null; } function dateKey_(v) { if (v instanceof Date) return Utilities.formatDate(v, CFG.tz, 'yyyy-MM-dd'); const s = clean_(v); return s.slice(0, 10); }
function isVaginal_(v) { return /vaginal/i.test(clean_(v)); } function isCaesarean_(v) { return /caesarean|cesarean|cesariana/i.test(clean_(v)); }
function isDeath_(v) { return /\b(died|death|faleceu|morreu|morte)\b/i.test(clean_(v)); }
function surgeryPresent_(r, c) { return [c.surgery1, c.surgery2, c.surgery3, c.surgery4].some(i => yes_(val_(r, i))) || (/tamponade|b-lynch|ligation|hysterectomy/i.test(clean_(val_(r, c.surgery))) && !/no surgical intervention/i.test(clean_(val_(r, c.surgery)))); }
function countBy_(rows, col) { const m = {}; rows.forEach(r => { const k = clean_(val_(r, col)) || 'Not recorded'; m[k] = (m[k] || 0) + 1; }); return Object.keys(m).map(label => ({ label, count: m[label] })).sort((a, b) => b.count - a.count); }
function countByDynamic_(rows, cols) { const m = {}; rows.forEach(r => { const k = cols.map(i => clean_(val_(r, i))).find(Boolean) || 'Not recorded'; m[k] = (m[k] || 0) + 1; }); return Object.keys(m).map(label => ({ label, count: m[label] })).sort((a, b) => b.count - a.count); }
function groupFacilityDynamic_(rows, pcols, fcols) { const m = {}; rows.forEach(r => { const p = pcols.map(i => clean_(val_(r, i))).find(Boolean) || 'Not recorded', f = fcols.map(i => clean_(val_(r, i))).find(Boolean) || 'Not recorded', k = p + '|' + f; (m[k] || (m[k] = { province: p, facility: f, count: 0 })).count++; }); return Object.values(m).sort((a, b) => b.count - a.count); }
function countKey_(rows, pcol, fcol) { const m = {}; rows.forEach(r => { const k = clean_(val_(r, pcol)) + '|' + canon_(val_(r, fcol)); m[k] = (m[k] || 0) + 1; }); return m; }
function duplicateStats_(rows, col) { const m = {}; rows.forEach(r => { const k = clean_(val_(r, col)); if (k) m[k] = (m[k] || 0) + 1; }); const a = Object.values(m).filter(n => n > 1); return { ids: a.length, rows: a.reduce((x, y) => x + y, 0) }; }

function provOrder_(p) { const i = ['Luanda', 'Malanje', 'Namibe', 'Bengo'].indexOf(p); return i < 0 ? 9 : i; }
function planIdx_(x) { const i = CFG.targets.findIndex(t => t.province === x.province && canon_(t.facility) === canon_(x.facility)); return i < 0 ? 999 : i; }
function officialName_(p, f) { const t = CFG.targets.find(z => z.province === p && canon_(z.facility) === canon_(f)); return t ? t.facility : f; }
function pphCause_(v) { return /^(main cause|yes|sim)/i.test(clean_(v)); }
function drapeAvailable_(r) { return num_(r[98]) > 0 || num_(r[101]) > 0; }
function workingDaysLeft_() { const end = new Date(CFG.endDate + 'T12:00:00'), d = new Date(Utilities.formatDate(new Date(), CFG.tz, 'yyyy-MM-dd') + 'T12:00:00'); let n = 0; for (; d <= end; d.setDate(d.getDate() + 1)) { const w = d.getDay(); if (w > 0 && w < 6) n++; } return n; }
