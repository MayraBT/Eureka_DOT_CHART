"""Keep every view on the course chosen in the dropdown (all four TEKS Lookup tools).

usage: python3 course_lock.py index.html [more.html ...]   (edits in place; safe to run twice)

- Teaching moves: the left pane lists only the selected course's standards. The grade buttons and the
  "Only standards vertically aligned to" box are gone. A plain "Builds on / Leads to" line shows the
  vertical connections. A standard outside the course (typed in the search box) is not opened; the page
  says which course to pick instead.
- By standard: codes in Vertical alignment and Performance across grade bands are labels, not links.
"""
import sys

MARK = '/* course-lock */'

def patch(s):
    if MARK in s:
        return s, []
    fails = []
    def rep(old, new, count=1):
        nonlocal s
        if old not in s:
            fails.append(old[:70]); return
        s = s.replace(old, new, count)

    # Teaching moves pane: hide grade buttons and the vertical box
    rep('<span class="qtog" id="mvG" aria-label="Grades shown">', '<span class="qtog" id="mvG" aria-label="Grades shown" hidden style="display:none">')
    rep("$('mvAlWrap').style.display=mvAnchor?'':'none';", "$('mvAlWrap').style.display='none';")
    rep("const fam=(mvAnchor && $('mvAl').checked && !w.length) ? familyOf(mvAnchor) : null;", "const fam=null;")
    rep("let ok=(fam ? fam.has(m.code) : (isCode||mvG.has(m.code.split('.')[0])))", "let ok=STD.has(m.code)")
    # search: a code outside the course is not opened
    rep("if(MOVES_IDX.has(q)){ mvSelect(q); return; }",
        "if(MOVES_IDX.has(q)){ if(STD.has(q)) mvSelect(q); else mvOutside(q); return; }")
    # selecting: only course standards
    rep("function mvSelect(code){\n",
        MARK + """
function mvOutside(code){ $('mvDetail').innerHTML=`<p class="empty"><b>${esc(code)}</b> is not a standard in ${esc(COURSE.name)}. To see it, choose its grade or course in the menu at the top.</p>`; }
function mvVert(code){
  const fam=[...familyOf(code)], r0=gRank(gradeOf(code));
  const by=new Map(); for(const c of fam){ const r=gRank(gradeOf(c)); if(r===r0) continue; if(!by.has(r)) by.set(r,[]); by.get(r).push(c); }
  const lo=[...by.keys()].filter(r=>r<r0).sort((a,b)=>b-a)[0], hi=[...by.keys()].filter(r=>r>r0).sort((a,b)=>a-b)[0];
  const txt=c=>{ for(const b of SCAF) for(const x of b.ses) if(x.code===c) return x.text||''; return ''; };
  const lab=c=>`<span class="mk" title="${esc(txt(c))}">${c}</span>`;
  const part=(w,r)=>r==null?'':`<span><b>${w} ${gName(gradeOf(by.get(r)[0]))}:</b> ${by.get(r).map(lab).join(' ')}</span>`;
  const h=[part('Builds on',lo),part('Leads to',hi)].filter(Boolean).join('');
  return h?`<p class="mvvert">${h}<span class="note">Vertical connections for reference. To work in another grade, change the menu at the top.</span></p>`:'';
}
function mvSelect(code){
  if(!STD.has(code)){ mvOutside(code); return; }
""")
    rep("if(mvSel) mvRender(mvSel); else if(!query.trim()) mvRender(null);", "if(mvSel&&!STD.has(mvSel)) mvSel=null; if(mvSel) mvRender(mvSel); else if(!query.trim()) mvRender(null);")
    rep('<p class="desc">${esc(m.d)}</p>\n  <p class="mvdisc">', '<p class="desc">${esc(m.d)}</p>\n  ${mvVert(code)}\n  <p class="mvdisc">')
    # By standard: vertical codes become labels
    lock = "forEach(b=>{ const x=document.createElement('span'); x.className=b.className; x.textContent=b.textContent; if(b.title) x.title=b.title; b.replaceWith(x); })"
    rep("host.querySelectorAll('.va button[data-code]').forEach(b=>b.addEventListener('click',()=>selectStd(b.dataset.code)));",
        "host.querySelectorAll('.va button[data-code]')." + lock + ";")
    rep("el.querySelectorAll('[data-vcode]').forEach(b=>b.addEventListener('click',()=>onPick(b.dataset.vcode)));",
        "el.querySelectorAll('[data-vcode]')." + lock + ";")
    # help text (Carnegie wording; Eureka's help does not describe the vertical list)
    if 'lists only the standards vertically aligned to it (uncheck the box to see every standard)' in s:
        rep('It opens on the standard you picked and lists only the standards vertically aligned to it (uncheck the box to see every standard).',
            'It opens on the standard you picked; the list on the left shows only the standards in the course chosen at the top, and a Builds on / Leads to line shows the vertical connections.')
    if 'and the list on the left shows only the standards vertically aligned to it.`' in s:
        rep('and the list on the left shows only the standards vertically aligned to it.`',
            'and the list on the left shows only the standards in the course chosen at the top. Builds on / Leads to shows the vertical connections; to work in another grade, change the menu at the top.`')
    css = '''
  /* course lock: vertical line in Teaching moves; vertical codes are labels */
  .mvvert{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;margin:6px 0 10px;font-size:14px}
  .mvvert .mk{display:inline-block;padding:1px 7px;border:1px solid var(--line,#d5dbe5);border-radius:6px;font-size:13px;cursor:default}
  .mvvert .note{flex-basis:100%;font-size:12.5px;color:var(--ink-2,#5b6577)}
  .va span, .vp span.mk{cursor:default}
</style>'''
    s = s.replace('</style>', css, 1)
    return s, fails

for f in sys.argv[1:]:
    s, fails = patch(open(f).read())
    open(f, 'w').write(s)
    print('course_lock', f, 'missing ' + str(fails) if fails else 'ok')
