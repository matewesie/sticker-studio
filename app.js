/* Sticker Studio: design editor */
(function(){
'use strict';

/* =====================================================================
   Small helpers
   ===================================================================== */
const $=s=>document.querySelector(s);
const DPM=8;            // printer dots per mm (203 dpi)
const HEAD=384;         // print head width in dots (48 mm)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const uid=()=>Math.random().toString(36).slice(2,10);
const clone=o=>JSON.parse(JSON.stringify(o));
const isPhone=()=>matchMedia('(max-width:860px)').matches;
const r1=v=>Math.round(v*10)/10;

function h(tag,attrs,...kids){
  const el=document.createElement(tag);
  if(attrs) for(const k in attrs){
    const v=attrs[k]; if(v==null||v===false) continue;
    if(k==='class') el.className=v;
    else if(k==='html') el.innerHTML=v;
    else if(k.startsWith('on')) el.addEventListener(k.slice(2),v);
    else if(k==='style'&&typeof v==='object') Object.assign(el.style,v);
    else el.setAttribute(k,v===true?'':v);
  }
  for(const kid of kids.flat()){ if(kid==null||kid===false) continue; el.append(kid.nodeType?kid:document.createTextNode(kid)); }
  return el;
}

const ICONS={
  undo:'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11', redo:'m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13',
  print:'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z',
  phone:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2',
  size:'M3 8V3h5M21 8V3h-5M3 16v5h5M21 16v5h-5',
  template:'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  text:'M4 7V4h16v3M9 20h6M12 4v16',
  smile:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01',
  frame:'M3 3h18v18H3zM7 7h10v10H7z',
  upload:'M3 3h18v18H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
  qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2',
  folder:'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  printer:'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z',
  more:'M5 12h.01M12 12h.01M19 12h.01', close:'M18 6 6 18M6 6l12 12', plus:'M12 5v14M5 12h14', minus:'M5 12h14',
  eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  trash:'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6', copy:'M9 9h11v11H9zM5 15H4V4h11v1',
  lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', unlock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 7.5-2',
  front:'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5', back:'M2 12l10 5 10-5M2 17l10 5 10-5',
  bold:'M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z', italic:'M19 4h-9M14 20H5M15 4 9 20',
  alignleft:'M3 6h18M3 12h12M3 18h16', aligncenter:'M3 6h18M6 12h12M4 18h16', alignright:'M3 6h18M9 12h12M5 18h16',
  target:'M12 3v4M12 17v4M3 12h4M17 12h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  rotate:'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5', edit:'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  sliders:'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  bluetooth:'m7 7 10 10-5 5V2l5 5L7 17', download:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  share:'M4 12v8h16v-8M16 6l-4-4-4 4M12 2v14', fileopen:'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M12 18v-6M9 15l3-3 3 3',
  invert:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18', check:'M20 6 9 17l-5-5',
  fill:'M12 2s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z', curve:'M3 17c3-8 15-8 18 0',
  info:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 16v-4M12 8h.01', shapes:'M8.5 3a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM14 14h7v7h-7z',
  sparkle:'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2 2.2.8-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
};
function icon(name){ const s=document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('viewBox','0 0 24 24'); s.setAttribute('class','i');
  const p=document.createElementNS('http://www.w3.org/2000/svg','path'); p.setAttribute('d',ICONS[name]||''); if(name==='more') p.setAttribute('stroke-width','3.2'); s.append(p); return s; }
document.querySelectorAll('[data-icon]').forEach(el=>el.prepend(icon(el.dataset.icon)));

/* =====================================================================
   Content libraries
   ===================================================================== */
const FONTS=[
  ['Plus Jakarta Sans','Modern'],['Nunito','Rounded'],['Fredoka','Bubbly'],['Bebas Neue','POSTER'],
  ['Playfair Display','Elegant'],['Pacifico','Retro script'],['Caveat','Handwritten'],['Permanent Marker','Marker'],['Roboto Mono','Typewriter'],
];
const FRAME_STYLES=[['square','Square'],['rounded','Rounded'],['double','Double'],['thick-thin','Thick & thin'],['dashed','Dashed'],['dotted','Dots'],['stitched','Stitched'],
  ['scallop','Scalloped'],['wavy','Wavy'],['corners','Fancy corners'],['ticket','Ticket'],['banner','Banner'],['hearts','Hearts'],['stars','Stars'],['circle','Circle'],['badge','Badge'],
  ['xmas-lights','Fairy lights'],['candy-cane','Candy cane'],['holly','Holly'],['snowflakes','Snowflakes'],['xmas-trees','Christmas trees'],
  ['baubles','Baubles'],['gift-bow','Gift bow'],['snowy','Snow & icicles'],['bells','Bells'],['garland','Pine garland']];
const SHAPES=[['rect','Square'],['rounded','Rounded'],['circle','Circle'],['triangle','Triangle'],['diamond','Diamond'],['star','Star'],['heart','Heart'],
  ['hexagon','Hexagon'],['arrow','Arrow'],['speech','Speech'],['burst','Burst'],['line','Line']];
const EMOJI={
  'Love':'❤️ 💕 💖 💝 💌 😍 🥰 😘 💋 🌹 💐 💍',
  'Celebrate':'🎉 🎂 🎁 🎈 🥳 🎊 🍾 🥂 🎄 🎃 🐣 ⭐ ✨ 🌟 🏆',
  'Food':'🍓 🍋 🍊 🍎 🍒 🍯 🫙 🍪 🧁 🍰 🍕 🌶️ 🧄 🥕 🥑 ☕ 🍵 🍷 🥛 🧂',
  'Nature':'🌸 🌻 🌷 🌼 🍀 🌿 🌵 🍁 🌳 ☀️ 🌙 ⛅ 🌈 ❄️ 🔥 💧',
  'Animals':'🐶 🐱 🐰 🦊 🐻 🐼 🐨 🐸 🐝 🦋 🐞 🐢 🐠 🦄 🐔 🦉',
  'Home & craft':'🏠 🧵 🧶 ✂️ 🪡 🎨 🖌️ 📦 📚 ✏️ 📌 🔑 🧸 🪴 🕯️ 🧺',
  'Symbols':'✔️ ❌ ⚠️ ♻️ ☎️ ✉️ 📍 ⏰ 💯 🔔 ⚡ 💡 🎵 ☮️ ☯️ ♥️',
  'Faces':'😀 😂 😊 😎 🤩 😇 🙃 😴 🤔 🥺 😜 🤗',
};
const SIZE_PRESETS=[[50,30],[40,30],[50,50],[57,40],[40,20],[30,20],[30,15],[25,15],[50,80],[15,40]];

/* Templates: elements in fractions of the sticker (x,y,w,h), font size as a fraction of height */
const T=(type,x,y,w,h,p)=>({type,fx:x,fy:y,fw:w,fh:h,...p});
const TEMPLATES=[
  {name:'Name label',els:[T('frame',0,0,1,1,{style:'double',thick:4,radius:22}),T('text',.08,.18,.84,.64,{text:'Your Name',font:'Fredoka',fs:.4,bold:true})]},
  {name:'Jar label',els:[T('frame',0,0,1,1,{style:'scallop',thick:3}),T('text',.12,.18,.76,.42,{text:'Strawberry Jam',font:'Pacifico',fs:.26}),T('text',.2,.62,.6,.18,{text:'Made {date}',font:'Nunito',fs:.12})]},
  {name:'Price tag',els:[T('frame',0,0,1,1,{style:'ticket',thick:4}),T('text',.12,.1,.76,.22,{text:'SPECIAL',font:'Plus Jakarta Sans',fs:.14,bold:true,spacing:4}),T('text',.12,.3,.76,.58,{text:'R49.99',font:'Bebas Neue',fs:.5})]},
  {name:'Birthday',els:[T('frame',0,0,1,1,{style:'stars',thick:3}),T('emoji',.1,.24,.26,.52,{char:'🎂'}),T('text',.38,.18,.54,.64,{text:'Happy\nBirthday!',font:'Fredoka',fs:.26,bold:true})]},
  {name:'Thank you',els:[T('frame',0,0,1,1,{style:'wavy',thick:3}),T('text',.1,.16,.8,.46,{text:'Thank you',font:'Pacifico',fs:.3}),T('text',.1,.62,.8,.2,{text:'FOR YOUR ORDER',font:'Plus Jakarta Sans',fs:.11,bold:true,spacing:3})]},
  {name:'Handmade',els:[T('frame',0,0,1,1,{style:'stitched',thick:4,radius:20}),T('text',.1,.12,.8,.46,{text:'Handmade',font:'Caveat',fs:.38,bold:true}),T('shape',.44,.58,.12,.2,{kind:'heart',filled:true}),T('text',.1,.76,.8,.14,{text:'with love',font:'Nunito',fs:.11})]},
  {name:'Gift tag',els:[T('frame',0,0,1,1,{style:'rounded',thick:3,radius:30}),T('text',.08,.16,.2,.26,{text:'To:',font:'Caveat',fs:.22,bold:true,align:'left'}),T('shape',.28,.38,.64,.04,{kind:'line',thick:2,lineStyle:'dotted'}),
    T('text',.08,.56,.24,.26,{text:'From:',font:'Caveat',fs:.22,bold:true,align:'left'}),T('shape',.32,.78,.6,.04,{kind:'line',thick:2,lineStyle:'dotted'})]},
  {name:'Fragile',els:[T('frame',0,0,1,1,{style:'thick-thin',thick:4}),T('text',.12,.14,.76,.44,{text:'FRAGILE',font:'Bebas Neue',fs:.38,invert:true}),T('text',.1,.62,.8,.2,{text:'Handle with care',font:'Plus Jakarta Sans',fs:.12,bold:true})]},
  {name:'Return address',els:[T('frame',0,0,1,1,{style:'square',thick:2}),T('text',.06,.08,.88,.2,{text:'FROM',font:'Plus Jakarta Sans',fs:.11,bold:true,align:'left',spacing:3}),T('text',.06,.28,.88,.62,{text:'Name Surname\n12 Street Road\nCity, 0000',font:'Roboto Mono',fs:.13,align:'left'})]},
  {name:'Scan me',els:[T('frame',0,0,1,1,{style:'rounded',thick:3,radius:18}),T('qr',.06,.12,.36,.76,{data:'https://example.com'}),T('text',.46,.2,.48,.36,{text:'Scan me!',font:'Fredoka',fs:.2,bold:true}),T('text',.46,.58,.48,.2,{text:'for more',font:'Nunito',fs:.11})]},
  {name:'Numbered',els:[T('frame',0,0,1,1,{style:'corners',thick:4}),T('text',.1,.1,.8,.3,{text:'BATCH',font:'Plus Jakarta Sans',fs:.13,bold:true,spacing:4}),T('text',.1,.36,.8,.5,{text:'No. {n}',font:'Playfair Display',fs:.36,bold:true})]},
  {name:'Banner',els:[T('frame',0,.15,1,.7,{style:'banner',thick:4}),T('text',.18,.22,.64,.56,{text:'Best Mom',font:'Playfair Display',fs:.3,bold:true,italic:true})]},
  {name:'Curved',els:[T('frame',0,0,1,1,{style:'circle',thick:4}),T('text',.08,.08,.84,.42,{text:'HOMEMADE',font:'Fredoka',fs:.17,bold:true,curve:55,fit:false}),T('emoji',.38,.42,.24,.36,{char:'🍪'})]},
  {name:'Badge',els:[T('frame',0,0,1,1,{style:'badge',thick:3}),T('text',.18,.24,.64,.52,{text:'NEW!',font:'Bebas Neue',fs:.34})]},
];

function defaultsFor(type){
  switch(type){
    case 'text': return {text:'Your text',font:'Plus Jakarta Sans',size:48,bold:false,italic:false,align:'center',lineH:1.15,spacing:0,caps:false,fit:true,curve:0,invert:false};
    case 'frame': return {style:'rounded',thick:4,radius:20};
    case 'shape': return {kind:'heart',filled:true,thick:4,lineStyle:'solid'};
    case 'image': return {mode:'dither',bright:0,contrast:0,invert:false};
    case 'emoji': return {char:'⭐',mode:'dither',bright:0,contrast:0,invert:false};
    case 'qr': return {data:'https://example.com'};
    case 'barcode': return {data:'12345678',showText:true};
  }
  return {};
}

/* =====================================================================
   Settings + storage (IndexedDB for designs, so photos fit)
   ===================================================================== */
const SETTINGS_KEY='ss.settings';
const settings=Object.assign({density:25,feed:4,flip:true,conn:'ble',currentId:null,seenSize:false},(()=>{ try{ return JSON.parse(localStorage.getItem(SETTINGS_KEY))||{}; }catch(_){ return {}; } })());
function saveSettings(){ try{ localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings)); }catch(_){ } }

const DB=(()=>{
  let dbp=null, memory=new Map();
  function open(){
    if(dbp) return dbp;
    dbp=new Promise(res=>{
      try{
        const rq=indexedDB.open('sticker-studio',1);
        rq.onupgradeneeded=()=>rq.result.createObjectStore('designs',{keyPath:'id'});
        rq.onsuccess=()=>res(rq.result); rq.onerror=()=>res(null);
      }catch(_){ res(null); }
    });
    return dbp;
  }
  async function tx(mode,fn){ const db=await open(); if(!db) return fn(null);
    return new Promise((res,rej)=>{ const t=db.transaction('designs',mode), st=t.objectStore('designs'); let out; const r=fn(st); if(r) r.onsuccess=()=>{ out=r.result; }; t.oncomplete=()=>res(out); t.onerror=()=>rej(t.error); }); }
  return {
    async all(){ const db=await open(); if(!db) return [...memory.values()]; return (await tx('readonly',st=>st.getAll()))||[]; },
    async get(id){ const db=await open(); if(!db) return memory.get(id); return tx('readonly',st=>st.get(id)); },
    async put(rec){ const db=await open(); if(!db){ memory.set(rec.id,rec); return; } return tx('readwrite',st=>st.put(rec)); },
    async del(id){ const db=await open(); if(!db){ memory.delete(id); return; } return tx('readwrite',st=>st.delete(id)); },
  };
})();

/* =====================================================================
   Document model
   ===================================================================== */
let design=null;   // {id, name, labels:[{widthMm,heightMm,bg,elements}], cur}
let lab=null;      // current label
let selId=null;
let preview=false;

function newLabel(wMm,hMm){ return {widthMm:wMm,heightMm:hMm,bg:'white',elements:[]}; }
function newDesign(wMm,hMm,name){ return {id:uid(),name:name||'Untitled sticker',labels:[newLabel(wMm,hMm)],cur:0}; }
function LW(l){ const mm=l.widthMm||(l.width?l.width/DPM:48); return Math.max(64,Math.round(Math.min(48,mm)*DPM/8)*8); }
function LH(l){ return Math.max(16,Math.round((l.heightMm||30)*DPM)); }
function sel(){ return lab&&lab.elements.find(e=>e.id===selId)||null; }
function normalizeDesign(d){
  if(!d.labels||!d.labels.length) d.labels=[newLabel(50,30)];
  d.labels.forEach(l=>{ if(!l.widthMm) l.widthMm=l.width?l.width/DPM:50; delete l.width; l.bg=l.bg||'white'; l.elements=(l.elements||[]).map(e=>({...defaultsFor(e.type),rot:0,...e,id:e.id||uid()})); });
  d.cur=clamp(d.cur||0,0,d.labels.length-1); d.name=d.name||'Untitled sticker'; return d;
}

/* =====================================================================
   Rendering (in printer dots)
   ===================================================================== */
