"""By standard: one "Across grades" section in place of Vertical alignment + Across grades/courses.

usage: python3 ladder.py index.html carnegie|eureka   (edits in place; safe to run twice; run after course_lock.py
       and before bridge.py)

For the selected standard, each lead4ward scaffold cluster is shown as a ladder from the earliest grade to the
latest. Each grade lists its related standards (code, readiness/supporting, wording), then the lessons in this
tool that teach them, with their dots and a Teacher/TIG link that opens the lesson in a new tab. Lessons in the
selected course also open in By lesson. No "Open" buttons and no "Follow" lens: changing grade happens only with
the menu at the top.
"""
import sys, re
f, tool = sys.argv[1], sys.argv[2]
s = open(f).read()
MARK = '/* ladder */'
if MARK in s: print('ladder', f, 'already'); sys.exit()
fails = []
def rep(old, new, count=1):
    global s
    if old not in s: fails.append(old[:70]); return
    s = s.replace(old, new, count)

n = s.count("html+=renderAlign(code);\n  html+=renderAcross(code);")
if not n: fails.append('renderAlign+renderAcross calls')
s = s.replace("html+=renderAlign(code);\n  html+=renderAcross(code);", "html+=renderLadder(code);")
# grade range as each tool already uses it
m = re.search(r"const gr0=gRank\(g\), lo=[^;]*;", s)
RANGE = m.group(0) if m else "const gr0=gRank(g), lo=0, hi=8;"
# Teacher/TIG link for any course
m = re.search(r"const tigLink=id=>\{ const f=\(TIG\[COURSE\.key\]\|\|\{\}\)\[id\];(.*?)\};\n", s, re.S)
if not m: fails.append('tigLink'); TIGK = "const tigLinkK=(k,id)=>'';"
else: TIGK = "const tigLinkK=(k,id)=>{ const f=(TIG[k]||{})[id];" + m.group(1) + "};"
WORD = 'Teacher' if tool == 'eureka' else 'TIG'
js = MARK + "\n" + TIGK + r'''
const LADDER_RANK={F:4,I:3,Y:2,O:1};
function ladderLessons(codes){
  /* lessons in this tool that teach any of the codes, grouped by course (identical courses together) */
  const by=new Map();
  for(const c of codes) for(const g of vpCourseLessons(c)){
    const key=g.names.join(' · ');
    if(!by.has(key)) by.set(key,{names:g.names,ks:g.ks,ls:new Map()});
    const G=by.get(key);
    for(const x of g.ls){ const o=G.ls.get(x.L.id); if(!o) G.ls.set(x.L.id,{L:x.L,kind:x.kind,codes:[c]}); else { if((LADDER_RANK[x.kind]||0)>(LADDER_RANK[o.kind]||0)) o.kind=x.kind; if(!o.codes.includes(c)) o.codes.push(c); } }
  }
  return [...by.values()].map(G=>({...G,ls:[...G.ls.values()].sort((a,b)=>a.L.m-b.L.m||(a.L.t||0)-(b.L.t||0)||(+a.L.l||0)-(+b.L.l||0))}));
}
function ladderLessonsHtml(codes){
  const G=ladderLessons(codes); if(!G.length) return '';
  return G.map(g=>{ const here=g.ks.includes(COURSE.key), k=g.ks[0];
    const row=x=>{ const t=`<i class="dot ${x.kind}"></i>${esc(x.L.title)}`;
      return `<li>${here?`<button class="lk" data-id="${x.L.id}">${t}</button>`:`<span class="lt">${t}</span>`} <span class="qs">${x.L.id.replace(/\./g,'·')} · ${x.codes.join(', ')}</span>${tigLinkK(k,x.L.id)}</li>`; };
    const first=g.ls.slice(0,6), rest=g.ls.slice(6);
    return `<div class="vlc"><p class="vlh">Lessons in ${esc(g.names.join(' · '))}${here?' <span class="qs">(this '+UNIT_WORD+')</span>':''} · ${g.ls.length}</p><ul class="vll">${first.map(row).join('')}</ul>${rest.length?`<details class="vlmore"><summary>Show ${rest.length} more</summary><ul class="vll">${rest.map(row).join('')}</ul></details>`:''}</div>`; }).join('');
}
function renderLadder(code){
  const g=gradeOf(code);
  let blocks=SCAF.filter(b=>String(b.src)===g && b.ses.some(s=>s.code===code));
  if(!blocks.length) blocks=SCAF.filter(b=>b.ses.some(s=>s.code===code));
  const hs=g==='A'||g==='G'||g==='2A';
  ''' + RANGE + r'''
  if(!blocks.length) return `<div class="perf va"><h4>Across grades</h4><p class="notested">${code} is not placed in any cluster of the lead4ward TEKS Scaffold.</p></div>`;
  let html=`<div class="perf va"><h4>Across grades</h4><p class="note">How ${code} connects to the grades before and after it (lead4ward TEKS Scaffold, Math ${gName(String(blocks[0].src))}), with the lessons that teach each related standard. <b>''' + WORD + r''' ↗</b> opens a lesson in a new tab, so you stay in ${esc(COURSE.name)}. ▸ marks lead4ward's starting point for checking understanding.</p>`;
  for(const b of blocks){
    html+=`<p class="sum"><b>${esc(b.cluster)}</b> › ${esc(b.sub)}</p><ol class="ladder">`;
    const grades=[...new Set(b.ses.map(x=>gradeOf(x.code)))].filter(sg=>gRank(sg)>=lo&&gRank(sg)<=hi).sort((a,c)=>gRank(a)-gRank(c));
    for(const sg of grades){
      const ses=b.ses.filter(x=>gradeOf(x.code)===sg);
      const rel=gRank(sg)<gr0?'before':gRank(sg)>gr0?'next':'this grade';
      html+=`<li class="vgh ${sg===g?'cur':''}"><span class="gname">${gName(sg)}</span> <span class="qs">· ${rel}</span></li>`;
      for(const x of ses){ const cls=(x.code===code?'me':sg===g?'g6':'');
        html+=`<li class="${cls}"><span class="c">${x.start?'▸ ':''}${x.code}<span class="ty">${x.type==='R'?'Readiness':x.type==='S'?'Supporting':x.type==='NT'||x.type==='U'?'Not tested':''}</span></span><span class="t">${esc(x.text)}</span></li>`; }
      const les=ladderLessonsHtml(ses.map(x=>x.code));
      if(les) html+=`<li class="vles">${les}</li>`;
    }
    html+='</ol>';
  }
  return html+'</div>';
}
document.addEventListener('click',e=>{ const b=e.target.closest('.vles button.lk'); if(b) openLesson(b.dataset.id); });
'''
UNIT = 'grade' if tool == 'eureka' else 'course'
js = js.replace('UNIT_WORD', "'" + UNIT + "'")
s = s.replace('</script>', js + '</script>', 1)
# help text
if tool == 'carnegie':
    m = re.search(r"\{id:'vertical',title:'Vertical view',sub:'Follow a standard across courses',(.*?)\n \{id:", s, re.S)
    if m:
        new = ("{id:'vertical',title:'Across grades',sub:'See a standard before and after this course',who:'Teachers · coordinators · vertical teams · PLCs',\n"
               "  why:'See how one idea grows from Grade 3 through Algebra I: the related standards in each grade and the lessons that teach them, without leaving your course.',\n"
               "  steps:[`Open a standard in ${T('By standard')} and open <b>Across grades</b>.`,\n"
               "   `Each grade lists its related standards from the same lead4ward scaffold cluster, then the lessons that teach them, with their dots. Your grade is highlighted.`,\n"
               "   `Click <b>TIG ↗</b> to open any lesson in a new tab, for example a Grade 7 lesson to plan an extension, while this page stays where it is.`,\n"
               "   `Grades 3–5 link to the Eureka lookup tool. To work in another course, change the menu at the top.`],\n"
               "  try:[['std','Open By standard']]},\n {id:")
        s = s[:m.start()] + new + s[m.end():]
    else: fails.append('vertical help guide')
