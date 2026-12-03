/* ---------- v51: the poker table is now real 3D (WebGL, no libraries). DOM seats, cards and buttons sit on top; falls back to the CSS 3D table when WebGL is missing or switched off ---------- */
const GL3={on:true,ok:false};const GPl=()=>P,GME=()=>ME;
(function(){
const T=document.getElementById('table');if(!T)return;
try{GL3.on=localStorage.getItem('pp_gl3')!=='0'}catch(e){}
const SQT=3.3,SQ=3.3;const cv=document.createElement('canvas');cv.id='gl3d';
let gl=null;try{gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false,powerPreference:'high-performance'})}catch(e){}
if(!gl)return;
const st=document.createElement('style');st.textContent=`
#gl3d{position:absolute;pointer-events:none;z-index:0;display:none}
body.gl3 #gl3d{display:block}
body.gl3 #table{transform:none!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important;animation:none!important}
body.gl3 #table .card:not(.empty){opacity:0!important;box-shadow:none!important}
body.gl3 #table .card.deal,body.gl3 #table .card.flip{animation:none!important}
body.gl3 #table .stk i{opacity:0}
body.gl3 #table::before,body.gl3 #table::after,body.gl3 #tlamp,body.gl3 #tbduo{display:none!important}
`;document.head.appendChild(st);
T.insertBefore(cv,T.firstChild);
const M={id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
persp(f,a,n,fa){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(fa+n)/(n-fa);o[11]=-1;o[14]=2*fa*n/(n-fa);return o},
look(e,c,u){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2],l=Math.hypot(zx,zy,zz);zx/=l;zy/=l;zz/=l;let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz);xx/=l;xy/=l;xz/=l;const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
 return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])},
T:(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),
S:(x,y,z)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]),
RX(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])},
RY(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},
RZ(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},
chain(...m){return m.reduce((a,b)=>M.mul(a,b))},
nm(m){const a=m[0],b=m[4],c=m[8],d=m[1],e=m[5],f=m[9],g=m[2],h=m[6],i=m[10];const A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g,det=a*A+b*B+c*C||1;
 /* inverse transpose = cofactor/det */
 return new Float32Array([A/det,-(b*i-c*h)/det,(b*f-c*e)/det,B/det,(a*i-c*g)/det,-(a*f-c*d)/det,C/det,-(a*h-b*g)/det,(a*e-b*d)/det])}};

function prog(vs,fs){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(sh);gl.attachShader(p,sh)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);return p}
const P=prog(`attribute vec3 aP,aN;attribute vec2 aU;uniform mat4 uVP,uM;uniform mat3 uNM;varying vec3 vW,vN;varying vec2 vU;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=uNM*aN;vU=aU;gl_Position=uVP*w;}`,
`precision mediump float;varying vec3 vW,vN;varying vec2 vU;uniform vec3 uCol,uLp,uCam,uLc;uniform float uSpec,uEm,uMode,uShin,uAlpha;uniform sampler2D uT;
void main(){
 if(uMode>3.5&&uMode<4.5){gl_FragColor=vec4(0.,0.,0.,uAlpha);return;}
 if(uMode>5.5){vec4 tx=texture2D(uT,vU);gl_FragColor=vec4(tx.rgb,tx.a*(uAlpha>0.?uAlpha:1.));return;}
 if(uMode>4.5){gl_FragColor=vec4(texture2D(uT,vU).rgb,1.);return;}
 vec3 n=normalize(vN);vec3 L=uLp-vW;float d=length(L);L/=d;vec3 V=normalize(uCam-vW);vec3 base=uCol;
 if(uMode>.5&&uMode<1.5)base=texture2D(uT,vU).rgb*uCol;
 else if(uMode>1.5&&uMode<2.5){float s=step(.5,fract(vU.x*10.));base=mix(uCol,vec3(.96,.93,.86),s*.92);}
 else if(uMode>2.5&&uMode<3.5){vec2 p=vU-.5;float r=length(p);float a=atan(p.y,p.x)*0.1591549+.5;float dash=step(.5,fract(a*8.))*step(.385,r)*step(r,.5);float line=step(.29,r)*step(r,.315);base=mix(uCol,vec3(.96,.93,.86),max(dash,line)*.95);base*=1.+.12*step(r,.28);}
 float att=1./(1.+.5*d*d);
 vec3 amb=mix(vec3(.09,.08,.12),vec3(.25,.22,.21),n.y*.5+.5);
 float df=max(dot(n,L),0.);vec3 H=normalize(L+V);float sp=pow(max(dot(n,H),0.),uShin)*uSpec;
 float fill=max(dot(n,V),0.)*(1.-abs(n.y))*.5;
 float rim=pow(1.-max(dot(n,V),0.),3.)*.2;
 vec3 col=base*(amb+fill*vec3(.9,.85,.8)+df*att*2.7*uLc)+sp*att*3.*uLc+rim*vec3(.9,.62,.42)+base*uEm;
 col=pow(col,vec3(.86));gl_FragColor=vec4(col,uAlpha>0.?uAlpha:1.);}`);
