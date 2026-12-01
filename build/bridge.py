"""Bridge the Carnegie (Grades 6+) and Eureka (K-5) TEKS Lookup tools, and show prior grades in Vertical alignment.

usage: python3 bridge.py index.html carnegie|eureka coord|teacher   (edits in place; safe to run twice)

- Next to a code from the other tool's grades (Carnegie: K-5; Eureka: 6 and up) in Vertical alignment and in
  Teaching moves' Builds on / Leads to line, a small "Eureka ↗" or "Carnegie ↗" link opens that standard in
  the other tool, in a new tab. Coordinator links to coordinator, teacher to teacher. The code itself stays
  a label, so the page you are on never changes.
- Carnegie Vertical alignment for Grades 6-8 starts at Grade 3 again (it had been shortened to two grades
  below); high school courses are unchanged.
"""
import sys

f, tool, aud = sys.argv[1], sys.argv[2], sys.argv[3]
MARK = '/* bridge */'
s = open(f).read()
if MARK in s:
    print('bridge', f, 'already'); sys.exit()
fails = []
if tool == 'carnegie':
    old = "lo=g==='6'?5:hs?6:gr0-2"
    if old in s: s = s.replace(old, "lo=hs?6:3", 1)
    else: fails.append(old)
URL = {('carnegie', 'coord'): 'https://mayrabt.github.io/Eureka_DOT_CHART/',
       ('carnegie', 'teacher'): 'https://mayrabt.github.io/Eureka_Teacher/',
       ('eureka', 'coord'): 'https://mayrabt.github.io/Carnegie_DOT_CHART/',
       ('eureka', 'teacher'): 'https://mayrabt.github.io/Carnegie_Teacher/'}[(tool, aud)]
if tool == 'carnegie':
    other, test, course = 'Eureka', r"/^(K|[1-5])\.\d+[A-Z]$/", "c=>'g'+c.split('.')[0].toLowerCase()"
else:
    other, test, course = 'Carnegie', r"/^([6-8]|A)\.\d+[A-Z]$/", "c=>({'6':'g6','7':'g6','8':'g8','A':'a1ms'})[c.split('.')[0]]"
js = f'''<script>{MARK}
(function(){{
  const URL='{URL}', NAME='{other}', isOther=c=>{test}.test(c), courseOf={course};
  const link=c=>{{ const a=document.createElement('a'); a.className='xtool'; a.href=URL+'#'+courseOf(c)+'/'+c; a.target='_blank'; a.rel='noopener';
    a.textContent=NAME+' lookup tool ↗'; a.title='Open '+c+' in the '+NAME+' TEKS Lookup (new tab)'; a.addEventListener('click',e=>e.stopPropagation()); return a; }};
  function run(root){{
    /* Builds on / Leads to chips (Vertical alignment summary, Teaching moves line) */
    root.querySelectorAll('.va .sum span.mk, .mvvert span.mk').forEach(el=>{{ const c=el.textContent.trim(); if(el.dataset.x||!isOther(c)) return; el.dataset.x=1; el.after(link(c)); }});
    /* ladder rows */
    root.querySelectorAll('.va .ladder li .c').forEach(el=>{{ if(el.dataset.x) return; el.dataset.x=1;
      const t=[...el.childNodes].map(n=>n.nodeType===3?n.textContent:(n.classList&&(n.classList.contains('gr')||n.classList.contains('ty'))?'':n.textContent)).join('').replace('▸','').trim();
      if(isOther(t)){{ const ty=el.querySelector('.ty'); const a=link(t); const tt=el.parentElement&&el.parentElement.querySelector('.t'); if(tt){{ tt.append(' ',a); }} else {{ a.classList.add('inl'); ty?ty.before(a):el.appendChild(a); }} }} }});
  }}
  let q=false; const go=()=>{{ if(q) return; q=true; requestAnimationFrame(()=>{{ q=false; ['detail','mvDetail'].forEach(id=>{{ const el=document.getElementById(id); if(el) run(el); }}); }}); }};
  ['detail','mvDetail'].forEach(id=>{{ const el=document.getElementById(id); if(el) new MutationObserver(go).observe(el,{{childList:true,subtree:true}}); }});
  go();
}})();
</script>
'''
css = '''
  /* bridge to the other TEKS Lookup */
  a.xtool{display:inline-block;margin:0 6px 0 3px;padding:0 6px;border:1px solid var(--line,#d5dbe5);border-radius:10px;font-size:11.5px;line-height:18px;color:var(--navy,#1f3a5f);text-decoration:none;white-space:nowrap;vertical-align:middle}
  a.xtool:hover{background:var(--paper-2,#eef1f5)}
  a.xtool.inl{margin:2px 0 0 0;display:block;width:max-content;max-width:100%;white-space:normal;box-sizing:border-box}
</style>'''
s = s.replace('</style>', css, 1)
i = s.rfind('</body>')
if i < 0: fails.append('</body>')
else: s = s[:i] + js + s[i:]
open(f, 'w').write(s)
print('bridge', f, 'missing ' + str(fails) if fails else 'ok')
