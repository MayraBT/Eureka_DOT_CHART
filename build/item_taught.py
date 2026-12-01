"""Items across grade bands: show where each item's TEKS is taught, under the item.

usage: python3 item_taught.py index.html [more.html ...]   (edits in place; safe to run twice; run after perf_focus.py)

Each item card gets a "Taught in" line for the item's TEKS (course · number of lessons) that opens to the
lesson titles with their dots. Lessons in the selected course open in By lesson; lessons in other courses
are plain text. Appears wherever Vertical performance appears (STAAR performance, By standard).
"""
import sys
MARK = '/* item-taught */'
for f in sys.argv[1:]:
    s = open(f).read()
    if MARK in s: print('item_taught', f, 'already'); continue
    fails = []
    def rep(old, new):
        global s
        if old not in s: fails.append(old[:60]); return
        s = s.replace(old, new, 1)
    rep("+`</div></details></div>`;\n    }\n    if(its.length>4)",
        "+`</div></details>${vpItemTaught(it.code)}</div>`;\n    }\n    if(its.length>4)")
    rep("function vpTaught(code){", MARK + r'''
function vpItemTaught(code){
  const G=vpCourseLessons(code);
  if(!G.length) return `<p class="vit none">Taught in: not tagged to a lesson in any course in this tool</p>`;
  const sum=G.map(g=>`${esc(g.names.join(' · '))} · ${g.ls.length} lesson${g.ls.length>1?'s':''}`).join('; ');
  const row=(g,x)=>{ const here=g.ks.includes(COURSE.key); const t=`<i class="dot ${x.kind}"></i>${esc(x.L.title)}`;
    return `<div>${here?`<button class="lk" data-id="${x.L.id}">${t}</button>`:`<span class="lt">${t}</span>`} <span class="qs">${x.L.id.replace(/\./g,'·')}</span></div>`; };
  return `<details class="vit"><summary>Where ${code} is taught: ${sum}</summary>${G.map(g=>`<div class="vtc"><b>${esc(g.names.join(' · '))}</b>${g.ks.includes(COURSE.key)?'':' <span class="qs">other course</span>'}${g.ls.map(x=>row(g,x)).join('')}</div>`).join('')}</details>`;
}
function vpTaught(code){''')
    rep("Taught in: not in this tool's courses", "Taught in: not tagged to a lesson in any course in this tool")
    rep("el.querySelectorAll('.vtl button.lk').forEach(", "el.querySelectorAll('.vtl button.lk, .vit button.lk').forEach(")
    css = '''
  /* item cards: where the item's TEKS is taught */
  .vpi .vit{margin:0;padding:6px 10px 8px;border-top:1px dashed var(--line,#d5dbe5);font-size:12px}
  .vpi .vit summary{cursor:pointer;color:var(--ink-2,#5b6577)}
  .vpi .vit .vtc{margin:4px 0 2px}
  .vpi .vit .vtc>div{margin:2px 0 0 4px}
  .vpi .vit .lk,.vpi .vit .lt{font-size:12px;text-align:left}
  .vpi p.vit.none{color:var(--ink-3,#8a93a3)}
  .vit i.dot,.vtl i.dot{margin-right:6px}
  .vpi .vit summary{font-size:12.5px}
</style>'''
    s = s.replace('</style>', css, 1)
    open(f, 'w').write(s)
    print('item_taught', f, 'missing ' + str(fails) if fails else 'ok')