const imgCache=new Map();
const procCache=new Map();
let redrawSoon=null;
function getImg(src){
  let im=imgCache.get(src); if(im) return im;
  im=new Image(); im.onload=()=>{ procCache.clear(); requestDraw(true); }; im.src=src; imgCache.set(src,im); return im;
}
function cachePut(k,v){ procCache.set(k,v); if(procCache.size>60){ procCache.delete(procCache.keys().next().value); } return v; }
function ink(e){ return e.white?'#fff':'#000'; }
function fmt(t,ctx){
  const d=new Date(); const date=d.toLocaleDateString('en-ZA',{day:'2-digit',month:'2-digit',year:'numeric'});
  return String(t).replace(/\{date\}/g,date).replace(/\{n\}/g,String(ctx&&ctx.n!=null?ctx.n:1));
}
function roundRect(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function perimeterPoints(x,y,w,h,step){
  const pts=[], nx=Math.max(1,Math.round(w/step)), ny=Math.max(1,Math.round(h/step));
  for(let i=0;i<nx;i++){ pts.push([x+w*i/nx,y]); pts.push([x+w-w*i/nx,y+h]); }
  for(let i=0;i<ny;i++){ pts.push([x+w,y+h*i/ny]); pts.push([x,y+h-h*i/ny]); }
  return pts;
}
function heartPath(c,x,y,w,h){ const cx=x+w/2; c.moveTo(cx,y+h*.3); c.bezierCurveTo(cx,y,x,y,x,y+h*.35); c.bezierCurveTo(x,y+h*.65,cx,y+h*.8,cx,y+h); c.bezierCurveTo(cx,y+h*.8,x+w,y+h*.65,x+w,y+h*.35); c.bezierCurveTo(x+w,y,cx,y,cx,y+h*.3); }
function starPath(c,cx,cy,rx,ry,pts,inner){ pts=pts||5; inner=inner||.42; for(let i=0;i<pts*2;i++){ const a=-Math.PI/2+i*Math.PI/pts, k=i%2?inner:1; c.lineTo(cx+Math.cos(a)*rx*k, cy+Math.sin(a)*ry*k); } c.closePath(); }

function drawFrame(c,e,w,h){
  const t=Math.max(1,e.thick), half=t/2, col=ink(e);
  c.strokeStyle=col; c.fillStyle=col; c.lineWidth=t; c.setLineDash([]);
  const x=half,y=half,W=w-t,H=h-t, rad=e.radius||0;
  switch(e.style){
    case 'square': c.strokeRect(x,y,W,H); break;
    case 'rounded': roundRect(c,x,y,W,H,rad); c.stroke(); break;
    case 'double': { roundRect(c,x,y,W,H,rad); c.stroke(); const g=t*2.5; roundRect(c,x+g,y+g,W-2*g,H-2*g,Math.max(0,rad-g)); c.lineWidth=Math.max(1,t/2); c.stroke(); break; }
    case 'thick-thin': { c.lineWidth=t*2; roundRect(c,t,t,w-2*t,h-2*t,rad); c.stroke(); const g=t*3.5; c.lineWidth=Math.max(1,t/3); roundRect(c,x+g,y+g,W-2*g,H-2*g,Math.max(0,rad-g)); c.stroke(); break; }
    case 'dashed': c.setLineDash([t*3,t*2]); roundRect(c,x,y,W,H,rad); c.stroke(); c.setLineDash([]); break;
    case 'dotted': { const pts=perimeterPoints(x,y,W,H,t*2.4); pts.forEach(p=>{ c.beginPath(); c.arc(p[0],p[1],t*.7,0,7); c.fill(); }); break; }
    case 'stitched': { roundRect(c,x,y,W,H,rad); c.stroke(); const g=t*2.5; c.lineWidth=Math.max(1,t/2); c.setLineDash([t*2,t*1.5]); roundRect(c,x+g,y+g,W-2*g,H-2*g,Math.max(0,rad-g)); c.stroke(); c.setLineDash([]); break; }
    case 'scallop': { const r=Math.max(4,t*2); c.lineWidth=Math.max(1,t/2);
      c.save(); c.beginPath(); c.rect(-t,-t,w+2*t,h+2*t); c.rect(x+r,y+r,W-2*r,H-2*r); c.clip('evenodd'); // only the outer half of each bump
      perimeterPoints(x+r,y+r,W-2*r,H-2*r,r*2).forEach(p=>{ c.beginPath(); c.arc(p[0],p[1],r,0,7); c.stroke(); }); c.restore(); break; }
    case 'wavy': { const a=Math.max(3,t*1.2), per=Math.max(16,t*6); c.lineWidth=Math.max(1,t*.6);
      const edge=(x0,y0,x1,y1)=>{ const L=Math.hypot(x1-x0,y1-y0), n=Math.max(1,Math.round(L/per)), ux=(x1-x0)/L, uy=(y1-y0)/L; for(let i=0;i<=n*12;i++){ const d=L*i/(n*12), o=Math.sin(d/L*n*2*Math.PI)*a; c.lineTo(x0+ux*d-uy*o, y0+uy*d+ux*o); } };
      c.beginPath(); edge(x+a,y+a,x+W-a,y+a); edge(x+W-a,y+a,x+W-a,y+H-a); edge(x+W-a,y+H-a,x+a,y+H-a); edge(x+a,y+H-a,x+a,y+a); c.closePath(); c.stroke(); break; }
    case 'corners': { const L=Math.min(W,H)*.25; c.lineCap='round';
      [[x,y,1,1],[x+W,y,-1,1],[x,y+H,1,-1],[x+W,y+H,-1,-1]].forEach(([cx,cy,dx,dy])=>{ c.beginPath(); c.moveTo(cx+dx*L,cy); c.lineTo(cx,cy); c.lineTo(cx,cy+dy*L); c.stroke(); c.beginPath(); c.arc(cx+dx*t*3,cy+dy*t*3,t*.9,0,7); c.fill(); });
      c.lineCap='butt'; break; }
    case 'ticket': { const r=Math.min(H/5,22); c.beginPath(); c.moveTo(x,y); c.lineTo(x+W,y); c.lineTo(x+W,y+H/2-r); c.arc(x+W,y+H/2,r,-Math.PI/2,Math.PI/2,true); c.lineTo(x+W,y+H); c.lineTo(x,y+H); c.lineTo(x,y+H/2+r); c.arc(x,y+H/2,r,Math.PI/2,-Math.PI/2,true); c.closePath(); c.stroke(); break; }
    case 'banner': { const n=Math.min(H/3,40); c.beginPath(); c.moveTo(x,y); c.lineTo(x+W,y); c.lineTo(x+W-n,y+H/2); c.lineTo(x+W,y+H); c.lineTo(x,y+H); c.lineTo(x+n,y+H/2); c.closePath(); c.stroke(); break; }
    case 'hearts': case 'stars': { const sz=Math.max(8,t*3); perimeterPoints(x+sz/2,y+sz/2,W-sz,H-sz,sz*1.5).forEach(p=>{ c.beginPath(); if(e.style==='hearts') heartPath(c,p[0]-sz/2,p[1]-sz/2,sz,sz); else starPath(c,p[0],p[1],sz/2,sz/2); c.fill(); }); break; }
    case 'circle': { c.beginPath(); c.ellipse(w/2,h/2,W/2,H/2,0,0,7); c.stroke(); const g=t*2.2; c.lineWidth=Math.max(1,t/2); c.beginPath(); c.ellipse(w/2,h/2,Math.max(1,W/2-g),Math.max(1,H/2-g),0,0,7); c.stroke(); break; }
    case 'badge': { c.beginPath(); starPath(c,w/2,h/2,W/2,H/2,18,.88); c.stroke(); break; }
    default: if(XMAS[e.style]) XMAS[e.style](c,e,w,h,t,col);
  }
}

/* ---------- Christmas frames (bold shapes that print well in black and white) ---------- */
function edgePoints(x,y,W,H,step){ // points along each side, with the angle pointing into the sticker
  const out=[], nx=Math.max(1,Math.round(W/step)), ny=Math.max(1,Math.round(H/step));
  for(let i=0;i<=nx;i++){ out.push({x:x+W*i/nx,y:y,a:Math.PI/2,side:'t',i,n:nx}); out.push({x:x+W*i/nx,y:y+H,a:-Math.PI/2,side:'b',i,n:nx}); }
  for(let i=1;i<ny;i++){ out.push({x:x,y:y+H*i/ny,a:0,side:'l',i,n:ny}); out.push({x:x+W,y:y+H*i/ny,a:Math.PI,side:'r',i,n:ny}); }
  return out;
}
function snowflake(c,cx,cy,r,lw){
  c.save(); c.translate(cx,cy); c.lineWidth=lw; c.lineCap='round';
  for(let k=0;k<6;k++){ c.beginPath(); c.moveTo(0,0); c.lineTo(0,-r); c.moveTo(0,-r*.55); c.lineTo(-r*.28,-r*.8); c.moveTo(0,-r*.55); c.lineTo(r*.28,-r*.8); c.stroke(); c.rotate(Math.PI/3); }
  c.restore();
}
function treeShape(c,cx,base,s){ // filled tree standing on "base", pointing up, total height s
  c.beginPath(); const w=s*.7;
  c.moveTo(cx,base-s); c.lineTo(cx+w*.32,base-s*.62); c.lineTo(cx+w*.18,base-s*.62); c.lineTo(cx+w*.42,base-s*.3); c.lineTo(cx+w*.24,base-s*.3); c.lineTo(cx+w*.5,base-s*.14);
  c.lineTo(cx-w*.5,base-s*.14); c.lineTo(cx-w*.24,base-s*.3); c.lineTo(cx-w*.42,base-s*.3); c.lineTo(cx-w*.18,base-s*.62); c.lineTo(cx-w*.32,base-s*.62); c.closePath(); c.fill();
  c.fillRect(cx-s*.06,base-s*.15,s*.12,s*.15);
}
function hollyLeaf(c,x,y,len,ang){
  c.save(); c.translate(x,y); c.rotate(ang); c.beginPath(); c.moveTo(0,0);
  const n=3, wd=len*.32;
  for(let i=1;i<=n;i++){ const px=len*i/(n+.4); c.quadraticCurveTo(px-len/(n*2.2),-wd*.35,px,-wd*(i===n?.5:1)); }
  c.lineTo(len,0);
  for(let i=n;i>=1;i--){ const px=len*i/(n+.4); c.lineTo(px,wd*(i===n?.5:1)); c.quadraticCurveTo(px-len/(n*2.2),wd*.35,i===1?0:len*(i-1)/(n+.4),i===1?0:wd); }
  c.closePath(); c.fill();
  c.strokeStyle='#fff'; c.lineWidth=Math.max(1,len*.04); c.beginPath(); c.moveTo(len*.08,0); c.lineTo(len*.85,0); c.stroke(); c.restore();
}
function berry(c,x,y,r,col){ c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); c.fillStyle=col==='#000'?'#fff':'#000'; c.beginPath(); c.arc(x-r*.35,y-r*.35,r*.28,0,7); c.fill(); c.fillStyle=col; }
function hollyCluster(c,x,y,s,ang,col){ c.fillStyle=col; hollyLeaf(c,x,y,s,ang-0.5); hollyLeaf(c,x,y,s,ang+0.5); berry(c,x+Math.cos(ang)*s*.05,y+Math.sin(ang)*s*.05,s*.13,col); berry(c,x+Math.cos(ang+1.3)*s*.2,y+Math.sin(ang+1.3)*s*.2,s*.11,col); berry(c,x+Math.cos(ang-1.3)*s*.2,y+Math.sin(ang-1.3)*s*.2,s*.11,col); }
function bauble(c,x,y,r,style,col){
  c.fillStyle=col; c.strokeStyle=col; c.fillRect(x-r*.3,y-r*1.22,r*.6,r*.32);
  c.beginPath(); c.arc(x,y,r,0,7);
  if(style===0){ c.fill(); c.fillStyle=col==='#000'?'#fff':'#000'; c.fillRect(x-r,y-r*.16,r*2,r*.32); c.beginPath(); c.arc(x-r*.4,y-r*.45,r*.16,0,7); c.fill(); c.fillStyle=col; }
  else if(style===1){ c.lineWidth=Math.max(1,r*.18); c.stroke(); c.beginPath(); c.arc(x,y,r*.42,0,7); c.fill(); }
  else { c.lineWidth=Math.max(1,r*.18); c.stroke(); c.lineWidth=Math.max(1,r*.12); for(const dy of [-.35,.35]){ c.beginPath(); c.moveTo(x-r*.9,y+dy*r); c.lineTo(x+r*.9,y+dy*r); c.stroke(); } }
}
function bellShape(c,x,y,s,tilt,col){
  c.save(); c.translate(x,y); c.rotate(tilt); c.fillStyle=col;
  c.beginPath(); c.moveTo(-s*.08,-s*.5); c.bezierCurveTo(-s*.38,-s*.48,-s*.3,s*.05,-s*.48,s*.32); c.lineTo(s*.48,s*.32); c.bezierCurveTo(s*.3,s*.05,s*.38,-s*.48,s*.08,-s*.5); c.closePath(); c.fill();
  c.beginPath(); c.arc(0,s*.4,s*.11,0,7); c.fill(); c.beginPath(); c.arc(0,-s*.55,s*.08,0,7); c.fill();
  c.fillStyle=col==='#000'?'#fff':'#000'; c.beginPath(); c.ellipse(-s*.16,-s*.14,s*.05,s*.16,0.3,0,7); c.fill(); c.restore();
}
function bowShape(c,x,y,s,col){
  c.save(); c.translate(x,y); c.fillStyle='#fff'; c.strokeStyle=col; c.lineWidth=Math.max(2,s*.09); c.lineJoin='round';
  for(const sg of [-1,1]){ c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(sg*s*.55,-s*.55,sg*s*.95,-s*.15,sg*s*.75,s*.12); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(sg*s*.08,s*.05); c.lineTo(sg*s*.42,s*.62); c.lineTo(sg*s*.24,s*.56); c.lineTo(sg*s*.18,s*.72); c.lineTo(sg*s*.02,s*.12); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle=col; c.beginPath(); c.ellipse(0,s*.02,s*.16,s*.13,0,0,7); c.fill(); c.restore();
}
const XMAS={
  'xmas-lights'(c,e,w,h,t,col){
    const u=Math.max(10,Math.min(w,h)/8), m=u*.55;
    c.lineWidth=Math.max(1,t*.5); roundRect(c,m,m,w-2*m,h-2*m,u*.6); c.stroke();
    edgePoints(m,m,w-2*m,h-2*m,u*1.45).forEach((p,k)=>{ c.save(); c.translate(p.x,p.y); c.rotate(p.a-Math.PI/2+(k%3-1)*.35);
      c.fillRect(-u*.14,0,u*.28,u*.22); c.beginPath(); c.ellipse(0,u*.52,u*.22,u*.34,0,0,7);
      if(k%2){ c.fill(); } else { c.fillStyle='#fff'; c.fill(); c.lineWidth=Math.max(1,u*.09); c.stroke(); c.fillStyle=col; } c.restore(); });
  },
  'candy-cane'(c,e,w,h,t,col){
    const b=Math.max(8,Math.min(w,h)/10), lw=Math.max(1,t*.5);
    c.save(); c.beginPath(); c.rect(0,0,w,h); { const x=b,y=b,W=w-2*b,H=h-2*b,rr=b*.6; c.moveTo(x+rr,y); c.arcTo(x+W,y,x+W,y+H,rr); c.arcTo(x+W,y+H,x,y+H,rr); c.arcTo(x,y+H,x,y,rr); c.arcTo(x,y,x+W,y,rr); c.closePath(); } c.clip('evenodd');
    c.lineWidth=b*.5; c.lineCap='butt'; for(let d=-h;d<w+h;d+=b*1.3){ c.beginPath(); c.moveTo(d,0); c.lineTo(d+h,h); c.stroke(); }
    c.restore(); c.lineWidth=lw; c.strokeRect(lw/2,lw/2,w-lw,h-lw); roundRect(c,b,b,w-2*b,h-2*b,b*.6); c.stroke();
  },
  'holly'(c,e,w,h,t,col){
    const s=Math.min(w,h)*.26, g=Math.max(2,t*.6);
    c.lineWidth=t; roundRect(c,t/2,t/2,w-t,h-t,s*.25); c.stroke(); c.lineWidth=Math.max(1,t*.4); roundRect(c,t*2.5,t*2.5,w-t*5,h-t*5,s*.2); c.stroke(); void g;
    [[s*.12,s*.12,Math.PI/4],[w-s*.12,s*.12,Math.PI*.75],[w-s*.12,h-s*.12,-Math.PI*.75],[s*.12,h-s*.12,-Math.PI/4]].forEach(([x,y,a])=>{
      c.save(); c.fillStyle='#fff'; c.beginPath(); c.arc(x+Math.cos(a)*s*.35,y+Math.sin(a)*s*.35,s*.55,0,7); c.fill(); c.restore(); hollyCluster(c,x+Math.cos(a)*s*.12,y+Math.sin(a)*s*.12,s*.75,a,col); });
  },
  'snowflakes'(c,e,w,h,t,col){
    const u=Math.max(10,Math.min(w,h)/8);
    c.lineWidth=Math.max(1,t*.5); roundRect(c,u*1.25,u*1.25,w-u*2.5,h-u*2.5,u*.4); c.stroke();
    edgePoints(u*.6,u*.6,w-u*1.2,h-u*1.2,u*1.35).forEach((p,k)=>snowflake(c,p.x,p.y,(k%2?u*.36:u*.5),Math.max(1.5,u*.1)));
  },
  'xmas-trees'(c,e,w,h,t,col){
    const s=Math.max(16,Math.min(w,h)/4.2);
    c.lineWidth=t; roundRect(c,t/2,t/2,w-t,h-t,s*.2); c.stroke();
    const n=Math.max(3,Math.round((w-2*t)/(s*.62))); for(let i=0;i<n;i++){ const x=t+(w-2*t)*(i+.5)/n, big=i%2===0; treeShape(c,x,h-t,big?s:s*.72); }
    c.fillRect(t,h-t-s*.06,w-2*t,s*.06);
    const m=Math.max(3,Math.round(n*1.3)); for(let i=0;i<m;i++){ const x=t+(w-2*t)*(i+.5)/m, y=t+s*(i%2?.28:.42); c.beginPath(); starPath(c,x,y,s*.11,s*.11); c.fill(); }
  },
  'baubles'(c,e,w,h,t,col){
    c.lineWidth=t; roundRect(c,t/2,t/2,w-t,h-t,Math.min(w,h)*.08); c.stroke();
    const r=Math.max(8,Math.min(w,h)*.075), n=Math.max(3,Math.round(w/(r*3.4))); c.lineWidth=Math.max(1,t*.4);
    for(let i=0;i<n;i++){ const x=w*(i+.5)/n, len=r*(i%2?1.4:2.4); c.beginPath(); c.moveTo(x,t); c.lineTo(x,t+len); c.stroke(); bauble(c,x,t+len+r*1.2,r,i%3,col); }
    const sr=Math.max(3,r*.28), m=Math.max(3,Math.round(w/(sr*5))); for(let i=0;i<m;i++){ c.beginPath(); starPath(c,w*(i+.5)/m,h-t*2-sr*1.6,sr*1.4,sr*1.4); c.fill(); }
  },
  'gift-bow'(c,e,w,h,t,col){
    const s=Math.min(w*.32,h*.34), top=s*.42;
    c.lineWidth=t; roundRect(c,t/2,top,w-t,h-top-t/2,Math.min(w,h)*.06); c.stroke();
    c.lineWidth=Math.max(1,t*.45); roundRect(c,t*2.6,top+t*2.1,w-t*5.2,h-top-t*4.6,Math.min(w,h)*.04); c.setLineDash([t*1.6,t*1.2]); c.stroke(); c.setLineDash([]);
    bowShape(c,w/2,top,s,col);
  },
  'snowy'(c,e,w,h,t,col){
    const u=Math.max(8,Math.min(w,h)/10);
    c.lineWidth=t; roundRect(c,t/2,t/2,w-t,h-t,u); c.stroke();
    // snow cap with a lumpy edge, then icicles under it
    const capY=u*1.3; c.beginPath(); c.moveTo(t,t); c.lineTo(w-t,t); c.lineTo(w-t,capY);
    const n=Math.max(4,Math.round(w/(u*2.4))); for(let i=n;i>0;i--){ const x0=t+(w-2*t)*i/n, x1=t+(w-2*t)*(i-1)/n, dip=capY+(i%2?u*.55:u*.25); c.quadraticCurveTo((x0+x1)/2,dip+u*.5,x1,capY); }
    c.closePath(); c.fillStyle='#fff'; c.fill(); c.fillStyle=col; c.lineWidth=Math.max(1,t*.6); c.stroke();
    const m=Math.max(5,Math.round(w/(u*1.1))); for(let i=1;i<m;i++){ const x=t+(w-2*t)*i/m, L=u*(i%3===0?1.5:i%2?.9:1.2); c.beginPath(); c.moveTo(x-u*.22,capY+u*.25); c.lineTo(x+u*.22,capY+u*.25); c.lineTo(x,capY+u*.25+L); c.closePath(); c.fill(); }
    // snow on the ground
    c.beginPath(); c.moveTo(t,h-t); const k=Math.max(3,Math.round(w/(u*4))); for(let i=0;i<k;i++){ const x0=t+(w-2*t)*i/k, x1=t+(w-2*t)*(i+1)/k; c.quadraticCurveTo((x0+x1)/2,h-t-u*(i%2?1.3:.8),x1,h-t); } c.lineWidth=Math.max(1,t*.6); c.stroke();
    snowflake(c,u*1.4,h-u*2.6,u*.75,Math.max(1.5,u*.16)); snowflake(c,w-u*1.4,h-u*2.6,u*.75,Math.max(1.5,u*.16));
  },
  'bells'(c,e,w,h,t,col){
    const s=Math.min(w,h)*.3;
    c.lineWidth=t; c.strokeRect(t/2,t/2,w-t,h-t); c.lineWidth=Math.max(1,t*.4); c.strokeRect(t*2.5,t*2.5,w-t*5,h-t*5);
    for(const [x,sg] of [[s*.62,1],[w-s*.62,-1]]){ c.fillStyle='#fff'; c.fillRect(x-s*.62,0,s*1.24,s*1.15); c.fillStyle=col;
      bellShape(c,x-sg*s*.16,s*.56,s*.62,sg*.25,col); bellShape(c,x+sg*s*.16,s*.62,s*.62,-sg*.12,col); hollyLeaf(c,x,s*.1,s*.38,sg>0?0:Math.PI); berry(c,x,s*.13,s*.07,col); }
  },
  'garland'(c,e,w,h,t,col){
    const u=Math.max(8,Math.min(w,h)/11), m=u*1.1;
    c.lineWidth=Math.max(1,u*.16); c.lineCap='round';
    c.lineWidth=Math.max(1,u*.13);
    edgePoints(m,m,w-2*m,h-2*m,u*.6).forEach((p,k)=>{ const nx=Math.cos(p.a), ny=Math.sin(p.a), tx=-ny, ty=nx;
      for(const sg of [-1,1]){ const L=u*(k%2?.8:.95); c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(p.x+sg*nx*L+tx*L*.6,p.y+sg*ny*L+ty*L*.6); c.stroke(); } });
    c.lineCap='butt';
    edgePoints(m,m,w-2*m,h-2*m,u*3.6).forEach((p,k)=>{ c.fillStyle='#fff'; c.beginPath(); c.arc(p.x,p.y,u*.75,0,7); c.fill(); c.fillStyle=col;
      if(k%2){ berry(c,p.x-u*.25,p.y,u*.32,col); berry(c,p.x+u*.25,p.y-u*.1,u*.28,col); berry(c,p.x,p.y+u*.3,u*.26,col); }
      else { c.beginPath(); starPath(c,p.x,p.y,u*.7,u*.7); c.fill(); } });
  },
};

function shapePath(c,kind,x,y,w,h){
  const cx=x+w/2, cy=y+h/2; c.beginPath();
  switch(kind){
    case 'rect': c.rect(x,y,w,h); break;
    case 'rounded': roundRect(c,x,y,w,h,Math.min(w,h)*.22); break;
    case 'circle': c.ellipse(cx,cy,w/2,h/2,0,0,7); break;
    case 'triangle': c.moveTo(cx,y); c.lineTo(x+w,y+h); c.lineTo(x,y+h); c.closePath(); break;
    case 'diamond': c.moveTo(cx,y); c.lineTo(x+w,cy); c.lineTo(cx,y+h); c.lineTo(x,cy); c.closePath(); break;
    case 'star': starPath(c,cx,cy,w/2,h/2); break;
    case 'heart': heartPath(c,x,y,w,h); break;
    case 'hexagon': for(let i=0;i<6;i++){ const a=Math.PI/6+i*Math.PI/3; c.lineTo(cx+Math.cos(a)*w/2, cy+Math.sin(a)*h/2); } c.closePath(); break;
    case 'arrow': c.moveTo(x,y+h*.3); c.lineTo(x+w*.6,y+h*.3); c.lineTo(x+w*.6,y); c.lineTo(x+w,cy); c.lineTo(x+w*.6,y+h); c.lineTo(x+w*.6,y+h*.7); c.lineTo(x,y+h*.7); c.closePath(); break;
    case 'speech': { const bh=h*.78, r=Math.min(w,bh)*.25; c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+bh,r); c.arcTo(x+w,y+bh,x,y+bh,r); c.lineTo(x+w*.36,y+bh); c.lineTo(x+w*.2,y+h); c.lineTo(x+w*.22,y+bh); c.arcTo(x,y+bh,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); break; }
    case 'burst': starPath(c,cx,cy,w/2,h/2,14,.72); break;
  }
}
function drawShape(c,e,w,h){
  const t=Math.max(1,e.thick||4), col=ink(e); c.fillStyle=col; c.strokeStyle=col; c.lineWidth=t;
  if(e.kind==='line'){ c.beginPath(); c.lineCap=e.lineStyle==='dotted'?'round':'butt';
    if(e.lineStyle==='dashed') c.setLineDash([t*3,t*2]); else if(e.lineStyle==='dotted') c.setLineDash([0.1,t*2]);
    c.moveTo(t/2,h/2); c.lineTo(w-t/2,h/2); c.stroke(); c.setLineDash([]); c.lineCap='butt'; return; }
  if(e.filled){ shapePath(c,e.kind,0,0,w,h); c.fill(); }
  else { shapePath(c,e.kind,t/2,t/2,w-t,h-t); c.stroke(); }
}

