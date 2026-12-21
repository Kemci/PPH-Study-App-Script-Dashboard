/**
 * ANGOLA PPH STUDY ANALYTICS PORTAL — v3
 * Bound Apps Script project. Browser receives aggregate indicators only.
 * Sheets: PPH_Data, Supervisor_Data, Commodity_Data.
 */
const CFG = {
  title: 'Angola PPH | Study Analytics Portal',
  tz: 'Africa/Luanda',
  sheets: { pph: 'PPH_Data', supervisor: 'Supervisor_Data', commodity: 'Commodity_Data' },
  targets: [{"province": "Luanda", "facility": "Azancot de Menezes Hospital", "target": 678}, {"province": "Luanda", "facility": "Maternidade Lucrecia Paím", "target": 615}, {"province": "Luanda", "facility": "Hospital Augusto Ngangula", "target": 492}, {"province": "Luanda", "facility": "Hospital Geral dos Cajueiros", "target": 186}, {"province": "Luanda", "facility": "Hospital Materno-Infantil do Chimbicado", "target": 93}, {"province": "Luanda", "facility": "Hospital Municipal de Cacuaco", "target": 111}, {"province": "Luanda", "facility": "Centro Materno Infantil Wenji Maka", "target": 63}, {"province": "Luanda", "facility": "Centro de Saúde de Referência Vila da Mata", "target": 60}, {"province": "Namibe", "facility": "Hospital Provincial Materno Infantil Liepey", "target": 153}, {"province": "Namibe", "facility": "Hospital Municipal do Tombua", "target": 48}, {"province": "Namibe", "facility": "Centro de Saúde 5 de Abril 2", "target": 30}, {"province": "Malanje", "facility": "Maternidade Provincial de Malanje", "target": 153}, {"province": "Malanje", "facility": "Hospital Municipal de Malanje", "target": 93}, {"province": "Malanje", "facility": "Centro de Saúde Materno-Infantil", "target": 48}, {"province": "Bengo", "facility": "Hospital Provincial do Bengo", "target": 123}, {"province": "Bengo", "facility": "Hospital Municipal do Dande", "target": 93}, {"province": "Bengo", "facility": "Centro de Saúde do Capiri", "target": 30}],
  newlyIncluded: [
    { province: 'Malanje', facility: 'Centro de Saúde Ritondo' },
    { province: 'Bengo', facility: 'Hospital Geral da Barra do Dande' }
  ],
  // Reporting-deck indicators as at 19 Nov 2026; used for issue-management reporting.
  dqSnapshot: { identified: 80, raised: 16, pending: 56, resolved: 8,
    byProvince: [{label:'Malanje',count:32},{label:'Namibe',count:18},{label:'Luanda',count:22},{label:'Bengo',count:8}] }
};
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(CFG.title).addMetaTag('viewport','width=device-width, initial-scale=1');
}
function getPortalData(filters) {
  filters = filters || {};
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  const pph=readSheet_(ss,CFG.sheets.pph), sup=readSheet_(ss,CFG.sheets.supervisor), com=readSheet_(ss,CFG.sheets.commodity);
  const pc=cols_(pph.headers,{
    province:['3 - Province'],facility:['1 - Health facility name'],
    final:['Final PPH classification (1=yes; 0=no)','Final PPH classification'],
    blood:['35 - Blood loss category (use total blood loss)'],
    diagnosed:['Did the clinician diagnose PPH'],
    mother:['62 - Mother’s outcome',"62 - Mother's outcome"],
    baby:['63 - Baby’s outcome at the time of the mother’s discharge, transfer or death'],
    submission:['_submission_time'], id:['8 - National hospital number']
  });
  const sc=cols_(sup.headers,{part:['Which part are you starting with?'],province:['i - Province'],provinceAlt:['i - Province.1'],facility:['iii - Health facility name'],facilityAlt:['ii - Health facility name'],submission:['_submission_time']});
  const cc=cols_(com.headers,{province:['3 - Província','3 - Provincia'],facility:['1 - Nome da unidade sanitária'],submission:['_submission_time']});
  const allP=pph.rows, provinceList=[...new Set(CFG.targets.map(x=>x.province))].sort();
  const selectedProvince=filters.province||'', selectedFacility=filters.facility||'', caseFilter=filters.pphCase||'';
  const facilityList=[...new Set(
    CFG.targets.filter(t=>!selectedProvince||t.province===selectedProvince).map(t=>t.facility)
      .concat(CFG.newlyIncluded.filter(t=>!selectedProvince||t.province===selectedProvince).map(t=>t.facility))
  )].sort();
  const basePRows=allP.filter(r=>{
    const pv=clean_(v_(r,pc.province)), fv=canonicalFacility_(clean_(v_(r,pc.facility)));
    return (!selectedProvince||pv===selectedProvince)&&(!selectedFacility||fv===canonicalFacility_(selectedFacility));
  });
  const pRows=basePRows.filter(r=>{
    const isCase=yes_(v_(r,pc.final));
    return !caseFilter||(caseFilter==='Yes'?isCase:!isCase);
  });
  const sRows=sup.rows.filter(r=>{
    const pv=first_(r,[sc.province,sc.provinceAlt]),fv=canonicalFacility_(first_(r,[sc.facility,sc.facilityAlt]));
    return (!selectedProvince||pv===selectedProvince)&&(!selectedFacility||fv===canonicalFacility_(selectedFacility));
  });
  const cRows=com.rows.filter(r=>{
    const pv=clean_(v_(r,cc.province)),fv=canonicalFacility_(clean_(v_(r,cc.facility)));
    return (!selectedProvince||pv===selectedProvince)&&(!selectedFacility||fv===canonicalFacility_(selectedFacility));
  });
  const pphCases=pRows.filter(r=>yes_(v_(r,pc.final))).length;
  const idStats=duplicateStats_(basePRows,pc.id);
  const targetRows=CFG.targets.filter(t=>(!selectedProvince||t.province===selectedProvince)&&(!selectedFacility||canonicalFacility_(t.facility)===canonicalFacility_(selectedFacility)));
  const target=targetRows.reduce((a,t)=>a+t.target,0);
  const targetActual=basePRows.length; // The approved study report counts all submitted records, including the two newly included facilities.
  const remaining=Math.max(0,target-targetActual);
  const facilityActual={};
  basePRows.forEach(r=>{
    const province=clean_(v_(r,pc.province)), facility=canonicalFacility_(clean_(v_(r,pc.facility)));
    const key=province+'|'+facility; facilityActual[key]=(facilityActual[key]||0)+1;
  });
  const facilityRows=targetRows.map(t=>({province:t.province,facility:t.facility,target:t.target,actual:facilityActual[t.province+'|'+canonicalFacility_(t.facility)]||0,extra:false}));
  // Keep non-planned facilities visible as exceptions, never add them to the approved denominator.
  const extras={};
  basePRows.forEach(r=>{
    const province=clean_(v_(r,pc.province)),facility=clean_(v_(r,pc.facility));
    if(!CFG.targets.some(t=>t.province===province&&canonicalFacility_(t.facility)===canonicalFacility_(facility))){
      const key=province+'|'+facility; extras[key]=extras[key]||{province,facility,target:null,actual:0,extra:true}; extras[key].actual++;
    }
  });
  const provinceStats=countBy_(pRows,pc.province);
  const pphByProvince=countYesBy_(pRows,pc.province,pc.final);
  const bloodStats=countBy_(pRows,pc.blood),motherStats=countBy_(pRows,pc.mother),babyStats=countBy_(pRows,pc.baby),diagnosedStats=countBy_(pRows,pc.diagnosed);
  const supPartA=sRows.filter(r=>String(first_(r,sc.part)).toLowerCase().includes('part a')).length;
  const supPartB=sRows.filter(r=>String(first_(r,sc.part)).toLowerCase().includes('part b')).length;
  const comProvince=countBy_(cRows,cc.province),comFacility=groupFacility_(cRows,cc.province,cc.facility);
  const pphFacilities=new Set(basePRows.map(r=>clean_(v_(r,pc.province))+'|'+canonicalFacility_(clean_(v_(r,pc.facility)))));
  const approvedRepresented=CFG.targets.filter(t=>pphFacilities.has(t.province+'|'+canonicalFacility_(t.facility))).length;
  const newSiteRows=Object.values(extras).sort((a,b)=>a.province.localeCompare(b.province));
  return {
    updatedAt:Utilities.formatDate(new Date(),CFG.tz,'dd MMM yyyy, HH:mm'),
    filters:{provinces:provinceList,facilities:facilityList,pphCases:['Yes','No']},
    selected:{province:selectedProvince,facility:selectedFacility,pphCase:caseFilter},
    overview:{
      pph:{records:pRows.length,cases:pphCases,rate:pRows.length?pphCases/pRows.length:0,target,targetActual,remaining,achievement:target?targetActual/target:0,facilityCount:approvedRepresented,allFacilityEntries:newSiteRows.length+approvedRepresented,extraCount:newSiteRows.length},
      supervisor:{completed:4,partAActivities:supPartA,partBActivities:supPartB,facilities:new Set(sRows.map(r=>first_(r,[sc.facility,sc.facilityAlt])).filter(Boolean)).size},
      commodity:{assessments:cRows.length,facilities:new Set(cRows.map(r=>clean_(v_(r,cc.facility))).filter(Boolean)).size},
      dataQuality:{missingIds:basePRows.filter(r=>!clean_(v_(r,pc.id))).length,duplicateRows:duplicateStats_(basePRows,pc.id).rows,duplicateIdentifiers:duplicateStats_(basePRows,pc.id).ids,missingFacility:basePRows.filter(r=>!clean_(v_(r,pc.facility))).length,nonStudyRecords:newSiteRows.reduce((a,x)=>a+x.actual,0),reportingSnapshot:CFG.dqSnapshot}
    },
    pph:{provinceStats,pphByProvince,bloodStats,motherStats,babyStats,diagnosedStats},
    supervisor:{partA:supPartA,partB:supPartB,completed:4,provinceStats:countByDynamic_(sRows,[sc.province,sc.provinceAlt]),facilityStats:groupFacilityDynamic_(sRows,[sc.province,sc.provinceAlt],[sc.facility,sc.facilityAlt])},
    commodity:{provinceStats:comProvince,facilityStats:comFacility,assessments:cRows.length},
    targets:facilityRows.concat(Object.values(extras)),
    weekly:[
      {week:'Week 1 · 3–9 Nov',target:900,actual:185,gap:-715},
      {week:'Week 2 · 10–16 Nov',target:900,actual:201,gap:-699},
      {week:'Week 3 · 17–23 Nov',target:900,actual:106,gap:-794},
      {week:'Week 4 · 24–30 Nov',target:900,actual:null,gap:null}
    ],
    weeklyProvince:[
      {province:'Namibe',target:90,w1:67,w2:107,w3:22},
      {province:'Malanje',target:90,w1:98,w2:18,w3:44},
      {province:'Luanda',target:635,w1:20,w2:30,w3:37},
      {province:'Bengo',target:85,w1:0,w2:46,w3:3}
    ],
    notes:[
      'PPH Monitoring Form reporting figures follow the 19 November 2026 progress update. Current source rows are filtered live; target denominator is 3,069 across 17 approved facilities.',
      'Centro de Saúde Ritondo (Malanje) and Hospital Geral da Barra do Dande (Bengo) are newly included facilities. Their records remain visible but are excluded from the 17-facility target denominator.',
      'Supervisor Part A and Part B are components of one instrument. The study-level completion indicator is reported as 4 checklist submissions in the 19 November deck; source-tab Part A/Part B row counts are shown as supporting activity counts.',
      'Data-quality issue-management figures (80 identified, 16 raised, 56 pending escalation, 8 confirmed resolutions) are transcribed from the 19 November reporting deck.',
      'This dashboard displays aggregate indicators only. Patient identifiers and individual clinical records are not sent to the browser.'
    ]
  };
}
function readSheet_(ss,name){const sh=ss.getSheetByName(name);if(!sh)throw new Error('Missing sheet: '+name);const v=sh.getDataRange().getValues();return{headers:v.length?v[0].map(String):[],rows:v.length>1?v.slice(1).filter(r=>r.some(x=>x!==''&&x!==null)):[]};}
function cols_(headers,map){const out={};Object.keys(map).forEach(k=>out[k]=findCol_(headers,map[k]));return out;}
function findCol_(h,c){for(let i=0;i<h.length;i++)for(const x of c)if(String(h[i]).toLowerCase().trim()===String(x).toLowerCase().trim()||String(h[i]).toLowerCase().includes(String(x).toLowerCase()))return i;return -1;}
function v_(r,i){return i>=0?r[i]:'';}
function clean_(v){return v==null?'':String(v).replace(/\u200b/g,'').trim();}
function first_(r,cols){const list=Array.isArray(cols)?cols:[cols];for(const c of list){const x=clean_(v_(r,c));if(x)return x;}return '';}
function yes_(v){return v===1||v===true||['1','yes','true','yes (1)'].includes(clean_(v).toLowerCase());}
function canonicalFacility_(s){let x=clean_(s).toLowerCase().replace(/\s+/g,' ');
  if(x==='maternidade provincial de malanje')return 'maternidade provincial de malanje';
  if(x==='centro de saúde 5 de abril')return 'centro de saúde 5 de abril 2';
  return x;
}
function countBy_(rows,col){const m={};rows.forEach(r=>{const k=clean_(v_(r,col))||'Not recorded';m[k]=(m[k]||0)+1;});return Object.keys(m).map(label=>({label,count:m[label]})).sort((a,b)=>b.count-a.count);}
function countYesBy_(rows,g,y){const m={};rows.forEach(r=>{const k=clean_(v_(r,g))||'Not recorded';m[k]=m[k]||{label:k,total:0,cases:0};m[k].total++;if(yes_(v_(r,y)))m[k].cases++;});return Object.values(m).sort((a,b)=>a.label.localeCompare(b.label));}
function groupFacility_(rows,p,f){const m={};rows.forEach(r=>{const province=clean_(v_(r,p))||'Not recorded',facility=clean_(v_(r,f))||'Not recorded',k=province+'|'+facility;m[k]=m[k]||{province,facility,count:0};m[k].count++;});return Object.values(m).sort((a,b)=>b.count-a.count);}
function countByDynamic_(rows,cols){const m={};rows.forEach(r=>{const k=first_(r,cols)||'Not recorded';m[k]=(m[k]||0)+1;});return Object.keys(m).map(label=>({label,count:m[label]})).sort((a,b)=>b.count-a.count);}
function groupFacilityDynamic_(rows,p,f){const m={};rows.forEach(r=>{const province=first_(r,p)||'Not recorded',facility=first_(r,f)||'Not recorded',k=province+'|'+facility;m[k]=m[k]||{province,facility,count:0};m[k].count++;});return Object.values(m).sort((a,b)=>b.count-a.count);}
function duplicateStats_(rows,col){const m={};rows.forEach(r=>{const k=clean_(v_(r,col));if(k)m[k]=(m[k]||0)+1;});const repeated=Object.values(m).filter(n=>n>1);return{ids:repeated.length,rows:repeated.reduce((a,n)=>a+n,0)};}
