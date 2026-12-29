'use strict';
/* Vues : accueil (tuiles), paquets (tuiles/liste/détails/icônes/tableau), inspecteur, dépôt, graphe, stats, contrôles, réglages */
const V=APP.views;

/* ================= ACCUEIL : écran de tuiles ================= */
V.home=v=>{
  const S=APP.S,n=S.pkgs.length,I=APP.issues();
  const er=I.filter(i=>i.sev==='error').length,wr=I.filter(i=>i.sev==='warn').length;
  const cnt=f=>new Set(S.pkgs.map(f).filter(Boolean)).size;
  const kb=S.pkgs.reduce((s,p)=>s+(+p.f['Installed-Size']||0),0);
  const recent=S.pkgs.slice(-2).reverse().map(p=>esc(p.f.Package||'?'));
  const P=APP.PAL;let k=0;
  const T=o=>{
    const big=o.big==null?'':String(o.big);
    return`<button class="tile${o.w?' w2':''}" style="background:${o.c||'var(--acc)'};--i:${k++}" data-a="${o.a}"><span class="ti">${ic(o.i)}</span>
    <span class="tm">${big?`<b class="tb${big.length>4?' s':''}">${esc(big)}</b>`:''}${o.sub?`<span class="ts">${o.sub}</span>`:''}${o.live?`<span class="live">${o.live.join('<br>')}</span>`:''}</span>
    <span class="tn">${t(o.l)}</span></button>`;
  };
  const chkSub=er?t('n_err',er):wr?t('n_warn',wr):t('all_ok');
  const G=[
    ['g_repo',3,[
      {i:'pkg',l:'packages',a:'go:pkgs',big:n,w:1,live:recent},
      {i:'tag',l:'sections',a:'grp:Section',big:cnt(p=>p.f.Section),c:P[2]},
      {i:'cpu',l:'architectures',a:'grp:Architecture',big:cnt(p=>p.f.Architecture),c:P[3]},
      {i:'lib',l:'components',a:'grp:Component',big:cnt(p=>p.comp||'main'),c:P[4]},
      {i:'user',l:'maintainers',a:'grp:Maintainer',big:cnt(p=>p.f.Maintainer),c:P[5]},
      {i:'chart',l:'total_size',a:'go:stats',big:APP.fmt(kb*1024),w:1,c:P[6]}]],
    ['g_analysis',3,[
      {i:'graph',l:'graph',a:'go:graph',w:1,c:P[1],sub:t('graph_d')},
      {i:'chart',l:'stats',a:'go:stats',c:P[0]},
      {i:'check',l:'check',a:'go:check',big:er+wr,sub:chkSub,c:er?'#a80000':wr?'#d83b01':'#107c10'},
      {i:'tree',l:'structure',a:'go:structure',c:P[7]},
      {i:'code',l:'source',a:'go:source',c:P[9]}]],
    ['g_actions',2,[
      {i:'plus',l:'add',a:'add',c:P[4]},
      {i:'import',l:'import',a:'import',c:P[0]},
      {i:'zip',l:'exp_zip',a:'exp:zip',w:1,c:P[3],sub:t('exp_zip_d')},
      {i:'sliders',l:'release',a:'go:release',c:P[2]},
      {i:'star',l:'sample',a:'sample',c:P[10]},
      {i:'key',l:'keys',a:'go:keys',c:P[7],sub:GPG.key?(GPG.key.priv?t('gpg_ready'):t('gpg_pubonly')):t('gpg_none_s')},
      {i:'appstream',l:'appstream',a:'go:appstream',c:P[8],big:S.pkgs.filter(p=>p.as).length}]],
    ['g_app',2,[
      {i:'gear',l:'tab_set',a:'go:settings',c:P[11]},
      {i:'lang',l:'language',a:'lang:toggle',big:APP.cfg.lang.toUpperCase(),c:P[6]},
      {i:'palette',l:'theme',a:'theme:cycle',c:P[5],sub:t('th_'+APP.cfg.theme)},
      {i:'info',l:'about',a:'about',c:P[8]}]]
  ];
  v.innerHTML=`<div class="scrollbox home"><div class="hhead"><h1>${t('app')}</h1><div class="mut">${esc(S.name)} · ${esc(APP.suite())} · ${esc(S.url||'')}</div></div>
  ${n?'':`<div class="alert"><b>${t('empty_t')}</b> — ${t('empty_d')}</div>`}
  <div class="tgroups">${G.map(([l,c,items])=>`<section class="tgroup"><h3>${t(l)}</h3><div class="tg" style="--cols:${c}">${items.map(T).join('')}</div></section>`).join('')}</div></div>`;
};

