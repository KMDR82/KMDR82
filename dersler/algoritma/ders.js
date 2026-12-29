/* Algoritma ve Programlamaya Giriş · slayt motoru ve etkileşimler */
window.W=window.W||{};window.D=window.D||{};window.H=window.H||{};
const A={
 $:(s,r=document)=>r.querySelector(s),$$:(s,r=document)=>[...r.querySelectorAll(s)],
 RM:matchMedia('(prefers-reduced-motion: reduce)').matches,draws:[],anims:[],
 reg(el,fn){A.draws.push(fn);try{fn()}catch(e){console.error(e)}},anim(el,fn){A.anims.push({el:el.closest?el.closest('section.s'):el,fn})},
 math(root){if(window.renderMathInElement)try{renderMathInElement(root,{delimiters:[{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true}],throwOnError:false})}catch(e){}},
 esc:s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),
 fmt(v){if(typeof v==='number'){if(!isFinite(v))return isNaN(v)?'NaN':(v>0?'∞':'−∞');if(Number.isInteger(v))return String(v);const s=String(v);return s.length>14?String(+v.toPrecision(12)):s}
  if(typeof v==='boolean')return v?'DOĞRU':'YANLIŞ';if(v===undefined)return '?';return '"'+v+'"'}
};
/* ================= sözde kod yorumlayıcı ================= */
const PS=(()=>{
 const ID=/[A-Za-zÇĞİÖŞÜçğıöşü_][A-Za-z0-9ÇĞİÖŞÜçğıöşü_]*/y,NUM=/\d+(?:\.\d+)?/y;
 const tok=src=>{const t=[];let i=0;const ops=['<=','>=','<>','!=','==','=','<','>','+','-','*','/','%','^','(',')','[',']',','];
  while(i<src.length){const c=src[i];if(/\s/.test(c)){i++;continue}
   if(c==='"'||c==='“'||c==='”'){let j=i+1;while(j<src.length&&!'"“”'.includes(src[j]))j++;t.push({k:'s',v:src.slice(i+1,j)});i=j+1;continue}
   NUM.lastIndex=i;let m=NUM.exec(src);if(m){t.push({k:'n',v:parseFloat(m[0])});i+=m[0].length;continue}
   ID.lastIndex=i;m=ID.exec(src);if(m){const w=m[0],u=w.toLocaleUpperCase('tr');t.push(['VE','VEYA','DEĞİL','DEGIL','MOD'].includes(u)?{k:'o',v:u.replace('DEGIL','DEĞİL')}:{k:'i',v:w});i+=w.length;continue}
   const o=ops.find(o=>src.startsWith(o,i));if(o){t.push({k:'o',v:o});i+=o.length;continue}
   throw new Error('Okunamayan karakter: '+c)}return t};
 function parse(src){const t=tok(src);let p=0;const pk=()=>t[p],is=v=>t[p]&&t[p].k==='o'&&t[p].v===v,eat=v=>{if(!is(v))throw new Error('Beklenen: '+v);p++};
  const OR=()=>{let a=AND();while(is('VEYA')){p++;const b=AND(),x=a;a=e=>x(e)||b(e)}return a},
   AND=()=>{let a=NOT();while(is('VE')){p++;const b=NOT(),x=a;a=e=>x(e)&&b(e)}return a},
   NOT=()=>{if(is('DEĞİL')){p++;const a=NOT();return e=>!a(e)}return CMP()},
   CMP=()=>{const a=ADD();for(const o of ['<=','>=','<>','!=','==','=','<','>'])if(is(o)){p++;const b=ADD();
     return {'<=':e=>a(e)<=b(e),'>=':e=>a(e)>=b(e),'<>':e=>a(e)!==b(e),'!=':e=>a(e)!==b(e),'==':e=>a(e)===b(e),'=':e=>a(e)===b(e),'<':e=>a(e)<b(e),'>':e=>a(e)>b(e)}[o]}return a},
   ADD=()=>{let a=MUL();while(is('+')||is('-')){const o=t[p++].v,b=MUL(),x=a;a=o==='+'?e=>{const l=x(e),r=b(e);return (typeof l==='string'||typeof r==='string')?String(l)+String(r):l+r}:e=>x(e)-b(e)}return a},
   MUL=()=>{let a=POW();while(is('*')||is('/')||is('%')||is('MOD')){const o=t[p++].v,b=POW(),x=a;
     a=o==='*'?e=>x(e)*b(e):o==='/'?e=>{const d=b(e);if(d===0)throw new Error('Sıfıra bölme');return x(e)/d}:e=>{const d=b(e);if(d===0)throw new Error('Sıfıra göre mod');return x(e)%d}}return a},
   POW=()=>{const a=UN();if(is('^')){p++;const b=UN();return e=>Math.pow(a(e),b(e))}return a},
   UN=()=>{if(is('-')){p++;const a=UN();return e=>-a(e)}return PRI()},
   PRI=()=>{const k=pk();if(!k)throw new Error('İfade eksik');
    if(k.k==='n'||k.k==='s'){p++;return ()=>k.v}
    if(is('(')){p++;const a=OR();eat(')');return a}
    if(k.k==='i'){p++;const nm=k.v;
     if(is('(')){p++;const args=[];if(!is(')')){args.push(OR());while(is(',')){p++;args.push(OR())}}eat(')');const U=nm.toLocaleUpperCase('tr');
      const F={TAM:Math.trunc,KOK:Math.sqrt,MUTLAK:Math.abs,YUVARLA:Math.round,KARE:x=>x*x,'ÜS':Math.pow,US:Math.pow,FAK:x=>{let f=1;for(let i=2;i<=x;i++)f*=i;return f}}[U];if(!F)throw new Error('Bilinmeyen işlev: '+nm);return e=>F(...args.map(f=>f(e)))}
     if(is('[')){p++;const ix=OR();eat(']');return e=>{const i=ix(e),a=e.v[nm];if(!a||typeof a!=='object'||!(i in a))throw new Error(nm+'['+i+'] tanımsız: bu hücreye değer atanmadı');return a[i]}}
     return e=>{if(!(nm in e.v))throw new Error(nm+' tanımsız: değer atanmadan kullanıldı');return e.v[nm]}}
    throw new Error('Beklenmeyen: '+k.v)};
  const f=OR();if(p<t.length)throw new Error('Fazla parça: '+t[p].v);return f}
 const cache=new Map();const ev=(src,e)=>{let f=cache.get(src);if(!f){f=parse(src);cache.set(src,f)}return f(e)};
 const split=(s,ch)=>{const r=[];let d=0,q=false,b='';for(const c of s){if('"“”'.includes(c))q=!q;if(!q){if('(['.includes(c))d++;if(')]'.includes(c))d--}if(c===ch&&!d&&!q){r.push(b);b=''}else b+=c}r.push(b);return r.map(x=>x.trim()).filter(x=>x!=='')};
 /* tek komut: döndürür {goto}|{stop}|undefined */
 function exec(st,e){st=st.trim().replace(/\s+/g,' ');if(!st)return;const U=st.toLocaleUpperCase('tr');
  if(/^(SON|DUR|BİTİR)$/.test(U))return {stop:true};
  if(/^BAŞLA$/.test(U))return;
  let m=U.match(/^GİT\s+(\d+)$/)||U.match(/^(\d+)\s*\.\s*(?:ADIMA\s+)?GİT$/);if(m)return {goto:+m[1]};
  m=st.match(/^EĞER\s+(.+?)\s+İSE\s+(.+?)(?:\s+DEĞİLSE\s+(.+))?$/);
  if(m){const br=ev(m[1],e)?m[2]:m[3];if(br==null)return;let parts=split(br,'|');
   if(parts.length===1){const c=split(br,',');if(c.length>1&&c.every(x=>/^[A-Za-zÇĞİÖŞÜçğıöşü_][\wÇĞİÖŞÜçğıöşü]*\s*(\[.+\])?\s*=[^=]/.test(x)||/GİT$/.test(x.toLocaleUpperCase('tr'))))parts=c}
   let r;for(const s of parts){r=exec(s,e);if(r)return r}return}
  if(U.startsWith('OKU '))return oku(st.slice(4),e);
  if(U.startsWith('YAZ '))return yaz(st.slice(4),e);
  m=st.match(/^(.+?)\s+(OKU|YAZ|YAZDIR)$/i);if(m&&!/=[^=]*$/.test(m[1].replace(/[<>!]=|==/g,'')))return m[2].toUpperCase()==='OKU'?oku(m[1],e):yaz(m[1],e);
  if(m&&/["“”]/.test(m[1]))return yaz(m[1],e);
  m=st.match(/^([A-Za-zÇĞİÖŞÜçğıöşü_][\wÇĞİÖŞÜçğıöşü]*)\s*(?:\[(.+)\])?\s*=\s*(.+)$/);
  if(m){const v=ev(m[3],e);if(m[2]!==undefined){const i=ev(m[2],e);(e.v[m[1]]=e.v[m[1]]&&typeof e.v[m[1]]==='object'?e.v[m[1]]:{})[i]=v}else e.v[m[1]]=v;e.chg.add(m[1]);return}
  throw new Error('Anlaşılmayan komut: '+st)}
 function oku(list,e){for(const n of split(list,',')){if(!e.inq.length)throw new Error('Giriş kalmadı: '+n+' için yeni değer girin');const x=e.inq.shift();
    const mm=n.match(/^(.+?)\[(.+)\]$/);if(mm){const i=ev(mm[2],e);(e.v[mm[1]]=e.v[mm[1]]||{})[i]=x;e.chg.add(mm[1])}else{e.v[n]=x;e.chg.add(n)}}}
 function yaz(list,e){e.out.push(split(list,',').map(x=>{const v=ev(x,e);return typeof v==='number'?A.fmt(v):String(v)}).join(' '))}
 const run=(src,e)=>{let r;for(const s of split(src,';')){r=exec(s,e);if(r)return r}};
 const parseIn=s=>split(String(s||'').replace(/\n/g,','),',').map(x=>{x=x.trim();const n=Number(x.replace(',','.'));return x!==''&&!isNaN(n)?n:x.replace(/^"|"$/g,'')});
 return {ev,run,parseIn,split}})();

/* ================= izleme paneli (ortak) ================= */
function tracePanel(side,o){
 side.innerHTML=(o.bugq?`<div class="bugq">${o.bugq}</div>`:'')+
 (o.hasIn?`<div class="inp"><label>${o.inLabel||'Klavyeden girilecek değerler (virgülle ayırın)'}</label><input class="tx" value="${A.esc(o.inVal)}" spellcheck="false"></div>`:'')+
 `<div class="seg"><button type="button" class="pri b-step">Adım</button><button type="button" class="b-play">Oynat</button><button type="button" class="b-reset">Baştan</button></div>
 <div class="msg"></div><div class="vbox"><table class="vt"><tbody></tbody></table></div><div class="sm mute">Ekran çıktısı</div><div class="obox"></div>`+(o.extra||'');
 const q=s=>A.$(s,side);return {inp:q('input.tx'),step:q('.b-step'),play:q('.b-play'),reset:q('.b-reset'),msg:q('.msg'),vt:q('.vt tbody'),out:q('.obox'),
  show(e){const rows=[];for(const k of Object.keys(e.v)){const v=e.v[k];if(v&&typeof v==='object'){for(const i of Object.keys(v).sort((a,b)=>a-b))rows.push([k+'['+i+']',A.fmt(v[i]),e.chg.has(k)])}else rows.push([k,A.fmt(v),e.chg.has(k)])}
   this.vt.innerHTML=rows.length?rows.map(r=>`<tr class="${r[2]?'chg':''}"><td>${A.esc(r[0])}</td><td>${A.esc(r[1])}</td></tr>`).join(''):'<tr><td colspan="2" class="mute" style="font-family:Inter">Henüz değişken yok</td></tr>';
   this.out.textContent=e.out.join('\n');this.out.scrollTop=1e6}}}
function stepper(P,ctl){/* ctl: {reset(), step()->'run'|'end'|'err'} */
 let tm=0;const stop=()=>{clearInterval(tm);tm=0;P.play.textContent='Oynat'};
 P.step.onclick=()=>{stop();ctl.step()};
 P.play.onclick=()=>{if(tm){stop();return}P.play.textContent='Durdur';tm=setInterval(()=>{if(ctl.step()!=='run')stop()},A.RM?150:420)};
 P.reset.onclick=()=>{stop();ctl.reset()};if(P.inp)P.inp.onchange=()=>{stop();ctl.reset()};return stop}

/* ================= numaralı adım listesi ================= */
W.alg=(el,A_)=>{const S=D[el.dataset.k];if(!S){el.textContent='Veri yok';return}
 el.classList.add('tr');if(S.bug)el.classList.add('bug');
 el.innerHTML='<div class="lst" role="list"></div><div class="side"></div>';const lst=A.$('.lst',el),side=A.$('.side',el);
 let fixed=false,steps=S.steps;let e,pc,n,done;
 const P=tracePanel(side,{bugq:S.bug?'Hata nerede? Hatalı adıma tıklayın.':'',hasIn:S.in!==undefined,inVal:S.in||'',inLabel:S.inl,
  extra:S.bug?`<div class="seg"><button type="button" class="b-why">Açıklamayı göster</button><button type="button" class="b-fix">Düzeltilmiş hali</button></div><div class="hid why box"></div>`:''});
 const draw=()=>{lst.innerHTML=steps.map((s,i)=>`<div class="ln" role="listitem" data-i="${i}"><span class="no">${A.esc(s[0])}</span><span>${A.esc(s[1])}</span></div>`).join('');
  if(S.bug&&!fixed)A.$$('.ln',lst).forEach(r=>r.onclick=()=>{const s=steps[+r.dataset.i];const ok=S.bug.includes(s[0]);r.classList.add(ok?'ok':'no');
   P.msg.className='msg '+(ok?'good':'bad');P.msg.textContent=ok?'Doğru buldunuz. Açıklamayı okuyun.':'Bu adım doğru çalışıyor. Başka bir adıma bakın.';if(ok)showWhy()});
  if(fixed&&S.fixmark)A.$$('.ln',lst).forEach(r=>{if(S.fixmark.includes(steps[+r.dataset.i][0]))r.classList.add('fix')})};
 const hl=()=>{A.$$('.ln',lst).forEach((r,i)=>r.classList.toggle('cur',i===pc&&!done));const c=A.$('.ln.cur',lst);if(c){const t=c.offsetTop-lst.clientHeight/2;lst.scrollTo({top:t,behavior:'instant'})}};
 const reset=()=>{e={v:{},inq:PS.parseIn(P.inp?P.inp.value:''),out:[],chg:new Set()};pc=0;n=0;done=false;P.msg.className='msg';P.msg.textContent=S.norun?'Adımları okuyun ve hatalı olana tıklayın.':'Adım\'a basın: ilk adım çalışacak.';P.show(e);hl()};
 if(S.norun){[P.step.parentElement,A.$('.vbox',side),A.$('.obox',side),A.$('.sm.mute',side)].forEach(x=>x&&x.remove())}
 const lim=S.lim||400;
 const step=()=>{if(done)return 'end';const s=steps[pc];e.chg=new Set();n++;
  try{const r=PS.run(s[2]||'',e);P.show(e);
   if(r&&r.stop){done=true;P.msg.className='msg good';P.msg.textContent=`Algoritma ${n} adımda bitti (adım ${s[0]}).`;hl();return 'end'}
   if(r&&r.goto!==undefined){const j=steps.findIndex(x=>+x[0]===r.goto);if(j<0)throw new Error(r.goto+'. adım listede yok');pc=j}else pc++;
   if(pc>=steps.length){done=true;P.msg.className='msg bad';P.msg.textContent='Liste bitti ama SON adımı yok: algoritma nerede biteceğini söylemiyor.';hl();return 'end'}
   if(n>=lim){done=true;P.msg.className='msg bad';P.msg.textContent=`${lim} adım çalıştı ve algoritma bitmedi: sonsuz döngü olabilir.`;hl();return 'end'}
   P.msg.className='msg';P.msg.textContent=`${n}. çalıştırılan adım: ${s[0]}. Sıradaki: ${steps[pc][0]}`;hl();return 'run'}
  catch(err){done=true;P.msg.className='msg bad';P.msg.textContent=`Adım ${s[0]}: ${err.message}`;P.show(e);hl();return 'err'}};
 const stop=stepper(P,{reset,step});
 const showWhy=()=>{const w=A.$('.why',side);if(w){w.innerHTML=S.why;w.classList.add('show');A.math(w)}};
 if(S.bug){A.$('.b-why',side).onclick=showWhy;const bf=A.$('.b-fix',side);
  bf.onclick=()=>{stop();fixed=!fixed;steps=fixed?S.fix:S.steps;bf.textContent=fixed?'Hatalı hali':'Düzeltilmiş hali';if(fixed&&S.fixIn!==undefined&&P.inp)P.inp.value=S.fixIn;el.classList.toggle('bug',!fixed);draw();reset()};
  if(!S.fix)bf.remove()}
 draw();reset()};

/* ================= akış çizgesi ================= */
const FL={GX:200,GY:78,PX:24,PY:20};
function flowSVG(S){const {GX,GY,PX,PY}=FL;const pos={};let mx=0,my=0;
 const nodes=S.nodes.map(n=>{const w=n.w||(n.ty==='dec'?178:160),h=n.h||(n.ty==='dec'?64:46);const cx=PX+n.x*GX+GX/2,cy=PY+n.y*GY+GY/2;mx=Math.max(mx,cx+w/2);my=Math.max(my,cy+h/2);pos[n.id]={cx,cy,w,h,ty:n.ty};return n});
 const port=(id,p)=>{const q=pos[id];return {t:[q.cx,q.cy-q.h/2],b:[q.cx,q.cy+q.h/2],l:[q.cx-q.w/2,q.cy],r:[q.cx+q.w/2,q.cy]}[p]};
 const shape=(n)=>{const q=pos[n.id],x=q.cx-q.w/2,y=q.cy-q.h/2,w=q.w,h=q.h;
  switch(n.ty){case 'start':case 'end':return `<rect class="sh st" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}"/>`;
   case 'dec':return `<polygon class="sh dec" points="${q.cx},${y} ${x+w},${q.cy} ${q.cx},${y+h} ${x},${q.cy}"/>`;
   case 'io':return `<polygon class="sh io" points="${x+16},${y} ${x+w},${y} ${x+w-16},${y+h} ${x},${y+h}"/>`;
   case 'disp':return `<path class="sh disp" d="M${x} ${q.cy} L${x+22} ${y} L${x+w-24} ${y} Q${x+w+6} ${q.cy} ${x+w-24} ${y+h} L${x+22} ${y+h} Z"/>`;
   case 'prn':return `<path class="sh disp" d="M${x} ${y} H${x+w} V${y+h-8} Q${x+w*0.75} ${y+h-22} ${x+w/2} ${y+h-8} T${x} ${y+h-6} Z"/>`;
   case 'conn':return `<circle class="sh" cx="${q.cx}" cy="${q.cy}" r="${h/2}"/>`;
   case 'loop':return `<polygon class="sh dec" points="${x+18},${y} ${x+w-18},${y} ${x+w},${q.cy} ${x+w-18},${y+h} ${x+18},${y+h} ${x},${q.cy}"/>`;
   case 'pre':return `<rect class="sh" x="${x}" y="${y}" width="${w}" height="${h}"/><path class="ed" d="M${x+12} ${y}V${y+h}M${x+w-12} ${y}V${y+h}"/>`;
   default:return `<rect class="sh" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`}};
 const txt=(n)=>{const q=pos[n.id],L=String(n.t).split('\n');return L.map((l,i)=>`<text x="${q.cx}" y="${q.cy+(i-(L.length-1)/2)*18}">${A.esc(l)}</text>`).join('')};
 const edges=S.edges.map((e,k)=>{const a=port(e.f,e.fp||'b'),b=port(e.t,e.tp||'t');const v=(e.v||[]).map(([x,y])=>[PX+x*GX+GX/2,PY+y*GY+GY/2]);
  const P=[a,...v,b],Q=[a];const fv=(e.fp||'b').match(/[tb]/),tv=(e.tp||'t').match(/[tb]/);
  for(let i=1;i<P.length;i++){const p=Q[Q.length-1],c=P[i];if(Math.abs(p[0]-c[0])>.5&&Math.abs(p[1]-c[1])>.5){
    const first=i===1,last=i===P.length-1;
    if(first&&last){if(fv&&tv){const m=(p[1]+c[1])/2;Q.push([p[0],m],[c[0],m])}else if(!fv&&!tv){const m=(p[0]+c[0])/2;Q.push([m,p[1]],[m,c[1]])}else if(fv)Q.push([p[0],c[1]]);else Q.push([c[0],p[1]])}
    else if(first)Q.push(fv?[p[0],c[1]]:[c[0],p[1]]);else if(last)Q.push(tv?[c[0],p[1]]:[p[0],c[1]]);else Q.push([c[0],p[1]])}Q.push(c)}
  Q.forEach(p=>{mx=Math.max(mx,p[0]);my=Math.max(my,p[1])});
  const d='M'+Q.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');const z=Q[Q.length-1],y0=Q[Q.length-2],ang=Math.atan2(z[1]-y0[1],z[0]-y0[0]);
  const ah=`<path class="arh" d="M${z[0]} ${z[1]} L${z[0]-11*Math.cos(ang-0.4)} ${z[1]-11*Math.sin(ang-0.4)} L${z[0]-11*Math.cos(ang+0.4)} ${z[1]-11*Math.sin(ang+0.4)} Z"/>`;
  let lb='';if(e.l){const fp=e.fp||'b';const lx=a[0]+(fp==='l'?-40:fp==='r'?8:8),ly=a[1]+(fp==='b'?14:fp==='t'?-12:-10);lb=`<text class="el" x="${lx}" y="${ly}">${A.esc(e.l)}</text>`}
  const id=e.id||('e'+k);return `<g class="eg" data-id="${id}"><path class="hit" d="${d}"/><path class="ed" d="${d}"/>${ah}${lb}</g>`}).join('');
 const nd=nodes.map(n=>`<g class="nd" data-id="${n.id}">${shape(n)}${txt(n)}</g>`).join('');
 return {svg:`<svg viewBox="0 0 ${Math.ceil(mx+PX)} ${Math.ceil(my+PY)}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${A.esc(S.alt||'Akış çizgesi')}">${edges}${nd}</svg>`}}
W.flow=(el)=>{const S0=D[el.dataset.k];if(!S0){el.textContent='Veri yok';return}
 el.classList.add('tr');const viewOnly=el.dataset.view==='1';
 el.innerHTML=`<div class="fl${S0.bug?' bug':''}"></div>`+(viewOnly?'':'<div class="side"></div>');const fl=A.$('.fl',el),side=A.$('.side',el);
 let S=S0,fixed=false,e,cur,n,done,P;
 const draw=()=>{fl.innerHTML=flowSVG(S).svg;fl.classList.toggle('bug',!!(S0.bug&&!fixed));
  if(S0.bug&&!fixed)A.$$('g.nd,g.eg',fl).forEach(g=>g.onclick=()=>{const ok=S0.bug.includes(g.dataset.id);g.classList.add(ok?'ok':'no');P.msg.className='msg '+(ok?'good':'bad');
   P.msg.textContent=ok?'Doğru buldunuz. Açıklamayı okuyun.':'Burası doğru çalışıyor. Başka bir kutuya ya da oka bakın.';if(ok)showWhy()})};
 draw();if(viewOnly)return;
 P=tracePanel(side,{bugq:S0.bug?'Hata nerede? Hatalı kutuya ya da oka tıklayın.':'',hasIn:S0.in!==undefined,inVal:S0.in||'',inLabel:S0.inl,
  extra:S0.bug?`<div class="seg"><button type="button" class="b-why">Açıklamayı göster</button><button type="button" class="b-fix">Düzeltilmiş hali</button></div><div class="hid why box"></div>`:''});
 const node=id=>S.nodes.find(x=>x.id===id),outs=id=>S.edges.filter(x=>x.f===id);
 const hl=(eid)=>{A.$$('g.nd',fl).forEach(g=>g.classList.toggle('cur',!done&&g.dataset.id===cur));A.$$('g.eg',fl).forEach(g=>g.classList.toggle('ed-cur',g.dataset.id===eid))};
 const reset=()=>{e={v:{},inq:PS.parseIn(P.inp?P.inp.value:''),out:[],chg:new Set()};cur=(S.nodes.find(x=>x.ty==='start')||S.nodes[0]).id;n=0;done=false;P.msg.className='msg';P.msg.textContent='Adım\'a basın: BAŞLA kutusundan çıkılacak.';P.show(e);hl()};
 const lim=S0.lim||600;
 const step=()=>{if(done)return 'end';const nd=node(cur);e.chg=new Set();n++;
  try{let nx;if(nd.ty==='end'){done=true;P.msg.className='msg good';P.msg.textContent=`Akış ${n} adımda SON kutusuna ulaştı.`;hl();return 'end'}
   if(nd.ty==='dec'){const c=!!PS.ev(nd.r,e);const o=outs(cur);nx=o.find(x=>(c?/^(E|Evet|D|Doğru)/i:/^(H|Hayır|Y|Yanlış)/i).test(x.l||''));
    P.msg.className='msg';P.msg.textContent=`${nd.r.replace(/\s+/g,' ')} → ${c?'Evet':'Hayır'}`}
   else{if(nd.r)PS.run(nd.r,e);const o=outs(cur);nx=o[0];P.msg.className='msg';P.msg.textContent=`${n}. adım: ${String(nd.t).replace(/\n/g,' ')}`}
   P.show(e);if(!nx){done=true;P.msg.className='msg bad';P.msg.textContent='Bu kutudan çıkan ok yok: akış burada takıldı.';hl();return 'end'}
   cur=nx.t;hl(nx.id||('e'+S.edges.indexOf(nx)));
   if(n>=lim){done=true;P.msg.className='msg bad';P.msg.textContent=`${lim} kutu çalıştı ve SON'a ulaşılmadı: sonsuz döngü olabilir.`;hl();return 'end'}return 'run'}
  catch(err){done=true;P.msg.className='msg bad';P.msg.textContent=`${String(nd.t).replace(/\n/g,' ')}: ${err.message}`;P.show(e);hl();return 'err'}};
 const stop=stepper(P,{reset,step});
 const showWhy=()=>{const w=A.$('.why',side);if(w){w.innerHTML=S0.why;w.classList.add('show');A.math(w)}};
 if(S0.bug){A.$('.b-why',side).onclick=showWhy;const bf=A.$('.b-fix',side);if(!S0.fix)bf.remove();else bf.onclick=()=>{stop();fixed=!fixed;S=fixed?S0.fix:S0;bf.textContent=fixed?'Hatalı hali':'Düzeltilmiş hali';draw();reset()}}
 reset()};

/* ================= sayı tabanları ================= */
W.bits=(el)=>{const n=+(el.dataset.n||8),tg=el.dataset.target?+el.dataset.target:null;let b=Array(n).fill(0);
 el.innerHTML=`<div class="bits"></div><div class="row" style="align-items:center;gap:18px;margin-top:8px"><div><div class="sm mute">Onluk değer</div><div class="big"></div></div><div class="sum mono sm" style="flex:3"></div></div>`+(tg!=null?`<div class="msg"></div>`:'');
 const bx=A.$('.bits',el),big=A.$('.big',el),sum=A.$('.sum',el),msg=A.$('.msg',el);
 bx.innerHTML=b.map((_,i)=>`<div class="bit"><button type="button" aria-label="2 üzeri ${n-1-i} biti">0</button><span>2<sup>${n-1-i}</sup>=${2**(n-1-i)}</span></div>`).join('');
 const up=()=>{let v=0;const t=[];b.forEach((x,i)=>{if(x){v+=2**(n-1-i);t.push(2**(n-1-i))}});A.$$('button',bx).forEach((k,i)=>{k.textContent=b[i];k.classList.toggle('on',!!b[i])});big.textContent=v;sum.textContent=t.length?t.join(' + ')+' = '+v:'Bitlere tıklayın.';
  if(msg){msg.className='msg'+(v===tg?' good':'');msg.textContent=v===tg?`Tamam: ${tg} = ${b.join('')} (ikili)`:`Hedef: ${tg}. Şu an: ${v}`}};
 A.$$('button',bx).forEach((k,i)=>k.onclick=()=>{b[i]^=1;up()});up()};
W.divtab=(el)=>{el.innerHTML=`<div class="row" style="gap:14px;align-items:flex-end;flex:none"><label class="sl" style="flex:none;width:150px"><span class="lb">Onluk sayı</span><input class="tx" type="number" min="0" max="99999" value="${el.dataset.v||155}"></label>
 <label class="sl" style="flex:none;width:130px"><span class="lb">Hedef taban</span><select class="tx"><option>2</option><option>8</option><option>16</option></select></label><button type="button" class="pri b-n">Sonraki bölme</button><button type="button" class="b-a">Hepsi</button><button type="button" class="b-r">Baştan</button></div>
 <div class="row" style="gap:24px;margin-top:10px;align-items:flex-start"><table class="dv"><thead><tr><th>Bölünen</th><th>÷ taban</th><th>Bölüm</th><th>Kalan</th></tr></thead><tbody></tbody></table><div style="flex:1"><div class="sm mute">Kalanlar aşağıdan yukarıya okunur</div><div class="big res">…</div><div class="sm mute chk"></div></div></div>`;
 const inp=A.$('input',el),sel=A.$('select',el),tb=A.$('tbody',el),res=A.$('.res',el),chk=A.$('.chk',el);let rows=[],k=0;const D16='0123456789ABCDEF';
 const calc=()=>{let x=Math.max(0,Math.floor(+inp.value||0)),b=+sel.value;rows=[];do{rows.push([x,b,Math.floor(x/b),x%b]);x=Math.floor(x/b)}while(x>0);k=0;show()};
 const show=()=>{tb.innerHTML=rows.slice(0,k).map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td class="k">${D16[r[3]]}</td></tr>`).join('');
  res.textContent=k<rows.length?(k?'…':'…'):rows.map(r=>D16[r[3]]).reverse().join('');chk.textContent=k>=rows.length?`Sağlama: ${(+inp.value>>>0).toString(+sel.value).toUpperCase()} (${sel.value} tabanında)`:`${rows.length} bölmenin ${k} tanesi yapıldı. Bölüm 0 olunca durulur.`};
 A.$('.b-n',el).onclick=()=>{if(k<rows.length)k++;show()};A.$('.b-a',el).onclick=()=>{k=rows.length;show()};A.$('.b-r',el).onclick=()=>{k=0;show()};inp.oninput=calc;sel.onchange=calc;calc()};
/* ================= mantık ve karşılaştırma ================= */
W.logic=(el)=>{let a=true,b=false;el.innerHTML=`<div class="row" style="gap:12px;flex:none"><button type="button" class="ba"></button><button type="button" class="bb"></button></div>
 <table class="t" style="margin-top:12px"><thead><tr><th>A</th><th>B</th><th>A VE B</th><th>A VEYA B</th><th>DEĞİL A</th></tr></thead><tbody></tbody></table>`;
 const tb=A.$('tbody',el),ba=A.$('.ba',el),bb=A.$('.bb',el),T=v=>v?'Doğru (1)':'Yanlış (0)';
 const up=()=>{ba.textContent='A = '+T(a);bb.textContent='B = '+T(b);ba.classList.toggle('on',a);bb.classList.toggle('on',b);
  tb.innerHTML=[[0,0],[0,1],[1,0],[1,1]].map(([x,y])=>`<tr class="${(!!x===a&&!!y===b)?'hi':''}"><td>${x}</td><td>${y}</td><td>${x&y}</td><td>${x|y}</td><td>${x?0:1}</td></tr>`).join('')};
 ba.onclick=()=>{a=!a;up()};bb.onclick=()=>{b=!b;up()};up()};
W.cmp=(el)=>{const S=D[el.dataset.k];el.innerHTML=`<div class="col" style="gap:10px">${S.vars.map(([v,mn,mx,val])=>`<label class="sl"><span class="lb"><span>${v}</span><output>${val}</output></span><input type="range" min="${mn}" max="${mx}" step="1" value="${val}" data-v="${v}"></label>`).join('')}
 <table class="t"><tbody>${S.ex.map(x=>`<tr><td class="mono">${A.esc(x)}</td><td class="r"></td></tr>`).join('')}</tbody></table></div>`;
 const up=()=>{const e={v:{}};A.$$('input',el).forEach(i=>{e.v[i.dataset.v]=+i.value;i.previousElementSibling.lastElementChild.textContent=i.value});
  A.$$('tbody tr',el).forEach((r,k)=>{let v;try{v=PS.ev(S.ex[k],e)}catch(err){v=err.message}r.lastElementChild.innerHTML=typeof v==='boolean'?(v?'<span class="tick">DOĞRU</span>':'<span class="cross">YANLIŞ</span>'):A.esc(A.fmt(v))})};
 A.$$('input',el).forEach(i=>i.oninput=up);up()};

/* ================= Windows Forms benzeri pencere ================= */
const CS={toInt(s,nm){s=String(s).trim();if(!/^[+-]?\d+$/.test(s))throw new Error(`FormatException: "${s}" tamsayıya çevrilemedi${nm?' ('+nm+')':''}. Kutuya sayı girin.`);return parseInt(s,10)},
 toDbl(s,nm){s=String(s).trim().replace(',','.');if(s===''||isNaN(+s))throw new Error(`FormatException: "${s}" ondalıklı sayıya çevrilemedi${nm?' ('+nm+')':''}.`);return +s},
 str(v){if(typeof v==='number'){if(isNaN(v))return 'NaN';if(!isFinite(v))return v>0?'∞':'-∞';const r=+v.toPrecision(15),a=Math.abs(r);if(r!==0&&(a>=1e15||a<1e-5)){let [m,e]=r.toExponential().split('e');m=String(+(+m).toPrecision(15)).replace('.',',');const n=Math.abs(+e);return m+'E'+(+e<0?'-':'+')+(n<10?'0':'')+n}return String(r).replace('.',',')}return String(v)}};
W.form=(el)=>{const S=D[el.dataset.k];if(!S){el.textContent='Veri yok';return}
 el.classList.add('win');const id=n=>`<span class="nm">${n}</span>`;
 el.innerHTML=`<div class="tb"><span class="ic"></span>${A.esc(S.title||'Form1')}<span class="x">–□✕</span></div><div class="bd">${S.q?`<div class="full" style="font-size:15px;font-weight:600">${S.q}</div>`:''}${S.rows.map(r=>{
  const [lab,c]=r;let h='';if(c.t==='text')h=`<input data-n="${c.n}" value="${A.esc(c.v||'')}" aria-label="${A.esc(lab||c.n)}">`;
  else if(c.t==='combo')h=`<select data-n="${c.n}" aria-label="${A.esc(lab||c.n)}">${(c.items||[]).map(x=>`<option>${A.esc(x)}</option>`).join('')}</select>`;
  else if(c.t==='btn')return `<div class="full"><button type="button" class="wb" data-n="${c.n}" style="min-width:160px">${A.esc(c.v)}</button>${S.names?id(c.n):''}</div>`;
  else if(c.t==='out')return `<div class="full"><div class="lbl res" data-n="${c.n}">${A.esc(c.v||'')}</div>${S.names?id(c.n):''}</div>`;
  return `<span>${A.esc(lab)}${S.names?id(c.lname||''):''}</span><span>${h}${S.names?id(c.n):''}</span>`}).join('')}
 ${S.ib?`<div class="full" style="border-top:1px dashed var(--line);padding-top:8px"><label class="sm mute">InputBox ile sırayla girilecek değerler (virgülle)</label><input data-ib value="${A.esc(S.ib)}"><button type="button" class="wb" data-load style="margin-top:6px">Formu aç (Load olayı)</button></div>`:''}
 <div class="full err msg bad" role="alert"></div></div>`;
 const g=n=>{const c=A.$(`[data-n="${n}"]`,el);if(!c)throw new Error(n+' adlı kontrol formda yok');return c.tagName==='DIV'?c.textContent:c.value};
 const s=(n,v)=>{const c=A.$(`[data-n="${n}"]`,el);if(!c)throw new Error(n+' adlı kontrol formda yok');if(c.tagName==='DIV')c.textContent=v;else c.value=v};
 const err=A.$('.err',el);const runH=(key)=>{err.textContent='';let q=S.ib?PS.split(A.$('[data-ib]',el).value,','):[];
  const ib=()=>{if(!q.length)throw new Error('InputBox için girilecek değer kalmadı: alt kutuya değer ekleyin.');return q.shift()};
  try{H[key](g,s,ib,CS)}catch(x){err.textContent=x.message}};
 A.$$('button.wb[data-n]',el).forEach(b=>b.onclick=()=>runH(S.h||b.dataset.n));const ld=A.$('[data-load]',el);if(ld)ld.onclick=()=>runH(S.h)};

/* ================= C# kod izleme ================= */
W.ct=(el)=>{const S=D[el.dataset.k];el.classList.add('ct');
 el.innerHTML=`<pre class="code cs lines" data-lang="cs">${A.esc(S.code)}</pre><div class="side"></div>`;const side=A.$('.side',el);
 const P=tracePanel(side,{hasIn:S.in!==undefined,inVal:S.in||'',inLabel:S.inl||'Girişler (virgülle)'});let tr=[],k=0;
 const pre=()=>A.$('pre',el);
 const hl=()=>{const st=tr[k-1];A.$$('.l',pre()).forEach((l,i)=>l.classList.toggle('hl',!!st&&i===st.l));const c=A.$('.l.hl',pre());if(c){const p=pre();p.scrollTop=c.offsetTop-p.clientHeight/2}};
 const reset=()=>{try{tr=H[S.h](PS.parseIn(P.inp?P.inp.value:''),S.L||{})}catch(x){tr=[{l:-1,v:{},o:'',err:x.message}]}k=0;P.msg.className='msg';P.msg.textContent='Adım\'a basın: sarı çizgi çalışacak satırı gösterir.';P.show({v:{},out:[],chg:new Set()});hl()};
 const step=()=>{if(k>=tr.length)return 'end';const st=tr[k++];const prev=k>1?tr[k-2].v:{};const chg=new Set(Object.keys(st.v).filter(x=>JSON.stringify(st.v[x])!==JSON.stringify(prev[x])));
  P.show({v:st.v,out:st.o?[st.o]:[],chg});hl();if(st.err){P.msg.className='msg bad';P.msg.textContent=st.err;return 'err'}
  if(k>=tr.length){P.msg.className='msg good';P.msg.textContent=st.end||'Program bitti.';return 'end'}P.msg.className='msg';P.msg.textContent=st.m||(k+'. adım');return 'run'};
 stepper(P,{reset,step});setTimeout(reset,0)};
/* izleme kaydedici: C# benzeri kodu JS ile canlandırırken kullanılır */
function REC(){const t=[];let o='';return {t,o:(s)=>{o+=s},set:(x)=>{o=x},at:(l,v,m)=>{if(t.length>2000)throw new Error('lim');t.push({l,v:JSON.parse(JSON.stringify(v)),o,m})},end:(m)=>{if(t.length)t[t.length-1].end=m}}}

/* ================= kapak animasyonu ================= */
D.hero=D.hero||{nodes:[{id:'a',ty:'start',t:'BAŞLA',x:0,y:0,w:130},{id:'b',ty:'io',t:'OKU N',x:0,y:1},{id:'c',t:'T=0 , I=1',x:0,y:2},{id:'d',ty:'dec',t:'I <= N ?',x:0,y:3},
 {id:'e',t:'T = T + I',x:0,y:4},{id:'f',t:'I = I + 1',x:0,y:5},{id:'g',ty:'disp',t:'YAZ T',x:1,y:4},{id:'h',ty:'start',t:'SON',x:1,y:5,w:130}],
 edges:[{f:'a',t:'b'},{f:'b',t:'c'},{f:'c',t:'d'},{f:'d',t:'e',l:'Evet'},{f:'e',t:'f'},{f:'f',t:'d',fp:'l',tp:'l',v:[[-0.62,5],[-0.62,3]]},{f:'d',t:'g',fp:'r',l:'Hayır'},{f:'g',t:'h'}]};
W.hero=(el)=>{const S=D[el.dataset.k||'hero'];const sv=flowSVG({...S,nodes:S.nodes.map(n=>({...n,x:n.x+0.7}))}).svg;el.innerHTML=sv+'<div class="bin">01000001 01001100 01000111 01001111</div>';
 const order=['a','b','c','d','e','f','d','e','f','d','g','h'];let i=0;const tick=()=>{A.$$('g.nd',el).forEach(g=>g.classList.toggle('cur',g.dataset.id===order[i%order.length]));i++};tick();if(!A.RM)setInterval(tick,900)};
/* ================= kod renklendirme ================= */
function hiCode(p){const src=p.textContent.replace(/^\n/,'');const cs=p.dataset.lang==='cs';
 const re=cs?/(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)')|\b(private|public|static|void|object|int|double|float|string|bool|char|short|long|decimal|byte|const|for|while|do|if|else|switch|case|break|default|return|new|true|false|using|namespace|class|this|var)\b|\b(Convert|MessageBox|EventArgs|Math|Microsoft|DateTime|Random|Color|DialogResult|MessageBoxButtons|MessageBoxIcon|Interaction|VisualBasic)\b|\b(\d+(?:\.\d+)?)\b/g
  :/(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|\b(OKU|YAZ|EĞER|İSE|DEĞİLSE|GİT|SON|BAŞLA|VE|VEYA|DEĞİL|MOD)\b|()(\d+(?:\.\d+)?)/g;
 const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');let h='',last=0,m;
 while((m=re.exec(src))){if(m[0]===''){re.lastIndex++;continue}h+=esc(src.slice(last,m.index));const cl=m[1]?'cm':m[2]?'st':m[3]?'kw':m[4]?'ty':'nb';h+=`<span class="${cl}">${esc(m[0])}</span>`;last=re.lastIndex}h+=esc(src.slice(last));
 if(p.classList.contains('lines'))h=h.split('\n').map((l,i)=>`<span class="l" data-i="${i}">${l||' '}</span>`).join('\n');p.innerHTML=h;return src}

/* ================= slayt motoru ================= */
function boot(){
const {$,$$,RM}=A;const deck=$('#deck'),stage=$('#stage'),app=$('#app'),bar=$('#bar');
const slides=$$('section.s',deck),N=slides.length,WK=window.WEEK||{hours:[]};let cur=-1;
slides.forEach((s,i)=>{s.id='slayt-'+(i+1);const h=s.dataset.h;
 if(h&&!s.classList.contains('div')&&!s.classList.contains('cover')&&!s.querySelector('.tag')){const t=document.createElement('div');t.className='tag';t.textContent=h+'. saat · '+(WK.hours[h-1]||'');s.prepend(t)}
 if(!s.classList.contains('div')){const p=document.createElement('div');p.className='pn';p.textContent=(i+1)+' / '+N;s.appendChild(p)}
 if(s.classList.contains('div')&&!s.querySelector('svg')){let d='M0 90';for(let x=0;x<=2560;x+=8){const xx=x%1280;const y=xx<400?90:xx<460?30:xx<700?30+(xx-460)*0.25:xx<760?90:xx<900?150:90;d+=` L${x} ${y}`}
  s.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 2560 180" aria-hidden="true"><path class="wave" d="${d}"/></svg>`)}});
