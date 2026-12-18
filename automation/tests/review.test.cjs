const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {catalog}=require('../catalog.cjs'),{preflight,review,registry,verifyArchive,fileDigest}=require('../review.cjs'),{render}=require('../render.cjs'),{canPublishToday}=require('../pipeline.cjs');
test('all 66 approved catalog topics pass provenance, relevance, calculation and uniqueness',()=>{for(const p of catalog){const r=preflight(p);assert.deepEqual(r.errors,[],p.id+JSON.stringify(r.errors));assert.ok(r.evidence.source);assert.ok(r.checks.length>=5)}});
test('gates modified assumptions, unknown empirical claims, and duplicate topics',()=>{
 const p=catalog.find(x=>x.type);assert.ok(preflight({...p,actions:p.actions+1}).errors.some(e=>e.includes('reviewed_content')));
 assert.ok(preflight({id:'made-up-study',title:'New Survey of People',type:'empirical',source:'https://example.test'}).errors.some(e=>e.includes('source_classification')));
 assert.ok(preflight({...p,id:'copy-model'}).errors.some(e=>e.includes('unique_topic')));
 assert.ok(preflight(p,{posts:{old:{status:'published',title:p.title}}}).errors.some(e=>e.includes('publication_relevance')))
});
test('changed source artwork cannot pass provenance',()=>{const p=catalog[1],reg=registry();reg.entries[p.id].asset_hashes[p.files[0]]='fake';assert.ok(preflight(p,{posts:{}},reg).errors.some(e=>e.includes('asset_provenance')))});
test('rendered caption tampering, missing media and archival byte changes are blocked',async()=>{
 const post=catalog[2],dir=fs.mkdtempSync(path.join(os.tmpdir(),'udl-review-'));
 try{
 const manifest=await render(post,dir);const report=await review(post,manifest,dir,{posts:{}});assert.equal(report.decision,'PASS');
 const bad=await review(post,{...manifest,caption:manifest.caption+' Fabricated survey.'},dir,{posts:{}});assert.equal(bad.decision,'BLOCKED');
 const rp=path.join(dir,'review.json');fs.writeFileSync(rp,JSON.stringify(report));const ledger={review_sha256:fileDigest(rp),fingerprint:report.fingerprint};
 await verifyArchive(manifest,dir,ledger);
 await assert.rejects(()=>verifyArchive({...manifest,media:[...manifest.media].reverse()},dir,ledger),/changed/);
 fs.appendFileSync(path.join(dir,manifest.media[0]),'changed');
 await assert.rejects(()=>verifyArchive(manifest,dir,ledger),/changed/);
 fs.rmSync(path.join(dir,manifest.media[1]));const missing=await review(post,manifest,dir,{posts:{}});assert.equal(missing.decision,'BLOCKED')
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('at most one post per Istanbul calendar day, including UTC crossover',()=>{
 const state={posts:{p:{status:'published',published_at:'2026-12-18T22:35:00Z'}}}; // Dec 19, 01:35 Istanbul
 assert.equal(canPublishToday(state,new Date('2026-12-19T15:17:00Z')),false);
 assert.equal(canPublishToday(state,new Date('2026-12-19T22:00:00Z')),true);
 assert.equal(canPublishToday({posts:{}},new Date('2026-12-19T15:17:00Z')),true);
});