gl.useProgram(P);
const U={};for(const n of ['uVP','uM','uNM','uCol','uLp','uCam','uLc','uSpec','uEm','uMode','uShin','uAlpha','uT'])U[n]=gl.getUniformLocation(P,n);
const A={aP:gl.getAttribLocation(P,'aP'),aN:gl.getAttribLocation(P,'aN'),aU:gl.getAttribLocation(P,'aU')};
gl.enableVertexAttribArray(A.aP);gl.enableVertexAttribArray(A.aN);gl.enableVertexAttribArray(A.aU);

function mesh(v,ix){const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return{vb,ib,n:ix.length}}
function lathe(pr,seg,uvf,sqv){const SQ=sqv||2;const v=[],ix=[];pr.forEach((q,k)=>{for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c0=Math.cos(a),s0=Math.sin(a),kq=Math.pow(Math.pow(Math.abs(c0),SQ)+Math.pow(Math.abs(s0),SQ),-1/SQ),c=c0*kq,s=s0*kq,gx=Math.sign(c0)*Math.pow(Math.abs(c0),SQ-1),gz=Math.sign(s0)*Math.pow(Math.abs(s0),SQ-1),gl_=Math.hypot(gx,gz)||1,x=q[0]*c,z=q[0]*s,uv=uvf?uvf(x,q[1],z,i/seg,k/(pr.length-1)):[i/seg,k/(pr.length-1)];v.push(x,q[1],z,q[2]*gx/gl_,q[3],q[2]*gz/gl_,uv[0],uv[1])}});
 for(let k=0;k<pr.length-1;k++)for(let i=0;i<seg;i++){const a=k*(seg+1)+i,b=a+1,c=a+seg+1,d=c+1;ix.push(a,c,b,b,c,d)}return mesh(v,ix)}
function quad(w,d,y,up){const h=up?1:-1,v=[-w,y,-d,0,h,0,0,0,w,y,-d,0,h,0,1,0,w,y,d,0,h,0,1,1,-w,y,d,0,h,0,0,1];return mesh(v,up?[0,2,1,0,3,2]:[0,1,2,0,2,3])}
function sphere(r,la,lo,e){const v=[],ix=[];for(let i=0;i<=la;i++){const t=i/la*Math.PI,st=Math.sin(t),ct=Math.cos(t);for(let j=0;j<=lo;j++){const p=j/lo*Math.PI*2,x=st*Math.cos(p),z=st*Math.sin(p);v.push(x*r,ct*r,z*r,x,ct,z,j/lo,i/la)}}
 for(let i=0;i<la;i++)for(let j=0;j<lo;j++){const a=i*(lo+1)+j,b=a+1,c=a+lo+1,d=c+1;ix.push(a,c,b,b,c,d)}return mesh(v,ix)}
function roundBox(w,h,d,n,k){const v=[],ix=[];const F=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]];
 F.forEach(([nn,u,w2])=>{const base=v.length/8;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const a=i/n*2-1,b=j/n*2-1;let p=[nn[0]+u[0]*a+w2[0]*b,nn[1]+u[1]*a+w2[1]*b,nn[2]+u[2]*a+w2[2]*b];const l=Math.hypot(...p),s=[p[0]/l,p[1]/l,p[2]/l];const q=[p[0]*(1-k)+s[0]*k*1.25,p[1]*(1-k)+s[1]*k*1.25,p[2]*(1-k)+s[2]*k*1.25];
  let N=[nn[0]*(1-k*.9)+s[0]*k*.9,nn[1]*(1-k*.9)+s[1]*k*.9,nn[2]*(1-k*.9)+s[2]*k*.9];const nl=Math.hypot(...N);v.push(q[0]*w,q[1]*h,q[2]*d,N[0]/nl,N[1]/nl,N[2]/nl,i/n,j/n)}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=base+i*(n+1)+j,b=a+1,c=a+n+1,e=c+1;ix.push(a,b,c,b,e,c)}});return mesh(v,ix)}

