'use strict';
/* Cœur de l'application : état, réglages, historique, import/export, ruban, actions */
const{$,$$,esc}=U;
const ACT={};
const CFG=window.APP_CONFIG||{};
const SK=(CFG.storagePrefix||'apts')+'.';
const APP={
  S:null,blobs:new Map(),bnext:1,rev:0,hist:[],fut:[],cleanup:null,onSel:null,views:{},
  ui:{tab:'home',prevTab:'home',view:'home',sel:new Set(),insp:null,page:0,
      filter:{q:'',section:'',arch:'',comp:'',prio:'',maint:''},
      graph:{mode:'sel',depth:2,rec:false},src:{tab:'Packages',comp:'',arch:''}}
};
APP.PAL=['#0078d7','#008272','#5c2d91','#d83b01','#107c10','#b4009e','#2d7d9a','#ca5010','#498205','#744da9','#e81123','#69797e'];
APP.ACC=['#006d60','#0078d7','#00b294','#107c10','#498205','#ca5010','#d83b01','#e81123','#b4009e','#5c2d91','#69797e','#2d7d9a'];
APP.color=s=>s?APP.PAL[U.hash(s)%APP.PAL.length]:'#69797e';
APP.DEF={lang:CFG.lang==='fr'||CFG.lang==='en'?CFG.lang:((navigator.language||'fr').toLowerCase().startsWith('fr')?'fr':'en'),
  theme:CFG.theme||'auto',accent:CFG.accent||'#006d60',tile:CFG.tile||'m',dens:CFG.density||'n',fs:CFG.fontSize||14,
  mode:CFG.mode||'tiles',perPage:CFG.perPage||100,autosave:CFG.autosave!==false,anim:CFG.animations!==false,group:CFG.group||'Section',sort:'Package',dir:1,insp:CFG.inspector!==false,sign:CFG.sign!==false,
  cols:['Package','Version','Architecture','Component','Section','Priority','Installed-Size','Description']};
APP.COLS=['Package','Version','Architecture','Component','Section','Priority','Maintainer','Installed-Size','Size','Depends','Homepage','Filename','Description','SHA256'];

/* ===== icônes (tracés 24x24) ===== */
const ICONS={
pkg:'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10',
lib:'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
globe:'M12 3a9 9 0 100 18 9 9 0 000-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
code:'M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',
sliders:'M4 6h10 M18 6h2 M4 12h4 M12 12h8 M4 18h12 M20 18h0 M14 4v4 M8 10v4 M16 16v4',
doc:'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6',
image:'M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M16 9h1',
home:'M3 11l9-8 9 8 M5 10v10h5v-6h4v6h5V10',
folder:'M3 6h6l2 2h10v11H3z',
import:'M12 3v12 M7 10l5 5 5-5 M4 20h16',
export:'M12 15V3 M7 8l5-5 5 5 M4 20h16',
plus:'M12 5v14 M5 12h14',
trash:'M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14 M10 11v6 M14 11v6',
copy:'M8 8h12v13H8z M4 16V3h12',
edit:'M4 20l1-5L16 4l4 4L9 19z M14 6l4 4',
search:'M10 3a7 7 0 100 14 7 7 0 000-14z M15 15l6 6',
undo:'M9 6L4 11l5 5 M4 11h11a5 5 0 010 10h-4',
redo:'M15 6l5 5-5 5 M20 11H9a5 5 0 000 10h4',
grid:'M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z',
list:'M8 6h13 M8 12h13 M8 18h13 M3 6h1 M3 12h1 M3 18h1',
icons:'M4 4h4v4H4z M10 4h4v4h-4z M16 4h4v4h-4z M4 10h4v4H4z M10 10h4v4h-4z M16 10h4v4h-4z M4 16h4v4H4z M10 16h4v4h-4z M16 16h4v4h-4z',
table:'M3 4h18v16H3z M3 10h18 M3 15h18 M9 4v16',
details:'M3 5h18 M3 9h12 M3 14h18 M3 18h12',
graph:'M5 5a2 2 0 104 0 2 2 0 10-4 0 M15 4a2 2 0 104 0 2 2 0 10-4 0 M10 17a2 2 0 104 0 2 2 0 10-4 0 M8.5 6.5l6-1 M7.5 7l4 8 M16.5 6l-3.5 9',
chart:'M4 20V4 M4 20h16 M8 16v-5 M12 16V7 M16 16v-8',
check:'M4 12l5 5L20 6',
warn:'M12 3l10 18H2z M12 10v5 M12 18h1',
info:'M12 3a9 9 0 100 18 9 9 0 000-18z M12 11v6 M12 7.5h1',
x:'M5 5l14 14 M19 5L5 19',
chevl:'M15 6l-6 6 6 6',
chevr:'M9 6l6 6-6 6',
sun:'M12 8a4 4 0 100 8 4 4 0 000-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
moon:'M20 14A8 8 0 019.5 3.5 8 8 0 1020 14z',
auto:'M12 3a9 9 0 100 18 9 9 0 000-18z M12 3v18',
tag:'M3 3h8l10 10-8 8L3 11z M7.5 7.5h1',
user:'M12 4a4 4 0 100 8 4 4 0 000-8z M4 21c0-5 4-7 8-7s8 2 8 7',
cpu:'M7 7h10v10H7z M10 3v4 M14 3v4 M10 17v4 M14 17v4 M3 10h4 M3 14h4 M17 10h4 M17 14h4',
zip:'M4 3h16v18H4z M12 3v4 M10 7h2 M12 9h2 M10 11h2 M12 13h2 M10 17h4',
link:'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1 M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
filter:'M3 4h18l-7 9v7l-4-2v-5z',
sort:'M7 4v16 M3 16l4 4 4-4 M17 20V4 M13 8l4-4 4 4',
selall:'M4 4h16v16H4z M8 12l3 3 5-6',
swap:'M4 8h14 M14 4l4 4-4 4 M20 16H6 M10 12l-4 4 4 4',
refresh:'M20 12a8 8 0 11-3-6.2 M20 4v5h-5',
cloud:'M7 18a4 4 0 010-8 5 5 0 019.5-1A4.5 4.5 0 0117 18z',
clip:'M9 3h6v3H9z M6 5h3 M15 5h3 M6 5v16h12V5 M9 11h6 M9 15h6',
lang:'M3 5h12 M9 3v2 M5 5c1 5 5 8 8 9 M13 5c-1 5-5 8-9 9 M12 21l5-12 5 12 M14 17h6',
palette:'M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2.2s0-2.8 2-2.8H18a3 3 0 003-3c0-5-4-10-9-10z M7.5 11h1 M10 7h1 M15 7h1',
tree:'M4 4h6v4H4z M14 10h6v4h-6z M14 17h6v4h-6z M7 8v11h7 M7 12h7',
star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
wand:'M4 20L16 8 M14 6l4 4 M18 3v3 M20 4.5h-3 M6 4v2 M7 5H5',
clock:'M12 3a9 9 0 100 18 9 9 0 000-18z M12 7v5l3 2',
panel:'M3 4h18v16H3z M15 4v16',
sortaz:'M4 6h8 M4 12h12 M4 18h16',
key:'M8 15a4 4 0 100-8 4 4 0 000 8z M11 11h10 M18 11v4 M21 11v3',
shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4',
appstream:'M5 8h14l-1 12H6z M9 8a3 3 0 016 0',
gear:'M12 9a3 3 0 100 6 3 3 0 000-6z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2'
};
const ic=(n,c='')=>`<svg class="ic ${c}"><use href="#i-${n}"/></svg>`;
APP.icFor=p=>{
  const s=(p.f.Section||'').toLowerCase();
  if(/lib/.test(s))return'lib';
  if(/net|web|mail|httpd|comm|news/.test(s))return'globe';
  if(/devel|python|perl|interp|vcs|ruby|java|golang|rust/.test(s))return'code';
  if(/admin|util|shell|misc|kernel/.test(s))return'sliders';
  if(/doc|text|editor/.test(s))return'doc';
  if(/graph|x11|video|sound|game/.test(s))return'image';
  return'pkg';
};

