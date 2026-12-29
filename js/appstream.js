'use strict';
/* Métadonnées AppStream : édition par paquet, metainfo.xml, catalogue DEP-11 (Components-<arch>.yml.gz + icônes) */
const AS={
  TYPES:['desktop-application','console-application','web-application','addon','font','icon-theme','runtime','generic','inputmethod','localization','repository','firmware','driver','codec'],
  URLS:['homepage','bugtracker','help','faq','donation','translate','contact','vcs-browser'],
  CATS:['AudioVideo','Development','Education','Game','Graphics','Network','Office','Science','Settings','System','Utility']
};
const cap=s=>String(s||'').replace(/[-_.+]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase()).trim();
AS.x=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
AS.list=s=>String(s||'').split(/[,;]\s*|\n/).map(x=>x.trim()).filter(Boolean);
AS.lines=s=>String(s||'').split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(r=>r[0]);
AS.iconFile=a=>a.id.replace(/[^A-Za-z0-9._-]/g,'_')+'.png';

AS.blank=p=>{
  const f=p.f,n=(f.Package||'app').replace(/[^A-Za-z0-9_]/g,'_'),d=(f.Description||'').split('\n');
  let id='local.'+n;
  try{const h=new URL(f.Homepage).hostname.replace(/^www\./,'').split('.').reverse().join('.');if(h)id=h+'.'+n}catch{}
  const a={id,type:'console-application',name:cap(f.Package),summary:d[0]||'',description:d.slice(1).join('\n').replace(/^\s*\.\s*$/gm,'').trim(),
    dev:'',license:'',mlicense:'CC0-1.0',categories:'',keywords:'',iconKind:'none',iconVal:'',screens:'',
    releases:`${f.Version||''} | ${new Date().toISOString().slice(0,10)} | `,oars:true,launchable:'',binaries:f.Package||'',colorL:'',colorD:''};
  for(const u of AS.URLS)a['u_'+u]='';
  a.u_homepage=f.Homepage||'';
  return a;
};
AS.missing=a=>{const m=[];if(!a.id)m.push('id');if(!a.name)m.push('name');if(!a.summary)m.push('summary');if(!a.license&&!['repository','generic'].includes(a.type))m.push('project_license');return m};

/* description texte -> balisage AppStream (<p>, <ul>) */
AS.markup=txt=>{
  const out=[];
  for(const para of String(txt||'').replace(/\r/g,'').split(/\n\s*\n/)){
    const L=para.split('\n').map(l=>l.trim()).filter(Boolean);if(!L.length)continue;
    if(L.every(l=>/^[-*]\s+/.test(l)))out.push('<ul>'+L.map(l=>`<li>${AS.x(l.replace(/^[-*]\s+/,''))}</li>`).join('')+'</ul>');
    else out.push('<p>'+AS.x(L.join(' '))+'</p>');
  }
  return out;
};
AS.date=d=>{const t=Date.parse(d);return isNaN(t)?0:Math.floor(t/1000)};

