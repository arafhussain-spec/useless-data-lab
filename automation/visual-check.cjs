// OCR the *actual decoded JPEG*, not the input strings or the drawing commands.
// Crops avoid chart bars confusing OCR's page segmentation.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {execFileSync}=require('node:child_process');
const {calculate,formatNumber}=require('./catalog.cjs');
const normalize=s=>String(s).toLowerCase().replace(/,/g,'').replace(/(?<!\d)\.|\.(?!\d)/g,' ').replace(/[^a-z0-9.]+/g,' ').trim().replace(/\s+/g,' ');
const contains=(actual,expected)=>(' '+normalize(actual)+' ').includes(' '+normalize(expected)+' ');
function fuzzyTitle(actual,expected){
 const a=normalize(actual),b=normalize(expected);
 if(contains(a,b))return true;
 // Allow at most one OCR letter substitution in a long title; never accept numbers-only or missing words.
 if(a.split(' ').length!==b.split(' ').length||Math.abs(a.length-b.length)>1||b.length<18)return false;
 if(a.length!==b.length)return false;
 return [...a].filter((ch,i)=>ch!==b[i]).length<=1;
}
function regions(post,i){
 if(post.type==='fact')return [
  {name:'brand',x:137,y:55,w:880,h:67,expected:['USELESS DATA LABS'],psm:6},
  {name:'title',x:55,y:226,w:970,h:276,expected:[post.title],psm:6},
  {name:'headline value',x:85,y:559,w:920,h:162,expected:[post.hero],psm:7},
  {name:'headline context',x:84,y:733,w:924,h:65,expected:[post.heroLabel],psm:7},
  {name:'supporting fact one',x:79,y:900,w:931,h:70,expected:[post.detail[0]],psm:7},
  {name:'supporting fact two',x:79,y:1028,w:931,h:70,expected:[post.detail[1]],psm:7},
  {name:'source attribution',x:55,y:1208,w:970,h:63,expected:[post.source.name],psm:7}
 ];
 const d=calculate(post),annual=formatNumber(d.annual)+' '+d.unit;
 const zone=(name,x,y,w,h,expected,psm=6)=>({name,x,y,w,h,expected,psm});
 const brand=zone('brand',140,55,880,62,['USELESS DATA LABS']);
 const footer=zone('disclosure',55,1265,900,70,['NOT OBSERVED DATA']);
 if(post.format==='analytical')return [brand,zone('title',55,215,970,155,[post.title]),zone('headline value',87,442,915,102,[annual],7),zone('assumptions',55,1110,970,125,['MODEL ASSUMPTIONS','Amount per action','Active days per year']),footer];
 if(post.format==='poster')return [brand,zone('title',55,180,970,285,[post.title]),zone('headline value',85,590,925,130,[annual],7),zone('assumptions',55,860,970,230,['The premises','active day','active days per year']),footer];
 if(i===0)return [brand,zone('title',55,200,970,400,[post.title]),zone('headline value',80,743,930,120,[annual],7),footer];
 if(i===1)return [brand,zone('title',55,180,970,110,['The assumptions']),zone('first value',87,350,915,86,[String(d.input.actions)],7),zone('first assumption',87,440,915,78,[d.study.controls[0].label]),zone('second value',87,605,915,86,[String(d.input.amount)+' '+d.amountUnit],7),zone('second assumption',87,695,915,78,['Amount per action']),zone('third value',87,860,915,86,[String(d.input.days)],7),zone('third assumption',87,950,915,78,['Active days per year']),footer];
 return [brand,zone('title',55,180,970,110,['The conclusion']),zone('formula result',55,290,970,270,[annual]),zone('chart unit',55,560,970,65,['CUMULATIVE '+d.unit]),footer];
}
async function inspectImage(post,i,asset){
 const img=await loadImage(asset),results=[];
 for(const r of regions(post,i)){
  try{
   let actual='',missing=r.expected;
   // If OCR misreads one glyph, try a different segmentation and a scaled, high-contrast crop.
   // Never relax the required numeric result or let an OCR error through.
   for(const [scale,psm,threshold] of [[1,r.psm,false],[1.5,r.psm===7?13:11,true],[0.75,r.psm===7?6:r.psm,false]]){
    const canvas=createCanvas(Math.round(r.w*scale),Math.round(r.h*scale)),ctx=canvas.getContext('2d');
    ctx.drawImage(img,r.x,r.y,r.w,r.h,0,0,canvas.width,canvas.height);
    if(threshold){
     const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),data=pixels.data;
     // Text and background are intentionally high-contrast. Otsu threshold not needed for these flat palettes.
     for(let j=0;j<data.length;j+=4){const g=(data[j]*299+data[j+1]*587+data[j+2]*114)/1000;const v=g>160?255:0;data[j]=data[j+1]=data[j+2]=v;}
     ctx.putImageData(pixels,0,0);
    }
    actual=execFileSync('tesseract',['stdin','stdout','-l','eng','--psm',String(psm)],{input:canvas.toBuffer('image/png'),encoding:'utf8',timeout:12000,maxBuffer:128*1024,stdio:['pipe','pipe','ignore'],env:{...process.env,OMP_THREAD_LIMIT:'1'}});
    missing=r.expected.filter(s=>!(r.name==='title'?fuzzyTitle(actual,s):contains(actual,s)));
    if(!missing.length)break;
   }
   results.push({name:r.name,passed:missing.length===0,missing,recognized:actual.trim().replace(/\s+/g,' ')});
  }catch(e){results.push({name:r.name,passed:false,missing:r.expected,recognized:'OCR unavailable or timed out'})}
 }
 return results;
}
module.exports={inspectImage};
