"""Build smc_data.json from the annotated SMC text files. usage: python3 make_smc_data.py <dir with g3.txt ...>"""
import json, re, subprocess, sys, os
D=sys.argv[1]
FORMS={  # form file -> (admin, pdf id, courses {course key: pct key})
 'g3':('SMC1','1ccaUeGjmm4HdSyn-RUNlMZCCRlj98J3H',{'g3':'all'}),
 'g4':('SMC1','1YUNtmpPpdAPlx9-615iSYc6QJyCmnuuq',{'g4':'all'}),
 'g5':('SMC1','1z2yO0pFimHGxsx7T4olne6xvT9sDiCNW',{'g5':'all'}),
 'g6':('SMC1','1Auzj_3ItU84jE0etJm92pjkagSoE9GhZ',{'g6':'all'}),
 'g78':('SMC1','1pjywH02i-da-yxD7m3M8zt1nvG2-eGtV',{'a7':'7A','g8':'G8'}),
 'a1':('SMC1','1lBjOng3fZbwtGIw7kPzEOwwc8XFCDY0L',{'a1ms':'all','a1hs':'all','a1hsadv':'all'}),
}
OUT={}
for f,(adm,pdf,courses) in FORMS.items():
    txt=open(os.path.join(D,f+'.txt')).read()
    items=json.loads(subprocess.run(['python3',os.path.join(os.path.dirname(__file__),'parse_smc.py'),os.path.join(D,f+'.txt')],capture_output=True,text=True,check=True).stdout)
    meta={}
    if f=='g78':
        for k,lab in (('7A','7th Advanced'),('G8','Grade 8')):
            m=re.search(lab+r':\s*([\d,]+) students,\s*([\d.]+)% participation,\s*([\d.]+)% of points',txt)
            meta[k]={'n':int(m.group(1).replace(',','')),'part':float(m.group(2)),'pts':float(m.group(3))}
    else:
        m=re.search(r'([\d,]+) (?:students|tested),\s*([\d.]+)% participation,\s*([\d.]+)% of points',txt)
        meta['all']={'n':int(m.group(1).replace(',','')),'part':float(m.group(2)),'pts':float(m.group(3))}
    for c,k in courses.items():
        its=[]
        for it in items:
            if it['pct'] is None: pct=None
            else: pct=it['pct'].get(k)
            other=None
            if f=='g78' and it['pct']: other={'7A':('Grade 8',it['pct']['G8']),'G8':('7th Advanced',it['pct']['7A'])}[k]
            wr=[]
            for w in it['wrong']:
                v=w['pct'][k] if isinstance(w['pct'],dict) else w['pct']
                wr.append({'pct':v,'why':w['why']})
            wr.sort(key=lambda w:-w['pct'])
            its.append({'n':it['n'],'teks':it['teks'],'type':it['type'],'pct':pct,'note':it['note'],'other':other,'wrong':wr[:3]})
        OUT.setdefault(c,[]).append({'adm':adm,'label':'Q1 SMC 2026-27','when':'early October 2026','pdf':'https://drive.google.com/file/d/'+pdf+'/view','meta':meta[k],'items':its})
json.dump(OUT,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'smc_data.json'),'w'),ensure_ascii=False,indent=0)
print({c:sum(len(a['items']) for a in v) for c,v in OUT.items()})
