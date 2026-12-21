const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {catalog}=require('../catalog.cjs'),{render}=require('../render.cjs'),{review}=require('../review.cjs');
test('all generated layouts pass the pixel-level title, result and disclosure checks',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'udl-visual-'));
 try{
  for(const format of ['analytical','poster','carousel']){
   const p=catalog.find(x=>x.format===format),out=path.join(dir,p.id),m=await render(p,out),r=await review(p,m,out,{posts:{}});
   assert.equal(r.decision,'PASS',JSON.stringify(r.errors));
   assert.ok(Object.values(r.visual_checks).flat().every(x=>x.passed));
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('the damaged historical Elevator Time Tax JPEG is quarantined, despite valid dimensions and caption',async()=>{
 const p=catalog.find(x=>x.id==='model-001'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'udl-visual-negative-'));
 try{
  const m=await render(p,dir);
  fs.copyFileSync(path.resolve(__dirname,'../../published_media/model-001/01.jpg'),path.join(dir,'01.jpg'));
  const r=await review(p,m,dir,{posts:{}});
  assert.equal(r.decision,'BLOCKED');assert.ok(r.errors.some(e=>e.includes('visible_text')));assert.ok(r.checks.some(c=>c.check==='media_integrity'&&c.passed));
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('an intact graphic with missing headline text is also blocked',async()=>{
 const p=catalog.find(x=>x.id==='model-001'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'udl-visual-headline-'));
 try{
  const m=await render(p,dir),file=path.join(dir,'01.jpg'),img=await loadImage(file),c=createCanvas(1080,1350),ctx=c.getContext('2d');
  ctx.drawImage(img,0,0);ctx.fillStyle='#e9f5a8';ctx.fillRect(87,442,915,102);fs.writeFileSync(file,c.toBuffer('image/jpeg',92));
  const r=await review(p,m,dir,{posts:{}});
  assert.equal(r.decision,'BLOCKED');assert.ok(r.errors.some(e=>e.includes('headline value')));
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