function fit(){const bw=app.clientWidth,bh=app.clientHeight,k=Math.min(bw/1280,bh/720);stage.style.transform=`scale(${k})`;stage.style.left=((bw-1280*k)/2)+'px';stage.style.top=((bh-720*k)/2)+'px'}
const ro=new ResizeObserver(fit);ro.observe(app);fit();
bar.innerHTML=`<button type="button" id="bp" aria-label="Önceki slayt">Önceki</button><span class="ctr" id="bc"></span><span class="hr" id="bh"></span><div id="prog" title="İlerleme"><i></i></div>
<button type="button" id="bt" class="hide-s" title="Tıkla: başlat/durdur · çift tıkla: sıfırla">Süre 00:00</button><button type="button" id="bo" class="hide-s">Slaytlar</button><button type="button" id="bn2" class="hide-s">Not</button><button type="button" id="bf" class="hide-s">Tam ekran</button><button type="button" id="bx" class="pri" aria-label="Sonraki slayt">Sonraki</button>`;
const notes=$('#notes'),ov=$('#ov');
function go(i,instant){i=Math.max(0,Math.min(N-1,i));deck.scrollTo({left:i*1280,behavior:(instant||RM)?'instant':'smooth'});if(instant)setCur(i)}
function setCur(i){if(i===cur)return;cur=i;const s=slides[i];const h=s.dataset.h;
 document.documentElement.style.setProperty('--hc',h?`var(--h${h})`:'var(--h1)');
 $('#bc').textContent=(i+1)+' / '+N;$('#bh').textContent=h?h+'. saat':(s.classList.contains('cover')?'Kapak':'');
 $('#prog i').style.width=((i+1)/N*100)+'%';
 const nt=s.dataset.note;notes.innerHTML=nt?'<b>Öğretmen notu · slayt '+(i+1)+'</b><br>'+nt:'<span class="mute">Bu slayt için not yok.</span>';
 try{history.replaceState(null,'','#slayt-'+(i+1))}catch(e){}}
