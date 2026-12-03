"""Teaching moves, CRA: a drawn diagram for the Representational step, a worked example for the Abstract step,
and a printable student template. Pilot: 3.3F only.

usage: python3 cra_vis.py index.html   (edits in place; safe to run twice)

Diagrams are drawn in code (SVG) from reusable diagram types, so they carry no publisher or vendor content.
Each one names the lesson that uses the same model. Fractions are always stacked.
"""
import sys
f = sys.argv[1]
s = open(f).read()
MARK = '/* cra-vis */'
if MARK in s:
    print('cra_vis', f, 'already'); sys.exit()
fails = []
def rep(old, new):
    global s
    if old not in s: fails.append(old[:70]); return
    s = s.replace(old, new, 1)

rep('<p class="crlook"><b>Look for on a walk:</b> ${esc(m.cra.look)}</p>',
    '${craVis(m.code)}<p class="crlook"><b>Look for on a walk:</b> ${esc(m.cra.look)}</p>')

js = MARK + r'''
/* ---------- diagram types (reusable) ---------- */
const DG={
  frac(x,y,n,d,o={}){ /* stacked fraction centred on x; y is the fraction bar */
    const fs=o.fs||15, w=Math.max(String(n).length,String(d).length)*fs*0.62+6, c=o.color||'#1c2330', fw=o.bold?700:500;
    return `<text x="${x}" y="${y-4}" text-anchor="middle" font-size="${fs}" font-weight="${fw}" fill="${c}">${n}</text>`+
           `<line x1="${x-w/2}" x2="${x+w/2}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${o.bold?1.8:1.3}"/>`+
           `<text x="${x}" y="${y+fs+1}" text-anchor="middle" font-size="${fs}" font-weight="${fw}" fill="${c}">${d}</text>`; },
  /* stacked number lines from 0 to 1 with the same whole; marks a value on every line where it lands on a tick */
  numberLines({denoms,mark,width=600,gap=78}){
    const x0=46,x1=width-30,L=x1-x0,top=34,H=top+gap*(denoms.length-1)+58, teal='#0f7c78';
    let g=`<svg viewBox="0 0 ${width} ${H}" role="img" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" xmlns="http://www.w3.org/2000/svg">`;
    g+=`<text x="${x0}" y="16" text-anchor="middle" font-size="15" font-weight="700">0</text><text x="${x1}" y="16" text-anchor="middle" font-size="15" font-weight="700">1</text>`;
    const mx=mark?x0+L*mark[0]/mark[1]:null;
    if(mark) g+=`<line x1="${mx}" x2="${mx}" y1="${top-12}" y2="${top+gap*(denoms.length-1)+12}" stroke="${teal}" stroke-width="2" stroke-dasharray="6 5"/>`;
    denoms.forEach((d,i)=>{ const y=top+gap*i;
      g+=`<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="#1c2330" stroke-width="2"/>`;
      for(let k=0;k<=d;k++){ const x=x0+L*k/d, hit=mark&&k*mark[1]===mark[0]*d;
        g+=`<line x1="${x}" x2="${x}" y1="${y-8}" y2="${y+8}" stroke="#1c2330" stroke-width="${k===0||k===d?2.4:1.6}"/>`;
        if(hit) g+=`<rect x="${x-13}" y="${y+9}" width="26" height="38" fill="#fff"/>`;
        g+=DG.frac(x,y+27,k,d,{fs:d>6?13:15,bold:hit,color:hit?teal:'#1c2330'});
        if(hit) g+=`<circle cx="${x}" cy="${y}" r="6.5" fill="${teal}"/>`; } });
    return g+'</svg>'; },
  /* blank stacked number lines for a student template: only 0 and 1 marked */
  blankLines({count=5,width=640,gap=96}){
    const x0=120,x1=width-30,top=30,H=top+gap*(count-1)+40;
    let g=`<svg viewBox="0 0 ${width} ${H}" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" xmlns="http://www.w3.org/2000/svg">`;
    for(let i=0;i<count;i++){ const y=top+gap*i;
      g+=`<line x1="8" x2="78" y1="${y+12}" y2="${y+12}" stroke="#000" stroke-width="1"/>`+
         `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="#000" stroke-width="2"/>`+
         `<line x1="${x0}" x2="${x0}" y1="${y-10}" y2="${y+10}" stroke="#000" stroke-width="2.4"/><line x1="${x1}" x2="${x1}" y1="${y-10}" y2="${y+10}" stroke="#000" stroke-width="2.4"/>`+
         `<text x="${x0}" y="${y-16}" text-anchor="middle" font-size="16" font-weight="700">0</text><text x="${x1}" y="${y-16}" text-anchor="middle" font-size="16" font-weight="700">1</text>`; }
    return g+'</svg>'; }
};
/* stacked fraction in HTML text */
const sf=(n,d)=>`<span class="sfr"><span>${n}</span><span>${d}</span></span>`;

/* ---------- per-standard content (pilot) ---------- */
const CRA_VIS={
 '3.3F':{
  rep:()=>DG.numberLines({denoms:[2,4,8],mark:[1,2]}),
  cap:`Three number lines with the same whole, partitioned into halves, fourths and eighths. ${sf(1,2)}, ${sf(2,4)} and ${sf(4,8)} land on the same point.`,
  les:{id:'M5.L22',name:'Grade 3 Module 5 Lesson 22'},
  work:`<p class="weq">${sf(1,2)} = ${sf(2,4)} = ${sf(4,8)}</p>
        <p>The three number lines have the same whole, and the points for ${sf(1,2)}, ${sf(2,4)} and ${sf(4,8)} are the same distance from 0. So the fractions name the same amount.</p>
        <p class="weq">${sf(3,4)} = ${sf('?',8)}</p>
        <p>Each fourth is made of 2 eighths, so 3 fourths is 6 eighths: ${sf(3,4)} = ${sf(6,8)}.</p>`,
  tpl:{title:'Equivalent Fractions on Number Lines',
       steps:['Every number line below has the same whole, from 0 to 1.','Partition each number line into equal parts: halves, thirds, fourths, sixths and eighths. Write the unit fraction you used on the blank to the left of each line.','Label every point with a fraction.','Circle the fractions that are at the same point. Write them as equivalent fractions.'],
       draw:()=>DG.blankLines({count:5}),
       lines:3}}
};
function craVis(code){
  const v=CRA_VIS[code]; if(!v) return '';
  return `<div class="cravis">
    <figure class="crfig"><b class="crh"><span>R</span>What it looks like</b>${v.rep()}<figcaption>${v.cap} <span class="crles">Same model as <button class="lk" data-id="${v.les.id}">${esc(v.les.name)}</button>.</span></figcaption></figure>
    <div class="crwork"><b class="crh"><span>A</span>Worked example</b>${v.work}
      <button class="tplbtn" data-tpl="${code}">Print student template</button></div>
  </div>`;
}
function craTemplate(code){
  const v=CRA_VIS[code]; if(!v||!v.tpl) return; const t=v.tpl;
  const css=`@page{size:letter;margin:0.6in}body{font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#000;margin:0}
    h1{font-size:22px;margin:0 0 4px}.nm{display:flex;gap:28px;margin:0 0 14px;font-size:14px}.nm span{flex:1;border-bottom:1px solid #000;padding-top:14px}
    ol{margin:0 0 14px;padding-left:20px}li{margin:3px 0}svg{width:100%;height:auto;display:block;margin:4px 0 14px}
    .wr{border-bottom:1px solid #000;height:30px}.ft{margin-top:16px;font-size:11px;color:#555}`;
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(t.title)}</title><style>${css}</style></head><body>
    <h1>${esc(t.title)}</h1><div class="nm"><span>Name</span><span>Date</span></div>
    <ol>${t.steps.map(x=>`<li>${x}</li>`).join('')}</ol>${t.draw()}
    <p><b>Equivalent fractions I found:</b></p>${'<div class="wr"></div>'.repeat(t.lines||3)}
    <p class="ft">${code} · TEKS Lookup student template</p></body></html>`;
  const w=window.open(URL.createObjectURL(new Blob([html],{type:'text/html'})),'_blank');
  if(w) w.addEventListener('load',()=>setTimeout(()=>w.print(),300));
}
document.addEventListener('click',e=>{
  const t=e.target.closest('button.tplbtn'); if(t){ craTemplate(t.dataset.tpl); return; }
  const l=e.target.closest('.cravis button.lk'); if(l) openLesson(l.dataset.id);
});
'''
s = s.replace('</script>', js + '</script>', 1)
css = '''
  /* CRA diagrams (cra-vis) */
  .cravis{display:grid;grid-template-columns:3fr 2fr;gap:0;border:1px solid var(--line);border-top:0;border-radius:0 0 10px 10px;margin-top:-1px;background:#fff}
  .cravis>*{padding:12px 14px;margin:0}
  .cravis>*+*{border-left:1px solid var(--line)}
  .crh{display:block;font-size:13px;color:var(--teal-deep);margin-bottom:6px;letter-spacing:.02em}
  .crh span{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:5px;background:var(--teal-tint);margin-right:6px;font-size:13px}
  .crfig svg{width:100%;height:auto;display:block;max-width:620px}
  .crfig figcaption{font-size:13.5px;color:var(--ink-2,#5b6577);margin-top:6px}
  .crles .lk{font:inherit;font-size:13.5px;padding:0;border:0;background:none;color:var(--navy,#1f3a5f);text-decoration:underline;cursor:pointer;display:inline}
  .crwork p{margin:0 0 8px;font-size:14.5px}
  .crwork .weq{font-size:20px;margin:6px 0 4px}
  .sfr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 1px;font-size:.9em}
  .sfr span:first-child{border-bottom:1.5px solid currentColor;padding:0 2px}
  .tplbtn{margin-top:4px;font:inherit;font-size:14px;border:1.5px solid var(--navy,#1f3a5f);color:var(--navy,#1f3a5f);background:#fff;border-radius:8px;padding:6px 12px;cursor:pointer}
  .cra:has(+ .cravis){border-radius:10px 10px 0 0}
  @media (max-width:820px){.cravis{grid-template-columns:1fr}.cravis>*+*{border-left:0;border-top:1px solid var(--line)}}
  @media print{.tplbtn{display:none}.cravis{grid-template-columns:3fr 2fr!important;break-inside:avoid}}
</style>'''
s = s.replace('</style>', css, 1)
open(f, 'w').write(s)
print('cra_vis', f, 'missing ' + str(fails) if fails else 'ok')