/* ---- metainfo.xml ---- */
AS.xml=p=>{
  const a=p.as,X=AS.x,L=['<?xml version="1.0" encoding="UTF-8"?>',`<component type="${X(a.type)}">`,`  <id>${X(a.id)}</id>`];
  const tag=(t,v,i='  ')=>{if(v)L.push(`${i}<${t}>${X(v)}</${t}>`)};
  tag('metadata_license',a.mlicense);tag('project_license',a.license);tag('name',a.name);tag('summary',a.summary);
  const md=AS.markup(a.description);
  if(md.length){L.push('  <description>');md.forEach(m=>L.push('    '+m));L.push('  </description>')}
  tag('developer_name',a.dev);
  for(const u of AS.URLS)if(a['u_'+u])L.push(`  <url type="${u}">${X(a['u_'+u])}</url>`);
  if(a.launchable)L.push(`  <launchable type="desktop-id">${X(a.launchable)}</launchable>`);
  if(a.iconKind==='stock'&&a.iconVal)L.push(`  <icon type="stock">${X(a.iconVal)}</icon>`);
  if(a.iconKind==='remote'&&a.iconVal)L.push(`  <icon type="remote">${X(a.iconVal)}</icon>`);
  if(a.iconKind==='data'&&a.iconVal)L.push(`  <icon type="local" width="128" height="128">/usr/share/icons/hicolor/128x128/apps/${X(AS.iconFile(a))}</icon>`);
  const cats=AS.list(a.categories);if(cats.length){L.push('  <categories>');cats.forEach(c=>L.push(`    <category>${X(c)}</category>`));L.push('  </categories>')}
  const kw=AS.list(a.keywords);if(kw.length){L.push('  <keywords>');kw.forEach(c=>L.push(`    <keyword>${X(c)}</keyword>`));L.push('  </keywords>')}
  const sc=AS.lines(a.screens);
  if(sc.length){L.push('  <screenshots>');sc.forEach((r,i)=>{L.push(`    <screenshot${i?'':' type="default"'}>`);if(r[1])L.push(`      <caption>${X(r[1])}</caption>`);L.push(`      <image type="source">${X(r[0])}</image>`,'    </screenshot>')});L.push('  </screenshots>')}
  const rl=AS.lines(a.releases).filter(r=>r[0]);
  if(rl.length){L.push('  <releases>');for(const r of rl){
    L.push(`    <release version="${X(r[0])}"${r[1]?` date="${X(r[1])}"`:''}${r[2]?'>':'/>'}`);
    if(r[2]){L.push('      <description>');AS.markup(r[2]).forEach(m=>L.push('        '+m));L.push('      </description>','    </release>')}}
    L.push('  </releases>')}
  if(a.oars)L.push('  <content_rating type="oars-1.1"/>');
  const bin=AS.list(a.binaries);if(bin.length){L.push('  <provides>');bin.forEach(b=>L.push(`    <binary>${X(b)}</binary>`));L.push('  </provides>')}
  if(a.colorL||a.colorD){L.push('  <branding>');if(a.colorL)L.push(`    <color type="primary" scheme_preference="light">${X(a.colorL)}</color>`);if(a.colorD)L.push(`    <color type="primary" scheme_preference="dark">${X(a.colorD)}</color>`);L.push('  </branding>')}
  L.push('</component>','');return L.join('\n');
};

/* ---- DEP-11 (YAML) ---- */
const isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
const ysc=v=>typeof v==='number'||typeof v==='boolean'?String(v):JSON.stringify(String(v));
const yempty=v=>v===undefined||v===null||v===''||(Array.isArray(v)&&!v.length)||(isO(v)&&!Object.keys(v).length);
AS.yaml=(v,ind=0)=>{
  const pad=' '.repeat(ind);
  if(Array.isArray(v))return v.filter(x=>!yempty(x)).map(x=>isO(x)?pad+'- '+AS.yaml(x,ind+2).trimStart():pad+'- '+ysc(x)).join('\n');
  return Object.entries(v).filter(([,x])=>!yempty(x)).map(([k,x])=>isO(x)?`${pad}${k}:\n${AS.yaml(x,ind+2)}`:Array.isArray(x)?`${pad}${k}:\n${AS.yaml(x,ind)}`:`${pad}${k}: ${ysc(x)}`).join('\n');
};
AS.dep11=p=>{
  const a=p.as,C=v=>v?{C:v}:'',desc=AS.markup(a.description).join('');
  const o={Type:a.type,ID:a.id,Package:p.f.Package,Name:C(a.name),Summary:C(a.summary),Description:C(desc),DeveloperName:C(a.dev),ProjectLicense:a.license};
  const url={};for(const u of AS.URLS)if(a['u_'+u])url[u]=a['u_'+u];o.Url=url;
  o.Categories=AS.list(a.categories);const kw=AS.list(a.keywords);o.Keywords=kw.length?{C:kw}:'';
  if(a.iconKind==='stock'&&a.iconVal)o.Icon={stock:a.iconVal};
  if(a.iconKind==='remote'&&a.iconVal)o.Icon={remote:[{url:a.iconVal}]};
  if(a.iconKind==='data'&&a.iconVal){const n=`${p.f.Package}_${AS.iconFile(a)}`;o.Icon={cached:[{name:n,width:64,height:64},{name:n,width:128,height:128}]}}
  o.Screenshots=AS.lines(a.screens).map((r,i)=>({default:i===0,caption:C(r[1]),'source-image':{url:r[0]}}));
  o.Releases=AS.lines(a.releases).map(r=>({version:r[0],'unix-timestamp':AS.date(r[1])||'',description:C(AS.markup(r[2]).join(''))}));
  o.Provides=AS.list(a.binaries).length?{binaries:AS.list(a.binaries)}:'';
  o.Launchable=a.launchable?{'desktop-id':[a.launchable]}:'';
  return o;
};
AS.dep11text=p=>AS.yaml(AS.dep11(p))+'\n';