const SEG=64;
const felt=lathe([[0,0,0,1],[.93,0,0,1]],SEG,(x,y,z)=>[x*.5/.93*.94+.5,z*.5/.93*.94+.5],SQT);
const rail=lathe([[.93,-.02,-.8,.6],[.93,0,-.8,.6],[.945,.11,-.6,.8],[.965,.155,0,1],[.99,.12,.65,.76],[1,.04,.95,.3],[1,-.02,1,0],[1,-.2,1,0],[.96,-.26,.5,-.85],[.7,-.27,0,-1]],SEG,undefined,SQT);
const trim=lathe([[.932,0,-.3,.95],[.938,.012,0,1],[.944,0,.3,.95]],SEG,undefined,SQT);
const leg=lathe([[0,-.27,0,-1],[.5,-.27,0,-1],[.5,-.27,1,0],[.5,-.56,1,0],[.62,-.58,.5,-.8]],SEG,undefined,SQT);
const eye=sphere(1,10,14),ball=sphere(1,14,18);
const cylU=lathe([[0,-.5,0,-1],[1,-.5,0,-1],[1,-.5,1,0],[1,.5,1,0],[1,.5,0,1],[0,.5,0,1]],36);
const rbox=roundBox(1,1,1,5,.34);
const hemi=lathe(Array.from({length:9},(_,i)=>{const t=i/8*Math.PI/2;return[Math.cos(t),Math.sin(t),Math.cos(t),Math.sin(t)]}).concat([[0,0,0,-1]]),36);

/* characters */
function bodyPip(T,hop){const parts=[];const mk=(me,mt,mat,m)=>parts.push([me,mt,mat,m]);const rx=M.RX(Math.PI/2);
 const cream=[.99,.95,.82],red=[.84,.14,.22],dark=[.08,.08,.11];
 mk(cylU,M.chain(rx,M.S(.17,.075,.17)),{c:red,s:.55,sh:40},M.id());
 mk(cylU,M.chain(M.T(0,0,.003),rx,M.S(.115,.08,.115)),{c:cream,s:.2,sh:20},M.id());
 mk(ball,M.chain(M.T(-.04,.03,.045),M.S(.017,.02,.012)),{c:dark,s:.9,sh:80},M.id());mk(ball,M.chain(M.T(.04,.03,.045),M.S(.017,.02,.012)),{c:dark,s:.9,sh:80},M.id());
 mk(ball,M.chain(M.T(-.068,-.005,.043),M.S(.022,.014,.008)),{c:[.98,.62,.68],s:.1},M.id());mk(ball,M.chain(M.T(.068,-.005,.043),M.S(.022,.014,.008)),{c:[.98,.62,.68],s:.1},M.id());
 for(let i=-3;i<=3;i++){const x=i*.0105;mk(ball,M.chain(M.T(x,-.03+.02*Math.pow(i/3,2),.046),M.S(.0075,.0075,.006)),{c:[.28,.18,.1],s:.2},M.id())}
 mk(cylU,M.chain(M.T(0,.19,.0),M.S(.15,.012,.15)),{c:[.96,.84,.52],s:.4,sh:30},M.id());
 mk(cylU,M.chain(M.T(0,.235,.0),M.S(.085,.08,.085)),{c:[.97,.88,.62],s:.4,sh:30},M.id());
 mk(cylU,M.chain(M.T(0,.21,.0),M.S(.088,.022,.088)),{c:red,s:.5,sh:30},M.id());
 mk(ball,M.chain(M.T(0,-.168,.02),M.S(.06,.022,.05)),{c:[.23,.16,.1],s:.2},M.id());
 return parts}
function bodyPop(){const parts=[];const mk=(me,m,mat)=>parts.push([me,m,mat]);const cream=[.97,.93,.8],dark=[.1,.1,.14];
 mk(rbox,M.S(.105,.115,.095),{c:cream,s:.25,sh:30});
 mk(ball,M.chain(M.T(-.04,.03,.09),M.S(.02,.022,.012)),{c:dark,s:.9,sh:80});mk(ball,M.chain(M.T(.04,.03,.09),M.S(.02,.022,.012)),{c:dark,s:.9,sh:80});
 mk(rbox,M.chain(M.T(-.04,.065,.092),M.RZ(-.35),M.S(.028,.006,.006)),{c:[.28,.18,.1]});mk(rbox,M.chain(M.T(.04,.065,.092),M.RZ(.35),M.S(.028,.006,.006)),{c:[.28,.18,.1]});
 mk(ball,M.chain(M.T(-.028,-.022,.093),M.RZ(.15),M.S(.034,.017,.011)),{c:[.3,.19,.1],s:.2});mk(ball,M.chain(M.T(.028,-.022,.093),M.RZ(-.15),M.S(.034,.017,.011)),{c:[.3,.19,.1],s:.2});
 mk(ball,M.chain(M.T(-.115,0,0),M.S(.02,.03,.02)),{c:cream,s:.2});mk(ball,M.chain(M.T(.115,0,0),M.S(.02,.03,.02)),{c:cream,s:.2});
 mk(hemi,M.chain(M.T(0,.105,0),M.S(.085,.085,.08)),{c:[.2,.2,.26],s:.6,sh:50});
 mk(cylU,M.chain(M.T(0,.108,0),M.S(.14,.01,.13)),{c:[.15,.15,.2],s:.6,sh:50});
 mk(cylU,M.chain(M.T(0,.125,0),M.S(.088,.017,.082)),{c:[.84,.14,.22],s:.5,sh:40});
 return parts}
