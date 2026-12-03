/* ---------- CRA diagram library: reusable diagram types drawn as SVG ----------
   Every diagram is built from these types with a standard's own numbers. Fractions are always stacked.
   A label can be a string/number or a fraction [n,d]. */
const DG=(()=>{
  const INK='#1c2330', TEAL='#0f7c78', GOLD='#c98a00', SH='#cfe9e7', SH2='#fde9b0', GR='#8a94a6', FONT='system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
  const svg=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" style="width:${w}px;max-width:100%;height:auto" role="img" font-family="${FONT}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const t=(x,y,s,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-size="${o.fs||15}" font-weight="${o.b?700:500}" fill="${o.c||INK}"${o.it?' font-style="italic"':''}>${s}</text>`;
  const frac=(x,y,n,d,o={})=>{ const fs=o.fs||15, w=Math.max(String(n).length,String(d).length)*fs*0.62+6, c=o.c||INK;
    return t(x,y-4,n,{fs,b:o.b,c})+`<line x1="${x-w/2}" x2="${x+w/2}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${o.b?1.8:1.3}"/>`+t(x,y+fs+1,d,{fs,b:o.b,c}); };
  /* label: y is the baseline for text; for a fraction, y is the middle (bar) */
  const lab=(x,y,v,o={})=> Array.isArray(v)?frac(x,y,v[0],v[1],o):t(x,y+5,v,o);
  const line=(x1,y1,x2,y2,o={})=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c||INK}" stroke-width="${o.w||2}"${o.dash?` stroke-dasharray="${o.dash}"`:''}/>`;
  const rect=(x,y,w,h,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.f||'#fff'}" stroke="${o.s||INK}" stroke-width="${o.w||1.8}"${o.r?` rx="${o.r}"`:''}/>`;
  const circ=(x,y,r,o={})=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f||'#fff'}" stroke="${o.s||INK}" stroke-width="${o.w||1.6}"/>`;
  const arrowHead=(x,y,dir,c=INK)=>{ const s=7; const p=dir==='r'?`${x},${y} ${x-s},${y-s/1.6} ${x-s},${y+s/1.6}`:dir==='l'?`${x},${y} ${x+s},${y-s/1.6} ${x+s},${y+s/1.6}`:dir==='u'?`${x},${y} ${x-s/1.6},${y+s} ${x+s/1.6},${y+s}`:`${x},${y} ${x-s/1.6},${y-s} ${x+s/1.6},${y-s}`; return `<polygon points="${p}" fill="${c}"/>`; };
  /* curly brace over (or under) a span */
  const brace=(x1,x2,y,up=true,c=INK)=>{ const h=up?-10:10, m=(x1+x2)/2; return `<path d="M${x1} ${y} q0 ${h} 10 ${h} L${m-8} ${y+h} q8 0 8 ${h} q0 ${-h} 8 ${-h} L${x2-10} ${y+h} q10 0 10 ${-h}" fill="none" stroke="${c}" stroke-width="1.6"/>`; };

  /* ---- number line: general ----
     o: {min,max,width, ticks:[v|{v,lab,major}], labels:'all'|'ends'|[...], points:[{v,lab,c,above}], jumps:[{from,to,lab,below}],
         arcs:true (arcs over each interval), mid:{v,lab} (halfway mark), unitLab, vertical:false} */
  function numberLine(o){
    const W=o.width||620, x0=50, x1=W-40, top=o.top||(o.jumps&&o.jumps.some(j=>!j.below)?(o.jumps.some(j=>!j.below&&Array.isArray(j.lab))?96:78):o.arcs?52:40), y=top;
    const X=v=>x0+(x1-x0)*(v-o.min)/(o.max-o.min);
    let g=line(x0-14,y,x1+14,y)+arrowHead(x1+20,y,'r')+arrowHead(x0-20,y,'l');
    const ticks=(o.ticks||[]).map(v=>typeof v==='object'&&!Array.isArray(v)?v:{v});
    ticks.forEach(k=>{ g+=line(X(k.v),y-(k.major?11:8),X(k.v),y+(k.major?11:8),{w:k.major?2.4:1.6});
      const hit=(o.points||[]).some(p=>p.lab===undefined&&Math.abs(p.v-k.v)<1e-9), c=hit?((o.points.find(p=>Math.abs(p.v-k.v)<1e-9).c)||TEAL):INK;
      if(k.lab!==undefined&&k.lab!==null){ if(hit) g+=`<rect x="${X(k.v)-14}" y="${y+12}" width="28" height="36" fill="#fff"/>`; g+=lab(X(k.v),y+(Array.isArray(k.lab)?28:26),k.lab,{fs:o.fs||14,b:k.major||hit,c}); } });
    if(o.arcs){ for(let i=0;i<ticks.length-1;i++){ const a=X(ticks[i].v),b=X(ticks[i+1].v); g+=`<path d="M${a} ${y-4} Q${(a+b)/2} ${y-30} ${b} ${y-4}" fill="none" stroke="${TEAL}" stroke-width="1.5"/>`; } }
    if(o.mid){ const m=X(o.mid.v); g+=line(m,y-22,m,y+22,{c:GOLD,w:2,dash:'5 4'})+t(m,y-28,o.mid.lab||'halfway',{fs:13,c:GOLD,b:true}); }
    (o.jumps||[]).forEach(j=>{ const a=X(j.from),b=X(j.to),dy=j.below?1:-1,h=Math.min(44,Math.abs(b-a)*0.45+16);
      g+=`<path d="M${a} ${y+dy*4} Q${(a+b)/2} ${y+dy*h*1.5} ${b} ${y+dy*4}" fill="none" stroke="${TEAL}" stroke-width="2"/>`+arrowHead(b,y+dy*4,j.below?'u':'d',TEAL);
      if(j.lab!==undefined) g+=lab((a+b)/2,y+dy*(h*0.78+(Array.isArray(j.lab)?26:12)),j.lab,{fs:13,c:TEAL,b:true}); });
    (o.points||[]).forEach(p=>{ const x=X(p.v); g+=circ(x,y,6.5,{f:p.c||TEAL,s:p.c||TEAL});
      if(p.lab!==undefined) g+=lab(x,p.above?y-22:y+(Array.isArray(p.lab)?30:28),p.lab,{fs:14,b:true,c:p.c||TEAL}); });
    const H=y+(o.jumps&&o.jumps.some(j=>j.below)?90:52);
    return {g,H,W};
  }
  const nl=o=>{ const r=numberLine(o); return svg(r.W,r.H,r.g); };
  /* several number lines stacked, same scale; each: numberLine options; o.align: value for a dashed alignment line */
  function stack(lines,o={}){
    const W=o.width||620, gap=o.gap||82; let g='', yoff=0, x0=50,x1=W-40;
    const parts=lines.map(L=>numberLine({...L,width:W,top:L.top||(L.title?46:34)}));
    let body='';
    parts.forEach((p,i)=>{ body+=`<g transform="translate(0 ${yoff})">${p.g}${lines[i].title?t(8,18,lines[i].title,{a:'start',fs:13,c:GR,b:true}):''}</g>`; yoff+=Math.max(gap,p.H-6); });
    if(o.align!==undefined){ const L0=lines[0], x=x0+(x1-x0)*(o.align-L0.min)/(L0.max-L0.min); g+=line(x,20,x,yoff-36,{c:TEAL,w:2,dash:'6 5'}); }
    return svg(W,yoff+4,g+body);
  }
  /* ---- tape / strip diagrams ----
     bars:[{name, parts:[{w,lab,f,inLab}], total, unit}] ; parts widths in units; o.scale px per unit; brackets:[{bar,from,to,lab,below}] */
  function tape(bars,o={}){
    const W=o.width||620, x0=o.x0||90, scale=o.scale||((W-x0-30)/Math.max(...bars.map(b=>b.parts.reduce((s,p)=>s+p.w,0)))), bh=o.bh||40;
    let y=o.top||(bars[0].total!==undefined?(Array.isArray(bars[0].total)?66:52):16), g='';
    bars.forEach((b,bi)=>{ let x=x0;
      if(b.name) g+=t(x0-12,y+bh/2+5,b.name,{a:'end',fs:14,b:true});
      const tw=b.parts.reduce((s,p)=>s+p.w,0)*scale;
      if(b.total!==undefined){ g+=brace(x0,x0+tw,y-4,true)+lab(x0+tw/2,y-(Array.isArray(b.total)?44:36),b.total,{fs:14,b:true}); }
      b.parts.forEach(p=>{ const w=p.w*scale; g+=rect(x,y,w,bh,{f:p.f==='s'?SH:p.f==='g'?SH2:'#fff'});
        if(p.lab!==undefined) g+=lab(x+w/2,y+bh/2-(Array.isArray(p.lab)?0:0),p.lab,{fs:Array.isArray(p.lab)?13:14,b:!!p.b});
        x+=w; });
      (o.brackets||[]).filter(k=>k.bar===bi).forEach(k=>{ const a=x0+k.from*scale, c=x0+k.to*scale, yy=k.below?y+bh+4:y-4;
        g+=brace(a,c,yy,!k.below,TEAL)+lab((a+c)/2,k.below?yy+(Array.isArray(k.lab)?42:32):yy-(Array.isArray(k.lab)?42:34),k.lab,{fs:13,c:TEAL,b:true}); });
      y+=bh+(o.gap||(bars[bi+1]&&bars[bi+1].total!==undefined?70:o.brackets&&o.brackets.some(k=>k.bar===bi&&k.below)?64:22));
    });
    return svg(W,y+(o.pad||0),g);
  }
  /* ---- grid / array / area on grid ----
     o:{rows,cols,cell, rects:[{r,c,h,w,f,lab}], dots:true (array of dots instead of squares), split:{col|row,...}, top:[labels], left:[labels]} */
  function grid(o){
    const c=o.cell||28, x0=o.x0||60, y0=o.y0||((o.topLabs||[]).some(L=>Array.isArray(L.lab))?50:36), W=o.width||Math.max(x0+o.cols*c+40, 300), H=y0+o.rows*c+(o.bottom||34);
    let g='';
    (o.rects||[]).forEach(r=>{ g+=rect(x0+r.c*c,y0+r.r*c,r.w*c,r.h*c,{f:r.f==='g'?SH2:r.f==='n'?'#fff':r.f==='d'?'#8cc9c2':SH,s:'none',w:0}); });
    if(o.dots){ for(let i=0;i<o.rows;i++) for(let j=0;j<o.cols;j++) g+=circ(x0+j*c+c/2,y0+i*c+c/2,c*0.28,{f:TEAL,s:TEAL}); }
    else { for(let i=0;i<=o.rows;i++) g+=line(x0,y0+i*c,x0+o.cols*c,y0+i*c,{w:1,c:'#7a8496'}); for(let j=0;j<=o.cols;j++) g+=line(x0+j*c,y0,x0+j*c,y0+o.rows*c,{w:1,c:'#7a8496'}); }
    (o.outline||[{r:0,c:0,h:o.rows,w:o.cols}]).forEach(r=>{ g+=`<rect x="${x0+r.c*c}" y="${y0+r.r*c}" width="${r.w*c}" height="${r.h*c}" fill="none" stroke="${INK}" stroke-width="2.4"/>`; });
    (o.rects||[]).forEach(r=>{ if(r.lab!==undefined) g+=lab(x0+(r.c+r.w/2)*c,y0+(r.r+r.h/2)*c,r.lab,{fs:15,b:true}); if(r.edge) g+=`<rect x="${x0+r.c*c}" y="${y0+r.r*c}" width="${r.w*c}" height="${r.h*c}" fill="none" stroke="${TEAL}" stroke-width="2.6"/>`; });
    if(o.splitCol!==undefined) g+=line(x0+o.splitCol*c,y0-8,x0+o.splitCol*c,y0+o.rows*c+8,{c:GOLD,w:3,dash:'7 4'});
    if(o.splitRow!==undefined) g+=line(x0-8,y0+o.splitRow*c,x0+o.cols*c+8,y0+o.splitRow*c,{c:GOLD,w:3,dash:'7 4'});
    (o.topLabs||[]).forEach(L=>{ g+=Array.isArray(L.lab)?lab(x0+L.at*c,y0-22,L.lab,{fs:14,b:true}):t(x0+L.at*c,y0-10,L.lab,{fs:14,b:true}); });
    (o.leftLabs||[]).forEach(L=>{ g+=Array.isArray(L.lab)?lab(x0-18,y0+L.at*c,L.lab,{fs:14,b:true}):t(x0-12,y0+L.at*c+5,L.lab,{a:'end',fs:14,b:true}); });
    if(o.under) g+=t(x0+o.cols*c/2,y0+o.rows*c+24,o.under,{fs:14,c:GR});
    return svg(W,H,g);
  }
  /* ---- area model (no grid): widths in px proportional ---- */
  function area(o){
    const x0=o.x0||70, y0=o.y0||34, h=o.h||110, tot=o.cols.reduce((s,c)=>s+c.v,0), Wd=o.wd||460; let x=x0, g='';
    const rows=o.rows||[{v:o.side,lab:o.side}], H=rows.reduce((s,r)=>s+(r.h||h),0);
    let yy=y0; rows.forEach((r,ri)=>{ x=x0; o.cols.forEach((c,ci)=>{ const w=Wd*c.v/tot, rh=r.h||h; g+=rect(x,yy,w,rh,{f:(ri+ci)%2?SH2:SH});
        const cell=(o.cells||[])[ri*o.cols.length+ci]; if(cell) g+=t(x+w/2,yy+rh/2+5,cell,{fs:15,b:true});
        if(ri===0) g+=t(x+w/2,y0-10,c.lab,{fs:15,b:true}); x+=w; });
      g+=t(x0-12,yy+(r.h||h)/2+5,r.lab,{a:'end',fs:15,b:true}); yy+=r.h||h; });
    return svg(x0+Wd+40,y0+H+(o.bottom||16),g);
  }
  /* ---- equal groups: circles with dots ---- */
  function groups(o){
    const n=o.n, k=o.size, R=o.r||44, gap=o.gap||22, x0=o.x0||20, W=Math.max(x0*2+n*(2*R+gap)-gap, o.width||0); let g='';
    for(let i=0;i<n;i++){ const cx=x0+R+i*(2*R+gap), cy=R+14; g+=circ(cx,cy,R,{w:2});
      const dots=o.fill?(o.fill[i]??k):k; for(let j=0;j<dots;j++){ const a=(j/Math.max(k,1))*Math.PI*2-Math.PI/2, rr=k===1?0:R*0.52; g+=circ(cx+rr*Math.cos(a),cy+rr*Math.sin(a),6,{f:TEAL,s:TEAL}); }
      if(o.labs) g+=lab(cx,2*R+40,o.labs[i],{fs:14,b:true}); }
    return svg(W,2*R+(o.labs?60:30),g);
  }
  /* ---- table ---- */
  function table(o){
    const cw=o.cw||o.head.map(()=>o.colw||150), rh=o.rh||34, W=cw.reduce((a,b)=>a+b,0)+2, rows=o.rows||[], H=(rows.length+1)*rh+2+(o.title?26:0);
    let g='', y=o.title?26:1; if(o.title) g+=t(W/2,17,o.title,{fs:14,b:true});
    let x=1; o.head.forEach((h,i)=>{ g+=rect(x,y,cw[i],rh,{f:'#e6f4f3',w:1.4})+t(x+cw[i]/2,y+rh/2+5,h,{fs:14,b:true}); x+=cw[i]; });
    rows.forEach((r,ri)=>{ x=1; const yy=y+rh*(ri+1); r.forEach((cel,ci)=>{ g+=rect(x,yy,cw[ci],rh,{w:1.2,f:(o.hi&&o.hi.includes(ri))?SH2:'#fff'});
      if(cel!==''&&cel!==null&&cel!==undefined) g+=lab(x+cw[ci]/2,yy+rh/2-(Array.isArray(cel)?0:0),cel,{fs:Array.isArray(cel)?12:14}); x+=cw[ci]; }); });
    return svg(W,H,g);
  }
  /* ---- place value chart with disks ---- */
  function pv(o){
    const places=o.places, cw=o.cw||112, x0=4, hh=34, bh=o.bh||118, W=places.length*cw+8; let g='';
    places.forEach((p,i)=>{ const x=x0+i*cw, w2=p.name.split(' '); g+=rect(x,0,cw,hh,{f:'#e6f4f3',w:1.4})+(p.name.length>12&&w2.length>1?t(x+cw/2,14,w2[0],{fs:12,b:true})+t(x+cw/2,27,w2.slice(1).join(' '),{fs:12,b:true}):t(x+cw/2,21,p.name,{fs:12.5,b:true}))+rect(x,hh,cw,bh,{w:1.4});
      const n=p.n||0; for(let k=0;k<n;k++){ const col=k%3,row=Math.floor(k/3); const cx=x+cw/2+(col-1)*34, cy=hh+21+row*34; g+=circ(cx,cy,16,{f:SH,s:TEAL,w:1.4})+t(cx,cy+4,p.val,{fs:p.val.length>4?8.5:p.val.length>3?9.5:11,b:true}); }
      if(p.lab!==undefined) g+=t(x+cw/2,hh+bh+22,p.lab,{fs:14,b:true,c:TEAL}); });
    (o.arrows||[]).forEach(a=>{ const xa=x0+(a+1)*cw-cw*0.35, xb=x0+a*cw+cw*0.35, y=hh+bh+(o.arrowY||44); g+=`<path d="M${xa} ${y} Q${(xa+xb)/2} ${y+26} ${xb} ${y}" fill="none" stroke="${GOLD}" stroke-width="2"/>`+arrowHead(xb,y,'u',GOLD)+t((xa+xb)/2,y+38,'× 10',{fs:13,b:true,c:GOLD}); });
    return svg(W,hh+bh+(o.arrows?92:(places.some(p=>p.lab!==undefined)?34:8)),g);
  }
  /* ---- bar graph ---- */
  function bars(o){
    const x0=64, y0=24, ph=o.h||200, bw=o.bw||64, gap=o.gap||30, n=o.cats.length, W=x0+n*(bw+gap)+30, max=o.max, H=y0+ph+58; let g='';
    for(let v=0;v<=max;v+=o.step){ const y=y0+ph-ph*v/max; g+=line(x0,y,W-20,y,{w:1,c:'#c7ccd6'})+t(x0-10,y+5,v,{a:'end',fs:13}); }
    g+=line(x0,y0,x0,y0+ph)+line(x0,y0+ph,W-20,y0+ph);
    o.cats.forEach((c,i)=>{ const x=x0+gap/2+i*(bw+gap), h=ph*o.vals[i]/max; g+=rect(x,y0+ph-h,bw,h,{f:i===o.hi?SH2:SH,s:TEAL})+t(x+bw/2,y0+ph+20,c,{fs:13,b:true});
      if(o.showVals) g+=t(x+bw/2,y0+ph-h-6,o.vals[i],{fs:13,b:true,c:TEAL}); });
    if(o.ylab) g+=`<text x="16" y="${y0+ph/2}" transform="rotate(-90 16 ${y0+ph/2})" text-anchor="middle" font-size="13" fill="${GR}" font-weight="700">${o.ylab}</text>`;
    if(o.xlab) g+=t(x0+(W-x0)/2,H-6,o.xlab,{fs:13,c:GR,b:true});
    return svg(W,H,g);
  }
  /* ---- dot plot ---- */
  function dotplot(o){
    const r=numberLine({min:o.min,max:o.max,width:o.width||600,top:30+Math.max(...o.counts)*18,ticks:o.ticks});
    let g=r.g; const x0=50,x1=(o.width||600)-40, X=v=>x0+(x1-x0)*(v-o.min)/(o.max-o.min), y=30+Math.max(...o.counts)*18;
    o.vals.forEach((v,i)=>{ for(let k=0;k<o.counts[i];k++) g+=circ(X(v),y-16-k*18,6.5,{f:TEAL,s:TEAL}); });
    if(o.xlab) g+=t((x0+x1)/2,r.H+10,o.xlab,{fs:13,c:GR,b:true});
    return svg(o.width||600,r.H+(o.xlab?18:0),g);
  }
  /* ---- polygon with labeled sides ---- */
  function poly(o){
    const pts=o.pts, s=o.scale||40, ox=o.x0||40, oy=o.y0||30; const P=pts.map(p=>[ox+p[0]*s,oy+p[1]*s]);
    let g=`<polygon points="${P.map(p=>p.join(',')).join(' ')}" fill="${o.f||SH}" stroke="${INK}" stroke-width="2.4"/>`;
    (o.sides||[]).forEach((L,i)=>{ if(L===null||L===undefined) return; const a=P[i],b=P[(i+1)%P.length], mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2, cx=P.reduce((s,p)=>s+p[0],0)/P.length, cy=P.reduce((s,p)=>s+p[1],0)/P.length;
      const dx=mx-cx,dy=my-cy,len=Math.hypot(dx,dy)||1; g+=lab(mx+dx/len*(o.off||22),my+dy/len*(o.off||22),L,{fs:14,b:true,c:L==='?'||String(L).includes('?')?GOLD:INK}); });
    (o.angles||[]).forEach((L,i)=>{ if(!L) return; const cx=P.reduce((s,p)=>s+p[0],0)/P.length, cy=P.reduce((s,p)=>s+p[1],0)/P.length, dx=cx-P[i][0], dy=cy-P[i][1], d=Math.hypot(dx,dy)||1; g+=t(P[i][0]+dx/d*(o.aoff||40),P[i][1]+dy/d*(o.aoff||40)+5,L,{fs:14,b:true,c:TEAL}); });
    if(o.inner) g+=t(P.reduce((s,p)=>s+p[0],0)/P.length,P.reduce((s,p)=>s+p[1],0)/P.length+5,o.inner,{fs:15,b:true});
    (o.extra||[]).forEach(x=>{ g+=x(P); });
    const W=Math.max(...P.map(p=>p[0]))+(o.padR||60), H=Math.max(...P.map(p=>p[1]))+(o.padB||40);
    return svg(W,H,g);
  }
  /* ---- dot paper with polygons ---- */
  function dotPaper(o){
    const s=o.s||30, cols=o.cols, rows=o.rows, x0=20,y0=20; let g='';
    for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++) g+=circ(x0+j*s,y0+i*s,2.2,{f:'#9aa3b2',s:'#9aa3b2',w:0});
    (o.shapes||[]).forEach(sh=>{ g+=`<polygon points="${sh.pts.map(p=>(x0+p[0]*s)+','+(y0+p[1]*s)).join(' ')}" fill="${sh.f||SH}" fill-opacity="${sh.op||.75}" stroke="${sh.s||INK}" stroke-width="2.2"${sh.dash?' stroke-dasharray="6 4"':''}/>`;
      if(sh.lab) g+=t(x0+sh.lx*s,y0+sh.ly*s,sh.lab,{fs:13,b:true}); });
    (o.segs||[]).forEach(q=>{ g+=line(x0+q[0]*s,y0+q[1]*s,x0+q[2]*s,y0+q[3]*s,{c:q[4]||GOLD,w:2.4,dash:'6 4'}); });
    (o.texts||[]).forEach(q=>{ g+=t(x0+q[0]*s,y0+q[1]*s,q[2],{fs:14,b:true,c:q[3]||INK}); });
    return svg(x0*2+cols*s,y0*2+rows*s+(o.extra||0),g);
  }
  /* ---- coins and bills ---- */
  function money(o){
    let x=14, g=''; const R={q:22,d:15,n:19,p:16}, V={q:'25¢',d:'10¢',n:'5¢',p:'1¢'}, F={q:'#e3e6ea',d:'#e3e6ea',n:'#e3e6ea',p:'#f0d2b8'};
    (o.items||[]).forEach(it=>{ if(it[0]==='$'){ g+=rect(x,8,92,48,{f:'#dcefdc',s:'#3f7a3f',r:4})+t(x+46,38,it,{fs:17,b:true,c:'#2f5f2f'}); x+=104; }
      else { const r=R[it]; g+=circ(x+r,32,r,{f:F[it],s:'#6b7280',w:1.8})+t(x+r,37,V[it],{fs:r>18?13:11,b:true}); x+=2*r+12; } });
    return svg(Math.max(x+6,o.width||0),66,g);
  }
  /* ---- fact family triangle ---- */
  function tri(o){
    const g=`<polygon points="110,12 20,150 200,150" fill="${SH}" stroke="${INK}" stroke-width="2.2"/>`+line(50,104,170,104,{w:1.6})+line(110,104,110,150,{w:1.6})
      +t(110,80,o.top,{fs:20,b:true,c:o.top==='?'?GOLD:INK})+t(72,136,o.left,{fs:18,b:true,c:o.left==='?'?GOLD:INK})+t(148,136,o.right,{fs:18,b:true,c:o.right==='?'?GOLD:INK})
      +t(110,98,'×  ÷',{fs:11,c:GR});
    return svg(220,162,g);
  }
  /* ---- measuring cup / scale reading ---- */
  function beaker(o){
    const x0=70,y0=14,h=220,w=90, max=o.max, step=o.step, lv=o.level; let g='';
    g+=`<rect x="${x0}" y="${y0+h-h*lv/max}" width="${w}" height="${h*lv/max}" fill="#bfe3f5"/>`;
    g+=`<path d="M${x0} ${y0} L${x0} ${y0+h} L${x0+w} ${y0+h} L${x0+w} ${y0}" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
    for(let v=0;v<=max;v+=step){ const y=y0+h-h*v/max, major=v%(o.major||step*2)===0; g+=line(x0,y,x0+(major?26:14),y,{w:1.6}); if(major) g+=t(x0-8,y+5,v,{a:'end',fs:12}); }
    g+=line(x0+w+6,y0+h-h*lv/max,x0+w+30,y0+h-h*lv/max,{c:TEAL,w:2})+t(x0+w+36,y0+h-h*lv/max+5,o.read,{a:'start',fs:14,b:true,c:TEAL});
    g+=t(x0+w/2,y0+h+22,o.unit,{fs:13,c:GR,b:true});
    return svg(x0+w+150,y0+h+30,g);
  }
  /* ---- pairs of dots (even / odd) ---- */
  function pairs(o){
    let g=''; const s=30, x0=20; for(let i=0;i<o.n;i++){ const col=Math.floor(i/2), row=i%2; const odd=o.n%2&&i===o.n-1; g+=circ(x0+col*s+12,22+row*s,9,{f:odd?GOLD:TEAL,s:odd?GOLD:TEAL}); }
    if(o.lab) g+=t(x0+Math.ceil(o.n/2)*s+20,42,o.lab,{a:'start',fs:15,b:true});
    return svg(x0+Math.ceil(o.n/2)*s+(o.lab?340:30),74,g);
  }
  /* ---- simple 3-D solids for sorting tables ---- */
  const solid={
    cube:(x,y)=>`<g fill="${SH}" stroke="${INK}" stroke-width="1.6"><path d="M${x} ${y+12} h30 v30 h-30z"/><path d="M${x} ${y+12} l12 -12 h30 l-12 12z" fill="#e8f5f4"/><path d="M${x+30} ${y+12} l12 -12 v30 l-12 12z" fill="#a9d8d4"/></g>`,
    prism:(x,y)=>`<g fill="${SH}" stroke="${INK}" stroke-width="1.6"><path d="M${x} ${y+12} h44 v24 h-44z"/><path d="M${x} ${y+12} l12 -12 h44 l-12 12z" fill="#e8f5f4"/><path d="M${x+44} ${y+12} l12 -12 v24 l-12 12z" fill="#a9d8d4"/></g>`,
    tri:(x,y)=>`<g fill="${SH}" stroke="${INK}" stroke-width="1.6"><path d="M${x} ${y+40} l16 -32 l16 32z"/><path d="M${x+16} ${y+8} l26 -6 l16 32 l-26 6z" fill="#a9d8d4"/></g>`,
    cyl:(x,y)=>`<g fill="${SH}" stroke="${INK}" stroke-width="1.6"><path d="M${x} ${y+8} v28 a18 6 0 0 0 36 0 v-28"/><ellipse cx="${x+18}" cy="${y+8}" rx="18" ry="6" fill="#e8f5f4"/></g>`,
    cone:(x,y)=>`<g fill="${SH}" stroke="${INK}" stroke-width="1.6"><path d="M${x} ${y+36} L${x+18} ${y} L${x+36} ${y+36}"/><ellipse cx="${x+18}" cy="${y+36}" rx="18" ry="6"/></g>`,
    sphere:(x,y)=>`<g stroke="${INK}" stroke-width="1.6"><circle cx="${x+20}" cy="${y+22}" r="20" fill="${SH}"/><ellipse cx="${x+20}" cy="${y+22}" rx="20" ry="6" fill="none" stroke-dasharray="3 3"/></g>`
  };
  function sortSolids(o){
    const cw=o.cw||280, W=cw*o.cols.length+2, rowH=74; let g='';
    o.cols.forEach((c,i)=>{ const x=1+i*cw; g+=rect(x,1,cw,34,{f:'#e6f4f3',w:1.4})+t(x+cw/2,23,c.head,{fs:14,b:true})+rect(x,35,cw,rowH+30,{w:1.4});
      c.items.forEach((it,k)=>{ const ix=x+16+k*(cw-20)/c.items.length; g+=solid[it[0]](ix,48)+t(ix+22,35+rowH+18,it[1],{fs:11.5}); }); });
    return svg(W,35+rowH+32,g);
  }
  /* ---- blanks for student templates ---- */
  const blank={
    lines:(n=4,{min='',max='',w=640,gap=96}={})=>{ const x0=60,x1=w-30; let g=''; for(let i=0;i<n;i++){ const y=34+gap*i; g+=line(x0,y,x1,y)+line(x0,y-10,x0,y+10,{w:2.4})+line(x1,y-10,x1,y+10,{w:2.4})+(min!==''?t(x0,y-16,min,{b:true}):'')+(max!==''?t(x1,y-16,max,{b:true}):''); } return svg(w,34+gap*(n-1)+40,g); },
    openLines:(n=3,{w=640,gap=110}={})=>{ let g=''; for(let i=0;i<n;i++){ const y=60+gap*i; g+=line(30,y,w-30,y)+arrowHead(w-24,y,'r')+arrowHead(24,y,'l'); } return svg(w,60+gap*(n-1)+40,g); },
    tapes:(n=3,{w=640,gap=110,h=42}={})=>{ let g=''; for(let i=0;i<n;i++){ const y=50+gap*i; g+=rect(40,y,w-80,h,{w:1.8}); } return svg(w,50+gap*(n-1)+h+30,g); },
    grid:(rows=14,cols=22,{c=28}={})=>grid({rows,cols,cell:c,x0:10,y0:10,bottom:10,width:cols*c+20}),
    dots:(rows=10,cols=20)=>dotPaper({rows,cols,s:30}),
    table:(head,n=6,cw)=>table({head,rows:Array.from({length:n},()=>head.map(()=>'')),cw:cw||head.map(()=>Math.floor(640/head.length)),rh:40}),
    pv:(names)=>pv({places:names.map(n=>({name:n})),cw:Math.floor(640/names.length),bh:150}),
    tris:(n=4)=>{ let g=''; for(let i=0;i<n;i++){ const x=i%2*330, y=Math.floor(i/2)*190; g+=`<g transform="translate(${x+50} ${y})"><polygon points="110,12 20,150 200,150" fill="#fff" stroke="${INK}" stroke-width="2"/>${line(50,104,170,104,{w:1.4})}${line(110,104,110,150,{w:1.4})}</g>`; } return svg(660,Math.ceil(n/2)*190,g); },
    plane:(q4=true)=>coord(q4?{xmin:-10,xmax:10,ymin:-10,ymax:10,cell:22,labEvery:2}:{xmin:0,xmax:12,ymin:0,ymax:12,cell:28,labEvery:2}),
    hundreds:(n=4)=>{ let g=''; for(let i=0;i<n;i++){ g+=`<g transform="translate(${i%2*330+60} ${Math.floor(i/2)*220})">`+hundred({n:0}).replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</g>'; } return svg(660,Math.ceil(n/2)*220,g); },
    dnls:(n=3,{w=640,gap=150}={})=>{ let g=''; for(let i=0;i<n;i++){ const y=40+gap*i; g+=line(40,y,w-30,y)+line(40,y+70,w-30,y+70); } return svg(w,40+gap*(n-1)+100,g); },
    axes:(cats=4,{h=200}={})=>{ const x0=60,y0=20,W=640; let g=line(x0,y0,x0,y0+h)+line(x0,y0+h,W-20,y0+h); for(let i=1;i<=10;i++){ g+=line(x0-6,y0+h-h*i/10,x0,y0+h-h*i/10,{w:1.4}); } for(let i=0;i<cats;i++) g+=line(x0+30+i*((W-x0-60)/cats),y0+h+34,x0+30+i*((W-x0-60)/cats)+90,y0+h+34,{w:1}); return svg(W,y0+h+50,g); }
  };

  /* ---- number line extras: inequality ray ---- */
  function ineq(o){ /* o: numberLine opts + ray:{v,dir:'r'|'l',closed} */
    const r=numberLine(o), W=r.W, x0=50,x1=W-40, X=v=>x0+(x1-x0)*(v-o.min)/(o.max-o.min), y=o.top||40, R=o.ray; let g=r.g;
    const xa=X(R.v), xe=R.dir==='r'?x1+14:x0-14; g+=`<line x1="${xa}" y1="${y}" x2="${xe}" y2="${y}" stroke="${TEAL}" stroke-width="6" stroke-linecap="round"/>`+arrowHead(R.dir==='r'?x1+22:x0-22,y,R.dir,TEAL);
    g+=circ(xa,y,8,{f:R.closed?TEAL:'#fff',s:TEAL,w:3}); return svg(W,r.H,g); }
  /* ---- double number line ---- o:{top:{lab,vals}, bot:{lab,vals}, pos:[...], hi:i} */
  function dnl(o){
    const W=o.width||620, x0=110, x1=W-30, y1=40, y2=110, n=o.pos.length, pmax=Math.max(...o.pos); const X=p=>x0+(x1-x0)*p/pmax; let g='';
    if(o.hi!==undefined){ const x=X(o.pos[o.hi]); g+=rect(x-26,y1-34,52,y2-y1+70,{f:'#fde9b0',s:'none',r:6}); }
    g+=line(x0,y1,x1+10,y1)+line(x0,y2,x1+10,y2)+t(x0-16,y1+5,o.top.lab,{a:'end',fs:14,b:true})+t(x0-16,y2+5,o.bot.lab,{a:'end',fs:14,b:true});
    o.pos.forEach((p,i)=>{ const x=X(p), h=i===o.hi;
      g+=line(x,y1-8,x,y1+8)+line(x,y2-8,x,y2+8)+lab(x,y1-18,o.top.vals[i],{fs:14,b:h})+lab(x,y2+26,o.bot.vals[i],{fs:14,b:h,c:o.bot.vals[i]==='?'?GOLD:INK}); });
    return svg(W,y2+44,g);
  }
  /* ---- ratio table with scale arrows ---- o:{head,rows,arrows:[{from,to,lab}]} */
  function ratioTable(o){
    const cw=o.cw||[140,140], rh=34, lm=(o.arrows||[]).some(a=>a.side==='l')?90:0, W=lm+cw[0]+cw[1]+110, H=(o.rows.length+1)*rh+4; let g=`<g transform="translate(${lm} 0)">`+table({head:o.head,rows:o.rows,cw,rh,hi:o.hi}).replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</g>';
    (o.arrows||[]).forEach((a,i)=>{ const y1=rh*(a.from+1)+rh/2+1, y2=rh*(a.to+1)+rh/2+1, L=a.side==='l', x=L?lm-6:lm+cw[0]+cw[1]+6, d=L?-1:1;
      g+=`<path d="M${x} ${y1} Q${x+d*34} ${(y1+y2)/2} ${x} ${y2}" fill="none" stroke="${GOLD}" stroke-width="2"/>`+arrowHead(x+(L?-1:1),y2,L?'r':'l',GOLD)+t(x+d*40,(y1+y2)/2+5,a.lab,{a:L?'end':'start',fs:14,b:true,c:GOLD});
    });
    return svg(W,H,g);
  }
  /* ---- coordinate plane ---- o:{xmin,xmax,ymin,ymax,xstep,ystep,cell,points:[{x,y,lab,c,dash}],lines:[{pts,c,lab}],xlab,ylab,labEvery} */
  function coord(o){
    const c=o.cell||26, nx=(o.xmax-o.xmin)/(o.xstep||1), ny=(o.ymax-o.ymin)/(o.ystep||1), x0=o.x0||46, y0=16, W=x0+nx*c+40, H=y0+ny*c+(o.xlab?52:36);
    const X=v=>x0+(v-o.xmin)/(o.xstep||1)*c, Y=v=>y0+(o.ymax-v)/(o.ystep||1)*c; let g='';
    for(let i=0;i<=nx;i++) g+=line(x0+i*c,y0,x0+i*c,y0+ny*c,{w:1,c:'#d3d8e0'}); for(let j=0;j<=ny;j++) g+=line(x0,y0+j*c,x0+nx*c,y0+j*c,{w:1,c:'#d3d8e0'});
    const ax=Math.min(Math.max(0,o.ymin),o.ymax), ay=Math.min(Math.max(0,o.xmin),o.xmax);
    g+=line(x0,Y(ax),x0+nx*c,Y(ax),{w:2})+line(X(ay),y0,X(ay),y0+ny*c,{w:2});
    const le=o.labEvery||1;
    for(let i=0;i<=nx;i++){ const v=o.xmin+i*(o.xstep||1); if(v!==0&&i%le===0||(v===0&&o.ymin>=0)) g+=t(X(v),Y(ax)+18,+v.toFixed(2),{fs:12}); }
    for(let j=0;j<=ny;j++){ const v=o.ymin+j*(o.ystep||1); if(v!==0&&j%le===0) g+=t(X(ay)-8,Y(v)+4,+v.toFixed(2),{a:'end',fs:12}); }
    (o.lines||[]).forEach(L=>{ g+=`<polyline points="${L.pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="none" stroke="${L.c||TEAL}" stroke-width="2.6"/>`; if(L.lab){ const at=L.at||L.pts[L.pts.length-1]; g+=t(X(at[0])+(L.at?0:-6),Y(at[1])+(L.at?0:-8),L.lab,{a:L.at?'start':'end',fs:14,b:true,c:L.c||TEAL}); } });
    (o.points||[]).forEach(p=>{ if(p.dash){ g+=line(X(p.x),Y(p.y),X(p.x),Y(ax),{c:GOLD,w:1.6,dash:'4 3'})+line(X(p.x),Y(p.y),X(ay),Y(p.y),{c:GOLD,w:1.6,dash:'4 3'}); }
      g+=circ(X(p.x),Y(p.y),5.5,{f:p.c||TEAL,s:p.c||TEAL}); if(p.lab){ const la=p.la||'r', L=la.includes('l'), dn=la.includes('b'); g+=`<text x="${X(p.x)+(L?-9:9)}" y="${Y(p.y)+(dn?19:-9)}" text-anchor="${L?'end':'start'}" font-size="13" font-weight="700" fill="${p.c||TEAL}" paint-order="stroke" stroke="#fff" stroke-width="4">${p.lab}</text>`; } });
    if(o.xlab) g+=t(x0+nx*c/2,H-8,o.xlab,{fs:13,b:true,c:GR});
    if(o.ylab) g+=`<text x="12" y="${y0+ny*c/2}" transform="rotate(-90 12 ${y0+ny*c/2})" text-anchor="middle" font-size="13" font-weight="700" fill="${GR}">${o.ylab}</text>`;
    return svg(W,H,g);
  }
  /* ---- integer counters with zero pairs ---- o:{pos,neg,pairs,cross} */
  function counters(o){
    let g='', x=20; const R=15, y1=28, y2=66;
    for(let i=0;i<Math.max(o.pos,o.neg);i++){ const cx=x+i*40;
      if(i<o.pos) g+=circ(cx,y1,R,{f:'#fde9b0',s:GOLD,w:2})+t(cx,y1+6,'+',{fs:20,b:true});
      if(i<o.neg) g+=circ(cx,y2,R,{f:SH,s:TEAL,w:2})+t(cx,y2+6,'−',{fs:20,b:true});
      if(i<(o.pairs||0)) g+=`<rect x="${cx-21}" y="${y1-21}" width="42" height="${y2-y1+42}" rx="20" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="5 4"/>`; }
    if(o.note) g+=t(x+Math.max(o.pos,o.neg)*40+10,(y1+y2)/2+5,o.note,{a:'start',fs:14,b:true});
    return svg(x+Math.max(o.pos,o.neg)*40+(o.note?260:10),y2+30,g);
  }
  /* ---- 10-by-10 grid shading ---- o:{n,lab} */
  function hundred(o){ const c=18,x0=4,y0=4; let g=''; for(let k=0;k<100;k++){ const col=Math.floor(k/10),row=k%10; g+=rect(x0+col*c,y0+row*c,c,c,{f:k<o.n?SH:'#fff',s:'#8a94a6',w:.8}); }
    g+=`<rect x="${x0}" y="${y0}" width="${10*c}" height="${10*c}" fill="none" stroke="${INK}" stroke-width="2"/>`; if(o.lab) g+=t(x0+5*c,y0+10*c+22,o.lab,{fs:14,b:true}); return svg(x0*2+10*c,y0+10*c+(o.lab?32:8),g); }
  /* ---- box plot over a number line ---- o:{min,max,step,five:[min,q1,med,q3,max],dots:[...]} */
  function boxplot(o){
    const W=o.width||600, x0=50,x1=W-40, X=v=>x0+(x1-x0)*(v-o.min)/(o.max-o.min); const f=o.five, by=o.dots?Math.max(...Object.values(o.dots.reduce((m,v)=>(m[v]=(m[v]||0)+1,m),{})))*16+14:20, y=by+92; let g='';
    if(o.dots){ const cnt={}; o.dots.forEach(v=>{ cnt[v]=(cnt[v]||0)+1; g+=circ(X(v),by+14-cnt[v]*16+16,6,{f:TEAL,s:TEAL}); }); }
    const yb=by+50; g+=line(X(f[0]),yb+16,X(f[1]),yb+16)+line(X(f[3]),yb+16,X(f[4]),yb+16)+line(X(f[0]),yb+8,X(f[0]),yb+24)+line(X(f[4]),yb+8,X(f[4]),yb+24)
      +rect(X(f[1]),yb,X(f[3])-X(f[1]),32,{f:SH})+line(X(f[2]),yb,X(f[2]),yb+32,{w:3,c:GOLD});
    const r=numberLine({min:o.min,max:o.max,width:W,top:y+20,ticks:rng2(o.min,o.max,o.step).map(v=>({v,lab:String(v)}))}); g+=r.g;
    ['min','Q1','median','Q3','max'].forEach((L,i)=>{ g+=t(X(f[i]),yb-6,L,{fs:11.5,b:true,c:i===2?GOLD:GR}); });
    return svg(W,r.H,g);
  }
  const rng2=(a,b,s)=>{ const r=[]; for(let v=a;v<=b+1e-9;v+=s) r.push(Math.round(v*100)/100); return r; };
  /* ---- histogram ---- o:{bins:['0–9',...],vals,max,step,xlab,ylab} */
  function histo(o){ const x0=60,y0=20,ph=o.h||180,bw=o.bw||80,n=o.bins.length,W=x0+n*bw+30,H=y0+ph+58; let g='';
    for(let v=0;v<=o.max;v+=o.step){ const y=y0+ph-ph*v/o.max; g+=line(x0,y,x0+n*bw,y,{w:1,c:'#c7ccd6'})+t(x0-8,y+5,v,{a:'end',fs:12}); }
    o.vals.forEach((v,i)=>{ const h=ph*v/o.max; g+=rect(x0+i*bw,y0+ph-h,bw,h,{f:SH,s:TEAL})+t(x0+i*bw+bw/2,y0+ph+18,o.bins[i],{fs:12.5,b:true}); });
    g+=line(x0,y0,x0,y0+ph)+line(x0,y0+ph,x0+n*bw+10,y0+ph); if(o.xlab) g+=t(x0+n*bw/2,H-6,o.xlab,{fs:13,b:true,c:GR});
    if(o.ylab) g+=`<text x="14" y="${y0+ph/2}" transform="rotate(-90 14 ${y0+ph/2})" text-anchor="middle" font-size="13" font-weight="700" fill="${GR}">${o.ylab}</text>`; return svg(W,H,g); }
  /* ---- factor tree ---- o: nested {v, k:[child,child]} */
  function ftree(root){ let g=''; const dx0=150, dy=58;
    const draw=(n,x,y,dx)=>{ const prime=!n.k; g+=(prime?circ(x,y,18,{f:'#fde9b0',s:GOLD,w:2}):'')+t(x,y+6,n.v,{fs:17,b:true});
      if(n.k){ n.k.forEach((c,i)=>{ const cx=x+(i?dx:-dx), cy=y+dy; g+=line(x+(i?8:-8),y+14,cx+(i?-6:6),cy-18,{w:1.6}); draw(c,cx,cy,dx*0.55); }); } };
    draw(root,250,26,dx0*0.75); return svg(500,26+dy*3+30,g); }
  /* ---- simple boxes-and-arrows flow ---- o:{nodes:[{id,x,y,lab,w}],edges:[[a,b,lab]],W,H} */
  function flow(o){ let g=''; const N={}; o.nodes.forEach(n=>{ N[n.id]=n; });
    o.edges.forEach(([a,b,L])=>{ const A=N[a],B=N[b]; const ax=A.x+(B.x>A.x?(A.w||120)/2:B.x<A.x?-(A.w||120)/2:0), bx=B.x+(B.x>A.x?-(B.w||120)/2:B.x<A.x?(B.w||120)/2:0);
      const ay=A.y+(B.y>A.y?20:B.y<A.y?-20:0), byy=B.y+(B.y>A.y?-20:B.y<A.y?20:0); g+=line(ax,ay,bx,byy,{c:TEAL,w:2.2})+arrowHead(bx,byy,Math.abs(bx-ax)>Math.abs(byy-ay)?(bx>ax?'r':'l'):(byy>ay?'d':'u'),TEAL);
      if(L){ const vert=Math.abs(bx-ax)<Math.abs(byy-ay); g+=vert?t((ax+bx)/2+10,(ay+byy)/2+4,L,{a:'start',fs:12.5,b:true,c:TEAL}):t((ax+bx)/2,(ay+byy)/2-8,L,{fs:12.5,b:true,c:TEAL}); } });
    o.nodes.forEach(n=>{ const w=n.w||120; g+=rect(n.x-w/2,n.y-20,w,40,{f:n.f||'#fff',r:8})+t(n.x,n.y+5,n.lab,{fs:13.5,b:true}); });
    return svg(o.W,o.H,g); }
  /* ---- nested Venn: each set's numbers sit in its band above the next set ---- o:{sets:[{lab,nums}] outermost first} */
  function venn(o){ const W=620,H=310; let g=''; const E=o.sets.map((s,i)=>({rx:290-i*72,ry:146-i*38,cx:310+i*36,cy:154+i*16}));
    o.sets.forEach((s,i)=>{ const e=E[i]; g+=`<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="${['#fff','#eef7f6','#d9efed','#bfe3df'][i]}" stroke="${INK}" stroke-width="2"/>`; });
    o.sets.forEach((s,i)=>{ const e=E[i], nx=E[i+1]; const top=e.cy-e.ry, y= nx? (top+(nx.cy-nx.ry))/2+8 : e.cy+18;
      const half=e.rx*Math.sqrt(Math.max(0,1-((y-e.cy)/e.ry)**2))*0.78, n=s.nums.length;
      g+=t(e.cx,top+(nx?16:e.ry*0.55),s.lab,{fs:13,b:true,c:'#3d4a5c'});
      s.nums.forEach((v,k)=>{ const x=n===1?e.cx:e.cx-half+2*half*k/(n-1); g+=lab(x,nx?y+10:y,v,{fs:15,b:true,c:TEAL}); }); });
    return svg(W,H,g); }

  return {svg,t,frac,lab,line,rect,circ,nl,stack,numberLine,tape,grid,area,groups,table,pv,bars,dotplot,poly,dotPaper,money,tri,beaker,pairs,sortSolids,blank,ineq,dnl,ratioTable,coord,counters,hundred,boxplot,histo,ftree,flow,venn,TEAL,GOLD,INK};
})();
const sf=(n,d)=>`<span class="sfr"><span>${n}</span><span>${d}</span></span>`;