else:
    rep("Check <b>Vertical alignment</b> for what students learned in earlier grades", "Check <b>Across grades</b> for the standards and lessons in earlier and later grades")
    s = s.replace("<b>Vertical alignment and vocabulary:</b>", "<b>Across grades and vocabulary:</b>")
css = '''
  /* ladder: Across grades */
  ol.ladder li.vgh{display:block;margin:14px 0 2px;padding:6px 10px;background:var(--paper-2,#f2f4f7);border-radius:6px;font-weight:700}
  ol.ladder li.vgh.cur{background:var(--teal-50,#e6f4f3)}
  ol.ladder li.vles{display:block;padding:4px 0 8px 12px}
  ol.ladder li.vles li{display:list-item;grid-template-columns:none;gap:0;padding:2px 0;border:0;margin:0;background:none;font-size:13.5px}
  ol.ladder li.vles a.tig{display:inline-block}
  .vlc{margin:4px 0 6px}
  .vlh{margin:0 0 2px;font-size:13px;color:var(--ink-2,#5b6577);font-weight:600}
  ul.vll{margin:0;padding-left:4px;list-style:none;font-size:13.5px}
  ul.vll li{margin:2px 0}
  ul.vll i.dot{margin-right:6px}
  ul.vll .lk,.va ul.vll .lt{text-align:left;font-size:13.5px}
  ul.vll a.tig{margin-left:6px}
  details.vlmore summary{cursor:pointer;font-size:13px;color:var(--ink-2,#5b6577);margin:2px 0 0 4px}
</style>'''
s = s.replace('</style>', css, 1)
open(f, 'w').write(s)
print('ladder', f, f'replaced {n} detail call(s);', 'missing ' + str(fails) if fails else 'ok')
