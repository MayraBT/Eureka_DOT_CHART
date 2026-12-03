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
      ${v.tpl?`<button class="tplbtn" data-tpl="${code}">Print student template</button>`:''}</div>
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
function craTemplate(code){
  const html=craTemplateHtml(code); if(!html) return;
  const w=window.open(URL.createObjectURL(new Blob([html],{type:'text/html'})),'_blank');
  if(w) w.addEventListener('load',()=>setTimeout(()=>w.print(),300));
}
document.addEventListener('click',e=>{
  const t=e.target.closest('button.tplbtn'); if(t){ craTemplate(t.dataset.tpl); return; }
  const l=e.target.closest('.cravis button.lk'); if(l) openLesson(l.dataset.id);
});
