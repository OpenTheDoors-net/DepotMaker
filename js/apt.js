'use strict';
/* Moteur APT : parsing/sérialisation deb822, versions Debian, dépendances, contrôles, .deb */
const APT={};
APT.ORDER=['Package','Source','Version','Architecture','Maintainer','Installed-Size','Pre-Depends','Depends','Recommends','Suggests','Enhances','Conflicts','Breaks','Replaces','Provides','Section','Priority','Homepage','Description','Filename','Size','MD5sum','SHA1','SHA256'];
APT.REL_ORDER=['Origin','Label','Suite','Version','Codename','Date','Valid-Until','Architectures','Components','Description'];
APT.STD=new Set(APT.ORDER);
APT.PRIO=['required','important','standard','optional','extra'];
APT.ARCHES=['amd64','arm64','armhf','i386','all','riscv64','ppc64el','s390x','armel','mips64el'];
APT.SECTIONS=['admin','comm','database','devel','doc','editors','games','graphics','httpd','interpreters','libs','mail','math','misc','net','news','perl','python','shells','sound','text','utils','vcs','video','web','x11'];

/* ---- deb822 ---- */
APT.parse=text=>{
  const out=[];let cur=null,last=null;
  for(const line of String(text).replace(/\r/g,'').split('\n')){
    if(line.trim()===''){if(cur){out.push(cur);cur=null;last=null}continue}
    if(line[0]==='#')continue;
    if(/^[ \t]/.test(line)){if(cur&&last){let c=line.slice(1);if(c.trim()==='.')c='';cur[last]+='\n'+c}continue}
    const i=line.indexOf(':');if(i<1)continue;
    const k=line.slice(0,i).trim();if(k==='__proto__')continue;
    if(!cur)cur={};
    last=k;cur[k]=line.slice(i+1).trim();
  }
  if(cur)out.push(cur);
  return out;
};
APT.ser=(f,order=APT.ORDER)=>{
  const keys=[...order.filter(k=>k in f),...Object.keys(f).filter(k=>!order.includes(k))];
  return keys.filter(k=>f[k]!==''&&f[k]!=null).map(k=>{
    const[a,...r]=String(f[k]).split('\n');
    return k+': '+a+r.map(l=>'\n '+(l.trim()===''?'.':l)).join('');
  }).join('\n')+'\n';
};
APT.packagesText=pkgs=>pkgs.map(p=>APT.ser(p.f)).join('\n');

/* ---- Release / InRelease ---- */
APT.stripPgp=t=>{
  if(!t.includes('BEGIN PGP SIGNED MESSAGE'))return t;
  let s=t.replace(/\r/g,'').split('\n\n').slice(1).join('\n\n');
  const i=s.indexOf('-----BEGIN PGP SIGNATURE-----');if(i>=0)s=s.slice(0,i);
  return s.split('\n').map(l=>l.startsWith('- ')?l.slice(2):l).join('\n');
};
APT.parseRelease=text=>{
  const f=APT.parse(APT.stripPgp(text))[0]||{};
  for(const k of['MD5Sum','SHA1','SHA256','SHA512'])delete f[k];
  return f;
};