const PIP=bodyPip(),POP=bodyPop();
function drawChar(parts,pos,T,ph,hop,face){const bob=Math.sin(T*2.2+ph)*.012+(hop?Math.abs(Math.sin(hop*Math.PI*3))*.09*(1-hop):0);const base=M.chain(M.T(pos[0],pos[1]+bob,pos[2]),M.RY(face+Math.sin(T*1.1+ph)*.1),M.RZ(Math.sin(T*1.7+ph)*.04+(hop?Math.sin(hop*Math.PI*6)*.12*(1-hop):0)),M.S(1.05,1.05,1.05));
 parts.forEach(p=>{if(p.length===4)draw(p[0],M.mul(base,p[1]),p[2]);else draw(p[0],M.mul(base,p[1]),p[2])})}
function setMat(m){gl.uniform3fv(U.uCol,m.c||[1,1,1]);gl.uniform1f(U.uSpec,m.s||0);gl.uniform1f(U.uShin,m.sh||30);gl.uniform1f(U.uEm,m.e||0);gl.uniform1f(U.uMode,m.m||0);gl.uniform1f(U.uAlpha,m.a||0)}
function draw(me,model,mat){gl.bindBuffer(gl.ARRAY_BUFFER,me.vb);gl.vertexAttribPointer(A.aP,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(A.aN,3,gl.FLOAT,false,32,12);gl.vertexAttribPointer(A.aU,2,gl.FLOAT,false,32,24);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,me.ib);
 gl.uniformMatrix4fv(U.uM,false,model);gl.uniformMatrix3fv(U.uNM,false,M.nm(model));setMat(mat);gl.drawElements(gl.TRIANGLES,me.n,gl.UNSIGNED_SHORT,0)}
function bindTex(t){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t)}

/* ---------- table-specific ---------- */
const EL=1.0,SE=Math.sin(EL),CE=Math.cos(EL);
const SMAT=[];
const FELT=gl.createTexture(),BLOB=gl.createTexture();
function texSet(t,c){gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
function cvs(n){const c=document.createElement('canvas');c.width=c.height=n;return[c,c.getContext('2d')]}
function feltCanvas(f1,f2){const[c,x]=cvs(512);const g=x.createRadialGradient(256,230,10,256,256,310);g.addColorStop(0,f1);g.addColorStop(1,f2);x.fillStyle=g;x.fillRect(0,0,512,512);
 const im=x.getImageData(0,0,512,512),d=im.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*14;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(im,0,0);
return c}
{const[c,x]=cvs(256);const g=x.createRadialGradient(128,128,8,128,128,128);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.6,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256);texSet(BLOB,c)}
const blobQ=quad(1,1,0,true);
function rgb(s,def){const e=document.createElement('i');e.style.color=s||def;document.body.appendChild(e);const m=getComputedStyle(e).color.match(/[\d.]+/g);e.remove();return m?[+m[0],+m[1],+m[2]]:[60,40,28]}
let themeKey='',railC=[.3,.18,.1];
function theme(){const cs=getComputedStyle(document.documentElement);const f1=cs.getPropertyValue('--f1').trim()||'#1b5c4c',f2=cs.getPropertyValue('--f2').trim()||'#0e3329',rl=cs.getPropertyValue('--rail').trim()||'#3a2a1c';const k=f1+'|'+f2+'|'+rl;if(k===themeKey)return;themeKey=k;
 texSet(FELT,feltCanvas(f1,f2));const r=rgb(rl,'#3a2a1c');railC=[Math.min(1,r[0]/255*1.35+.04),Math.min(1,r[1]/255*1.35+.02),Math.min(1,r[2]/255*1.35+.02)]}
/* layout: map the outer rail ellipse onto the #table rectangle with an orthographic camera so DOM seats (percent positions) line up */
const MT=70,MB=46,MX=14;const MP={kx:0,ky:0,x0:0,y1:0};let cw=0,ch=0,Wt=0,Ht=0,VPm=M.id(),SX=1.5,SZ=2;
function layout(){const r=T.getBoundingClientRect();if(!r.width||!r.height)return false;const w=T.offsetWidth,h=T.offsetHeight;if(w===Wt&&h===Ht&&cw)return true;Wt=w;Ht=h;cw=w+MX*2;ch=h+MT+MB;
 const d=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);cv.style.left=-MX+'px';cv.style.top=-MT+'px';cv.style.width=cw+'px';cv.style.height=ch+'px';
 SX=1.5;SZ=SX*h/(w*SE);const xmin=-SX,xmax=SX,ry=SZ*SE,y0=.12*CE;const ymin=y0-ry,ymax=y0+ry;const kx=(xmax-xmin)/w,ky=(ymax-ymin)/h;MP.kx=kx;MP.ky=ky;MP.x0=xmin;MP.y1=ymax;
 const l=xmin-MX*kx,rr=xmax+MX*kx,t=ymax+MT*ky,b=ymin-MB*ky;const o=new Float32Array(16);o[0]=2/(rr-l);o[5]=2/(t-b);o[10]=-2/40;o[12]=-(rr+l)/(rr-l);o[13]=-(t+b)/(t-b);o[14]=-1;o[15]=1;
 const V=M.look([0,12*SE,12*CE],[0,0,0],[0,1,0]);VPm=M.mul(o,V);return true}