function fontStr(e,size){ return `${e.italic?'italic ':''}${e.bold?700:400} ${size}px "${e.font}", "Plus Jakarta Sans", sans-serif`; }
function wrap(c,text,maxW){
  const out=[];
  text.split('\n').forEach(par=>{
    const words=par.split(/(\s+)/); let line='';
    words.forEach(wd=>{ const test=line+wd; if(c.measureText(test).width>maxW && line.trim()!==''){ out.push(line.trimEnd()); line=wd.trimStart(); } else line=test; });
    out.push(line);
  });
  return out;
}
function textOf(e,ctx){ let t=fmt(e.text,ctx); if(e.caps) t=t.toUpperCase(); return t; }
function layoutText(c,e,w,h,ctx){
  const pad=e.invert?Math.min(w,h)*.08:0, bw=w-2*pad, bh=h-2*pad;
  const txt=textOf(e,ctx); let size=Math.max(4,e.size), lines, lh;
  for(let guard=0;guard<200;guard++){
    c.font=fontStr(e,size); c.letterSpacing=(e.spacing||0)+'px';
    lines=wrap(c,txt,bw); lh=size*(e.lineH||1.15);
    const tooWide=lines.some(l=>c.measureText(l).width>bw+0.5);
    if(!e.fit || size<=6 || (lines.length*lh<=bh+0.5 && !tooWide)) break;
    size*=0.94;
  }
  return {size,lines,lh,pad};
}
function drawText(c,e,w,h,ctx){
  const col=ink(e);
  if(e.curve) return drawCurvedText(c,e,w,h,ctx);
  const L=layoutText(c,e,w,h,ctx);
  if(e.invert){ c.fillStyle=col; roundRect(c,0,0,w,h,Math.min(w,h)*.18); c.fill(); c.fillStyle=e.white?'#000':'#fff'; } else c.fillStyle=col;
  c.font=fontStr(e,L.size); c.letterSpacing=(e.spacing||0)+'px'; c.textBaseline='middle'; c.textAlign=e.align||'center';
  const ax=e.align==='left'?L.pad:e.align==='right'?w-L.pad:w/2;
  let y=h/2-(L.lines.length*L.lh)/2+L.lh/2;
  L.lines.forEach(l=>{ c.fillText(l,ax,y); y+=L.lh; });
  c.letterSpacing='0px';
}
function drawCurvedText(c,e,w,h,ctx){
  const txt=textOf(e,ctx).replace(/\s*\n\s*/g,' '), theta=clamp(e.curve,-100,100)/100*Math.PI, sp=e.spacing||0;
  let size=Math.max(4,e.size), widths, tw;
  for(let guard=0;guard<120;guard++){
    c.font=fontStr(e,size); c.letterSpacing='0px';
    widths=[...txt].map(ch=>c.measureText(ch).width+sp); tw=widths.reduce((a,b)=>a+b,0);
    const r=tw/Math.abs(theta), chord=Math.abs(theta)>=Math.PI?2*r:2*r*Math.sin(Math.abs(theta)/2), sag=r*(1-Math.cos(Math.abs(theta)/2));
    if(!e.fit || size<=6 || (chord<=w && sag+size<=h)) break; size*=0.94;
  }
  const r=tw/Math.abs(theta), sag=r*(1-Math.cos(Math.abs(theta)/2));
  c.fillStyle=ink(e); c.textAlign='center'; c.textBaseline='middle';
  const up=theta>0; const cy= up ? (h/2-sag/2+size*.1)+r : (h/2+sag/2-size*.1)-r;
  let acc=0; const chars=[...txt];
  chars.forEach((ch,i)=>{
    const a=-Math.abs(theta)/2+(acc+widths[i]/2)/r; acc+=widths[i];
    c.save();
    if(up){ c.translate(w/2+r*Math.sin(a), cy-r*Math.cos(a)); c.rotate(a); }
    else { c.translate(w/2+r*Math.sin(a), cy+r*Math.cos(a)); c.rotate(-a); }
    c.fillText(ch,0,0); c.restore();
  });
}

