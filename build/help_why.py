"""Help guide opening line: plain wording for both Eureka tools (re-apply after a rebuild; safe to run twice).
usage: python3 help_why.py index.html coord|teacher"""
import sys, re
f, aud = sys.argv[1], sys.argv[2]; s = open(f).read()
new = ("This tool lists every Eureka Math TEKS Edition lesson with the TEKS it addresses" +
       (", taken from the Dallas ISD 2026-27 weekly IPCs" if aud == 'coord' else '') +
       ". Choose a grade (Kindergarten through Grade 5) at the top and a view on the left. It opens on the Calendar. "
       "Click any TEKS chip or lesson title to jump to it in another view.")
s2, n = re.subn(r"why:'Eureka Math TEKS Edition has no lesson-by-TEKS chart, so this tool builds one from [^']*?jump between views\.'", "why:'" + new + "'", s)
open(f, 'w').write(s2); print('help_why', f, 'replaced' if n else ('already' if new in s else 'NOT FOUND'))
