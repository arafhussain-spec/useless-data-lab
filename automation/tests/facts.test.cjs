const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {activeCatalog}=require('../catalog.cjs'),{render}=require('../render.cjs'),{preflight,review,verifyArchive,fileDigest,registry,digest}=require('../review.cjs');
const {factChecks}=require('../fact-check.cjs');
test('all active discoveries have approved record hashes and complete source evidence',()=>{
 for(const fact of activeCatalog){
  const r=preflight(fact);assert.deepEqual(r.errors,[],fact.id);
  assert.equal(r.evidence.kind,'source_reviewed_fact');assert.ok(r.evidence.extracted_evidence);
  assert.ok(factChecks(fact).every(x=>x.ok));
 }
});
test('blocked source spoofing, rewritten captions, changed numbers and an invalid derivation',()=>{
 const p=activeCatalog.find(x=>x.calc?.op==='ratio');
 assert.ok(preflight({...p,caption:p.caption+' Fake claim'}).errors.some(e=>e.includes('reviewed_content')));
 assert.ok(preflight({...p,hero:'999 times'}).errors.some(e=>e.includes('reviewed_content')));
 assert.ok(preflight({...p,source:{...p.source,url:'https://evil.example/'} }).errors.some(e=>e.includes('source_origin')));
 assert.ok(preflight({...p,calc:{...p.calc,result:999}}).errors.some(e=>e.includes('derived_math')));
 const reg=registry();delete reg.entries[p.id];
 assert.ok(preflight(p,{posts:{}},reg).errors.some(e=>e.includes('reviewed_content')));
});
test('fact-first graphic and caption pass full OCR and archive validation; changed caption rejected',async()=>{
 const p=activeCatalog[0],dir=fs.mkdtempSync(path.join(os.tmpdir(),'udl-fact-test-'));
 try{
  const m=await render(p,dir),r=await review(p,m,dir,{posts:{}});
  assert.equal(r.decision,'PASS',JSON.stringify(r.errors));assert.equal(Object.values(r.visual_checks).flat().length,7);
  const rp=path.join(dir,'review.json');fs.writeFileSync(rp,JSON.stringify(r));
  await verifyArchive(m,dir,{review_sha256:fileDigest(rp),fingerprint:r.fingerprint});
  await assert.rejects(()=>verifyArchive({...m,caption:m.caption+' fake'},dir,{review_sha256:fileDigest(rp),fingerprint:r.fingerprint}),/changed/);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