deck.addEventListener('scroll',()=>{const i=Math.round(deck.scrollLeft/1280);if(i!==cur)setCur(i)},{passive:true});
$('#bp').onclick=()=>go(cur-1);$('#bx').onclick=()=>go(cur+1);
$('#prog').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();go(Math.floor((e.clientX-r.left)/r.width*N))};
$('#bn2').onclick=()=>notes.classList.toggle('show');
$('#bf').onclick=()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p&&p.catch&&p.catch(()=>{})}catch(e){}};
let t0=0,acc=0,run=false,tid=0;const bt=$('#bt');const showT=()=>{const s=Math.floor((acc+(run?Date.now()-t0:0))/1000);bt.textContent='Süre '+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
bt.onclick=()=>{if(run){acc+=Date.now()-t0;run=false;clearInterval(tid)}else{t0=Date.now();run=true;tid=setInterval(showT,1000)}showT();bt.classList.toggle('on',run)};
bt.ondblclick=()=>{acc=0;t0=Date.now();showT()};
ov.innerHTML='<div class="grid">'+slides.map((s,i)=>{const t=(s.dataset.t||($('h2,h1',s)||{}).textContent||'').trim();return `<button type="button" data-i="${i}" style="border-color:var(--h${s.dataset.h||1})"><span>${i+1}</span>${t.replace(/</g,'&lt;')}</button>`}).join('')+'</div>';
ov.onclick=e=>{const b=e.target.closest('button');if(b){go(+b.dataset.i,true)}ov.classList.remove('show')};
$('#bo').onclick=()=>ov.classList.toggle('show');
document.addEventListener('keydown',e=>{const tg=e.target,tn=tg.tagName;if(e.altKey||e.ctrlKey||e.metaKey)return;
 const inField=tn==='INPUT'||tn==='TEXTAREA'||tn==='SELECT';
 if(e.key==='Escape'){ov.classList.remove('show');notes.classList.remove('show');return}
 if(inField&&(e.key.startsWith('Arrow')||e.key===' '||e.key==='Home'||e.key==='End'))return;
 if(['ArrowRight','PageDown'].includes(e.key)||(e.key===' '&&tn!=='BUTTON')){e.preventDefault();go(cur+1)}
 else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(cur-1)}
 else if(e.key==='Home'){e.preventDefault();go(0)}else if(e.key==='End'){e.preventDefault();go(N-1)}
 else if(!inField&&(e.key==='n'||e.key==='N'))notes.classList.toggle('show');
 else if(!inField&&(e.key==='o'||e.key==='O'))ov.classList.toggle('show');
 else if(!inField&&(e.key==='f'||e.key==='F'))$('#bf').click()});