const LP=[0,2.6,.4],LC=[2.3,2.05,1.75];
/* ---------- dynamic: 3D cards and chips that follow the DOM game state ---------- */
const cardBox=roundBox(1,.006,1,1,0),cTop=quad(1,1,.0065,true),cBot=quad(1,1,-.0065,false),uq=quad(1,1,0,true);
const chipTop=lathe([[0,.0065,0,1],[.05,.0065,0,1]],24,(x,y,z)=>[x/.1+.5,z/.1+.5]);
const chipSide=lathe([[.05,-.0065,1,0],[.05,.0065,1,0]],24);
const FT=new Map();let BACKT=gl.createTexture(),backKey='';
function parseC(s){const m=(s||'').match(/[\d.]+/g);return m&&m.length>=3?[+m[0]/255,+m[1]/255,+m[2]/255]:[.8,.8,.8]}
function faceTex(rk,su,col){const k=rk+'|'+su+'|'+col;let t=FT.get(k);if(t)return t;const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');const q=document.createElement('canvas');q.width=128;q.height=180;const g=q.getContext('2d');
 g.fillStyle='#fffdf5';g.fillRect(0,0,128,180);g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;g.strokeRect(1,1,126,178);g.fillStyle=col;g.textAlign='center';
 g.font='800 36px system-ui,sans-serif';g.fillText(rk,24,42);g.font='700 30px system-ui,sans-serif';g.fillText(su,24,76);g.font='700 78px system-ui,sans-serif';g.fillText(su,64,120);g.save();g.translate(104,138);g.rotate(Math.PI);g.font='800 36px system-ui,sans-serif';g.fillText(rk,0,0);g.restore();
 x.drawImage(q,0,0,128,180,0,0,128,256);t=gl.createTexture();texSet(t,c);FT.set(k,t);if(FT.size>120){const f=FT.keys().next().value;gl.deleteTexture(FT.get(f));FT.delete(f)}return t}
function backTex(){const cs=getComputedStyle(document.documentElement),b1=cs.getPropertyValue('--b1').trim()||'#C8202D',b2=cs.getPropertyValue('--b2').trim()||'#8a111b',k=b1+b2;if(k===backKey)return BACKT;backKey=k;
 const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.fillStyle='#f5ebd0';x.fillRect(0,0,128,256);x.fillStyle=b2;x.fillRect(8,8,112,240);x.save();x.beginPath();x.rect(8,8,112,240);x.clip();x.strokeStyle=b1;x.lineWidth=10;for(let i=-260;i<260;i+=24){x.beginPath();x.moveTo(8,8+i+120);x.lineTo(120,8+i+232);x.stroke()}x.restore();texSet(BACKT,c);return BACKT}
