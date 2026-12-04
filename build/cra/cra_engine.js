/* ---------- CRA engine: draws the diagram, worked example and template for a standard ---------- */
function craVis(code){
  const v=CRA_VIS[code]; if(!v) return '';
  let rep=''; try{ rep=v.rep(); }catch(e){ console.warn('cra',code,e); return ''; }
  let L=v.les; if(typeof L==='string'||L==='auto'){ const ls=DATA.lessons||[]; const has=(z,k)=>(z.marks||[]).some(m=>m[0]===code&&(!k||m[1]===k));
    let x=ls.find(z=>z.id===L&&has(z));
    if(!x) x=ls.find(z=>has(z,'F'))||ls.find(z=>has(z,'I'));
    L=x?{id:x.id,name:/Eureka/.test((typeof COURSE!=='undefined'&&COURSE.title)||'')?`${COURSE.name} Module ${x.m} Lesson ${x.l}`:x.t!==undefined?`Module ${x.m}, Topic ${x.t}, Lesson ${x.l}: ${x.title}`:x.title}:null; }
  const les=L?` <span class="crles">${L.same?'Same model as':'Taught in'} <button class="lk" data-id="${L.id}">${esc(L.name)}</button>.</span>`:'';
  return `<div class="cravis">
    <figure class="crfig"><b class="crh"><span>R</span>What it looks like</b>${rep}<figcaption>${v.cap}${les}</figcaption></figure>
    <div class="crwork"><b class="crh"><span>A</span>Worked example</b>${v.work}
      ${v.tpl?`<div class="tplrow"><button class="tplbtn" data-tpl="${code}">Print student template</button><button class="tplbtn ex" data-ex="${code}">Print exemplar</button><button class="tplbtn an" data-an="${code}">Print anchor chart</button></div>`:''}</div>
  </div>`;
}
function craTemplateHtml(code){
  const v=CRA_VIS[code]; if(!v||!v.tpl) return ''; const t=v.tpl;
  const css=`@page{size:letter;margin:0.6in}body{font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#000;margin:0}
    h1{font-size:22px;margin:0 0 4px}.nm{display:flex;gap:28px;margin:0 0 14px;font-size:14px}.nm span{flex:1;border-bottom:1px solid #000;padding-top:14px}
    ol{margin:0 0 12px;padding-left:20px}li{margin:3px 0}svg{width:100%!important;height:auto!important;display:block;margin:4px 0 12px;max-height:5.2in}svg+svg,.two svg{max-height:3.5in}svg:has(+svg){max-height:3.3in}
    .wr{border-bottom:1px solid #000;height:30px}.sfr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;font-size:.85em}.sfr span:first-child{border-bottom:1.3px solid #000;padding:0 2px}.ft{margin-top:14px;font-size:11px;color:#555}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(t.title)}</title><style>${css}</style></head><body>
    <h1>${esc(t.title)}</h1><div class="nm"><span>Name</span><span>Date</span></div>
    <ol>${t.steps.map(x=>`<li>${x}</li>`).join('')}</ol>${t.draw()}
    ${t.lines?'<p><b>My work:</b></p>'+'<div class="wr"></div>'.repeat(t.lines):''}
    <p class="ft">${code} · TEKS Lookup student template</p></body></html>`;
}
/* exemplar: the same student page, completed with the model and the worked example in "student" handwriting */
function craExemplarHtml(code){
  const v=CRA_VIS[code]; if(!v||!v.tpl) return ''; const t=v.tpl; let rep=''; try{ rep=v.rep(); }catch(e){ return ''; }
  const css=`@page{size:letter;margin:0.6in}body{font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#000;margin:0}
    h1{font-size:22px;margin:0 0 4px;display:flex;align-items:center;gap:10px}.tag{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border:1.5px solid #000;border-radius:5px;padding:2px 7px}
    .nm{display:flex;gap:28px;margin:0 0 14px;font-size:14px}.nm span{flex:1;border-bottom:1px solid #000;padding-top:14px}.nm i{font:italic 17px 'Segoe Print','Bradley Hand','Comic Sans MS','Chalkboard SE',cursive;color:#1a4fa0;margin-left:10px}
    ol{margin:0 0 10px;padding-left:20px}li{margin:3px 0}
    .model{border:1.5px solid #000;border-radius:8px;padding:10px 12px;margin:4px 0 12px}.model svg{max-width:100%;height:auto!important;display:block;margin:0 auto 6px;max-height:3.6in}.model svg+svg,.model .duo svg{max-height:2.6in}
    .duo{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:flex-start}
    .hand{font:17px/1.5 'Segoe Print','Bradley Hand','Comic Sans MS','Chalkboard SE',cursive;color:#1a4fa0}.hand p{margin:0 0 4px;border-bottom:1px solid #bbb;padding:2px 0 3px}.hand .weq{font-size:20px}
    table{border-collapse:collapse}.sfr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;font-size:.85em}.sfr span:first-child{border-bottom:1.3px solid currentColor;padding:0 2px}
    .ft{margin-top:14px;font-size:11px;color:#555}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(t.title)} · Exemplar</title><style>${css}</style></head><body>
    <h1>${esc(t.title)} <span class="tag">Exemplar</span></h1><div class="nm"><span>Name<i>Sample student</i></span><span>Date</span></div>
    <ol>${t.steps.map(x=>`<li>${x}</li>`).join('')}</ol>
    <div class="model">${rep}</div>
    <p><b>My work:</b></p><div class="hand">${v.work}</div>
    <p class="ft">${code} · TEKS Lookup exemplar: one possible completed student page</p></body></html>`;
}
/* anchor chart: one landscape page per standard, a model to build with the class */
function craAnchorHtml(code){
  const v=CRA_VIS[code]; if(!v||!v.tpl) return ''; const t=v.tpl; let rep=''; try{ rep=v.rep(); }catch(e){ return ''; }
  const m=(typeof MOVES_IDX!=='undefined'&&MOVES_IDX.get(code))||{}; const es=typeof ES_ST!=='undefined'?ES_ST:null;
  const voc=(typeof CRA_VOC!=='undefined'&&CRA_VOC[code])||[];
  const kw=voc.length?`<div class="kw"><b>Key words</b>${voc.map(x=>{const [e,sp]=x.split('|');return `<span>${esc(e)}${sp?` <i lang="es">${esc(sp)}</i>`:''}</span>`;}).join('')}</div>`:'';
  const stems=(m.stems||[]).slice(0,3).map(x=>`<li>${esc(x)}${es&&es[x]?`<span class="es" lang="es">${esc(es[x])}</span>`:''}</li>`).join('');
  const css=`@page{size:letter landscape;margin:0.4in}*{box-sizing:border-box}body{font:15px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b1b1b;margin:0}
    .pg{border:3px solid #1f3a5f;border-radius:14px;padding:14px 18px;height:7.6in;width:10.15in;display:flex;flex-direction:column}
    header{display:flex;align-items:baseline;gap:14px;border-bottom:3px dashed #e07a2e;padding-bottom:8px;margin-bottom:12px}
    h1{font:700 34px/1.1 'Patrick Hand','Segoe Print','Bradley Hand','Chalkboard SE','Comic Sans MS',cursive;color:#1f3a5f;margin:0;flex:1;font-size:38px}
    .code{font-weight:700;font-size:15px;color:#fff;background:#1f3a5f;border-radius:6px;padding:3px 9px;white-space:nowrap}
    .teks{font-size:12.5px;color:#444;margin:-6px 0 10px}
    .grid{display:grid;grid-template-columns:1.25fr 1fr;gap:14px;flex:1;min-height:0}
    .box{border:2px solid var(--c);border-radius:12px;padding:10px 12px;position:relative;min-height:0;overflow:hidden}
    .box h2{font:400 23px 'Patrick Hand','Segoe Print','Bradley Hand','Chalkboard SE','Comic Sans MS',cursive;color:var(--c);margin:0 0 6px}
    .model{--c:#0f7c80;display:flex;flex-direction:column}.model .fig{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:6px}.model svg{width:100%!important;height:auto!important;max-height:var(--mh,4.9in);display:block;margin:0 auto}.model svg+svg,.model .duo svg{max-height:calc(var(--mh,4.9in)/2)}.model .duo svg{width:auto!important;max-width:48%}
    .duo{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:flex-start}
    .model p{font-size:13.5px;margin:auto 0 0;color:#333}
    .side{display:flex;flex-direction:column;gap:12px;min-height:0}
    .steps{--c:#e07a2e}.steps ol{margin:0;padding-left:22px}.steps li{margin:3px 0}
    .ex{--c:#7a4fb0}.ex p{margin:0 0 4px}.ex .weq{font-size:1.25em;font-weight:600}
    .talk{--c:#2f7d32}.talk ul{margin:0;padding-left:20px}.talk li{margin:3px 0}.es{display:block;color:#555;font-style:italic;font-size:.87em}
    .sfr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;font-size:.85em}.sfr span:first-child{border-bottom:1.3px solid currentColor;padding:0 2px}
    table{border-collapse:collapse}
    .kw{display:flex;flex-wrap:wrap;gap:5px 7px;align-items:center;margin:-4px 0 10px}.kw b{font:400 20px 'Patrick Hand','Segoe Print',cursive;color:#b5462a;margin-right:4px}.kw span{border:1.5px solid #b5462a;border-radius:999px;padding:1px 10px;font-size:13.5px;font-weight:600}.kw i{font-weight:400;color:#555}
    .wide .grid{grid-template-columns:1fr;grid-template-rows:auto 1fr}.wide .model{--mh:3.4in}.wide .side{flex-direction:row}.wide .side .box{flex:1 1 0}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(t.title)} · Anchor chart</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap"><style>${css}</style></head><body><div class="pg">
    <header><h1>${esc(t.title)}</h1><span class="code">${code}</span></header>${m.d?`<p class="teks">${esc(m.d)}</p>`:''}${kw}
    <div class="grid"><section class="box model"><h2>Model it</h2><div class="fig">${rep}</div><p>${v.cap}</p></section>
      <div class="side"><section class="box steps"><h2>Steps</h2><ol>${t.steps.map(x=>x.replace(/ below\b/g,'').replace(/ Write the unit fraction you used on the blank to the left of each line\./,'')).map(x=>`<li>${x}</li>`).join('')}</ol></section>
        <section class="box ex"><h2>Example</h2>${v.work}</section>
        ${stems?`<section class="box talk"><h2>Talk about it</h2><ul>${stems}</ul></section>`:''}</div></div>
  </div><script>(function(){const ov=e=>e.scrollHeight>e.clientHeight+1;
function run(pg,side,mo){side.style.fontSize='';mo.style.removeProperty('--mh');let f=15;while((ov(pg)||[...side.querySelectorAll('.box')].some(ov))&&f>10){f-=.5;side.style.fontSize=f+'px';}let h=pg.classList.contains('wide')?3.4:4.9;while((ov(mo)||ov(pg))&&h>2){h-=.2;mo.style.setProperty('--mh',h+'in');}return f;}
function fit(){const pg=document.querySelector('.pg'),side=document.querySelector('.side'),mo=document.querySelector('.model'),fig=mo.querySelector('.fig');
 if(!pg.dataset.lay){pg.dataset.lay=1;pg.classList.remove('wide');const ch=[...fig.children].reduce((t,c)=>t+c.getBoundingClientRect().height,0);if(ch<fig.clientHeight*0.55){pg.classList.add('wide');if(run(pg,side,mo)<13)pg.classList.remove('wide');}}
 run(pg,side,mo);}
(document.fonts?document.fonts.ready:Promise.resolve()).then(fit);addEventListener('beforeprint',fit);})();<\/script></body></html>`;
}
function craPrint(html){ if(!html) return;
  const w=window.open(URL.createObjectURL(new Blob([html],{type:'text/html'})),'_blank');
  if(w) w.addEventListener('load',()=>setTimeout(()=>w.print(),300));
}
function craTemplate(code){
  const html=craTemplateHtml(code); if(!html) return;
  const w=window.open(URL.createObjectURL(new Blob([html],{type:'text/html'})),'_blank');
  if(w) w.addEventListener('load',()=>setTimeout(()=>w.print(),300));
}
document.addEventListener('click',e=>{
  const an=e.target.closest('button.tplbtn[data-an]'); if(an){ craPrint(craAnchorHtml(an.dataset.an)); return; }
  const x=e.target.closest('button.tplbtn[data-ex]'); if(x){ craPrint(craExemplarHtml(x.dataset.ex)); return; }
  const t=e.target.closest('button.tplbtn[data-tpl]'); if(t){ craTemplate(t.dataset.tpl); return; }
  const l=e.target.closest('.cravis button.lk'); if(l) openLesson(l.dataset.id);
});
/* stack slash fractions (3/4, y/x, (x + 1)/(x − 2)) in the Teaching moves text as it renders */
(()=>{
  const U='(?:in|ft|yd|mi|cm|mm|m|km)', N='(?:\\d+(?:\\.\\d+)?|x)', P='\\((?:[^()\\/]|\\([^()\\/]{0,20}\\)){1,40}\\)!?', V='\\d*π|√\\d+|\\d+°|\\d+!|[a-z]!|\\d+\\.\\d+|[A-Z]{2}|\\d+[A-Za-z]|Δ[a-z]|[a-z][²³⁴⁵⁶⁷⁸⁹]+|\\d+|[a-zA-Z]';
  const RXS=[new RegExp('(^|[^\\w\\/.])('+N+' '+U+') ?\\/ ?('+N+' '+U+')(?![\\w\\/])','g'),
    new RegExp('(^|[^\\w\\/.])('+V+'|rise|part|favorable|count|percent|image|small|large|'+P+') ?\\/ ?('+V+'|run|whole|total|original|large|small|'+P+')(?![\\w\\/])','g')];
  const un=x=>x[0]==='('&&x[x.length-1]===')'?x.slice(1,-1):x;
  function stack(root){ RXS.forEach(RX=>stack1(root,RX)); }
  function stack1(root,RX){
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{ const p=n.parentElement; if(!p||p.closest('.cravis,svg,.sfr,script,style,textarea,input')) return NodeFilter.FILTER_REJECT; RX.lastIndex=0; return RX.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT; }});
    const list=[]; while(w.nextNode()) list.push(w.currentNode);
    list.forEach(n=>{ const f=document.createDocumentFragment(); let last=0, s=n.nodeValue, m; RX.lastIndex=0;
      while((m=RX.exec(s))){ const st=m.index+m[1].length; f.appendChild(document.createTextNode(s.slice(last,st)));
        const sp=document.createElement('span'); sp.className='sfr'; const a=document.createElement('span'), b=document.createElement('span'); a.textContent=un(m[2]); b.textContent=un(m[3]); sp.append(a,b); f.appendChild(sp); last=RX.lastIndex; }
      f.appendChild(document.createTextNode(s.slice(last))); n.replaceWith(f); });
  }
  function hook(){ const el=document.getElementById('mvDetail'); if(!el) return; let busy=false;
    const ob=new MutationObserver(()=>{ if(busy) return; busy=true; ob.disconnect(); try{ stack(el); } finally { ob.observe(el,{childList:true,subtree:true}); busy=false; } });
    stack(el); ob.observe(el,{childList:true,subtree:true}); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',hook); else hook();
})();