/* ---- versions Debian (algorithme dpkg) ---- */
const _ord=c=>c===undefined||/\d/.test(c)?0:c==='~'?-1:/[A-Za-z]/.test(c)?c.charCodeAt(0):c.charCodeAt(0)+256;
APT._cmpPart=(a,b)=>{
  let i=0,j=0;
  while(i<a.length||j<b.length){
    while((i<a.length&&!/\d/.test(a[i]))||(j<b.length&&!/\d/.test(b[j]))){
      const x=_ord(a[i]),y=_ord(b[j]);
      if(x!==y)return x<y?-1:1;
      i++;j++;
    }
    let ni=i;while(ni<a.length&&/\d/.test(a[ni]))ni++;
    let nj=j;while(nj<b.length&&/\d/.test(b[nj]))nj++;
    const x=parseInt(a.slice(i,ni)||'0',10),y=parseInt(b.slice(j,nj)||'0',10);
    if(x!==y)return x<y?-1:1;
    i=ni;j=nj;
  }
  return 0;
};
APT.vsplit=v=>{
  let e=0,u=String(v||''),r='';
  const m=u.match(/^(\d+):/);if(m){e=+m[1];u=u.slice(m[0].length)}
  const i=u.lastIndexOf('-');if(i>=0){r=u.slice(i+1);u=u.slice(0,i)}
  return[e,u,r];
};
APT.vcmp=(a,b)=>{
  const A=APT.vsplit(a),B=APT.vsplit(b);
  if(A[0]!==B[0])return A[0]<B[0]?-1:1;
  return APT._cmpPart(A[1],B[1])||APT._cmpPart(A[2],B[2]);
};
APT.validVer=v=>/^(\d+:)?[0-9][A-Za-z0-9.+~:-]*$/.test(v||'');
APT.validName=n=>/^[a-z0-9][a-z0-9+.-]+$/.test(n||'');

