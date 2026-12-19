const fs=require('node:fs'),path=require('node:path'),{catalog}=require('./catalog.cjs'),{render}=require('./render.cjs');
const root=path.resolve(__dirname,'..'),statePath=path.join(__dirname,'state.json');
const {preflight,review,fileDigest}=require('./review.cjs');
const failurePath=path.join(__dirname,'review-failure.json');
const load=()=>JSON.parse(fs.readFileSync(statePath,'utf8'));
const save=state=>{const tmp=statePath+'.tmp';fs.writeFileSync(tmp,JSON.stringify(state,null,2)+'\n');fs.renameSync(tmp,statePath)};
function next(state){const blocked=Object.entries(state.posts).find(([,x])=>x.status==='in_flight');if(blocked)throw Error('Unreconciled publication '+blocked[0]+'. Verify Instagram before another attempt.');return catalog.find(x=>state.posts[x.id]?.status!=='published')}
function istanbulDay(value){
 const f=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'});
 const t=Object.fromEntries(f.formatToParts(new Date(value)).map(x=>[x.type,x.value]));return t.year+'-'+t.month+'-'+t.day;
}
function canPublishToday(state,now=new Date()){
 const today=istanbulDay(now);return !Object.values(state.posts||{}).some(x=>x.status==='published'&&x.published_at&&istanbulDay(x.published_at)===today)
}
// Single, explicitly authorized launch validation; cannot enable a recurring extra post.
function canPublishForMode(state,id,now=new Date(),env=process.env){
 if(env.UDL_SECOND_TEST!=='true')return canPublishToday(state,now);
 const posts=state.posts||{},first=posts['launch-01-manifesto'],second=posts['launch-02-scroll'];
 return Boolean(env.GITHUB_EVENT_NAME==='workflow_dispatch'&&env.GITHUB_RUN_ID&&
  istanbulDay(now)==='2026-12-19'&&id==='launch-02-scroll'&&
  first?.status==='published'&&first.published_at&&istanbulDay(first.published_at)==='2026-12-19'&&
  Object.keys(posts).every(key=>key==='launch-01-manifesto'||key==='launch-02-scroll')&&
  (!second||(second.status==='in_flight'&&second.run_id===env.GITHUB_RUN_ID)));
}
function quarantine(post,report){
 const minimal={id:post.id,title:post.title,decision:'BLOCKED',errors:report.errors||['Checkpoint failure'],reviewed_at:new Date().toISOString()};
 fs.writeFileSync(failurePath,JSON.stringify(minimal,null,2)+'\n');
 throw Error('Editorial checkpoint blocked '+post.id+'. Review required.');
}
async function prepare({live=false,dryDir='automation-preview'}={}){
 fs.rmSync(failurePath,{force:true});
 const state=load(),post=next(state);if(!post){console.log('Queue exhausted; no post generated.');return null}
 if(live&&!canPublishForMode(state,post.id)){console.log('Daily limit or one-time test conditions not met; skip.');return null}
 let prelim;try{prelim=preflight(post,state)}catch{quarantine(post,{errors:['Unverifiable or invalid assumptions/source metadata']})}
 if(prelim.errors.length)quarantine(post,prelim);
 const dir=path.join(root,live?'published_media':dryDir,post.id);
 let rendered,report;
 try{rendered=await render(post,dir);report=await review(post,rendered,dir,state)}catch{quarantine(post,{errors:['Rendering or evidence-validation failure; inspect local inputs and assets']})}
 fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(rendered,null,2)+'\n');
 const reportPath=path.join(dir,'review.json');fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');
 if(report.decision!=='PASS')quarantine(post,report);
 if(live){state.posts[post.id]={status:'in_flight',title:post.title,fingerprint:report.fingerprint,review_sha256:fileDigest(reportPath),claimed_at:new Date().toISOString(),run_id:process.env.GITHUB_RUN_ID||'local'};save(state)}
 fs.writeFileSync(path.join(root,live?'automation/current.json':'automation-preview-selection.json'),JSON.stringify({id:post.id,folder:path.relative(root,dir).replaceAll(path.sep,'/'),...rendered},null,2)+'\n');
 console.log((live?'Prepared live: ':'Prepared preview: ')+post.id);return rendered
}
function reconcile(id,mediaId){const state=load();if(state.posts[id]?.status!=='in_flight')throw Error('No matching in-flight publication');if(!mediaId||!/^\d+$/.test(mediaId))throw Error('A verified Instagram media ID is required');state.posts[id]={...state.posts[id],status:'published',media_id:mediaId,published_at:new Date().toISOString()};save(state)}
function resetConfirmed(id,confirm){if(confirm!=='CONFIRMED_NOT_PUBLISHED')throw Error('Verify the post does not exist on Instagram before resetting');const state=load();if(state.posts[id]?.status!=='in_flight')throw Error('No matching in-flight publication');delete state.posts[id];save(state)}
if(require.main===module){const [cmd,...args]=process.argv.slice(2);try{if(cmd==='prepare')prepare({live:args.includes('--live')}).catch(e=>{console.error(e.message);process.exitCode=1});else if(cmd==='reconcile')reconcile(...args);else if(cmd==='reset-confirmed')resetConfirmed(...args);else throw Error('Use prepare, reconcile, or reset-confirmed')}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={prepare,next,reconcile,resetConfirmed,load,save,canPublishToday,canPublishForMode,istanbulDay};
