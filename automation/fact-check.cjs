// Machine checks enforce integrity of a human-reviewed evidence record, not autonomous fact verification.
// Each new discovery requires a reviewed source, specific evidence extraction and a pinned record hash.
const sourceHosts=new Set(['www.usmint.gov','www.qrcode.com','www.bls.gov','www.itu.int','www.unep.org','aa.usno.navy.mil','facts.usps.com','www.nasa.gov','www.nist.gov','www.usgs.gov','www.icao.int','support.gs1.org']);
function factChecks(p){
 const checks=[];
 const check=(ok,code,detail)=>checks.push({ok:!!ok,code,detail});
 let url;try{url=new URL(p.source?.url)}catch{}
 check(url?.protocol==='https:'&&sourceHosts.has(url.hostname)&&!url.username&&!url.password,'source_origin','Recognized primary or official institutional source over HTTPS');
 check(typeof p.source?.name==='string'&&p.source.name.length>5&&typeof p.source?.locator==='string'&&p.source.locator.length>12&&/^\d{4}-\d{2}-\d{2}$/.test(p.source?.reviewedOn||''),'source_locator','Publisher, precise section and date of editorial source review');
 check(typeof p.evidence==='string'&&p.evidence.length>45&&typeof p.scope==='string'&&p.scope.length>20&&['observed','standard'].includes(p.kind),'evidence_scope','Extracted evidence, explicit units/population/period or standard scope');
 check(typeof p.caption==='string'&&p.caption.includes(p.source?.url)&&p.caption.includes(p.source?.name)&&p.caption.length>=300&&p.caption.length<=1400&&p.caption.split('\n\n').length>=4,'caption_quality','Hook, explanation, scope/interpretation and exact source attribution in the reviewed caption');
 check(typeof p.hero==='string'&&p.hero.length<=20&&typeof p.heroLabel==='string'&&p.heroLabel.length<=50&&Array.isArray(p.detail)&&p.detail.length===2&&p.detail.every(x=>typeof x==='string'&&x.length<=50),'readability','Concise numerical result, context and two readable supporting lines');
 if(p.calc){
  const {op,inputs,result,decimals}=p.calc;
  let value;
  if(op==='ratio'&&Number.isFinite(inputs?.numerator)&&Number.isFinite(inputs?.denominator)&&inputs.denominator>0)value=inputs.numerator/inputs.denominator;
  if(op==='gregorian'&&inputs?.period===400)value=Array.from({length:400},(_,i)=>i+1).filter(y=>y%4===0&&(y%100!==0||y%400===0)).length;
  const valid=Number.isInteger(decimals)&&decimals>=0&&decimals<=4&&Number.isFinite(result)&&Number.isFinite(value);
  const rounded=valid?Number(value.toFixed(decimals)):NaN;
  check(valid&&rounded===result&&p.hero.startsWith(String(result)+' '),'derived_math','Independent arithmetic reproduces the displayed result from cited values');
 }
 return checks;
}
module.exports={factChecks};