/* ---- icônes ---- */
AS.load=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('image'));i.src=src});
AS.toDataUrl=async file=>{
  const u=URL.createObjectURL(file);
  try{const img=await AS.load(u),c=document.createElement('canvas');c.width=c.height=128;
    const w=img.naturalWidth||128,h=img.naturalHeight||128,s=Math.min(128/w,128/h),dw=w*s,dh=h*s;
    c.getContext('2d').drawImage(img,(128-dw)/2,(128-dh)/2,dw,dh);return c.toDataURL('image/png')}
  finally{URL.revokeObjectURL(u)}
};
AS.png=async(dataUrl,size)=>{
  const img=await AS.load(dataUrl),c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(img,0,0,size,size);
  return new Uint8Array(await(await new Promise(r=>c.toBlob(r,'image/png'))).arrayBuffer());
};

/* ---- fichiers du catalogue pour un composant/architecture (relatifs à dists/<suite>/) ---- */
AS.repoFiles=async(comp,arch,suite)=>{
  const S=APP.S,pk=S.pkgs.filter(p=>p.as&&(p.comp||'main')===comp&&(p.f.Architecture===arch||p.f.Architecture==='all'));
  if(!pk.length)return[];
  const head=`---\nFile: DEP-11\nVersion: "0.14"\nOrigin: ${suite}-${comp}\n`+(S.url?`MediaBaseUrl: ${JSON.stringify(S.url+'/dists/'+suite+'/'+comp+'/dep11')}\n`:'')+'Priority: 10\n';
  const txt=U.u8(head+pk.map(p=>'---\n'+AS.dep11text(p)).join('')),F=[];
  F.push({n:`${comp}/dep11/Components-${arch}.yml`,d:txt},{n:`${comp}/dep11/Components-${arch}.yml.gz`,d:await U.gzip(txt)});
  for(const sz of[64,128]){
    const ent=[];
    for(const p of S.pkgs.filter(x=>x.as&&x.as.iconKind==='data'&&x.as.iconVal&&(x.comp||'main')===comp))ent.push({name:`${p.f.Package}_${AS.iconFile(p.as)}`,data:await AS.png(p.as.iconVal,sz)});
    if(ent.length)F.push({n:`${comp}/dep11/icons-${sz}x${sz}.tar.gz`,d:await U.gzip(U.tar(ent))});
  }
  return F;
};