$$('[data-go]').forEach(c=>{c.addEventListener('click',()=>{const h=c.dataset.go;const j=slides.findIndex(s=>s.classList.contains('div')&&s.dataset.h===h);if(j>=0)go(j)})});
$$('.quiz').forEach(q=>{const ans=q.dataset.ans,why=$('.why',q);$$('.opts button',q).forEach(b=>{b.type='button';b.insertAdjacentHTML('afterbegin',`<span class="lt">${b.dataset.k}</span>`);
 b.onclick=()=>{$$('.opts button',q).forEach(x=>x.classList.remove('ok','no'));const ok=ans.split(',').includes(b.dataset.k);b.classList.add(ok?'ok':'no');$$('.opts button',q).forEach(x=>{if(ans.split(',').includes(x.dataset.k))x.classList.add('ok')});if(why)why.classList.add('show')}})});
$$('button.rv').forEach(b=>{b.type='button';const tgt=b.dataset.for?document.getElementById(b.dataset.for):b.nextElementSibling;const l0=b.innerHTML;
 b.onclick=()=>{const on=tgt.classList.toggle('show');b.innerHTML=on?'Gizle':l0;if(on)A.draws.forEach(f=>{try{f()}catch(e){}})}});
$$('.steps').forEach(st=>{const items=$$('.st',st);let k=0;const c=document.createElement('div');c.className='seg';c.style.marginTop='4px';
 c.innerHTML=`<button type="button" class="pri">${st.dataset.l||'Sonraki adım'}</button><button type="button">Baştan</button><span class="mute sm" style="align-self:center"></span>`;
 const [nx,rs,lb]=c.children;const upd=()=>{items.forEach((it,i)=>it.classList.toggle('show',i<k));lb.textContent=k+' / '+items.length;nx.disabled=k>=items.length};
 nx.onclick=()=>{k=Math.min(items.length,k+1);upd()};rs.onclick=()=>{k=0;upd()};(st.dataset.pos==='top'?st.prepend(c):st.appendChild(c));upd()});
