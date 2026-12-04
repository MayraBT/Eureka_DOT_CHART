"""Add district SMC results to the coordinator tools' By standard view (after STAAR performance).
usage: python3 smc_vis.py index.html smc_data.json   (re-runnable: replaces its own block)"""
import sys, json, re
f, data = sys.argv[1], json.load(open(sys.argv[2]))
s = open(f).read()
A, B = '/* smc-vis */', '/* /smc-vis */'
s = re.sub(re.escape(A)+r'.*?'+re.escape(B), '', s, flags=re.S)
s = re.sub(r'<style id="smc-css">.*?</style>', '', s, flags=re.S)
hook = 'html+=renderPerf(code);'
if 'html+=renderPerf(code);html+=renderSMC(code);' not in s:
    assert hook in s, 'no renderPerf hook'
    s = s.replace(hook, 'html+=renderPerf(code);html+=renderSMC(code);', 1)
js = A + '''
const SMC=''' + json.dumps(data, ensure_ascii=False, separators=(',',':')) + ''';
function smcFrac(t){ return esc(t).replace(/(^|[^\\w.\\/])(\\d+)\\/(\\d+)(?![\\w\\/])/g,'$1<span class="sfr"><span>$2</span><span>$3</span></span>'); }
function renderSMC(code){
  const A=(SMC[COURSE.key]||[]); if(!A.length) return '';
  const TN={MC:'Multiple choice',MR:'Multiselect',IC:'Inline choice',GM:'Graphing',GF:'Graphing',HS:'Hot spot',XCR:'Equation editor',DD:'Drag and drop',TE:'Text entry',MTG:'Match table grid'};
  let h=`<div class="perf smc"><h4>District SMC results · ${esc(COURSE.name)}</h4><p class="note">Standard Mastery Check, Dallas ISD, district level (SchoolCity item analysis). Percent of students correct, and the most-chosen wrong answers with their likely reasons. The items themselves are in the annotated PDF (district sign-in).</p>`;
  for(const a of A){
    const its=a.items.filter(i=>i.teks.includes(code));
    h+=`<p class="smch"><b>${a.adm}</b> · ${esc(a.label)} · ${a.meta.n.toLocaleString()} students · ${a.meta.pts}% of points earned · <a href="${a.pdf}" target="_blank" rel="noopener">Annotated ${a.adm} ↗</a></p>`;
    if(!its.length){ h+=`<p class="notested">${a.adm} did not assess ${code}.</p>`; continue; }
    for(const i of its){
      const p=i.pct;
      h+=`<div class="item"><div class="head"><b>Item ${i.n}</b><span class="meta">${TN[i.type]||i.type||''}${i.teks.length>1?' · '+i.teks.join(', '):''}</span>`+
        (p==null?`<span class="meta">not scored</span>`:`<div class="bar"><i style="width:${p}%"></i></div><span class="${pctClass(p)}">${p}%</span><span class="meta">correct${i.note?' ('+esc(i.note)+')':''}</span>`)+`</div>`+
        (i.other?`<div class="meta smco">${esc(i.other[0])} took the same item: ${i.other[1]}% correct</div>`:'')+
        (i.wrong.length?`<ul class="smcw">${i.wrong.map(w=>`<li><span class="pc">${w.pct}%</span> ${smcFrac(w.why)}</li>`).join('')}</ul>`:'')+`</div>`;
    }
  }
  return h+'</div>';
}
''' + B
s = s.replace('</script>', js + '</script>', 1) if False else s
# put the block right before the renderDetail function so it shares scope
i = s.index('function renderDetail(code){')
s = s[:i] + js + '\n' + s[i:]
css = '<style id="smc-css">.smch{margin:10px 0 4px;font-size:14px}.smch a{color:var(--navy,#1f3a5f)}.smcw{margin:4px 0 0;padding-left:18px;font-size:13.5px}.smcw li{margin:2px 0}.smcw .pc{display:inline-block;min-width:52px;font-weight:600;color:#b4231a}.smco{margin-top:4px}.smc .sfr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;font-size:.85em}.smc .sfr span:first-child{border-bottom:1.3px solid currentColor;padding:0 2px}</style>'
s = s.replace('</head>', css + '</head>', 1)
open(f, 'w').write(s)
print('smc_vis', f, {k: sum(len(a['items']) for a in v) for k, v in data.items()})