/* ---- import d'un metainfo.xml ---- */
AS.parseXml=(txt,p)=>{
  const doc=new DOMParser().parseFromString(txt,'application/xml'),c=doc.documentElement;
  if(!c||c.tagName!=='component')throw new Error(t('as_badxml'));
  const kids=n=>[...c.children].filter(e=>e.tagName===n),g=n=>(kids(n)[0]?.textContent||'').trim();
  const a=AS.blank(p);
  a.id=g('id')||a.id;a.type=c.getAttribute('type')||a.type;a.name=g('name');a.summary=g('summary');a.license=g('project_license');a.mlicense=g('metadata_license')||a.mlicense;
  a.dev=g('developer_name')||(kids('developer')[0]?.querySelector('name')?.textContent||'').trim();
  const de=kids('description')[0];
  a.description=de?[...de.children].map(e=>e.tagName==='ul'?[...e.children].map(l=>'- '+l.textContent.trim()).join('\n'):e.textContent.trim()).join('\n\n'):'';
  for(const u of AS.URLS)a['u_'+u]='';
  kids('url').forEach(e=>{const ty=e.getAttribute('type');if(AS.URLS.includes(ty))a['u_'+ty]=e.textContent.trim()});
  a.launchable=g('launchable');
  a.categories=[...(kids('categories')[0]?.children||[])].map(e=>e.textContent.trim()).join(', ');
  a.keywords=[...(kids('keywords')[0]?.children||[])].map(e=>e.textContent.trim()).join(', ');
  const ic=kids('icon')[0];if(ic&&['stock','remote'].includes(ic.getAttribute('type'))){a.iconKind=ic.getAttribute('type');a.iconVal=ic.textContent.trim()}
  a.screens=[...(kids('screenshots')[0]?.children||[])].map(s=>`${s.querySelector('image')?.textContent.trim()||''} | ${s.querySelector('caption')?.textContent.trim()||''}`).join('\n');
  a.releases=[...(kids('releases')[0]?.children||[])].map(r=>`${r.getAttribute('version')||''} | ${r.getAttribute('date')||''} | ${(r.querySelector('description')?.textContent||'').trim().replace(/\s+/g,' ')}`).join('\n');
  a.oars=kids('content_rating').length>0;
  a.binaries=[...(kids('provides')[0]?.children||[])].filter(e=>e.tagName==='binary').map(e=>e.textContent.trim()).join(', ')||a.binaries;
  const col=s=>(kids('branding')[0]&&[...kids('branding')[0].children].find(e=>e.getAttribute('scheme_preference')===s)?.textContent.trim())||'';
  a.colorL=col('light');a.colorD=col('dark');
  return a;
};

/* ---- export des metainfo ---- */
AS.collect=async()=>{
  const files=[];
  for(const p of APP.S.pkgs)if(p.as){
    files.push({name:`usr/share/metainfo/${p.as.id}.metainfo.xml`,data:U.u8(AS.xml(p))});
    if(p.as.iconKind==='data'&&p.as.iconVal)files.push({name:`usr/share/icons/hicolor/128x128/apps/${AS.iconFile(p.as)}`,data:await AS.png(p.as.iconVal,128)});
  }
  return files;
};

