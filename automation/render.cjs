const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const {calculate,formatNumber}=require('./catalog.cjs');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const modelScript=html.match(/<script id="models">([\s\S]*?)<\/script>/)[1];
const cardScript=html.match(/<script id="instagram-card">([\s\S]*?)<\/script>/)[1];
const renderInstagramCard=vm.runInNewContext(modelScript+'\n'+cardScript+'\n;renderInstagramCard;');
// Resolve named, explicitly registered font files instead of environment-dependent fallbacks.
const fontDir=process.env.UDL_FONT_DIR||'/usr/share/fonts/truetype/dejavu';
let fontsReady=false;
function registerFonts(){
 if(fontsReady)return;
 for(const [file,alias] of [['DejaVuSans.ttf','UDL Sans'],['DejaVuSans-Bold.ttf','UDL Sans'],['DejaVuSerif.ttf','UDL Serif'],['DejaVuSerif-Bold.ttf','UDL Serif']]){
  const full=path.join(fontDir,file);
  if(!fs.existsSync(full)||!GlobalFonts.registerFromPath(full,alias))throw Error('Required UDL typeface unavailable: '+file);
 }
 fontsReady=true;
}
function font(size,weight='normal',family='Georgia, serif'){
 const alias=/Georgia|serif/i.test(family)&&!/sans-serif|Arial/i.test(family)?'UDL Serif':'UDL Sans';
 return weight+' '+size+'px "'+alias+'"';
}
const W=1080,H=1350,P={paper:'#f6f0e6',ink:'#182a23',green:'#205e48',lime:'#e9f5a8',muted:'#646b61',line:'#b9b9a8',cream:'#fff8e6',moss:'#729c7d'};
function design(d,slide=0,total=1){
 const canvas=createCanvas(W,H),c=canvas.getContext('2d'),dark=slide===1&&total>1;
 const fg=dark?P.cream:P.ink,accent=dark?P.lime:P.green;
 c.fillStyle=dark?P.green:P.paper;c.fillRect(0,0,W,H);
 const t=(text,x,y,size=30,color=fg,weight='normal',family='Georgia, serif',align='left')=>{c.font=font(size,weight,family);c.fillStyle=color;c.textAlign=align;c.textBaseline='top';c.fillText(String(text),x,y)};
 function wrap(text,x,y,size,width,leading,color=fg,weight='normal',family='Georgia, serif'){
  c.font=font(size,weight,family);let row='',lines=[];
  for(const w of String(text).split(/\s+/)){const candidate=row?row+' '+w:w;if(c.measureText(candidate).width>width&&row){lines.push(row);row=w}else row=candidate}if(row)lines.push(row);lines.forEach((v,i)=>t(v,x,y+i*leading,size,color,weight,family));return y+lines.length*leading
 }
 function r(x,y,w,h,color,round=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,round);c.fill()}
 function rule(y){c.strokeStyle=dark?'#739484':P.line;c.lineWidth=2;c.beginPath();c.moveTo(62,y);c.lineTo(1018,y);c.stroke()}
 r(62,55,62,62,dark?P.lime:P.ink,10);t('Σ',93,61,47,dark?P.green:P.lime,'bold','Georgia, serif','center');
 t('USELESS DATA LABS',143,65,29,fg,'bold');t(total>1?'UNNECESSARY INQUIRY':'SCENARIO POSTER',143,100,18,accent,'bold','Arial, sans-serif');rule(145);
 if(total===1){wrap(d.study.title,62,188,76,956,88,fg,'bold');r(62,479,956,340,P.lime,24);t('ANNUAL TOTAL',96,512,24,P.green,'bold','Arial, sans-serif');
 let val=formatNumber(d.annual)+' '+d.unit,sz=100;c.font=font(sz,'bold');while(c.measureText(val).width>890){sz--;c.font=font(sz,'bold')}t(val,96,598,sz,P.ink,'bold');
 t('If the assumptions hold.',96,748,30,P.muted);
 t('The premises',62,869,42,P.green,'bold');wrap(d.assumptions,62,932,36,956,48,fg);wrap(d.calculation+' = '+formatNumber(d.annual)+' '+d.unit,62,1105,30,956,39,P.green,'bold');
 }else if(slide===1){wrap(d.study.title,62,210,89,956,104,fg,'bold');r(62,648,956,258,P.lime,18);t('A HYPOTHETICAL YEAR',90,684,25,P.green,'bold','Arial, sans-serif');let val=formatNumber(d.annual)+' '+d.unit,sz=90;c.font=font(sz,'bold');while(c.measureText(val).width>900){sz--;c.font=font(sz,'bold')}t(val,90,750,sz,P.ink,'bold');t('Swipe to see the assumptions and formula.',62,1070,31,P.cream);
 }else if(slide===2){t('The assumptions',62,190,70,fg,'bold');const a=d.input;const entries=[[String(a.actions),d.study.controls[0].label],[String(a.amount)+' '+d.amountUnit,'Amount per action'],[String(a.days),'Active days per year']];entries.forEach(([n,v],i)=>{const y=325+i*255;r(62,y,956,210,i===1?P.lime:'#d9ecdc',17);t(n,95,y+32,65,P.ink,'bold');wrap(v,95,y+120,27,875,33,P.green,'bold','Arial, sans-serif')});
 }else{t('The conclusion',62,190,70,fg,'bold');wrap(d.calculation+' = '+formatNumber(d.annual)+' '+d.unit,62,299,47,956,60,P.green,'bold');t('CUMULATIVE '+d.unit.toUpperCase(),62,570,23,P.green,'bold','Arial, sans-serif');
 const max=d.result.rows.at(-1).value;d.result.rows.forEach((row,i)=>{const y=633+i*104;t(row.label,62,y+9,27,fg,'bold');r(175,y,650,45,'#dedfd2',5);r(175,y,650*row.value/max,45,i%2?P.moss:P.green,5);t(formatNumber(row.value),1018,y+4,28,fg,'bold','Georgia, serif','right')})}
 rule(1258);t('ILLUSTRATIVE MODEL • NOT OBSERVED DATA',62,1280,19,accent,'bold','Arial, sans-serif');if(total>1)t(slide+' / '+total,1018,1278,24,accent,'bold','Georgia, serif','right');return canvas
}
// Distinct fact-first editorial graphic: one discovery, two context lines, visible publisher.
function factCard(post){
 const canvas=createCanvas(W,H),c=canvas.getContext('2d');
 c.fillStyle=P.paper;c.fillRect(0,0,W,H);
 function txt(value,x,y,size,color,weight='normal',fam='Arial, sans-serif'){
  c.font=font(size,weight,fam);c.textAlign='left';c.textBaseline='top';c.fillStyle=color;c.fillText(value,x,y)
 }
 function fit(value,x,y,max,size,color,weight='normal',fam='Arial, sans-serif'){
  c.font=font(size,weight,fam);while(c.measureText(value).width>max&&size>20){size--;c.font=font(size,weight,fam)}
  if(c.measureText(value).width>max)throw Error('Fact text overflows');txt(value,x,y,size,color,weight,fam)
 }
 function rect(x,y,w,h,color,round=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,round);c.fill()}
 function line(y){rect(62,y,956,2,P.line)}
 rect(62,54,63,63,P.ink,10);txt('Σ',78,60,48,P.lime,'bold','Georgia, serif');
 txt('USELESS DATA LABS',143,63,27,P.ink,'bold');txt('DATA NOBODY ASKED FOR',143,99,18,P.green,'bold');line(145);
 txt(post.kind==='standard'?'HIDDEN IN PLAIN SIGHT':'DATA DISCOVERY',62,185,24,P.green,'bold');
 const titleSize=72, titleLines=[];let row='';
 c.font=font(titleSize,'bold','Georgia, serif');
 for(const word of post.title.split(' ')){
  const candidate=row?row+' '+word:word;
  if(row&&c.measureText(candidate).width>956){titleLines.push(row);row=word}else row=candidate;
 }
 if(row)titleLines.push(row);if(titleLines.length>3)throw Error('Fact title overflows');
 titleLines.forEach((v,i)=>txt(v,62,236+i*86,titleSize,P.ink,'bold','Georgia, serif'));
 rect(62,525,956,320,P.green,26);
 fit(post.hero,93,572,888,110,P.lime,'bold','Georgia, serif');
 fit(post.heroLabel,93,747,888,38,P.cream,'bold');
 rect(62,881,956,113,'#d9ecdc',16);fit(post.detail[0],87,916,903,37,P.ink,'bold');
 rect(62,1007,956,113,'#e9f5a8',16);fit(post.detail[1],87,1042,903,37,P.ink,'bold');
 line(1150);txt('SOURCE',62,1180,22,P.green,'bold');fit(post.source.name,62,1218,956,33,P.ink,'bold');
 txt('Full reference and context in caption',62,1276,22,P.muted);
 return canvas
}
function jpg(canvas,dest){const buf=canvas.toBuffer('image/jpeg',92);if(buf[0]!==255||buf[1]!==216||buf.length>8e6)throw new Error('Invalid JPEG');fs.writeFileSync(dest,buf)}
async function render(post,out){
 fs.mkdirSync(out,{recursive:true});let names=[],caption=post.caption;
 if(post.type==='fact'){
  registerFonts();jpg(factCard(post),path.join(out,'01.jpg'));names.push('01.jpg');
 }else if(post.files){
  for(let i=0;i<post.files.length;i++){const p=path.resolve(root,post.files[i]);if(!p.startsWith(root+path.sep))throw Error('Invalid source path');const img=await loadImage(p),canvas=createCanvas(W,H);if(img.width!==W||img.height!==H)throw Error('Bad launch dimensions');canvas.getContext('2d').drawImage(img,0,0,W,H);const n=String(i+1).padStart(2,'0')+'.jpg';jpg(canvas,path.join(out,n));names.push(n)}
 }else{
  registerFonts();const d=calculate(post);caption=d.caption;
  if(post.format==='carousel'){for(let slide=1;slide<=3;slide++){const n=String(slide).padStart(2,'0')+'.jpg';jpg(design(d,slide,3),path.join(out,n));names.push(n)}}
  else{const canvas=post.format==='poster'?design(d):renderInstagramCard(createCanvas(W,H),d.study,d.input,d.result,font);jpg(canvas,path.join(out,'01.jpg'));names.push('01.jpg')}
 }
 if(!caption||caption.length>2000||names.length<1||names.length>10)throw Error('Invalid caption or media count');
 return {id:post.id,title:post.title,caption,media:names};
}
module.exports={render};