const CS=new Map(),easeO=k=>1-Math.pow(1-k,3),sm=k=>k*k*(3-2*k),cl01=k=>Math.max(0,Math.min(1,k));
function hash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return((h>>>0)%1000)/1000-.5}
function drawDyn(now,t){const tr=T.getBoundingClientRect(),kx=MP.kx,ky=MP.ky;if(!kx)return;
 const toX=px=>MP.x0+px*kx,toZ=(py,y)=>(y*CE-(MP.y1-py*ky))/SE;
 const seen=new Set(),cards=[],stk=[];
 T.querySelectorAll('.card:not(.empty)').forEach(el=>{const r=el.getBoundingClientRect();if(r.width<4)return;const par=el.parentNode;const seat=el.closest('.seat');const inB=el.closest('#board'),key=(inB?'b':seat?(seat.id||'s'):'x')+'#'+(inB&&par!==inB?Array.prototype.indexOf.call(inB.children,par)+'.':'')+Array.prototype.indexOf.call(par.children,el);seen.add(key);
  const back=el.classList.contains('back'),b=el.querySelector('b'),i=el.querySelector('i');const cx=r.left+r.width/2-tr.left,cy=r.top+r.height/2-tr.top;
  let s=CS.get(key);if(!s){s={key,anim:null,back,seenAt:now,pc:null};CS.set(key,s)}
  const wantDeal=el.classList.contains('deal')&&!el._g3d&&s.dealEl!==el&&(!s.anim||now-s.anim.t0>600);
  if(wantDeal){s.dealEl=el;el._g3d=1;const d=parseFloat((el.style.getPropertyValue('--d')||'0'))||0;s.anim={t0:now+d,dur:520,kind:'deal',flip:!back};GL3.deals=(GL3.deals||0)+1}
  else if(s.back&&!back&&(!s.anim||s.anim.kind!=='deal')){s.anim={t0:now,dur:460,kind:'flip'}}
  s.back=back;const w=r.width*kx,l=r.height*ky/SE;
  cards.push({s,el,cx,cy,w,l,back,rk:b?b.textContent:'?',su:i?i.textContent:'?',col:getComputedStyle(el).color,fold:!!(seat&&seat.classList.contains('fold')),sel:el.classList.contains('sel'),ol:getComputedStyle(el).outlineStyle!=='none'?getComputedStyle(el).outlineColor:null})});
 for(const k of CS.keys())if(!seen.has(k))CS.delete(k);
 /* chips */
 T.querySelectorAll('.stk').forEach(st=>{const cols=st.children;for(let ci=0;ci<cols.length;ci++){const col=cols[ci],n=col.children.length;if(!n)continue;const r=col.getBoundingClientRect();if(r.width<2)continue;const bg=getComputedStyle(col.firstChild).backgroundColor;stk.push({cx:r.left+r.width/2-tr.left,by:r.bottom-tr.top,w:r.width,pitch:r.height/n,n,c:parseC(bg),dim:!!(col.closest('.seat.fold'))})}});
 gl.uniform1i(U.uT,0);
 /* soft shadows (no depth write) */
 gl.depthMask(false);bindTex(BLOB);
 cards.forEach(c=>{if(c.s.anim&&now<c.s.anim.t0)return;const a=c.s.anim,k=a?cl01((now-a.t0)/a.dur):1;if(a&&a.kind==='deal'&&k<.8)return;const hgt=a&&a.kind==='deal'?Math.sin(Math.PI*k)*.3:0;const sc=1/(1+hgt*2);draw(uq,M.chain(M.T(toX(c.cx)+.03+hgt*.2,.004,toZ(c.cy,0)+c.l*.07+hgt*.15),M.S(c.w*.62*sc,1,c.l*.62*sc)),{m:6,a:c.fold?.2:.55})});
 stk.forEach(c=>{const rx=c.w/2*kx,rz=c.w/2*ky/SE;draw(uq,M.chain(M.T(toX(c.cx)+rx*.35,.003,toZ(c.by,0)+rz*.3),M.S(rx*1.25,1,rz*1.25)),{m:6,a:.3})});
 gl.depthMask(true);
 /* chips */
 stk.forEach(c=>{const rx=c.w/2*kx,rz=c.w/2*ky/SE,yp=c.pitch*ky/CE,x=toX(c.cx),z0=toZ(c.by-c.pitch*.5,0);for(let q=0;q<c.n;q++){const m=M.chain(M.T(x,q*yp+yp*.5,z0),M.S(rx/.05,yp*.9/.013,rz/.05));draw(chipSide,m,{c:c.c,m:2,s:.5,sh:40,a:c.dim?.45:0});draw(chipTop,m,{c:c.c,m:3,s:.6,sh:50,a:c.dim?.45:0})}});
 /* cards */
 cards.forEach(c=>{const s=c.s,a=s.anim;let x=toX(c.cx),y=.012+(c.sel?.05:0),z=toZ(c.cy,0),rz=c.back?Math.PI:0,yaw=hash(s.key)*.05,roll=0;
  if(a){const k=(now-a.t0)/a.dur;if(k<0)return;if(k>=1)s.anim=null;else if(a.kind==='deal'){const e=easeO(k),fx=-MP.x0*.55,fz=-SZ*.9;x=lerp3(fx,x,e);z=lerp3(fz,z,e);y+=Math.sin(Math.PI*k)*.34;yaw+=(1-e)*(hash(s.key+'a')*2.4);roll=Math.sin(Math.PI*k)*.9;rz=a.flip?lerp3(Math.PI,0,sm(cl01((k-.2)/.6))):Math.PI}
   else if(a.kind==='flip'){const e=sm(k);rz=lerp3(Math.PI,0,e);y+=Math.sin(Math.PI*k)*.12;roll=Math.sin(Math.PI*k)*.5}}
  const m=M.chain(M.T(x,y,z),M.RY(yaw),M.RZ(rz),M.RX(roll*.5),M.S(c.w/2,1,c.l/2)),al=c.fold?.45:0;
  if(c.ol){const col=parseC(c.ol);draw(cardBox,M.chain(M.T(x,y,z),M.RY(yaw),M.S(c.w/2+3*kx,1,c.l/2+3*ky/SE)),{c:col,e:.9})}
  draw(cardBox,m,{c:[.93,.9,.82],s:.1,sh:20,a:al});
  bindTex(c.back?FT0():faceTex(c.rk,c.su,c.col));draw(cTop,m,{m:1,c:[.74,.74,.74],s:.35,sh:60,a:al});
  bindTex(BT);draw(cBot,m,{m:1,c:[.7,.7,.7],s:.35,sh:60,a:al})})}

