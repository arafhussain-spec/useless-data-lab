const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),out=path.join(root,'creative');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const {studies,fmt}=vm.runInNewContext(html.match(/<script id="models">([\s\S]*?)<\/script>/)[1]+'\n;({studies,fmt});');
const study=id=>{const s=studies.find(x=>x.id===id);const input=Object.fromEntries(s.controls.map(c=>[c.name,c.val]));return {s,input,r:s.calc(input)}};
const S=study('socks'),C=study('coffee'),T=study('scroll');
const W=1080,H=1350;
const P={paper:'#f6f0e6',ink:'#182a23',green:'#205e48',moss:'#729c7d',lime:'#e9f5a8',terracotta:'#b45032',cream:'#fff8e6',muted:'#646b61',line:'#b9b9a8'};
const serif='Georgia',sans='Arial';
let c,canvas,art;
function init(bg=P.paper){canvas=createCanvas(W,H);c=canvas.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,W,H);}
function font(size,w='normal',fam=serif){c.font=w+' '+size+'px '+fam;}
function txt(t,x,y,size=30,opts={}){font(size,opts.weight,opts.family);c.fillStyle=opts.color||P.ink;c.textBaseline='top';c.textAlign=opts.align||'left';c.fillText(String(t),x,y)}
function fit(t,x,y,size,max,opts={}){font(size,opts.weight,opts.family);while(c.measureText(t).width>max&&size>12){size--;font(size,opts.weight,opts.family)}txt(t,x,y,size,opts)}
function lines(text,x,y,max,size,leading,opts={}){font(size,opts.weight,opts.family);let row='',a=[];for(let word of text.split(/\s+/)){let n=row?row+' '+word:word;if(c.measureText(n).width>max&&row){a.push(row);row=word}else row=n}if(row)a.push(row);a.forEach((t,i)=>txt(t,x,y+i*leading,size,opts));return y+a.length*leading;}
function line(x1,y1,x2,y2,color=P.line,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function box(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function frame(x,y,w,h,color=P.green,width=2){c.strokeStyle=color;c.lineWidth=width;c.strokeRect(x,y,w,h)}
function pict(q,x,y,w,h=w){const s=art.width/2;let qx=(q%2)*s,qy=Math.floor(q/2)*s;c.drawImage(art,qx,qy,s,s,x,y,w,h)}
function header(dark=false,kicker='THE JOURNAL OF UNNECESSARY INQUIRY'){const t=dark?P.cream:P.ink;box(60,55,60,60,dark?P.lime:P.ink,10);txt('Σ',90,61,47,{align:'center',weight:'bold',color:dark?P.green:P.lime});txt('USELESS DATA LABS',136,57,29,{weight:'bold',color:t});txt(kicker,136,91,16,{weight:'bold',family:sans,color:dark?P.lime:P.green});line(60,133,1020,133,dark?'#86a28b':P.line);}
function footer(dark=false,part=null){const color=dark?P.lime:P.green;line(60,1258,1020,1258,dark?'#86a28b':P.line);txt('ILLUSTRATIVE MODEL • NOT OBSERVED DATA',60,1281,19,{weight:'bold',color,family:sans});if(part)txt(part,1020,1277,24,{align:'right',weight:'bold',color});}
function save(rel){const p=path.join(out,rel);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,canvas.toBuffer('image/png'));console.log(rel)}
function big(value,x,y,sz,max,opts={}){fit(value,x,y,sz,max,{weight:'bold',...opts})}
function label(t,x,y,color=P.green){txt(t,x,y,22,{weight:'bold',color,family:sans})}
function makeEditorial(){
 init();header(false,'EDITORIAL FEATURE');
 txt('THE SCROLLING',60,162,30,{weight:'bold',color:P.green});txt('EXPEDITION',60,194,77,{weight:'bold'});
 // Original artwork fills the magazine's illustrative center.
 pict(2,145,294,780);
 // A left-to-right prominent result below the image.
 box(60,1050,960,171,P.green,14);
 big(T.r.metrics[0][1],87,1064,82,455,{color:P.cream});
 txt('PER YEAR',92,1156,22,{weight:'bold',color:P.lime,family:sans});
 lines('A tiny journey with every swipe.',555,1079,430,32,38,{weight:'bold',color:P.cream});
 txt('300 swipes/day × 6 cm × 365 days',555,1174,19,{family:sans,color:P.lime});
 footer();save('editorial/01_scrolling_expedition.png')
}
function makePoster(){
 init('#f8f0df');header(false,'THE DEPARTMENT OF TEMPORAL AFFAIRS');
 frame(60,150,960,1080,P.green,3);frame(69,159,942,1062,P.green,1);
 txt('THE SUSPICIOUSLY',540,190,37,{align:'center',weight:'bold',color:P.green});
 txt('EXPENSIVE CUP',540,229,75,{align:'center',weight:'bold'});
 txt('An investigation into the time cost of coffee',540,315,27,{align:'center',color:P.muted});
 pict(1,210,358,660);
 box(75,991,930,226,P.green);
 big(C.r.metrics[0][1]+' HOURS',540,1009,91,885,{align:'center',color:P.cream});
 txt('PER YEAR  ·  FIVE FULL DAYS',540,1103,29,{align:'center',weight:'bold',family:sans,color:P.lime});
 txt('3 cups/day × 8 minutes × 300 days',540,1150,25,{align:'center',color:P.cream});
 footer();save('posters/01_the_suspiciously_expensive_cup.png')
}
function carousel(){
 // 1: Hook. Image as a vintage detective dossier.
 init(P.green);header(true,'THE SOCK EXTINCTION INDEX');
 txt('THE CURIOUS CASE',540,171,52,{align:'center',weight:'bold',color:P.lime});
 txt('OF THE MISSING',540,231,70,{align:'center',weight:'bold',color:P.cream});
 txt('SOCKS',540,311,102,{align:'center',weight:'bold',color:P.cream});
 pict(0,190,437,700);frame(190,437,700,700,P.lime,3);
 txt('A mathematical mystery. No crime scene required.',540,1167,27,{align:'center',color:P.cream});
 footer(true,'1 / 5');save('carousels/the-sock-conspiracy/01_cover.png');
 // 2: Inputs, in a stylized laboratory evidence grid.
 init();header(false,'THE CASE FILE');
 txt('The evidence',60,179,76,{weight:'bold'});
 txt('Imagine this laundry universe:',60,274,31,{color:P.muted});
 const vals=[
 ['12','matching pairs at the start',P.moss],
 ['2%','loss risk per sock per wash',P.terracotta],
 ['20','washes in the experiment',P.green]
 ];
 vals.forEach(([n,t,col],i)=>{const y=354+i*244;frame(60,y,960,215,P.line,2);box(75,y+15,235,185,col,13);big(n,192,y+46,90,220,{align:'center',color:P.cream});lines(t,350,y+67,620,42,51,{weight:'bold'})});
 txt('Every sock has the same independent chance of vanishing.',60,1123,25,{color:P.green});
 txt('A pair survives only if BOTH socks survive.',60,1170,29,{weight:'bold'});
 footer(false,'2 / 5');save('carousels/the-sock-conspiracy/02_evidence.png');
 // 3: Chart with honest quantitative labels.
 init();header(false,'PROJECTED SURVIVING PAIRS');
 txt('The vanishing act',60,178,71,{weight:'bold'});
 lines('Expected intact pairs after each set of washes.',60,265,960,32,39,{color:P.muted});
 const rows=S.r.rows, x=180,y=410,barW=690,step=142;
 rows.forEach((v,i)=>{const yy=y+i*step;txt(v.label,60,yy+9,25,{weight:'bold'});box(x,yy,barW,59,'#dedfd2',7);box(x,yy,barW*v.value/S.input.pairs,59,i===rows.length-1?P.terracotta:P.green,7);big(fmt(v.value,2),1018,yy+4,43,145,{align:'right'})});
 // Chart values are rounded, bar lengths are exact.
 const drop=100*(1-S.r.rows.at(-1).value/S.input.pairs);
 box(60,1143,960,78,P.green,9);txt(fmt(drop,1)+'% expected decline in intact pairs',540,1161,34,{weight:'bold',align:'center',color:P.cream});
 footer(false,'3 / 5');save('carousels/the-sock-conspiracy/03_vanishing_act.png');
 // 4: Pivotal stat + visual punchline.
 init();header(false,'THE FINAL TALLY');
 txt('After 20 washes…',60,174,67,{weight:'bold'});
 box(60,271,960,296,P.lime,20);big(S.r.metrics[0][1],94,292,156,640);
 txt('EXPECTED INTACT PAIRS',99,461,28,{weight:'bold',color:P.green,family:sans});
 txt('out of the original 12',99,501,28,{color:P.muted});
 pict(3,258,581,570);
 txt('6.65 pairs expected to be broken or lost.',540,1170,30,{align:'center',weight:'bold'});
 footer(false,'4 / 5');save('carousels/the-sock-conspiracy/04_result.png');
 // 5: Explain the formula and end with an editorial joke.
 init(P.green);header(true,'THE PEER-REVIEW-OPTIONAL CONCLUSION');
 txt('No suspects.',60,200,81,{weight:'bold',color:P.cream});
 txt('Just probability.',60,294,82,{weight:'bold',color:P.lime});
 pict(0,328,420,460);frame(328,420,460,460,P.lime,2);
 box(60,913,960,222,P.paper,18);
 txt('THE MATH',86,939,22,{weight:'bold',family:sans,color:P.green});
 fit('12 × (1 − 0.02)⁴⁰ ≈ 5.35',86,982,59,906,{weight:'bold'});
 lines('The exponent is 40 because two socks must survive 20 washes.',86,1054,890,25,30,{color:P.muted});
 txt('Case closed. Laundry unresolved.',540,1182,33,{align:'center',weight:'bold',color:P.cream});
 footer(true,'5 / 5');save('carousels/the-sock-conspiracy/05_conclusion.png');
}
(async()=>{art=await loadImage(path.join(out,'assets','illustration-sheet.png'));makeEditorial();makePoster();carousel()})().catch(e=>{console.error(e);process.exit(1)})
