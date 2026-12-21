/*
 Editorial gate: source-reviewed facts and preserved historical models/launch assets.
 A reachable URL or an AI assertion is never treated as verified empirical evidence.
 */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {loadImage}=require('@napi-rs/canvas');
const {inspectImage}=require('./visual-check.cjs');
const {factChecks}=require('./fact-check.cjs');
const {catalog,calculate,formatNumber}=require('./catalog.cjs');
const root=path.resolve(__dirname,'..');
const registryPath=path.join(__dirname,'reviewed-catalog.json');
const sha256=value=>crypto.createHash('sha256').update(value).digest('hex');
function canonical(v){
 if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
 if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
 return JSON.stringify(v);
}
const digest=v=>sha256(canonical(v));
const fileDigest=p=>sha256(fs.readFileSync(p));
const normalize=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const eq=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=Math.max(1e-10,Math.abs(b)*1e-10);
const notes={
 'launch-01-manifesto':{kind:'editorial',rationale:'Brand introduction and scientific-satire manifesto; no measured-data claim.'},
 'launch-02-scroll':{kind:'illustrative_model',rationale:'Everyday digital motion as a distance calculation.',inputs:{swipes:300,cm:6,days:365},claim:'6.57 km',calculate:a=>a.swipes*a.cm*a.days/100000,unit:'km'},
 'launch-03-socks':{kind:'illustrative_model',rationale:'Laundry mystery illustrates an independent probability model.',inputs:{pairs:12,p:0.02,washes:20},claim:'5.35',calculate:a=>a.pairs*Math.pow(1-a.p,2*a.washes),unit:'expected intact pairs'},
 'launch-04-coffee':{kind:'illustrative_model',rationale:'Everyday coffee breaks converted into an annual time budget.',inputs:{cups:3,minutes:8,days:300},claim:'120 hours',calculate:a=>a.cups*a.minutes*a.days/60,unit:'hours'},
 'launch-05-coin':{kind:'illustrative_model',rationale:'A fair-coin probability example explains coincidences.',inputs:{trials:50,heads:5},claim:'79.56%',calculate:a=>100*(1-(1-Math.pow(0.5,a.heads))**a.trials),unit:'percent'},
 'launch-06-queue':{kind:'illustrative_model',rationale:'Waiting time aggregated across an explicitly hypothetical year.',inputs:{queues:4,minutes:7,days:250},claim:'116.7 hours',calculate:a=>a.queues*a.minutes*a.days/60,unit:'hours'}
};
function evidenceFor(p){
 if(p.type==='fact'){
  if(!p.source||!p.evidence||!p.scope||!['observed','standard'].includes(p.kind))return null;
  return {kind:'source_reviewed_fact',rationale:'Source-grounded discovery connecting an ordinary experience to an unexpected measurement or standard.',source:p.source,scope:p.scope,extracted_evidence:p.evidence,classification:p.kind,inputs:p.calc?.inputs||{scope:p.scope},derivation:p.calc||null};
 }
 const n=notes[p.id];
 if(n){
  if(!p.files)return null;
  const {calculate:independent,...base}=n;
  return {...base,independent:independent?independent(n.inputs):null,source:'Original UDL launch campaign, internally authored assumptions and source artwork; no external empirical dataset.'}
 }
 if(!['time','distance','count'].includes(p.type)||p.files)return null;
 // Independent units conversion, separate from production model implementation.
 const perDay=p.actions*p.amount;
 const independent=p.type==='time'?perDay/60*p.days/60:p.type==='distance'?perDay/100*p.days/1000:perDay*p.days;
 return {
  kind:'illustrative_model',
  rationale:'Everyday activity converted into a transparent '+({time:'time budget',distance:'distance estimate',count:'cumulative count'}[p.type])+'.',
  source:'Original UDL hypothetical scenario in automation/catalog.cjs; no external empirical dataset.',
  inputs:{actions:p.actions,amount:p.amount,days:p.days},
  independent,
  unit:p.type==='time'?'hours':p.type==='distance'?'km':'occurrences'
 }
}
function registry(){return JSON.parse(fs.readFileSync(registryPath,'utf8'))}
function safeAsset(relative){
 const p=path.resolve(root,relative);
 if(!p.startsWith(root+path.sep)||!fs.existsSync(p))throw Error('Source asset missing or outside repository');
 return p;
}
function makeRecord(p){
 const evidence=evidenceFor(p);
 if(!evidence)throw Error('Unsupported evidence type for '+p.id);
 return {id:p.id,title:p.title,record_hash:digest(p),kind:evidence.kind,rationale:evidence.rationale,asset_hashes:Object.fromEntries((p.files||[]).map(a=>[a,fileDigest(safeAsset(a))]))};
}
function initialRegistry(){return {schema:1,policy:'Source-reviewed factual discoveries are the active queue. Historical records are preserved for audit. Each new or changed entry requires review against original evidence before registry updates.',entries:Object.fromEntries(catalog.map(p=>[p.id,makeRecord(p)]))}}
function preflight(post,state={posts:{}},reg=registry()){
 const errors=[],checks=[],evidence=evidenceFor(post),registered=reg.entries?.[post.id];
 const check=(ok,code,detail)=>{checks.push({check:code,passed:!!ok,detail});if(!ok)errors.push(code+': '+detail)};
 check(/^[a-z0-9-]+$/.test(post.id||'')&&typeof post.title==='string'&&post.title.length>=8&&post.title.length<=80,'identity','Valid topic ID and readable title');
 check(!!registered&&registered.record_hash===digest(post),'reviewed_content','Exact reviewed catalog record; unreviewed or modified topics are quarantined');
 check(!!evidence&&registered?.kind===evidence.kind,'source_classification','Approved source-reviewed factual record or preserved historical editorial/model');
 if(evidence){
  check(typeof registered?.rationale==='string'&&registered.rationale===evidence.rationale&&registered.rationale.length>20,'relevance','Reviewed connection to UDL everyday data, mathematics or scientific satire');
  if(evidence.kind==='source_reviewed_fact'){
   for(const v of factChecks(post))check(v.ok,v.code,v.detail);
  }else if(evidence.kind==='illustrative_model'){
   const a=evidence.inputs;
   const valid=Object.values(a).every(x=>Number.isFinite(x)&&x>0)&&Number.isFinite(evidence.independent)&&evidence.independent>=0;
   check(valid,'assumptions','Finite, explicit input assumptions and independent arithmetic');
   if(post.type){
    const d=calculate(post);
    check(eq(d.annual,evidence.independent)&&d.result.rows.every((r,i)=>eq(r.value,evidence.independent*[1,2,5,10,20][i])),'independent_math','Independent unit conversion agrees with all calculated annual and chart values');
    check(d.caption.includes('Illustrative calculation, not observed population data.')&&d.caption.includes(formatNumber(evidence.independent)+' '+evidence.unit),'claim_disclosure','Caption states the modeled result and explicitly disclaims observation');
   }else{
    const caption=String(post.caption||'');
    const displayed=evidence.claim;
    const formatted=post.id==='launch-06-queue'?formatNumber(evidence.independent,1):formatNumber(evidence.independent,2);
    check(displayed.includes(formatted)&&caption.includes(displayed),'independent_math','Launch caption agrees with independently recomputed headline');
    check(/hypothetical|illustrative|not measured|no actual|not consumption|exact probability/i.test(caption),'claim_disclosure','Launch caption explicitly distinguishes the result from observed data');
   }
  }else check(!/\d/.test(post.caption||''),'editorial_only','Brand introduction contains no numeric research claim');
  for(const asset of post.files||[]){let hash=null;try{hash=fileDigest(safeAsset(asset))}catch{}check(!!hash&&hash===registered?.asset_hashes?.[asset],'asset_provenance','Original approved source image matches its SHA-256: '+asset)}
 }
 const peers=catalog.filter(p=>p.id===post.id);
 check(peers.length===1,'unique_id','Catalog contains exactly one item with this ID');
 check(!catalog.some(p=>p.id!==post.id&&normalize(p.title)===normalize(post.title)),'unique_topic','No identical normalized title in the catalog');
 const fingerprint=digest({title:normalize(post.title),kind:evidence?.kind,inputs:evidence?.inputs,action:normalize(post.action)});
 check(!Object.entries(state.posts||{}).some(([id,status])=>id!==post.id&&status.status==='published'&&(status.fingerprint===fingerprint||normalize(status.title)===normalize(post.title))),'publication_relevance','No identical title or content fingerprint already published');
 return {errors,checks,evidence,fingerprint};
}
async function review(post,rendered,dir,state,reg){
 const result=preflight(post,state,reg);
 const {checks,errors,evidence,fingerprint}=result;
 const check=(ok,code,detail)=>{checks.push({check:code,passed:!!ok,detail});if(!ok)errors.push(code+': '+detail)};
 const expectedCaption=post.type&&post.type!=='fact'&&evidenceFor(post)?calculate(post).caption:post.caption;
 check(typeof rendered.caption==='string'&&rendered.caption===expectedCaption&&rendered.caption.length<=2000,'caption_integrity','Rendered caption exactly matches the reviewed evidence record or historical campaign');
 check(rendered.id===post.id&&rendered.title===post.title,'manifest_identity','Manifest represents the reviewed topic');
 const expectedCount=post.files?post.files.length:post.format==='carousel'?3:1;
 check(Array.isArray(rendered.media)&&rendered.media.length===expectedCount&&rendered.media.every((n,i)=>n===String(i+1).padStart(2,'0')+'.jpg'),'media_count','Exact expected slide count and order');
 const hashes={},visual={};
 for(const n of rendered.media||[]){
  if(!/^\d\d\.jpg$/.test(n)){check(false,'media_filename','Untrusted media name');continue}
  let ok=false;
  try{const asset=path.join(dir,n),b=fs.readFileSync(asset),img=await loadImage(b);ok=b[0]===255&&b[1]===216&&b.length<8e6&&img.width===1080&&img.height===1350;hashes[n]=sha256(b)}catch{}
  check(ok,'media_integrity',n+' is a decoded 1080 × 1350 JPEG under 8 MB');
  if(ok&&post.type){
   const regions=await inspectImage(post,Number(n.slice(0,2))-1,path.join(dir,n));
   visual[n]=regions;
   for(const region of regions)check(region.passed,'visible_text',n+' '+region.name+(region.passed?' confirmed in image pixels':': expected text not verified: '+region.missing.join(' / ')));
  }
 }
 return {
  schema:1,reviewed_at:new Date().toISOString(),id:post.id,title:post.title,decision:errors.length?'BLOCKED':'PASS',errors,checks,
  provenance:evidence||{kind:'unverified',source:'No supported evidence; publication prohibited.'},
  fingerprint,record_hash:digest(post),caption_sha256:sha256(String(rendered.caption||'')),media_order:[...(rendered.media||[])],media_sha256:hashes,visual_checks:visual,
  limitation:'Checks the exact source-reviewed record, evidence attribution, scope, supported calculation, caption and media bytes, plus critical text in actual JPEGs. Source extraction is editorially verified at review time; this automated integrity gate does not independently browse sources or guarantee semantic truth.'
 };
}
async function verifyArchive(current,dir,ledger,reg){
 const reportPath=path.join(dir,'review.json');
 const report=JSON.parse(fs.readFileSync(reportPath,'utf8'));
 if(report.decision!=='PASS'||report.id!==current.id||fileDigest(reportPath)!==ledger.review_sha256)throw Error('Editorial review report missing, blocked, or modified');
 const post=catalog.find(x=>x.id===current.id);if(!post)throw Error('Reviewed catalog item missing');
 if(report.record_hash!==digest(post)||report.caption_sha256!==sha256(current.caption)||!Array.isArray(current.media)||current.media.length!==Object.keys(report.media_sha256).length||digest(current.media)!==digest(report.media_order)||new Set(current.media).size!==current.media.length)throw Error('Reviewed content or caption changed');
 for(const n of current.media)if(!/^\d\d\.jpg$/.test(n)||report.media_sha256[n]!==fileDigest(path.join(dir,n)))throw Error('Image changed after checkpoint');
 const fresh=await review(post,current,dir,{posts:{}},reg);
 if(fresh.decision!=='PASS'||fresh.fingerprint!==report.fingerprint||fresh.fingerprint!==ledger.fingerprint)throw Error('Editorial checkpoint did not pass revalidation');
 return report;
}
module.exports={initialRegistry,makeRecord,registry,preflight,review,verifyArchive,fileDigest,sha256,digest};

