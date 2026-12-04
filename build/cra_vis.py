"""Teaching moves, CRA: a drawn diagram for the Representational step, a worked example for the Abstract step,
and a printable student template, for each standard that has content in cra/cra_<grade>.js.

usage: python3 cra_vis.py index.html g3 [g6 ...]   (edits in place; safe to run twice; run on a build without an
       older cra-vis block)

Diagrams are drawn in code (SVG) from the reusable types in cra/cra_lib.js, so they carry no publisher or vendor
content. Each one names the lesson that teaches the standard. Fractions are always stacked.
"""
import sys, os
f, grades = sys.argv[1], sys.argv[2:]
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cra')
s = open(f).read()
MARK = '/* cra-vis v2 */'
if MARK in s: print('cra_vis', f, 'already'); sys.exit()
if '/* cra-vis */' in s: print('cra_vis', f, 'has the old pilot block: rebuild from a clean file'); sys.exit(1)
fails = []
old = '<p class="crlook"><b>Look for on a walk:</b> ${esc(m.cra.look)}</p>'
if old not in s: fails.append('crlook')
s = s.replace(old, '${craVis(m.code)}' + old, 1)
js = MARK + '\nconst CRA_VIS={},CRA_VOC={};\n' + open(os.path.join(D, 'cra_lib.js')).read() + '\n' + \
     ''.join(open(os.path.join(D, f'cra_{g}.js')).read() + '\n' + (open(os.path.join(D, f'voc_{g}.js')).read() + '\n' if os.path.exists(os.path.join(D, f'voc_{g}.js')) else '') for g in grades) + open(os.path.join(D, 'cra_engine.js')).read()
s = s.replace('</script>', js + '</script>', 1)
css = '''
  /* CRA diagrams (cra-vis) */
  .cravis{display:grid;grid-template-columns:3fr 2fr;gap:0;border:1px solid var(--line);border-top:0;border-radius:0 0 10px 10px;margin-top:-1px;background:#fff}
  .cravis>*{padding:12px 14px;margin:0;min-width:0}
  .cravis>*+*{border-left:1px solid var(--line)}
  .crh{display:block;font-size:13px;color:var(--teal-deep);margin-bottom:6px;letter-spacing:.02em}
  .crh span{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:5px;background:var(--teal-tint);margin-right:6px;font-size:13px}
  .crfig svg{display:block;margin:0 0 6px}
  .crfig .duo{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start}
  .crfig .duo svg{margin:0}
  .crfig figcaption{font-size:13.5px;color:var(--ink-2,#5b6577);margin-top:6px}
  .crles .lk{font:inherit;font-size:13.5px;padding:0;border:0;background:none;color:var(--navy,#1f3a5f);text-decoration:underline;cursor:pointer;display:inline;text-align:left}
  .crwork p{margin:0 0 8px;font-size:14.5px}
  .crwork .weq{font-size:19px;margin:6px 0 4px}
  .sfr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 1px;font-size:.9em}
  .sfr span:first-child{border-bottom:1.5px solid currentColor;padding:0 2px}
  .tplbtn{margin-top:4px;font:inherit;font-size:14px;border:1.5px solid var(--navy,#1f3a5f);color:var(--navy,#1f3a5f);background:#fff;border-radius:8px;padding:6px 12px;cursor:pointer}
  .tplrow{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}.tplrow .tplbtn{margin-top:0}.tplbtn.ex{border-style:dashed}.tplbtn.an{background:var(--teal-tint,#e6f3f3);border-color:var(--teal-deep,#0f6466);color:var(--teal-deep,#0f6466)}
  .cra:has(+ .cravis){border-radius:10px 10px 0 0}
  @media (max-width:820px){.cravis{grid-template-columns:1fr}.cravis>*+*{border-left:0;border-top:1px solid var(--line)}}
  @media print{.tplbtn{display:none}.cravis{grid-template-columns:3fr 2fr!important;break-inside:avoid}}
</style>'''
s = s.replace('</style>', css, 1)
# How to use: describe the diagram, worked example and student template
HELPS = [
 # Carnegie: Quick tour line
 ("what concrete–representational–abstract looks like, assessing",
  "what concrete–representational–abstract looks like (with a drawn diagram, a worked example, and a printable student template with an exemplar, an anchor chart, and an anchor chart), assessing"),
 # Carnegie: Teaching moves topic
 ("<b>Concrete → Representational → Abstract</b>: possible tools and models for each stage, and what connected student work can look like.`,",
  "<b>Concrete → Representational → Abstract</b>: possible tools and models for each stage, and what connected student work can look like.`,\n"
  "   `Under CRA, a drawn diagram shows the representational step and a worked example shows the abstract step. The caption names the lesson that teaches the standard. <b>Print student template</b> makes a one-page sheet where students draw their own model and write the equation. <b>Print exemplar</b> shows one possible completed page. <b>Print anchor chart</b> makes a one-page classroom poster with the model, steps, an example and sentence stems, a model to build the chart with students.`,"),
 # Carnegie: CRA topic
 ("soon:'For CRA ideas for one standard (tools, models, and how student work connects them), open the standard in '+T('Teaching moves')+'. Those ideas are suggestions only, not a complete list.',",
  "soon:'For CRA ideas for one standard, open the standard in '+T('Teaching moves')+': tools and models for each stage, a drawn diagram, a worked example, a printable student template and an anchor chart. Those ideas are suggestions only, not a complete list.',"),
 # Eureka: Quick tour line
 ("concrete–representational–abstract models, tiered probing questions and student sentence stems.`",
  "concrete–representational–abstract models with a drawn diagram, a worked example and a printable student template with an exemplar, an anchor chart, tiered probing questions and student sentence stems.`"),
 # Eureka: Teaching moves topic
 ("`Start with <b>Look-fors at a glance</b>, then read the misconceptions, CRA models, tiered questions and sentence stems.`,",
  "`Start with <b>Look-fors at a glance</b>, then read the misconceptions, CRA models, tiered questions and sentence stems.`,\n"
  "   `Under CRA, a drawn diagram shows the representational step and a worked example shows the abstract step. The caption names the lesson that teaches the standard. <b>Print student template</b> makes a one-page sheet where students draw their own model and write the equation. <b>Print exemplar</b> shows one possible completed page. <b>Print anchor chart</b> makes a one-page classroom poster with the model, steps, an example and sentence stems, a model to build the chart with students.`,"),
]
hits = 0
for a, b in HELPS:
    if a in s: s = s.replace(a, b, 1); hits += 1
print('cra_vis help lines updated:', hits)
open(f, 'w').write(s)
print('cra_vis', f, grades, 'missing ' + str(fails) if fails else 'ok')
