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
  /* arrowhead with its tip at (x,y), pointing along the direction (dx,dy) */
  const arrowVec=(x,y,dx,dy,c=INK,s=9)=>{ const L=Math.hypot(dx,dy)||1, ux=dx/L, uy=dy/L, px=-uy, py=ux, bx=x-ux*s, by=y-uy*s, w=s*0.55;
    return `<polygon points="${x},${y} ${bx+px*w},${by+py*w} ${bx-px*w},${by-py*w}" fill="${c}"/>`; };
  /* curly brace over (or under) a span */
  const brace=(x1,x2,y,up=true,c=INK)=>{ const h=up?-10:10, m=(x1+x2)/2; return `<path d="M${x1} ${y} q0 ${h} 10 ${h} L${m-8} ${y+h} q8 0 8 ${h} q0 ${-h} 8 ${-h} L${x2-10} ${y+h} q10 0 10 ${-h}" fill="none" stroke="${c}" stroke-width="1.6"/>`; };

  /* ---- number line: general ----
     o: {min,max,width, ticks:[v|{v,lab,major}], labels:'all'|'ends'|[...], points:[{v,lab,c,above}], jumps:[{from,to,lab,below}],
         arcs:true (arcs over each interval), mid:{v,lab} (halfway mark), unitLab, vertical:false} */
  function numberLine(o){
    const W=o.width||620, x0=o.padL||50, x1=W-(o.padR||40), top=o.top||(o.jumps&&o.jumps.some(j=>!j.below)?(o.jumps.some(j=>!j.below&&Array.isArray(j.lab))?96:78):o.arcs?52:40), y=top;
    const X=v=>x0+(x1-x0)*(v-o.min)/(o.max-o.min);
    let g=line(x0-14,y,x1+14,y)+arrowHead(x1+20,y,'r')+arrowHead(x0-20,y,'l');
    const ticks=(o.ticks||[]).map(v=>typeof v==='object'&&!Array.isArray(v)?v:{v});
    ticks.forEach(k=>{ g+=line(X(k.v),y-(k.major?11:8),X(k.v),y+(k.major?11:8),{w:k.major?2.4:1.6});
      const hit=(o.points||[]).some(p=>p.lab===undefined&&Math.abs(p.v-k.v)<1e-9), c=hit?((o.points.find(p=>Math.abs(p.v-k.v)<1e-9).c)||TEAL):INK;
      if(k.lab!==undefined&&k.lab!==null){ if(hit) g+=`<rect x="${X(k.v)-14}" y="${y+12}" width="28" height="36" fill="#fff"/>`; g+=lab(X(k.v),y+(Array.isArray(k.lab)?28:26),k.lab,{fs:o.fs||14,b:k.major||hit,c}); } });
    if(o.arcs){ for(let i=0;i<ticks.length-1;i++){ const a=X(ticks[i].v),b=X(ticks[i+1].v); g+=`<path d="M${a} ${y-4} Q${(a+b)/2} ${y-30} ${b} ${y-4}" fill="none" stroke="${TEAL}" stroke-width="1.5"/>`; } }
    if(o.mid){ const m=X(o.mid.v); g+=line(m,y-22,m,y+22,{c:GOLD,w:2,dash:'5 4'})+(Array.isArray(o.mid.lab)?lab(m,y-46,o.mid.lab,{fs:13,c:GOLD,b:true}):t(m,y-28,o.mid.lab||'halfway',{fs:13,c:GOLD,b:true})); }
    (o.jumps||[]).forEach(j=>{ const a=X(j.from),b=X(j.to),dy=j.below?1:-1,h=Math.min(44,Math.abs(b-a)*0.45+16);
      g+=`<path d="M${a} ${y+dy*4} Q${(a+b)/2} ${y+dy*h*1.5} ${b} ${y+dy*4}" fill="none" stroke="${TEAL}" stroke-width="2"/>`+arrowVec(b,y+dy*4,b-(a+b)/2,dy*4-dy*h*1.5,TEAL);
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
    (o.arrows||[]).forEach(a=>{ const xa=x0+(a+1)*cw+cw/2-12, xb=x0+a*cw+cw/2+12, y=hh+bh+(o.arrowY||44)-4, k=34; g+=`<path d="M${xa} ${y} Q${(xa+xb)/2} ${y+k} ${xb} ${y}" fill="none" stroke="${GOLD}" stroke-width="2"/>`+arrowVec(xb,y,xb-(xa+xb)/2,-k,GOLD)+t((xa+xb)/2,y+k/2+18,'× 10',{fs:13,b:true,c:GOLD}); });
    return svg(W,hh+bh+(o.arrows?92:(places.some(p=>p.lab!==undefined)?34:8)),g);
  }
  /* ---- bar graph ---- */
  function bars(o){
    const x0=64, y0=24, ph=o.h||200, bw=o.bw||64, gap=o.gap||30, n=o.cats.length, W=x0+n*(bw+gap)+30, max=o.max, H=y0+ph+58; let g='';
    for(let k=0;k*o.step<=max+1e-9;k++){ const v=+(k*o.step).toFixed(6), y=y0+ph-ph*v/max; g+=line(x0,y,W-20,y,{w:1,c:'#c7ccd6'})+t(x0-10,y+5,v,{a:'end',fs:13}); }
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
      g+=`<path d="M${x} ${y1} Q${x+d*34} ${(y1+y2)/2} ${x} ${y2}" fill="none" stroke="${GOLD}" stroke-width="2"/>`+arrowVec(x,y2,-d*34,(y2-y1)/2,GOLD)+t(x+d*40,(y1+y2)/2+5,a.lab,{a:L?'end':'start',fs:14,b:true,c:GOLD});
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
    (o.polys||[]).forEach(P=>{ g+=`<polygon points="${P.pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="${P.f||SH}" fill-opacity="${P.op||.7}" stroke="${P.s||INK}" stroke-width="2"${P.dash?' stroke-dasharray="6 4"':''}/>`; (P.labs||[]).forEach((L,i)=>{ if(!L) return; const q=P.pts[i], off=P.off&&P.off[i]||[-8,-8]; g+=`<text x="${X(q[0])+off[0]}" y="${Y(q[1])+off[1]}" text-anchor="middle" font-size="13" font-weight="700" fill="${P.s||INK}" paint-order="stroke" stroke="#fff" stroke-width="4">${L}</text>`; }); });
    (o.lines||[]).forEach(L=>{ g+=`<polyline points="${L.pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="none" stroke="${L.c||TEAL}" stroke-width="2.6"${L.dash?' stroke-dasharray="8 5"':''}/>`; if(L.lab){ const at=L.at||L.pts[L.pts.length-1]; g+=t(X(at[0])+(L.at?0:-6),Y(at[1])+(L.at?0:-8),L.lab,{a:L.at?'start':'end',fs:14,b:true,c:L.c||TEAL}); } });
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
    let up=0; if(!o.noLabs) ['min','Q1','median','Q3','max'].forEach((L,i)=>{ up=i&&X(f[i])-X(f[i-1])<46&&!up?13:0; g+=t(X(f[i]),yb-6-up,L,{fs:11.5,b:true,c:i===2?GOLD:GR}); });
    if(o.name) g+=t(8,by+6,o.name,{a:'start',fs:14,b:true});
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
      const ay=A.y+(B.y>A.y?20:B.y<A.y?-20:0), byy=B.y+(B.y>A.y?-20:B.y<A.y?20:0); g+=line(ax,ay,bx,byy,{c:TEAL,w:2.2})+arrowVec(bx,byy,bx-ax,byy-ay,TEAL);
      if(L){ const mx=(ax+bx)/2, my=(ay+byy)/2, dx=bx-ax, dy=byy-ay, len=Math.hypot(dx,dy)||1;
        if(Math.abs(dy)<1){ g+=t(mx,my-8,L,{fs:12.5,b:true,c:TEAL}); }
        else if(Math.abs(dx)<1){ g+=t(mx+10,my+4,L,{a:'start',fs:12.5,b:true,c:TEAL}); }
        else { let nx=-dy/len, ny=dx/len; if(nx*(mx-o.W/2)+ny*(my-o.H/2)<0){ nx=-nx; ny=-ny; } g+=t(mx+nx*12,my+ny*12+4,L,{a:nx>0.2?'start':nx<-0.2?'end':'middle',fs:12.5,b:true,c:TEAL}); } } });
    o.nodes.forEach(n=>{ const w=n.w||120; g+=rect(n.x-w/2,n.y-20,w,40,{f:n.f||'#fff',r:8})+t(n.x,n.y+5,n.lab,{fs:13.5,b:true}); });
    return svg(o.W,o.H,g); }
  /* ---- nested Venn: each set's numbers sit in its band above the next set ---- o:{sets:[{lab,nums}] outermost first} */
  function venn(o){ const W=620,H=o.sets.length>3?318:310; let g=''; const E=o.sets.map((s,i)=>o.sets.length>3?{rx:[296,226,158,94][i],ry:[150,116,84,54][i],cx:310+i*19,cy:160+i*15}:{rx:290-i*72,ry:146-i*38,cx:310+i*36,cy:154+i*16});
    o.sets.forEach((s,i)=>{ const e=E[i]; g+=`<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="${['#fff','#eef7f6','#d9efed','#bfe3df'][i]}" stroke="${INK}" stroke-width="2"/>`; });
    o.sets.forEach((s,i)=>{ const e=E[i], nx=E[i+1]; const top=e.cy-e.ry, y= nx? (top+(nx.cy-nx.ry))/2+8 : e.cy+18;
      const half=e.rx*Math.sqrt(Math.max(0,1-((y-e.cy)/e.ry)**2))*0.78, n=s.nums.length;
      g+=t(e.cx,top+(nx?16:e.ry*0.55),s.lab,{fs:13,b:true,c:'#3d4a5c'});
      s.nums.forEach((v,k)=>{ const x=n===1?(nx?e.cx-half*0.55:e.cx):e.cx-half+2*half*k/(n-1); g+=lab(x,nx?y+10:y,v,{fs:15,b:true,c:TEAL}); }); });
    return svg(W,H,g); }

  /* ---- tree diagram ---- o:{levels:[[labels of stage 1],[labels of stage 2]], outcome:(a,b)=>string} */
  function tree(o){ const A=o.levels[0], Bl=o.levels[1], n=A.length*Bl.length, rowH=30, H=n*rowH+20, x0=20,x1=150,x2=290,x3=380; let g=circ(x0,H/2,5,{f:INK,s:INK}); let k=0;
    A.forEach((a,i)=>{ const ya=10+(i+.5)*Bl.length*rowH; g+=line(x0,H/2,x1-14,ya,{w:1.6})+t(x1,ya+5,a,{fs:15,b:true});
      Bl.forEach((b,j)=>{ const yb=10+(k+.5)*rowH; g+=line(x1+14,ya,x2-14,yb,{w:1.4})+t(x2,yb+5,b,{fs:15,b:true})+t(x3,yb+5,o.outcome(a,b),{a:'start',fs:14,c:TEAL,b:true}); k++; }); });
    return svg(x3+110,H,g); }
  /* ---- circle graph / spinner ---- o:{parts:[{v,lab}],r,labels:'out'|'in'} */
  function pie(o){ const R=o.r||100, tot=o.parts.reduce((s,p)=>s+p.v,0), out=p=>p.v/tot<0.15&&String(p.lab).length>3, pad=o.parts.some(out)?90:0, cx=R+30+pad, cy=R+20; let a0=-Math.PI/2, g=''; const F=['#cfe9e7','#fde9b0','#e3e6ea','#a9d8d4','#f6d3c3','#dcefdc'];
    o.parts.forEach((p,i)=>{ const a1=a0+2*Math.PI*p.v/tot, la=a1-a0>Math.PI?1:0, x0=cx+R*Math.cos(a0),y0=cy+R*Math.sin(a0),x1=cx+R*Math.cos(a1),y1=cy+R*Math.sin(a1);
      g+=`<path d="M${cx} ${cy} L${x0} ${y0} A${R} ${R} 0 ${la} 1 ${x1} ${y1} Z" fill="${F[i%F.length]}" stroke="${INK}" stroke-width="1.6"/>`;
      const am=(a0+a1)/2; if(out(p)){ const c=Math.cos(am),sn=Math.sin(am); g+=line(cx+R*0.8*c,cy+R*0.8*sn,cx+(R+12)*c,cy+(R+12)*sn,{w:1.4})+t(cx+(R+16)*c,cy+(R+16)*sn+5,p.lab,{a:c>=0?'start':'end',fs:13,b:true}); } else g+=t(cx+R*0.62*Math.cos(am),cy+R*0.62*Math.sin(am)+5,p.lab,{fs:13,b:true}); a0=a1; });
    if(o.arrow){ g+=line(cx,cy,cx+R*0.7*Math.cos(o.arrow),cy+R*0.7*Math.sin(o.arrow),{w:3})+arrowVec(cx+R*0.75*Math.cos(o.arrow),cy+R*0.75*Math.sin(o.arrow),Math.cos(o.arrow),Math.sin(o.arrow),INK)+circ(cx,cy,5,{f:INK,s:INK}); }
    return svg(2*R+60+2*pad,2*R+40,g); }
  /* ---- circle with radius and diameter ---- */
  function circleRD(o){ const R=90,cx=130,cy=110; let g=circ(cx,cy,R,{f:'#cfe9e7',w:2.4})+line(cx-R,cy,cx+R,cy,{c:GOLD,w:2.2,dash:'6 4'})+line(cx,cy,cx+R*Math.cos(-0.9),cy+R*Math.sin(-0.9),{c:TEAL,w:2.6})+circ(cx,cy,3.5,{f:INK,s:INK});
    g+=t(cx,cy+22,o.d||'diameter',{fs:14,b:true,c:GOLD})+t(cx+R*0.5*Math.cos(-0.9)+12,cy+R*0.5*Math.sin(-0.9)+16,o.r||'radius',{a:'start',fs:14,b:true,c:TEAL}); return svg(300,230,g); }
  /* ---- algebra tiles: o:{left:['x','x','1',...], right:[...], cross:n (unit tiles crossed out on each side)} */
  function tiles(o){ let g=''; const per=o.wrap||4, U=26, P=30, base=118;
    const draw=(arr,x)=>{ let cx=x, cnt=0; const xs=arr.filter(k=>k==='x').length, us=arr.length-xs;
      for(let i=0;i<xs;i++){ g+=rect(cx,base-70,U,70,{f:'#a9d8d4',r:3})+t(cx+13,base-30,'x',{fs:16,b:true,it:true}); cx+=P+2; }
      if(xs&&us) cx+=8;
      for(let i=0;i<us;i++){ const col=i%per, row=Math.floor(i/per), ux=cx+col*P, uy=base-U-row*P, cr=i<(o.cross||0);
        g+=rect(ux,uy,U,U,{f:'#fde9b0',r:3})+t(ux+13,uy+18,'1',{fs:13,b:true});
        if(cr) g+=line(ux-2,uy-2,ux+U+2,uy+U+2,{c:'#b42318',w:2.4})+line(ux+U+2,uy-2,ux-2,uy+U+2,{c:'#b42318',w:2.4}); }
      return cx+(us?Math.min(us,per)*P:0); };
    const xe=draw(o.left,14); g+=t(xe+16,base-30,'=',{fs:28,b:true}); const xr=draw(o.right,xe+40); return svg(xr+14,base+12,g); }
  /* ---- prism and pyramid with the same base and height ---- o:{tri:bool} */
  function solidPair(o){ let g=''; const tri=!!o.tri;
    const V=(x,dy=0)=>(tri?[[x,200],[x+120,200],[x+60,170]]:[[x,200],[x+120,200],[x+150,170],[x+30,170]]).map(p=>[p[0],p[1]-dy]);
    const hid=tri?[1,2]:[2,3]; /* base edges i->i+1 hidden from view */
    const base=(x)=>{ const P=V(x); let h=`<polygon points="${P.map(p=>p.join(',')).join(' ')}" fill="#fde9b0" stroke="none"/>`;
      P.forEach((p,i)=>{ const q=P[(i+1)%P.length]; h+=line(p[0],p[1],q[0],q[1],{w:1.8,dash:hid.includes(i)?'5 4':null}); }); return h; };
    const back=tri?2:3, hx=tri?70:75, bx=tri?42:40;
    const px=20; g+=base(px); const T=V(px,120), Bp=V(px);
    g+=`<polygon points="${T.map(p=>p.join(',')).join(' ')}" fill="#e8f5f4" stroke="${INK}" stroke-width="1.8"/>`;
    Bp.forEach((p,i)=>{ g+=line(p[0],p[1],T[i][0],T[i][1],{w:1.6,dash:i===back?'5 4':null}); });
    g+=line(px+hx,188,px+hx,68,{c:TEAL,w:2,dash:'6 4'})+t(px+hx+7,130,o.h||'h',{a:'start',fs:15,b:true,c:TEAL})+t(px+75,252,'prism',{fs:14,b:true})+t(px+bx,196,o.B||'B',{fs:14,b:true});
    const qx=230; g+=base(qx); const ap=[qx+hx,80];
    V(qx).forEach((p,i)=>{ g+=line(p[0],p[1],ap[0],ap[1],{w:1.6,dash:i===back?'5 4':null}); });
    g+=line(ap[0],ap[1],ap[0],188,{c:TEAL,w:2,dash:'6 4'})+t(ap[0]+7,140,'h',{a:'start',fs:15,b:true,c:TEAL})+t(qx+75,252,'pyramid',{fs:14,b:true})+t(qx+bx,196,o.B||'B',{fs:14,b:true});
    return svg(420,262,g); }
  /* ---- angles on a straight line or in a right angle ---- o:{type:'straight'|'right'|'tri', labs:[...], ray:deg} */
  function angles(o){ let g=''; const cx=200, cy=150, R=120;
    if(o.type==='straight'){ g+=line(cx-R-40,cy,cx+R+40,cy,{w:2.4}); const a=-o.ray*Math.PI/180; g+=line(cx,cy,cx+R*Math.cos(a),cy+R*Math.sin(a),{w:2.4})+circ(cx,cy,3.5,{f:INK,s:INK});
      g+=`<path d="M${cx+40} ${cy} A40 40 0 0 0 ${cx+40*Math.cos(a)} ${cy+40*Math.sin(a)}" fill="none" stroke="${TEAL}" stroke-width="2.4"/>`+`<path d="M${cx+50*Math.cos(a)} ${cy+50*Math.sin(a)} A50 50 0 0 0 ${cx-50} ${cy}" fill="none" stroke="${GOLD}" stroke-width="2.4"/>`;
      g+=t(cx+72*Math.cos(a/2),cy+72*Math.sin(a/2)+5,o.labs[0],{fs:15,b:true,c:TEAL})+t(cx+80*Math.cos((a-Math.PI)/2),cy+80*Math.sin((a-Math.PI)/2)+5,o.labs[1],{fs:15,b:true,c:GOLD}); }
    return svg(400,cy+20,g); }

  /* ---- unit cubes packed in a rectangular prism (oblique view) ---- o:{l,w,h,u,hi:layer index to shade gold,labs:{l,w,h}} */
  function cubes(o){ const u=o.u||26, dx=u*0.5, dy=u*0.42, x0=o.x0||48, top=18+o.w*dy, W=x0+o.l*u+o.w*dx+60, H=top+o.h*u+34; let g='';
    const pt=(a,b)=>`${a[0]},${a[1]} ${b[0]},${b[1]}`;
    for(let z=o.w-1;z>=0;z--) for(let y=0;y<o.h;y++) for(let x=0;x<o.l;x++){ const X=x0+x*u+z*dx, Y=top+(o.h-1-y)*u-z*dy, hl=o.hi!==undefined&&y===o.hi;
      const F=hl?['#fde9b0','#fff3cf','#f3d98f']:['#cfe9e7','#eef8f7','#a9d8d4'];
      g+=`<polygon points="${X},${Y} ${X+dx},${Y-dy} ${X+u+dx},${Y-dy} ${X+u},${Y}" fill="${F[1]}" stroke="${INK}" stroke-width="1.1"/>`;
      g+=`<polygon points="${X+u},${Y} ${X+u+dx},${Y-dy} ${X+u+dx},${Y+u-dy} ${X+u},${Y+u}" fill="${F[2]}" stroke="${INK}" stroke-width="1.1"/>`;
      g+=`<rect x="${X}" y="${Y}" width="${u}" height="${u}" fill="${F[0]}" stroke="${INK}" stroke-width="1.1"/>`; }
    const L=o.labs||{}; const by=top+o.h*u;
    if(L.l) g+=t(x0+o.l*u/2,by+22,L.l,{fs:14,b:true});
    if(L.h) g+=t(x0-8,top+o.h*u/2+5,L.h,{a:'end',fs:14,b:true});
    if(L.w) g+=t(x0+o.l*u+o.w*dx/2+10,by-o.w*dy/2+8,L.w,{a:'start',fs:14,b:true});
    return svg(W+(L.w?30:0),H,g); }
  /* ---- base-ten quick pictures ---- o:{th,h,t,o,labs:true,gap} */
  function qp(o){ let g='', x=12; const top=12, gap=o.gap||22, cols=[];
    const square=(x,y,s,f)=>{ let h=rect(x,y,s,s,{f,w:1.6}); for(let i=1;i<10;i++) h+=line(x+i*s/10,y,x+i*s/10,y+s,{w:.6,c:'#7a9aa0'})+line(x,y+i*s/10,x+s,y+i*s/10,{w:.6,c:'#7a9aa0'}); return h; };
    const grp=(n,w,draw,lab)=>{ if(!n) return; const x0=x; for(let i=0;i<n;i++){ g+=draw(x,top); x+=w; } if(o.labs) cols.push([x0,x-6,lab(n)]); x+=gap; };
    grp(o.th||0,74,(x,y)=>square(x+6,y+6,58,'#fde9b0')+rect(x,y,58,58,{f:'none',w:1.6})+line(x,y,x+6,y+6,{w:1.2})+line(x+58,y,x+64,y+6,{w:1.2})+line(x,y+58,x+6,y+64,{w:1.2}),n=>n+(n>1?' thousands':' thousand'));
    grp(o.h||0,54,(x,y)=>square(x,y,46,SH),n=>n+(n>1?' hundreds':' hundred'));
    grp(o.t||0,14,(x,y)=>{ let h=rect(x,y,9,46,{f:SH,w:1.4}); for(let i=1;i<10;i++) h+=line(x,y+i*4.6,x+9,y+i*4.6,{w:.6,c:'#7a9aa0'}); return h; },n=>n+(n>1?' tens':' ten'));
    const ones=o.o||0; if(ones){ const x0=x; for(let i=0;i<ones;i++){ const c=Math.floor(i/5), r=i%5; g+=rect(x+c*13,top+r*10,9,9,{f:SH,w:1.2}); } x+=Math.ceil(ones/5)*13; if(o.labs) cols.push([x0,x-4,ones+(ones>1?' ones':' one')]); x+=gap; }
    cols.forEach(([a,b,L])=>{ g+=t((a+b)/2,top+(o.th?86:70),L,{fs:13,b:true}); });
    return svg(Math.max(x,60),top+(o.th?70:52)+(o.labs?24:6),g); }
  /* ---- ten frames ---- o:{a:teal counters, b:gold counters after them, frames} */
  function tenFrame(o){ const c=34, fr=o.frames||Math.max(1,Math.ceil(((o.a||0)+(o.b||0))/10)); let g='';
    for(let f=0;f<fr;f++){ const x0=8+f*(5*c+18); for(let k=0;k<10;k++){ const r=Math.floor(k/5), col=k%5, x=x0+col*c, y=8+r*c, idx=f*10+k; g+=rect(x,y,c,c,{w:1.6});
      if(idx<(o.a||0)) g+=circ(x+c/2,y+c/2,12,{f:TEAL,s:TEAL}); else if(idx<(o.a||0)+(o.b||0)) g+=circ(x+c/2,y+c/2,12,{f:GOLD,s:GOLD}); } }
    return svg(16+fr*(5*c+18)-18,2*c+16,g); }
  /* ---- number bond ---- o:{whole,parts:[a,b]} */
  function bond(o){ const W=260,H=170, P=[[60,130],[200,130]]; let g=line(130,48,P[0][0],P[0][1],{w:2})+line(130,48,P[1][0],P[1][1],{w:2});
    const node=(x,y,v)=>circ(x,y,30,{f:v==='?'?'#fde9b0':SH,s:INK,w:2})+t(x,y+6,v,{fs:18,b:true,c:v==='?'?GOLD:INK});
    g+=node(130,38,o.whole)+node(...P[0],o.parts[0])+node(...P[1],o.parts[1]); return svg(W,H,g); }
  /* ---- analog clock ---- o:{h,m,lab} */
  function clock(o){ const R=78,cx=96,cy=92; let g=circ(cx,cy,R,{f:'#fff',w:2.6});
    for(let i=0;i<60;i++){ const a=i*6*Math.PI/180, L=i%5?5:10; g+=line(cx+(R-L)*Math.sin(a),cy-(R-L)*Math.cos(a),cx+R*Math.sin(a),cy-R*Math.cos(a),{w:i%5?1:2}); }
    for(let n=1;n<=12;n++){ const a=n*30*Math.PI/180; g+=t(cx+(R-22)*Math.sin(a),cy-(R-22)*Math.cos(a)+5,n,{fs:14,b:true}); }
    const ha=((o.h%12)+o.m/60)*30*Math.PI/180, ma=o.m*6*Math.PI/180;
    g+=line(cx,cy,cx+R*0.5*Math.sin(ha),cy-R*0.5*Math.cos(ha),{w:5,c:INK})+line(cx,cy,cx+R*0.8*Math.sin(ma),cy-R*0.8*Math.cos(ma),{w:3,c:TEAL})+circ(cx,cy,4,{f:INK,s:INK});
    if(o.lab) g+=t(cx,cy+R+26,o.lab,{fs:16,b:true}); return svg(cx*2,cy+R+(o.lab?36:12),g); }
  /* ---- ruler with an object ---- o:{max,unit,len,u,obj} */
  function ruler(o){ const u=o.u||56, x0=24, W=x0*2+o.max*u, y=74; let g=`<rect x="${x0-8}" y="${y}" width="${o.max*u+16}" height="44" fill="#fdf6e3" stroke="${INK}" stroke-width="1.6"/>`;
    const sub=o.sub||(o.unit==='cm'?10:4); for(let k=0;k<=o.max*sub;k++){ const x=x0+k*u/sub, major=k%sub===0; g+=line(x,y,x,y+(major?16:k%(sub/2)===0?11:7),{w:major?1.6:1}); if(major) g+=t(x,y+32,k/sub,{fs:13,b:true}); }
    g+=t(x0+o.max*u+14,y+32,o.unit,{a:'start',fs:12,c:GR,b:true});
    const L=o.len; g+=rect(x0,y-36,L*u,26,{f:SH,s:TEAL,w:1.8,r:6})+(o.obj?t(x0+L*u/2,y-18,o.obj,{fs:13,b:true}):'')+line(x0+L*u,y-40,x0+L*u,y+6,{c:GOLD,w:2,dash:'5 4'});
    return svg(W+30,y+52,g); }
  /* ---- pictograph ---- o:{cats,vals,key,unit} */
  function picto(o){ const rh=36, x0=120; let g=''; const k=o.key||1;
    o.cats.forEach((c,i)=>{ const y=10+i*rh; g+=t(x0-12,y+rh/2+5,c,{a:'end',fs:14,b:true})+line(x0,y+rh,x0+12*30,y+rh,{w:.8,c:'#c7ccd6'});
      for(let j=0;j<Math.round(o.vals[i]/k);j++){ const cx=x0+16+j*30, cy=y+rh/2; g+=circ(cx,cy,11,{f:'#fde9b0',s:GOLD,w:1.6})+circ(cx-4,cy-3,1.5,{f:INK,s:INK})+circ(cx+4,cy-3,1.5,{f:INK,s:INK})+`<path d="M${cx-5} ${cy+3} Q${cx} ${cy+8} ${cx+5} ${cy+3}" fill="none" stroke="${INK}" stroke-width="1.3"/>`; } });
    const H=10+o.cats.length*rh; g+=line(x0,10,x0,H,{w:1.6}); if(o.keyLab) g+=t(x0,H+24,o.keyLab,{a:'start',fs:13,b:true,c:GR});
    return svg(x0+12*30+20,H+(o.keyLab?34:10),g); }
  /* ---- number chart (rows of 10) ---- o:{start,rows,hi:{n:'t'|'g'},c} */
  function numChart(o){ const c=o.c||40, rows=o.rows||3; let g='';
    for(let r=0;r<rows;r++) for(let k=0;k<10;k++){ const n=o.start+r*10+k, h=(o.hi||{})[n]; g+=rect(4+k*c,4+r*c,c,c,{f:h==='g'?'#fde9b0':h==='t'?SH:'#fff',w:1.2})+t(4+k*c+c/2,4+r*c+c/2+5,n,{fs:14,b:!!h}); }
    return svg(8+10*c,8+rows*c,g); }
  /* ---- cylinder, cone or sphere sketch ---- o:{kind:'cyl'|'cone'|'sphere', r, h, labR, labH, x0} */
  function solid3(o){ const R=o.r||60, H=o.h||130, e=R*0.32, cx=(o.x0||20)+R, top=26, bot=top+H; let g='';
    if(o.kind==='sphere'){ const cy=top+R; g+=circ(cx,cy,R,{f:SH,w:2})+`<path d="M${cx-R} ${cy} A${R} ${e} 0 0 0 ${cx+R} ${cy}" fill="none" stroke="${INK}" stroke-width="1.6"/>`+`<path d="M${cx-R} ${cy} A${R} ${e} 0 0 1 ${cx+R} ${cy}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="5 4"/>`+line(cx,cy,cx+R,cy,{c:TEAL,w:2.2})+circ(cx,cy,3,{f:INK,s:INK})+(o.labR?t(cx+R/2,cy+20,o.labR,{fs:14,b:true,c:TEAL}):''); return svg(cx+R+30,top+2*R+20,g); }
    g+=`<ellipse cx="${cx}" cy="${bot}" rx="${R}" ry="${e}" fill="#fde9b0" stroke="${INK}" stroke-width="1.8"/>`;
    g+=`<path d="M${cx-R} ${bot} A${R} ${e} 0 0 1 ${cx+R} ${bot}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="5 4"/>`;
    if(o.kind==='cone') g+=`<path d="M${cx-R} ${bot} L${cx} ${top} L${cx+R} ${bot}" fill="${SH}" fill-opacity=".55" stroke="${INK}" stroke-width="2"/>`;
    else g+=`<path d="M${cx-R} ${top} L${cx-R} ${bot} A${R} ${e} 0 0 0 ${cx+R} ${bot} L${cx+R} ${top}" fill="${SH}" fill-opacity=".55" stroke="${INK}" stroke-width="2"/><ellipse cx="${cx}" cy="${top}" rx="${R}" ry="${e}" fill="#eef8f7" stroke="${INK}" stroke-width="2"/>`;
    g+=`<path d="M${cx-R} ${bot} A${R} ${e} 0 0 0 ${cx+R} ${bot}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    g+=line(cx,bot,cx+R,bot,{c:TEAL,w:2.2})+circ(cx,bot,3,{f:INK,s:INK})+line(cx,bot,cx,top,{c:GOLD,w:2,dash:'6 4'});
    if(o.labR) g+=t(cx+R/2,bot+e+18,o.labR,{fs:14,b:true,c:TEAL}); if(o.labH) g+=t(cx+8,(top+bot)/2,o.labH,{a:'start',fs:14,b:true,c:GOLD}); if(o.name) g+=t(cx,bot+e+40,o.name,{fs:14,b:true});
    return svg(cx+R+40,bot+e+(o.name?48:28),g); }
  /* ---- mapping diagram ---- o:{ins,outs,arrows:[[i,j]],bad:i} */
  function mapping(o){ const n=Math.max(o.ins.length,o.outs.length), H=40+n*34; let g=`<ellipse cx="70" cy="${H/2}" rx="44" ry="${H/2-8}" fill="#eef8f7" stroke="${INK}" stroke-width="1.8"/><ellipse cx="270" cy="${H/2}" rx="44" ry="${H/2-8}" fill="#fff8e6" stroke="${INK}" stroke-width="1.8"/>`;
    const Y=(k,m)=>H/2+(k-(m-1)/2)*34; o.ins.forEach((v,k)=>{ g+=t(70,Y(k,o.ins.length)+5,v,{fs:15,b:true,c:o.bad===k?'#b42318':INK}); }); o.outs.forEach((v,k)=>{ g+=t(270,Y(k,o.outs.length)+5,v,{fs:15,b:true}); });
    o.arrows.forEach(([i,j])=>{ const y1=Y(i,o.ins.length), y2=Y(j,o.outs.length), c=o.bad===i?'#b42318':TEAL; g+=line(88,y1,250,y2,{c,w:1.8})+arrowVec(250,y2,162,y2-y1,c); });
    g+=t(70,H+14,o.inLab||'input',{fs:13,b:true,c:GR})+t(270,H+14,o.outLab||'output',{fs:13,b:true,c:GR}); return svg(340,H+22,g); }
  /* ---- right triangle with squares on its sides ---- o:{a,b,u} */
  function pyth(o){ const u=o.u||20, a=o.a, b=o.b, x0=20+a*u, y0=20+(a+b)*u, A=a*u, Bv=b*u; let g='';
    const poly=(pts,f)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${f}" stroke="${INK}" stroke-width="1.6"/>`;
    g+=poly([[x0,y0],[x0-A,y0],[x0-A,y0-A],[x0,y0-A]],SH)+poly([[x0,y0],[x0+Bv,y0],[x0+Bv,y0+Bv],[x0,y0+Bv]],SH2)+poly([[x0,y0-A],[x0+Bv,y0],[x0+Bv+A,y0-Bv],[x0+A,y0-A-Bv]],'#e6e1f5');
    g+=`<polygon points="${x0},${y0} ${x0+Bv},${y0} ${x0},${y0-A}" fill="#fff" stroke="${INK}" stroke-width="2.4"/><path d="M${x0+12} ${y0} L${x0+12} ${y0-12} L${x0} ${y0-12}" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
    g+=t(x0-A/2,y0-A/2+5,o.la||`a² = ${a*a}`,{fs:14,b:true})+t(x0+Bv/2,y0+Bv/2+5,o.lb||`b² = ${b*b}`,{fs:14,b:true})+t(x0+(A+Bv)/2,y0-(A+Bv)/2+5,o.lc||`c² = ${a*a+b*b}`,{fs:14,b:true});
    g+=t(x0+6,y0-A/2+5,a,{a:'start',fs:13,b:true,c:TEAL})+t(x0+Bv/2,y0-6,b,{fs:13,b:true,c:TEAL});
    return svg(x0+(a+b)*u+20,y0+Bv+20,g); }
  /* ---- parallel lines cut by a transversal ---- */
  function transversal(o={}){ const g0=[60,90], g1=[60,190]; let g=line(30,90,470,90,{w:2.2})+line(30,190,470,190,{w:2.2})+arrowVec(478,90,1,0,INK)+arrowVec(478,190,1,0,INK);
    const P1=[230,90], P2=[170,190]; g+=line(260,40,140,240,{w:2.2});
    const arc=(p,a0,a1,c)=>{ const r=24, s=[p[0]+r*Math.cos(a0),p[1]+r*Math.sin(a0)], e=[p[0]+r*Math.cos(a1),p[1]+r*Math.sin(a1)]; return `<path d="M${s[0]} ${s[1]} A${r} ${r} 0 0 1 ${e[0]} ${e[1]}" fill="none" stroke="${c}" stroke-width="2.6"/>`; };
    const ang=Math.atan2(-100,60); /* direction up the transversal */
    g+=arc(P1,ang,0,TEAL)+arc(P2,ang,0,TEAL)+arc(P1,Math.PI,ang+Math.PI*2,GOLD)+arc(P2,Math.PI,ang+Math.PI*2,GOLD);
    g+=t(P1[0]+30,P1[1]-14,o.a||'1',{fs:14,b:true,c:TEAL})+t(P2[0]+30,P2[1]-14,o.b||'5',{fs:14,b:true,c:TEAL})+t(P1[0]-34,P1[1]-8,o.c||'2',{fs:14,b:true,c:GOLD})+t(P2[0]-34,P2[1]-8,o.d||'6',{fs:14,b:true,c:GOLD});
    return svg(500,250,g); }
  return {solid3,mapping,pyth,transversal,numChart,qp,tenFrame,bond,clock,ruler,picto,cubes,svg,t,frac,lab,line,rect,circ,nl,stack,numberLine,tape,grid,area,groups,table,pv,bars,dotplot,poly,dotPaper,money,tri,beaker,pairs,sortSolids,blank,ineq,dnl,ratioTable,coord,counters,hundred,boxplot,histo,ftree,flow,venn,tree,pie,circleRD,tiles,solidPair,angles,arrowVec,TEAL,GOLD,INK};
})();
const sf=(n,d)=>`<span class="sfr"><span>${n}</span><span>${d}</span></span>`;
