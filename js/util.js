'use strict';
/* Utilitaires : DOM, formats, ZIP, gzip, hachages */
const U={};
U.$=(s,r=document)=>r.querySelector(s);
U.$$=(s,r=document)=>[...r.querySelectorAll(s)];
U.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
U.te=new TextEncoder();U.td=new TextDecoder('utf-8');
U.u8=s=>U.te.encode(s);
U.str=u=>U.td.decode(u);
U.hash=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h};
U.debounce=(f,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>f(...a),ms)}};
U.fmtBytes=(n,u=['B','KB','MB','GB'])=>{n=+n||0;let i=0;while(n>=1024&&i<3){n/=1024;i++}return(i?n.toFixed(n<10?1:0):n)+' '+u[i]};
U.slug=s=>String(s||'repo').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w.-]+/g,'-').replace(/^-+|-+$/g,'')||'repo';

U.download=(name,data,type='application/octet-stream')=>{
  const b=data instanceof Blob?data:new Blob([data],{type});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;
  document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},1500);
};

/* ---------- CRC32 ---------- */
U.crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
U.crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=U.crcT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};

/* ---------- flux de compression natifs ---------- */
U.pipe=async(u,Ctor,fmt)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new Ctor(fmt))).arrayBuffer());
U.gunzip=u=>U.pipe(u,DecompressionStream,'gzip');
U.gzip=u=>U.pipe(u,CompressionStream,'gzip');
U.inflateRaw=u=>U.pipe(u,DecompressionStream,'deflate-raw');
U.deflateRaw=u=>U.pipe(u,CompressionStream,'deflate-raw');

/* ---------- ZIP (écriture : deflate ou stocké ; lecture : stocké/deflate) ---------- */
U.zip=async files=>{
  const parts=[],cen=[];let off=0;
  const d=new Date();
  const dt=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;
  const tm=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF;
  for(const f of files){
    const name=U.u8(f.name);let data=f.data,method=0,comp=data;
    if(data.length>64){try{const c=await U.deflateRaw(data);if(c.length<data.length){comp=c;method=8}}catch{}}
    const crc=U.crc32(data);
    const h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,method,true);
    h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,crc,true);h.setUint32(18,comp.length,true);
    h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
    parts.push(new Uint8Array(h.buffer),name,comp);
    const c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);
    c.setUint16(10,method,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);c.setUint32(16,crc,true);
    c.setUint32(20,comp.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,off,true);
    cen.push(new Uint8Array(c.buffer),name);
    off+=30+name.length+comp.length;
  }
  const cs=cen.reduce((s,x)=>s+x.length,0);
  const e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);
  e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/zip'});
};

U.unzip=async u=>{
  const dv=new DataView(u.buffer,u.byteOffset,u.byteLength);
  let e=-1;
  for(let i=u.length-22;i>=Math.max(0,u.length-65558);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}
  if(e<0)throw new Error('ZIP invalide / invalid ZIP');
  const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out=[];
  for(let i=0;i<n;i++){
    if(dv.getUint32(p,true)!==0x02014b50)break;
    const method=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),
          xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
    const name=U.str(u.subarray(p+46,p+46+nl));
    p+=46+nl+xl+cl;
    if(name.endsWith('/'))continue;
    const ln=dv.getUint16(lo+26,true),lx=dv.getUint16(lo+28,true),st=lo+30+ln+lx;
    const raw=u.subarray(st,st+csz);
    out.push({name,read:async()=>method===0?raw:method===8?await U.inflateRaw(raw):Promise.reject(new Error('ZIP method '+method))});
  }
  return out;
};

/* ---------- hachages ---------- */
U.hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
U.sha=async(algo,u)=>window.crypto&&crypto.subtle?U.hex(await crypto.subtle.digest(algo,u)):'';
U.md5=u=>{
  const K=[],S=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
  for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)>>>0;
  const n=u.length,pl=((n+8)>>6)+1,w=new Uint32Array(pl*16);
  for(let i=0;i<n;i++)w[i>>2]|=u[i]<<((i%4)*8);
  w[n>>2]|=0x80<<((n%4)*8);
  w[pl*16-2]=(n<<3)>>>0;w[pl*16-1]=Math.floor(n/536870912);
  let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
  for(let o=0;o<w.length;o+=16){
    let A=a0,B=b0,C=c0,D=d0;
    for(let i=0;i<64;i++){
      let F,g;
      if(i<16){F=(B&C)|(~B&D);g=i}
      else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}
      else if(i<48){F=B^C^D;g=(3*i+5)%16}
      else{F=C^(B|~D);g=(7*i)%16}
      F=(F+A+K[i]+w[o+g])>>>0;
      A=D;D=C;C=B;
      const s=S[(i>>4)*4+(i%4)];
      B=(B+((F<<s)|(F>>>(32-s))))>>>0;
    }
    a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0;
  }
  return[a0,b0,c0,d0].map(x=>{let s='';for(let i=0;i<4;i++)s+=((x>>>(i*8))&255).toString(16).padStart(2,'0');return s}).join('');
};
/* ---------- tar / ar (pour fabriquer des .deb) ---------- */
U.cat=parts=>{let n=0;for(const p of parts)n+=p.length;const o=new Uint8Array(n);let i=0;for(const p of parts){o.set(p,i);i+=p.length}return o};
U.tar=files=>{
  const out=[],mt=Math.floor(Date.now()/1000),oct=(n,l)=>n.toString(8).padStart(l,'0');
  for(const f of files){
    const data=f.dir?new Uint8Array(0):f.data,h=new Uint8Array(512),put=(s,o)=>h.set(U.u8(s),o);
    let name=f.name,prefix='';
    if(U.u8(name).length>100){const i=name.lastIndexOf('/',99);if(i<1)throw new Error('name too long');prefix=name.slice(0,i);name=name.slice(i+1)}
    put(name,0);put(oct(f.mode??(f.dir?0o755:0o644),7),100);put('0000000',108);put('0000000',116);
    put(oct(data.length,11),124);put(oct(mt,11),136);h.fill(32,148,156);h[156]=f.dir?53:48;
    put('ustar',257);put('00',263);put('root',265);put('root',297);put(prefix,345);
    let s=0;for(const b of h)s+=b;put(oct(s,6),148);h[154]=0;h[155]=32;
    out.push(h,data);const pad=(512-data.length%512)%512;if(pad)out.push(new Uint8Array(pad));
  }
  out.push(new Uint8Array(1024));return U.cat(out);
};
U.ar=members=>{
  const out=[U.u8('!<arch>\n')],mt=Math.floor(Date.now()/1000),f=(s,l)=>String(s).padEnd(l,' ').slice(0,l);
  for(const m of members){out.push(U.u8(f(m.name,16)+f(mt,12)+f(0,6)+f(0,6)+f('100644',8)+f(m.data.length,10)+'`\n'),m.data);if(m.data.length&1)out.push(U.u8('\n'))}
  return U.cat(out);
};
if(typeof module!=='undefined')module.exports=U;
