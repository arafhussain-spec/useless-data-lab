// Historical scenarios remain available for audit and interactive tools only.
const {facts}=require("./facts.cjs");
const launch=[
 {id:'launch-01-manifesto',title:'Data nobody asked for',files:['automation/launch/manifesto.png'],caption:'Welcome to Useless Data Labs. Ridiculous questions. Legitimate mathematics. An independent institute devoted to profoundly unnecessary inquiry. #UselessDataLabs #DataArt #ScienceHumor'},
 {id:'launch-02-scroll',title:'The Scrolling Expedition',files:['creative/editorial/01_scrolling_expedition.png'],caption:'A tiny journey with every swipe. If you swipe 300 times per day, each movement covering 6 cm, your thumb travels an estimated 6.57 km annually. Illustrative calculation, not measured screen usage. #UselessDataLabs #DataVisualization #DigitalLife'},
 {id:'launch-03-socks',title:'The Curious Case of the Missing Socks',files:[1,2,3,4,5].map((n,i)=>'creative/carousels/the-sock-conspiracy/'+['01_cover','02_evidence','03_vanishing_act','04_result','05_conclusion'][i]+'.png'),caption:'Start with 12 matching pairs. Assume each individual sock has an independent 2% chance of disappearing per wash. After 20 washes, the expected number of intact pairs is 5.35. Expected values average hypothetical repetitions, not fractional physical socks. No actual laundry experiment was conducted. #UselessDataLabs #Probability #SockMystery'},
 {id:'launch-04-coffee',title:'The Suspiciously Expensive Cup',files:['creative/posters/01_the_suspiciously_expensive_cup.png'],caption:'The annual coffee budget, measured in time: 3 cups/day × 8 minutes × 300 days = 120 hours, or five full days. Hypothetical scenario, not consumption data. #UselessDataLabs #CoffeeMath #UnnecessaryResearch'},
 {id:'launch-05-coin',title:'The Coin Conspiracy',files:['examples/UDL_coins_instagram.png'],caption:'Five heads in a row looks suspicious. Across 50 independent sequences of five fair coin tosses, the chance of at least one all-heads sequence is about 79.56%. Exact probability; no actual experiment. #UselessDataLabs #Probability #Statistics'},
 {id:'launch-06-queue',title:'The Queue Time Tax',files:['examples/UDL_waiting_instagram.png'],caption:'Four queues a day, seven minutes each: 116.7 hours per year under a scenario of 250 such days. Not measured waiting times. #UselessDataLabs #EverydayMath #DataVisualization'}
];
// model type, question, action noun, action count per active day, amount per action, active days.
// time amounts are seconds, distance amounts are centimeters, count amounts are occurrences.
const ideas=[
 ['time','The Elevator Time Tax','Elevator waits',6,42,250],
 ['distance','The Toothbrush Marathon','Brush strokes',120,5,365],
 ['count','A Year of Door Handles','Doors opened',18,1,300],
 ['time','The Microwave Countdown','Heating cycles',2,90,300],
 ['distance','The Pencil Expedition','Pencil strokes',280,2,250],
 ['count','The Annual Key-Tapping Census','Typing sessions',3,1800,250],
 ['time','The Great Password Reset','Password resets',1,42,100],
 ['distance','The Trackpad Odyssey','Trackpad gestures',350,4,300],
 ['count','The Unread Notification Census','Notification batches',12,4,365],
 ['time','The Browser Loading Ledger','Pages opened',45,2,300],
 ['distance','The Soap Dispenser Journey','Pumps',15,1.5,365],
 ['count','An Empire of Paper Clips','Paper-clip uses',8,1,250],
 ['time','The Toothpaste Cap Affair','Cap openings',2,5,365],
 ['distance','The Stirring Spoon Voyage','Stirring circles',30,15,300],
 ['count','A Mountain of Receipts','Purchases',5,1,250],
 ['time','The Search for the Remote','Remote searches',1,75,220],
 ['distance','The Zipper Migration','Zippers moved',8,24,300],
 ['count','The Great Light Switch Census','Switch uses',14,1,365],
 ['time','The Email Refresh Ritual','Refreshes',24,3,275],
 ['distance','The Keyboard Finger Trek','Key presses',4000,0.5,250],
 ['count','The Airport Announcement Ledger','Announcements heard',14,1,200],
 ['time','The Cupboard Inspection Bureau','Cupboard visits',7,10,365],
 ['distance','The Shoelace Expedition','Laces pulled',4,20,300],
 ['count','A Lifetime of Elevator Buttons','Button presses',12,1,250],
 ['time','The Baggage Carousel Lottery','Luggage waits',1,840,22],
 ['distance','The Eraser Pilgrimage','Erasing strokes',44,3,220],
 ['count','The Sock Drawer Inventory','Pairs handled',3,2,365],
 ['time','The Alarm Snooze Accumulation','Snoozes',2,540,160],
 ['distance','The Umbrella Mechanism Tour','Umbrellas opened',2,55,60],
 ['count','The Grocery Bag Census','Bag uses',3,1,130],
 ['time','The Printer Warming Ceremony','Print jobs',4,25,220],
 ['distance','The Window Curtain Odyssey','Curtain pulls',4,90,365],
 ['count','The Digital Tab Population','New tabs',24,1,300],
 ['time','The Escalator Chronicle','Escalator rides',4,30,250],
 ['distance','The Mouse Pointer Path','Mouse movements',650,4,250],
 ['count','The Sticky Note Census','Notes created',4,1,250],
 ['time','The Kettle Waiting Society','Boiling cycles',3,150,300],
 ['distance','The Office Chair Expedition','Chair slides',16,40,230],
 ['count','The Year of Elevator Floors','Elevator rides',8,5,250],
 ['time','The File Download Waiting Club','Downloads',6,12,250],
 ['distance','The Luggage Handle Voyage','Handle extensions',4,50,35],
 ['count','The Pencil Sharpener Bureau','Pencils sharpened',5,1,150],
 ['time','The Shoe-Tying Time Vault','Shoes tied',4,15,300],
 ['distance','The Drawer Opening Marathon','Drawers opened',18,35,300],
 ['count','An Annual Sea of Tabs Closed','Tab closures',20,1,300],
 ['time','The Doorbell Response Time','Doorbell rings',2,20,130],
 ['distance','The Measuring Tape Journey','Measurements',14,75,80],
 ['count','The Coffee Stirring Census','Cups stirred',3,15,300],
 ['time','The Restaurant Menu Dilemma','Menu reviews',1,240,52],
 ['distance','The Notebook Page Expedition','Pages turned',18,25,250],
 ['count','The Remote Control Button Census','Button presses',35,1,230],
 ['time','The Office Badge Tap Ritual','Badge taps',12,3,250],
 ['distance','The Kitchen Sponge Marathon','Cleaning strokes',90,18,300],
 ['count','The Annual Photocopy Census','Copy jobs',6,4,200],
 ['time','The Automatic Door Delay','Door passages',10,2,250],
 ['distance','The Rolling Suitcase Trip','Suitcase rolls',2,4000,20],
 ['count','The Year of Email Subjects','Emails sent',16,1,250],
 ['time','The Phone Unlocking Ledger','Unlocks',60,2,300],
 ['distance','The Tap Handle Journey','Tap turns',10,7,365],
 ['count','The Infinite Checklist','Checklist items',15,1,280],
];
const dynamic=ideas.map(([type,title,action,actions,amount,days],i)=>({id:'model-'+String(i+1).padStart(3,'0'),title,type,action,actions,amount,days,format:i%6===3?'carousel':i%2===1?'poster':'analytical'}));
const legacyCatalog=[...launch,...dynamic];
const catalog=[...legacyCatalog,...facts];
// No silent fallback to old hypothetical topics when the verified queue runs dry.
const activeCatalog=facts;
const formatNumber=(n,d=2)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:d});
function calculate(p){
 if(!['time','distance','count'].includes(p.type)||![p.actions,p.amount,p.days].every(x=>Number.isFinite(x)&&x>0)||p.days>365)throw new Error('Invalid model '+p.id);
 const scale=p.type==='time'?3600:p.type==='distance'?100000:1;
 const unit=p.type==='time'?'hours':p.type==='distance'?'km':'occurrences';
 const amountUnit=p.type==='time'?'seconds':p.type==='distance'?'cm':'occurrences';
 const annual=p.actions*p.amount*p.days/scale;
 const input={actions:p.actions,amount:p.amount,days:p.days};
 const controls=[{name:'actions',label:p.action+' per active day',unit:''},{name:'amount',label:'Amount per action',unit:amountUnit},{name:'days',label:'Active days per year',unit:'days'}];
 const rows=[1,2,5,10,20].map(y=>({label:y+' yr',value:annual*y}));
 const result={metrics:[['Annual total',formatNumber(annual)+' '+unit,'Under this hypothetical model'],['Per active day',formatNumber(p.actions*p.amount/scale)+' '+unit,'Same assumed activity'],['Over a decade',formatNumber(annual*10)+' '+unit,'If assumptions stay constant']],rows,precision:2};
 const study={id:p.id,category:'Illustrative scenario',title:p.title,unit,chartTitle:'Cumulative '+unit,controls};
 const calculation=p.actions+' × '+p.amount+' '+amountUnit+' × '+p.days+(scale!==1?' ÷ '+scale.toLocaleString('en-US'):'');
 const assumptions=p.actions+' '+p.action.toLowerCase()+' per active day; '+p.amount+' '+amountUnit+' per action; '+p.days+' active days per year.';
 const caption=p.title+'\n\n'+formatNumber(annual)+' '+unit+' per year, under an intentionally simplified scenario. Assumptions: '+assumptions+' Calculation: '+calculation+' = '+formatNumber(annual)+' '+unit+'.\n\nIllustrative calculation, not observed population data. #UselessDataLabs #EverydayMath #DataVisualization';
 return {study,input,result,annual,unit,amountUnit,calculation,assumptions,caption}
}
module.exports={catalog,legacyCatalog,activeCatalog,calculate,formatNumber};
