"""STAAR performance with a TEKS selected: that TEKS only, then vertical performance with lessons.

usage: python3 perf_focus.py index.html [more.html ...]   (edits in place; safe to run twice; run after course_lock.py)

- No TEKS selected: the full table, as before.
- A TEKS selected: the table shows only that TEKS (its released items, Texas and Dallas ISD results,
  lessons), then Vertical performance below it. Other TEKS are not shown. Clicking the TEKS code in the
  row clears the selection and brings the full table back.
- Vertical performance: each related standard has a "Taught in" line listing the lessons that teach it,
  by course, with the course's dots. Lessons in the selected course open in By lesson; lessons in other
  courses are plain text (module, topic and lesson numbers), so the page never switches course.
"""
import sys

MARK = '/* perf-focus */'

def patch(s):
    if MARK in s:
        return s, []
    fails = []
    def rep(old, new, count=1):
        nonlocal s
        if old not in s:
            fails.append(old[:70]); return
        s = s.replace(old, new, count)

    # order: the selected TEKS's row first, vertical performance below it
    rep('<div id="vpWrap"></div>\n    <table class="ptab" id="ptab"></table>',
        '<div id="pFocus" hidden></div>\n    <table class="ptab" id="ptab"></table>\n    <div id="vpWrap"></div>')
    # rows: only the selected TEKS when one is selected
    rep("const rows=DATA.standards.filter(s=>s.code.startsWith(tg+'.')).map(s=>{",
        "const rows=DATA.standards.filter(s=>pFocused()?s.code===sel:s.code.startsWith(tg+'.')).map(s=>{")
    rep("const rows=DATA.standards.map(s=>({s,its:acpFor(s.code),n:BY_STD.get(s.code).length})).filter(r=>",
        "const rows=DATA.standards.filter(s=>!pFocused()||s.code===sel).map(s=>({s,its:acpFor(s.code),n:BY_STD.get(s.code).length})).filter(r=>")
    # clicking the code in a focused row clears it; otherwise it opens By standard as before
    rep("$('ptab').querySelectorAll('button[data-code]').forEach(b=>b.addEventListener('click',()=>selectStd(b.dataset.code)));",
        "$('ptab').querySelectorAll('button[data-code]').forEach(b=>b.addEventListener('click',()=>pCodeClick(b.dataset.code))); pFocusNote(rows.length);",
        2)
    # vertical box: label it across grades and rebuild the table when the selection changes
    rep('w.innerHTML=`<div class="vpbox"><h4>Vertical performance · ${sel}</h4>',
        'w.innerHTML=`<div class="vpbox"><h4>Vertical performance · ${sel} <span class="vpacross">across grades</span></h4>')
    rep("function renderVPWrap(){\n  const w=$('vpWrap'); if(!w) return;",
        "function renderVPWrap(){\n  const w=$('vpWrap'); if(!w) return;\n  try{ if(typeof pQsel!=='undefined' && $('view-perf').classList.contains('on')) buildPerfTable(); }catch(e){}")
    # Taught in, under each related standard in each grade band
    rep('<span class="vn">${s.n}</span></li>`; }',
        '<span class="vn">${s.n}</span></li>${vpTaught(s.code)}`; }')
    helpers = MARK + r'''
const pFocused=()=>!!(sel && STD.has(sel));
function pCodeClick(c){ if(pFocused() && c===sel){ clearStd(); buildPerfTable(); window.scrollTo(0,0); } else selectStd(c); }
function pFocusNote(n){
  const el=$('pFocus'); if(!el) return;
  if(!pFocused()){ el.hidden=true; el.innerHTML=''; return; }
  el.hidden=false;
  el.innerHTML=`<p class="pfocus"><b>${sel}</b> only${n?'':' · no released item matches the filters above'}. Click <b>${sel}</b> in the table to clear it and see every TEKS. Vertical performance, with the lessons that teach each related standard, is below.</p>`;
}
function vpCourseLessons(code){
  /* lessons that teach a code, by course; courses with the same lessons are listed together */
  const groups=new Map();
  for(const k of COURSE_ORDER){ const C=COURSES[k]; if(!C||!C.data) continue;
    const dt=(typeof DOTS!=='undefined'&&DOTS[k])||null;
    const ls=[];
    for(const L of C.data.lessons){
      let kind=null;
      if(dt&&dt[L.id]){ const d=dt[L.id]; kind=d[0].includes(code)?'F':d[1].includes(code)?'O':null; }
      else { const m=L.marks.find(m=>m[0]===code); kind=m?m[1]:null; }
      if(kind) ls.push({L,kind});
    }
    if(!ls.length) continue;
    const key=ls.map(x=>x.L.id+'|'+x.L.title+'|'+x.kind).join('~');
    if(!groups.has(key)) groups.set(key,{ks:[],names:[],ls});
    const g=groups.get(key); g.ks.push(k); g.names.push(C.name);
  }
  return [...groups.values()];
}
function vpTaught(code){
  const G=vpCourseLessons(code);
  if(!G.length) return `<li class="vtl"><span class="qs">Taught in: not in this tool's courses</span></li>`;
  const sum=G.map(g=>`${esc(g.names.join(' · '))} · ${g.ls.length} lesson${g.ls.length>1?'s':''}`).join('; ');
  const row=(g,x)=>{ const here=g.ks.includes(COURSE.key);
    const t=`<i class="dot ${x.kind}"></i>${esc(x.L.title)}`;
    return `<div>${here?`<button class="lk" data-id="${x.L.id}">${t}</button>`:`<span class="lt">${t}</span>`} <span class="qs">${x.L.id.replace(/\./g,'·')}</span></div>`; };
  return `<li class="vtl"><details><summary>Taught in: ${sum}</summary>${G.map(g=>`<div class="vtc"><b>${esc(g.names.join(' · '))}</b>${g.ks.includes(COURSE.key)?'':' <span class="qs">other course</span>'}${g.ls.map(x=>row(g,x)).join('')}</div>`).join('')}</details></li>`;
}
function renderVPWrap(){'''
    rep('function renderVPWrap(){', helpers)
    # lessons in the selected course open in By lesson
    rep("el.querySelectorAll('[data-vcode]').forEach(",
        "el.querySelectorAll('.vtl button.lk').forEach(b=>b.addEventListener('click',()=>openLesson(b.dataset.id)));\n  el.querySelectorAll('[data-vcode]').forEach(")
    css = '''
  /* perf focus: one TEKS, then vertical performance with Taught in */
  .pfocus{margin:4px 0 10px;padding:8px 12px;border-left:3px solid var(--gold,#f2b705);background:var(--paper-2,#f6f7f9);border-radius:6px;font-size:14px}
  #vpWrap{margin-top:18px}
  .vpacross{font-weight:500;font-size:13px;color:var(--ink-2,#5b6577);margin-left:6px}
  .vpband li.vtl{display:block;padding:0 0 6px 68px;font-size:12px}
  .vpband li.vtl summary{cursor:pointer;color:var(--ink-2,#5b6577)}
  .vpband li.vtl .vtc{margin:4px 0 6px}
  .vpband li.vtl .vtc>div{margin:2px 0 0 4px}
  .vpband li.vtl .lk,.vpband li.vtl .lt{font-size:12px;text-align:left}
  @media (max-width:820px){ .vpband li.vtl{padding-left:0} }
</style>'''
    s = s.replace('</style>', css, 1)
    return s, fails

for f in sys.argv[1:]:
    s, fails = patch(open(f).read())
    open(f, 'w').write(s)
    print('perf_focus', f, 'missing ' + str(fails) if fails else 'ok')
