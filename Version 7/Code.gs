/**
 * ANGOLA PPH STUDY ANALYTICS PORTAL — v3
 * Bound Apps Script project. Browser receives aggregate indicators only.
 * Sheets: PPH_Data, Supervisor_Data, Commodity_Data.
 */
const CFG = {
  title: 'Angola PPH | Study Analytics Portal',
  tz: 'Africa/Luanda',
  sheets: { pph: 'PPH_Data', supervisor: 'Supervisor_Data', commodity: 'Commodity_Data' },
  targets: [
    {province:'Luanda',facility:'Azancot de Menezes Hospital',target:720},
    {province:'Luanda',facility:'Maternidade Lucrecia Paím',target:660},
    {province:'Luanda',facility:'Hospital Augusto Ngangula',target:540},
    {province:'Luanda',facility:'Hospital Geral dos Cajueiros',target:200},
    {province:'Luanda',facility:'Hospital Materno-Infantil do Chimbicado',target:100},
    {province:'Luanda',facility:'Hospital Municipal de Cacuaco',target:120},
    {province:'Luanda',facility:'Centro Materno Infantil Wenji Maka',target:100},
    {province:'Luanda',facility:'Centro de Saúde de Referência Vila da Mata',target:100},
    {province:'Namibe',facility:'Hospital Provincial Materno Infantil Liepey',target:160},
    {province:'Namibe',facility:'Hospital Municipal do Tombua',target:100},
    {province:'Namibe',facility:'Centro de Saúde 5 de Abril 2',target:100},
    {province:'Malanje',facility:'Maternidade Provincial de Malanje',target:160},
    {province:'Malanje',facility:'Hospital Municipal de Malanje',target:100},
    {province:'Malanje',facility:'Centro de Saúde Materno-Infantil',target:100},
    {province:'Bengo',facility:'Hospital Provincial do Bengo',target:140},
    {province:'Bengo',facility:'Hospital Municipal do Dande',target:100},
    {province:'Bengo',facility:'Centro de Saúde do Capiri',target:100}
  ],
  supervisorTarget:68,
  commodityTarget:17,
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
  const allP=pph.rows, provinceList=['Luanda','Malanje','Namibe','Bengo'];
  const selectedProvince=filters.province||'', selectedFacility=filters.facility||'', caseFilter=filters.pphCase||'';
  const facilityPairs={};
  function addFacilities(rows,pi,fi){rows.forEach(r=>{const province=clean_(v_(r,pi)),facility=clean_(v_(r,fi));if(province&&facility)facilityPairs[province+'|'+canonicalFacility_(facility)]={province,facility};});}
  addFacilities(pph.rows,pc.province,pc.facility);addFacilities(sup.rows,firstCol_(sup.headers,['i - Province']),firstCol_(sup.headers,['iii - Health facility name']));
  addFacilities(com.rows,cc.province,cc.facility);
  const facilityList=Object.values(facilityPairs).filter(x=>!selectedProvince||x.province===selectedProvince).map(x=>x.facility).sort();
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
  const facilityActual={};
  basePRows.forEach(r=>{const province=clean_(v_(r,pc.province)),facility=clean_(v_(r,pc.facility));const key=province+'|'+canonicalFacility_(facility);facilityActual[key]=(facilityActual[key]||0)+1;});
  const targetActual=targetRows.reduce((sum,t)=>sum+(facilityActual[t.province+'|'+canonicalFacility_(t.facility)]||0),0);
  const remaining=Math.max(0,target-targetActual);
  const targetActualByProvince=CFG.targets.map(t=>t.province).filter((v,i,a)=>a.indexOf(v)===i).map(province=>({label:province,count:targetRows.filter(t=>t.province===province).reduce((sum,t)=>sum+(facilityActual[t.province+'|'+canonicalFacility_(t.facility)]||0),0)}));
  const allFacilityRows=Object.values(facilityPairs).filter(x=>(!selectedProvince||x.province===selectedProvince)&&(!selectedFacility||canonicalFacility_(x.facility)===canonicalFacility_(selectedFacility)));
  const facilityRows=allFacilityRows.map(x=>{const t=CFG.targets.find(z=>z.province===x.province&&canonicalFacility_(z.facility)===canonicalFacility_(x.facility));return {province:x.province,facility:x.facility,target:t?t.target:null,supervisorTarget:t?4:null,commodityTarget:t?1:null,actual:facilityActual[x.province+'|'+canonicalFacility_(x.facility)]||0};});
  const extras=facilityRows.filter(x=>x.target===null);
  const provinceStats=countBy_(pRows,pc.province);
  const pphByProvince=countYesBy_(pRows,pc.province,pc.final);
  const bloodStats=countBy_(pRows,pc.blood),motherStats=countBy_(pRows,pc.mother),babyStats=countBy_(pRows,pc.baby),diagnosedStats=countBy_(pRows,pc.diagnosed);
  const supPartBPromptCol=findCol_(sup.headers,['Do you want to complete Part B (haemorrhage cart / supplies cabinet audit) now?']);
  const completedSupRows=sRows.filter(r=>isSupCompleted_(r,sc,supPartBPromptCol));
  const supPartA=sRows.filter(r=>String(first_(r,sc.part)).toLowerCase().includes('part a')).length;
  const supPartB=sRows.filter(r=>String(first_(r,sc.part)).toLowerCase().includes('part b')).length;
  const comProvince=countBy_(cRows,cc.province),comFacility=groupFacility_(cRows,cc.province,cc.facility);
  const pphFacilities=new Set(basePRows.map(r=>clean_(v_(r,pc.province))+'|'+canonicalFacility_(clean_(v_(r,pc.facility)))));
  const approvedRepresented=CFG.targets.filter(t=>pphFacilities.has(t.province+'|'+canonicalFacility_(t.facility))).length;

  return {
    updatedAt:Utilities.formatDate(new Date(),CFG.tz,'dd MMM yyyy, HH:mm'),
    filters:{provinces:provinceList,facilities:facilityList,pphCases:['Yes','No']},
    selected:{province:selectedProvince,facility:selectedFacility,pphCase:caseFilter},
    overview:{
      pph:{records:pRows.length,cases:pphCases,rate:pRows.length?pphCases/pRows.length:0,target,targetActual,remaining,achievement:target?targetActual/target:0,facilityCount:approvedRepresented,allFacilityEntries:allFacilityRows.length},
      supervisor:{completed:completedSupRows.length,target:CFG.supervisorTarget,partAActivities:supPartA,partBActivities:supPartB,facilities:new Set(sRows.map(r=>first_(r,[sc.facility,sc.facilityAlt])).filter(Boolean)).size},
      commodity:{assessments:cRows.length,target:CFG.commodityTarget,facilities:new Set(cRows.map(r=>clean_(v_(r,cc.facility))).filter(Boolean)).size},
      dataQuality:{missingIds:basePRows.filter(r=>!clean_(v_(r,pc.id))).length,duplicateRows:duplicateStats_(basePRows,pc.id).rows,duplicateIdentifiers:duplicateStats_(basePRows,pc.id).ids,missingFacility:basePRows.filter(r=>!clean_(v_(r,pc.facility))).length}
    },
    pph:{targetActualByProvince,provinceStats,pphByProvince,bloodStats,motherStats,babyStats,diagnosedStats},
    supervisor:{partA:supPartA,partB:supPartB,completed:completedSupRows.length,target:CFG.supervisorTarget,provinceStats:countByDynamic_(completedSupRows,[sc.province,sc.provinceAlt]),facilityStats:groupFacilityDynamic_(completedSupRows,[sc.province,sc.provinceAlt],[sc.facility,sc.facilityAlt])},
    commodity:{provinceStats:comProvince,facilityStats:comFacility,assessments:cRows.length,target:CFG.commodityTarget},
    targets:facilityRows,
    notes:[
      'Approved targets are based on the 30 November 2026 reporting deck: 3,600 PPH records, 68 completed Supervisor Checklist submissions and 17 Commodity Checklist assessments.',
      'Facilities appearing in the source tabs are displayed dynamically. Facilities without an approved target remain visible but are excluded from target, gap and achievement calculations.',
      'A completed Supervisor Checklist submission requires Part A and Part B. Part A-only entries are not counted as completed submissions.',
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

function firstCol_(headers,names){return findCol_(headers,names);}
function isSupCompleted_(r,sc,yesCol){
  // Part A and the optional Part B cart audit are captured within one ODK submission when completed together.
  return String(first_(r,sc.part)).toLowerCase().includes('part a') && yes_(v_(r,yesCol));
}