/* ================= PAQUETS ================= */
V.pkgs=v=>{
  const S=APP.S;if(!S.pkgs.length)return APP.empty(v);
  const u=APP.ui,fl=u.filter,c=APP.cfg;
  const so=(id,k,vals)=>`<select data-flt="${id}"><option value="">${t(k)}: ${t('all')}</option>${vals.map(x=>`<option value="${esc(x)}"${x===fl[id]?' selected':''}>${esc(x)}</option>`).join('')}</select>`;
  v.innerHTML=`<div class="subbar"><input id="fq" type="search" style="width:230px" placeholder="${t('filter_ph')}" value="${esc(fl.q)}">
    ${so('section','col_Section',APP.uniq(p=>p.f.Section))}${so('arch','col_Architecture',APP.uniq(p=>p.f.Architecture))}${so('comp','col_Component',APP.uniq(p=>p.comp||'main'))}${so('prio','col_Priority',APP.uniq(p=>p.f.Priority))}
    ${fl.maint?`<button class="on" data-a="flt:maint:">${esc(fl.maint)} ✕</button>`:''}<span class="mut grow" style="text-align:right" id="pcount"></span></div><div class="scrollbox" id="plist"></div>`;
  const nm=p=>esc(p.f.Package||'?'),ds=p=>esc((p.f.Description||'').split('\n')[0]);
  const sc=p=>u.sel.has(p.id)?' sel':'',st=p=>`style="--c:${APP.color(p.f.Section)}"`;
  const bdg=p=>`<span class="badge" style="background:${APP.color(p.f.Section)};color:#fff">${esc(p.f.Section||'—')}</span>`;
  const tile=p=>`<div class="ptile${sc(p)}" data-id="${p.id}" ${st(p)}><span class="pchk">${ic('check')}</span>${ic(APP.icFor(p))}<b>${nm(p)}</b><span>${esc(p.f.Version||'')} · ${esc(p.f.Architecture||'')}</span><small>${ds(p)}</small></div>`;
  const row=p=>`<div class="prow${sc(p)}" data-id="${p.id}" ${st(p)}><input type="checkbox"${u.sel.has(p.id)?' checked':''}>${ic(APP.icFor(p))}<b>${nm(p)}</b><span class="mut">${esc(p.f.Version||'')}</span><span class="d">${ds(p)}</span>${bdg(p)}<span class="mut sz">${APP.fmt((+p.f['Installed-Size']||0)*1024)}</span></div>`;
  const det=p=>`<div class="prow det${sc(p)}" data-id="${p.id}" ${st(p)}><input type="checkbox"${u.sel.has(p.id)?' checked':''}>${ic(APP.icFor(p))}<b>${nm(p)}</b><span class="mut">${esc(p.f.Version||'')} · ${esc(p.f.Architecture||'')} · ${esc(p.comp||'main')}</span><span class="grow"></span>${bdg(p)}
    <div class="ln2">${ds(p)}</div><div class="ln2 chips">${APT.deps(p.f.Depends).slice(0,8).map(g=>`<span class="chip">${esc(g.map(APT.depStr).join(' | '))}</span>`).join('')}</div></div>`;
  const icn=p=>`<div class="picon${sc(p)}" data-id="${p.id}" ${st(p)} title="${nm(p)} ${esc(p.f.Version||'')}">${ic(APP.icFor(p),'big')}<span>${nm(p)}</span></div>`;
  const cell=(p,k)=>k==='Component'?esc(p.comp||'main'):k==='Description'?ds(p):k==='Installed-Size'?APP.fmt((+p.f[k]||0)*1024):k==='Size'?APP.fmt(+p.f[k]||0):k==='SHA256'?esc((p.f[k]||'').slice(0,16)):esc(p.f[k]||'');
  const tbl=sl=>`<table class="grid"><thead><tr><th style="width:28px"><input type="checkbox" data-a="selpage"></th>${c.cols.map(k=>`<th data-a="sort:${k}">${t('col_'+k)}${c.sort===k?(c.dir>0?' ▲':' ▼'):''}</th>`).join('')}</tr></thead><tbody>${sl.map(p=>`<tr class="click${sc(p)}" data-id="${p.id}"><td><input type="checkbox"${u.sel.has(p.id)?' checked':''}></td>${c.cols.map(k=>`<td>${k==='Section'?bdg(p):cell(p,k)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const grp=sl=>{
    const cls={tiles:'tiles',list:'rows',details:'rows',icons:'icons'}[c.mode],fn={tiles:tile,list:row,details:det,icons:icn}[c.mode];
    if(c.group==='none')return`<div class="${cls}">${sl.map(fn).join('')}</div>`;
    const m=new Map();for(const p of sl){const k=APP.gkey(p,c.group);if(!m.has(k))m.set(k,[]);m.get(k).push(p)}
    return[...m].map(([k,a])=>`<h3 class="ghead">${esc(k)} <span class="mut">${a.length}</span></h3><div class="${cls}">${a.map(fn).join('')}</div>`).join('');
  };
  const fill=()=>{
    const all=APP.list(),pp=c.perPage,pages=Math.max(1,Math.ceil(all.length/pp));
    if(u.page>=pages)u.page=pages-1;
    const sl=all.slice(u.page*pp,(u.page+1)*pp);
    $('#pcount').textContent=t('n_of',all.length,S.pkgs.length);
    const pager=pages>1?`<div class="pager"><button data-a="page:0"${u.page?'':' disabled'}>${ic('chevl')}${ic('chevl')}</button><button data-a="page:prev"${u.page?'':' disabled'}>${ic('chevl')}</button><span>${t('page_of',u.page+1,pages)}</span><button data-a="page:next"${u.page<pages-1?'':' disabled'}>${ic('chevr')}</button><button data-a="page:${pages-1}"${u.page<pages-1?'':' disabled'}>${ic('chevr')}${ic('chevr')}</button></div>`:'';
    $('#plist').innerHTML=(!all.length?`<div class="empty pad mut">${t('no_match')}</div>`:c.mode==='table'?tbl(sl):grp(sl))+pager;
  };
  APP.fillList=fill;
  $('#fq').oninput=U.debounce(()=>{fl.q=$('#fq').value;u.page=0;fill()},150);
  $$('[data-flt]',v).forEach(s=>s.onchange=()=>{fl[s.dataset.flt]=s.value;u.page=0;fill()});
  const pl=$('#plist');
  pl.onclick=e=>{
    const el=e.target.closest('[data-id]');if(!el||e.target.closest('[data-a]'))return;
    APP.select(+el.dataset.id,e.ctrlKey||e.metaKey||e.shiftKey||!!e.target.closest('.pchk,input[type=checkbox]'));
  };
  pl.ondblclick=e=>{const el=e.target.closest('[data-id]');if(!el)return;u.sel=new Set([+el.dataset.id]);u.insp=+el.dataset.id;APP.paint()};
  pl.oncontextmenu=e=>{
    const el=e.target.closest('[data-id]');if(!el)return;e.preventDefault();
    const id=+el.dataset.id;if(!u.sel.has(id))APP.select(id,false,true);
    const m=$('#ctx');
    m.innerHTML=[['edit','edit','edit'],['copy','dup','dup'],['graph','ctx_graph','ctxgraph'],['tag','ctx_same','selsame'],['trash','delete','del']].map(([i,l,a])=>`<button data-a="${a}">${ic(i)} ${t(l)}</button>`).join('');
    m.hidden=false;m.style.left=Math.min(e.clientX,innerWidth-190)+'px';m.style.top=Math.min(e.clientY,innerHeight-200)+'px';
  };
  fill();
};

/* ================= INSPECTEUR ================= */
APP.renderInsp=()=>{
  const el=$('#insp'),u=APP.ui,p=u.insp!=null?APP.pk(u.insp):null;
  $('#stage').classList.toggle('insp-open',!!p);el.classList.toggle('open',!!p);
  if(!p){el.innerHTML='';return}
  const ae=document.activeElement,fld=ae&&el.contains(ae)?ae.dataset.fld:null;
  const old=$('#inspBody'),st=old?old.scrollTop:0,f=p.f,idx=APP.idx();
  const val=n=>n==='Component'?(p.comp||'main'):(f[n]||'');
  const I=(n,o={})=>{
    const v=n==='Description'?val(n):val(n).replace(/\n/g,' ');
    if(o.ta)return`<label class="f"><span>${t('col_'+n)}</span><textarea rows="${o.rows||5}" data-fld="${n}">${esc(v)}</textarea></label>`;
    if(o.opts){const L=v&&!o.opts.includes(v)?[v,...o.opts]:o.opts;return`<label class="f"><span>${t('col_'+n)}</span><select data-fld="${n}"><option value=""></option>${L.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`}
    return`<label class="f"><span>${t('col_'+n)}</span><input data-fld="${n}" value="${esc(v)}"${o.list?` list="${o.list}"`:''}></label>`;
  };
  const chips=k=>APT.deps(f[k]).map(g=>{const hit=g.find(a=>APT.resolve(idx,a.n));return`<button class="chip${hit?'':' miss'}" data-a="goto:${esc((hit||g[0]).n)}">${esc(g.map(APT.depStr).join(' | '))}</button>`}).join('');
  const rel=['Depends','Pre-Depends','Recommends','Suggests','Conflicts','Breaks','Replaces','Provides'];
  const rd=[...(idx.rd.get(f.Package)||[])].slice(0,40);
  const extra=Object.keys(f).filter(k=>!APT.STD.has(k));
  const secs=[...new Set([...APT.SECTIONS,...APP.uniq(x=>x.f.Section)])];
  el.innerHTML=`<datalist id="dl-sec">${secs.map(x=>`<option>${esc(x)}</option>`).join('')}</datalist><datalist id="dl-arch">${APT.ARCHES.map(x=>`<option>${x}</option>`).join('')}</datalist><datalist id="dl-comp">${APP.comps().map(x=>`<option>${esc(x)}</option>`).join('')}</datalist>
  <div id="inspHead">${ic(APP.icFor(p),'big')}<div class="grow"><h2>${esc(f.Package||'?')}</h2><span class="mut">${esc(f.Version||'')} · ${esc(f.Architecture||'')}${u.sel.size>1?' · '+t('n_sel',u.sel.size):''}</span></div><button data-a="closeInsp" title="${t('close')}">${ic('x')}</button></div>
  <div id="inspBody">
  <div class="sec row"><button class="sm" data-a="dup">${ic('copy')}${t('dup')}</button><button class="sm" data-a="ctxgraph">${ic('graph')}${t('graph')}</button><button class="sm" data-a="asopen">${ic('appstream')}AppStream</button>${u.sel.size>1?`<button class="sm" data-a="bulk">${ic('sliders')}${t('bulk')}</button>`:''}<button class="sm" data-a="del">${ic('trash')}${t('delete')}</button></div>
  <div class="sec"><h4>${t('i_general')}</h4><div class="two">${I('Package')}${I('Version')}${I('Architecture',{list:'dl-arch'})}${I('Component',{list:'dl-comp'})}${I('Section',{list:'dl-sec'})}${I('Priority',{opts:APT.PRIO})}</div>${I('Maintainer')}${I('Homepage')}${I('Source')}${I('Installed-Size')}</div>
  <div class="sec"><h4>${t('col_Description')}</h4>${I('Description',{ta:1,rows:6})}</div>
  <div class="sec"><h4>${t('i_relations')}</h4>${rel.map(k=>`${I(k)}${['Depends','Pre-Depends','Recommends'].includes(k)&&f[k]?`<div class="chips" style="margin:-2px 0 8px">${chips(k)}</div>`:''}`).join('')}</div>
  <div class="sec"><h4>${t('i_rdeps')} <span class="mut">(${rd.length})</span></h4><div class="chips">${rd.map(n=>`<button class="chip" data-a="goto:${esc(n)}">${esc(n)}</button>`).join('')||`<span class="mut">${t('none')}</span>`}</div></div>
  <div class="sec"><h4>${t('i_file')}</h4>${I('Filename')}<div class="two">${I('Size')}${I('MD5sum')}</div>${I('SHA1')}${I('SHA256')}</div>
  <div class="sec"><h4>${t('i_extra')}</h4>${extra.map(k=>`<div class="row"><label class="f grow"><span>${esc(k)}</span><input data-fld="${esc(k)}" value="${esc(f[k])}"></label><button data-a="delx:${esc(k)}" title="${t('delete')}">${ic('trash')}</button></div>`).join('')}<button class="sm" data-a="addx">${ic('plus')}${t('addfield')}</button></div>
  </div>`;
  const nb=$('#inspBody');nb.scrollTop=st;
  if(fld){const t2=$$('[data-fld]',el).find(x=>x.dataset.fld===fld);if(t2){t2.focus();if(t2.setSelectionRange&&t2.type!=='search'&&t2.tagName!=='SELECT'){try{const l=t2.value.length;t2.setSelectionRange(l,l)}catch{}}}}
};
$('#insp').addEventListener('change',e=>{
  const x=e.target.closest('[data-fld]');if(!x)return;
  const p=APP.pk(APP.ui.insp);if(!p)return;
  const n=x.dataset.fld,v=n==='Description'?x.value.replace(/\s+$/,''):x.value.trim();
  if((n==='Component'?(p.comp||'main'):(p.f[n]||''))===v)return;
  APP.mutate(()=>{if(n==='Component')p.comp=v||'main';else if(v==='')delete p.f[n];else p.f[n]=v.replace(n==='Description'?/\r/g:/\s*\n\s*/g,n==='Description'?'':' ')},true);
});

/* ================= DÉPÔT : Release ================= */
V.release=v=>{
  const S=APP.S,r=S.release;
  const F=(k,val)=>`<label class="f"><span>${t('rel_'+k)}</span><input data-rel="${k}" value="${esc(val||'')}"></label>`;
  const extra=Object.keys(r).filter(k=>!APT.REL_ORDER.includes(k));
  v.innerHTML=`<div class="scrollbox pad"><h2>${t('release')}</h2>
  <div class="cards"><div class="card"><h3>${t('project')}</h3><label class="f"><span>${t('proj_name')}</span><input data-proj="name" value="${esc(S.name)}"></label><label class="f"><span>${t('proj_url')}</span><input data-proj="url" value="${esc(S.url||'')}"></label><p class="mut">${t('proj_hint')}</p></div>
  <div class="card"><h3>${t('release')}</h3><div class="two">${F('Origin',r.Origin)}${F('Label',r.Label)}${F('Suite',r.Suite)}${F('Codename',r.Codename)}${F('Version',r.Version)}${F('Valid-Until',r['Valid-Until'])}</div>${F('Date',r.Date)}${F('Description',r.Description)}
   <div class="row"><button class="sm" data-a="touch">${ic('clock')}${t('touch')}</button></div></div>
  <div class="card"><h3>${t('rel_Architectures')} / ${t('rel_Components')}</h3>${F('Architectures',r.Architectures)}${F('Components',r.Components)}
   <div class="mut">${t('detected')}</div><div class="chips">${APP.arches().map(a=>`<span class="chip">${esc(a)}</span>`).join('')}${APP.comps().map(a=>`<span class="chip" style="background:var(--hov)">${esc(a)}</span>`).join('')}</div>
   <div class="row"><button class="sm" data-a="autorel">${ic('refresh')}${t('autorel')}</button></div></div>
  ${extra.length?`<div class="card"><h3>${t('i_extra')}</h3>${extra.map(k=>`<div class="row"><label class="f grow"><span>${esc(k)}</span><input data-rel="${esc(k)}" value="${esc(r[k])}"></label><button data-a="delrel:${esc(k)}">${ic('trash')}</button></div>`).join('')}</div>`:''}</div></div>`;
  v.onchange=e=>{
    const x=e.target.closest('[data-rel],[data-proj]');if(!x)return;
    APP.mutate(()=>{
      if(x.dataset.proj)S[x.dataset.proj]=x.value.trim();
      else if(x.value.trim()==='')delete S.release[x.dataset.rel];else S.release[x.dataset.rel]=x.value.trim();
    },true);
  };
};

/* ================= DÉPÔT : Structure ================= */
V.structure=v=>{
  const S=APP.S,suite=APP.suite(),comps=APP.comps(),arches=APP.arches();
  const lf=(i,n,note)=>`<div class="lf">${ic(i)}<span>${esc(n)}</span><span class="mut">${note||''}</span></div>`;
  const cnt=(c,a)=>S.pkgs.filter(p=>(p.comp||'main')===c&&(p.f.Architecture===a||p.f.Architecture==='all')).length;
  const M=comps.map(c=>arches.map(a=>cnt(c,a)));
  const dirs=new Map();
  for(const p of S.pkgs){const fn=p.f.Filename||APT.pool(p.f,p.comp);const d=fn.split('/').slice(0,-1).join('/');dirs.set(d,(dirs.get(d)||0)+1)}
  const D=[...dirs].sort((a,b)=>a[0].localeCompare(b[0]));
  v.innerHTML=`<div class="scrollbox"><div class="tree"><h2>${t('structure')}</h2>
  <details open><summary>${ic('folder')} dists/</summary><details open><summary>${ic('folder')} ${esc(suite)}/</summary>${lf('doc','Release',t('s_release'))}
  ${comps.map((c,ci)=>`<details open><summary>${ic('folder')} ${esc(c)}/</summary>${arches.map((a,ai)=>`<details open><summary>${ic('folder')} binary-${esc(a)}/</summary>${lf('doc','Packages',t('n_pkgs',M[ci][ai]))}${lf('zip','Packages.gz','')}${lf('doc','Release','')}</details>`).join('')}</details>`).join('')}</details></details>
  <details${D.length<40?' open':''}><summary>${ic('folder')} pool/ <span class="mut">${t('n_pkgs',S.pkgs.length)}</span></summary>${D.slice(0,400).map(([d,n])=>lf('folder',d+'/',t('n_pkgs',n))).join('')}${D.length>400?`<div class="mut lf">…</div>`:''}</details>
  <h3 style="margin-top:20px">${t('matrix')}</h3><table style="width:auto"><thead><tr><th></th>${arches.map(a=>`<th>${esc(a)}</th>`).join('')}</tr></thead><tbody>${comps.map((c,ci)=>`<tr><th>${esc(c)}</th>${arches.map((a,ai)=>`<td><button class="sm" data-a="flt:comp:${esc(c)}">${M[ci][ai]}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
};

/* ================= DÉPÔT : Source ================= */
V.source=v=>{
  const s=APP.ui.src,S=APP.S;
  const tabs=['Packages','Release','sources.list'];
  const opt=(vals,cur)=>`<option value="">${t('all')}</option>${vals.map(x=>`<option${x===cur?' selected':''}>${esc(x)}</option>`).join('')}`;
  v.innerHTML=`<div class="subbar">${tabs.map(x=>`<button class="${s.tab===x?'on':''}" data-a="srctab:${x}">${x}</button>`).join('')}
   ${s.tab==='Packages'?`<select data-src="comp">${opt(APP.comps(),s.comp)}</select><select data-src="arch">${opt(APP.arches(),s.arch)}</select>`:''}
   <span class="grow"></span><button data-a="srccopy">${ic('copy')} ${t('copy')}</button><button data-a="srcdl">${ic('export')} ${t('download')}</button></div><pre class="code scrollbox" id="src">…</pre>`;
  $$('[data-src]',v).forEach(x=>x.onchange=()=>{s[x.dataset.src]=x.value;APP.renderView()});
  (async()=>{
    let txt;
    if(s.tab==='Packages')txt=APT.packagesText(S.pkgs.filter(p=>(!s.comp||(p.comp||'main')===s.comp)&&(!s.arch||p.f.Architecture===s.arch||p.f.Architecture==='all')));
    else if(s.tab==='Release')txt=(await APP.tree()).release;
    else txt=APP.sourcesList();
    APP.srcText=txt;
    const el=$('#src');if(!el)return;
    el.textContent=txt.length>400000?txt.slice(0,400000)+'\n\n… ('+t('truncated')+')':txt||'';
  })();
};

/* ================= ANALYSE : graphe de dépendances ================= */
V.graph=v=>{
  const S=APP.S;if(!S.pkgs.length)return APP.empty(v);
  const idx=APP.idx(),g=APP.ui.graph;
  v.innerHTML=`<div class="subbar"><span id="ginfo"></span><span class="grow"></span><span class="mut">${t('g_hint')}</span></div><div class="tl" id="gw"><canvas id="gc"></canvas><div id="tip" hidden></div></div>`;
  const wrap=$('#gw'),cv=$('#gc'),cx=cv.getContext('2d'),tip=$('#tip');
  const kinds=['Depends','Pre-Depends',...(g.rec?['Recommends']:[])];
  const out=new Map(),inn=new Map();
  const add=(m,a,b)=>{if(!m.has(a))m.set(a,new Set());m.get(a).add(b)};
  for(const[n,L]of idx.by)for(const k of kinds)for(const grp of APT.deps(L[0].f[k])){
    const hit=grp.find(a=>APT.resolve(idx,a.n)),a=hit||grp[0],tp=hit?APT.resolve(idx,a.n):null,to=tp?tp.f.Package:a.n;
    if(to!==n){add(out,n,to);add(inn,to,n)}
  }
  const deg=n=>(out.get(n)?.size||0)+(inn.get(n)?.size||0);
  const seeds=[...APP.ui.sel].map(id=>idx.id.get(id)?.f.Package).filter(Boolean);
  let set=new Set(),focus=g.mode==='sel'&&seeds.length>0;
  if(focus){
    set=new Set(seeds);let front=seeds;
    for(let d=0;d<g.depth;d++){const nx=[];for(const n of front)for(const m of[...(out.get(n)||[]),...(inn.get(n)||[])]){if(!set.has(m)&&set.size<400){set.add(m);nx.push(m)}}front=nx}
  }else set=new Set([...idx.by.keys()].sort((a,b)=>deg(b)-deg(a)).slice(0,400));
  const N=[],map=new Map();
  [...set].forEach((n,i)=>{const p=idx.by.get(n)?.[0],a=2*Math.PI*i/set.size,r=60+Math.sqrt(set.size)*14;
    const o={n,p,ghost:!p,x:Math.cos(a)*r+Math.random()*10,y:Math.sin(a)*r+Math.random()*10,vx:0,vy:0,d:deg(n),col:p?APP.color(p.f.Section):'#e81123'};N.push(o);map.set(n,o)});
  const L=[];for(const a of N)for(const b of(out.get(a.n)||[]))if(map.has(b))L.push({a,b:map.get(b)});
  $('#ginfo').textContent=t('g_info',N.length,L.length)+(g.mode==='sel'&&!seeds.length?' · '+t('g_noseed'):'');
  const rad=n=>5+Math.min(11,Math.sqrt(n.d)*2);
  let alpha=1,raf=0,z=1,ox=0,oy=0,drag=null,hover=null;
  const step=()=>{
    const n=N.length;
    for(let i=0;i<n;i++){const a=N[i];for(let j=i+1;j<n;j++){const b=N[j];let dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy+.01;if(d2>160000)continue;const d=Math.sqrt(d2),f=2600/d2*alpha;dx/=d;dy/=d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}}
    for(const e of L){const dx=e.b.x-e.a.x,dy=e.b.y-e.a.y,d=Math.sqrt(dx*dx+dy*dy)||1,f=(d-90)*.035*alpha;e.a.vx+=dx/d*f;e.a.vy+=dy/d*f;e.b.vx-=dx/d*f;e.b.vy-=dy/d*f}
    for(const a of N){if(a.fx)continue;a.vx-=a.x*.004*alpha;a.vy-=a.y*.004*alpha;a.x+=a.vx;a.y+=a.vy;a.vx*=.6;a.vy*=.6}
  };
  const cs=getComputedStyle(document.documentElement);
  const draw=()=>{
    const W=cv.clientWidth,H=cv.clientHeight,dpr=devicePixelRatio||1;
    if(!W||!H)return;
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
    cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
    const txt=cs.getPropertyValue('--txt').trim()||'#222',mut=cs.getPropertyValue('--mut').trim()||'#777',acc=APP.cfg.accent;
    cx.save();cx.translate(ox,oy);cx.scale(z,z);
    cx.lineWidth=1.2/z;cx.strokeStyle=mut;cx.fillStyle=mut;cx.globalAlpha=.6;
    for(const e of L){
      const dx=e.b.x-e.a.x,dy=e.b.y-e.a.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,r=rad(e.b)+1,s=6/Math.max(z,.6);
      cx.beginPath();cx.moveTo(e.a.x,e.a.y);cx.lineTo(e.b.x,e.b.y);cx.stroke();
      const tx=e.b.x-ux*r,ty=e.b.y-uy*r;
      cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(tx-ux*s-uy*s*.5,ty-uy*s+ux*s*.5);cx.lineTo(tx-ux*s+uy*s*.5,ty-uy*s-ux*s*.5);cx.closePath();cx.fill();
    }
    cx.globalAlpha=1;cx.font=`${12/Math.max(z,.5)}px "Segoe UI",system-ui,sans-serif`;cx.textBaseline='middle';
    for(const n of N){
      const r=rad(n),sel=n.p&&APP.ui.sel.has(n.p.id);
      cx.beginPath();cx.rect(n.x-r,n.y-r,r*2,r*2);
      if(n.ghost){cx.setLineDash([3/z,3/z]);cx.strokeStyle='#e81123';cx.lineWidth=2/z;cx.stroke();cx.setLineDash([])}
      else{cx.fillStyle=n.col;cx.fill()}
      if(sel||n===hover){cx.lineWidth=3/z;cx.strokeStyle=sel?acc:txt;cx.stroke()}
      if(z>.55||N.length<70||sel||n===hover){cx.fillStyle=txt;cx.fillText(n.n,n.x+r+4,n.y)}
    }
    cx.restore();
  };
  const tick=()=>{raf=0;if(alpha>.02){step();step();alpha*=.985}draw();if(alpha>.02||drag)raf=requestAnimationFrame(tick)};
  const kick=()=>{alpha=Math.max(alpha,.5);if(!raf)raf=requestAnimationFrame(tick)};
  for(let i=0;i<160;i++){step();alpha*=.985}
  alpha=.01;
  const fit=()=>{
    if(!N.length)return;const W=cv.clientWidth||800,H=cv.clientHeight||500;
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const n of N){x0=Math.min(x0,n.x);x1=Math.max(x1,n.x);y0=Math.min(y0,n.y);y1=Math.max(y1,n.y)}
    z=Math.min(2,Math.max(.15,Math.min((W-120)/Math.max(1,x1-x0),(H-80)/Math.max(1,y1-y0))));
    ox=W/2-(x0+x1)/2*z;oy=H/2-(y0+y1)/2*z;
  };
  const world=e=>{const b=cv.getBoundingClientRect();return{sx:e.clientX-b.left,sy:e.clientY-b.top,x:(e.clientX-b.left-ox)/z,y:(e.clientY-b.top-oy)/z}};
  const hit=w=>{for(let i=N.length-1;i>=0;i--){const n=N[i],r=rad(n)+3/z;if(Math.abs(w.x-n.x)<=r&&Math.abs(w.y-n.y)<=r)return n}return null};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const w=world(e),n=hit(w);drag={n,sx:e.clientX,sy:e.clientY,ox,oy,moved:false};if(n)n.fx=true;tip.hidden=true;cv.style.cursor='grabbing'};
  cv.onpointermove=e=>{
    const w=world(e);
    if(drag){
      const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=true;
      if(drag.n){drag.n.x=w.x;drag.n.y=w.y;drag.n.vx=drag.n.vy=0;kick()}else{ox=drag.ox+dx;oy=drag.oy+dy;draw()}
    }else{
      const n=hit(w);if(n!==hover){hover=n;draw()}
      if(n){tip.hidden=false;tip.textContent=n.ghost?`${n.n} — ${t('g_missing')}`:`${n.n} ${n.p.f.Version||''} — ${(n.p.f.Description||'').split('\n')[0]}`;tip.style.left=Math.min(w.sx+14,cv.clientWidth-260)+'px';tip.style.top=(w.sy+14)+'px'}else tip.hidden=true;
    }
  };
  cv.onpointerup=e=>{
    if(drag){if(drag.n){drag.n.fx=false;if(!drag.moved&&!drag.n.ghost)APP.select(drag.n.p.id,e.ctrlKey||e.metaKey,true)}drag=null;cv.style.cursor=''}
  };
  cv.ondblclick=e=>{const n=hit(world(e));if(n&&!n.ghost){APP.ui.sel=new Set([n.p.id]);APP.ui.insp=n.p.id;APP.ui.graph.mode='sel';APP.refresh()}};
  cv.onwheel=e=>{e.preventDefault();const w=world(e),f=e.deltaY<0?1.15:1/1.15,nz=Math.min(4,Math.max(.1,z*f));ox=w.sx-w.x*nz;oy=w.sy-w.y*nz;z=nz;draw()};
  const ro=new ResizeObserver(()=>draw());ro.observe(wrap);
  APP.onSel=draw;
  APP.cleanup=()=>{cancelAnimationFrame(raf);ro.disconnect();APP.onSel=null};
  requestAnimationFrame(()=>{fit();draw()});
};

/* ================= ANALYSE : statistiques ================= */
V.stats=v=>{
  const S=APP.S;if(!S.pkgs.length)return APP.empty(v);
  const idx=APP.idx(),n=S.pkgs.length;
  const cnt=f=>{const m=new Map();for(const p of S.pkgs){const k=f(p)||'—';m.set(k,(m.get(k)||0)+1)}return[...m].sort((a,b)=>b[1]-a[1])};
  const bars=(title,ent,key,max=10)=>{
    const top=ent.length?ent[0][1]:1;
    return`<div class="card"><h3>${title}</h3>${ent.slice(0,max).map(([k,c])=>`<button class="bar"${key==='@goto'?` data-a="goto:${esc(k)}"`:key&&k!=='—'?` data-a="flt:${key}:${esc(k)}"`:''}><span class="bl" title="${esc(k)}">${esc(k)}</span><span class="bt"><i style="width:${c/top*100}%"></i></span><span class="bn">${c}</span></button>`).join('')}</div>`;
  };
  const inst=S.pkgs.reduce((s,p)=>s+(+p.f['Installed-Size']||0),0),dl=S.pkgs.reduce((s,p)=>s+(+p.f.Size||0),0);
  const big=[...S.pkgs].sort((a,b)=>(+b.f['Installed-Size']||0)-(+a.f['Installed-Size']||0)).slice(0,10);
  const topSz=big.length?(+big[0].f['Installed-Size']||1):1;
  const req=[...idx.rd].map(([k,s])=>[k,s.size]).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const kp=(l,val,c)=>`<div class="kpi" style="background:${c}"><b>${val}</b><span>${t(l)}</span></div>`;
  v.innerHTML=`<div class="scrollbox pad"><h2>${t('stats')}</h2>
  <div class="kpis">${kp('packages',n,'var(--acc)')}${kp('total_size',APP.fmt(inst*1024),APP.PAL[0])}${kp('dl_size',APP.fmt(dl),APP.PAL[2])}${kp('avg_size',APP.fmt(inst*1024/n),APP.PAL[3])}${kp('unique_names',idx.by.size,APP.PAL[4])}</div>
  <div class="cards">${bars(t('col_Section'),cnt(p=>p.f.Section),'section',12)}${bars(t('col_Architecture'),cnt(p=>p.f.Architecture),'arch')}${bars(t('col_Component'),cnt(p=>p.comp||'main'),'comp')}${bars(t('col_Priority'),cnt(p=>p.f.Priority),'prio')}${bars(t('maintainers'),cnt(p=>p.f.Maintainer),'maint',8)}
  <div class="card"><h3>${t('largest')}</h3>${big.map(p=>`<button class="bar" data-a="goto:${esc(p.f.Package)}"><span class="bl">${esc(p.f.Package)}</span><span class="bt"><i style="width:${(+p.f['Installed-Size']||0)/topSz*100}%"></i></span><span class="bn" style="width:auto">${APP.fmt((+p.f['Installed-Size']||0)*1024)}</span></button>`).join('')}</div>
  ${bars(t('most_required'),req,'@goto',10)}</div></div>`;
};

/* ================= ANALYSE : contrôles ================= */
V.check=v=>{
  const L=APP.issues(),c=APP.ui.chk||'all';
  const by=s=>L.filter(i=>i.sev===s).length,er=by('error'),wr=by('warn'),inf=by('info');
  const score=Math.max(0,Math.min(100,100-er*8-wr*2)),cls=score>=90?'good':score>=60?'mid':'bad';
  const rows=L.filter(i=>c==='all'||i.sev===c).slice(0,800);
  v.innerHTML=`<div class="scrollbox pad"><h2>${t('check')}</h2>
  <div class="card" style="flex-direction:row;align-items:center;gap:18px"><div class="score ${cls}">${score}</div><div><b>${L.length?t('n_issues',L.length):t('all_ok')}</b><div class="mut">${t('n_err',er)} · ${t('n_warn',wr)} · ${t('n_info',inf)}</div></div></div>
  <div class="row" style="margin:8px 0">${['all','error','warn','info'].map(k=>`<button class="${c===k?'primary':''}" data-a="chkf:${k}">${t('sev_'+k)}</button>`).join('')}</div>
  <div class="card" style="padding:0"><table><tbody>${rows.map(i=>`<tr class="${i.id?'click':''}"${i.id?` data-a="selid:${i.id}"`:''}><td class="sev ${i.sev}">${t('sev_'+i.sev)}</td><td>${esc(t(i.k,...i.a))}</td></tr>`).join('')||`<tr><td class="mut">${t('all_ok')}</td></tr>`}</tbody></table></div></div>`;
};

/* ================= RÉGLAGES ================= */
V.settings=v=>{
  const c=APP.cfg;
  const seg=(items,cur,mk)=>`<div class="row">${items.map(([k,l])=>`<button class="${cur===k?'primary':''}" data-a="${mk}:${k}">${l}</button>`).join('')}</div>`;
  const sl=(id,opts,cur,num)=>`<select data-s="${id}"${num?' data-num="1"':''}>${opts.map(([k,l])=>`<option value="${k}"${String(k)===String(cur)?' selected':''}>${l}</option>`).join('')}</select>`;
  v.innerHTML=`<div class="scrollbox pad"><h2>${t('settings')}</h2><div class="cards">
  <div class="card"><h3>${ic('lang')} ${t('language')}</h3>${seg([['fr','Français'],['en','English']],c.lang,'lang')}</div>
  <div class="card"><h3>${ic('palette')} ${t('theme')}</h3>${seg([['light',t('th_light')],['dark',t('th_dark')],['auto',t('th_auto')]],c.theme,'theme')}</div>
  <div class="card"><h3>${ic('palette')} ${t('accent')}</h3><div class="swatches">${APP.ACC.map(a=>`<button style="background:${a}" class="${a===c.accent?'on':''}" data-a="accent:${a}">${a===c.accent?ic('check'):''}</button>`).join('')}</div><label class="row">${t('custom')} <input type="color" data-s="accent" value="${c.accent}"></label></div>
  <div class="card"><h3>${ic('grid')} ${t('layout')}</h3>
    <label class="lbl">${t('tilesize')}${sl('tile',[['s',t('sz_s')],['m',t('sz_m')],['l',t('sz_l')]],c.tile)}</label>
    <label class="lbl">${t('density')}${sl('dens',[['c',t('d_c')],['n',t('d_n')],['a',t('d_a')]],c.dens)}</label>
    <label class="lbl">${t('defmode')}${sl('mode',['tiles','list','details','icons','table'].map(k=>[k,t('m_'+k)]),c.mode)}</label>
    <label class="lbl">${t('perpage')}${sl('perPage',[50,100,200,500].map(x=>[x,x]),c.perPage,1)}</label>
    <label class="lbl">${t('fontsize')} (${c.fs}px)<input type="range" data-s="fs" min="11" max="20" value="${c.fs}"></label></div>
  <div class="card"><h3>${ic('sliders')} ${t('behavior')}</h3>
    <label class="lbl"><span>${t('inspector')}</span><input type="checkbox" data-s="insp"${c.insp?' checked':''}></label>
    <label class="lbl"><span>${t('anim')}</span><input type="checkbox" data-s="anim"${c.anim?' checked':''}></label>
    <label class="lbl"><span>${t('autosave')}</span><input type="checkbox" data-s="autosave"${c.autosave?' checked':''}></label>
    <p class="mut">${t('autosave_d')}</p>
    <div class="row"><button data-a="resetcfg">${ic('refresh')} ${t('reset')}</button><button data-a="clearall">${ic('trash')} ${t('clear_local')}</button></div></div>
  </div></div>`;
};

/* ================= À PROPOS ================= */
V.about=v=>{
  const sc=[['Ctrl+F',t('sc_search')],['Ctrl+Z / Ctrl+Y',t('sc_undo')],['Ctrl+A',t('sc_all')],['Suppr / Del',t('sc_del')],['Ctrl+clic',t('sc_multi')],['Échap / Esc',t('sc_esc')],[t('sc_dd'),t('sc_dd2')]];
  v.innerHTML=`<div class="scrollbox pad"><div class="about">${APP.logo()}<div><h1>${t('app')}</h1><div class="mut">v${esc(CFG.version||'')} — ${t('about_d')}</div></div></div>
  <div class="cards"><div class="card"><h3>${t('about_feat')}</h3><ul>${['f1','f2','f3','f4','f5','f6'].map(k=>`<li>${t('about_'+k)}</li>`).join('')}</ul></div>
  <div class="card"><h3>${t('about_priv')}</h3><p>${t('about_priv_d')}</p><p class="mut">${t('about_sign')}</p></div>
  <div class="card"><h3>${t('about_keys')}</h3><table>${sc.map(([a,b])=>`<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join('')}</table></div></div></div>`;
};

/* ================= actions complémentaires ================= */
Object.assign(ACT,{
  grp:g=>{APP.cfg.group=g;if(APP.cfg.mode==='table')APP.cfg.mode='tiles';APP.saveCfg();APP.ui.filter={q:'',section:'',arch:'',comp:'',prio:'',maint:''};APP.ui.page=0;APP.go('pkgs')},
  ctxgraph:()=>{APP.ui.graph.mode='sel';APP.go('graph')},
  selsame:()=>{const p=APP.pk(APP.ui.insp);if(p){APP.ui.filter.section=p.f.Section||'';APP.ui.page=0;APP.go('pkgs')}},
  selid:id=>APP.select(+id,false,true),
  delrel:k=>APP.mutate(()=>{delete APP.S.release[k]}),
  srctab:k=>{APP.ui.src.tab=k;APP.renderView()},
  srccopy:async()=>{try{await navigator.clipboard.writeText(APP.srcText||'');APP.toast(t('copied'))}catch{APP.toast(t('copy_fail'),1)}},
  srcdl:()=>U.download(APP.ui.src.tab==='Packages'?'Packages':APP.ui.src.tab,APP.srcText||'','text/plain'),
  chkf:k=>{APP.ui.chk=k;APP.renderView()},
  clearall:async()=>{if(await APP.confirm(t('confirm_clear'),t('yes'))){try{localStorage.removeItem(SK+'proj');localStorage.removeItem(SK+'cfg')}catch{}APP.toast(t('cleared'))}}
});
APP.init();