/* ===== réglages ===== */
APP.loadCfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem(SK+'cfg')||'{}')}catch{}return Object.assign({},APP.DEF,c)};
APP.saveCfg=()=>{try{localStorage.setItem(SK+'cfg',JSON.stringify(APP.cfg))}catch{}};
APP.applyTheme=()=>{
  const c=APP.cfg,r=document.documentElement;
  const dark=c.theme==='dark'||(c.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);
  if(dark)r.dataset.theme='dark';else delete r.dataset.theme;
  r.style.setProperty('--acc',c.accent);r.style.setProperty('--fs',c.fs+'px');
  r.dataset.tile=c.tile;r.dataset.dens=c.dens;r.lang=c.lang;I18N.lang=c.lang;
  document.body.classList.toggle('noanim',!c.anim);
  document.body.dataset.drop=t('drop');
};
APP.setCfg=(k,v)=>{
  if(k.startsWith('g.')){APP.ui.graph[k.slice(2)]=v;APP.refresh();return}
  APP.cfg[k]=v;APP.saveCfg();APP.applyTheme();APP.refresh();
};

/* ===== projet ===== */
APP.newProj=()=>({name:CFG.repoName||t('defname'),url:CFG.repoUrl||'https://repo.example.org/debian',
  release:Object.assign({Origin:'Custom',Label:'Custom',Suite:'stable',Codename:'stable',Version:'1.0',Description:''},CFG.release||{}),pkgs:[],nextId:1});
APP.snap=()=>JSON.stringify({aptstudio:1,name:APP.S.name,url:APP.S.url,release:APP.S.release,pkgs:APP.S.pkgs,nextId:APP.S.nextId});
APP.fromProj=j=>{
  const S=APP.newProj();
  S.name=j.name||S.name;S.url=j.url||S.url;S.release=Object.assign(S.release,j.release||{});
  S.pkgs=(j.pkgs||[]).map(p=>({id:0,comp:p.comp||'main',f:p.f||{},b:p.b,as:p.as}));
  S.nextId=1;S.pkgs.forEach(p=>p.id=S.nextId++);
  return S;
};
APP.mutate=(fn,defer,quiet)=>{
  APP.hist.push(APP.snap());if(APP.hist.length>40)APP.hist.shift();APP.fut=[];
  fn();
  if(quiet){APP.rev++;APP.save();APP.renderStatus();return}
  if(defer)setTimeout(()=>APP.changed(),0);else APP.changed();
};
APP.changed=()=>{APP.rev++;APP.save();APP.refresh()};
APP.save=U.debounce(()=>{if(!APP.cfg.autosave)return;try{localStorage.setItem(SK+'proj',APP.snap())}catch{}},700);
APP.restore=j=>{
  APP.S=APP.fromProj(JSON.parse(j));
  const ids=new Set(APP.S.pkgs.map(p=>p.id));
  APP.ui.sel=new Set([...APP.ui.sel].filter(i=>ids.has(i)));
  if(!ids.has(APP.ui.insp))APP.ui.insp=null;
  APP.changed();
};
APP.undo=()=>{if(!APP.hist.length)return;APP.fut.push(APP.snap());APP.restore(APP.hist.pop())};
APP.redo=()=>{if(!APP.fut.length)return;APP.hist.push(APP.snap());APP.restore(APP.fut.pop())};
APP.key=p=>p.f.Package+'|'+p.f.Version+'|'+p.f.Architecture;
APP.addPkgs=list=>{for(const p of list){p.id=APP.S.nextId++;if(p.blob){p.b=APP.bnext++;APP.blobs.set(p.b,p.blob);delete p.blob}APP.S.pkgs.push(p)}};
APP.idx=()=>{if(!APP._i||APP._i.rev!==APP.rev){APP._i=APT.index(APP.S.pkgs);APP._i.rev=APP.rev}return APP._i};
APP.issues=()=>{if(!APP._c||APP._c.rev!==APP.rev)APP._c={rev:APP.rev,l:APT.check(APP.S,APP.idx())};return APP._c.l};
APP.pk=id=>APP.idx().id.get(id);
APP.uniq=f=>[...new Set(APP.S.pkgs.map(f).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b)));
APP.arches=()=>{
  const r=(APP.S.release.Architectures||'').split(/\s+/).filter(Boolean);
  const a=[...new Set([...r,...APP.S.pkgs.map(p=>p.f.Architecture).filter(x=>x&&x!=='all')])];
  return a.length?a:['amd64'];
};
APP.comps=()=>{
  const r=(APP.S.release.Components||'').split(/\s+/).filter(Boolean);
  const a=[...new Set([...r,...APP.S.pkgs.map(p=>p.comp||'main')])];
  return a.length?a:['main'];
};
APP.suite=()=>APP.S.release.Codename||APP.S.release.Suite||'stable';

/* ===== filtrage / tri / regroupement ===== */
APP.gkey=(p,g)=>g==='Component'?(p.comp||'main'):g==='Letter'?(String(p.f.Package||'?')[0]||'?').toUpperCase():(p.f[g]||'—');
APP.list=()=>{
  const u=APP.ui,c=APP.cfg,fl=u.filter,gk=c.mode==='table'||c.group==='none'?null:c.group;
  const key=APP.rev+JSON.stringify([fl,c.sort,c.dir,gk]);
  if(APP._l&&APP._l.key===key)return APP._l.a;
  const q=fl.q.toLowerCase();
  const a=APP.S.pkgs.filter(p=>{const f=p.f;
    return(!fl.section||f.Section===fl.section)&&(!fl.arch||f.Architecture===fl.arch)&&(!fl.comp||(p.comp||'main')===fl.comp)
      &&(!fl.prio||f.Priority===fl.prio)&&(!fl.maint||f.Maintainer===fl.maint)
      &&(!q||((f.Package||'')+' '+(f.Description||'')+' '+(f.Maintainer||'')).toLowerCase().includes(q))});
  const k=c.sort,d=c.dir,get=p=>k==='Component'?(p.comp||'main'):(p.f[k]||''),num=k==='Size'||k==='Installed-Size';
  const L=(x,y)=>String(x).localeCompare(String(y),undefined,{numeric:true,sensitivity:'base'});
  a.sort((x,y)=>{
    if(gk){const g=L(APP.gkey(x,gk),APP.gkey(y,gk));if(g)return g}
    let r=num?(+get(x)||0)-(+get(y)||0):k==='Version'?APT.vcmp(get(x),get(y)):L(get(x),get(y));
    if(!r)r=L(x.f.Package||'',y.f.Package||'');
    return r*d;
  });
  APP._l={key,a};return a;
};