/* ================= vue AppStream ================= */
VIEWTAB.appstream='repo';
APP.views.appstream=v=>{
  const S=APP.S;if(!S.pkgs.length)return APP.empty(v);
  const st=APP.ui.as||(APP.ui.as={id:null,tab:'form',q:''});
  if(st.id==null||!APP.pk(st.id))st.id=APP.ui.insp&&APP.pk(APP.ui.insp)?APP.ui.insp:S.pkgs[0].id;
  v.innerHTML=`<div class="subbar"><input id="asq" type="search" style="width:200px" placeholder="${t('filter_ph')}" value="${esc(st.q)}">
    ${['form','xml','dep11'].map(k=>`<button class="${st.tab===k?'on':''}" data-a="astab:${k}">${t('as_tab_'+k)}</button>`).join('')}
    <span class="grow"></span><button data-a="asimport">${ic('import')} ${t('as_import')}</button><button data-a="asexportone">${ic('export')} XML</button><button data-a="asexport">${ic('zip')} ${t('as_export')}</button></div>
    <div class="asplit"><div class="aslist scrollbox" id="aslist"></div><div class="scrollbox pad" id="aspane"></div></div>`;
  const fillList=()=>{
    const q=st.q.toLowerCase();
    $('#aslist').innerHTML=S.pkgs.filter(p=>!q||(p.f.Package||'').toLowerCase().includes(q)).slice(0,500).map(p=>`<button class="item${p.id===st.id?' on':''}" data-a="aspick:${p.id}">${ic(p.as?'check':'appstream')}<span>${esc(p.f.Package||'?')}<small>${p.as?esc(p.as.id):t('as_none')}</small></span></button>`).join('');
  };
  const field=(a,k,l,o={})=>`<label class="f${o.w?' full':''}"><span>${t(l)}</span>${o.ta?`<textarea rows="${o.rows||4}" data-as="${k}" placeholder="${esc(o.ph||'')}">${esc(a[k]||'')}</textarea>`
    :o.sel?`<select data-as="${k}">${o.sel.map(x=>`<option${x===a[k]?' selected':''}>${esc(x)}</option>`).join('')}</select>`
    :`<input data-as="${k}" value="${esc(a[k]||'')}"${o.list?` list="${o.list}"`:''}${o.ph?` placeholder="${esc(o.ph)}"`:''}>`}</label>`;
  const renderPane=()=>{
    const p=APP.pk(st.id),el=$('#aspane');if(!p||!el)return;
    const head=`<h2>${ic(APP.icFor(p))} ${esc(p.f.Package)} <span class="mut" style="font-size:14px">${esc(p.f.Version||'')}</span></h2>`;
    if(!p.as){el.innerHTML=head+`<div class="card"><p>${t('as_off')}</p><div class="row"><button class="primary" data-a="ason">${ic('plus')} ${t('as_enable')}</button></div></div>`;return}
    const a=p.as,miss=AS.missing(a);
    if(st.tab==='xml'){el.innerHTML=head+`<pre class="code">${esc(AS.xml(p))}</pre>`;return}
    if(st.tab==='dep11'){el.innerHTML=head+`<pre class="code">${esc(AS.dep11text(p))}</pre>`;return}
    const ik=a.iconKind;
    el.innerHTML=head+`<datalist id="dl-cat">${AS.CATS.map(c=>`<option>${c}</option>`).join('')}</datalist>
    <div class="row" style="margin-bottom:8px"><button data-a="asdefaults">${ic('wand')} ${t('as_defaults')}</button><button data-a="asoff">${ic('trash')} ${t('as_disable')}</button>${miss.length?`<span class="chip miss">${t('as_missing')}: ${miss.join(', ')}</span>`:`<span class="chip">${t('as_complete')}</span>`}</div>
    <div class="cards">
    <div class="card"><h3>${t('as_identity')}</h3>${field(a,'id','as_id')}${field(a,'type','as_type',{sel:AS.TYPES})}${field(a,'name','as_name')}${field(a,'summary','as_summary')}${field(a,'description','col_Description',{ta:1,rows:7,ph:t('as_desc_ph')})}</div>
    <div class="card"><h3>${t('as_legal')}</h3>${field(a,'dev','as_dev')}${field(a,'license','as_license',{ph:'GPL-3.0-or-later'})}${field(a,'mlicense','as_mlicense',{ph:'CC0-1.0'})}
      <label class="lbl"><span>${t('as_oars')}</span><input type="checkbox" data-as="oars"${a.oars?' checked':''}></label></div>
    <div class="card"><h3>${t('as_links')}</h3>${AS.URLS.map(u=>field(a,'u_'+u,'as_u_'+u,{ph:'https://'})).join('')}</div>
    <div class="card"><h3>${t('as_class')}</h3>${field(a,'categories','as_cats',{list:'dl-cat',ph:'Utility, Network'})}${field(a,'keywords','as_keywords',{ph:'web, server'})}${field(a,'launchable','as_launch',{ph:'app.desktop'})}${field(a,'binaries','as_bins')}</div>
    <div class="card"><h3>${t('as_icon')}</h3><label class="f"><span>${t('as_icon_kind')}</span><select data-as="iconKind">${['none','stock','remote','data'].map(k=>`<option value="${k}"${k===ik?' selected':''}>${t('as_ik_'+k)}</option>`).join('')}</select></label>
      ${ik==='stock'||ik==='remote'?field(a,'iconVal',ik==='stock'?'as_ik_stock':'as_ik_remote',{ph:ik==='stock'?'applications-internet':'https://…/icon.png'}):''}
      ${ik==='data'?`<div class="row">${a.iconVal?`<img src="${a.iconVal}" width="64" height="64" style="background:var(--tile)">`:''}<button data-a="asicon">${ic('image')} ${t('as_icon_pick')}</button></div>`:''}</div>
    <div class="card"><h3>${t('as_media')}</h3>${field(a,'screens','as_screens',{ta:1,rows:4,ph:'https://…/shot.png | '+t('as_caption')})}${field(a,'releases','as_releases',{ta:1,rows:4,ph:'1.0 | 2025-01-31 | '+t('as_notes')})}</div>
    <div class="card"><h3>${t('as_brand')}</h3><div class="two">${field(a,'colorL','as_color_l',{ph:'#ffffff'})}${field(a,'colorD','as_color_d',{ph:'#222222'})}</div></div></div>`;
  };
  fillList();renderPane();
  $('#asq').oninput=U.debounce(()=>{st.q=$('#asq').value;fillList()},150);
  $('#aspane').onchange=e=>{
    const x=e.target.closest('[data-as]');if(!x)return;const p=APP.pk(st.id);if(!p||!p.as)return;
    const k=x.dataset.as,val=x.type==='checkbox'?x.checked:x.value.trim();
    APP.mutate(()=>{p.as[k]=val},false,true);
    if(k==='iconKind')renderPane();
  };
  APP.asRender=()=>{fillList();renderPane()};
  APP.cleanup=()=>{APP.asRender=null};
};
APP.asCur=()=>{const st=APP.ui.as;return st&&APP.pk(st.id)};
Object.assign(ACT,{
  appstream:()=>APP.go('appstream'),
  astab:k=>{APP.ui.as.tab=k;APP.renderView()},
  aspick:id=>{APP.ui.as.id=+id;APP.asRender&&APP.asRender()},
  ason:()=>{const p=APP.asCur();if(p){APP.mutate(()=>{p.as=AS.blank(p)})}},
  asoff:async()=>{const p=APP.asCur();if(p&&await APP.confirm(t('as_disable_c'),t('yes')))APP.mutate(()=>{delete p.as})},
  asdefaults:async()=>{const p=APP.asCur();if(p&&await APP.confirm(t('as_defaults_c'),t('yes')))APP.mutate(()=>{const o=p.as;p.as=Object.assign(AS.blank(p),{iconKind:o.iconKind,iconVal:o.iconVal})})},
  asicon:()=>APP.pickFile('image/*',async f=>{const p=APP.asCur();if(!p||!p.as)return;try{const d=await AS.toDataUrl(f);APP.mutate(()=>{p.as.iconVal=d})}catch{APP.toast(t('as_badimg'),1)}}),
  asimport:()=>{const p=APP.asCur()||APP.pk(APP.ui.insp);if(!p){APP.toast(t('as_pick'),1);return}
    APP.pickFile('.xml,*/*',async f=>{try{const a=AS.parseXml(await f.text(),p);APP.mutate(()=>{p.as=a});APP.toast(t('as_imported'))}catch(e){APP.toast(e.message,1)}})},
  asexportone:()=>{const p=APP.asCur();if(!p||!p.as){APP.toast(t('as_pick'),1);return}U.download(`${p.as.id}.metainfo.xml`,AS.xml(p),'application/xml')},
  asexport:()=>APP.busy(t('exporting'),async()=>{
    const f=await AS.collect();if(!f.length){APP.toast(t('as_nothing'),1);return}
    U.download(`${APP.slug()}-appstream.zip`,await U.zip(f));APP.toast(t('exported'))
  }),
  asopen:()=>{const id=APP.ui.insp;if(id!=null){APP.ui.as=Object.assign(APP.ui.as||{tab:'form',q:''},{id});APP.go('appstream')}}
});