/* ---- dépendances ---- */
APT.deps=s=>!s?[]:String(s).replace(/\n/g,' ').split(',').map(x=>x.trim()).filter(Boolean).map(g=>g.split('|').map(a=>{
  a=a.trim();
  const m=a.match(/^([^\s(:\[<]+)(?::[\w-]+)?\s*(?:\(\s*(<<|<=|=|>=|>>|<|>)\s*([^)\s]+)\s*\))?/);
  return m?{n:m[1],op:m[2]||'',v:m[3]||''}:{n:a,op:'',v:''};
}));
APT.depStr=a=>a.n+(a.op?` (${a.op} ${a.v})`:'');

APT.index=pkgs=>{
  const by=new Map(),prov=new Map(),id=new Map(),rd=new Map();
  for(const p of pkgs){
    id.set(p.id,p);
    const n=p.f.Package;if(!n)continue;
    if(!by.has(n))by.set(n,[]);by.get(n).push(p);
    for(const g of APT.deps(p.f.Provides))for(const a of g){if(!prov.has(a.n))prov.set(a.n,[]);prov.get(a.n).push(p)}
  }
  for(const p of pkgs)for(const k of['Depends','Pre-Depends'])for(const g of APT.deps(p.f[k]))for(const a of g){
    if(!rd.has(a.n))rd.set(a.n,new Set());rd.get(a.n).add(p.f.Package);
  }
  return{by,prov,id,rd};
};
APT.resolve=(idx,name)=>(idx.by.get(name)||idx.prov.get(name)||[])[0]||null;

/* ---- chemins pool ---- */
APT.pool=(f,comp,file)=>{
  const src=String(f.Source||f.Package||'x').split(' ')[0];
  const pre=/^lib./.test(src)?src.slice(0,4):src[0];
  return`pool/${comp||'main'}/${pre}/${src}/${file||`${f.Package}_${String(f.Version||'').replace(/^\d+:/,'')}_${f.Architecture||'all'}.deb`}`;
};

/* ---- .deb (ar + control.tar[.gz]) ---- */
APT.tarFile=(t,re)=>{
  let p=0;
  while(p+512<=t.length){
    const n=U.str(t.subarray(p,p+100)).replace(/\0[\s\S]*$/,'');if(!n)break;
    const sz=parseInt(U.str(t.subarray(p+124,p+136)).replace(/\0[\s\S]*$/,'').trim()||'0',8);
    if(re.test(n))return U.str(t.subarray(p+512,p+512+sz));
    p+=512+Math.ceil(sz/512)*512;
  }
  throw new Error('control introuvable / control not found');
};
APT.parseDeb=async u=>{
  if(U.str(u.subarray(0,8))!=='!<arch>\n')throw new Error('Not a .deb');
  let p=8;
  while(p+60<=u.length){
    const name=U.str(u.subarray(p,p+16)).trim().replace(/\/$/,'');
    const size=parseInt(U.str(u.subarray(p+48,p+58)).trim(),10);
    const d=u.subarray(p+60,p+60+size);p+=60+size+(size&1);
    if(name.startsWith('control.tar')){
      let tar=d;
      if(name.endsWith('.gz'))tar=await U.gunzip(d);
      else if(!name.endsWith('.tar'))throw new Error('Unsupported: '+name);
      return APT.tarFile(tar,/^(\.\/)?control$/);
    }
  }
  throw new Error('control.tar not found');
};

/* ---- fabrication d'un .deb (ar + control.tar.gz + data.tar.gz) ---- */
APT.buildDeb=async({fields,files,conffiles})=>{
  const dirs=new Set();
  for(const f of files){const p=f.path.split('/');for(let i=1;i<p.length;i++)dirs.add(p.slice(0,i).join('/'))}
  const data=[{name:'./',dir:true},...[...dirs].sort().map(d=>({name:'./'+d+'/',dir:true})),...files.map(f=>({name:'./'+f.path,data:f.data,mode:f.mode}))];
  const dataTar=await U.gzip(U.tar(data));
  const size=Math.ceil(files.reduce((s,f)=>s+f.data.length,0)/1024);
  const control=Object.assign({},fields,{'Installed-Size':String(size)});
  const ctl=[{name:'./',dir:true},{name:'./control',data:U.u8(APT.ser(control))},
    {name:'./md5sums',data:U.u8(files.map(f=>U.md5(f.data)+'  '+f.path).join('\n')+'\n')}];
  if(conffiles&&conffiles.length)ctl.push({name:'./conffiles',data:U.u8(conffiles.join('\n')+'\n')});
  const ctar=await U.gzip(U.tar(ctl));
  return U.ar([{name:'debian-binary',data:U.u8('2.0\n')},{name:'control.tar.gz',data:ctar},{name:'data.tar.gz',data:dataTar}]);
};

/* ---- contrôles de cohérence ---- */
APT.check=(S,idx)=>{
  const L=[],seen=new Map();let nofile=0,nohash=0;
  const add=(sev,k,p,...a)=>L.push({sev,k,id:p?p.id:null,a});
  const rel=S.release||{};
  const arch=(rel.Architectures||'').split(/\s+/).filter(Boolean);
  for(const p of S.pkgs){
    const f=p.f,n=f.Package;
    if(!n)add('error','c_noname',p);
    else if(!APT.validName(n))add('error','c_badname',p,n);
    if(!f.Version)add('error','c_nover',p,n);
    else if(!APT.validVer(f.Version))add('warn','c_badver',p,n,f.Version);
    if(!f.Architecture)add('error','c_noarch',p,n);
    else if(arch.length&&f.Architecture!=='all'&&!arch.includes(f.Architecture))add('warn','c_archrel',p,n,f.Architecture);
    if(!f.Description)add('warn','c_nodesc',p,n);
    if(!f.Maintainer)add('warn','c_nomaint',p,n);
    if(p.as&&typeof AS!=='undefined'){const m=AS.missing(p.as);if(m.length)add('warn','c_as',p,n,m.join(', '))}
    const key=n+'|'+f.Version+'|'+f.Architecture;
    if(seen.has(key))add('error','c_dup',p,n,f.Version,f.Architecture);else seen.set(key,1);
    for(const k of['Depends','Pre-Depends'])for(const g of APT.deps(f[k])){
      if(!g.some(a=>APT.resolve(idx,a.n)))add('warn','c_unres',p,n,g.map(APT.depStr).join(' | '));
    }
    if(!f.Filename)nofile++;
    if(!f.SHA256&&!f.SHA1&&!f.MD5sum)nohash++;
  }
  if(!rel.Suite&&!rel.Codename)add('warn','c_rel_suite',null);
  if(nofile)add('info','c_nofile',null,nofile);
  if(nohash)add('info','c_nohash',null,nohash);
  if(!S.pkgs.length)add('info','c_empty',null);
  return L;
};

/* ---- données d'exemple ---- */
APT.sample=()=>{
  const rows=`bash|5.2.15-2|amd64|shells|required|1400|libc6 (>= 2.36), libtinfo6 (>= 6)|GNU Bourne Again SHell
coreutils|9.1-1|amd64|utils|required|18000|libacl1, libattr1, libc6 (>= 2.34)|GNU core utilities
libc6|2.36-9|amd64|libs|required|13000|libgcc-s1|GNU C Library: Shared libraries
libgcc-s1|12.2.0-14|amd64|libs|optional|140|libc6 (>= 2.35)|GCC support library
libtinfo6|6.4-4|amd64|libs|required|330|libc6 (>= 2.34)|shared low-level terminfo library
libacl1|2.3.1-3|amd64|libs|optional|60|libc6|access control list - shared library
libattr1|2.5.1-4|amd64|libs|optional|40|libc6|extended attribute handling - shared library
openssl|3.0.11-1|amd64|utils|optional|1600|libc6, libssl3 (>= 3.0.11)|Secure Sockets Layer toolkit
libssl3|3.0.11-1|amd64|libs|optional|5600|libc6|Secure Sockets Layer toolkit - shared libraries
curl|7.88.1-10|amd64|web|optional|500|libc6, libcurl4 (= 7.88.1-10), zlib1g|command line tool for transferring data with URL syntax
libcurl4|7.88.1-10|amd64|libs|optional|780|libc6, libssl3, zlib1g|easy-to-use client-side URL transfer library
zlib1g|1:1.2.13.dfsg-1|amd64|libs|required|170|libc6|compression library - runtime
nginx|1.22.1-9|amd64|httpd|optional|1500|libc6, libssl3, zlib1g, nginx-common (= 1.22.1-9)|small, powerful, scalable web/proxy server
nginx-common|1.22.1-9|all|httpd|optional|600|perl|small, powerful, scalable web/proxy server - common files
python3|3.11.2-1|amd64|python|optional|90|python3.11 (>= 3.11.2-1~), libpython3-stdlib|interactive high-level object-oriented language
python3.11|3.11.2-6|amd64|python|optional|600|libpython3.11-stdlib, libc6|Interactive high-level object-oriented language (version 3.11)
libpython3-stdlib|3.11.2-1|amd64|python|optional|40|libpython3.11-stdlib|interactive high-level object-oriented language
libpython3.11-stdlib|3.11.2-6|amd64|libs|optional|9800|libc6, libssl3, zlib1g|Python standard library (version 3.11)
perl|5.36.0-7|amd64|perl|optional|650|perl-base (= 5.36.0-7), libc6|Larry Wall's Practical Extraction and Report Language
git|1:2.39.2-1|amd64|vcs|optional|38000|libc6, libcurl3-gnutls, zlib1g, perl, git-man|fast, scalable, distributed revision control system
git-man|1:2.39.2-1|all|doc|optional|10000||man pages for git
vim|9.0.1378-2|amd64|editors|optional|3700|vim-common, vim-runtime, libc6, libtinfo6|Vi IMproved - enhanced vi editor
vim-common|2:9.0.1378-2|all|editors|optional|400||Vi IMproved - Common files
htop|3.2.2-2|amd64|utils|optional|430|libc6, libncursesw6|interactive processes viewer`;
  const pkgs=rows.split('\n').map((r,i)=>{
    const[n,v,a,s,pr,sz,dep,d]=r.split('|');
    const f={Package:n,Version:v,Architecture:a,Maintainer:'Debian Maintainers <maint@example.org>','Installed-Size':sz};
    if(dep)f.Depends=dep;
    Object.assign(f,{Section:s,Priority:pr,Homepage:'https://example.org/'+n,Description:d+'\nExample entry generated by '+((typeof window!=='undefined'&&window.APP_CONFIG&&APP_CONFIG.name)||'APT Studio')+'.'});
    const comp=['git','git-man','htop'].includes(n)?'contrib':'main';
    f.Filename=APT.pool(f,comp);
    f.Size=String(Math.round(sz*350+((i*37)%900)));
    return{id:i+1,comp,f};
  });
  return{pkgs,nextId:pkgs.length+1};
};
if(typeof module!=='undefined')module.exports=APT;
