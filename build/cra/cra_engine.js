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
      ${v.tpl?`<div class="tplrow"><button class="tplbtn" data-tpl="${code}">Print student template</button><button class="tplbtn ex" data-ex="${code}">Print exemplar</button></div>`:''}</div>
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
