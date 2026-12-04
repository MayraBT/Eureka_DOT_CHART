"""Parse the department's annotated SMC PDFs (pdftotext -layout) into per-item results.
usage: python3 parse_smc.py <txt> <form-key>   -> prints JSON {items:[...], meta}"""
import re, sys, json
t=open(sys.argv[1]).read()
blocks=re.split(r'\n\s*Item #:\s*', t)[1:]
TYPES={int(m.group(1)):m.group(2) for m in re.finditer(r'^\s+(\d+)\s+No Standard Selected\s+([A-Z]+)\s',t,re.M)}
items=[]
PCT=r'(\d+(?:\.\d+)?)%'
for b in blocks:
    head=b.split('\n',3)
    n=int(re.match(r'(\d+)',b).group(1))
    m=re.search(r'ID:\s*\d+\s+((?:\d+|[A-Z]\d?)\.\d+[A-Z](?:\s*,\s*(?:\d+|[A-Z])\.\d+[A-Z])*)\s*\(([RS])\)',head[0])
    teks=[x.strip() for x in m.group(1).split(',')] if m else []
    rs=m.group(2) if m else None
    l2=head[1]
    two=re.search(r'7A\s+'+PCT+r'\s+G8\s+'+PCT,l2)
    if two: pct={'7A':float(two.group(1)),'G8':float(two.group(2))}
    else:
        p=re.search(PCT+r'\s+correct',l2); pct={'all':float(p.group(1))} if p else None
    note=None
    mm=re.search(r'correct\s*\((.*?)\)',l2)
    if mm: note=mm.group(1)
    body=b.split('Taught before the SMC')[0].split('\n     7th Adv ')[0].split('\n     Before:')[0]
    lines=body.split('\n')
    wrong=[]; last_letter=None
    for i,ln in enumerate(lines[2:],2):
        lm=re.match(r'^\s{0,12}(?:\d\s+)?([A-F])\s{2,}',ln) or re.match(r'^\s{0,12}([1-6])\s+\S',ln)
        if lm: last_letter=lm.group(1)
        if '←' in ln:
            pre,why=ln.split('←',1)
            ps=re.findall(PCT,pre)
            if not ps: continue
            if two and len(ps)>=2: val={'7A':float(ps[-2]),'G8':float(ps[-1])}
            else: val=float(ps[-1])
            why=re.split(r'\s{3,}',why.strip())[0].strip()
            if why: wrong.append({'pct':val,'why':why})
    items.append({'n':n,'type':TYPES.get(n),'teks':teks,'rs':rs,'pct':pct,'note':note,'wrong':wrong})
print(json.dumps(items,ensure_ascii=False))
