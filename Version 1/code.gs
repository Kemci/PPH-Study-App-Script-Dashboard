/**
 * ANGOLA PPH STUDY ANALYTICS PORTAL — v2
 * Aggregate-only browser payload. Patient identifiers are never returned.
 * Required spreadsheet tabs: PPH_Data, Supervisor_Data, Commodity_Data.
 * Target table is embedded from the approved Data Collection Requirements & Workload workbook.
 */
const CFG = {
  title: 'Angola PPH | Study Analytics Portal',
  tz: 'Africa/Luanda',
  sheets: { pph: 'PPH_Data', supervisor: 'Supervisor_Data', commodity: 'Commodity_Data' },
  targets: [{"province": "Luanda", "facility": "Azancot de Menezes Hospital", "target": 678}, {"province": "Luanda", "facility": "Maternidade Lucrecia Paím", "target": 615}, {"province": "Luanda", "facility": "Hospital Augusto Ngangula", "target": 492}, {"province": "Luanda", "facility": "Hospital Geral dos Cajueiros", "target": 186}, {"province": "Luanda", "facility": "Hospital Materno-Infantil do Chimbicado", "target": 93}, {"province": "Luanda", "facility": "Hospital Municipal de Cacuaco", "target": 111}, {"province": "Luanda", "facility": "Centro Materno Infantil Wenji Maka", "target": 63}, {"province": "Luanda", "facility": "Centro de Saúde de Referência Vila da Mata", "target": 60}, {"province": "Namibe", "facility": "Hospital Provincial Materno Infantil Liepey", "target": 153}, {"province": "Namibe", "facility": "Hospital Municipal do Tombua", "target": 48}, {"province": "Namibe", "facility": "Centro de Saúde 5 de Abril 2", "target": 30}, {"province": "Malanje", "facility": "Maternidade Provincial de Malanje", "target": 153}, {"province": "Malanje", "facility": "Hospital Municipal de Malanje", "target": 93}, {"province": "Malanje", "facility": "Centro de Saúde Materno-Infantil", "target": 48}, {"province": "Bengo", "facility": "Hospital Provincial do Bengo", "target": 123}, {"province": "Bengo", "facility": "Hospital Municipal do Dande", "target": 93}, {"province": "Bengo", "facility": "Centro de Saúde do Capiri", "target": 30}]
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(CFG.title)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function getPortalData(filters) {
  filters = filters || {};
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pph = readSheet_(ss, CFG.sheets.pph);
  const sup = readSheet_(ss, CFG.sheets.supervisor);
  const com = readSheet_(ss, CFG.sheets.commodity);
  const p = filteredRows_(pph, filters, 'pph');
  const s = filteredRows_(sup, filters, 'supervisor');
  const c = filteredRows_(com, filters, 'commodity');

  const pH = p.headers, sH = sup.headers, cH = com.headers;
  const pCol = {
    province: findCol_(pH, ['3 - Province']),
    facility: findCol_(pH, ['1 - Health facility name']),
    month: findCol_(pH, ['6 - Month and year of assessment']),
    final: findCol_(pH, ['Final PPH classification']),
    blood: findCol_(pH, ['35 - Blood loss category']),
    diagnosed: findCol_(pH, ['Did the clinician diagnose PPH']),
    mother: findCol_(pH, ['Mother’s outcome','Mother\'s outcome']),
    baby: findCol_(pH, ['Baby’s outcome','Baby\'s outcome']),
    submission: findCol_(pH, ['_submission_time']),
    id: findCol_(pH, ['8 - National hospital number'])
  };
  const sCol = {
    part: findCol_(sH, ['Which part are you starting with?']),
    province: findCol_(sH, ['i - Province']),
    provinceB: findCol_(sH, ['i - Province.1']),
    facility: findCol_(sH, ['iii - Health facility name']),
    facilityB: findCol_(sH, ['ii - Health facility name']),
    submission: findCol_(sH, ['_submission_time']),
    score: findCol_(sH, ['Cart audit - overall compliance (%)'])
  };
  const cCol = {
    province: findCol_(cH, ['3 - Província','3 - Provincia']),
    facility: findCol_(cH, ['1 - Nome da unidade sanitária']),
    occasion: findCol_(cH, ['5 - Momento da avaliação']),
    date: findCol_(cH, ['6 - Data da avaliação']),
    submission: findCol_(cH, ['_submission_time'])
  };

  const pRows = p.rows, total = pRows.length;
  const pphCases = pRows.filter(r => yes_(val_(r,pCol.final))).length;
  const idStats = duplicateStats_(pRows,pCol.id);
  const targetRows = CFG.targets.filter(t => (!filters.province || t.province === filters.province) &&
    (!filters.facility || t.facility === filters.facility));
  const target = targetRows.reduce((a,t)=>a+t.target,0);
  const targetActual = pRows.filter(r => targetRows.some(t=>t.facility===clean_(val_(r,pCol.facility)) && t.province===clean_(val_(r,pCol.province)))).length;
  const targetPct = target ? targetActual/target : 0;
  const supA = s.rows.filter(r => String(val_(r,sCol.part)).toLowerCase().includes('part a'));
  const supB = s.rows.filter(r => String(val_(r,sCol.part)).toLowerCase().includes('part b'));
  const supStats = supA.length, cartAudits = supB.length;
  const comRows = c.rows;
  const targetMap = {};
  CFG.targets.forEach(t=>targetMap[t.province+'|'+t.facility]=t.target);
  const facilityMap = {};
  pRows.forEach(r=>{
    const province=clean_(val_(r,pCol.province))||'Not recorded';
    const facility=clean_(val_(r,pCol.facility))||'Not recorded';
    const key=province+'|'+facility;
    if(!facilityMap[key]) facilityMap[key]={province,facility,actual:0,target:targetMap[key]||0};
    facilityMap[key].actual++;
  });
  const facilityStats = Object.values(facilityMap).sort((a,b)=>b.actual-a.actual);
  const provinceStats = countBy_(pRows,pCol.province);
  const bloodStats = countBy_(pRows,pCol.blood);
  const motherStats = countBy_(pRows,pCol.mother);
  const babyStats = countBy_(pRows,pCol.baby);
  const diagnosedStats = countBy_(pRows,pCol.diagnosed);
  const pphByProvince = countYesBy_(pRows,pCol.province,pCol.final);
  const trend = dateCount_(pRows,pCol.submission,CFG.tz);
  const missingFacility = pRows.filter(r=>!clean_(val_(r,pCol.facility))).length;
  const monthIssues = pRows.filter(r=>{
    const m=clean_(val_(r,pCol.month));
    return m && !/^11\/2026$/.test(m);
  }).length;
  const notStudy = pRows.filter(r=>clean_(val_(r,pCol.facility))==='Hospital Geral da Barra do Dande').length;

  const supProvince = countByDynamic_(s.rows,[sCol.province,sCol.provinceB]);
  const comProvince = countBy_(comRows,cCol.province);
  const comFacility = groupFacility_(comRows,cCol.province,cCol.facility);
  const supFacility = groupFacilityDynamic_(s.rows,[sCol.province,sCol.provinceB],[sCol.facility,sCol.facilityB]);
  const cartScores = supB.map(r=>num_(val_(r,sCol.score))).filter(v=>v!==null);

  const provinces = [...new Set(CFG.targets.map(t=>t.province))].sort();
  const allFacilities = [...new Set(CFG.targets.map(t=>t.facility))].sort();
  const months = [...new Set(pph.rows.map(r=>clean_(val_(r,pCol.month))).filter(Boolean))].sort();
  return {
    updatedAt: Utilities.formatDate(new Date(),CFG.tz,'dd MMM yyyy, HH:mm'),
    filters:{provinces,facilities:allFacilities,months},
    selected:filters,
    overview:{
      pph:{records:total,cases:pphCases,rate:total?pphCases/total:0,target,targetActual,remaining:Math.max(0,target-targetActual),achievement:target?targetActual/target:0,facilityCount:new Set(pRows.filter(r=>targetMap[clean_(val_(r,pCol.province))+'|'+clean_(val_(r,pCol.facility))]).map(r=>clean_(val_(r,pCol.province))+'|'+clean_(val_(r,pCol.facility)))).size},
      supervisor:{observations:supStats,cartAudits,facilities:new Set(s.rows.map(r=>clean_(val_(r,sCol.facility))).filter(Boolean)).size},
      commodity:{assessments:comRows.length,facilities:new Set(comRows.map(r=>clean_(val_(r,cCol.facility))).filter(Boolean)).size},
      dataQuality:{missingIds:pRows.filter(r=>!clean_(val_(r,pCol.id))).length,duplicateRows:idStats.rows,duplicateIdentifiers:idStats.ids,monthIssues,missingFacility,nonStudyRecords:notStudy}
    },
    pph:{provinceStats,pphByProvince,bloodStats,motherStats,babyStats,diagnosedStats,facilityStats,trend},
    supervisor:{provinceStats:supProvince,facilityStats:supFacility,partA:supStats,partB:cartAudits,cartScores},
    commodity:{provinceStats:comProvince,facilityStats:comFacility,assessments:comRows.length},
    targets:CFG.targets.filter(t=>(!filters.province||t.province===filters.province)&&(!filters.facility||t.facility===filters.facility))
      .map(t=>({province:t.province,facility:t.facility,target:t.target,actual:facilityMap[t.province+'|'+t.facility]?.actual||0})),
    notes:[
      'PPH target values use the approved target sample (3× allocated sample) in the Data Collection Requirements & Workload workbook: 3,069 across 17 facilities.',
      'Target actuals count records at the 17 named study facilities only. Barra do Dande is displayed separately and excluded from study-target achievement.',
      'Supervisor Part A clinical observations and Part B cart audits are counted separately; linked Part A/Part B records are not treated as duplicate observations.',
      'The commodity checklist source is Portuguese; its submitted assessment rows are counted without translating or altering the source responses.',
      'This portal reports aggregate indicators only. Patient identifiers and individual clinical records are not sent to the browser.'
    ]
  };
}
function readSheet_(ss,name){
  const sh=ss.getSheetByName(name);
  if(!sh) return {headers:[],rows:[]};
  const v=sh.getDataRange().getValues();
  return {headers:v.length?v[0].map(String):[],rows:v.length>1?v.slice(1).filter(r=>r.some(x=>x!==''&&x!==null)):[]};
}
function filteredRows_(data,f,type){
  const h=data.headers;
  const province=findCol_(h,type==='commodity'?['3 - Província','3 - Provincia']:type==='supervisor'?['i - Province']:['3 - Province']);
  const facility=findCol_(h,type==='commodity'?['1 - Nome da unidade sanitária']:type==='supervisor'?['iii - Health facility name']:['1 - Health facility name']);
  const month=findCol_(h,type==='pph'?['6 - Month and year of assessment']:[]);
  const provinceAlt=type==='supervisor'?findCol_(h,['i - Province.1']):-1;
  const facilityAlt=type==='supervisor'?findCol_(h,['ii - Health facility name']):-1;
  return {headers:h,rows:data.rows.filter(r=>{
    const pv=clean_(val_(r,province))||clean_(val_(r,provinceAlt));
    const fv=clean_(val_(r,facility))||clean_(val_(r,facilityAlt));
    return (!f.province||pv===f.province)&&(!f.facility||fv===f.facility)&&(!f.month||type!=='pph'||clean_(val_(r,month))===f.month);
  })};
}
function findCol_(headers,candidates){
  for(let i=0;i<headers.length;i++) for(const c of candidates) if(String(headers[i]).toLowerCase().includes(c.toLowerCase())) return i;
  return -1;
}
function val_(r,i){return i>=0?r[i]:'';}
function clean_(v){return v==null?'':String(v).replace(/\u200b/g,'').trim();}
function yes_(v){return v===1||v===true||['1','yes','true','yes (1)'].includes(clean_(v).toLowerCase());}
function num_(v){if(v===''||v==null)return null;const n=Number(v);return isNaN(n)?null:n;}
function countBy_(rows,col){
  const m={};rows.forEach(r=>{const k=clean_(val_(r,col))||'Not recorded';m[k]=(m[k]||0)+1;});
  return Object.keys(m).map(k=>({label:k,count:m[k]})).sort((a,b)=>b.count-a.count);
}
function countYesBy_(rows,groupCol,yesCol){
  const m={};rows.forEach(r=>{const k=clean_(val_(r,groupCol))||'Not recorded';if(!m[k])m[k]={label:k,total:0,cases:0};m[k].total++;if(yes_(val_(r,yesCol)))m[k].cases++;});
  return Object.values(m).sort((a,b)=>b.cases-a.cases);
}
function groupFacility_(rows,pCol,fCol){
  const m={};rows.forEach(r=>{const p=clean_(val_(r,pCol))||'Not recorded',f=clean_(val_(r,fCol))||'Not recorded',k=p+'|'+f;m[k]=m[k]||{province:p,facility:f,count:0};m[k].count++;});
  return Object.values(m).sort((a,b)=>b.count-a.count);
}
function dateCount_(rows,col,tz){
  const m={};rows.forEach(r=>{const d=val_(r,col);if(!d)return;const k=d instanceof Date?Utilities.formatDate(d,tz,'yyyy-MM-dd'):String(d).slice(0,10);m[k]=(m[k]||0)+1;});
  return Object.keys(m).sort().map(k=>({label:k,count:m[k]}));
}
function countByDynamic_(rows,cols){
  const m={};rows.forEach(r=>{let v='';for(const c of cols){v=clean_(val_(r,c));if(v)break;}const k=v||'Not recorded';m[k]=(m[k]||0)+1;});
  return Object.keys(m).map(k=>({label:k,count:m[k]})).sort((a,b)=>b.count-a.count);
}
function groupFacilityDynamic_(rows,pCols,fCols){
  const m={};rows.forEach(r=>{let p='',f='';for(const c of pCols){p=clean_(val_(r,c));if(p)break;}for(const c of fCols){f=clean_(val_(r,c));if(f)break;}p=p||'Not recorded';f=f||'Not recorded';const k=p+'|'+f;m[k]=m[k]||{province:p,facility:f,count:0};m[k].count++;});
  return Object.values(m).sort((a,b)=>b.count-a.count);
}
function duplicateStats_(rows,col){
  const m={};rows.forEach(r=>{const k=clean_(val_(r,col));if(k)m[k]=(m[k]||0)+1;});
  const repeated=Object.values(m).filter(n=>n>1);
  return {ids:repeated.length,rows:repeated.reduce((a,n)=>a+n,0)};
}