$$('.sort').forEach(so=>{const cats=so.dataset.cats.split('|'),pool=$('.pool',so);let sel=null;
 const bins=document.createElement('div');bins.className='bins';bins.style.gridTemplateColumns=`repeat(${cats.length},minmax(0,1fr))`;
 bins.innerHTML=cats.map((c,i)=>`<div class="bin" data-i="${i}"><h3>${c}</h3><div class="in"></div></div>`).join('');so.appendChild(bins);
 const ctr=document.createElement('div');ctr.className='seg';ctr.innerHTML='<button type="button" class="pri">Kontrol et</button><button type="button">Sıfırla</button><span class="mute sm res" style="align-self:center"></span>';so.appendChild(ctr);
 const chips=$$('.chip',so);chips.forEach(ch=>{ch.tabIndex=0;ch.setAttribute('role','button');ch.onclick=e=>{e.stopPropagation();chips.forEach(x=>x.classList.remove('sel'));sel=ch;ch.classList.add('sel')};ch.onkeydown=e=>{if(e.key==='Enter')ch.click()}});
 $$('.bin',so).forEach(b=>b.onclick=()=>{if(!sel)return;$('.in',b).appendChild(sel);sel.classList.remove('sel','ok','no');sel=null});
 pool.onclick=()=>{if(sel){pool.appendChild(sel);sel.classList.remove('sel');sel=null}};
 const [ck,rs,res]=ctr.children;ck.onclick=()=>{let ok=0;chips.forEach(ch=>{const b=ch.closest('.bin');ch.classList.remove('ok','no');if(b){const g=b.dataset.i===ch.dataset.c;ch.classList.add(g?'ok':'no');ok+=g}});res.textContent=ok+' / '+chips.length+' doğru'};
 rs.onclick=()=>{chips.forEach(ch=>{ch.classList.remove('ok','no','sel');pool.appendChild(ch)});res.textContent=''}});
