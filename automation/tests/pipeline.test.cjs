const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path');
const {catalog,calculate}=require('../catalog.cjs'),{next}=require('../pipeline.cjs'),{render}=require('../render.cjs'),{client}=require('../instagram.cjs');
test('66 unique posts and all model values are finite and positive',()=>{assert.equal(catalog.length,66);assert.equal(new Set(catalog.map(x=>x.id)).size,66);for(const p of catalog.filter(p=>p.type)){const d=calculate(p);assert.ok(d.annual>0 && Number.isFinite(d.annual));assert.ok(d.caption.includes('not observed population data'));assert.equal(d.result.rows.at(-1).value,d.annual*20)}});
test('queue advances after success, and fails closed when a publication is unresolved',()=>{assert.equal(next({posts:{}}).id,catalog[0].id);assert.equal(next({posts:{[catalog[0].id]:{status:'published'}}}).id,catalog[1].id);assert.throws(()=>next({posts:{[catalog[0].id]:{status:'in_flight'}}}),/Unreconciled/);assert.equal(next({posts:Object.fromEntries(catalog.map(p=>[p.id,{status:'published'}]))}),undefined)});
test('render launch and all dynamic layouts to real JPEG',async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'udl-test-'));try{for(const post of [catalog[0],catalog[2],...['analytical','poster','carousel'].map(f=>catalog.find(p=>p.format===f))]){const p=path.join(dir,post.id);const m=await render(post,p);assert.ok(m.media.length>=1);for(const n of m.media){const b=fs.readFileSync(path.join(p,n));assert.equal(b[0],255);assert.equal(b[1],216);assert.ok(b.length<8e6)}}}finally{fs.rmSync(dir,{recursive:true,force:true})}});
function fake(){let id=100,requests=[];return {requests,fetcher:async(url,opt)=>{const p=new URL(url).pathname;requests.push({p,method:opt.method,body:opt.body?Object.fromEntries(opt.body):{}});assert.equal(opt.headers.Authorization,'Bearer test');assert.equal(new URL(url).hostname,'graph.facebook.com');assert.equal(opt.redirect,'error');return {ok:true,status:200,json:async()=>opt.method==='GET'?{status_code:'FINISHED'}:{id:String(++id)}}}}}
test('single image creates a container, waits, and publishes once',async()=>{const f=fake(),api=client({token:'test',userId:'1',version:'v1.0',mode:'unified',fetcher:f.fetcher,delay:async()=>{}});assert.equal(await api.publish({urls:['https://example.test/1.jpg'],caption:'Sample'}),'102');assert.equal(f.requests.length,3);assert.equal(f.requests[0].body.image_url,'https://example.test/1.jpg');assert.ok(f.requests.at(-1).p.endsWith('media_publish'))});
test('carousel uses its children and only publishes the parent',async()=>{const f=fake(),api=client({token:'test',userId:'1',version:'v1.0',mode:'unified',fetcher:f.fetcher,delay:async()=>{}});assert.equal(await api.publish({urls:['https://example.test/1.jpg','https://example.test/2.jpg'],caption:'Sample'}),'104');const parent=f.requests.find(x=>x.body.media_type==='CAROUSEL');assert.equal(parent.body.children,'101,102');assert.equal(f.requests.filter(x=>x.p.endsWith('media_publish')).length,1)});
test('remote errors do not leak token or retry publish',async()=>{let calls=0;const api=client({token:'sensitive',userId:'1',version:'v1.0',mode:'unified',fetcher:async()=>{calls++;return {ok:false,status:400,json:async()=>({error:{code:190,message:'sensitive'}})}},delay:async()=>{}});await assert.rejects(()=>api.publish({urls:['https://example.test/1.jpg'],caption:'x'}),e=>!e.message.includes('sensitive'));assert.equal(calls,1)});

test('legacy target profile verification fails on wrong account',async()=>{const api=client({token:'test',userId:'42',version:'v1.0',mode:'instagram_login',fetcher:async()=>({ok:true,status:200,json:async()=>({id:'42',username:'uselessdatalabs'})})});assert.deepEqual(await api.verifyAccount('uselessdatalabs'),{id:'42',username:'uselessdatalabs'});await assert.rejects(()=>api.verifyAccount('personal_account'),/does not match/)});

