"""Eureka tools: Spanish version of the teacher probing questions (Assessing and Advancing, Tiers 1-3) in Teaching moves.

usage: python3 es/eureka_pq_es.py index.html   (edits in place; safe to run twice; run after eureka_es.py)

Translations: es/pq_es.json (English question -> Spanish question, 2,883 questions; teacher speaking to a student, tú).
Each question shows its Spanish version under it. Tier 3 support moves stay in English (they are for the teacher).
"""
import sys, json, os
f = sys.argv[1]; s = open(f).read()
MARK = '/* eureka-pq-es */'
if MARK in s: print('eureka_pq_es', f, 'already'); sys.exit()
ES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pq_es.json'), encoding='utf-8'))
fails = []
def rep(old, new):
    global s
    if old not in s: fails.append(old[:60]); return
    s = s.replace(old, new, 1)
rep('<span class="n">3</span>Teacher probing questions</h4>',
    '<span class="n">3</span>Teacher probing questions · English and Spanish</h4>')
rep('<td data-h="Assessing">${li(q.assess)}</td><td data-h="Advancing">${li(q.advance)}</td>',
    '<td data-h="Assessing">${liEs(q.assess)}</td><td data-h="Advancing">${liEs(q.advance)}</td>')
s = s.replace('the Spanish sentence stems were translated for this tool.', 'the Spanish probing questions and sentence stems were translated for this tool.')
s = s.replace('</script>', MARK + '\nconst ES_PQ=' + json.dumps(ES, ensure_ascii=False, separators=(',', ':')) +
              ";\nconst liEs=a=>'<ul>'+a.map(x=>`<li>${esc(x)}${ES_PQ[x]?`<span class=\"es\" lang=\"es\">${esc(ES_PQ[x])}</span>`:''}</li>`).join('')+'</ul>';\n</script>", 1)
css = '''
  /* Spanish probing questions */
  table.pq li .es{display:block;color:var(--ink-2,#5b6577);font-style:italic;margin-top:2px}
</style>'''
s = s.replace('</style>', css, 1)
open(f, 'w').write(s)
print('eureka_pq_es', f, 'missing ' + str(fails) if fails else 'ok', '|', len(ES), 'questions')