/* sıralama (adımları doğru sıraya koy) */
$$('.order').forEach(o=>{const items=$$('.chip',o);const pool=$('.pool',o),dst=$('.dst',o);const ans=items.map(c=>c.dataset.o).sort((a,b)=>a-b).join(',');
 items.forEach(c=>{c.tabIndex=0;c.setAttribute('role','button');c.onclick=()=>{(c.parentElement===pool?dst:pool).appendChild(c);c.classList.remove('ok','no')};c.onkeydown=e=>{if(e.key==='Enter')c.click()}});
 const ctr=document.createElement('div');ctr.className='seg';ctr.innerHTML='<button type="button" class="pri">Kontrol et</button><button type="button">Sıfırla</button><span class="sm res" style="align-self:center"></span>';o.appendChild(ctr);
 const [ck,rs,res]=ctr.children;ck.onclick=()=>{const got=$$('.chip',dst);got.forEach((c,i)=>{c.classList.toggle('ok',+c.dataset.o===i+1);c.classList.toggle('no',+c.dataset.o!==i+1)});const all=got.length===items.length&&got.every((c,i)=>+c.dataset.o===i+1);res.innerHTML=all?'<span class="tick">Sıra doğru.</span>':got.length<items.length?'Önce bütün adımları aşağı taşıyın.':'<span class="cross">Kırmızı adımların yeri yanlış.</span>'};
 rs.onclick=()=>{items.forEach(c=>{c.classList.remove('ok','no');pool.appendChild(c)});res.textContent=''}});