/* ===== notifications, occupation, dialogues ===== */
APP.toast=(m,err)=>{const d=document.createElement('div');d.className='toast'+(err?' err':'');d.textContent=m;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),err?7000:4000)};
APP.busy=async(msg,fn)=>{
  const b=$('#busy');b.innerHTML=`<span class="spinner"></span>${esc(msg)}`;b.hidden=false;
  await new Promise(r=>setTimeout(r,30));
  try{return await fn()}catch(e){console.error(e);APP.toast(String(e&&e.message||e),1)}finally{b.hidden=true}
};
APP.dlg=(title,body,o={})=>new Promise(res=>{
  const d=$('#dlg');let r=false;
  d.innerHTML=`<h2>${title}</h2><div>${body}</div><div class="row" style="justify-content:flex-end;margin-top:16px">${o.noOk?'':`<button class="primary" data-v="1">${o.ok||t('ok')}</button>`}<button data-v="0">${o.noOk?t('close'):t('cancel')}</button></div>`;
  d.onclick=e=>{const b=e.target.closest('[data-v]');if(b){r=b.dataset.v==='1';d.close()}};
  d.onclose=()=>res(r);d.showModal();
  const f=d.querySelector('input:not([type=checkbox]),textarea,select');if(f&&!o.noFocus)f.focus();
});
APP.confirm=(msg,ok)=>APP.dlg(t('confirm'),`<p>${msg}</p>`,{ok});

/* ===== sélection ===== */
APP.select=(id,add,force)=>{
  const u=APP.ui,open=APP.cfg.insp||force;
  if(add){if(u.sel.has(id))u.sel.delete(id);else u.sel.add(id);if(open)u.insp=u.sel.size?[...u.sel].pop():null}
  else{u.sel=new Set([id]);if(open)u.insp=id}
  APP.paint();
};
APP.paint=()=>{
  const s=APP.ui.sel;
  $$('[data-id]').forEach(el=>{const on=s.has(+el.dataset.id);el.classList.toggle('sel',on);const c=el.querySelector('input[type=checkbox]');if(c)c.checked=on});
  APP.renderInsp();APP.renderRibbon();APP.renderStatus();
  if(APP.onSel)APP.onSel();
};
APP.go=(v,keep)=>{
  const u=APP.ui;u.view=v;
  if(!keep){const m=VIEWTAB[v];if(m)u.tab=m}
  if(u.tab==='file')u.tab=u.prevTab;
  APP.refresh();
};
const VIEWTAB={home:'home',about:'home',pkgs:'pkgs',release:'repo',structure:'repo',source:'repo',graph:'ana',stats:'ana',check:'ana',settings:'set'};
const TABVIEW={home:'home',pkgs:'pkgs',repo:'release',ana:'stats',set:'settings'};
const TABS=['file','home','pkgs','repo','ana','view','set'];

/* ===== import ===== */
APP.pick=mode=>{APP.pmode=mode;const i=$('#fileIn');i.value='';i.click()};
APP.importFiles=async(files,mode='import')=>{
  if(!files.length)return;
  await APP.busy(t('importing'),async()=>{
    const ctx=APP.ctx(mode);
    for(const f of files)await APP.route(f.name,new Uint8Array(await f.arrayBuffer()),ctx);
    APP.commitImport(ctx,mode);
  });
};
APP.ctx=mode=>({pk:[],rel:null,relDepth:99,proj:null,skip:0,dup:0,errs:[],suite:'',
  seen:new Set(mode==='open'?[]:APP.S.pkgs.map(APP.key))});
APP.addFields=(ctx,list,comp)=>{
  for(const f of list){
    if(!f.Package)continue;
    const k=f.Package+'|'+f.Version+'|'+f.Architecture;
    if(ctx.seen.has(k)){ctx.dup++;continue}
    ctx.seen.add(k);ctx.pk.push({comp,f});
  }
};
APP.route=async(name,u,ctx)=>{
  const low=name.toLowerCase(),base=name.split('/').pop();
  try{
    if(low.endsWith('.zip')){for(const e of await U.unzip(u))await APP.route(e.name,await e.read(),ctx);return}
    if(/\.u?deb$/.test(low))return await APP.addDeb(base,u,ctx);
    if(low.endsWith('.json')){const j=JSON.parse(U.str(u));if(j&&j.aptstudio){ctx.proj=j}else ctx.skip++;return}
    if(/(^|\/)packages\.(xz|bz2|zst|lzma)$/i.test(name)){ctx.errs.push(name+': '+t('unsupported'));return}
    if(/(^|\/)packages(\.gz)?$/i.test(name)){
      const txt=U.str(/\.gz$/i.test(name)?await U.gunzip(u):u);
      const m=name.match(/dists\/([^/]+)\/(.+)\/binary-([^/]+)\/Packages/i);
      if(m&&!ctx.suite)ctx.suite=m[1];
      APP.addFields(ctx,APT.parse(txt),m?m[2]:'main');return;
    }
    if(/(^|\/)(in)?release$/i.test(name)){
      const d=name.split('/').length;
      if(d<ctx.relDepth){ctx.rel=APT.parseRelease(U.str(u));ctx.relDepth=d}
      return;
    }
    ctx.skip++;
  }catch(e){ctx.errs.push(name+': '+(e.message||e))}
};
APP.addDeb=async(base,u,ctx)=>{
  const f=APT.parse(await APT.parseDeb(u))[0];
  if(!f||!f.Package)throw new Error('control');
  const comp=f.Section&&f.Section.includes('/')?f.Section.split('/')[0]:'main';
  f.Size=String(u.length);f.MD5sum=U.md5(u);
  const s1=await U.sha('SHA-1',u),s2=await U.sha('SHA-256',u);
  if(s1)f.SHA1=s1;if(s2)f.SHA256=s2;
  f.Filename=APT.pool(f,comp,base);
  const k=f.Package+'|'+f.Version+'|'+f.Architecture;
  if(ctx.seen.has(k)){ctx.dup++;return}
  ctx.seen.add(k);ctx.pk.push({comp,f,blob:u});
};
APP.commitImport=(ctx,mode)=>{
  const wasEmpty=!APP.S.pkgs.length;
  if(ctx.proj){
    const P=APP.fromProj(ctx.proj);
    if(mode==='open'){APP.mutate(()=>{APP.S=P});APP.toast(t('opened',P.pkgs.length));APP.go('pkgs');return}
    for(const p of P.pkgs){const k=APP.key(p);if(ctx.seen.has(k)){ctx.dup++;continue}ctx.seen.add(k);ctx.pk.push({comp:p.comp,f:p.f})}
    if(wasEmpty)ctx.rel=Object.assign({},P.release,ctx.rel||{});
  }
  if(!ctx.pk.length&&!ctx.rel){APP.toast(ctx.errs.length?ctx.errs[0]:t('nothing'),1);return}
  const n=ctx.pk.length;
  APP.mutate(()=>{
    if(mode==='open'){APP.S=APP.newProj();APP.S.release.Suite=ctx.suite||APP.S.release.Suite;APP.S.release.Codename=ctx.suite||APP.S.release.Codename}
    if(ctx.rel&&(mode==='open'||wasEmpty)){
      APP.S.release=Object.assign(APP.S.release,ctx.rel);
      if(mode==='open'&&ctx.rel.Origin)APP.S.name=ctx.rel.Origin;
    }
    APP.addPkgs(ctx.pk);
  });
  let m=t('imported',n);if(ctx.dup)m+=' · '+t('dups',ctx.dup);if(ctx.skip)m+=' · '+t('skipped',ctx.skip);
  APP.toast(m);
  ctx.errs.slice(0,3).forEach(e=>APP.toast(e,1));
  if(n&&(wasEmpty||mode==='open'))APP.go('pkgs');
};
APP.importText=(txt,mode)=>{
  const ctx=APP.ctx(mode),list=APT.parse(APT.stripPgp(txt));
  if(list.length&&list[0].Package)APP.addFields(ctx,list,'main');
  else if(list.length&&(list[0].Suite||list[0].Codename||list[0].Origin))ctx.rel=APT.parseRelease(txt);
  APP.commitImport(ctx,mode);
};
APP.importUrl=async u=>{
  await APP.busy(t('downloading'),async()=>{
    let r;
    try{r=await fetch(u)}catch(e){throw new Error(t('cors'))}
    if(!r.ok)throw new Error('HTTP '+r.status);
    const ctx=APP.ctx('import');
    await APP.route(u.split('?')[0],new Uint8Array(await r.arrayBuffer()),ctx);
    APP.commitImport(ctx,'import');
  });
};