function unifiedFixture(pages,profile={id:'42',username:'uselessdatalabs'}){
 const requests=[];
 const api=client({token:'test',userId:'42',version:'v27.0',mode:'unified',fetcher:async(url,opt)=>{
  const u=new URL(url);requests.push({path:u.pathname,query:Object.fromEntries(u.searchParams),method:opt.method});
  assert.equal(u.hostname,'graph.facebook.com');assert.equal(opt.method,'GET');assert.equal(opt.redirect,'error');assert.equal(opt.headers.Authorization,'Bearer test');
  const data=u.pathname.endsWith('/assigned_instagram_accounts')?pages.shift():u.pathname==='/v27.0/42'?profile:undefined;
  assert.ok(data);return {ok:true,status:200,json:async()=>data};
 }});
 return {api,requests};
}
test('Unified Login verifies assigned asset and direct profile with GET only',async()=>{
 const f=unifiedFixture([{data:[{id:'42',username:'uselessdatalabs'}]}]);
 assert.deepEqual(await f.api.verifyAccount('uselessdatalabs'),{id:'42',username:'uselessdatalabs'});
 assert.deepEqual(f.requests.map(r=>r.path),['/v27.0/me/assigned_instagram_accounts','/v27.0/42']);
 assert.ok(f.requests.every(r=>r.method==='GET'&&r.query.fields==='id,username'));
});
test('Unified Login rejects missing, unrelated or extra Instagram accounts',async()=>{
 for(const data of [[],[{id:'43',username:'uselessdatalabs'}],[{id:'42',username:'personal'}],[{id:'42',username:'uselessdatalabs'},{id:'43',username:'personal'}]]){
  const f=unifiedFixture([{data}]);await assert.rejects(()=>f.api.verifyAccount('uselessdatalabs'),/assigned|Restrict/);assert.equal(f.requests.length,1);
 }
});
test('Unified Login rejects direct profile mismatch after correct assignment',async()=>{
 const f=unifiedFixture([{data:[{id:'42',username:'uselessdatalabs'}]}],{id:'42',username:'personal'});
 await assert.rejects(()=>f.api.verifyAccount('uselessdatalabs'),/does not match/);
});
test('Unified Login reads all assignment pages on trusted host',async()=>{
 const f=unifiedFixture([{data:[],paging:{next:'https://untrusted.test/?access_token=never',cursors:{after:'cursor-1'}}},{data:[{id:'42',username:'uselessdatalabs'}]}]);
 await f.api.verifyAccount('uselessdatalabs');assert.equal(f.requests[1].query.after,'cursor-1');assert.equal(f.requests.length,3);
});
test('Unified Login fails closed on malformed pagination or asset response',async()=>{
 for(const data of [{data:null},{data:[{id:'42',username:'uselessdatalabs'}],paging:{next:'https://untrusted.test'}}]){
  const f=unifiedFixture([data]);await assert.rejects(()=>f.api.verifyAccount('uselessdatalabs'),/Cannot/);assert.equal(f.requests.length,1);
 }
});
test('Missing or unsupported mode cannot misroute the access token',()=>{
 let calls=0;for(const mode of [undefined,'facebook','wrong'])assert.throws(()=>client({token:'secret',userId:'42',version:'v27.0',mode,fetcher:()=>{calls++}}),/IG_API_MODE/);assert.equal(calls,0);
});
test('Network failures and malicious API error values do not disclose credentials',async()=>{
 for(const fetcher of [async()=>{throw Error('secret-access-token')},async()=>({ok:false,status:400,json:async()=>({error:{code:'secret-access-token',error_subcode:'secret-access-token'}})})]){
  const api=client({token:'secret-access-token',userId:'42',version:'v27.0',mode:'unified',fetcher});
  await assert.rejects(()=>api.verifyAccount('uselessdatalabs'),e=>!e.message.includes('secret-access-token'));
 }
});

test('one-time second post exception is date, mode, queue item and run bound',()=>{
 const {canPublishForMode}=require('../pipeline.cjs');
 const day=new Date('2026-12-19T03:00:00Z'), tomorrow=new Date('2026-12-20T03:00:00Z');
 const first={'launch-01-manifesto':{status:'published',published_at:'2026-12-19T02:46:03Z'}};
 const s={posts:first}, env={UDL_SECOND_TEST:'true',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_RUN_ID:'123'};
 assert.equal(canPublishForMode(s,'launch-02-scroll',day,env),true);
 assert.equal(canPublishForMode(s,'launch-02-scroll',day,{...env,UDL_SECOND_TEST:'false'}),false);
 assert.equal(canPublishForMode(s,'launch-02-scroll',day,{...env,GITHUB_EVENT_NAME:'schedule'}),false);
 assert.equal(canPublishForMode(s,'launch-02-scroll',tomorrow,env),false);
 assert.equal(canPublishForMode(s,'launch-03-socks',day,env),false);
 assert.equal(canPublishForMode({posts:{}},'launch-02-scroll',day,env),false);
 assert.equal(canPublishForMode({posts:{...first,'launch-03-socks':{status:'published',published_at:day.toISOString()}}},'launch-02-scroll',day,env),false);
 for(const [status,run_id,allowed] of [['published','123',false],['in_flight','123',true],['in_flight','999',false]]){
  assert.equal(canPublishForMode({posts:{...first,'launch-02-scroll':{status,run_id}}},'launch-02-scroll',day,env),allowed);
 }
 assert.equal(canPublishForMode(s,'launch-02-scroll',tomorrow,{}),true);
});