$$('pre.code').forEach(p=>{if(p.closest('[data-w]'))return;const src=hiCode(p);const w=document.createElement('div');w.className='cw';p.replaceWith(w);w.appendChild(p);if(p.dataset.h)p.style.maxHeight=p.dataset.h+'px';
 const b=document.createElement('button');b.type='button';b.className='cp';b.textContent='Kopyala';w.appendChild(b);
 b.onclick=()=>{const ok=()=>{b.textContent='Kopyalandı';setTimeout(()=>b.textContent='Kopyala',1500)};try{navigator.clipboard.writeText(src).then(ok,()=>{b.textContent='Kopyalanamadı'})}catch(e){b.textContent='Kopyalanamadı'}}});
$$('[data-w]').forEach(el=>{const f=W[el.dataset.w];if(!f){el.innerHTML='<p class="mute sm">Etkileşim yüklenemedi.</p>';return}try{f(el,A);$$('pre.code',el).forEach(p=>{hiCode(p)})}catch(e){console.error(el.dataset.w,e);el.insertAdjacentHTML('beforeend','<p class="mute sm">Etkileşim yüklenemedi.</p>')}});
A.math(deck);
let lt=performance.now();function loop(t){const dt=Math.min(.05,(t-lt)/1000);lt=t;const s=slides[cur];for(const a of A.anims)if(a.el===s)try{a.fn(t/1000,dt)}catch(e){}requestAnimationFrame(loop)}requestAnimationFrame(loop);
const hs=()=>{const m=location.hash.match(/^#slayt-(\d+)$/);return m?+m[1]-1:0};
addEventListener('hashchange',()=>{const i=hs();if(i!==cur)go(i,true)});
requestAnimationFrame(()=>go(hs(),true));
}