/* ===== export ===== */
APP.utcNow=()=>new Date().toUTCString().replace('GMT','UTC');
APP.tree=async()=>{
  if(APP._t&&APP._t.rev===APP.rev)return APP._t;
  const S=APP.S,suite=APP.suite(),base=`dists/${suite}/`,files=[],hs=[];
  const comps=APP.comps(),arches=APP.arches(),seenF=new Set();
  for(const comp of comps)for(const arch of arches){
    const pk=S.pkgs.filter(p=>(p.comp||'main')===comp&&(p.f.Architecture===arch||p.f.Architecture==='all'));
    const txt=U.u8(APT.packagesText(pk)),gz=await U.gzip(txt);
    const dir=`${comp}/binary-${arch}/`;
    const rel=U.u8(`Archive: ${suite}\nComponent: ${comp}\nOrigin: ${S.release.Origin||''}\nLabel: ${S.release.Label||''}\nArchitecture: ${arch}\n`);
    for(const[n,d]of[[dir+'Packages',txt],[dir+'Packages.gz',gz],[dir+'Release',rel]]){files.push({name:base+n,data:d});hs.push({n,d})}
    for(const f of await AS.repoFiles(comp,arch,suite)){if(seenF.has(f.n))continue;seenF.add(f.n);files.push({name:base+f.n,data:f.d});hs.push({n:f.n,d:f.d})}
  }
  const H={MD5Sum:[],SHA1:[],SHA256:[]};
  for(const h of hs){
    const sz=String(h.d.length).padStart(16);
    H.MD5Sum.push(` ${U.md5(h.d)} ${sz} ${h.n}`);
    const a=await U.sha('SHA-1',h.d),b=await U.sha('SHA-256',h.d);
    if(a)H.SHA1.push(` ${a} ${sz} ${h.n}`);if(b)H.SHA256.push(` ${b} ${sz} ${h.n}`);
  }
  const r=Object.assign({},S.release,{Architectures:arches.join(' '),Components:comps.join(' '),Date:APP.utcNow()});
  let rt=APT.ser(r,APT.REL_ORDER);
  for(const k of Object.keys(H))if(H[k].length)rt+=k+':\n'+H[k].join('\n')+'\n';
  files.push({name:base+'Release',data:U.u8(rt)});
  return APP._t={rev:APP.rev,files,release:rt,suite};
};
APP.sourcesList=()=>{
  const signed=GPG.key&&APP.cfg.sign,opt=signed?`[signed-by=/usr/share/keyrings/${GPG.kname()}.gpg]`:'[trusted=yes]';
  return`# ${APP.S.name}\n# ${signed?'Dépôt signé / Signed repository':'Dépôt non signé / Unsigned repository'}\ndeb ${opt} ${APP.S.url||'https://repo.example.org/debian'} ${APP.suite()} ${APP.comps().join(' ')}\n`;
};
APP.csv=()=>{
  const cols=['Package','Version','Architecture','Component','Section','Priority','Maintainer','Installed-Size','Size','Depends','Homepage','Description'];
  const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"';
  const get=(p,c)=>c==='Component'?(p.comp||'main'):c==='Description'?(p.f.Description||'').split('\n')[0]:p.f[c];
  return'\ufeff'+cols.join(',')+'\n'+APP.S.pkgs.map(p=>cols.map(c=>q(get(p,c))).join(',')).join('\n');
};
Object.assign(APP,{slug:()=>U.slug(APP.S.name)});