/* ---------- 3D player busts: every occupied seat gets a little character with its avatar on the face, seen from across the table ---------- */
const AVT=new Map();
const avHead=sphere(1,18,28),avBody=lathe([[0,0,0,-1],[1,0,.7,-.7],[1,.14,1,0],[.84,.55,.9,.4],[.56,.9,.5,.85],[.3,1,.2,.98],[0,1,0,1]],28),avDisc=lathe([[0,0,0,1],[1,0,0,1]],28);
function avTex(em,col){const k=em+'|'+col;let t=AVT.get(k);if(t)return t;const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#f3e0c2');g.addColorStop(1,'#d6b48a');x.fillStyle=g;x.fillRect(0,0,512,256);
 x.fillStyle=col;x.fillRect(0,0,512,40);x.fillRect(0,216,512,40);
 x.font='150px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(em||'🙂',128,134);
 t=gl.createTexture();texSet(t,c);if(AVT.size>40){const f=AVT.keys().next().value;gl.deleteTexture(AVT.get(f));AVT.delete(f)}AVT.set(k,t);return t}
function avCol(n){let h=0;for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))%360;const f=(a,b,c)=>{const k=(a+h/30)%12,m=b*Math.min(c,1-c);const q=n=>c-m*Math.max(-1,Math.min(k-3<9-k?k-3:9-k,1));return q(0)};
 const s=.55,l=.42,a=s*Math.min(l,1-l),ch=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return [ch(0),ch(8),ch(4)]}