/* Turn a picture into printer dots: black/white at exact size */
function processPicture(src,w,h,e,emoji){
  w=Math.max(1,Math.round(w)); h=Math.max(1,Math.round(h));
  const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
  const c=cv.getContext('2d',{willReadFrequently:true}); if(!emoji){ c.fillStyle='#fff'; c.fillRect(0,0,w,h); }
  src(c,w,h);
  const d=c.getImageData(0,0,w,h), px=d.data, g=new Float32Array(w*h);
  const br=(e.bright||0)*1.6, ct=Math.pow(1+(e.contrast||0)/100,1.6);
  for(let i=0;i<w*h;i++){ const a=px[i*4+3]/255; let v=(0.299*px[i*4]+0.587*px[i*4+1]+0.114*px[i*4+2]);
    if(emoji){ v = a<0.3 ? 255 : v*0.62; } else v=v*a+255*(1-a);
    v=(v-128)*ct+128+br; if(e.invert) v=255-v; g[i]=v; }
  if(emoji){ // draw a crisp outline around colourful pictures so they read well in black and white
    const t=Math.max(1,Math.round(Math.min(w,h)/48)), solid=i=>px[i*4+3]>=77;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x; if(!solid(i)) continue; let edge=false;
      for(let dy=-t;dy<=t&&!edge;dy++) for(let dx=-t;dx<=t;dx++){ const xx=x+dx, yy=y+dy; if(xx<0||yy<0||xx>=w||yy>=h||!solid(yy*w+xx)){ edge=true; break; } }
      if(edge) g[i]=e.invert?255:0; }
  }
  const dither=e.mode!=='solid';
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*w+x, old=g[i], nv=old<128?0:255; g[i]=nv;
    if(dither){ const err=old-nv; if(x+1<w) g[i+1]+=err*7/16; if(y+1<h){ if(x>0) g[i+w-1]+=err*3/16; g[i+w]+=err*5/16; if(x+1<w) g[i+w+1]+=err/16; } }
  }
  const white=!!e.white;
  for(let i=0;i<w*h;i++){ const black=g[i]<128; if(white){ px[i*4]=px[i*4+1]=px[i*4+2]=255; px[i*4+3]=black?255:0; } else { px[i*4]=px[i*4+1]=px[i*4+2]=black?0:255; px[i*4+3]=black?255:0; } }
  c.putImageData(d,0,0); return cv;
}
function pictureFor(e){
  const key=[e.type,e.type==='image'?e.src.length+e.src.slice(-32):e.char,Math.round(e.w),Math.round(e.h),e.mode,e.bright,e.contrast,e.invert,e.white].join('|');
  if(procCache.has(key)) return procCache.get(key);
  if(e.type==='image'){
    const im=getImg(e.src); if(!im.complete||!im.naturalWidth) return null;
    return cachePut(key,processPicture((c,w,h)=>{ const s=Math.min(w/im.naturalWidth,h/im.naturalHeight), dw=im.naturalWidth*s, dh=im.naturalHeight*s; c.drawImage(im,(w-dw)/2,(h-dh)/2,dw,dh); },e.w,e.h,e));
  }
  return cachePut(key,processPicture((c,w,h)=>{ const s=Math.min(w,h); c.font=`${s*.86}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; c.textAlign='center'; c.textBaseline='middle'; c.fillText(e.char,w/2,h/2+s*.04); },e.w,e.h,e,true));
}
function qrMatrix(data){
  const key='qr|'+data; if(procCache.has(key)) return procCache.get(key);
  try{ qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8']; const q=qrcode(0,'M'); q.addData(data||' '); q.make(); const n=q.getModuleCount(), m=[]; for(let r=0;r<n;r++){ m.push([]); for(let c=0;c<n;c++) m[r].push(q.isDark(r,c)); } return cachePut(key,m); }
  catch(_){ return null; }
}
function drawQR(c,e,w,h){
  const m=qrMatrix(e.data); if(!m){ c.fillStyle=ink(e); c.font='bold 16px sans-serif'; c.textAlign='center'; c.fillText('Too long',w/2,h/2); return; }
  const n=m.length, s=Math.min(w,h), mod=Math.max(1,Math.floor(s/n)), size=mod*n, ox=Math.round((w-size)/2), oy=Math.round((h-size)/2);
  c.fillStyle=ink(e);
  for(let r=0;r<n;r++) for(let k=0;k<n;k++) if(m[r][k]) c.fillRect(ox+k*mod,oy+r*mod,mod,mod);
}
function barcodeCanvas(e,w,h){
  const key=['bc',e.data,Math.round(w),Math.round(h),e.showText,e.white].join('|'); if(procCache.has(key)) return procCache.get(key);
  const textH=e.showText?Math.max(10,Math.round(h*.22)):0, barH=Math.max(4,Math.round(h-textH));
  try{
    const probe=document.createElement('canvas'); JsBarcode(probe,e.data||' ',{width:1,height:4,displayValue:false,margin:0});
    const mod=Math.max(1,Math.floor(w/probe.width));
    const bc=document.createElement('canvas'); JsBarcode(bc,e.data,{width:mod,height:barH,displayValue:false,margin:0,background:'rgba(0,0,0,0)',lineColor:e.white?'#fff':'#000'});
    const out=document.createElement('canvas'); out.width=Math.max(bc.width,1); out.height=barH+textH;
    const c=out.getContext('2d'); c.drawImage(bc,0,0);
    if(textH){ c.fillStyle=e.white?'#fff':'#000'; c.font=`700 ${textH*.85}px "Roboto Mono", monospace`; c.textAlign='center'; c.textBaseline='bottom'; c.fillText(e.data,out.width/2,out.height); }
    return cachePut(key,out);
  }catch(_){ return cachePut(key,null); }
}

function drawElement(c,e,ctx){
  const w=e.w, h=e.h;
  c.save(); c.translate(e.x+w/2,e.y+h/2); if(e.rot) c.rotate(e.rot*Math.PI/180); c.translate(-w/2,-h/2);
  switch(e.type){
    case 'frame': drawFrame(c,e,w,h); break;
    case 'shape': drawShape(c,e,w,h); break;
    case 'text': drawText(c,e,w,h,ctx); break;
    case 'qr': drawQR(c,e,w,h); break;
    case 'barcode': { const bc=barcodeCanvas(e,w,h); if(bc){ c.imageSmoothingEnabled=false; c.drawImage(bc,Math.round((w-bc.width)/2),Math.round((h-bc.height)/2)); }
      else { c.strokeStyle=ink(e); c.strokeRect(0,0,w,h); c.fillStyle=ink(e); c.font='14px sans-serif'; c.textAlign='center'; c.fillText('Barcode: letters & numbers only',w/2,h/2); } break; }
    case 'image': case 'emoji': { const p=pictureFor(e); if(p){ c.imageSmoothingEnabled=false; c.drawImage(p,0,0,w,h); } break; }
  }
  c.restore();
}
function renderLabel(c,l,ctx){
  const W=LW(l), H=LH(l);
  c.save(); c.fillStyle=l.bg==='black'?'#000':'#fff'; c.fillRect(0,0,W,H);
  c.beginPath(); c.rect(0,0,W,H); c.clip();
  for(const e of l.elements) drawElement(c,e,ctx);
  c.restore();
}
/* Printer bitmap: 1 = black, centred on the 384-dot head, optional 180° turn */
function toBits(l,n){
  const W=LW(l), H=LH(l);
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  const c=cv.getContext('2d',{willReadFrequently:true}); renderLabel(c,l,{n});
  const px=c.getImageData(0,0,W,H).data;
  const PW=Math.max(HEAD,W), off=Math.floor((PW-W)/2), bpr=PW/8, out=new Uint8Array(bpr*H), flip=!!settings.flip;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const sx=flip?W-1-x:x, sy=flip?H-1-y:y, i=(sy*W+sx)*4;
    if(px[i+3]>=128&&px[i]<128){ const X=x+off; out[y*bpr+(X>>3)]|=0x80>>(X&7); }
  }
  return {bits:out,bpr,H,W:PW};
}
function previewCanvas(l){
  const W=LW(l), H=LH(l), cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  const c=cv.getContext('2d',{willReadFrequently:true}); renderLabel(c,l,{n:1});
  const d=c.getImageData(0,0,W,H), p=d.data; for(let i=0;i<p.length;i+=4){ const v=(p[i+3]>=128&&p[i]<128)?0:255; p[i]=p[i+1]=p[i+2]=v; p[i+3]=255; } c.putImageData(d,0,0); return cv;
}
function thumbCanvas(l,maxH,maxW){
  const W=LW(l), H=LH(l), k=Math.min(maxH/H,(maxW||1e9)/W), cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(W*k)); cv.height=Math.max(1,Math.round(H*k));
  const c=cv.getContext('2d'); c.scale(k,k); renderLabel(c,l,{n:1}); return cv;
}

/* =====================================================================
   Stage view (zoom, pan, selection)
   ===================================================================== */
const stage=$('#stage'), view=$('#view'), vctx=view.getContext('2d');
const V={zoom:1,panX:0,panY:0,s:1,ox:0,oy:0,dpr:1};
let guides=[], hud=null, hoverId=null, previewCache=null;
function computeView(){
  const Sw=stage.clientWidth, Sh=stage.clientHeight, W=LW(lab), H=LH(lab), phone=isPhone();
  const pl=phone?16:56, pr=phone?16:56, pt=phone?54:72; let pb=phone?(selId?78:24):64;
  if(phone&&!panelEl.classList.contains('closed')){ const prc=panelEl.getBoundingClientRect(), src=stage.getBoundingClientRect(); if(prc.height) pb=Math.max(pb,src.bottom-prc.top+14); }
  const fit=Math.max(0.05,Math.min((Sw-pl-pr)/W,(Sh-pt-pb)/H));
  V.fit=fit; V.s=fit*V.zoom;
  V.ox=pl+((Sw-pl-pr)-W*V.s)/2+V.panX; V.oy=pt+((Sh-pt-pb)-H*V.s)/2+V.panY;
}
function toDots(cx,cy){ const r=view.getBoundingClientRect(); return {x:(cx-r.left-V.ox)/V.s, y:(cy-r.top-V.oy)/V.s}; }
function toScreen(x,y){ return {x:V.ox+x*V.s, y:V.oy+y*V.s}; }
function corners(e){
  const cx=e.x+e.w/2, cy=e.y+e.h/2, a=(e.rot||0)*Math.PI/180, co=Math.cos(a), si=Math.sin(a);
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([sx,sy])=>{ const lx=sx*e.w/2, ly=sy*e.h/2; return {x:cx+lx*co-ly*si, y:cy+lx*si+ly*co}; });
}
function aabb(e){ const cs=corners(e); const xs=cs.map(p=>p.x), ys=cs.map(p=>p.y); return {l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)}; }
function toLocal(e,p){ const cx=e.x+e.w/2, cy=e.y+e.h/2, a=-(e.rot||0)*Math.PI/180, dx=p.x-cx, dy=p.y-cy; return {x:dx*Math.cos(a)-dy*Math.sin(a)+e.w/2, y:dx*Math.sin(a)+dy*Math.cos(a)+e.h/2}; }
function rotVec(x,y,deg){ const a=deg*Math.PI/180; return {x:x*Math.cos(a)-y*Math.sin(a), y:x*Math.sin(a)+y*Math.cos(a)}; }

function requestDraw(pagesToo){
  if(pagesToo) pagesDirty=true;
  if(redrawSoon) return; redrawSoon=requestAnimationFrame(()=>{ redrawSoon=null; draw(); if(pagesDirty){ pagesDirty=false; renderPagesSoon(); } });
}
let pagesDirty=false;
function draw(){
  if(!lab) return;
  const dpr=window.devicePixelRatio||1, Sw=stage.clientWidth, Sh=stage.clientHeight;
  if(view.width!==Math.round(Sw*dpr)||view.height!==Math.round(Sh*dpr)){ view.width=Math.round(Sw*dpr); view.height=Math.round(Sh*dpr); }
  V.dpr=dpr; computeView();
  const c=vctx, W=LW(lab), H=LH(lab);
  c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,Sw,Sh);
  // sticker shadow + paper
  c.save(); c.shadowColor='rgba(20,20,40,.18)'; c.shadowBlur=24; c.shadowOffsetY=6; c.fillStyle='#fff'; c.fillRect(V.ox,V.oy,W*V.s,H*V.s); c.restore();
  if(preview){
    if(!previewCache) previewCache=previewCanvas(lab);
    c.imageSmoothingEnabled=V.s<1; c.drawImage(previewCache,V.ox,V.oy,W*V.s,H*V.s); c.imageSmoothingEnabled=true;
  } else {
    c.save(); c.setTransform(dpr*V.s,0,0,dpr*V.s,dpr*V.ox,dpr*V.oy); renderLabel(c,lab,{n:1}); c.restore();
  }
  // printable area hint for stickers wider than the head
  if(lab.widthMm>48){ c.save(); c.fillStyle='rgba(109,58,224,.07)'; const extra=(lab.widthMm-48)/2*DPM*V.s; c.fillRect(V.ox-extra,V.oy,extra,H*V.s); c.fillRect(V.ox+W*V.s,V.oy,extra,H*V.s); c.restore(); }
  // guides
  c.save(); c.strokeStyle='#e0559b'; c.lineWidth=1; c.setLineDash([4,3]);
  guides.forEach(g=>{ c.beginPath(); if(g.x!=null){ const p=toScreen(g.x,0); c.moveTo(p.x,V.oy-12); c.lineTo(p.x,V.oy+H*V.s+12); } else { const p=toScreen(0,g.y); c.moveTo(V.ox-12,p.y); c.lineTo(V.ox+W*V.s+12,p.y); } c.stroke(); });
  c.restore();
  // hover
  const hv=hoverId&&hoverId!==selId&&lab.elements.find(e=>e.id===hoverId);
  if(hv){ c.save(); c.strokeStyle='rgba(109,58,224,.55)'; c.lineWidth=1.5; poly(c,corners(hv)); c.stroke(); c.restore(); }
  // selection
  const e=sel();
  if(e){
    c.save(); const cs=corners(e);
    c.strokeStyle='#6d3ae0'; c.lineWidth=1.6; poly(c,cs); c.stroke();
    if(!e.locked){
      handles(e).forEach(hd=>{ c.beginPath();
        if(hd.kind==='rot'){ const top=toScreen(hd.ax,hd.ay); c.strokeStyle='#6d3ae0'; c.lineWidth=1.2; c.moveTo(top.x,top.y); c.lineTo(hd.sx,hd.sy); c.stroke();
          c.beginPath(); c.arc(hd.sx,hd.sy,11,0,7); c.fillStyle='#fff'; c.fill(); c.lineWidth=1.6; c.stroke(); drawRotIcon(c,hd.sx,hd.sy); }
        else if(hd.kind==='side'){ c.save(); c.translate(hd.sx,hd.sy); c.rotate((e.rot||0)*Math.PI/180+(hd.hx?Math.PI/2:0)); roundRect(c,-9,-3.5,18,7,3.5); c.fillStyle='#fff'; c.fill(); c.strokeStyle='#6d3ae0'; c.lineWidth=1.4; c.stroke(); c.restore(); }
        else { c.arc(hd.sx,hd.sy,6.5,0,7); c.fillStyle='#fff'; c.fill(); c.strokeStyle='#6d3ae0'; c.lineWidth=1.6; c.stroke(); }
      });
    } else { const p=cs[1]; c.fillStyle='#6d3ae0'; c.beginPath(); c.arc(p.x*V.s+V.ox,p.y*V.s+V.oy,10,0,7); c.fill(); c.fillStyle='#fff'; c.font='11px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('🔒',p.x*V.s+V.ox,p.y*V.s+V.oy); }
    c.restore();
  }
  if(hud){ c.save(); c.font='600 12px "Plus Jakarta Sans",sans-serif'; const tw=c.measureText(hud.text).width+16; c.fillStyle='rgba(23,24,28,.85)'; roundRect(c,hud.x-tw/2,hud.y,tw,24,8); c.fill(); c.fillStyle='#fff'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(hud.text,hud.x,hud.y+12); c.restore(); }
  $('#stageHint').hidden = lab.elements.length>0;
  document.body.classList.toggle('has-sel',!!e);
}
function poly(c,cs){ c.beginPath(); cs.forEach((p,i)=>{ const s=toScreen(p.x,p.y); i?c.lineTo(s.x,s.y):c.moveTo(s.x,s.y); }); c.closePath(); }
function drawRotIcon(c,x,y){ c.save(); c.strokeStyle='#6d3ae0'; c.lineWidth=1.5; c.beginPath(); c.arc(x,y,5,-Math.PI*.1,Math.PI*1.4); c.stroke(); c.beginPath(); c.moveTo(x+5,y-4); c.lineTo(x+5,y); c.lineTo(x+1,y); c.stroke(); c.restore(); }

const ASPECT_TYPES=new Set(['image','emoji','qr']);
function handles(e){
  const out=[], a=e.rot||0, cx=e.x+e.w/2, cy=e.y+e.h/2;
  const at=(hx,hy)=>{ const v=rotVec(hx*e.w/2,hy*e.h/2,a); return {x:cx+v.x,y:cy+v.y}; };
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([hx,hy])=>{ const p=at(hx,hy), s=toScreen(p.x,p.y); out.push({kind:'corner',hx,hy,sx:s.x,sy:s.y}); });
  if(!ASPECT_TYPES.has(e.type)){
    const sides=e.type==='text'?[[-1,0],[1,0]]:[[-1,0],[1,0],[0,-1],[0,1]];
    if(e.w*V.s>36||e.h*V.s>36) sides.forEach(([hx,hy])=>{ const p=at(hx,hy), s=toScreen(p.x,p.y); out.push({kind:'side',hx,hy,sx:s.x,sy:s.y}); });
  }
  const top=at(0,-1), dir=rotVec(0,-1,a), s=toScreen(top.x,top.y);
  out.push({kind:'rot',ax:top.x,ay:top.y,sx:s.x+dir.x*30,sy:s.y+dir.y*30});
  return out;
}
function hitHandle(e,sx,sy,touch){
  const R=touch?22:11; let best=null, bd=1e9;
  for(const hd of handles(e)){ const d=Math.hypot(hd.sx-sx,hd.sy-sy); if(d<R&&d<bd){ bd=d; best=hd; } }
  return best;
}
function hitElement(p,touch){
  const tol=(touch?12:6)/V.s, els=[...lab.elements].reverse();
  const inside=(e,t)=>{ const q=toLocal(e,p); return q.x>=-t&&q.x<=e.w+t&&q.y>=-t&&q.y<=e.h+t; };
  return els.find(e=>e.type!=='frame'&&inside(e,tol)) || els.find(e=>e.type==='frame'&&inside(e,tol)) || null;
}

/* ----- pointer handling ----- */
const pointers=new Map(); let drag=null, pinch=null, tapInfo=null;
stage.addEventListener('pointerdown',ev=>{
  if(ev.button>0) return;
  stage.setPointerCapture(ev.pointerId);
  pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
  const rect=view.getBoundingClientRect();
  if(pointers.size===2){
    drag=null; guides=[]; hud=null;
    const [a,b]=[...pointers.values()];
    pinch={d:Math.hypot(a.x-b.x,a.y-b.y), mx:(a.x+b.x)/2-rect.left, my:(a.y+b.y)/2-rect.top, zoom:V.zoom, panX:V.panX, panY:V.panY, s:V.s, ox:V.ox, oy:V.oy};
    return;
  }
  if(pointers.size>2) return;
  const touch=ev.pointerType!=='mouse', sx=ev.clientX-rect.left, sy=ev.clientY-rect.top, p=toDots(ev.clientX,ev.clientY);
  const cur=sel();
  tapInfo={x:ev.clientX,y:ev.clientY,moved:false,wasSelected:cur?cur.id:null,t:Date.now()};
  if(cur&&!cur.locked){
    const hd=hitHandle(cur,sx,sy,touch);
    if(hd){ startHandleDrag(cur,hd,p); return; }
  }
  const hit=hitElement(p,touch);
  if(hit){
    if(selId!==hit.id){ selId=hit.id; onSelectionChange(); }
    if(!hit.locked) drag={mode:'move',e:hit,sx:p.x,sy:p.y,ox:hit.x,oy:hit.y};
    else drag={mode:'pan',cx:ev.clientX,cy:ev.clientY,px:V.panX,py:V.panY};
  } else {
    if(selId){ selId=null; onSelectionChange(); }
    drag={mode:'pan',cx:ev.clientX,cy:ev.clientY,px:V.panX,py:V.panY};
  }
  requestDraw();
});
function startHandleDrag(e,hd,p){
  if(hd.kind==='rot'){ const cx=e.x+e.w/2, cy=e.y+e.h/2; drag={mode:'rot',e,cx,cy,a0:Math.atan2(p.y-cy,p.x-cx),r0:e.rot||0}; return; }
  const a=e.rot||0, cx=e.x+e.w/2, cy=e.y+e.h/2;
  const ax=hd.hx?-hd.hx*e.w/2:0, ay=hd.hy?-hd.hy*e.h/2:0, av=rotVec(ax,ay,a);
  drag={mode:'resize',e,hx:hd.hx,hy:hd.hy,kind:hd.kind,anchor:{x:cx+av.x,y:cy+av.y},w0:e.w,h0:e.h,size0:e.size,a};
}
stage.addEventListener('pointermove',ev=>{
  const rect=view.getBoundingClientRect();
  if(!pointers.has(ev.pointerId)){ // hover (mouse)
    if(ev.pointerType==='mouse'){ const p=toDots(ev.clientX,ev.clientY), cur=sel(); let cursor='default';
      if(cur&&!cur.locked){ const hd=hitHandle(cur,ev.clientX-rect.left,ev.clientY-rect.top,false); if(hd) cursor=hd.kind==='rot'?'grab':(hd.kind==='side'?(hd.hx?'ew-resize':'ns-resize'):((hd.hx*hd.hy>0)?'nwse-resize':'nesw-resize')); }
      const hit=cursor==='default'?hitElement(p,false):null; if(hit) cursor=hit.locked?'default':'move';
      stage.style.cursor=cursor; const hid=hit?hit.id:null; if(hid!==hoverId){ hoverId=hid; requestDraw(); } }
    return;
  }
  pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
  if(tapInfo&&Math.hypot(ev.clientX-tapInfo.x,ev.clientY-tapInfo.y)>5) tapInfo.moved=true;
  if(pinch&&pointers.size>=2){
    const [a,b]=[...pointers.values()], d=Math.hypot(a.x-b.x,a.y-b.y), mx=(a.x+b.x)/2-rect.left, my=(a.y+b.y)/2-rect.top;
    const z=clamp(pinch.zoom*d/pinch.d,0.4,8);
    // keep the dot under the fingers' midpoint in place
    const dotX=(pinch.mx-pinch.ox)/pinch.s, dotY=(pinch.my-pinch.oy)/pinch.s;
    V.zoom=z; V.panX=0; V.panY=0; computeView();
    V.panX=mx-(V.ox+dotX*V.s); V.panY=my-(V.oy+dotY*V.s);
    updateZoomLabel(); requestDraw(); return;
  }
  if(!drag) return;
  const p=toDots(ev.clientX,ev.clientY);
  if(drag.mode==='pan'){ if(!tapInfo||tapInfo.moved){ V.panX=drag.px+(ev.clientX-drag.cx); V.panY=drag.py+(ev.clientY-drag.cy); requestDraw(); } return; }
  if(!tapInfo.moved) return;
  const e=drag.e;
  if(drag.mode==='move'){
    e.x=drag.ox+(p.x-drag.sx); e.y=drag.oy+(p.y-drag.sy);
    snapMove(e); e.x=Math.round(e.x); e.y=Math.round(e.y);
    hud=null;
  } else if(drag.mode==='rot'){
    let a=drag.r0+(Math.atan2(p.y-drag.cy,p.x-drag.cx)-drag.a0)*180/Math.PI;
    a=((a+540)%360)-180; for(const s of [-180,-90,-45,0,45,90,180]) if(Math.abs(a-s)<4) a=s;
    e.rot=Math.round(a); const sp=toScreen(drag.cx,drag.cy); hud={text:e.rot+'°',x:sp.x,y:sp.y-14};
  } else if(drag.mode==='resize') doResize(e,p,ev.shiftKey);
  previewCache=null; requestDraw();
});
function doResize(e,p,shift){
  const d=drag, lv=rotVec(p.x-d.anchor.x,p.y-d.anchor.y,-d.a), MIN=8;
  let w=d.w0, h=d.h0;
  const aspect=ASPECT_TYPES.has(e.type)||(d.kind==='corner'&&(e.type==='text'||shift));
  if(d.kind==='corner'&&aspect){
    const vx=lv.x*d.hx, vy=lv.y*d.hy; const k=Math.max(MIN/Math.min(d.w0,d.h0),(vx*d.w0+vy*d.h0)/(d.w0*d.w0+d.h0*d.h0));
    w=d.w0*k; h=d.h0*k; if(e.type==='text') e.size=Math.max(4,Math.round(d.size0*k*10)/10);
  } else {
    if(d.hx) w=Math.max(MIN,lv.x*d.hx); if(d.hy) h=Math.max(MIN,lv.y*d.hy);
  }
  const cv=rotVec(d.hx?d.hx*w/2:0,d.hy?d.hy*h/2:0,d.a);
  // centre = anchor + offset; for sides the anchor is the opposite edge's midpoint
  const cx=d.anchor.x+cv.x, cy=d.anchor.y+cv.y;
  e.w=Math.round(w); e.h=Math.round(h); e.x=Math.round(cx-e.w/2); e.y=Math.round(cy-e.h/2);
  const bb=aabb(e), sp=toScreen((bb.l+bb.r)/2,bb.b);
  hud={text:`${r1(e.w/DPM)} × ${r1(e.h/DPM)} mm`,x:sp.x,y:sp.y+12};
}
function snapMove(e){
  guides=[]; const th=7/V.s, W=LW(lab), H=LH(lab), bb=aabb(e);
  const tx=[0,W/2,W], ty=[0,H/2,H];
  lab.elements.forEach(o=>{ if(o===e) return; const b=aabb(o); tx.push(b.l,(b.l+b.r)/2,b.r); ty.push(b.t,(b.t+b.b)/2,b.b); });
  const best=(vals,targets)=>{ let r=null; vals.forEach(v=>targets.forEach(t=>{ const d=t-v; if(Math.abs(d)<=th&&(!r||Math.abs(d)<Math.abs(r.d))) r={d,t}; })); return r; };
  const bx=best([bb.l,(bb.l+bb.r)/2,bb.r],tx), by=best([bb.t,(bb.t+bb.b)/2,bb.b],ty);
  if(bx){ e.x+=bx.d; guides.push({x:bx.t}); } if(by){ e.y+=by.d; guides.push({y:by.t}); }
}
function endPointer(ev){
  if(!pointers.has(ev.pointerId)) return;
  pointers.delete(ev.pointerId);
  if(pinch){ if(pointers.size<2) pinch=null; tapInfo=null; drag=null; return; }
  const wasDrag=drag&&drag.mode!=='pan'&&tapInfo&&tapInfo.moved;
  const e=sel();
  if(tapInfo&&!tapInfo.moved&&e&&tapInfo.wasSelected===e.id&&!e.locked&&ev.pointerType!=='mouse'){
    if(e.type==='text') openTextEditor(); else if(e.type==='qr'||e.type==='barcode') openPanel('props');
  }
  drag=null; guides=[]; hud=null; tapInfo=null;
  if(wasDrag) changed(); else requestDraw();
}
stage.addEventListener('pointerup',endPointer);
stage.addEventListener('pointercancel',endPointer);
stage.addEventListener('pointerleave',ev=>{ if(ev.pointerType==='mouse'&&hoverId){ hoverId=null; requestDraw(); } });
stage.addEventListener('dblclick',ev=>{ const e=sel(); if(e&&e.type==='text'&&!e.locked) openTextEditor(); else if(!e){ fitView(); } });
stage.addEventListener('wheel',ev=>{
  ev.preventDefault();
  if(ev.ctrlKey||ev.metaKey){ const rect=view.getBoundingClientRect(); zoomAt(V.zoom*Math.exp(-ev.deltaY*0.01),ev.clientX-rect.left,ev.clientY-rect.top); }
  else { V.panX-=ev.deltaX; V.panY-=ev.deltaY; requestDraw(); }
},{passive:false});
function zoomAt(z,mx,my){ z=clamp(z,0.4,8); const dx=(mx-V.ox)/V.s, dy=(my-V.oy)/V.s; V.zoom=z; computeView(); V.panX+=mx-(V.ox+dx*V.s); V.panY+=my-(V.oy+dy*V.s); updateZoomLabel(); requestDraw(); }
function fitView(){ V.zoom=1; V.panX=0; V.panY=0; updateZoomLabel(); requestDraw(); }
function updateZoomLabel(){ $('#zoomLbl').textContent=Math.round(V.zoom*100)+'%'; }
$('#zoomIn').onclick=()=>zoomAt(V.zoom*1.25,stage.clientWidth/2,stage.clientHeight/2);
$('#zoomOut').onclick=()=>zoomAt(V.zoom/1.25,stage.clientWidth/2,stage.clientHeight/2);
$('#zoomLbl').onclick=fitView;
$('#btnPreview').onclick=()=>{ preview=!preview; previewCache=null; $('#btnPreview').classList.toggle('on',preview); toast(preview?'Print preview: this is exactly what the printer will print.':'Print preview off'); requestDraw(); };
new ResizeObserver(()=>requestDraw()).observe(stage);

/* keyboard */
window.addEventListener('keydown',ev=>{
  const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)||!$('#textModal').hidden;
  if(typing) return;
  const k=ev.key.toLowerCase(), mod=ev.ctrlKey||ev.metaKey, e=sel();
  if(mod&&k==='z'){ ev.preventDefault(); ev.shiftKey?redo():undo(); }
  else if(mod&&k==='y'){ ev.preventDefault(); redo(); }
  else if(mod&&k==='d'&&e){ ev.preventDefault(); duplicateSel(); }
  else if((k==='delete'||k==='backspace')&&e){ ev.preventDefault(); deleteSel(); }
  else if(k==='escape'){ if(!$('#dialog').hidden) closeDialog(); else if(e){ selId=null; onSelectionChange(); requestDraw(); } }
  else if(e&&!e.locked&&k.startsWith('arrow')){ ev.preventDefault(); const st=ev.shiftKey?8:1; if(k==='arrowleft') e.x-=st; if(k==='arrowright') e.x+=st; if(k==='arrowup') e.y-=st; if(k==='arrowdown') e.y+=st; changed({soft:true}); }
  else if(e&&e.type==='text'&&k==='enter'){ ev.preventDefault(); openTextEditor(); }
});

/* =====================================================================
   Editing actions + history + autosave
   ===================================================================== */
let hist=[], hpos=-1, histTimer=null, saveTimer=null, restoring=false;
function snapshot(){
  if(restoring) return; const j=JSON.stringify({labels:design.labels,cur:design.cur});
  if(hist[hpos]===j) return; hist=hist.slice(0,hpos+1); hist.push(j); if(hist.length>60) hist.shift(); hpos=hist.length-1; updateUndo();
}
function changed(opts){
  previewCache=null; requestDraw(true);
  clearTimeout(histTimer); if(opts&&(opts.keepCtx||opts.soft)) histTimer=setTimeout(snapshot,400); else snapshot();
  clearTimeout(saveTimer); saveTimer=setTimeout(saveDesign,500);
  if(!opts||!opts.keepCtx) refreshCtx();
}
function restore(pos){
  if(pos<0||pos>=hist.length) return;
  hpos=pos; restoring=true; const s=JSON.parse(hist[pos]);
  design.labels=s.labels; design.cur=clamp(s.cur,0,design.labels.length-1); lab=design.labels[design.cur];
  if(!sel()) selId=null;
  previewCache=null; onSelectionChange(); updateSizeLabel(); requestDraw(true); renderPages();
  clearTimeout(saveTimer); saveTimer=setTimeout(saveDesign,400); restoring=false; updateUndo();
}
function undo(){ clearTimeout(histTimer); snapshot(); restore(hpos-1); }
function redo(){ restore(hpos+1); }
function updateUndo(){ $('#btnUndo').disabled=hpos<=0; $('#btnRedo').disabled=hpos>=hist.length-1; }
$('#btnUndo').onclick=undo; $('#btnRedo').onclick=redo;

async function saveDesign(){
  if(!design) return;
  let thumb=''; try{ thumb=thumbCanvas(design.labels[0],90,150).toDataURL('image/png'); }catch(_){ }
  try{ await DB.put({id:design.id,name:design.name,updated:Date.now(),project:{labels:design.labels,cur:design.cur},thumb}); }catch(err){ console.warn('save failed',err); }
  settings.currentId=design.id; saveSettings();
}

function addElement(type,props,opts){
  const W=LW(lab), H=LH(lab); const e={id:uid(),type,rot:0,...defaultsFor(type),...props};
  if(e.w==null){
    if(type==='text'){ e.w=Math.round(W*.8); e.h=Math.round(Math.min(H*.4,(e.size||48)*1.6)); }
    else if(type==='frame'){ e.w=W; e.h=H; e.x=0; e.y=0; }
    else if(type==='qr'){ const s=Math.round(Math.min(W,H)*.7); e.w=s; e.h=s; }
    else if(type==='barcode'){ e.w=Math.round(W*.8); e.h=Math.round(H*.5); }
    else if(type==='shape'&&e.kind==='line'){ e.w=Math.round(W*.7); e.h=12; }
    else { const s=Math.round(Math.min(W,H)*.45); e.w=s; e.h=s; }
  }
  if(e.x==null){ e.x=Math.round((W-e.w)/2); e.y=Math.round((H-e.h)/2); }
  if(type==='frame') lab.elements.unshift(e); else lab.elements.push(e);
  selId=e.id; onSelectionChange(); changed();
  if(isPhone()&&!(opts&&opts.keepPanel)) closePanel();
  return e;
}
function deleteSel(){ const e=sel(); if(!e) return; lab.elements=lab.elements.filter(x=>x!==e); selId=null; onSelectionChange(); changed(); }
function duplicateSel(){ const e=sel(); if(!e) return; const c={...clone(e),id:uid(),x:e.x+16,y:e.y+16,locked:false}; lab.elements.splice(lab.elements.indexOf(e)+1,0,c); selId=c.id; onSelectionChange(); changed(); }
function layer(dir){ const e=sel(); if(!e) return; const i=lab.elements.indexOf(e); lab.elements.splice(i,1);
  if(dir==='front') lab.elements.push(e); else if(dir==='back') lab.elements.unshift(e); else if(dir==='up') lab.elements.splice(Math.min(lab.elements.length,i+1),0,e); else lab.elements.splice(Math.max(0,i-1),0,e); changed(); }
function centerSel(axis){ const e=sel(); if(!e) return; const bb=aabb(e), W=LW(lab), H=LH(lab);
  if(axis!=='v') e.x+=Math.round(W/2-(bb.l+bb.r)/2); if(axis!=='h') e.y+=Math.round(H/2-(bb.t+bb.b)/2); changed(); }
function setProp(k,v,opts){ const e=sel(); if(!e) return; e[k]=v; changed(opts); }

function applyTemplate(t){
  const W=LW(lab), H=LH(lab);
  const els=t.els.map(d=>{ const {fx,fy,fw,fh,fs,type,...rest}=d; const e={id:uid(),type,rot:0,...defaultsFor(type),...rest,x:Math.round(fx*W),y:Math.round(fy*H),w:Math.round(fw*W),h:Math.round(fh*H)};
    if(type==='text'){ e.size=Math.round((fs||.2)*H); if(rest.fit===undefined) e.fit=true; }
    if(type==='qr'){ const s=Math.min(e.w,e.h); e.w=s; e.h=s; }
    if(type==='frame'&&e.thick) e.thick=Math.max(2,Math.round(e.thick*Math.min(W,H)/240));
    return e; });
  if(lab.elements.length){ const nl=newLabel(lab.widthMm,lab.heightMm); nl.elements=els; design.labels.splice(design.cur+1,0,nl); setCur(design.cur+1,true); toast('Added as a new sticker, so your other design is safe.'); }
  else lab.elements=els;
  selId=null; onSelectionChange(); changed(); renderPages(); if(isPhone()) closePanel();
}

function setCur(i,silent){ design.cur=clamp(i,0,design.labels.length-1); lab=design.labels[design.cur]; selId=null; previewCache=null; onSelectionChange(); updateSizeLabel(); fitView(); renderPages(); if(!silent) changed(); }
function addPage(dup){ const nl=dup?clone(lab):newLabel(lab.widthMm,lab.heightMm); if(dup) nl.elements.forEach(e=>e.id=uid()); design.labels.splice(design.cur+1,0,nl); setCur(design.cur+1); }
function deletePage(){ if(design.labels.length===1){ lab.elements=[]; selId=null; changed(); onSelectionChange(); return; } design.labels.splice(design.cur,1); setCur(Math.min(design.cur,design.labels.length-1)); }
function movePage(d){ const i=design.cur, j=i+d; if(j<0||j>=design.labels.length) return; const L=design.labels; [L[i],L[j]]=[L[j],L[i]]; design.cur=j; renderPages(); changed(); }

/* resize a sticker, scaling its contents */
function resizeLabel(l,wMm,hMm){
  const W0=LW(l), H0=LH(l); l.widthMm=wMm; l.heightMm=hMm; const W1=LW(l), H1=LH(l);
  const fx=W1/W0, fy=H1/H0, f=Math.min(fx,fy); if(fx===1&&fy===1) return;
  l.elements.forEach(e=>{
    const cx=(e.x+e.w/2)*fx, cy=(e.y+e.h/2)*fy;
    if(e.type==='frame'&&!e.rot){ e.w*=fx; e.h*=fy; } else if(ASPECT_TYPES.has(e.type)){ e.w*=f; e.h*=f; } else { e.w*=fx; e.h*=fy; }
    e.w=Math.round(e.w); e.h=Math.round(e.h); e.x=Math.round(cx-e.w/2); e.y=Math.round(cy-e.h/2);
    if(e.size) e.size=Math.max(4,Math.round(e.size*f)); if(e.thick&&e.type==='frame') e.thick=Math.max(1,Math.round(e.thick*Math.max(.5,f))); if(e.radius) e.radius=Math.round(e.radius*f);
  });
}
function updateSizeLabel(){ $('#sizeLabel').textContent=`${r1(lab.widthMm)} × ${r1(lab.heightMm)} mm`; }

/* =====================================================================
   Panels (left side on PC, bottom sheet on phone)
   ===================================================================== */
const RAIL=[['templates','Templates','template'],['text','Text','text'],['elements','Elements','smile'],['frames','Frames','frame'],['uploads','Photos','upload'],['codes','QR & codes','qr'],['designs','Designs','folder'],['printer','Printer','printer']];
const BOTTOM=[['templates','Templates','template'],['text','Text','text'],['frames','Frames','frame'],['elements','Elements','smile'],['uploads','Photos','upload'],['more','More','more']];
let panel=null;
const rail=$('#rail'), bnav=$('#bottomnav'), panelEl=$('#panel'), panelBody=$('#panelBody');
RAIL.forEach(([id,label,ic],i)=>{ if(i===6) rail.append(h('div',{class:'spacer'})); rail.append(h('button',{'data-p':id,onclick:()=>togglePanel(id)},icon(ic),label)); });
BOTTOM.forEach(([id,label,ic])=>bnav.append(h('button',{'data-p':id,onclick:()=>togglePanel(id)},icon(ic),label)));
$('#panelClose').onclick=closePanel;
function togglePanel(id){ if(panel===id&&!panelEl.classList.contains('closed')) closePanel(); else openPanel(id); }
function closePanel(){ panel=isPhone()?null:panel; panelEl.classList.add('closed'); markNav(); requestDraw(); }
function markNav(){ const open=!panelEl.classList.contains('closed'); document.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',open&&b.dataset.p===panel)); }
const PANELS={};
function openPanel(id){
  panel=id; panelEl.classList.remove('closed'); panelEl.classList.toggle('tall',id==='designs'||id==='printer');
  const p=PANELS[id]; $('#panelTitle').textContent=p.title(); panelBody.innerHTML=''; panelBody.scrollTop=0; p.build(panelBody); markNav(); requestDraw(); setTimeout(()=>requestDraw(),240);
}
function refreshPanel(){ if(panel&&!panelEl.classList.contains('closed')&&PANELS[panel]){ const st=panelBody.scrollTop; panelBody.innerHTML=''; PANELS[panel].build(panelBody); panelBody.scrollTop=st; } }

/* sheet drag-to-close on phone */
(()=>{ const hd=$('#sheetHandle'); let y0=null; hd.addEventListener('pointerdown',e=>{ y0=e.clientY; hd.setPointerCapture(e.pointerId); });
  hd.addEventListener('pointermove',e=>{ if(y0==null) return; const dy=Math.max(0,e.clientY-y0); panelEl.style.transform=`translateY(${dy}px)`; });
  const end=e=>{ if(y0==null) return; const dy=e.clientY-y0; y0=null; panelEl.style.transform=''; if(dy>80) closePanel(); };
  hd.addEventListener('pointerup',end); hd.addEventListener('pointercancel',end); })();

function sec(t){ return h('div',{class:'sec'},t); }
function tileCanvas(fn,ratio){ const W=180, H=Math.round(W*(ratio||.6)); const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,W,H); fn(c,W,H); return cv; }

PANELS.templates={title:()=> 'Templates', build(b){
  b.append(h('p',{class:'muted',style:{margin:'4px 0 10px'}},`Made to fit your ${r1(lab.widthMm)} × ${r1(lab.heightMm)} mm sticker. Tap one to use it, then change the words.`));
  const g=h('div',{class:'grid'});
  TEMPLATES.forEach(t=>{
    const tmp=newLabel(lab.widthMm,lab.heightMm); const W=LW(tmp), H=LH(tmp);
    tmp.elements=t.els.map(d=>{ const {fx,fy,fw,fh,fs,type,...rest}=d; const e={id:'t',type,rot:0,...defaultsFor(type),...rest,x:fx*W,y:fy*H,w:fw*W,h:fh*H}; if(type==='text'){ e.size=(fs||.2)*H; if(rest.fit===undefined) e.fit=true; } if(type==='qr'){ const s=Math.min(e.w,e.h); e.w=e.h=s; } if(type==='frame'&&e.thick) e.thick=Math.max(2,Math.round(e.thick*Math.min(W,H)/240)); return e; });
    g.append(h('button',{class:'tile',onclick:()=>applyTemplate(t)},thumbCanvas(tmp,110,240),t.name));
  });
  b.append(g);
}};

PANELS.text={title:()=> 'Text', build(b){
  b.append(
    h('button',{class:'text-add',onclick:()=>addText({text:'Add a heading',size:Math.round(LH(lab)*.32),bold:true,font:'Fredoka'})},h('div',{style:{font:'700 24px Fredoka'}},'Add a heading')),
    h('button',{class:'text-add',onclick:()=>addText({text:'Add a subheading',size:Math.round(LH(lab)*.2),bold:true})},h('div',{style:{font:'700 17px "Plus Jakarta Sans"'}},'Add a subheading')),
    h('button',{class:'text-add',onclick:()=>addText({text:'Add a little bit of text',size:Math.round(LH(lab)*.12)})},h('div',{style:{font:'400 13px "Plus Jakarta Sans"'}},'Add a little bit of text')),
    sec('Font styles'));
  const g=h('div',{class:'grid'});
  FONTS.forEach(([f,label])=>g.append(h('button',{class:'tile',style:{padding:'14px 6px'},onclick:()=>addText({text:label,font:f,size:Math.round(LH(lab)*.26),bold:f==='Fredoka'||f==='Nunito'})},h('span',{style:{font:`400 20px "${f}"`,color:'var(--ink)'}},label))));
  b.append(g, sec('Special text'));
  const g2=h('div',{class:'grid'});
  [['Curved text',()=>addText({text:'CURVED TEXT',font:'Fredoka',bold:true,curve:50,fit:true,size:Math.round(LH(lab)*.2)})],
   ['White on black',()=>addText({text:'LABEL',font:'Bebas Neue',invert:true,size:Math.round(LH(lab)*.3)})],
   ['Today’s date',()=>addText({text:'{date}',font:'Roboto Mono',size:Math.round(LH(lab)*.14)})],
   ['Numbered (No. 1, 2…)',()=>addText({text:'No. {n}',font:'Playfair Display',bold:true,size:Math.round(LH(lab)*.26)})],
  ].forEach(([t,fn])=>g2.append(h('button',{class:'tile',style:{padding:'14px 6px'},onclick:fn},t)));
  b.append(g2, h('p',{class:'muted',style:{fontSize:'12px'}},'Numbered text counts up when you print several copies, handy for batches and raffle tickets.'));
}};
function addText(p){ const W=LW(lab), H=LH(lab); const size=p.size||48; const e=addElement('text',{...p,w:Math.round(W*.84),h:Math.round(Math.min(H*.9,size*(p.curve?2.4:1.7)))}); return e; }

PANELS.elements={title:()=> 'Elements', build(b){
  b.append(sec('Shapes'));
  const g=h('div',{class:'grid g4'});
  SHAPES.forEach(([k,label])=>g.append(h('button',{class:'tile icon',title:label,onclick:()=>addElement('shape',{kind:k,filled:k!=='line'&&k!=='speech'})},
    tileCanvas((c,W,H)=>{ const e={kind:k,filled:k!=='line'&&k!=='speech',thick:6}; c.save(); c.translate(W*.2,H*.12); drawShape(c,e,W*.6,H*.76); c.restore(); },1))));
  b.append(g);
  Object.entries(EMOJI).forEach(([cat,list])=>{
    b.append(sec(cat)); const eg=h('div',{class:'grid g6'});
    list.split(' ').forEach(ch=>eg.append(h('button',{class:'emoji-btn',onclick:()=>addElement('emoji',{char:ch})},ch)));
    b.append(eg);
  });
  b.append(h('p',{class:'muted',style:{fontSize:'12px'}},'Colourful pictures print as black dots. Use print preview (the eye button) to check them.'));
}};

PANELS.frames={title:()=> 'Frames', build(b){
  const e=sel(); const editing=e&&e.type==='frame';
  b.append(h('p',{class:'muted',style:{margin:'4px 0 10px'}},editing?'Tap a style to change the selected frame.':'Tap a frame to add it. You can add as many as you like and resize each one.'));
  const g=h('div',{class:'grid g3'});
  const tile=([s,label])=>h('button',{class:'tile',onclick:()=>{ const cur=sel(); if(cur&&cur.type==='frame'){ cur.style=s; changed(); refreshPanel(); } else addElement('frame',{style:s,thick:Math.max(2,Math.round(Math.min(LW(lab),LH(lab))/60)),radius:Math.round(Math.min(LW(lab),LH(lab))*.08)}); }},
    tileCanvas((c,W,H)=>{ c.save(); c.translate(8,8); drawFrame(c,{style:s,thick:4,radius:14},W-16,H-16); c.restore(); },.62),label);
  FRAME_STYLES.filter(f=>!XMAS[f[0]]).forEach(f=>g.append(tile(f)));
  const gx=h('div',{class:'grid g3'}); FRAME_STYLES.filter(f=>XMAS[f[0]]).forEach(f=>gx.append(tile(f)));
  b.append(sec('🎄 Christmas'),gx,sec('Everyday'),g);
}};

PANELS.uploads={title:()=> 'Photos', build(b){
  b.append(h('button',{class:'btn grad block',style:{padding:'14px'},onclick:()=>$('#pickImage').click()},icon('upload'),'Upload a photo or picture'),
    h('div',{class:'card'},h('h4',null,'Tips for great prints'),h('p',null,'The printer prints in black dots. Photos with a clear subject and a plain background work best. After adding, use Brightness and Contrast to make it pop, and the eye button to preview.')));
  const imgs=[]; design.labels.forEach(l=>l.elements.forEach(e=>{ if(e.type==='image'&&!imgs.includes(e.src)) imgs.push(e.src); }));
  if(imgs.length){ b.append(sec('Used in this design')); const g=h('div',{class:'grid g3'}); imgs.forEach(src=>g.append(h('button',{class:'tile icon',onclick:()=>addImage(src)},h('img',{src,style:{maxWidth:'100%',maxHeight:'100%',objectFit:'contain'}})))); b.append(g); }
}};
$('#pickImage').onchange=ev=>{ const f=ev.target.files[0]; ev.target.value=''; if(!f) return; const rd=new FileReader(); rd.onload=()=>{ const im=new Image(); im.onload=()=>{ const max=900, s=Math.min(1,max/Math.max(im.width,im.height)); const cv=document.createElement('canvas'); cv.width=Math.round(im.width*s); cv.height=Math.round(im.height*s); const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,cv.width,cv.height); c.drawImage(im,0,0,cv.width,cv.height); addImage(cv.toDataURL('image/jpeg',.85)); }; im.src=rd.result; }; rd.readAsDataURL(f); };
function addImage(src){ const im=getImg(src); const go=()=>{ const W=LW(lab), H=LH(lab), r=Math.min((W*.9)/im.naturalWidth,(H*.9)/im.naturalHeight); addElement('image',{src,w:Math.round(im.naturalWidth*r),h:Math.round(im.naturalHeight*r)}); };
  if(im.complete&&im.naturalWidth) go(); else im.addEventListener('load',go,{once:true}); }

PANELS.codes={title:()=> 'QR codes & barcodes', build(b){
  const qi=h('textarea',{class:'input',rows:2,placeholder:'A web address, phone number, Wi-Fi name… anything'}, 'https://');
  const bi=h('input',{class:'input',type:'text',placeholder:'e.g. 12345678',value:'12345678'});
  b.append(h('div',{class:'card'},h('h4',null,'QR code'),h('p',null,'Phones can scan it to open a website, see a message or save a number.'),qi,
    h('button',{class:'btn primary block',style:{marginTop:'10px'},onclick:()=>{ const v=qi.value.trim(); if(!v) return; addElement('qr',{data:v}); }},icon('plus'),'Add QR code')),
    h('div',{class:'card'},h('h4',null,'Barcode'),h('p',null,'For stock labels and price tags (Code 128: letters and numbers).'),bi,
    h('button',{class:'btn primary block',style:{marginTop:'10px'},onclick:()=>{ const v=bi.value.trim(); if(!v) return; addElement('barcode',{data:v}); }},icon('plus'),'Add barcode')));
}};

PANELS.designs={title:()=> 'My designs', build(b){
  b.append(h('div',{class:'row'},
    h('button',{class:'btn grad',onclick:()=>sizeDialog('new')},icon('plus'),'New design'),
    h('button',{class:'btn',onclick:()=>$('#pickDesign').click()},icon('fileopen'),'Open file')));
  b.append(h('div',{class:'row',style:{marginTop:'8px'}},
    h('button',{class:'btn',onclick:sendDialog},icon('phone'),'Continue on another device'),
    h('button',{class:'btn',onclick:exportPng},icon('download'),'Save picture')));
  const list=h('div',{style:{marginTop:'12px'}}); b.append(sec('Saved on this device'),list);
  DB.all().then(all=>{
    all.sort((a,b)=>b.updated-a.updated);
    if(!all.length){ list.append(h('div',{class:'empty'},'No designs yet.')); return; }
    all.forEach(rec=>{
      const item=h('div',{class:'design-item'+(rec.id===design.id?' cur':''),onclick:()=>openDesign(rec.id)},
        h('img',{src:rec.thumb||'',alt:''}),
        h('div',{class:'meta'},h('b',null,rec.name),h('span',null,`${rec.project.labels.length} sticker${rec.project.labels.length>1?'s':''} · ${new Date(rec.updated).toLocaleDateString('en-ZA',{day:'numeric',month:'short'})}`)),
        h('button',{class:'icon-btn sm',title:'Make a copy',onclick:ev=>{ ev.stopPropagation(); copyDesign(rec); }},icon('copy')),
        h('button',{class:'icon-btn sm',title:'Delete',onclick:ev=>{ ev.stopPropagation(); confirmDialog(`Delete “${rec.name}”?`,'This can’t be undone.','Delete',async()=>{ await DB.del(rec.id); if(rec.id===design.id){ const rest=(await DB.all()).sort((a,b)=>b.updated-a.updated); if(rest.length) await openDesign(rest[0].id); else await startNewDesign(50,30); } refreshPanel(); }); }},icon('trash')));
      list.append(item);
    });
  });
}};
PANELS.printer={title:()=> 'Printer & app', build(b){
  const on=Printer.connected;
  b.append(h('div',{class:'card'},
    h('h4',null,on?`Connected to ${Printer.info.name}`:'Printer not connected'),
    h('p',null,on?'You’re ready to print.':'Switch the printer on and close the WalkPrint app. Then tap Connect and choose the printer (it starts with YHK).'),
    h('button',{class:'btn '+(on?'':'primary')+' block',onclick:async()=>{ if(on){ await Printer.disconnect(); } else await connectPrinter(); refreshPanel(); }},icon('bluetooth'),on?'Disconnect':'Connect printer')));
  b.append(sec('Print settings'));
  const dens=h('div',{class:'seg'}); [[20,'Light'],[25,'Medium'],[30,'Dark'],[40,'Extra dark']].forEach(([v,t])=>dens.append(h('button',{class:settings.density===v?'on':'',onclick:()=>{ settings.density=v; saveSettings(); refreshPanel(); }},t)));
  b.append(h('div',{class:'field'},h('label',null,'Darkness'),dens));
  const feed=h('input',{type:'range',min:0,max:12,value:settings.feed}), fo=h('output',null,String(settings.feed));
  feed.oninput=()=>{ settings.feed=Number(feed.value); fo.textContent=feed.value; saveSettings(); };
  b.append(h('div',{class:'field'},h('label',null,'Blank space after each sticker'),h('div',{class:'range-row'},feed,fo)));
  const flip=h('input',{type:'checkbox'}); flip.checked=settings.flip; flip.onchange=()=>{ settings.flip=flip.checked; saveSettings(); };
  b.append(h('label',{class:'check'},flip,'Turn stickers around when printing (untick if they come out upside down)'));
  const conn=h('select',{class:'input'},h('option',{value:'ble'},'Bluetooth (works with the X6)'),h('option',{value:'serial'},'Classic Bluetooth (older printers)')); conn.value=settings.conn; conn.onchange=()=>{ settings.conn=conn.value; saveSettings(); };
  b.append(h('details',null,h('summary',{class:'muted'},'Advanced'),h('div',{class:'field'},h('label',null,'Connection type'),conn)));
  b.append(sec('App'));
  const offline=navigator.serviceWorker&&navigator.serviceWorker.controller;
  b.append(h('div',{class:'notice '+(offline?'ok':'')},offline?'✓ Saved on this device. Sticker Studio works without internet.':'Open Sticker Studio once with internet and it will be saved for offline use.'));
  if(installEvt) b.append(h('button',{class:'btn grad block',onclick:doInstall},icon('download'),'Install Sticker Studio as an app'));
  else if(!matchMedia('(display-mode: standalone)').matches) b.append(h('p',{class:'muted',style:{fontSize:'12px'}},'Tip: in Chrome, tap ⋮ then “Add to Home screen” (phone) or the install icon in the address bar (PC) to open it like an app.'));
}};
PANELS.more={title:()=> 'More', build(b){
  const g=h('div',{class:'grid'});
  [['QR & barcodes','qr',()=>openPanel('codes')],['My designs','folder',()=>openPanel('designs')],['Sticker size','size',()=>{ closePanel(); sizeDialog('edit'); }],
   ['Printer & app','printer',()=>openPanel('printer')],['Send to computer','share',()=>{ closePanel(); sendDialog(); }],['Save picture','download',exportPng]]
   .forEach(([t,ic,fn])=>g.append(h('button',{class:'tile',style:{padding:'16px 8px'},onclick:fn},icon(ic),t)));
  b.append(g);
  if(installEvt) b.append(h('button',{class:'btn grad block',style:{marginTop:'14px'},onclick:doInstall},icon('download'),'Install as an app (works offline)'));
}};

/* properties of the selected element */
PANELS.props={title:()=>{ const e=sel(); return e?({text:'Text',frame:'Frame',shape:'Shape',image:'Photo',emoji:'Picture',qr:'QR code',barcode:'Barcode'}[e.type]||'Edit'):'Sticker'; }, build(b){
  const e=sel();
  if(!e){ buildStickerProps(b); return; }
  const F=(label,el)=>h('div',{class:'field'},h('label',null,label),el);
  const range=(k,min,max,step,fmtv)=>{ const i=h('input',{type:'range',min,max,step:step||1,value:e[k]??0}), o=h('output',null,fmtv?fmtv(e[k]??0):String(e[k]??0)); i.oninput=()=>{ setProp(k,Number(i.value),{keepCtx:true}); o.textContent=fmtv?fmtv(Number(i.value)):i.value; }; i.onchange=()=>refreshCtx(); return h('div',{class:'range-row'},i,o); };
  const check=(k,label)=>{ const i=h('input',{type:'checkbox'}); i.checked=!!e[k]; i.onchange=()=>setProp(k,i.checked); return h('label',{class:'check'},i,label); };
  const seg=(k,opts)=>{ const s=h('div',{class:'seg'}); opts.forEach(([v,t])=>s.append(h('button',{class:e[k]===v?'on':'',onclick:()=>{ setProp(k,v); refreshPanel(); }},t))); return s; };
  const select=(k,opts)=>{ const s=h('select',{class:'input'}); opts.forEach(([v,t])=>s.append(h('option',{value:v},t))); s.value=e[k]; s.onchange=()=>setProp(k,s.value); return s; };
  if(e.type==='text'){
    const ta=h('textarea',{rows:3},e.text); ta.oninput=()=>setProp('text',ta.value,{keepCtx:true});
    b.append(F('Words',ta), F('Font',select('font',FONTS.map(([f,l])=>[f,l]))), F('Size',range('size',6,240)));
    b.append(h('div',{class:'row'},check('bold','Bold'),check('italic','Italic'),check('caps','CAPITALS')));
    b.append(F('Align',seg('align',[['left','Left'],['center','Centre'],['right','Right']])));
    b.append(F('Line spacing',range('lineH',.7,2.2,.05,v=>v.toFixed(2))), F('Letter spacing',range('spacing',-4,30)), F('Curve',range('curve',-100,100,5)));
    b.append(check('fit','Shrink text to fit its box'), check('invert','White text on a black box'));
  }
  if(e.type==='frame'){ b.append(F('Style',select('style',FRAME_STYLES)), F('Thickness',range('thick',1,30)), F('Rounded corners',range('radius',0,150))); }
  if(e.type==='shape'){ b.append(F('Shape',select('kind',SHAPES))); if(e.kind!=='line') b.append(check('filled','Filled in')); else b.append(F('Line style',seg('lineStyle',[['solid','Solid'],['dashed','Dashed'],['dotted','Dotted']]))); b.append(F('Line thickness',range('thick',1,30))); }
  if(e.type==='image'||e.type==='emoji'){
    if(e.type==='emoji'){ const ci=h('input',{type:'text',class:'input',value:e.char}); ci.oninput=()=>{ if(ci.value.trim()) setProp('char',ci.value.trim(),{keepCtx:true}); }; b.append(F('Emoji or symbol',ci)); }
    b.append(F('Shading',seg('mode',[['dither','Dots (photos)'],['solid','Solid (drawings)']])), F('Brightness',range('bright',-100,100,5)), F('Contrast',range('contrast',-80,150,5)), check('invert','Invert (swap black and white)'));
    if(e.type==='image') b.append(h('button',{class:'btn block',onclick:()=>{ replaceTarget=sel().id; $('#pickReplace').click(); }},icon('upload'),'Replace photo'));
  }
  if(e.type==='qr'){ const ta=h('textarea',{rows:3},e.data); ta.oninput=()=>setProp('data',ta.value,{keepCtx:true}); b.append(F('What the QR code opens or says',ta), h('p',{class:'muted',style:{fontSize:'12px'}},'Tip: keep it short and print it at least 15 mm big so phones can scan it.')); }
  if(e.type==='barcode'){ const bi=h('input',{type:'text',class:'input',value:e.data}); bi.oninput=()=>setProp('data',bi.value,{keepCtx:true}); b.append(F('Barcode number or text',bi), check('showText','Show the number under the barcode')); }
  b.append(check('white','White (for black stickers)'));
  b.append(sec('Arrange'), F('Rotate',range('rot',-180,180,1,v=>v+'°')));
  b.append(h('div',{class:'grid'},
    h('button',{class:'btn sm',onclick:()=>centerSel('h')},'Centre across'), h('button',{class:'btn sm',onclick:()=>centerSel('v')},'Centre up/down'),
    h('button',{class:'btn sm',onclick:()=>layer('front')},icon('front'),'To front'), h('button',{class:'btn sm',onclick:()=>layer('back')},icon('back'),'To back'),
    h('button',{class:'btn sm',onclick:duplicateSel},icon('copy'),'Duplicate'), h('button',{class:'btn sm',onclick:()=>{ setProp('locked',!e.locked); refreshPanel(); }},icon(e.locked?'unlock':'lock'),e.locked?'Unlock':'Lock'),
    h('button',{class:'btn sm danger',onclick:deleteSel},icon('trash'),'Delete')));
}};
function buildStickerProps(b){
  b.append(h('p',{class:'muted'},'Nothing selected. Tap something on the sticker to change it.'));
  const bg=h('div',{class:'seg'}); [['white','White sticker'],['black','Black sticker']].forEach(([v,t])=>bg.append(h('button',{class:lab.bg===v?'on':'',onclick:()=>{ lab.bg=v; changed(); refreshPanel(); }},t)));
  b.append(h('div',{class:'field'},h('label',null,'Background'),bg), h('p',{class:'muted',style:{fontSize:'12px'}},'On a black sticker, set your text and shapes to “White”.'));
  b.append(h('button',{class:'btn block',onclick:()=>sizeDialog('edit')},icon('size'),'Change sticker size'));
}
const pickReplace=h('input',{type:'file',accept:'image/*',hidden:true,id:'pickReplace'}); document.body.append(pickReplace);
let replaceTarget=null;
pickReplace.onchange=ev=>{ const f=ev.target.files[0]; ev.target.value=''; if(!f||!replaceTarget) return; const rd=new FileReader(); rd.onload=()=>{ const im=new Image(); im.onload=()=>{ const s=Math.min(1,900/Math.max(im.width,im.height)); const cv=document.createElement('canvas'); cv.width=Math.round(im.width*s); cv.height=Math.round(im.height*s); const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,cv.width,cv.height); c.drawImage(im,0,0,cv.width,cv.height);
  const e=lab.elements.find(x=>x.id===replaceTarget); if(!e) return; e.src=cv.toDataURL('image/jpeg',.85); const r=Math.min(e.w/cv.width,e.h/cv.height); const cx=e.x+e.w/2, cy=e.y+e.h/2; e.w=Math.round(cv.width*r); e.h=Math.round(cv.height*r); e.x=Math.round(cx-e.w/2); e.y=Math.round(cy-e.h/2); changed(); }; im.src=rd.result; }; rd.readAsDataURL(f); };

/* =====================================================================
   Context toolbar (quick controls for the selected element)
   ===================================================================== */
const ctxbar=$('#ctxbar');
function tbtn(ic,label,fn,opts){ opts=opts||{}; const b=h('button',{class:'tbtn'+(opts.on?' on':'')+(opts.danger?' danger':'')+(opts.lbl?' lbl':''),title:label,onclick:fn},icon(ic),h('span',{class:'t'},label)); return b; }
function grp(...k){ return h('div',{class:'grp'},...k); }
function stepper(label,get,set,step,min,max){ return grp(h('button',{class:'tbtn',title:'Smaller '+label,onclick:()=>set(clamp(Math.round((get()-step)*10)/10,min,max))},icon('minus')),h('span',{class:'num'},String(Math.round(get()))),h('button',{class:'tbtn',title:'Bigger '+label,onclick:()=>set(clamp(Math.round((get()+step)*10)/10,min,max))},icon('plus'))); }
function refreshCtx(){
  if(!lab) return; const e=sel(); ctxbar.innerHTML='';
  if(!e){ ctxbar.hidden=true; return; }
  ctxbar.hidden=false;
  if(e.locked){ ctxbar.append(grp(tbtn('unlock','Unlock',()=>{ setProp('locked',false); },{lbl:true}))); return; }
  const sp=(k,v)=>{ setProp(k,v); };
  if(e.type==='text'){
    const fs=h('select',{title:'Font'}); FONTS.forEach(([f,l])=>fs.append(h('option',{value:f},l))); fs.value=e.font; fs.onchange=()=>sp('font',fs.value);
    ctxbar.append(grp(tbtn('edit','Edit text',openTextEditor,{lbl:true})), grp(fs), stepper('text',()=>e.size,v=>{ e.fit=false; sp('size',v); },Math.max(1,Math.round(e.size*.1)),6,240),
      grp(tbtn('bold','Bold',()=>sp('bold',!e.bold),{on:e.bold}), tbtn('italic','Italic',()=>sp('italic',!e.italic),{on:e.italic}),
        tbtn('align'+(e.align||'center'),'Align',()=>sp('align',{left:'center',center:'right',right:'left'}[e.align||'center'])), tbtn('invert','White on black',()=>sp('invert',!e.invert),{on:e.invert}), tbtn('curve','Curve',()=>sp('curve',e.curve?0:45),{on:!!e.curve})));
  } else if(e.type==='frame'){
    const s=h('select',{title:'Frame style'}); FRAME_STYLES.forEach(([v,t])=>s.append(h('option',{value:v},t))); s.value=e.style; s.onchange=()=>sp('style',s.value);
    ctxbar.append(grp(s), stepper('line',()=>e.thick,v=>sp('thick',v),1,1,30));
  } else if(e.type==='shape'){
    const s=h('select',{title:'Shape'}); SHAPES.forEach(([v,t])=>s.append(h('option',{value:v},t))); s.value=e.kind; s.onchange=()=>sp('kind',s.value);
    ctxbar.append(grp(s), e.kind!=='line'?grp(tbtn('fill','Filled',()=>sp('filled',!e.filled),{on:e.filled})):null, stepper('line',()=>e.thick,v=>sp('thick',v),1,1,30));
  } else if(e.type==='image'||e.type==='emoji'){
    ctxbar.append(grp(tbtn('sparkle',e.mode==='solid'?'Solid':'Dots',()=>sp('mode',e.mode==='solid'?'dither':'solid'),{lbl:true}), tbtn('invert','Invert',()=>sp('invert',!e.invert),{on:e.invert})),
      stepper('brightness',()=>e.bright||0,v=>sp('bright',v),10,-100,100));
  } else if(e.type==='qr'||e.type==='barcode'){
    ctxbar.append(grp(tbtn('edit','Edit',()=>openPanel('props'),{lbl:true})));
  }
  ctxbar.append(grp(tbtn('sliders','More',()=>openPanel('props'),{lbl:isPhone()?false:true}), tbtn('copy','Duplicate',duplicateSel), tbtn('lock','Lock',()=>setProp('locked',true)), tbtn('front','Bring forward',()=>layer('up')), tbtn('trash','Delete',deleteSel,{danger:true})));
}
function onSelectionChange(){
  refreshCtx();
  if(panel==='props'&&!panelEl.classList.contains('closed')) refreshPanel();
  if(panel==='frames'&&!panelEl.classList.contains('closed')) refreshPanel();
}

/* =====================================================================
   Pages strip (all stickers in this design)
   ===================================================================== */
const pagesEl=$('#pages'); let pagesTimer=null;
function renderPagesSoon(){ clearTimeout(pagesTimer); pagesTimer=setTimeout(renderPages,200); }
function renderPages(){
  pagesEl.innerHTML='';
  const phone=isPhone();
  design.labels.forEach((l,i)=>{
    const pg=h('div',{class:'page'+(i===design.cur?' cur':''),title:`Sticker ${i+1}`,onclick:()=>{ if(i!==design.cur) setCur(i,true); }},h('span',{class:'n'},String(i+1)),thumbCanvas(l,phone?40:56,phone?90:140));
    pagesEl.append(pg);
  });
  pagesEl.append(h('button',{class:'page-add',title:'Add a sticker',onclick:()=>addPage(false)},icon('plus')));
  pagesEl.append(h('div',{class:'page-tools'},
    h('button',{class:'icon-btn sm',title:'Duplicate this sticker',onclick:()=>addPage(true)},icon('copy')),
    h('button',{class:'icon-btn sm',title:'Move left',onclick:()=>movePage(-1),disabled:design.cur===0},h('span',null,'◀')),
    h('button',{class:'icon-btn sm',title:'Move right',onclick:()=>movePage(1),disabled:design.cur===design.labels.length-1},h('span',null,'▶')),
    h('button',{class:'icon-btn sm',title:'Delete this sticker',onclick:()=>{ if(lab.elements.length) confirmDialog('Delete this sticker?','You can undo this.','Delete',deletePage); else deletePage(); }},icon('trash'))));
  const cur=pagesEl.querySelector('.page.cur'); if(cur) cur.scrollIntoView({block:'nearest',inline:'nearest'});
}

/* =====================================================================
   Text editor
   ===================================================================== */
const textModal=$('#textModal'), textInput=$('#textInput');
function openTextEditor(){ const e=sel(); if(!e||e.type!=='text') return; textInput.value=e.text; textModal.hidden=false; setTimeout(()=>{ textInput.focus(); textInput.select(); },30); }
textInput.addEventListener('input',()=>{ const e=sel(); if(e){ e.text=textInput.value; changed({keepCtx:true}); } });
$('#textDone').onclick=()=>{ textModal.hidden=true; refreshPanel(); };
textModal.addEventListener('pointerdown',ev=>{ if(ev.target===textModal){ textModal.hidden=true; refreshPanel(); } });
textModal.querySelectorAll('[data-token]').forEach(b=>b.onclick=()=>{ const t=b.dataset.token, s=textInput.selectionStart, en=textInput.selectionEnd; textInput.setRangeText(t,s,en,'end'); textInput.dispatchEvent(new Event('input')); textInput.focus(); });

/* =====================================================================
   Dialogs
   ===================================================================== */
const dlg=$('#dialog'), dlgCard=$('#dialogCard');
function openDialog(...content){ dlgCard.innerHTML=''; dlgCard.append(...content.filter(Boolean)); dlg.hidden=false; }
function closeDialog(){ dlg.hidden=true; dlgCard.innerHTML=''; if(dlgOnClose){ const f=dlgOnClose; dlgOnClose=null; f(); } }
let dlgOnClose=null;
dlg.addEventListener('pointerdown',ev=>{ if(ev.target===dlg&&!printing) closeDialog(); });
function confirmDialog(title,sub,okLabel,fn){ openDialog(h('h3',null,title),h('p',{class:'sub'},sub),h('div',{class:'modal-foot'},h('button',{class:'btn',onclick:closeDialog},'Cancel'),h('button',{class:'btn primary',onclick:()=>{ closeDialog(); fn(); }},okLabel))); }

function sizeDialog(mode){
  const isNew=mode==='new'||mode==='first';
  let w=isNew?(lab?lab.widthMm:50):lab.widthMm, hh=isNew?(lab?lab.heightMm:30):lab.heightMm;
  const grid=h('div',{class:'size-grid'}), wi=h('input',{type:'number',class:'input',min:10,max:80,step:'any',inputmode:'decimal'}), hi=h('input',{type:'number',class:'input',min:5,max:300,step:'any',inputmode:'decimal'});
  const note=h('p',{class:'muted',style:{fontSize:'12px',margin:'6px 0 0'}});
  const all=h('input',{type:'checkbox'}); all.checked=true;
  function sync(){ wi.value=w; hi.value=hh; grid.querySelectorAll('.size-card').forEach(c=>c.classList.toggle('on',c.dataset.k===w+'x'+hh)); note.textContent=w>48?'The printer prints 48 mm across, so the outer edges of wider stickers stay blank.':'Tip: measure one sticker on the roll with a ruler.'; }
  SIZE_PRESETS.forEach(([a,b])=>{ const k=Math.min(56/a,40/b,1.4); grid.append(h('button',{class:'size-card','data-k':a+'x'+b,onclick:()=>{ w=a; hh=b; sync(); }},h('div',{class:'shape',style:{width:Math.round(a*k)+'px',height:Math.round(b*k)+'px'}}),`${a} × ${b} mm`)); });
  wi.oninput=()=>{ w=clamp(Number(wi.value)||w,10,80); sync(); }; hi.oninput=()=>{ hh=clamp(Number(hi.value)||hh,5,300); sync(); };
  openDialog(
    h('h3',null,isNew?'What size are the stickers?':'Sticker size'),
    h('p',{class:'sub'},isNew?'Pick the size of the sticker roll in the printer. You can change it later.':'Everything on the sticker will grow or shrink to fit.'),
    grid,
    h('div',{class:'row',style:{marginTop:'12px',alignItems:'flex-end'}},h('div',null,h('span',{class:'lbl'},'Width (mm)'),wi),h('span',{style:{flex:'0',paddingBottom:'10px'}},'×'),h('div',null,h('span',{class:'lbl'},'Length (mm)'),hi)),
    note,
    !isNew&&design.labels.length>1?h('label',{class:'check'},all,`Use this size for all ${design.labels.length} stickers`):null,
    h('div',{class:'modal-foot'},mode==='first'?null:h('button',{class:'btn',onclick:closeDialog},'Cancel'),
      h('button',{class:'btn primary',onclick:async()=>{ closeDialog();
        if(isNew){ if(mode==='first'){ design.labels.forEach(l=>resizeLabel(l,w,hh)); settings.seenSize=true; saveSettings(); setCur(design.cur,true); changed(); fitView(); openPanel(isPhone()?'templates':'templates'); }
          else { await startNewDesign(w,hh); openPanel('templates'); } }
        else { (all.checked?design.labels:[lab]).forEach(l=>resizeLabel(l,w,hh)); previewCache=null; updateSizeLabel(); fitView(); changed(); renderPages(); refreshPanel(); }
      }},isNew?'Start designing':'Apply')));
  sync();
}
$('#btnSize').onclick=()=>sizeDialog('edit');

/* ----- Printing ----- */
let printing=false, cancelPrint=false;
function usesNumber(labels){ return labels.some(l=>l.elements.some(e=>e.type==='text'&&/\{n\}/.test(e.text))); }
async function connectPrinter(){
  try{ setPrinterPill('busy'); await Printer.connect(settings.conn); toast('Printer connected 🎉'); return true; }
  catch(err){ console.error(err); setPrinterPill(); toast(err.message||String(err),{long:true}); return false; }
}
function setPrinterPill(state){ const p=$('#btnPrinter'); p.classList.toggle('on',Printer.connected); p.classList.toggle('busy',state==='busy'); $('#printerLabel').textContent=Printer.connected?Printer.info.name:'Connect printer'; }
Printer.onChange(()=>{ setPrinterPill(); if(panel==='printer') refreshPanel(); });
$('#btnPrinter').onclick=()=>openPanel('printer');
$('#btnPrint').onclick=()=>printDialog();
function printDialog(){
  const n=design.labels.length; let which=n>1?'all':'one';
  const copies=h('input',{type:'number',class:'input',min:1,max:99,value:1}), start=h('input',{type:'number',class:'input',min:0,value:1});
  const seg=h('div',{class:'seg'}); const status=h('div'); const bar=h('div'); const prog=h('div',{class:'progress',hidden:true},bar);
  const dens=h('div',{class:'seg'}); [[20,'Light'],[25,'Medium'],[30,'Dark'],[40,'Extra dark']].forEach(([v,t])=>dens.append(h('button',{class:settings.density===v?'on':'',onclick:ev=>{ settings.density=v; saveSettings(); dens.querySelectorAll('button').forEach(b=>b.classList.remove('on')); ev.currentTarget.classList.add('on'); }},t)));
  const numField=h('div',{class:'field'},h('label',null,'Start numbering at'),start);
  function syncSeg(){ seg.innerHTML=''; [['one','This sticker'],['all',`All ${n} stickers`]].forEach(([v,t])=>seg.append(h('button',{class:which===v?'on':'',onclick:()=>{ which=v; syncSeg(); }},t))); numField.hidden=!usesNumber(which==='all'?design.labels:[lab]); }
  const go=h('button',{class:'btn primary'},icon('print'),'Print');
  const cancel=h('button',{class:'btn',onclick:()=>{ if(printing){ cancelPrint=true; cancel.textContent='Stopping…'; } else closeDialog(); }},'Cancel');
  function syncConn(){ status.innerHTML=''; if(!Printer.connected) status.append(h('div',{class:'notice'},'The printer isn’t connected yet. Switch it on, close the WalkPrint app, and tap Print. Then choose the printer from the list.')); }
  go.onclick=async()=>{
    if(printing) return;
    if(!Printer.connected){ go.disabled=true; const ok=await connectPrinter(); go.disabled=false; syncConn(); if(!ok) return; }
    const labels=which==='all'?design.labels:[lab], cps=clamp(Number(copies.value)||1,1,99); let num=Number(start.value)||1;
    const total=labels.length*cps; let k=0; printing=true; cancelPrint=false; go.disabled=true; prog.hidden=false;
    try{
      await document.fonts.ready;
      for(const l of labels){ for(let c=0;c<cps;c++){
        if(cancelPrint) throw new Error('Printing stopped.');
        k++; status.innerHTML=''; status.append(h('p',{class:'sub',style:{margin:'4px 0 8px'}},total>1?`Printing sticker ${k} of ${total}…`:'Printing…'));
        const job=toBits(l,num++);
        await Printer.printRaster(job,{density:settings.density,feed:settings.feed},f=>{ bar.style.width=Math.round(((k-1)+f)/total*100)+'%'; });
      } }
      bar.style.width='100%'; status.innerHTML=''; status.append(h('div',{class:'notice ok'},total>1?`Done! ${total} stickers printed.`:'Done! Your sticker is printed.'));
      cancel.textContent='Close';
    }catch(err){ console.error(err); status.innerHTML=''; status.append(h('div',{class:'notice err'},err.message||String(err))); cancel.textContent='Close'; }
    printing=false; go.disabled=false; go.lastChild.textContent='Print again';
  };
  openDialog(h('div',{class:'modal-head'},h('h3',null,'Print'),h('span',{class:'chip sm'},Printer.connected?'● '+Printer.info.name:'Printer not connected')),
    n>1?h('div',{class:'field'},seg):null,
    h('div',{class:'row'},h('div',{class:'field'},h('label',null,which==='all'?'Copies of each':'Copies'),copies),numField),
    h('div',{class:'field'},h('label',null,'Darkness'),dens),
    status,prog,h('div',{class:'modal-foot'},cancel,go));
  syncSeg(); syncConn();
}

/* ----- Continue on another device ----- */
function b64url(bytes){ let s=''; for(let i=0;i<bytes.length;i+=0x8000) s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000)); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function unb64url(s){ s=s.replace(/-/g,'+').replace(/_/g,'/'); while(s.length%4) s+='='; const b=atob(s), out=new Uint8Array(b.length); for(let i=0;i<b.length;i++) out[i]=b.charCodeAt(i); return out; }
async function pipe(bytes,stream){ const cs=new Blob([bytes]).stream().pipeThrough(stream); return new Uint8Array(await new Response(cs).arrayBuffer()); }
function compactDesign(){ // drop default values and round numbers so the link stays small
  const labels=design.labels.map(l=>({widthMm:l.widthMm,heightMm:l.heightMm,...(l.bg!=='white'?{bg:l.bg}:{}),elements:l.elements.map(e=>{
    const d=defaultsFor(e.type), o={};
    for(const k in e){ const v=e[k]; if(k==='id'||(k==='rot'&&!v)||(k==='locked'&&!v)||(k==='white'&&!v)) continue; if(k in d&&d[k]===v) continue; o[k]=typeof v==='number'?Math.round(v*10)/10:v; }
    return o; })}));
  return {v:1,name:design.name,labels};
}
async function encodeDesign(){ const json=new TextEncoder().encode(JSON.stringify(compactDesign())); const z=await pipe(json,new CompressionStream('deflate-raw')); return 'z'+b64url(z); }
async function decodeDesign(code){ if(code[0]!=='z') throw new Error('bad'); const bytes=await pipe(unb64url(code.slice(1)),new DecompressionStream('deflate-raw')); return JSON.parse(new TextDecoder().decode(bytes)); }
function appUrl(){ return location.origin+location.pathname; }
async function sendDialog(){
  await saveDesign();
  let code=''; try{ code=await encodeDesign(); }catch(_){ }
  const link=appUrl()+'#d='+code, phone=isPhone();
  const fileBtn=h('button',{class:'btn',onclick:saveDesignFile},icon('download'),'Save as file');
  const shareLink=h('button',{class:'btn',onclick:async()=>{ try{ if(navigator.share) await navigator.share({title:design.name,text:'Sticker design: '+design.name,url:link}); else { await navigator.clipboard.writeText(link); toast('Link copied. Paste it into WhatsApp or email to send it to yourself.'); } }catch(_){ } }},icon('share'),navigator.share?'Share link':'Copy link');
  const parts=[h('h3',null,phone?'Continue on another device':'Continue on her phone')];
  if(code&&link.length<=2300&&!phone){
    const q=qrcode(0,'L'); q.addData(link); q.make(); const n=q.getModuleCount(), cv=document.createElement('canvas'), m=8; cv.width=cv.height=n*m; const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,cv.width,cv.height); c.fillStyle='#000'; for(let r=0;r<n;r++) for(let k=0;k<n;k++) if(q.isDark(r,k)) c.fillRect(k*m,r*m,m,m);
    parts.push(h('p',{class:'sub'},'Point her phone’s camera at this code and tap the link. The design opens in Sticker Studio on the phone, ready to print. No internet needed after the app is installed.'),h('div',{class:'qr-box'},cv),
      h('div',{class:'modal-foot',style:{justifyContent:'center'}},shareLink,fileBtn));
  } else if(code&&link.length<=60000){
    parts.push(h('p',{class:'sub'},phone?'Send this design to yourself (WhatsApp, email…) and open the link on the other device.':'This design has photos, so it’s too big for a scan code. Send it to yourself instead, then open the link or file on her phone.'),
      h('div',{class:'modal-foot',style:{justifyContent:'flex-start'}},shareLink,fileBtn));
  } else {
    parts.push(h('p',{class:'sub'},'This design is big (it has photos). Save it as a file, send it to yourself (WhatsApp, email or Google Drive), then open it in Sticker Studio with My designs → Open file.'),h('div',{class:'modal-foot',style:{justifyContent:'flex-start'}},fileBtn));
  }
  parts.push(h('ol',{class:'steps'},h('li',null,'Your designs are saved on each device separately.'),h('li',null,'Sending makes a copy on the other device, so you can keep editing there.')),h('div',{class:'modal-foot'},h('button',{class:'btn primary',onclick:closeDialog},'Done')));
  openDialog(...parts);
}
$('#btnSend').onclick=sendDialog;
async function saveDesignFile(){
  const data=JSON.stringify({app:'sticker-studio',v:1,name:design.name,labels:design.labels});
  const name=(design.name||'sticker').replace(/[^\w\- ]+/g,'').trim()||'sticker';
  const file=new File([data],name+'.sticker',{type:'application/json'});
  try{ if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],title:design.name}); return; } }catch(err){ if(err.name==='AbortError') return; }
  const a=h('a',{href:URL.createObjectURL(file),download:file.name}); document.body.append(a); a.click(); a.remove();
  toast('Saved '+file.name+'. Send it to her phone and open it with My designs → Open file.',{long:true});
}
$('#pickDesign').onchange=ev=>{ const f=ev.target.files[0]; ev.target.value=''; if(!f) return; f.text().then(t=>{ const d=JSON.parse(t); if(!d.labels) throw 0; return importDesign(d,'file'); }).catch(()=>toast('That file isn’t a Sticker Studio design.')); };
async function importDesign(d,from){
  const nd=normalizeDesign({id:uid(),name:d.name||'Shared design',labels:d.labels,cur:0});
  await saveDesign(); design=nd; lab=nd.labels[0]; selId=null; hist=[]; hpos=-1; snapshot(); await saveDesign();
  afterOpen(); toast(from==='link'?'Design received 🎉 It’s saved on this device.':'Design opened 🎉',{});
}
function exportPng(){ const cv=previewCanvas(lab); const a=h('a',{href:cv.toDataURL('image/png'),download:(design.name||'sticker')+'.png'}); document.body.append(a); a.click(); a.remove(); }

/* ----- toast ----- */
let toastTimer=null;
function toast(msg,opts){ opts=opts||{}; const t=$('#toast'); t.innerHTML=''; t.append(h('span',null,msg)); if(opts.action) t.append(h('button',{onclick:()=>{ t.hidden=true; opts.action.fn(); }},opts.action.label)); t.hidden=false; clearTimeout(toastTimer); toastTimer=setTimeout(()=>{ t.hidden=true; },opts.sticky?60000:opts.long?6500:3200); }

/* =====================================================================
   Designs: open / new / copy
   ===================================================================== */
$('#designName').addEventListener('input',ev=>{ design.name=ev.target.value||'Untitled sticker'; clearTimeout(saveTimer); saveTimer=setTimeout(saveDesign,500); });
$('#designName').addEventListener('keydown',ev=>{ if(ev.key==='Enter') ev.target.blur(); });
function afterOpen(){ $('#designName').value=design.name; updateSizeLabel(); previewCache=null; onSelectionChange(); fitView(); renderPages(); refreshPanel(); updateUndo(); }
async function openDesign(id){
  await saveDesign(); const rec=await DB.get(id); if(!rec) return;
  design=normalizeDesign({id:rec.id,name:rec.name,...rec.project}); lab=design.labels[design.cur]; selId=null; hist=[]; hpos=-1; snapshot();
  settings.currentId=id; saveSettings(); afterOpen(); if(isPhone()) closePanel();
}
async function startNewDesign(w,hh){ if(design) await saveDesign(); design=newDesign(w,hh); lab=design.labels[0]; selId=null; hist=[]; hpos=-1; snapshot(); await saveDesign(); afterOpen(); }
async function copyDesign(rec){ const d={id:uid(),name:rec.name+' (copy)',updated:Date.now(),project:clone(rec.project),thumb:rec.thumb}; await DB.put(d); refreshPanel(); toast('Copy made.'); }

/* =====================================================================
   Offline app (service worker) + install
   ===================================================================== */
let installEvt=null;
window.addEventListener('beforeinstallprompt',ev=>{ ev.preventDefault(); installEvt=ev; if(panel==='printer'||panel==='more') refreshPanel();
  if(isPhone()&&!localStorage.getItem('ss.installHint')){ try{ localStorage.setItem('ss.installHint','1'); }catch(_){ } setTimeout(()=>toast('Install Sticker Studio so it works without internet.',{long:true,action:{label:'Install',fn:doInstall}}),3000); } });
async function doInstall(){ if(!installEvt) return; installEvt.prompt(); try{ await installEvt.userChoice; }catch(_){ } installEvt=null; refreshPanel(); }
if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  navigator.serviceWorker.register('sw.js').then(reg=>{
    reg.addEventListener('updatefound',()=>{ const nw=reg.installing; if(!nw) return; nw.addEventListener('statechange',()=>{ if(nw.state==='installed'&&navigator.serviceWorker.controller) toast('A new version of Sticker Studio is ready.',{sticky:true,action:{label:'Update',fn:()=>nw.postMessage('skipWaiting')}}); }); });
  }).catch(()=>{});
  const hadController=!!navigator.serviceWorker.controller; // first install: no reload needed
  let reloaded=false; navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(reloaded||!hadController){ if(panel==='printer') refreshPanel(); return; } reloaded=true; saveDesign().finally(()=>location.reload()); });
}

/* =====================================================================
   Start up
   ===================================================================== */
async function migrateOld(){
  try{
    if(localStorage.getItem('ss.migrated')) return;
    const old=JSON.parse(localStorage.getItem('ss.project')||localStorage.getItem('ss.current')||'null');
    if(old){ const labels=old.labels||(old.elements?[old]:null); if(labels){ const d=normalizeDesign({id:uid(),name:'My first design',labels:clone(labels),cur:0}); await DB.put({id:d.id,name:d.name,updated:Date.now(),project:{labels:d.labels,cur:0},thumb:''}); settings.currentId=d.id; settings.seenSize=true; } }
    const saved=JSON.parse(localStorage.getItem('ss.saved')||'{}');
    for(const [name,p] of Object.entries(saved)){ const labels=p.labels||(p.elements?[p]:null); if(!labels) continue; const d=normalizeDesign({id:uid(),name,labels:clone(labels),cur:0}); await DB.put({id:d.id,name,updated:Date.now()-1000,project:{labels:d.labels,cur:0},thumb:''}); }
    localStorage.setItem('ss.migrated','1'); saveSettings();
  }catch(err){ console.warn('migrate',err); }
}
async function boot(){
  try{ await Promise.race([Promise.all(FONTS.map(([f])=>document.fonts.load(`400 20px "${f}"`)).concat(FONTS.map(([f])=>document.fonts.load(`700 20px "${f}"`)))),new Promise(r=>setTimeout(r,2500))]); }catch(_){ }
  await migrateOld();
  let rec=settings.currentId?await DB.get(settings.currentId):null;
  if(!rec){ const all=await DB.all(); all.sort((a,b)=>b.updated-a.updated); rec=all[0]; }
  if(rec){ design=normalizeDesign({id:rec.id,name:rec.name,...rec.project}); }
  else design=newDesign(50,30,'My first sticker');
  lab=design.labels[design.cur]; snapshot(); afterOpen();
  if(!isPhone()) openPanel('templates'); else closePanel();
  setPrinterPill();
  // a design sent from another device?
  const m=location.hash.match(/^#d=(.+)$/);
  if(m){ history.replaceState(null,'',location.pathname); try{ const d=await decodeDesign(m[1]); await importDesign(d,'link'); }catch(err){ console.error(err); toast('That link didn’t contain a design.'); } }
  else if(!rec&&!settings.seenSize){ sizeDialog('first'); }
  if(!rec) saveDesign();
  document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',()=>{ procCache.clear(); requestDraw(true); });
}
window.addEventListener('beforeunload',()=>{ if(design) saveDesign(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&design) saveDesign(); });
window.addEventListener('resize',()=>{ refreshCtx(); });

// exposed for testing
window.__ss={handles:()=>{ const e=sel(); return e?handles(e):[]; },get design(){return design;},get lab(){return lab;},toBits,renderLabel,addElement,applyTemplate,TEMPLATES,setSel:id=>{ selId=id; onSelectionChange(); requestDraw(); },encodeDesign,decodeDesign,openPanel,sizeDialog,printDialog,sendDialog,saveDesign};
boot().catch(err=>console.error("boot failed",err));
})();
