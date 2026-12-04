"""Mark a coordinator tool as internal: a strip above the header and 'Internal ·' in the browser tab title.
usage: python3 internal_label.py index.html   (safe to run twice)"""
import sys, re
f=sys.argv[1]; s=open(f).read()
if 'id="internalBar"' in s: print('internal label already in', f); sys.exit()
bar=('<div id="internalBar" role="note"><b>Internal · Mathematics Department</b>'
     '<span>Coordinator version with district data. Not for campus distribution.</span></div>\n')
assert s.count('\n<header>')==1
s=s.replace('\n<header>','\n'+bar+'<header>',1)
css=('<style id="internal-css">#internalBar{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;background:#1f2a44;color:#fff;'
     'padding:7px 24px;font-size:13.5px;letter-spacing:.01em}#internalBar b{text-transform:uppercase;letter-spacing:.08em;font-size:12.5px;'
     'background:#f2b705;color:#1f2a44;border-radius:4px;padding:2px 8px}#internalBar span{opacity:.9}'
     '@media print{#internalBar{background:none;color:#000;border-bottom:1px solid #000}}</style>')
s=s.replace('</head>',css+'</head>',1)
s=re.sub(r'<title>(?!Internal)',"<title>Internal · ",s,count=1)
n=s.count('document.title=COURSE.title')
s=s.replace('document.title=COURSE.title',"document.title='Internal · '+COURSE.title")
open(f,'w').write(s); print('internal label added to',f,'title hooks',n)