function drawAv(now,t){if(!MP||!MP.kx)return;const tr=T.getBoundingClientRect(),kx=MP.kx,ky=MP.ky;if(tr.width<50)return;
 const toX=px=>MP.x0+px*kx,toZ=(py,y)=>(y*CE-(MP.y1-py*ky))/SE;const ccx=tr.width/2,ccy=tr.height/2,wc=[toX(ccx),toZ(ccy,0)];
 const list=[];document.querySelectorAll('#seats .seat').forEach(el=>{if(el.classList.contains('empty')||el.classList.contains('addable')||el.id==='s0')return;const r=el.getBoundingClientRect();if(r.width<4)return;
  const PP=GPl(),idx=(+el.id.slice(1)+GME())%PP.length,q=PP[idx];if(!q||q.empty)return;const em=el.querySelector('.em'),nm=q.n||'';list.push({el,r,q,idx,em:em?em.textContent.trim():'🙂',turn:el.classList.contains('turn'),won:el.classList.contains('won'),fold:el.classList.contains('fold')})});
 GL3.dbg=[list.length,MP&&MP.kx];if(!list.length)return;list.sort((a,b)=>a.r.top-b.r.top);
 const R=Math.max(10,Math.min(22,tr.width*.056));
 list.forEach(o=>{const r=o.r,cx=r.left+r.width/2-tr.left,cy=r.top+r.height/2-tr.top;let ox=cx-ccx,oy=cy-ccy;const L=Math.hypot(ox,oy)||1;ox/=L;oy/=L;
  const ax=cx+ox*r.width*.3,ay=r.top-tr.top+R*1.25;
  const x=toX(ax),z=toZ(ay,0),rr=R*kx;GL3.dbg2=[x,z,rr,ax,ay];const _c=1,col=avCol(o.q.n||'x'),al=o.fold?.45:0;
  const hop=o.won?Math.abs(Math.sin(t*7))*.05:0,bob=Math.sin(t*2.1+o.idx*1.3)*.012+(o.turn?Math.abs(Math.sin(t*5))*.035:0)+hop;
  const dx=wc[0]-x,dz=wc[1]-z,yaw=Math.max(-1.1,Math.min(1.1,Math.atan2(dx,dz)))*.2;
  /* shadow */
  gl.depthMask(false);bindTex(BLOB);draw(blobQ,M.chain(M.T(x+rr*.18,.003,z+rr*.2),M.S(rr*1.5,1,rr*1.5*ky/kx/SE)),{m:6,a:.34});gl.depthMask(true);
  const base=M.chain(M.T(x,.004+bob,z),M.RY(yaw),M.RX(-EL*.4));
  draw(avBody,M.mul(base,M.S(rr*1.2,rr*1.15,rr*1.2)),{c:col,s:.35,sh:30,a:al});
  draw(avDisc,M.mul(base,M.chain(M.T(0,rr*1.13,0),M.S(rr*.5,1,rr*.5))),{c:[.97,.93,.8],s:.2,a:al});
  bindTex(avTex(o.em,'#'+col.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')));
  draw(avHead,M.mul(base,M.chain(M.T(0,rr*1.13+rr*.78,0),M.RY(Math.PI*0),M.S(rr*.95,rr*.95,rr*.95))),{m:1,c:[1,1,1],s:.35,sh:50,a:al})});
}
const FT0=()=>faceTex('?','♠','#15171a');
const lerp3=(a,b,k)=>a+(b-a)*k;
let BT=null;

let hopT=-9,lastDraw=0,camPos=[0,12*SE,12*CE];
const TSC=()=>M.S(SX,1,SZ);
let fl=0,fn=0,fp=0;
function render(now){requestAnimationFrame(render);if(!GL3.on||!GL3.ok||document.hidden||!T.offsetParent){fp=0;return}
 /* safety net: if the page can't keep roughly 40 fps with the 3D table on, switch to the CSS table and remember it */
 if(fp){const d=now-fp;if(d<200){fl+=d;fn++;if(fn>=120){if(fl/fn>26&&!window.__glforce){GL3.on=false;try{localStorage.setItem('pp_gl3','0');localStorage.setItem('pp_gl3auto','1')}catch(e){}apply();const b=document.getElementById('gl3b');if(b)b.textContent='🎲 3D table: Off (auto, device was slow)'}fl=0;fn=0}}}fp=now;
if(now-lastDraw<30)return;lastDraw=now;if(!layout())return;theme();const t=now/1000;
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 gl.uniformMatrix4fv(U.uVP,false,VPm);gl.uniform3fv(U.uLp,LP);gl.uniform3fv(U.uCam,camPos);gl.uniform3fv(U.uLc,LC);gl.uniform1i(U.uT,0);
 gl.depthMask(false);bindTex(BLOB);gl.uniform1f(U.uAlpha,1);draw(blobQ,M.chain(M.T(0,-.6,.1),M.S(SX*1.18,1,SZ*1.16)),{m:6});gl.depthMask(true);
 const m=TSC();bindTex(FELT);draw(felt,m,{m:1,s:.1,sh:12});draw(rail,m,{c:railC,s:.38,sh:24});draw(trim,m,{c:[.95,.72,.25],s:.6,sh:40,e:.04});draw(leg,m,{c:[.14,.08,.05],s:.4,sh:30});
 const hk=Math.max(0,Math.min(1,(t-hopT)/1.4)),hop=hk>0&&hk<1?hk:0;
 const th=.72;[].forEach(([sg,parts,ph,face])=>{const c0=Math.sin(th),s0=-Math.cos(th),kq=Math.pow(Math.pow(Math.abs(c0),SQ)+Math.pow(Math.abs(s0),SQ),-1/SQ),px=sg*SX*.93*c0*kq,pz=SZ*.93*s0*kq;const bob=Math.sin(t*2.2+ph)*.012+(hop?Math.abs(Math.sin(hop*Math.PI*3))*.09*(1-hop):0);
  const base=M.chain(M.T(px,.2+bob,pz),M.RY(face*.6+Math.sin(t*1.1+ph)*.08),M.RX(-EL*.45),M.RZ(Math.sin(t*1.7+ph)*.04+(hop?Math.sin(hop*Math.PI*6)*.12*(1-hop):0)),M.S(1.05,1.05,1.05));
  parts.forEach(p=>draw(p[0],M.mul(base,p[1]),p[2]))});
 BT=backTex();try{drawAv(now,t)}catch(e){GL3.err='av '+String(e)}try{drawDyn(now,t)}catch(e){GL3.err=String(e)}
 gl.disable(gl.BLEND)}
GL3.ok=true;
function apply(){document.body.classList.toggle('gl3',GL3.on&&GL3.ok)}
GL3.set=v=>{GL3.on=v;try{localStorage.setItem('pp_gl3',v?'1':'0')}catch(e){}Wt=0;apply()};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();GL3.ok=false;apply()});
cv.addEventListener('webglcontextrestored',()=>{location.reload()});
apply();requestAnimationFrame(render);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{Wt=0}).observe(T);
{const _h=handDone;handDone=function(){const w0=PROG.wins;_h.apply(this,arguments);try{if(PROG.wins>w0)hopT=performance.now()/1000}catch(e){}}}
{const b=document.createElement('button');b.id='gl3b';const lab=()=>{b.textContent='🎲 3D table: '+(GL3.on?'On':'Off')};lab();((document.getElementById('fxb')||document.getElementById('tutb'))).before(b);b.onclick=()=>{GL3.set(!GL3.on);lab()}}
window.GL3=GL3;
})();
