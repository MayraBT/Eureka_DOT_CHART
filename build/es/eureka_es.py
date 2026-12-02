"""Eureka tools: Spanish student sentence stems in Teaching moves, beside the English.

usage: python3 es/eureka_es.py index.html   (edits in place; safe to run twice)

Translations: es/stems_es.json (English stem -> Spanish stem, 1,079 stems). Each stem shows its Spanish
version under it; "Copy sentence stems" copies English and Spanish. Eureka only (Carnegie tools unchanged).
"""
import sys, json, os
f = sys.argv[1]; s = open(f).read()
MARK = '/* eureka-es */'
if MARK in s: print('eureka_es', f, 'already'); sys.exit()
ES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stems_es.json'), encoding='utf-8'))
fails = []
def rep(old, new):
    global s
    if old not in s: fails.append(old[:60]); return
    s = s.replace(old, new, 1)
rep('<span class="n">4</span>Student sentence stems</h4>',
    '<span class="n">4</span>Student sentence stems · English and Spanish</h4>')
rep("<ol class=\"stems\">${m.stems.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>",
    "<ol class=\"stems\">${m.stems.map(x=>`<li>${esc(x)}${ES_ST[x]?`<span class=\"es\" lang=\"es\">${esc(ES_ST[x])}</span>`:''}</li>`).join('')}</ol>")
rep("const txt=m.stems.join('\\n');",
    "const txt=m.stems.map(x=>ES_ST[x]?x+'\\n'+ES_ST[x]:x).join('\\n\\n');")
s = s.replace('Teaching moves are general best-practice look-fors written for this tool.', 'Teaching moves are general best-practice look-fors written for this tool; the Spanish sentence stems were translated for this tool.')
s = s.replace('</script>', MARK + '\nconst ES_ST=' + json.dumps(ES, ensure_ascii=False, separators=(',', ':')) + ';\n</script>', 1)
css = '''
  /* Spanish sentence stems */
  ol.stems li .es{display:block;color:var(--ink-2,#5b6577);font-style:italic;margin-top:2px}
</style>'''
s = s.replace('</style>', css, 1)
open(f, 'w').write(s)
print('eureka_es', f, 'missing ' + str(fails) if fails else 'ok', '|', len(ES), 'stems')