/* ===== actions ===== */
APP.newPkg=()=>{
  const S=APP.S;let n='new-package',i=1;
  const names=new Set(S.pkgs.map(p=>p.f.Package));
  while(names.has(n))n='new-package-'+(++i);
  const p={comp:APP.comps()[0]||'main',f:{Package:n,Version:'1.0',Architecture:APP.arches()[0],Maintainer:'',Section:'misc',Priority:'optional',Description:t('newdesc')}};
  APP.mutate(()=>APP.addPkgs([p]));
  APP.select(p.id);
};
APP.bulkDialog=async()=>{
  const n=APP.ui.sel.size;if(!n)return;
  const fields=['Section','Priority','Component','Maintainer','Architecture','Homepage','Version'];
  const ok=await APP.dlg(t('bulk'),`<p>${t('bulk_n',n)}</p><label>${t('field')}<select id="bf">${fields.map(f=>`<option value="${f}">${t('col_'+f)}</option>`).join('')}</select></label><label>${t('value')}<input id="bv"></label>`);
  if(!ok)return;
  const f=$('#bf').value,v=$('#bv').value.trim();
  APP.mutate(()=>{for(const id of APP.ui.sel){const p=APP.pk(id);if(!p)continue;if(f==='Component')p.comp=v||'main';else if(v)p.f[f]=v;else delete p.f[f]}});
};
APP.exportZip=async()=>{
  let pool=false;
  if(APP.S.pkgs.some(p=>APP.blobs.has(p.b)))pool=await APP.confirm(t('inc_pool'),t('yes'));
  let signer=null;
  if(GPG.canSign()&&APP.cfg.sign){signer=await GPG.unlock();if(!signer)APP.toast(t('gpg_unsigned'),1)}
  await APP.busy(t('exporting'),async()=>{
    const T=await APP.tree(),files=T.files.slice();
    if(signer){
      const sg=await GPG.sign(signer,T.release),nm=GPG.kname();
      files.push({name:`dists/${T.suite}/InRelease`,data:U.u8(sg.inrelease)},{name:`dists/${T.suite}/Release.gpg`,data:U.u8(sg.detached)},
        {name:nm+'.gpg',data:await GPG.pubBin()},{name:nm+'.asc',data:U.u8(GPG.key.pub)});
    }
    if(pool)for(const p of APP.S.pkgs){const b=APP.blobs.get(p.b);if(b&&p.f.Filename)files.push({name:p.f.Filename,data:b})}
    files.push({name:'sources.list',data:U.u8(APP.sourcesList())});
    files.push({name:'README.txt',data:U.u8(`${APP.S.name}\nGenerated by ${t('app')} — ${APP.utcNow()}\n\nServe this folder over HTTP(S) and add the line from sources.list to /etc/apt/sources.list.d/.\n`)});
    U.download(`${APP.slug()}-${T.suite}.zip`,await U.zip(files));
    APP.toast(t('exported'));
  });
};
Object.assign(ACT,{
  tab:k=>{
    const u=APP.ui;
    if(k==='file'){if(u.tab==='file')u.tab=u.prevTab;else{u.prevTab=u.tab;u.tab='file'}APP.renderTabs();APP.renderRibbon();APP.renderSide();return}
    u.tab=k;if(TABVIEW[k])u.view=TABVIEW[k];APP.refresh();
  },
  go:v=>APP.go(v),
  mode:m=>{APP.cfg.mode=m;APP.saveCfg();if(APP.ui.view!=='pkgs')APP.go('pkgs',APP.ui.tab==='view');else APP.refresh()},
  new:async()=>{if(APP.S.pkgs.length&&!await APP.confirm(t('confirm_new'),t('yes')))return;APP.mutate(()=>{APP.S=APP.newProj()});APP.ui.sel=new Set();APP.ui.insp=null;APP.go('home')},
  open:()=>APP.pick('open'),
  import:()=>APP.pick('import'),
  paste:async()=>{
    const ok=await APP.dlg(t('paste'),`<p class="mut">${t('paste_hint')}</p><textarea id="pt" rows="12" style="font-family:Consolas,monospace;font-size:12px" placeholder="Package: ...\nVersion: ..."></textarea><label>${t('mode')}<select id="pm"><option value="import">${t('m_merge')}</option><option value="open">${t('m_replace')}</option></select></label>`);
    if(ok&&$('#pt').value.trim())APP.importText($('#pt').value,$('#pm').value);
  },
  url:async()=>{
    const ok=await APP.dlg(t('url'),`<p class="mut">${t('url_hint')}</p><input id="pu" placeholder="https://deb.example.org/dists/stable/main/binary-amd64/Packages.gz">`);
    if(ok&&$('#pu').value.trim())APP.importUrl($('#pu').value.trim());
  },
  sample:async()=>{
    if(APP.S.pkgs.length&&!await APP.confirm(t('confirm_sample'),t('yes')))return;
    const s=APT.sample();
    APP.mutate(()=>{APP.S=APP.newProj();APP.S.name=t('sample_name');APP.S.pkgs=s.pkgs;APP.S.nextId=s.nextId;APP.S.release.Origin='Demo';APP.S.release.Label='Demo';APP.S.release.Description=t('sample_name')});
    APP.ui.sel=new Set();APP.ui.insp=null;APP.go('home');
  },
  add:()=>APP.newPkg(),
  dup:()=>{
    const ids=[...APP.ui.sel];if(!ids.length)return;
    const out=[];
    APP.mutate(()=>{for(const id of ids){const p=APP.pk(id);if(p){const c={comp:p.comp,f:{...p.f},as:p.as?JSON.parse(JSON.stringify(p.as)):undefined};c.f.Package+='-copy';delete c.f.Filename;out.push(c)}}APP.addPkgs(out)});
    APP.ui.sel=new Set(out.map(p=>p.id));APP.ui.insp=out.length?out[out.length-1].id:null;APP.paint();
  },
  del:async()=>{
    const ids=[...APP.ui.sel];if(!ids.length)return;
    if(!await APP.confirm(t('confirm_del',ids.length),t('delete')))return;
    APP.mutate(()=>{const s=new Set(ids);APP.S.pkgs=APP.S.pkgs.filter(p=>!s.has(p.id))});
    APP.ui.sel=new Set();APP.ui.insp=null;APP.paint();
  },
  edit:()=>{const u=APP.ui;if(u.sel.size){u.insp=[...u.sel].pop();APP.renderInsp()}},
  closeInsp:()=>{APP.ui.insp=null;APP.renderInsp()},
  toggleinsp:()=>APP.setCfg('insp',!APP.cfg.insp),
  undo:()=>APP.undo(),redo:()=>APP.redo(),
  selall:()=>{APP.ui.sel=new Set(APP.list().map(p=>p.id));APP.paint()},
  selnone:()=>{APP.ui.sel=new Set();APP.paint()},
  selinv:()=>{const s=APP.ui.sel;APP.ui.sel=new Set(APP.list().filter(p=>!s.has(p.id)).map(p=>p.id));APP.paint()},
  selpage:(_,el)=>{const ids=$$('#plist [data-id]').map(e=>+e.dataset.id);const on=ids.every(i=>APP.ui.sel.has(i));ids.forEach(i=>on?APP.ui.sel.delete(i):APP.ui.sel.add(i));APP.paint()},
  bulk:()=>APP.bulkDialog(),
  sort:c=>{if(APP.cfg.sort===c)APP.cfg.dir*=-1;else{APP.cfg.sort=c;APP.cfg.dir=1}APP.saveCfg();APP.refresh()},
  sortdir:()=>{APP.cfg.dir*=-1;APP.saveCfg();APP.refresh()},
  clearflt:()=>{APP.ui.filter={q:'',section:'',arch:'',comp:'',prio:'',maint:''};APP.ui.page=0;if(APP.ui.view!=='pkgs')APP.go('pkgs');else APP.refresh()},
  flt:s=>{const[k,...v]=s.split(':');APP.ui.filter[k]=v.join(':');APP.ui.page=0;APP.go('pkgs')},
  page:p=>{const u=APP.ui;u.page=p==='prev'?Math.max(0,u.page-1):p==='next'?u.page+1:+p;if(APP.fillList)APP.fillList()},
  cols:async()=>{
    const ok=await APP.dlg(t('cols'),`<div class="pick">${APP.COLS.map(c=>`<label class="row"><input type="checkbox" value="${c}"${APP.cfg.cols.includes(c)?' checked':''}> ${t('col_'+c)}</label>`).join('')}</div>`);
    if(ok){APP.cfg.cols=$$('#dlg .pick input:checked').map(i=>i.value);APP.saveCfg();APP.refresh()}
  },
  exp:async k=>{
    if(k==='zip')return APP.exportZip();
    await APP.busy(t('exporting'),async()=>{
      const nm=APP.slug();
      if(k==='packages')U.download('Packages',APT.packagesText(APP.S.pkgs),'text/plain');
      else if(k==='gz')U.download('Packages.gz',await U.gzip(U.u8(APT.packagesText(APP.S.pkgs))));
      else if(k==='release')U.download('Release',(await APP.tree()).release,'text/plain');
      else if(k==='json')U.download(nm+'.aptstudio.json',APP.snap(),'application/json');
      else if(k==='csv')U.download(nm+'.csv',APP.csv(),'text/csv');
      else if(k==='sources')U.download('sources.list',APP.sourcesList(),'text/plain');
      APP.toast(t('exported'));
    });
  },
  fillfn:()=>{let n=0;APP.mutate(()=>{for(const p of APP.S.pkgs)if(!p.f.Filename&&p.f.Package){p.f.Filename=APT.pool(p.f,p.comp);n++}});APP.toast(t('filled',n))},
  sortall:()=>APP.mutate(()=>APP.S.pkgs.sort((a,b)=>String(a.f.Package).localeCompare(String(b.f.Package))||APT.vcmp(a.f.Version,b.f.Version))),
  autorel:()=>APP.mutate(()=>{APP.S.release.Architectures=APP.arches().join(' ');APP.S.release.Components=APP.comps().join(' ')}),
  touch:()=>APP.mutate(()=>{APP.S.release.Date=APP.utcNow()}),
  theme:v=>APP.setCfg('theme',v==='cycle'?({auto:'light',light:'dark',dark:'auto'})[APP.cfg.theme]:v),
  lang:v=>APP.setCfg('lang',v==='toggle'?(APP.cfg.lang==='fr'?'en':'fr'):v),
  accent:v=>APP.setCfg('accent',v),
  resetcfg:async()=>{if(await APP.confirm(t('confirm_reset'),t('yes'))){APP.cfg=Object.assign({},APP.DEF);APP.saveCfg();APP.applyTheme();APP.refresh()}},
  goto:n=>{const p=APP.idx().by.get(n)?.[0]||APP.idx().prov.get(n)?.[0];if(p)APP.select(p.id,false,true);else APP.toast(t('not_in_repo',n),1)},
  delx:k=>{const p=APP.pk(APP.ui.insp);if(p)APP.mutate(()=>{delete p.f[k]})},
  addx:async()=>{
    const p=APP.pk(APP.ui.insp);if(!p)return;
    const ok=await APP.dlg(t('addfield'),`<label>${t('field')}<input id="xk" placeholder="Multi-Arch"></label><label>${t('value')}<input id="xv"></label>`);
    const k=ok&&$('#xk').value.trim();
    if(k&&/^[A-Za-z][\w-]*$/.test(k))APP.mutate(()=>{p.f[k]=$('#xv').value})
  },
  about:()=>APP.go('about')
});

