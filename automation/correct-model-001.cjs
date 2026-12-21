const fs=require('node:fs'),path=require('node:path');
const {catalog}=require('./catalog.cjs');
const {load}=require('./pipeline.cjs');
const {review,verifyArchive,fileDigest,sha256}=require('./review.cjs');
const {client}=require('./instagram.cjs');
const root=path.resolve(__dirname,'..'),folder='corrections/model-001',dir=path.join(root,folder),recordPath=path.join(dir,'record.json');
const post=catalog.find(x=>x.id==='model-001'),originalId='17897582394618214',imageHash='9ff6ab55c30d84f26918b6b803b4be1282586124f0a5b7c86daf497c24d3e4cd';
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
function guard(){
 if(process.env.GITHUB_REPOSITORY!=='arafhussain-spec/useless-data-lab'||process.env.GITHUB_REF_NAME!=='main'||!/^\d+$/.test(process.env.GITHUB_RUN_ID||''))throw Error('Wrong correction environment');
 const state=load(),old=state.posts[post.id];
 if(!old||old.status!=='published'||old.media_id!==originalId||Object.values(state.posts).some(p=>p.status==='in_flight'))throw Error('Original record changed or another publication needs reconciliation');
 if(JSON.stringify(manifest)!==JSON.stringify(JSON.parse(fs.readFileSync(path.join(root,'published_media/model-001/manifest.json'),'utf8'))))throw Error('Correction caption or model differs from the original');
 if(fileDigest(path.join(dir,'01.jpg'))!==imageHash)throw Error('Correction asset differs from approved image');
 return state;
}
function writeRecord(r){fs.writeFileSync(recordPath,JSON.stringify(r,null,2)+'\n')}
async function claim(){
 const state=guard();if(fs.existsSync(recordPath))throw Error('Correction already claimed or published; no retries without reconciliation');
 const report=await review(post,manifest,dir,state);
 fs.writeFileSync(path.join(dir,'review.json'),JSON.stringify(report,null,2)+'\n');
 if(report.decision!=='PASS')throw Error('Correction blocked: '+report.errors.join('; '));
 writeRecord({status:'in_flight',id:post.id,title:post.title,reason:'User-authorized replacement of the text-defective rendered JPEG',original_media_id:originalId,original_archive_status:'pending',approved_image_sha256:imageHash,fingerprint:report.fingerprint,review_sha256:fileDigest(path.join(dir,'review.json')),claimed_at:new Date().toISOString(),run_id:process.env.GITHUB_RUN_ID});
 console.log('Corrected image passed editorial/OCR review; one-time correction claimed.');
}
async function publish(){
 guard();const record=JSON.parse(fs.readFileSync(recordPath,'utf8'));
 if(record.status!=='in_flight'||record.run_id!==process.env.GITHUB_RUN_ID||record.original_media_id!==originalId)throw Error('No unique correction claim for this run');
 if(process.env.UDL_AUTOPUBLISH!=='true'||process.env.IG_EXPECTED_USERNAME!=='uselessdatalabs')throw Error('UDL publishing or account verification not configured');
 const proof=await verifyArchive(manifest,dir,record);
 const commit=process.env.MEDIA_COMMIT;if(!/^[a-f0-9]{40}$/.test(commit||''))throw Error('Invalid immutable media commit');
 const url='https://raw.githubusercontent.com/arafhussain-spec/useless-data-lab/'+commit+'/'+folder+'/01.jpg';
 let verified=false;
 for(let i=0;i<8;i++){
  try{const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(r.ok){const b=new Uint8Array(await r.arrayBuffer());if(b[0]===255&&b[1]===216&&sha256(b)===proof.media_sha256['01.jpg']){verified=true;break}}}catch{}
  await new Promise(r=>setTimeout(r,4000));
 }
 if(!verified)throw Error('Corrected image unavailable at immutable public HTTPS URL');
 const api=client({token:process.env.IG_ACCESS_TOKEN,userId:process.env.IG_USER_ID,version:process.env.IG_API_VERSION,mode:process.env.IG_API_MODE});
 const account=await api.verifyAccount('uselessdatalabs');console.log('Verified @'+account.username);
 const id=await api.publish({urls:[url],caption:manifest.caption});
 writeRecord({...record,status:'published',replacement_media_id:id,published_at:new Date().toISOString()});
 console.log('Confirmed corrected Instagram media ID: '+id);
}
const method=process.argv[2];
Promise.resolve().then(()=>{if(method==='claim')return claim();if(method==='publish')return publish();throw Error('Choose claim or publish')}).catch(e=>{console.error(e.message);process.exitCode=1});