/* ===== ruban ===== */
const rb=(i,l,a,o={})=>({k:'rb',i,l,a,...o}),sm=(i,l,a,o={})=>({k:'sm',i,l,a,...o});
const col=(...items)=>({k:'col',items}),sel=(id,l,opts,val,num)=>({k:'sel',id,l,opts,val,num});
const chk=(id,l,val)=>({k:'chk',id,l,val}),rng=(id,l,min,max,val)=>({k:'rng',id,l,min,max,val});
APP.ribbonDef=tab=>{
  const u=APP.ui,c=APP.cfg,has=u.sel.size>0,g=u.graph;
  const modes=[['tiles','grid'],['list','list'],['details','details'],['icons','icons'],['table','table']];
  const modeBtns=modes.map(([k,i])=>rb(i,'m_'+k,'mode:'+k,{on:c.mode===k&&u.view==='pkgs'}));
  const themeBtns=[['light','sun'],['dark','moon'],['auto','auto']].map(([k,i])=>rb(i,'th_'+k,'theme:'+k,{on:c.theme===k}));
  const imp=[rb('import','import','import'),col(sm('clip','paste','paste'),sm('cloud','url','url'))];
  const exp=[rb('zip','exp_zip','exp:zip'),col(sm('doc','Packages','exp:packages'),sm('zip','Packages.gz','exp:gz'),sm('doc','Release','exp:release'))];
  switch(tab){
  case'home':return[
    ['g_repo',[rb('plus','new','new'),rb('folder','open','open'),...imp]],
    ['g_pkg',[rb('pkg','add','add'),rb('copy','dup','dup',{dis:!has}),rb('trash','delete','del',{dis:!has}),rb('edit','edit','edit',{dis:!has})]],
    ['g_hist',[col(sm('undo','undo','undo',{dis:!APP.hist.length}),sm('redo','redo','redo',{dis:!APP.fut.length}))]],
    ['g_export',exp],['g_sample',[rb('star','sample','sample')]]];
  case'pkgs':return[
    ['g_sel',[col(sm('selall','selall','selall'),sm('x','selnone','selnone'),sm('swap','selinv','selinv')),rb('sliders','bulk','bulk',{dis:!has})]],
    ['g_view',modeBtns],
    ['g_org',[col(
      sel('group','groupby',['none','Section','Architecture','Component','Priority','Maintainer','Letter'].map(x=>[x,x==='none'?t('none'):t('col_'+x)]),c.group),
      sel('sort','sortby',['Package','Version','Architecture','Component','Section','Priority','Maintainer','Installed-Size','Size'].map(x=>[x,t('col_'+x)]),c.sort),
      sm('sort','sortdir','sortdir'))]],
    ['g_filter',[rb('filter','clearflt','clearflt'),rb('table','cols','cols')]],
    ['g_pkg',[rb('pkg','add','add'),rb('copy','dup','dup',{dis:!has}),rb('trash','delete','del',{dis:!has})]]];
  case'repo':return[
    ['g_pages',[rb('sliders','release','go:release',{on:u.view==='release'}),rb('tree','structure','go:structure',{on:u.view==='structure'}),rb('code','source','go:source',{on:u.view==='source'})]],
    ['g_tools',[rb('wand','fillfn','fillfn'),rb('sortaz','sortall','sortall'),rb('refresh','autorel','autorel'),rb('clock','touch','touch')]],
    ['g_security',[rb('key','keys','go:keys',{on:u.view==='keys'}),rb('shield','keyringdeb','keyringdeb',{dis:!GPG.key}),col(chk('sign','sign',c.sign))]],
    ['g_appstream',[rb('appstream','appstream','go:appstream',{on:u.view==='appstream'}),col(sm('import','as_import','asimport'),sm('export','as_export','asexport'))]],
    ['g_import',imp],['g_export',[...exp.slice(0,1),col(sm('doc','Packages','exp:packages'),sm('doc','Release','exp:release'),sm('link','sources.list','exp:sources'))]]];
  case'ana':return[
    ['g_pages',[rb('graph','graph','go:graph',{on:u.view==='graph'}),rb('chart','stats','go:stats',{on:u.view==='stats'}),rb('check','check','go:check',{on:u.view==='check'})]],
    ['g_graph',[col(sel('g.mode','g_mode',[['sel',t('g_sel')],['all',t('g_all')]],g.mode),sel('g.depth','g_depth',[1,2,3,4].map(x=>[x,x]),g.depth,1),chk('g.rec','g_rec',g.rec))]]];
  case'view':return[
    ['g_view',modeBtns],
    ['g_tile',[col(sel('tile','tilesize',[['s',t('sz_s')],['m',t('sz_m')],['l',t('sz_l')]],c.tile),sel('dens','density',[['c',t('d_c')],['n',t('d_n')],['a',t('d_a')]],c.dens),sel('perPage','perpage',[50,100,200,500].map(x=>[x,x]),c.perPage,1))]],
    ['g_pane',[rb('panel','inspector','toggleinsp',{on:c.insp})]],
    ['g_theme',themeBtns],
    ['g_text',[col(rng('fs','fontsize',11,20,c.fs),chk('anim','anim',c.anim))]]];
  case'set':return[
    ['g_lang',[rb('lang','FR','lang:fr',{on:c.lang==='fr'}),rb('lang','EN','lang:en',{on:c.lang==='en'})]],
    ['g_theme',themeBtns],
    ['g_accent',[{k:'sw'}]],
    ['g_misc',[col(chk('autosave','autosave',c.autosave)),rb('gear','openset','go:settings'),rb('refresh','reset','resetcfg')]]];
  }
  return[];
};
APP.rib1=x=>{
  if(x.k==='rb')return`<button class="rb${x.on?' on':''}" data-a="${x.a}"${x.dis?' disabled':''}>${ic(x.i)}<span>${t(x.l)}</span></button>`;
  if(x.k==='sm')return`<button class="sm${x.on?' on':''}" data-a="${x.a}"${x.dis?' disabled':''}>${ic(x.i)}${t(x.l)}</button>`;
  if(x.k==='sel')return`<label class="lbl">${t(x.l)}<select data-s="${x.id}"${x.num?' data-num="1"':''}>${x.opts.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(x.val)?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
  if(x.k==='chk')return`<label class="lbl"><span>${t(x.l)}</span><input type="checkbox" data-s="${x.id}"${x.val?' checked':''}></label>`;
  if(x.k==='rng')return`<label class="lbl">${t(x.l)}<input type="range" data-s="${x.id}" min="${x.min}" max="${x.max}" value="${x.val}"></label>`;
  if(x.k==='col')return`<div class="col">${x.items.map(APP.rib1).join('')}</div>`;
  if(x.k==='sw')return`<div class="col"><div class="msw">${APP.ACC.map(a=>`<button style="background:${a}" class="${a===APP.cfg.accent?'on':''}" data-a="accent:${a}" title="${a}"></button>`).join('')}</div><label class="lbl">${t('custom')}<input type="color" data-s="accent" value="${APP.cfg.accent}"></label></div>`;
  return'';
};
APP.renderTabs=()=>{
  const u=APP.ui;
  $('#tabs').innerHTML=TABS.map(k=>`<button data-a="tab:${k}" class="${k==='file'?'file ':''}${u.tab===k?'on':''}">${t('tab_'+k)}</button>`).join('');
};
APP.renderRibbon=()=>{
  const tab=APP.ui.tab==='file'?APP.ui.prevTab:APP.ui.tab;
  const sc=$('#ribbon').scrollLeft;
  $('#ribbon').innerHTML=APP.ribbonDef(tab).map(([l,items])=>`<div class="group"><div class="gbody">${items.map(APP.rib1).join('')}</div><div class="glabel">${t(l)}</div></div>`).join('');
  $('#ribbon').scrollLeft=sc;
};
APP.renderSide=()=>{
  const s=$('#side'),open=APP.ui.tab==='file';
  s.hidden=!open;if(!open)return;
  const it=(i,l,d,a)=>`<button class="item" data-a="${a}">${ic(i)}<span>${t(l)}${d?`<small>${t(d)}</small>`:''}</span></button>`;
  s.innerHTML=`<div class="side-head"><b>${t('tab_file')}</b><button data-a="tab:file" title="${t('close')}">${ic('chevl')}</button></div><div class="side-body">
  <h3>${t('g_repo')}</h3>${it('plus','new','new_d','new')}${it('folder','open','open_d','open')}${it('import','import','import_d','import')}${it('clip','paste','paste_d','paste')}${it('cloud','url','url_d','url')}${it('star','sample','sample_d','sample')}
  <h3>${t('g_export')}</h3>${it('zip','exp_zip','exp_zip_d','exp:zip')}${it('doc','Packages','','exp:packages')}${it('zip','Packages.gz','','exp:gz')}${it('doc','Release','','exp:release')}${it('code','exp_json','exp_json_d','exp:json')}${it('table','exp_csv','','exp:csv')}${it('link','sources.list','','exp:sources')}
  <h3>${t('app')}</h3>${it('key','keys','','go:keys')}${it('appstream','appstream','','go:appstream')}${it('gear','tab_set','','go:settings')}${it('lang','lang_toggle','','lang:toggle')}${it('info','about','','about')}</div>`;
};
APP.renderStatus=()=>{
  const S=APP.S,u=APP.ui,kb=S.pkgs.reduce((s,p)=>s+(+p.f['Installed-Size']||0),0);
  $('#status').textContent=`${S.name} · ${t('n_pkgs',S.pkgs.length)}${u.sel.size?' · '+t('n_sel',u.sel.size):''} · ${U.fmtBytes(kb*1024,APP.units())}`;
  $('#fmodes').innerHTML=[['tiles','grid'],['list','list'],['details','details'],['icons','icons'],['table','table']].map(([k,i])=>`<button class="sm${APP.cfg.mode===k&&u.view==='pkgs'?' on':''}" data-a="mode:${k}" title="${t('m_'+k)}">${ic(i)}</button>`).join('');
};
APP.units=()=>APP.cfg.lang==='fr'?['o','Ko','Mo','Go']:['B','KB','MB','GB'];
APP.fmt=n=>U.fmtBytes(n,APP.units());
APP.icon=()=>CFG.icon||'icon.svg';
APP.logo=(c='')=>`<img class="${c}" src="${esc(APP.icon())}" alt="">`;
APP.applyStatic=()=>{
  const ext=CFG.titleBar===true,nm=t('app');
  document.title=nm;$('#favicon').href=APP.icon();
  $('#appname').textContent=nm;$('#appname').hidden=CFG.showName===false;
  $$('.logo').forEach(i=>{i.src=APP.icon();i.style.display=CFG.showLogo===false?'none':''});
  $('#apptitle').hidden=!ext;$('#titlebar>b').hidden=ext;
  $('#apptitle .atitle').textContent=CFG.showName===false?'':nm;
  const host=ext?$('#apptitle'):$('#titlebar');if($('#search').parentNode!==host)host.appendChild($('#search'));
  $('#q').placeholder=t('search_ph');
  if(ext){const q=(i,a,l,d)=>`<button data-a="${a}" title="${t(l)}"${d?' disabled':''}>${ic(i)}</button>`;
    $('#quick').innerHTML=q('undo','undo','undo',!APP.hist.length)+q('redo','redo','redo',!APP.fut.length)+q('zip','exp:zip','exp_zip')+q('auto','theme:cycle','theme')+q('lang','lang:toggle','lang_toggle')+q('gear','go:settings','tab_set')+q('info','about','about')}
};
APP.renderView=()=>{
  const v=$('#view'),u=APP.ui,sc=$('.scrollbox',v),top=sc&&APP.lastView===u.view?sc.scrollTop:0;
  if(APP.cleanup){APP.cleanup();APP.cleanup=null}
  APP.onSel=null;APP.fillList=null;
  v.classList.toggle('enter',APP.lastView!==u.view);
  v.innerHTML='';
  (APP.views[u.view]||APP.views.home)(v);
  APP.lastView=u.view;
  const s2=$('.scrollbox',v);if(s2&&top)s2.scrollTop=top;
};
APP.refresh=()=>{
  APP.applyStatic();APP.renderTabs();APP.renderRibbon();APP.renderSide();APP.renderView();APP.renderInsp();APP.renderStatus();
};
APP.empty=v=>{
  v.innerHTML=`<div class="scrollbox"><div class="empty pad"><div>${APP.logo('elogo')}</div><h2>${t('empty_t')}</h2><p class="mut">${t('empty_d')}</p>
  <div class="row" style="justify-content:center"><button class="primary" data-a="import">${ic('import')} ${t('import')}</button><button data-a="add">${ic('plus')} ${t('add')}</button><button data-a="sample">${ic('star')} ${t('sample')}</button></div></div></div>`;
};

/* ===== initialisation & événements ===== */
APP.init=()=>{
  APP.cfg=APP.loadCfg();I18N.lang=APP.cfg.lang;
  document.body.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;width:0;height:0" aria-hidden="true">${Object.entries(ICONS).map(([k,d])=>`<symbol id="i-${k}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('')}</svg>`);
  let restored=false;
  try{const j=localStorage.getItem(SK+'proj');if(j&&APP.cfg.autosave){APP.S=APP.fromProj(JSON.parse(j));restored=APP.S.pkgs.length>0}}catch{}
  if(!APP.S)APP.S=APP.newProj();
  APP.applyTheme();
  const D=document;
  D.addEventListener('click',e=>{
    $('#ctx').hidden=true;
    const q=$('#results');if(!e.target.closest('#search'))q.hidden=true;
    const a=e.target.closest('[data-a]');if(!a||a.disabled)return;
    if(a.closest('#side')&&APP.ui.tab==='file'&&!a.dataset.a.startsWith('tab:')){APP.ui.tab=APP.ui.prevTab;APP.renderTabs();APP.renderRibbon();APP.renderSide()}
    const[n,...r]=a.dataset.a.split(':');
    if(ACT[n])ACT[n](r.join(':'),a,e);
  });
  D.addEventListener('change',e=>{
    const s=e.target.closest('[data-s]');if(!s)return;
    let v=s.type==='checkbox'?s.checked:s.type==='range'?+s.value:s.value;
    if(s.dataset.num)v=+v;
    APP.setCfg(s.dataset.s,v);
  });
  $('#fileIn').onchange=e=>APP.importFiles([...e.target.files],APP.pmode);
  /* glisser-déposer */
  let dc=0;
  addEventListener('dragenter',e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files')){dc++;D.body.classList.add('dragging')}});
  addEventListener('dragleave',()=>{if(--dc<=0){dc=0;D.body.classList.remove('dragging')}});
  addEventListener('dragover',e=>e.preventDefault());
  addEventListener('drop',e=>{e.preventDefault();dc=0;D.body.classList.remove('dragging');APP.importFiles([...e.dataTransfer.files],APP.S.pkgs.length?'import':'open')});
  /* recherche globale */
  const q=$('#q'),res=$('#results');
  q.oninput=U.debounce(()=>{
    const v=q.value.trim().toLowerCase();
    if(!v){res.hidden=true;return}
    const L=APP.S.pkgs.filter(p=>(p.f.Package||'').toLowerCase().includes(v)||(p.f.Description||'').toLowerCase().includes(v)).slice(0,14);
    res.innerHTML=L.length?L.map(p=>`<button data-a="goto:${esc(p.f.Package)}">${ic(APP.icFor(p))} <b>${esc(p.f.Package)}</b> <span class="mut">${esc(p.f.Version||'')}</span></button>`).join(''):`<div class="pad-s mut">${t('no_match')}</div>`;
    res.hidden=false;
  },120);
  q.onkeydown=e=>{
    if(e.key==='Enter'){APP.ui.filter.q=q.value.trim();APP.ui.page=0;q.value='';res.hidden=true;APP.go('pkgs')}
    if(e.key==='Escape'){q.value='';res.hidden=true}
  };
  /* raccourcis */
  D.addEventListener('keydown',e=>{
    const typing=/INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName);
    const m=e.ctrlKey||e.metaKey;
    if(m&&e.key==='f'){e.preventDefault();q.focus();q.select()}
    else if(m&&e.key==='z'&&!typing){e.preventDefault();APP.undo()}
    else if(m&&(e.key==='y'||(e.shiftKey&&e.key==='Z'))&&!typing){e.preventDefault();APP.redo()}
    else if(m&&e.key==='a'&&!typing&&APP.ui.view==='pkgs'){e.preventDefault();ACT.selall()}
    else if(e.key==='Delete'&&!typing)ACT.del();
    else if(e.key==='Escape'&&!typing){APP.ui.insp=null;APP.renderInsp();$('#ctx').hidden=true}
  });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(APP.cfg.theme==='auto')APP.applyTheme()});
  addEventListener('beforeunload',e=>{if(APP.hist.length&&!APP.cfg.autosave){e.preventDefault();e.returnValue=''}});
  APP.refresh();
  if(restored)APP.toast(t('restored',APP.S.pkgs.length));
};
