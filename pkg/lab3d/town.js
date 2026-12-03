const cv=document.getElementById('cv');let gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});
const hint=document.getElementById('hint');
if(!gl){document.body.innerHTML='<p style="padding:20px">WebGL is not available here.</p>';PM({t:'nogl'})}
/* ---- math ---- */
const M={id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
 mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
 T:(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),S:(x,y,z)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]),
 RY(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},
 RZ(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},
 RX(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])},
 chain(...m){return m.reduce((a,b)=>M.mul(a,b))},
 persp(f,a,n,r){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(r+n)/(n-r);o[11]=-1;o[14]=2*r*n/(n-r);return o},
 look(e,c,u){let z=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],l=Math.hypot(...z);z=z.map(v=>v/l);let x=[u[1]*z[2]-u[2]*z[1],u[2]*z[0]-u[0]*z[2],u[0]*z[1]-u[1]*z[0]];l=Math.hypot(...x);x=x.map(v=>v/l);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1])},
 inv(m){const o=new Float32Array(16),a=m;const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];let d=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;d=1/d;
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;return o},
 nm(m){return new Float32Array([m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10]])}};
/* ---- gl ---- */
const VS=`attribute vec3 aP,aN;attribute vec2 aU;uniform mat4 uVP,uM;uniform mat3 uNM;varying vec3 vW,vN;varying vec4 vL;varying vec2 vU;uniform mat4 uLVP;void main(){vec4 w=uM*vec4(aP,1.);vL=uLVP*w;vW=w.xyz;vN=normalize(uNM*aN);vU=aU;gl_Position=uVP*w;}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vW,vN;varying vec4 vL;varying vec2 vU;uniform sampler2D uT,uSM;uniform float uSh;uniform vec3 uCol,uSun,uSunC,uAmb,uCam,uFogC;uniform float uMode,uAlpha,uEm,uFog,uSpec;
vec3 pk(float d){vec3 e=fract(d*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);return e;}
float shw(vec3 N){vec3 q=vL.xyz/vL.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float ndl=max(dot(N,uSun),0.);float bias=.0025+.004*(1.-ndl);float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float d=dot(texture2D(uSM,q.xy+vec2(float(i),float(j))*.000977).rgb,vec3(1.,1./255.,1./65025.));s+=(q.z-bias>d)?0.:1.;}float e=smoothstep(0.,.12,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));return mix(1.,s/9.,e);}
void main(){if(uSh>.5&&uSh<1.5){gl_FragColor=vec4(pk(gl_FragCoord.z),1.);return;}vec3 N=normalize(vN);vec4 t=vec4(1.);vec3 base=uCol;float a=1.;float sw=uSh>1.5?mix(.3,1.,shw(N)):1.;
 if(uMode>.5&&uMode<2.5){t=texture2D(uT,vU);if(t.a<.45)discard;base=t.rgb*uCol;}
 if(uMode>3.5){vec2 q=vU*2.-1.;float r=1.-smoothstep(.15,1.,length(q));gl_FragColor=vec4(uMode>4.5?uCol:vec3(0.),r*uAlpha);return;}
 float l=max(dot(N,uSun),0.);l=smoothstep(.04,.14,l)*.55+smoothstep(.5,.6,l)*.45;l*=sw;vec3 c;
 if(uMode>1.5&&uMode<2.5){c=base*(uAmb*1.15+uSunC*.35*mix(.4,1.,sw))*mix(.82,1.,sw)+base*uEm;}else{vec3 V=normalize(uCam-vW),H=normalize(uSun+V);float sp=pow(max(dot(N,H),0.),30.)*uSpec*sw;c=base*(uAmb*mix(.86,1.,sw)+uSunC*l)+sp*uSunC+base*uEm+pow(1.-max(dot(N,V),0.),3.)*uSunC*.12;}
 c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.22);float lm=dot(c,vec3(.3,.59,.11));c=mix(c*vec3(.9,.95,1.12),c*vec3(1.1,1.03,.88),smoothstep(.2,.8,lm));c=c/(1.+max(c-.85,0.)*.5);float d=length(uCam-vW);float f=1.-exp(-d*uFog);c=mix(c,uFogC,clamp(f,0.,.92));gl_FragColor=vec4(c,uAlpha>.001?uAlpha:1.);}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o}
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const U={},A={};['uVP','uM','uNM','uCol','uSun','uSunC','uAmb','uCam','uFogC','uMode','uAlpha','uEm','uFog','uSpec','uT','uLVP','uSh','uSM'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));['aP','aN','aU'].forEach(n=>{A[n]=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(A[n])});
function mesh(v,ix){const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return{vb,ib,n:ix.length}}
function box(){const F=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]];const v=[],ix=[];F.forEach((f,i)=>{const [n,u,w]=f,b=v.length/8;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,c])=>{v.push(n[0]*.5+u[0]*a*.5+w[0]*c*.5,n[1]*.5+u[1]*a*.5+w[1]*c*.5,n[2]*.5+u[2]*a*.5+w[2]*c*.5,n[0],n[1],n[2],(a+1)/2,1-(c+1)/2)});ix.push(b,b+1,b+2,b,b+2,b+3)});return mesh(v,ix)}
function lathe(pr,seg){const v=[],ix=[];pr.forEach((q,k)=>{for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);v.push(q[0]*c,q[1],q[0]*s,q[2]*c,q[3],q[2]*s,i/seg,k/(pr.length-1))}});for(let k=0;k<pr.length-1;k++)for(let i=0;i<seg;i++){const a=k*(seg+1)+i,b=a+1,c=a+seg+1,d=c+1;ix.push(a,c,b,b,c,d)}return mesh(v,ix)}
function sphere(la,lo){const v=[],ix=[];for(let i=0;i<=la;i++){const t=i/la*Math.PI,st=Math.sin(t),ct=Math.cos(t);for(let j=0;j<=lo;j++){const p=j/lo*Math.PI*2,x=st*Math.cos(p),z=st*Math.sin(p);v.push(x,ct,z,x,ct,z,j/lo,i/la)}}for(let i=0;i<la;i++)for(let j=0;j<lo;j++){const a=i*(lo+1)+j,b=a+1,c=a+lo+1,d=c+1;ix.push(a,c,b,b,c,d)}return mesh(v,ix)}
const BOX=box(),BALL=sphere(14,22),CONE=lathe([[0,1,0,1],[1,0,.8,.6],[0,0,0,-1]],14),CYL=lathe([[0,1,0,1],[1,1,0,1],[1,0,1,0],[1,0,0,-1],[0,0,0,-1]],14);
function pyramid(){const c=[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]],v=[],ix=[];for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[-a[0],1,-a[2]];let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const l=Math.hypot(...n);n=n.map(q=>q/l);if(n[1]<0)n=n.map(q=>-q);const k=v.length/8;v.push(a[0],0,a[2],...n,0,1,b[0],0,b[2],...n,1,1,0,1,0,...n,.5,0);ix.push(k,k+1,k+2)}return mesh(v,ix)}
const PYR=pyramid();
const GQ=mesh([0,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0,0,1,0,1,1,0,1,0,1,0,1,1,1,0,1,1],[0,2,1,0,3,2]);
const BQ=mesh([-.5,0,0,0,0,1,0,1,.5,0,0,0,0,1,1,1,.5,1,0,0,0,1,1,0,-.5,1,0,0,0,1,0,0],[0,1,2,0,2,3]);
const BODY=lathe([[0,0,0,-1],[1,0,.7,-.7],[1,.14,1,0],[.84,.55,.9,.4],[.56,.9,.5,.85],[.3,1,.2,.98],[0,1,0,1]],24),HEAD=sphere(16,26);
let OPQ=1,YOFF=0;function draw(me,model,o){o=o||{};if(window.__SHP&&(me===GQ||me===BQ||me===FQ||o.m>=2||(o.a&&o.a<.9)||Math.abs(model[0])>24||Math.abs(model[10])>24||o.e>1))return;if(YOFF){model=new Float32Array(model);model[13]+=YOFF}gl.bindBuffer(gl.ARRAY_BUFFER,me.vb);gl.vertexAttribPointer(A.aP,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(A.aN,3,gl.FLOAT,false,32,12);gl.vertexAttribPointer(A.aU,2,gl.FLOAT,false,32,24);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,me.ib);
 gl.uniformMatrix4fv(U.uM,false,model);gl.uniformMatrix3fv(U.uNM,false,M.nm(model));gl.uniform3fv(U.uCol,o.c||[1,1,1]);gl.uniform1f(U.uMode,o.m||0);gl.uniform1f(U.uAlpha,o.a||((OPQ<1&&(!o.m||o.m<3))?OPQ:0));gl.uniform1f(U.uEm,o.e||0);gl.uniform1f(U.uSpec,o.s||0);gl.drawElements(gl.TRIANGLES,me.n,gl.UNSIGNED_SHORT,0)}
const p2=n=>{let k=1;while(k<n)k*=2;return Math.min(k,2048)};
function texFrom(src,cb){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=p2(im.width);c.height=p2(im.height);const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const ex=gl.getExtension('EXT_texture_filter_anisotropic');if(ex)gl.texParameterf(gl.TEXTURE_2D,ex.TEXTURE_MAX_ANISOTROPY_EXT,4);cb(t)};im.src=src}
function texCanvas(c){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
const bind=t=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t)};
const WHITE=(()=>{const c=document.createElement('canvas');c.width=c.height=2;c.getContext('2d').fillStyle='#fff';c.getContext('2d').fillRect(0,0,2,2);return texCanvas(c)})();
/* avatars + labels */
const AVT=new Map(),LBT=new Map();
function hue(n){let h=0;for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))%360;const s=.55,l=.42,a=s*Math.min(l,1-l),f=k=>{const q=(k+h/30)%12;return l-a*Math.max(-1,Math.min(q-3,9-q,1))};return[f(0),f(8),f(4)]}
function avTex(em){let t=AVT.get(em);if(t)return t;const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#f3e0c2');g.addColorStop(1,'#d6b48a');x.fillStyle=g;x.fillRect(0,0,512,256);x.font='150px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(em||'🙂',128,134);t=texCanvas(c);AVT.set(em,t);return t}
function lbTex(s){let t=LBT.get(s);if(t)return t;const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='700 30px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=7;x.strokeStyle='#000c';x.strokeText(s,128,34);x.fillStyle='#fff';x.fillText(s,128,34);t={t:texCanvas(c)};LBT.set(s,t);return t}
/* ---- world ---- */
const SC=(new URLSearchParams(location.search).get('s')||'town'),EMB=new URLSearchParams(location.search).get('embed')==='1';window.PAUSE=0;const PM=(o)=>{try{parent.postMessage(Object.assign({pp3d:1},o),'*')}catch(e){}};addEventListener('message',e=>{const d=e.data||{};if(d.t==='pause')window.PAUSE=1;if(d.t==='resume')window.PAUSE=0;if(d.t==='goto'){if(typeof D!=='undefined'&&D&&typeof gotoPoi==='function')gotoPoi(d.id);else window.__pend=d.id}});let D=null,G=null,TEX={},solids=[],treesL=[],yaw=0,pitch=1.0,dist=15,night=0,quality=1;try{if(localStorage.getItem('pp3d_q')==='2')quality=2}catch(e){};
const P={x:7,z:21.3,tx:null,tz:null,moving:0,face:0,e:'🙂',ride:0,wheel:0,v:0,skid:0,drift:0,prev:0,dip:0};const MARKS=[],DUST=[];const PARK=[[8.6,10.4,.4],[5.3,15.6,-.5],[11.4,21.6,.2],[4.4,9.2,1.2]];
let npcs=[];
(SC==='bikepark'?Promise.resolve().then(makePark):new Promise(ok=>{const i=new Image();i.onload=()=>ok(i.width===1);i.onerror=()=>ok(false);i.src='data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=='}).then(ok=>fetch(SC+(ok?'':'.png')+'.json').then(r=>r.ok?r.json():fetch(SC+'.json').then(r=>r.json()),()=>fetch(SC+'.json').then(r=>r.json())))).then(d=>{D=d;let pend=1;const done=()=>{if(--pend===0)boot()};
 pend++;texFrom(d.ground,t=>{TEX.ground=t;done()});
 d.poi.forEach(p=>{if(p.tex){pend++;texFrom(p.tex.u,t=>{p.t=t;done()})}});d.props.forEach(p=>{pend++;texFrom(p.u,t=>{p.t=t;done()})});done()});
function boot(){
 D.poi.forEach(p=>{if(!p.sp)solids.push([p.x,p.y,p.w,p.h])});D.trees.forEach(t=>{treesL.push(t);solids.push([t[0]+.2,t[1]+.2,.6,.6])});
 spInit();gateInit();homeInit();if(SC==='bikepark')BK.lines=parkLines();else if(!THEME[SC].interior)bkInit();mapBoardInit();if(window.__pend){const i=window.__pend;window.__pend=null;setTimeout(()=>gotoPoi(i),500)}if(!THEME[SC].interior)bikesInit();bkHud();npcs=D.npcs.map((n,i)=>({...n,hx:n.x,hz:n.y,tx:null,tz:null,w:Math.random()*4,ph:i*1.7}));
 if(D.px!=null){P.x=D.px;P.z=D.py;cx=P.x;cz=P.z} {const q=new URLSearchParams(location.search);wx=THEME[SC].dw||0;if(q.get('n')==='auto'){const h=new Date().getHours();night=(h<6||h>=19||THEME[SC].night)?1:0}else if(q.get('n'))night=q.get('n')==='0'?0:1;else if(THEME[SC].night)night=1;if(THEME[SC].interior)night=0;{const sv=q.get('season');if(sv==='auto'){const m=new Date().getMonth();season=m>=2&&m<=4?0:m>=5&&m<=7?1:m>=8&&m<=10?2:3}else if(sv!=null)season=Math.max(0,SEAS.indexOf(sv))}if(q.get('em'))P.e=q.get('em');if(EMB)document.body.classList.add('emb');if(q.get('wx')!=null){wx=Math.max(0,WX.indexOf(q.get('wx')))}if(q.get('wx')==='auto'){wxAuto=1;wx=0}else if(q.get('season')==null&&q.get('wx')==null)season=[1,1,1,1][0];document.getElementById('nb').textContent=night?'🌙 Night':'☀️ Day';updHud();if(q.get('x')){P.x=+q.get('x');P.z=+q.get('z');cx=P.x;cz=P.z}if(q.get('d'))dist=+q.get('d');if(q.get('p'))pitch=+q.get('p');if(q.get('q')==='1')quality=1,size()}PM({t:'ready',sc:SC});setTimeout(introCard,600);hint.style.opacity=EMB?0:1;setTimeout(()=>{let seen=0;try{seen=localStorage.getItem('pp3d_tip1')}catch(e){}if(!seen){labToast('Tap to walk · drag to turn · walk up to a door to go in · 👁 Look to see the sky');try{localStorage.setItem('pp3d_tip1','1')}catch(e){}}},2500);setTimeout(()=>hint.style.opacity=0,7000);requestAnimationFrame(loop)}
const blocked=(x,z)=>{if(x<.4||z<.4||x>D.w-.4||z>D.h-.4)return true;if(D.bg){const r=D.bg[Math.floor(z*2)];if(r&&r[Math.floor(x*2)]==='1')return true}for(const s of solids)if(x>s[0]-.15&&x<s[0]+s[2]+.15&&z>s[1]-.1&&z<s[1]+s[3]+.05)return true;return false};
/* ---- camera + input ---- */
let VP=M.id(),camPos=[0,5,5],cx=P.x,cz=P.z,W=1,H=1;
function size(){const q=quality===2?Math.min(devicePixelRatio||1,1.25):1;cv.width=Math.round(innerWidth*q);cv.height=Math.round(innerHeight*q);W=cv.width;H=cv.height}
addEventListener('resize',size);size();
let drag=null,pts=new Map(),pinch0=0,twist0=0;const PAN={x:0,z:0,k:.1};
function rcBtn(){let b=document.getElementById('rc');if(!b){b=document.createElement('button');b.id='rc';b.textContent='\u2316 Recenter';b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(150px + env(safe-area-inset-bottom));z-index:9;display:none;padding:10px 16px;border-radius:22px;border:1px solid rgba(255,255,255,.35);background:rgba(20,20,30,.72);color:#fff;font:600 14px system-ui;min-height:44px';b.onclick=()=>{PAN.x=PAN.z=0;P.tx=null;P.wp=null};document.body.appendChild(b)}const far=Math.hypot(PAN.x,PAN.z)>2.2&&!INT;if((b.style.display==='block')!==far)b.style.display=far?'block':'none'}
function panBy(dx,dy){const sc=dist*1.15/Math.max(300,innerHeight),fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);PAN.x+=-rx*dx*sc+fx*dy*sc*1.25;PAN.z+=-rz*dx*sc+fz*dy*sc*1.25;const m=Math.hypot(PAN.x,PAN.z),L=16;if(m>L){PAN.x*=L/m;PAN.z*=L/m}const wx=P.x+PAN.x,wz=P.z+PAN.z;PAN.x+=Math.max(.6,Math.min(D.w-.6,wx))-wx;PAN.z+=Math.max(.6,Math.min(D.h-.6,wz))-wz}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,moved:0,rot:e.button===2||e.shiftKey||e.ctrlKey,yaw0:yaw,pit0:pitch,el0:LK.el};if(pts.size===2){const a=[...pts.values()];pinch0=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);twist0=Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0])}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const a=[...pts.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),tw=Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0]);dist=Math.max(4,Math.min(18,dist*pinch0/d));pinch0=d;let dt2=tw-twist0;dt2=Math.atan2(Math.sin(dt2),Math.cos(dt2));yaw-=dt2;twist0=tw;drag.moved=99;return}
 if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>8)drag.moved=drag.moved||1;if(!drag.moved)return;if(LK.on){yaw=drag.yaw0+dx*.006;LK.el=Math.max(-.3,Math.min(1.5,drag.el0-dy*.005))}else if(drag.rot){yaw=drag.yaw0-dx*.006;pitch=Math.max(.45,Math.min(1.25,drag.pit0+dy*.004))}else{panBy(e.clientX-drag.lx,e.clientY-drag.ly)}drag.lx=e.clientX;drag.ly=e.clientY});
cv.addEventListener('pointerup',e=>{pts.delete(e.pointerId);if(drag&&!drag.moved&&pts.size===0)tap(e.clientX,e.clientY);if(pts.size===0)drag=null});
cv.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);if(pts.size===0)drag=null});
cv.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey){dist=Math.max(4,Math.min(18,dist*(1+e.deltaY*.01)))}else if(LK.on){yaw+=e.deltaX*.004;LK.el=Math.max(-.3,Math.min(1.5,LK.el-e.deltaY*.003))}else if(e.shiftKey||e.altKey){yaw+=(e.deltaX||e.deltaY)*.004}else{panBy(-e.deltaX,-e.deltaY)}},{passive:false});
const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=1);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
function tap0(sx,sy){const iv=M.inv(VP),nx=sx/innerWidth*2-1,ny=1-sy/innerHeight*2,u=(z)=>{const v=[nx,ny,z,1],o=[0,0,0,0];for(let i=0;i<4;i++)o[i]=iv[i]*v[0]+iv[4+i]*v[1]+iv[8+i]*v[2]+iv[12+i]*v[3];return[o[0]/o[3],o[1]/o[3],o[2]/o[3]]},a=u(-1),b=u(1),dy=b[1]-a[1];if(Math.abs(dy)<1e-5)return;const k=-a[1]/dy;if(k<0)return;P.tx=a[0]+(b[0]-a[0])*k;P.tz=a[2]+(b[2]-a[2])*k;P.tx=Math.max(.6,Math.min(D.w-.6,P.tx));P.tz=Math.max(.6,Math.min(D.h-.6,P.tz));if(EMB){let bn=null,bd=.95;npcs.forEach(n=>{const d=Math.hypot(n.x-P.tx,n.y-P.tz+.2);if(d<bd){bd=d;bn=n}});if(bn){P.tx=bn.x-Math.sin(P.face)*.9;P.tz=bn.y-Math.cos(P.face)*.9;PM({t:'npc',n:bn.n})}}}
function findPath(sx,sz,tx,tz){const C=.25,GW=Math.ceil(D.w/C),GH=Math.ceil(D.h/C),ci=x=>Math.max(0,Math.min(GW-1,Math.floor(x/C))),cj=z=>Math.max(0,Math.min(GH-1,Math.floor(z/C))),wx=i=>(i+.5)*C,wz=j=>(j+.5)*C,inb=(i,j)=>i>=0&&j>=0&&i<GW&&j<GH,fr=(i,j)=>inb(i,j)&&!blocked(wx(i),wz(j));
 const si=ci(sx),sj=cj(sz);let ti=ci(tx),tj=cj(tz);
 if(!fr(ti,tj)){let f=null;for(let r=1;r<48&&!f;r++){for(let a=-r;a<=r&&!f;a++)for(let b=-r;b<=r&&!f;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;if(fr(ti+a,tj+b))f=[ti+a,tj+b]}}if(!f)return null;ti=f[0];tj=f[1];tx=wx(ti);tz=wz(tj)}
 const N=GW*GH,g=new Float32Array(N).fill(1e9),par=new Int32Array(N).fill(-1),closed=new Uint8Array(N),h=[];
 const hp=(a)=>{h.push(a);let i=h.length-1;while(i>0){const q=(i-1)>>1;if(h[q][0]<=h[i][0])break;[h[q],h[i]]=[h[i],h[q]];i=q}},hpop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let m=i,a=2*i+1,b=a+1;if(a<h.length&&h[a][0]<h[m][0])m=a;if(b<h.length&&h[b][0]<h[m][0])m=b;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return t};
 const k0=sj*GW+si;g[k0]=0;hp([0,k0]);const oct=(i,j)=>{const dx=Math.abs(i-ti),dz=Math.abs(j-tj);return (dx+dz)+(1.414-2)*Math.min(dx,dz)};let found=0,it=0,bd=1e9,bk=k0;
 while(h.length&&it++<20000){const [,k]=hpop();if(closed[k])continue;closed[k]=1;const i=k%GW,j=(k/GW)|0;const dd=(i-ti)*(i-ti)+(j-tj)*(j-tj);if(dd<bd){bd=dd;bk=k}if(i===ti&&j===tj){found=1;break}
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const ni=i+a,nj=j+b;if(!fr(ni,nj))continue;if(a&&b&&(!fr(i+a,j)||!fr(i,j+b)))continue;const nk=nj*GW+ni,c=g[k]+(a&&b?1.414:1);if(c<g[nk]){g[nk]=c;par[nk]=k;hp([c+oct(ni,nj),nk])}}}
 if(!found){if(bk===k0)return null;ti=bk%GW;tj=(bk/GW)|0;tx=wx(ti);tz=wz(tj)}let pts=[],k=tj*GW+ti;while(k>=0&&k!==k0){pts.push([wx(k%GW),wz((k/GW)|0)]);k=par[k]}pts.reverse();if(!pts.length)return[[tx,tz]];pts[pts.length-1]=[tx,tz];
 const los=(ax,az,bx,bz)=>{const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.12);for(let q=1;q<n;q++){if(blocked(ax+(bx-ax)*q/n,az+(bz-az)*q/n))return false}return true};
 const out=[];let ax=sx,az=sz,idx=0;while(idx<pts.length){let far=idx;for(let q=pts.length-1;q>=idx;q--){if(los(ax,az,pts[q][0],pts[q][1])){far=q;break}}out.push(pts[far]);ax=pts[far][0];az=pts[far][1];idx=far+1}return out}
function routeTo(tx,tz){P.wp=null;const pth=findPath(P.x,P.z,tx,tz);if(pth&&pth.length){P.tx=pth[0][0];P.tz=pth[0][1];P.wp=pth.slice(1)}else P.tx=null}
function tap(sx,sy){P.gb=null;tap0(sx,sy);if(P.tx!=null&&!P.ride){let bb=null,bd=1.3;BIKES.forEach(b=>{if(!b.rest)return;const d=Math.hypot(b.x-P.tx,b.z-P.tz);if(d<bd){bd=d;bb=b}});if(bb){if(Math.hypot(bb.x-P.x,bb.z-P.z)<1.9){grabBike();bikeBtn();P.tx=null;P.wp=null;return}P.gb=bb;P.tx=bb.x;P.tz=bb.z}routeTo(P.tx,P.tz)}}
document.getElementById('rb').onclick=e=>{if(P.ride)tossBike();else if(!grabBike())labToast('No bike close by. Look for a glowing one on the ground.');bikeBtn()};
document.getElementById('eb').onclick=()=>{if(NSP)findSpot(NSP);else if(INT)leaveRoom();else if(NEAR)enterRoom(NEAR)};document.getElementById('jb').onpointerdown=e=>{e.preventDefault();keys[' ']=1;setTimeout(()=>keys[' ']=0,120)};document.getElementById('lb').onclick=()=>{LK.on=!LK.on;document.getElementById('lb').textContent=LK.on?'👁 Exit look':'👁 Look';if(LK.on){LK.el=.15;labToast('Drag to look around. Look up, and hold your gaze on anything that glows.')}};document.getElementById('sb').onclick=()=>{season=(season+1)%4;updHud()};document.getElementById('wb').onclick=()=>{if(wxAuto){wxAuto=0;wx=0}else if(wx===WX.length-1){wxAuto=1;autoT=0}else wx++;updHud()};document.getElementById('tb').onclick=()=>{const q=new URLSearchParams(location.search);q.set('s',SCN[(SCN.indexOf(SC)+1)%SCN.length]);q.set('season',SEAS[season]);q.set('wx',wxAuto?'auto':WX[wx]);if(night)q.set('n','1');else q.set('n','0');location.search=q.toString()};document.getElementById('nb').onclick=e=>{night=night?0:1;e.target.textContent=night?'🌙 Night':'☀️ Day'};
document.getElementById('gear').onclick=()=>document.body.classList.toggle('more');document.getElementById('qb').textContent='Quality: '+(quality===2?'High':'Smooth');document.getElementById('qb').onclick=e=>{quality=quality===2?1:2;try{localStorage.setItem('pp3d_q',quality)}catch(_e){}e.target.textContent='Quality: '+(quality===2?'High':'Smooth');size()};
/* ---- frame ---- */
let last=0,fa=[],lt=performance.now(),nt=0;
function rideStep(dt,mx,mz,kb){const want=!!(mx||mz);let tgt=0;P.rs=P.rs||0;
 if(want){const a=Math.atan2(mx,mz);let df=a-P.face;df=Math.atan2(Math.sin(df),Math.cos(df));const tr=(P.rs>3?4.4:8)*dt;P.face+=Math.max(-tr,Math.min(tr,df));tgt=6.2*(P.boost>0?1.5:1)*Math.max(.3,Math.cos(Math.min(1.45,Math.abs(df))));
  if(!kb&&P.tx!=null&&!(P.wp&&P.wp.length)){const d=Math.hypot(P.tx-P.x,P.tz-P.z);tgt=Math.min(tgt,Math.max(1.1,d*3.4))}}
 P.rs+=(tgt-P.rs)*Math.min(1,dt*(tgt>P.rs?4.5:7));if(!want&&P.rs<.25)P.rs=0;
 const sp=P.rs*dt;if(sp<=0){P.moving=0;return}const fx=Math.sin(P.face),fz=Math.cos(P.face);let nx=P.x+fx*sp,nz=P.z+fz*sp,ok=0;const _in=blocked(P.x,P.z);if(_in||!blocked(nx,P.z)){P.x=nx;ok=1}if(_in||!blocked(P.x,nz)){P.z=nz;ok=1}P.moving=(ok&&P.rs>.3)?1:0;P.wheel+=sp*5;if(!ok){P.rs*=.4;if(!kb&&P.tx!=null){P.tx=null;P.wp=null}}}
function step(dt){roomUpdate();bkStep(dt);let mx=0,mz=0;const sy=Math.sin(yaw),cy=Math.cos(yaw);
 const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 if(f||r){P.tx=null;P.wp=null;mx=-sy*f+cy*r;mz=-cy*f-sy*r}else if(P.tx!=null){const dx=P.tx-P.x,dz=P.tz-P.z,d=Math.hypot(dx,dz);if(d<(P.ride?.45:.14)){if(P.wp&&P.wp.length){const n=P.wp.shift();P.tx=n[0];P.tz=n[1]}else P.tx=null}else{mx=dx/d;mz=dz/d}}
 P.moving=0;const inp=!!(mx||mz);if(f||r)P.kbp=1;else if(inp)P.kbp=0;if(P.skid){skidStep(dt)}else if(P.ride){rideStep(dt,mx,mz,!!(f||r))}else if(mx||mz){const l=Math.hypot(mx,mz),sp=(P.ride?6.2*(P.boost>0?1.5:1):2.9)*dt;P.wheel+=sp*5;mx=mx/l*sp;mz=mz/l*sp;let nx=P.x+mx,nz=P.z+mz;let ok=0;const _in=blocked(P.x,P.z);if(_in||!blocked(nx,P.z)){P.x=nx;ok=1}if(_in||!blocked(P.x,nz)){P.z=nz;ok=1}P.moving=ok;if(ok){let df=Math.atan2(mx,mz)-P.face;df=Math.atan2(Math.sin(df),Math.cos(df));P.face+=df*Math.min(1,dt*16)}else{P.tx=null;P.wp=null}}
 if(P.ride&&!P.skid){if(inp&&P.moving){P.v=P.rs||0;P.prev=1}else{if(P.prev&&!inp&&P.v>4&&P.kbp){P.rs=0;P.skid=1;P.drift=(Math.random()<.5?-1:1)*(.5+Math.random()*.3);P.v=5.6;screech()}P.prev=0;if(!P.skid)P.v=0}}else if(!P.ride){P.prev=0;P.v=0}
 P.dip+=(((P.skid?Math.min(1,P.v/5)*.2:0))-P.dip)*Math.min(1,dt*14);
 for(let i=MARKS.length-1;i>=0;i--){MARKS[i].t+=dt;if(MARKS[i].t>7)MARKS.splice(i,1)}for(let i=DUST.length-1;i>=0;i--){DUST[i].t+=dt;if(DUST[i].t>.9)DUST.splice(i,1)}
 npcs.forEach(n=>{n.w-=dt;if(n.tx==null&&n.w<=0){const a=Math.random()*6.28,r=Math.random()*1.6;n.tx=n.hx+Math.cos(a)*r;n.tz=n.hz+Math.sin(a)*r;if(blocked(n.tx,n.tz)){n.tx=null}n.w=2+Math.random()*4}if(n.tx!=null){const dx=n.tx-n.x,dz=n.tz-n.y,d=Math.hypot(dx,dz);if(d<.1){n.tx=null}else{const sp=1.1*dt,nx=n.x+dx/d*sp,nz=n.y+dz/d*sp;if(!blocked(nx,nz)){n.x=nx;n.y=nz;n.face=Math.atan2(dx,dz);n.mv=1}else n.tx=null}}else n.mv=0})}
function wheel(base,z,spin,r){const tire=M.chain(base,M.T(0,r,z),M.RZ(Math.PI/2),M.S(r,.045,r));draw(CYL,M.mul(tire,M.T(0,-.5,0)),{c:[.08,.08,.1],s:.1});draw(CYL,M.mul(M.chain(base,M.T(0,r,z),M.RZ(Math.PI/2),M.S(r*.8,.05,r*.8)),M.T(0,-.5,0)),{c:[.82,.84,.9],s:.5});
 for(let k=0;k<3;k++)draw(BOX,M.chain(base,M.T(0,r,z),M.RX(spin+k*Math.PI/3),M.S(.02,r*1.6,.02)),{c:[.6,.6,.66]})}
function drawBike(x,z,face,spin,col,lean,y0,dip){y0=y0||0;dip=dip||0;gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(x-.55,.01,z-.4),M.S(1.1,1,.8)),{m:4,a:.35});gl.depthMask(true);
 const base=M.chain(M.T(x,.01+y0,z),M.RY(face),M.RZ(lean||0),M.RX(dip));bind(WHITE);
 wheel(base,-.34,spin,.17);wheel(base,.34,spin,.17);
 const bar=(a,b,c2,w)=>draw(BOX,M.chain(base,M.T(0,(a[0]+b[0])/2,(a[1]+b[1])/2),M.RX(-Math.atan2(b[0]-a[0],b[1]-a[1])+Math.PI/2*0),M.S(w,Math.hypot(b[0]-a[0],b[1]-a[1]),w)),{c:c2,s:.4});
 // frame: [y,z] pairs
 draw(BOX,M.chain(base,M.T(0,.3,-.04),M.RX(.55),M.S(.035,.5,.035)),{c:col,s:.4});draw(BOX,M.chain(base,M.T(0,.26,.12),M.RX(-.15),M.S(.035,.42,.035)),{c:col,s:.4});
 draw(BOX,M.chain(base,M.T(0,.19,-.2),M.RX(-.3),M.S(.03,.36,.03)),{c:col,s:.4});draw(BOX,M.chain(base,M.T(0,.28,.28),M.RX(.28),M.S(.03,.3,.03)),{c:col,s:.4});
 draw(BOX,M.chain(base,M.T(0,.52,.33),M.S(.32,.03,.03)),{c:[.15,.15,.18]});draw(BOX,M.chain(base,M.T(0,.48,-.2),M.S(.07,.03,.16)),{c:[.12,.12,.14]});
 draw(BOX,M.chain(base,M.T(0,.12,.0),M.RX(spin*.6),M.S(.02,.05,.02)),{c:[.7,.7,.75]})}
let AC=null;function audio(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
addEventListener('pointerdown',audio,{once:true});
function screech(){const a=audio();if(!a)return;const n=a.sampleRate*.6,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='bandpass';f.Q.value=9;const t=a.currentTime;f.frequency.setValueAtTime(3600,t);f.frequency.exponentialRampToValueAtTime(1700,t+.5);
 const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.26,t+.04);g.gain.setValueAtTime(.2,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+.55);
 const o=a.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(2300,t);o.frequency.exponentialRampToValueAtTime(1100,t+.5);const og=a.createGain();og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(.05,t+.05);og.gain.exponentialRampToValueAtTime(.0001,t+.5);
 s.connect(f);f.connect(g);g.connect(a.destination);o.connect(og);og.connect(a.destination);s.start(t);o.start(t);o.stop(t+.6)}
function skidStep(dt){const fx=Math.sin(P.face),fz=Math.cos(P.face),sp=P.v*dt,nx=P.x+fx*sp,nz=P.z+fz*sp;if(!blocked(nx,nz)){P.x=nx;P.z=nz}else P.v=0;P.v=Math.max(0,P.v-20*dt);
 const rx=Math.cos(P.face),rz=-Math.sin(P.face);for(const k of[-1,1])MARKS.push({x:P.x+rx*.06*k-fx*.3,z:P.z+rz*.06*k-fz*.3,a:P.face,t:0});if(MARKS.length>160)MARKS.splice(0,MARKS.length-160);
 if(Math.random()<.7)DUST.push({x:P.x-fx*.35+(Math.random()-.5)*.2,z:P.z-fz*.35+(Math.random()-.5)*.2,t:0});if(P.v<.4){P.skid=0;P.tx=null;P.v=0}}
let bustY=0;function bust(x,z,face,em,name,t,mv,col,sc){sc=sc||1;const rr=.26*sc,bob=Math.sin(t*(mv?12:2.2)+x)*(mv?.045:.012);
 gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(x-rr*1.5,.01,z-rr*1.5),M.S(rr*3,1,rr*3)),{m:4,a:.4});gl.depthMask(true);
 const base=M.chain(M.T(x,.02+bustY+Math.abs(bob),z),M.RY(face*.6+Math.sin(t*1.3+x)*.05));
 bind(WHITE);draw(BODY,M.mul(base,M.S(rr*1.2,rr*1.2,rr*1.2)),{c:col,s:.3});draw(CYL,M.mul(base,M.chain(M.T(0,rr*1.2,0),M.S(rr*.55,.04*sc,rr*.55))),{c:[.97,.93,.8]});
 bind(avTex(em));draw(HEAD,M.mul(base,M.chain(M.T(0,rr*1.2+rr*.8,0),M.RY(yaw-(face*.6+Math.sin(t*1.3+x)*.05)),M.S(rr*.95,rr*.95,rr*.95))),{m:1,s:.35});
 if(name){const L=lbTex(name);gl.depthMask(false);bind(L.t);draw(BQ,M.chain(M.T(x,rr*3.1,z),M.RY(yaw),M.S(1.1,.28,1)),{m:2,e:.0});gl.depthMask(true)}}
function render(now){const t=now/1000;gl.viewport(0,0,window.__SHP?SH.S:W,window.__SHP?SH.S:H);
 const L=lookCalc(t),fogC=L.fog;if(window.__SHP)gl.clearColor(1,1,1,1);else gl.clearColor(fogC[0],fogC[1],fogC[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 {const _k=1-Math.exp(-(window.__dt||.016)*(P.ride?7:6));PAN.k=_k;if(P.moving||P.tx!=null){const dk=1-Math.exp(-(window.__dt||.016)*1.6);PAN.x-=PAN.x*dk;PAN.z-=PAN.z*dk}cx+=(P.x+PAN.x-cx)*_k;cz+=(P.z+PAN.z-cz)*_k;rcBtn()}const cyp=Math.cos(pitch),syp=Math.sin(pitch);camPos=[cx+Math.sin(yaw)*cyp*dist,syp*dist+.4,cz+Math.cos(yaw)*cyp*dist];
 LK.t+=((LK.on?1:0)-LK.t)*.1;if(LK.t>.01){const k=LK.t,eye=[P.x,P.ride?.85:.62,P.z],dr=lkDir(),tg=[eye[0]+dr[0],eye[1]+dr[1],eye[2]+dr[2]];camPos=[camPos[0]+(eye[0]-camPos[0])*k,camPos[1]+(eye[1]-camPos[1])*k,camPos[2]+(eye[2]-camPos[2])*k];VP=M.mul(M.persp(.55+.5*k,W/H,.15,80),M.look(camPos,[cx+(tg[0]-cx)*k,.45+(tg[1]-.45)*k,cz+(tg[2]-cz)*k],[0,1,0]))}else VP=M.mul(M.persp(.55,W/H,.3,80),M.look(camPos,[cx,.45,cz],[0,1,0]));
 if(window.__SHP)VP=window.__LVP;else SUNV=L.sun;gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform3fv(U.uCam,camPos);gl.uniform3fv(U.uFogC,fogC);gl.uniform1f(U.uFog,L.fd*.45);
 gl.uniform3fv(U.uSun,L.sun);gl.uniform3fv(U.uSunC,L.sunC);gl.uniform3fv(U.uAmb,L.amb);gl.uniform1i(U.uT,0);
 if(INT){yaw+=(0-yaw)*.12;cx+=(RW/2-cx)*.2;cz+=(3.3-cz)*.2;dist=Math.max(dist,W/H<.8?23:15);renderRoom(t,L);return}
 if(!window.__SHP){lkSkyDraw();gl.uniform3fv(U.uSunC,L.sunC);gl.uniform3fv(U.uAmb,L.amb);gl.uniform1f(U.uFog,L.fd*.45);lkUpdate(.016)}
 /* ground */
 bind(WHITE);draw(BOX,M.chain(M.T(7,-.06,12),M.S(94,.08,94)),{c:L.g});
 bind(TEX.ground);draw(BOX,M.chain(M.T(D.w/2,-.01,D.h/2),M.S(D.w+2*D.mg,.02,D.h+2*D.mg)),{m:1,c:L.gt,s:L.wet});
 if(L.snow){gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(-.5,.016,-.5),M.S(D.w+1,1,D.h+1)),{m:0,c:[.93,.96,1],a:.72*L.snow,s:.05});gl.depthMask(true)}
 if(L.T.interior)shWalls(t,L);else swampFx(t,L);cloudShadows(t,L);mapBoardDraw(t);bkDraw(t,L);parkDraw(t,L);homeDraw3(t,L);spDraw(t,L);
 /* buildings */
 const FADE=[];const bld=(p,fd)=>{if(SC==='shackin'){furn(p,performance.now()/1000);return}if(!p.t)return;const tx=p.tex,fw=tx.w,fh=tx.h;
  if(p.sp){gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(p.x+.1,.01,p.y+p.h-.1),M.S(p.w*.9,1,.7)),{m:4,a:.3});gl.depthMask(true);
   bind(p.t);draw(BQ,M.chain(M.T(tx.x+fw/2,0,p.y+p.h-.05),M.RY(yaw),M.S(fw,fh,1)),{m:2,c:L.tx});return}
  const hh=Math.min(1.7,fh*.45),x0=p.x,z0=p.y,w=p.w,d=p.h,wc=hex(p.c),rc=hex(p.r);
  
  if(!fd)ink(BOX,M.chain(M.T(x0+w/2,hh/2,z0+d/2),M.S(w+.1,hh+.07,d+.1)));bind(WHITE);draw(BOX,M.chain(M.T(x0+w/2,hh/2,z0+d/2),M.S(w,hh,d)),{c:L.wall(wc),s:.1});
  /* facade on the front wall */
  bind(p.t);draw(FQ,M.chain(M.T(x0+w/2,0,z0+d+.02),M.S(w,hh,1)),{m:1,c:L.tx,e:L.fe});
  if(L.T.neon&&!fd){const nc=[[1,.2,.7],[.2,.9,1],[.7,.4,1],[1,.6,.2]][Math.abs(Math.floor(p.x*3+p.y))%4];gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(GQ,M.chain(M.T(x0-.2,.02,z0+d-.4),M.S(w+.4,1,2.2)),{m:4,a:.55,c:nc});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}
  /* roof */
  bind(WHITE);draw(BOX,M.chain(M.T(x0+w/2,hh+.07,z0+d/2),M.S(w+.2,.14,d+.2)),{c:L.roof(rc),s:L.rs});draw(PYR,M.chain(M.T(x0+w/2,hh+.12,z0+d/2),M.S((w+.35)/2,.5+d*.06,(d+.35)/2)),{c:L.roof(rc,1),s:L.rs});if(L.T.scifi&&!fd){draw(BOX,M.chain(M.T(x0+w/2,hh+.16,z0+d/2),M.S(w+.3,.05,d+.3)),{c:[.2,.95,1],e:1.6});draw(BOX,M.chain(M.T(x0+w/2,.04,z0+d/2),M.S(w+.12,.05,d+.12)),{c:[1,.8,.3],e:1.2})}if(L.snow>.4){draw(PYR,M.chain(M.T(x0+w/2,hh+.15,z0+d/2),M.S((w+.45)/2,.5+d*.06,(d+.45)/2)),{c:[.95,.97,1],s:.1})}};
 D.poi.forEach(p=>{if(p.sp){bld(p);return}const bx=p.x+p.w/2,bz=p.y+p.h/2,vx=P.x-camPos[0],vz=P.z-camPos[2],L2=vx*vx+vz*vz,tt=((bx-camPos[0])*vx+(bz-camPos[2])*vz)/L2,px=camPos[0]+vx*tt,pz=camPos[2]+vz*tt;if(tt>.05&&tt<.97&&Math.hypot(bx-px,bz-pz)<Math.max(p.w,p.h)*.5+1.3){FADE.push(p)}else bld(p)});
 /* props */
 D.props.forEach(p=>{if(!p.t||L.T.interior)return;bind(p.t);draw(BQ,M.chain(M.T(p.x+p.w/2,0,p.y+p.h),M.RY(yaw),M.S(p.w,p.h,1)),{m:2,c:L.tx})});
 /* trees */
 const TL=treesL.slice();if(SC==='sov'){for(let z=3;z<D.h-1;z+=5){TL.push([.6,z,'p']);TL.push([D.w-1.6,z+2,'p'])}}
 TL.forEach((tr,i)=>{const x=tr[0]+.5,z=tr[1]+.5,sw=Math.sin(t*1.3*L.wind+i)*.03*L.wind;gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(x-.2,.01,z-.1),M.S(1.5,1,1.3)),{m:4,a:.4});gl.depthMask(true);
  if(SC==='sov'){pylon(x,z,i,t);return}if(tr[2]==='p'){palm(x,z,i,sw,L);return}if(tr[2]==='c'){cactus(x,z,i,L);return}
  bind(WHITE);draw(CYL,M.chain(M.T(x,0,z),M.S(.09,.5,.09)),{c:[.3,.2,.12]});[[.4,.62,.9],[.9,.5,.74],[1.35,.38,.55]].forEach(([y,r,h],k)=>draw(CONE,M.chain(M.T(x,y,z),M.RX(sw*(k+1)),M.S(r,h,r)),{c:L.tc(k,i),s:.1}))});
 /* lamps */
 D.lamps.forEach(l=>{bind(WHITE);draw(CYL,M.chain(M.T(l[0],0,l[1]),M.S(.04,.9,.04)),{c:[.17,.17,.2]});draw(BALL,M.chain(M.T(l[0],.98,l[1]),M.S(.1,.1,.1)),{c:night?[1,.86,.5]:[.9,.82,.6],e:night?1.3:.1});
  if(night){gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(GQ,M.chain(M.T(l[0]-2.1,.03,l[1]-2.1),M.S(4.2,1,4.2)),{m:4,a:.7,c:[1,.78,.42]});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}});
 bikeDrawAll();tapMarker();
 gl.depthMask(false);bind(WHITE);MARKS.forEach(m=>draw(GQ,M.chain(M.T(m.x,.014,m.z),M.RY(m.a),M.T(-.03,0,-.1),M.S(.06,1,.2)),{m:4,a:.55*(1-m.t/7)}));
 DUST.forEach(d=>{const k=d.t/.9,r=.12+k*.35;draw(GQ,M.chain(M.T(d.x-r,.05+k*.25,d.z-r),M.S(r*2,1,r*2)),{m:5,c:[.78,.74,.66],a:.5*(1-k)})});gl.depthMask(true);
 /* people */
 npcs.forEach(n=>bust(n.x,n.y,n.face||0,n.e,n.n,t,n.mv,hue(n.n)));sayDraw(t);
 YOFF=P.hy||0;if(P.ride&&LK.t<.6)drawBike(P.x,P.z,P.face+(P.skid?P.drift*Math.min(1,P.v/5):0),P.skid?0:P.wheel,P.bcol||[.93,.25,.45],(P.air?Math.sin(P.spin)*.45:0)+(P.skid?P.drift*.18*Math.min(1,P.v/5):0),0,P.dip);bustY=P.ride?.34-P.dip*.55:0;if(LK.t<.6)bust(P.x,P.z,P.face,P.e,'You',t,P.ride?0:P.moving,[.9,.3,.5],1.08);bustY=0;YOFF=0;
 if(FADE.length){OPQ=.07;gl.depthMask(false);FADE.forEach(p=>bld(p,1));gl.depthMask(true);OPQ=1}
 stringLights(t,L);if(L.T.scifi)sciFx(t,L);drawParts(t,L);
 if(P.tx!=null){gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(P.tx-.25,.02,P.tz-.25),M.S(.5,1,.5)),{m:4,a:.7,c:[1,1,1]});gl.depthMask(true)}
 gl.disable(gl.BLEND)}
const FQ=mesh([-.5,0,0,0,0,1,0,1,.5,0,0,0,0,1,1,1,.5,1,0,0,0,1,1,0,-.5,1,0,0,0,1,0,0],[0,1,2,0,2,3]);
const hex=h=>{h=(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255]};const mul3=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
/* ---- seasons, weather, per-town themes ---- */
const SEAS=['spring','summer','autumn','winter'],WX=['clear','rain','storm','snow','fog','wind'];
const SI={spring:'🌸',summer:'☀️',autumn:'🍂',winter:'❄️'},WI={clear:'🌤️',rain:'🌧️',storm:'⛈️',snow:'🌨️',fog:'🌫️',wind:'💨'};
const SCN=['town','bay','sov','shack','shackin','bikepark'],SCT={bikepark:'Bike Park',town:'Poker Town',bay:'Neon Bay',sov:'Sovereign City',shack:'The Swamp Shack',shackin:'Inside the Shack'};
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const THEME={
 town:{fog:[.74,.84,.95],sun:[.5,.7,.4],sunC:[1.08,.98,.86],amb:[.66,.72,.92],fd:.016,fly:1,dw:0,tint:[1.0,1.03,1.08]},
 bay:{fog:[.34,.16,.5],sun:[.2,.8,.3],sunC:[.9,.5,1.2],amb:[.62,.5,.9],fd:.04,night:1,neon:1,dw:1,tint:[.9,.9,1.1]},
 sov:{fog:[.08,.17,.32],sun:[.3,.8,.3],sunC:[.5,.85,1.15],amb:[.4,.55,.82],fd:.03,night:1,neon:1,scifi:1,gold:1,dw:0,tint:[.92,1.04,1.2]},
 bikepark:{fog:[1,.72,.52],sun:[.5,.5,.4],sunC:[1.25,.86,.5],amb:[.72,.62,.72],fd:.014,fly:1,gold:1,dw:0,tint:[1.06,1.02,.95]},
 shack:{fog:[.3,.46,.38],sun:[.4,.8,.3],sunC:[1,.86,.55],amb:[.52,.64,.56],fd:.022,fly:1,swamp:1,dw:4,tint:[.92,1.03,.94]},
 shackin:{fog:[.09,.055,.05],sun:[.3,.9,.5],sunC:[.95,.65,.38],amb:[.62,.5,.4],fd:.012,interior:1,dust:1,desert:1,dw:0,tint:[1.02,.92,.82]}};let season=1,wx=0,wxAuto=0,autoT=0,flashT=-9,nextFl=3;
const AUTO={spring:[0,0,1,1,5],summer:[0,0,0,2,5],autumn:[0,1,4,5,5],winter:[0,3,3,4,5]};
function lookCalc(t){
 const T=THEME[SC]||THEME.town,sea=T.interior?'summer':SEAS[season];
 if(wxAuto&&t>autoT){const a=AUTO[sea];wx=a[Math.floor(Math.random()*a.length)];autoT=t+30+Math.random()*30;updHud()}
 const w=T.interior?'clear':WX[wx];let fog=T.fog,sunC=T.sunC,amb=T.amb,sun=T.sun,fd=T.fd,dk=1;
 if(sea==='autumn'){sunC=mix(sunC,[1,.62,.28],.25);fog=mix(fog,[.9,.7,.5],.2)}
 if(sea==='winter'){fog=mix(fog,[.8,.86,.95],.45);amb=mix(amb,[.6,.67,.8],.3);sunC=mix(sunC,[.85,.9,1],.3)}
 if(sea==='spring')fog=mix(fog,[.86,.92,.92],.15);
 if(w==='rain'){dk=.78;fog=mix(fog,[.45,.5,.58],.55);fd*=1.8}
 if(w==='storm'){dk=.55;fog=mix(fog,[.24,.27,.36],.7);fd*=2.4}
 if(w==='snow'){dk=.93;fog=mix(fog,[.82,.86,.92],.6);fd*=2}
 if(w==='fog'){dk=.9;fog=mix(fog,[.76,.78,.82],.7);fd*=3.5}
 if(night&&!T.interior){fog=mix(fog,[.08,.1,.22],T.neon?.55:.74);sunC=T.neon?T.sunC.map(v=>v*.6):[.4,.48,.82];amb=T.neon?T.amb.map(v=>v*.9):[.62,.68,.92];sun=[.2,.8,.3];dk=Math.min(dk,.9)}
 else if(!T.interior){sunC=sunC.map(v=>v*dk);amb=amb.map(v=>v*(.5+dk*.5))}
 let fl=0;if(w==='storm'){if(t>nextFl){flashT=t;nextFl=t+4+Math.random()*7}const q=t-flashT;if(q<.4)fl=(Math.sin(q*45)>-.2?1:.3)*(1-q/.4)}
 if(fl){fog=mix(fog,[.85,.9,1],fl*.6);amb=mix(amb,[.95,1,1.15],fl*.7);sunC=mix(sunC,[.95,1,1.15],fl*.6)}
 const grass={spring:[.2,.4,.24],summer:[.16,.32,.22],autumn:[.3,.28,.12],winter:[.82,.86,.92]}[sea],gtS={spring:[1,1.18,1.02],summer:[1,1,1],autumn:[1.2,.98,.72],winter:[1.15,1.18,1.3]}[sea];
 let g=T.desert?(sea==='winter'?[.85,.84,.82]:[.62,.5,.3]):grass,gt=T.desert?(sea==='winter'?[1.15,1.15,1.2]:[1,1,1]):gtS;
 if(T.interior){g=[.03,.02,.03];gt=[1.08,.98,.9]}else if(night){g=mul3(g,.42);gt=T.neon?[.8,.85,1.25]:[.66,.72,.98]}else if(T.swamp){g=[.1,.2,.14];gt=night?[.4,.5,.6]:[.9,1.02,.94]}else if(w==='rain'||w==='storm')gt=mul3(gt,.8);
 const wet=(w==='rain'||w==='storm')?.6:(T.neon?.5:.05);
 const snowC=sea==='winter'?1:(w==='snow'?.5:0);
 const tn=night?[.8,.86,1.08]:mul3(mul3(T.tint,dk),1),tx=sea==='winter'&&!night?[tn[0]*.97,tn[1],tn[2]*1.06]:tn;
 const roofT=(rc,p)=>{let c=rc;if(SC==='town')c=mix(c,[.95,.45,.6],.25);else if(SC==='bay')c=mix(c,[.18,.12,.34],.6);else if(SC==='sov')c=mix(c,[.6,.72,.86],.75);else c=mix(c,[.45,.3,.2],.5);return mul3(c,night?.62:(p?.92:.8)*dk)};
 const wallT=wc=>{let c=wc;if(SC==='sov')c=mix(c,[.98,.9,.7],.35);else if(SC==='shackin')c=mix(c,[.72,.56,.38],.35);return night?mul3(c,.74):mul3(c,dk)};
 const tc=(k,i)=>{let c;if(sea==='spring')c=(i%3===0&&k!==0)?[.95,.62,.76]:(k%2?[.3,.58,.32]:[.25,.5,.3]);else if(sea==='summer')c=k%2?[.17,.43,.26]:[.13,.36,.22];else if(sea==='autumn')c=[[.86,.4,.1],[.82,.58,.1],[.62,.2,.1]][(i+k)%3];else c=k%2?[.88,.92,.95]:[.7,.78,.82];if(T.desert)c=mix(c,[.45,.45,.22],.5);return night?mul3(c,.28):mul3(c,Math.max(.7,dk))};
 return{fog,fd,sun,sunC,amb,g,gt,wet,snow:snowC,tx,tc,roof:roofT,wall:wallT,fe:night?(T.neon?.6:.5):(T.neon?.15:0),rs:T.scifi?1:T.gold?.9:(T.neon?.5:.22),sea,w,T,fl,dk,
  wind:(w==='wind'?4:w==='storm'?3:w==='rain'?1.3:1)};
}
const fr=x=>x-Math.floor(x),rnd=(i,k)=>fr(Math.sin(i*12.9898+k*78.233)*43758.5453);
function palm(x,z,i,sw,L){bind(WHITE);const h=1.35,ln=.18*Math.sin(i*2.3+1),tx=x+Math.sin(ln)*h*-1;
 draw(CYL,M.chain(M.T(x,0,z),M.RZ(ln),M.S(.07,h,.07)),{c:[.5,.36,.2]});
 for(let k=0;k<7;k++){const a=k/7*6.283+i;draw(CONE,M.chain(M.T(tx,h,z),M.RY(a),M.RZ(-1.2+sw*(k%2?1:-1)*5),M.S(.1,.8,.24)),{c:night?[.05,.16,.1]:(L.sea==='autumn'?[.5,.5,.18]:L.sea==='winter'?[.5,.62,.5]:[.15,.5,.22]),s:.1})}}
function cactus(x,z,i,L){bind(WHITE);const c=night?[.08,.2,.12]:[.22,.5,.28],h=.55+rnd(i,4)*.3;draw(CYL,M.chain(M.T(x,0,z),M.S(.09,h,.09)),{c,s:.1});draw(CYL,M.chain(M.T(x+.08,h*.45,z),M.RZ(-1.57),M.S(.06,.12,.06)),{c});draw(CYL,M.chain(M.T(x+.17,h*.4,z),M.S(.06,.28,.06)),{c});draw(CYL,M.chain(M.T(x-.08,h*.55,z),M.RZ(1.57),M.S(.06,.12,.06)),{c});draw(CYL,M.chain(M.T(x-.17,h*.52,z),M.S(.06,.22,.06)),{c})}
function drawParts(t,L){
 const R=11,qn=quality===1?.5:1,w=L.w,sea=L.sea,wd=(w==='wind'?2.4:w==='storm'?2:w==='rain'?.5:.15),bb=(x,y,z,sw,sh,c,a,m)=>draw(BQ,M.chain(M.T(x,y-sh/2,z),M.RY(yaw),M.S(sw,sh,1)),{m:m||5,c,a});
 gl.depthMask(false);
 if(!night&&!L.T.interior&&(w==='clear'||w==='wind'||w==='fog')){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);const gc=L.T.gold?[1,.85,.5]:L.T.dust?[1,.8,.5]:[1,.85,.7];for(let i=0;i<5;i++){const x=cx-8+i*4+Math.sin(t*.2+i)*1.2,a=.07+.035*Math.sin(t*.5+i*2);draw(BQ,M.chain(M.T(x,0,cz-5+i*.8),M.RY(yaw),M.RZ(.45),M.S(1.6,12,1)),{m:5,c:gc,a})}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
 if(!night&&(sea==='spring'||sea==='summer')&&(w==='clear'||w==='wind')&&!L.T.desert){for(let i=0;i<14;i++){const ph=t*(1.2+rnd(i,1)*.5)+i,x=cx+(rnd(i,2)-.5)*16+Math.sin(ph*.3)*2,z=cz+(rnd(i,4)-.5)*14+Math.cos(ph*.25)*2,y=.5+rnd(i,5)*.8+Math.sin(ph)*.12,fl=Math.abs(Math.sin(t*14+i*3));bb(x,y,z,.16*(.35+fl*.65),.1,[[1,.7,.2],[.4,.7,1],[1,.5,.8],[.9,.95,.5]][i%4],.95)}}
 if(w==='rain'||w==='storm'){const n=Math.round((w==='storm'?240:150)*qn);for(let i=0;i<n;i++){const y=7*(1-fr(t*1.55+rnd(i,3)));bb(cx+(rnd(i,1)-.5)*2*R+y*wd*.12,y,cz+(rnd(i,2)-.5)*2*R,.03,.5,[.78,.86,1],.5)}}
 if(w==='snow'||(sea==='winter'&&w!=='rain'&&w!=='storm'&&w!=='fog'&&Math.floor(t/1)>=0&&false)){const n=Math.round(190*qn);for(let i=0;i<n;i++){const y=6*(1-fr(t*.15+rnd(i,3)));bb(cx+(rnd(i,1)-.5)*2*R+Math.sin(t*.8+i)*.4+y*wd*.1,y,cz+(rnd(i,2)-.5)*2*R+Math.cos(t*.6+i*2)*.3,.07,.07,[1,1,1],.9)}}
 if(sea==='autumn'||sea==='spring'||w==='wind'){const n=Math.round((w==='wind'?70:34)*qn),au=sea==='autumn';for(let i=0;i<n;i++){const y=5*(1-fr(t*(w==='wind'?.3:.14)+rnd(i,3)));const ph=t*1.3+i;bb(cx+(rnd(i,1)-.5)*2*R+Math.sin(ph)*.5+(5-y)*wd*.25*(w==='wind'?1.5:.5),y,cz+(rnd(i,2)-.5)*2*R+Math.cos(ph*.8)*.4,.1,.06+.03*Math.abs(Math.sin(ph*2)),au||w==='wind'&&sea!=='spring'?[[.9,.4,.1],[.85,.6,.12],[.65,.22,.1]][i%3]:[1,.72,.82],.85)}}
 if(L.T.fly&&(night||L.T.fly)&&w!=='rain'&&w!=='storm'&&w!=='snow'&&sea!=='winter'||(sea==='summer'&&night&&w==='clear')){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);const n=Math.round(30*qn);for(let i=0;i<n;i++){const x=cx+(rnd(i,1)-.5)*18+Math.sin(t*.5+i)*.6,y=.3+rnd(i,2)*1.4+Math.sin(t*.9+i*3)*.2,z=cz+(rnd(i,5)-.5)*18+Math.cos(t*.4+i)*.6,a=Math.max(0,.5+.5*Math.sin(t*2+i*5));bb(x,y,z,.3,.3,[.85,1,.4],a*.28);bb(x,y,z,.08,.08,[1,1,.7],a)}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
 if(L.T.gold&&!night&&w!=='rain'&&w!=='storm'&&w!=='snow'){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);const n=Math.round(60*qn);for(let i=0;i<n;i++){const y=2.5*fr(t*.07+rnd(i,3));bb(cx+(rnd(i,1)-.5)*2*R+Math.sin(t*.4+i)*.5,y,cz+(rnd(i,2)-.5)*2*R,.06,.06,[1,.85,.4],.75*Math.sin(Math.PI*y/2.5))}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
 if(L.T.dust&&w!=='rain'&&w!=='storm'&&w!=='snow'){const n=Math.round((w==='wind'?60:36)*qn);for(let i=0;i<n;i++){const x=cx-R+fr(t*(.05+wd*.1)*1+rnd(i,1))*2*R,y=.1+rnd(i,2)*1.1+Math.sin(t+i)*.1,z=cz+(rnd(i,5)-.5)*2*R;bb(x,y,z,.22,.14,[.82,.66,.45],.22+(w==='wind'?.15:0))}}
 gl.depthMask(true)}
function updHud(){const s=document.getElementById('sb'),w=document.getElementById('wb'),tb=document.getElementById('tb');if(s)s.textContent=SI[SEAS[season]]+' '+SEAS[season][0].toUpperCase()+SEAS[season].slice(1);if(w)w.textContent=WI[WX[wx]]+' '+WX[wx]+(wxAuto?' · auto':'');if(tb)tb.textContent='📍 '+SCT[SC];document.title=SCT[SC]+' · 3D lab'}

/* ---- interiors ---- */
let INT=null,INTSAVE=null,NEAR=null;const RW=9,RD=7;
const IKIND=n=>/casino|grand|poker table|pearl|whale/i.test(n)?'casino':/tourn|arena|event|hall|track/i.test(n)?'hall':/shop|key|concierge/i.test(n)?'shop':/diner|bar|foosball|drum|guitar|arm/i.test(n)?'bar':'lounge';
const ISCN={town:{f1:[.58,.38,.26],f2:[.5,.32,.22],w:[.66,.32,.44],a:[1,.62,.72],b:[1,.8,.55]},bay:{f1:[.16,.14,.34],f2:[.12,.1,.28],w:[.2,.11,.38],a:[.2,.95,1],b:[1,.25,.75]},sov:{f1:[.13,.18,.26],f2:[.1,.14,.21],w:[.14,.22,.34],a:[.25,.92,1],b:[1,.82,.35]},shackin:{f1:[.52,.36,.22],f2:[.44,.3,.18],w:[.58,.42,.28],a:[1,.7,.3],b:[1,.55,.2]}};
function roomSolids(k){const s=[];const add=(x,z,w,d)=>s.push([x-w/2,z-d/2,w,d]);
 if(k==='casino'){add(2.6,3.6,1.9,1.9);add(6.4,3.6,1.9,1.9);add(4.5,5.4,1.9,1.1);for(let i=0;i<5;i++)add(1.6+i*1.45,.7,1,.7)}
 else if(k==='hall'){add(4.5,1,6.5,1.5);add(2.2,4,1.5,1.5);add(6.8,4,1.5,1.5)}
 else if(k==='shop'){add(4.5,.7,8,.8);add(4.5,3.4,3.4,.8)}
 else if(k==='bar'){add(4.5,1.5,6,.8);add(1.2,4.6,1.6,1.6);add(7.8,4.6,1.2,1.2)}
 else{add(7.6,.8,1.6,1);add(3,3.6,1.8,1);add(1.2,2.6,.9,2)}
 s.push([-1,-1,RW+2,1]);s.push([-1,-1,1,RD+2]);s.push([RW,-1,1,RD+2]);return s}
function goScene(sc){const q=new URLSearchParams(location.search);q.set('s',sc);location.search=q.toString()}
function enterRoom(p){if(INT)return;if(p.id==='toTown'||p.id==='bikepark'){if(EMB){PM({t:'goscene',sc:p.id==='toTown'?'town':'bikepark'});return}goScene(p.id==='toTown'?'town':'bikepark');return}if(EMB){if(window.__ent)return;window.__ent=1;fadeFx(()=>{PM({t:'act',id:p.id});setTimeout(()=>{window.__ent=0},900)});return}INTSAVE={x:P.x,z:P.z,solids,yaw,dist,pitch,ride:P.ride,p};const kind=IKIND(p.n);fadeFx(()=>{INT={p,kind,sc:ISCN[SC]||ISCN.town};solids=roomSolids(kind);P.ride=0;P.x=RW/2;P.z=RD-1.1;P.tx=null;P.tz=null;cx=P.x;cz=P.z;yaw=0;pitch=.95;dist=19;document.getElementById('eb').textContent='🚪 Leave';NEAR=null})}
function leaveRoom(){if(!INT)return;fadeFx(()=>{const s=INTSAVE;INT=null;solids=s.solids;P.x=s.x;P.z=s.z+.5;P.tx=null;cx=P.x;cz=P.z;pitch=s.pitch;dist=s.dist;P.ride=0;document.getElementById('eb').style.display='none'})}
function fadeFx(cb){const f=document.getElementById('fade');f.style.opacity=1;setTimeout(()=>{cb();setTimeout(()=>f.style.opacity=0,80)},320)}
function nearDoor(){if(INT)return null;let best=null,bd=1.6;D.poi.forEach(p=>{if(!EMB&&(p.sp||p.w<2.4||p.h<2||/road|trail|alley|outside|highway/i.test(p.n)))return;const dx=P.x-(p.x+p.w/2),dz=P.z-(p.y+p.h+.3),d=Math.hypot(dx*.7,dz);if(d<bd){bd=d;best=p}});return best}
function roomUpdate(){{const j=document.getElementById('jb');if(j)j.style.display=P.ride&&!INT?'block':'none';bkHud()}const eb=document.getElementById('eb');if(INT){eb.style.display='block';if(P.z>RD-.55&&Math.abs(P.x-RW/2)<1.2&&!INT.t0)leaveRoom();return}const n=nearDoor();if(n!==NEAR){NEAR=n;if(n){eb.textContent=(n.id==='worldmap'?'🗺️ ':EMB&&/road|trail|alley|gate|exit|highway|bayou/i.test(n.id+' '+n.n)?'➡️ ':'🚪 ')+(EMB?n.n:'Enter '+n.n);eb.style.display='block'}else eb.style.display='none'}}
function renderRoom(t,L){const I=INT,S=I.sc,k=I.kind;gl.clearColor(.05,.03,.06,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform3fv(U.uFogC,[.05,.03,.06]);gl.uniform1f(U.uFog,.012);gl.uniform3fv(U.uSun,[.3,.9,.5]);gl.uniform3fv(U.uSunC,mul3(S.b,.55));gl.uniform3fv(U.uAmb,mul3(mix(S.w,[1,.9,.8],.5),.62));
 bind(WHITE);const B=(x,y,z,w,h,d,c,o)=>draw(BOX,M.chain(M.T(x,y,z),M.S(w,h,d)),Object.assign({c},o||{})),Y=(x,y,z,r,h,c,o)=>draw(CYL,M.chain(M.T(x,y,z),M.S(r,h,r)),Object.assign({c},o||{})),O=(x,y,z,r,c,o)=>draw(BALL,M.chain(M.T(x,y,z),M.S(r,r,r)),Object.assign({c},o||{}));
 const glow=(x,y,z,s,c,a)=>{gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(x,y-s/2,z),M.RY(yaw),M.S(s,s,1)),{m:5,c,a});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)};
 const pool=(x,z,s,c,a)=>{gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(GQ,M.chain(M.T(x-s/2,.03,z-s/2),M.S(s,1,s)),{m:4,a,c});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)};
 // floor planks
 for(let i=0;i<14;i++)B(RW/2,-.05,.25+i*.5,RW+.2,.1,.5,i%2?S.f1:S.f2,{s:.15});
 // back + side walls
 B(RW/2,1.5,-.1,RW+.4,3,.2,S.w);B(RW/2,.35,.02,RW,.7,.06,mul3(S.w,.7));B(RW/2,2.98,-.08,RW+.4,.08,.3,mul3(S.w,1.3));
 B(-.1,.6,RD/2,.2,1.2,RD,S.w);B(RW+.1,.6,RD/2,.2,1.2,RD,S.w);B(-.1,1.24,RD/2,.3,.08,RD,mul3(S.w,1.3));B(RW+.1,1.24,RD/2,.3,.08,RD,mul3(S.w,1.3));
 // windows on back wall, glowing
 for(let i=0;i<3;i++){const x=1.8+i*2.7;B(x,1.7,.03,1.2,1.1,.08,mul3(S.b,.9),{e:.9});B(x,1.7,.05,1.3,.06,.1,[.2,.12,.1]);B(x,1.7,.05,.06,1.2,.1,[.2,.12,.1]);B(x,1.1,.06,1.4,.08,.14,[.25,.15,.12]);glow(x,1.7,.3,2.2,S.b,.18+.05*Math.sin(t*1.3+i))}
 // door mat + doorway
 B(RW/2,.02,RD-.15,1.9,.04,.7,mul3(S.a,.6),{e:.15});B(RW/2-1.15,.7,RD+.02,.12,1.4,.12,[.3,.2,.15]);B(RW/2+1.15,.7,RD+.02,.12,1.4,.12,[.3,.2,.15]);
 if(k==='casino'){
  [[2.6,3.6],[6.4,3.6],[4.5,5.4]].forEach(([x,z],i)=>{const r=.95-(i===2?.1:0);Y(x,0,z,r*.2,.62,[.2,.12,.1]);Y(x,.6,z,r,.14,[.35,.2,.12],{s:.4});Y(x,.7,z,r*.86,.04,[.05,.45,.28],{s:.1});for(let c=0;c<5;c++)B(x-.5+c*.25,.74,z-.1,.2,.012,.3,[.98,.97,.92],{s:.3});for(let q=0;q<6;q++){const a=q*1.05+i;Y(x+Math.cos(a)*(r+.45),0,z+Math.sin(a)*(r+.45),.22,.4,mul3(S.a,.7),{s:.2});O(x+Math.cos(a)*(r+.45),.46,z+Math.sin(a)*(r+.45),.24,[.8,.15,.25],{s:.3})}
   for(let c=0;c<3;c++)Y(x+.35+c*.15,.72,z+.4,.07,.05+c*.04,[[.9,.2,.2],[.2,.5,.95],[.95,.8,.2]][c],{s:.4});pool(x,z,3.4,S.b,.22);O(x,2.2+Math.sin(t*1.2+i)*.04,z,.12,S.b,{e:1.2});glow(x,2.2,z,1.4,S.b,.35)});
  for(let i=0;i<5;i++){const x=1.6+i*1.45;B(x,.75,.7,.8,1.5,.6,[.22,.1,.3],{s:.3});const h=(t*.2+i*.2)%1,col=[Math.abs(Math.sin(h*6.28)),Math.abs(Math.sin(h*6.28+2.1)),Math.abs(Math.sin(h*6.28+4.2))];B(x,1.0,1.02,.62,.5,.04,col,{e:1.1});B(x,1.5,.9,.8,.2,.4,S.a,{e:.8});glow(x,1.2,1.3,1.6,col,.22)}}
 else if(k==='hall'){B(4.5,.25,1,6.8,.5,1.8,[.4,.2,.14],{s:.3});B(1.3,1.6,1,.9,2.6,1.7,[.65,.1,.18]);B(7.7,1.6,1,.9,2.6,1.7,[.65,.1,.18]);B(4.5,2.3,.4,3.6,.9,.1,S.a,{e:.5});[[2.2,4],[6.8,4],[4.5,4.6]].forEach(([x,z],i)=>{Y(x,0,z,.15,.6,[.25,.15,.1]);Y(x,.6,z,.8,.08,[.45,.28,.18],{s:.3});for(let q=0;q<4;q++)O(x+Math.cos(q*1.57)*1.05,.35,z+Math.sin(q*1.57)*1.05,.22,[.3,.4,.7])});Y(4.5,.5,1.2,.18,.5,S.a,{s:.8});O(4.5,1.15,1.2,.26,S.a,{s:.9,e:.4});pool(4.5,2.2,5,S.a,.25);for(let i=0;i<9;i++)glow(.8+i*.9,2.6,.5,.35,S.b,.8)}
 else if(k==='shop'){for(let r=0;r<3;r++){B(4.5,.5+r*.7,.5,8,.08,.5,[.35,.22,.14]);for(let i=0;i<9;i++){const h=rnd(i+r*9,1);B(.9+i*.85,.65+r*.7,.5,.5,.35+.1*h,.35,[[.9,.3,.3],[.3,.7,.9],[.95,.8,.25],[.55,.85,.4],[.8,.45,.9]][(i+r)%5],{s:.4})}}B(4.5,.45,3.4,3.4,.9,.8,[.4,.24,.16]);B(4.5,.95,3.4,3.5,.08,.9,mul3(S.a,.8),{s:.6});B(3.4,1.12,3.4,.4,.3,.3,[.85,.8,.7],{s:.5});O(5.3,1.1,3.4,.16,S.a,{s:.9,e:.4});for(let i=0;i<3;i++){Y(1+i*.55,0,5.8,.25,.55,[.4,.25,.15]);}pool(4.5,3.4,5,S.b,.2)}
 else if(k==='bar'){B(4.5,.5,1.5,6,1,.8,[.35,.2,.12],{s:.4});B(4.5,1.02,1.5,6.2,.1,.95,mul3(S.a,.7),{s:.7});for(let i=0;i<5;i++){Y(1.9+i*1.2,0,2.3,.2,.55,[.3,.3,.35],{s:.5});O(1.9+i*1.2,.62,2.3,.2,[.8,.2,.25])}for(let i=0;i<7;i++){B(1.5+i*.9,1.75,.15,.12,.5,.12,[.4,.8,.5],{e:.4});}B(1.2,.8,4.6,1.6,.25,1.6,[.12,.4,.25],{s:.2});B(7.8,.7,4.6,1.1,1.4,.7,[.18,.1,.28],{s:.4});const jc=Math.abs(Math.sin(t));B(7.8,.9,4.96,.8,.7,.04,[jc,.5,1-jc],{e:1});glow(7.8,1,5.3,2,[.6,.3,1],.25);pool(4.5,3.5,6,S.b,.22)}
 else{B(7.6,.9,.8,1.6,1.8,1,[.2,.14,.12]);B(7.6,.5,1.32,1.1,.7,.1,[.06,.04,.04]);const fl=.85+.15*Math.sin(t*9)+.1*Math.sin(t*13);O(7.6,.55,1.34,.28*fl,[1,.55,.1],{e:1.2});O(7.4,.5,1.34,.2,[1,.8,.2],{e:1.4});glow(7.6,.6,1.6,2.4,[1,.6,.2],.4*fl);pool(7,2.6,5,[1,.55,.2],.28*fl);B(3,.3,3.6,1.8,.4,1,[.4,.25,.2]);B(3,.2,3.1,2.3,.5,.7,mul3(S.a,.55));B(3,.75,2.9,2.3,.5,.2,mul3(S.a,.55));B(1.2,1.1,2.6,.9,2.2,2,[.28,.18,.12]);for(let i=0;i<8;i++)B(1.05,.45+(i%4)*.5,1.9+Math.floor(i/4)*.9,.3,.4,.5,[[.9,.3,.3],[.3,.6,.9],[.95,.8,.3],[.6,.8,.4]][i%4]);Y(5.5,0,4.2,.3,.35,[.5,.3,.2]);draw(CONE,M.chain(M.T(5.5,.3,4.2),M.S(.4,1.1,.4)),{c:[.2,.55,.28]})}
 // dust motes in the light
 gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);for(let i=0;i<40;i++){const y=.3+fr(t*.05+rnd(i,3))*2.6;draw(BQ,M.chain(M.T(rnd(i,1)*RW+Math.sin(t*.3+i)*.3,y,rnd(i,2)*RD),M.RY(yaw),M.S(.05,.05,1)),{m:5,c:mul3(S.b,1),a:.6*Math.sin(Math.PI*(y-.3)/2.6)})}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
 // a few patrons
 const pa=[[3.2,4.7,'Maya'],[6.7,5.2,'Rex'],[2,2.2,'Lo']];if(k!=='lounge')pa.forEach((q,i)=>bust(q[0],q[1],(i-1)*.6,['😎','🤠','🙂'][i],q[2],t,0,hue(q[2])));
 bust(P.x,P.z,P.face,P.e,'You',t,P.moving,[.9,.3,.5],1.08);
 gl.disable(gl.BLEND)}
/* ---- art: sky shadows + string lights + ink ---- */
function ink(me,model){bind(WHITE);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);draw(me,model,{c:[.1,.06,.14],e:.7});gl.disable(gl.CULL_FACE)}
function cloudShadows(t,L){if(L.T.interior)return;if(night||L.w==='storm'||L.w==='fog')return;gl.depthMask(false);bind(WHITE);for(let i=0;i<6;i++){const x=((i*9.3+t*(.5+L.wind*.15))%(D.w+20))-10,z=(i*5.7+3)%D.h;draw(GQ,M.chain(M.T(x-4,.02,z-3),M.S(8,1,6)),{m:4,a:.17})}gl.depthMask(true)}
function stringLights(t,L){const on=night||L.dk<.8||L.T.neon;const ls=D.lamps;for(let i=0;i<ls.length;i++)for(let j=i+1;j<ls.length;j++){const a=ls[i],b=ls[j];if(Math.abs(a[1]-b[1])<.1&&Math.abs(a[0]-b[0])>2&&Math.abs(a[0]-b[0])<5){for(let k=0;k<=10;k++){const u=k/10,x=a[0]+(b[0]-a[0])*u,y=1.5-Math.sin(Math.PI*u)*.35;bind(WHITE);draw(BALL,M.chain(M.T(x,y,a[1]),M.S(.045,.045,.045)),{c:[[1,.5,.6],[1,.85,.4],[.5,.9,1],[.7,.6,1]][k%4],e:on?1.6:.35});if(on){gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(x,y-.14,a[1]),M.RY(yaw),M.S(.28,.28,1)),{m:5,c:[[1,.5,.6],[1,.85,.4],[.5,.9,1],[.7,.6,1]][k%4],a:.55});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}}}}}

function pylon(x,z,i,t){bind(WHITE);draw(CYL,M.chain(M.T(x,0,z),M.S(.07,1.7,.07)),{c:[.5,.58,.7],s:.9});draw(CYL,M.chain(M.T(x,.25,z),M.S(.16,.06,.16)),{c:[.2,.95,1],e:1.6});const h=.9+.5*Math.sin(t*1.5+i);draw(BALL,M.chain(M.T(x,1.75+Math.sin(t*1.2+i)*.05,z),M.S(.14,.14,.14)),{c:[1,.82,.35],e:1.6});gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(x,1.45,z),M.RY(yaw),M.S(.9,.9,1)),{m:5,c:[1,.8,.35],a:.3});draw(BQ,M.chain(M.T(x,0,z),M.RY(yaw),M.S(.2,1.8,1)),{m:5,c:[.3,.9,1],a:.25});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}
function sciFx(t,L){gl.depthMask(false);bind(WHITE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
 for(let i=0;i<14;i++){const z=((i*2.7+t*3.2)%(D.h+4))-2;draw(GQ,M.chain(M.T(D.w/2-.07+(i%3-1)*.55,.03,z),M.S(.14,1,1.2)),{m:4,c:i%2?[.3,.9,1]:[1,.8,.35],a:.55})}
 D.poi.forEach((p,k)=>{if(p.sp||p.w<2.4||p.h<2)return;const cxp=p.x+p.w/2,czp=p.y+p.h/2,hh=Math.min(1.7,(p.tex?p.tex.h:3)*.45)+1.2+Math.sin(t*.8+k)*.12;for(let q=0;q<18;q++){const a=q/18*6.283+t*.6*(k%2?1:-1);draw(BQ,M.chain(M.T(cxp+Math.cos(a)*(p.w*.32),hh-.04,czp+Math.sin(a)*(p.h*.28)),M.RY(yaw),M.S(.1,.1,1)),{m:5,c:q%3?[.3,.95,1]:[1,.8,.35],a:.9})}draw(BQ,M.chain(M.T(cxp,hh+.02,czp),M.RY(yaw),M.S(1.3,.38,1)),{m:5,c:[.3,.9,1],a:.13})});
 for(let i=0;i<5;i++){const a=t*.35+i*1.26,x=cx+Math.cos(a)*(5+i),z=cz+Math.sin(a*1.3)*(4+i*.6),y=2.2+Math.sin(t+i)*.25;draw(BQ,M.chain(M.T(x,y-.15,z),M.RY(yaw),M.S(.45,.15,1)),{m:5,c:[.9,.95,1],a:.95});draw(BQ,M.chain(M.T(x,y-.25,z),M.RY(yaw),M.S(1.2,1.2,1)),{m:5,c:[.3,.9,1],a:.28});draw(BQ,M.chain(M.T(x,y-1.2,z),M.RY(yaw),M.S(.5,1.2,1)),{m:5,c:[.3,.9,1],a:.1})}
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}
/* ---- secret places to explore ---- */
const SPOTS={
 town:[{k:'well',t:'well',n:'Wishing Well',x:14.5,z:3,m:'You toss a chip in the well. Something far below plays a tiny trumpet.'},{k:'mush',t:'mush',n:'Mushroom Ring',x:2.6,z:6.6,m:'A fairy ring. The dealer here is a very small frog.'},{k:'crys',t:'crys',n:'Humming Crystal',x:16.5,z:15.5,m:'It hums the Poker Pound theme. Slightly flat.'},{k:'fire',t:'fire',n:'Hobo Campfire',x:12.8,z:10.2,m:'Someone left beans, a dice set and a note: back in 5 (years).'}],
 bay:[{k:'lant',t:'lant',n:'Lost Lantern',x:15,z:10.5,m:'A lantern bobbing on nothing. It is waiting for a better hand.'},{k:'bott',t:'bott',n:'Message in a Bottle',x:3,z:20,m:'“If you find this, I was bluffing the whole time.”'},{k:'crys',t:'crys',n:'Tide Crystal',x:14,z:21,m:'It pulses with the tide. And with the bass from the casino.'}],
 sov:[{k:'crys',t:'crys',n:'Prism Core',x:14,z:13,m:'A spare piece of the city’s heart. Do not tell the mayor.'},{k:'lant',t:'lant',n:'Gold Drone Nest',x:3,z:13.5,m:'Tiny drones sleeping on stacks of chips. Do not wake them.'},{k:'well',t:'well',n:'Wishing Terminal',x:9,z:12.5,m:'Insert coin. Receive existential dread, and a coupon.'}],
 shackin:[{k:'bott',t:'bott',n:'Loose Floorboard',x:2,z:6.5,m:'Underneath: a 1987 poker chip and half a sandwich.'},{k:'lant',t:'lant',n:'Dusty Lantern',x:14,z:4.8,m:'It flickers when Pete loses at foosball. Often.'}]};
let SP=[],NSP=null;const FOUND=new Set((()=>{try{return JSON.parse(localStorage.getItem('pp3d_found')||'[]')}catch(e){return[]}})());
function spInit(){SP=(SPOTS[SC]||[]).map(s=>{let x=s.x,z=s.z;if(blocked(x,z)){let ok=0;for(let r=.5;r<5&&!ok;r+=.5)for(let a=0;a<12&&!ok;a++){const nx=s.x+Math.cos(a/12*6.283)*r,nz=s.z+Math.sin(a/12*6.283)*r;if(!blocked(nx,nz)){x=nx;z=nz;ok=1}}}return Object.assign({},s,{x,z,id:SC+':'+s.k+(s.n.length)})});SP.forEach(s=>{solids.push([s.x-.2,s.z-.2,.4,.4])})}
function nearSpot(){let b=null,bd=1.2;SP.forEach(s=>{if(FOUND.has(s.id))return;const d=Math.hypot(P.x-s.x,P.z-s.z);if(d<bd){bd=d;b=s}});return b}
function findSpot(s){FOUND.add(s.id);s.t0=performance.now()/1000;try{localStorage.setItem('pp3d_found',JSON.stringify([...FOUND]))}catch(e){}const n=SP.filter(q=>FOUND.has(q.id)).length;labToast('✨ '+s.n+' · '+s.m+'  ('+n+'/'+SP.length+' found here)');PM({t:'found',id:s.id,n:s.n,m:s.m,got:n,of:SP.length});NSP=null;NEAR=undefined;document.getElementById('eb').style.display='none';try{blip&&blip()}catch(e){}}
function labToast(m){let d=document.getElementById('lt');if(!d){d=document.createElement('div');d.id='lt';d.style.cssText='position:fixed;left:50%;top:calc(120px + env(safe-area-inset-top));transform:translateX(-50%);max-width:86%;background:#1a1020ee;color:#f5ebd0;border:1px solid #ffd77a66;border-radius:14px;padding:10px 14px;font:600 13px system-ui;z-index:7;text-align:center;opacity:0;transition:opacity .3s;pointer-events:none';document.body.appendChild(d)}d.textContent=m;d.style.opacity=1;clearTimeout(d._t);d._t=setTimeout(()=>d.style.opacity=0,5200)}
{const _ru=roomUpdate;roomUpdate=function(){if(!INT){const s=nearSpot(),eb=document.getElementById('eb');if(s){NSP=s;eb.textContent='✨ Look at the '+s.n;eb.style.display='block';return}if(NSP){NSP=null;NEAR=undefined}}_ru()}}
function spDraw(t,L){bind(WHITE);SP.forEach((s,i)=>{const f=FOUND.has(s.id),x=s.x,z=s.z,gl_=f?.35:1;
 gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);const pulse=.22+.1*Math.sin(t*2+i);if(!f&&!L.T.interior){draw(BQ,M.chain(M.T(x,0,z),M.RY(yaw),M.S(.55,7,1)),{m:5,c:[1,.85,.4],a:pulse});draw(BQ,M.chain(M.T(x,.2,z),M.RY(yaw),M.S(1.6,1.6,1)),{m:5,c:[1,.85,.5],a:.35})}
 draw(GQ,M.chain(M.T(x-.9,.03,z-.9),M.S(1.8,1,1.8)),{m:4,c:f?[.5,.7,1]:[1,.8,.4],a:.35*gl_});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
 const T=s.t;
 if(T==='well'){draw(CYL,M.chain(M.T(x,0,z),M.S(.4,.38,.4)),{c:[.5,.5,.55],s:.2});draw(CYL,M.chain(M.T(x,.36,z),M.S(.3,.03,.3)),{c:[.15,.35,.8],e:.6});[-1,1].forEach(q=>draw(CYL,M.chain(M.T(x+q*.35,0,z),M.S(.04,.9,.04)),{c:[.4,.28,.18]}));draw(PYR,M.chain(M.T(x,.95,z),M.S(.5,.3,.45)),{c:[.75,.25,.25]})}
 else if(T==='mush'){for(let k=0;k<7;k++){const a=k/7*6.283,r=.55,mx=x+Math.cos(a)*r,mz=z+Math.sin(a)*r;draw(CYL,M.chain(M.T(mx,0,mz),M.S(.05,.2,.05)),{c:[.95,.92,.85]});draw(BALL,M.chain(M.T(mx,.22,mz),M.S(.14,.09,.14)),{c:k%2?[.9,.2,.25]:[.8,.4,.9],e:.25})}}
 else if(T==='crys'){const h=.7+.05*Math.sin(t*1.5+i);draw(BALL,M.chain(M.T(x,.55+Math.sin(t*1.2+i)*.06,z),M.RY(t*.8),M.S(.18,.4,.18)),{c:L.T.scifi?[.3,.95,1]:[.6,.4,1],e:1.2,s:.9});draw(CYL,M.chain(M.T(x,0,z),M.S(.25,.12,.25)),{c:[.4,.4,.45]})}
 else if(T==='fire'){for(let k=0;k<4;k++)draw(CYL,M.chain(M.T(x,.06,z),M.RY(k*.8),M.RZ(1.3),M.S(.05,.5,.05)),{c:[.35,.22,.12]});const fl=.8+.25*Math.sin(t*10+i)+.1*Math.sin(t*17);draw(CONE,M.chain(M.T(x,.08,z),M.S(.17*fl,.5*fl,.17*fl)),{c:[1,.5,.1],e:1.4});draw(CONE,M.chain(M.T(x,.08,z),M.S(.1*fl,.32*fl,.1*fl)),{c:[1,.9,.4],e:1.6})}
 else if(T==='lant'){draw(CYL,M.chain(M.T(x,0,z),M.S(.03,1.1,.03)),{c:[.3,.3,.35]});draw(BALL,M.chain(M.T(x,1.15+Math.sin(t*1.4+i)*.05,z),M.S(.14,.17,.14)),{c:[1,.8,.4],e:1.7})}
 else if(T==='bott'){draw(CYL,M.chain(M.T(x,.05,z),M.RZ(1.2),M.S(.07,.35,.07)),{c:[.4,.8,.7],s:.9,e:.2});draw(CYL,M.chain(M.T(x+.3,.05,z),M.RZ(1.2),M.S(.03,.1,.03)),{c:[.6,.4,.2]})}
 const k=s.t0?t-s.t0:9;if(k<2.2){gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);for(let q=0;q<26;q++){const a=q/26*6.283+q,r=k*(1.2+rnd(q,1)*1.6),y=.3+k*1.6*rnd(q,2)-k*k*.4;draw(BQ,M.chain(M.T(x+Math.cos(a)*r,y,z+Math.sin(a)*r),M.RY(yaw),M.S(.09,.09,1)),{m:5,c:q%2?[1,.85,.4]:[.5,.9,1],a:Math.max(0,1-k/2.2)})}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}})}
/* ---- look around: first-person, stars, future towns ---- */
const SUITS={spade:{p:[[0,-1],[.8,0],[.55,.55],[0,.3],[-.55,.55],[-.8,0],[0,1],[-.3,1.1],[.3,1.1]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[3,6],[6,7],[6,8]]},heart:{p:[[0,.7],[.8,-.3],[.5,-.85],[0,-.4],[-.5,-.85],[-.8,-.3]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]},diamond:{p:[[0,-1],[.7,0],[0,1],[-.7,0]],l:[[0,1],[1,2],[2,3],[3,0]]},club:{p:[[0,-.9],[.5,-.3],[.9,.2],[.4,.6],[0,.2],[-.4,.6],[-.9,.2],[-.5,-.3],[0,1.05]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0],[4,8]]}};
const LKT=[
 {id:'sky:gambler',k:'spade',u:.1,v:.2,n:'The Gambler',m:'The Gambler never folds. The stars checked. Still no folding.',c:1},
 {id:'sky:lady',k:'heart',u:.35,v:.24,n:'Lady Luck',m:'Lady Luck winks twice a night. You caught one.',c:1},
 {id:'sky:blind',k:'diamond',u:.6,v:.17,n:'The Big Blind',m:'Posting a billion light-years of blind. Nobody calls.',c:1},
 {id:'sky:rounder',k:'club',u:.85,v:.23,n:'The Rounder',m:'A veteran of a thousand all-ins. One sleeve full of aces.',c:1},
 {id:'sky:port',kind:'port',u:.2,v:.44,n:'Lantern Port',m:'FUTURE TOWN · Lantern Port. Dockside tables, smugglers and one very rude seagull. Opening soon.'},
 {id:'sky:fair',kind:'fair',u:.47,v:.43,n:'Midway Fair',m:'FUTURE TOWN · Midway Fair. A ferris wheel with a high-stakes cabin at the top. Opening soon.'},
 {id:'sky:station',kind:'station',u:.76,v:.31,n:'Starlight Station',m:'FUTURE TOWN · Starlight Station. Zero-gravity poker. The chips float, so does your stack. Opening soon.'}];
const LK={on:0,t:0,el:.15,dw:0,tg:null,tex:null,key:'',ss:null};
function skyCanvas(nt,aur){const W2=2048,H2=1024,c=document.createElement('canvas');c.width=W2;c.height=H2;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,H2);
 if(nt){g.addColorStop(0,'#03051a');g.addColorStop(.3,'#0b1238');g.addColorStop(.48,'#34285e');g.addColorStop(.5,'#1d1838');g.addColorStop(.52,'#0a0a18');g.addColorStop(1,'#07070f')}else{g.addColorStop(0,'#2468cc');g.addColorStop(.3,'#68aeee');g.addColorStop(.48,'#ffdcae');g.addColorStop(.5,'#8b7a66');g.addColorStop(1,'#4a4038')}
 x.fillStyle=g;x.fillRect(0,0,W2,H2);let sd=11;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 if(nt){for(let i=0;i<9000;i++){const u=r(),v=.3+.1*Math.sin(u*9.4+1)+(r()+r()+r()-1.5)*.07;if(v<.05||v>.49)continue;x.fillStyle='rgba(190,200,255,'+(.03+r()*.05)+')';x.beginPath();x.arc(u*W2,v*H2,1+r()*2.6,0,7);x.fill()}
  for(let i=0;i<2000;i++){const u=r(),v=.04+r()*.45,s=.4+r()*r()*1.5;x.fillStyle=['#ffffff','#cfe0ff','#ffe8c0','#ffd0d0'][i%4];x.globalAlpha=.4+r()*.6;x.beginPath();x.arc(u*W2,v*H2,s,0,7);x.fill();if(s>1.2){x.globalAlpha=.1;x.beginPath();x.arc(u*W2,v*H2,s*2.4,0,7);x.fill()}}x.globalAlpha=1;
  if(aur){for(let k=0;k<5;k++){const u0=.15+k*.17,gg=x.createLinearGradient(0,.12*H2,0,.42*H2);gg.addColorStop(0,'rgba(80,255,170,0)');gg.addColorStop(.5,'rgba(80,255,170,.22)');gg.addColorStop(1,'rgba(120,120,255,0)');x.fillStyle=gg;x.beginPath();x.moveTo(u0*W2,.42*H2);for(let q=0;q<=40;q++){const u=u0+q/40*.22;x.lineTo(u*W2,(.2+.04*Math.sin(q*.5+k))*H2)}for(let q=40;q>=0;q--){const u=u0+q/40*.22;x.lineTo(u*W2,.42*H2)}x.fill()}}
  const ph=(((Date.now()/864e5)-10957.28)/29.53)%1,mx=W2*.62,my=H2*.1,R=54;x.fillStyle='#fff6dc';x.shadowColor='#fff6dc';x.shadowBlur=60;x.beginPath();x.arc(mx,my,R,0,7);x.fill();x.shadowBlur=0;const k=Math.cos(ph*6.283);x.fillStyle='#0c1238';x.beginPath();x.ellipse(mx+(ph<.5?-1:1)*0,my,R*Math.abs(k),R*1.02,0,ph<.5?-Math.PI/2:Math.PI/2,ph<.5?Math.PI/2:-Math.PI/2);if(Math.abs(k)>.05&&ph>.04&&ph<.96)x.fill();x.globalAlpha=.12;x.fillStyle='#8a8aa8';[[-18,-10,14],[16,12,10],[-8,22,8]].forEach(q=>{x.beginPath();x.arc(mx+q[0],my+q[1],q[2],0,7);x.fill()});x.globalAlpha=1}
 else{x.fillStyle='#fffbe0';x.shadowColor='#fff4c0';x.shadowBlur=120;x.beginPath();x.arc(W2*.3,H2*.16,60,0,7);x.fill();x.shadowBlur=0;for(let i=0;i<36;i++){const u=r(),v=.08+r()*.34,w=60+r()*150;x.fillStyle='rgba(255,255,255,'+(.25+r()*.35)+')';for(let q=0;q<6;q++){x.beginPath();x.ellipse(u*W2+q*w*.2,v*H2+Math.sin(q+i)*8,w*.3,w*.1,0,0,7);x.fill()}}}
 LKT.forEach(T=>{const f=FOUND.has(T.id),X=T.u*W2,Y=T.v*H2;
  if(T.c){if(!nt)return;const S=SUITS[T.k],sx=70,sy=96;x.strokeStyle=f?'rgba(255,215,110,.9)':'rgba(160,185,255,.28)';x.lineWidth=f?3:1.5;S.l.forEach(l=>{x.beginPath();x.moveTo(X+S.p[l[0]][0]*sx,Y+S.p[l[0]][1]*sy);x.lineTo(X+S.p[l[1]][0]*sx,Y+S.p[l[1]][1]*sy);x.stroke()});S.p.forEach(p=>{x.fillStyle=f?'#ffe08a':'#dfe8ff';x.shadowColor=f?'#ffd36a':'#9ab';x.shadowBlur=f?22:8;x.beginPath();x.arc(X+p[0]*sx,Y+p[1]*sy,f?6:4,0,7);x.fill()});x.shadowBlur=0;if(f){x.font='700 34px system-ui,sans-serif';x.textAlign='center';x.fillStyle='#ffe9a8';x.fillText(T.n,X,Y+sy+52)}return}
  const a=nt?.95:.38,col=nt?['#46f0ff','#ff5ad2']:['#fff','#ffd0f0'],H0=H2*.5-3;x.save();x.globalAlpha=a;x.shadowColor=col[0];x.shadowBlur=nt?26:8;x.strokeStyle=col[0];x.fillStyle=nt?'rgba(10,20,50,.85)':'rgba(255,255,255,.35)';x.lineWidth=3;
  if(T.kind==='port'){for(let i=0;i<9;i++){const bw=34+(i*37)%24,bh=50+((i*53)%70),bx=X-170+i*40;x.fillRect(bx,H0-bh,bw,bh);x.strokeRect(bx,H0-bh,bw,bh)}x.beginPath();x.moveTo(X+215,H0);x.lineTo(X+215,H0-150);x.stroke();x.beginPath();x.moveTo(X+215,H0-150);x.lineTo(X+290,H0-110);x.stroke();x.fillStyle=col[1];x.shadowColor=col[1];x.beginPath();x.arc(X+215,H0-160,8,0,7);x.fill()}
  else if(T.kind==='fair'){x.beginPath();x.arc(X,H0-130,120,0,7);x.stroke();for(let i=0;i<8;i++){const q=i/8*6.283;x.beginPath();x.moveTo(X,H0-130);x.lineTo(X+Math.cos(q)*120,H0-130+Math.sin(q)*120);x.stroke();x.fillStyle=col[1];x.beginPath();x.arc(X+Math.cos(q)*120,H0-130+Math.sin(q)*120,8,0,7);x.fill()}x.beginPath();x.moveTo(X-60,H0);x.lineTo(X,H0-130);x.lineTo(X+60,H0);x.stroke();for(let i=0;i<3;i++){x.fillStyle='rgba(10,20,50,.85)';x.beginPath();x.moveTo(X+150+i*50,H0);x.lineTo(X+175+i*50,H0-60);x.lineTo(X+200+i*50,H0);x.fill();x.stroke()}}
  else{x.beginPath();x.moveTo(X-110,H0);x.lineTo(X-80,H0-14);x.lineTo(X+80,H0-14);x.lineTo(X+110,H0);x.closePath();x.fill();x.stroke();x.beginPath();x.ellipse(X,H0-34,60,22,0,0,7);x.fill();x.stroke();x.fillStyle=col[1];x.shadowColor=col[1];for(let i=-3;i<=3;i++){x.beginPath();x.arc(X+i*14,H0-34,3,0,7);x.fill()}x.globalAlpha=a*.25;x.fillStyle=col[0];x.fillRect(X-4,H0-14,8,40)}
  x.restore();x.save();x.font='700 28px system-ui,sans-serif';x.textAlign='center';x.fillStyle=nt?'#bff':'#fff';x.globalAlpha=a;x.shadowColor='#0008';x.shadowBlur=6;x.fillText(T.n.toUpperCase()+(f?'':'  ·  SOON'),X,H0-(T.kind==='station'?70:(T.kind==='fair'?290:210)));x.restore()});
 return c}
function lkSky(){const nt=night?1:0,aur=season===3?1:0,key=nt+'|'+aur+'|'+LKT.filter(T=>FOUND.has(T.id)).length;if(LK.key===key&&LK.tex)return LK.tex;if(LK.tex)gl.deleteTexture(LK.tex);const c=skyCanvas(nt,aur);LK.tex=texCanvas(c);LK.key=key;return LK.tex}
function lkDir(){return[-Math.sin(yaw)*Math.cos(LK.el),Math.sin(LK.el),-Math.cos(yaw)*Math.cos(LK.el)]}
function lkUpdate(dt){if(!LK.on){LK.dw=0;LK.tg=null;rtSet(0);return}const d=lkDir();let best=null,bd=.9926;LKT.forEach(T=>{if(T.c&&!night)return;if(FOUND.has(T.id))return;const p=T.u*6.283,th=T.v*3.14159,tv=[Math.sin(th)*Math.cos(p),Math.cos(th),Math.sin(th)*Math.sin(p)],dt_=d[0]*tv[0]+d[1]*tv[1]+d[2]*tv[2];if(dt_>bd){bd=dt_;best=T}});
 if(best&&best===LK.tg)LK.dw+=dt;else{LK.tg=best;LK.dw=Math.max(0,LK.dw-dt*2)}rtSet(best?Math.min(1,LK.dw/1.6):0,!!best);
 if(best&&LK.dw>1.6){FOUND.add(best.id);try{localStorage.setItem('pp3d_found',JSON.stringify([...FOUND]))}catch(e){}labToast('✨ '+best.m);PM({t:'found',id:best.id,n:best.n,m:best.m});LK.dw=0;LK.tg=null;LK.key=''}}
function rtSet(p,on){let r=document.getElementById('rt');if(!r){r=document.createElement('div');r.id='rt';r.style.cssText='position:fixed;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;pointer-events:none;z-index:4;display:none;border:2px solid #fff9;box-shadow:0 0 12px #0008';document.body.appendChild(r)}r.style.display=LK.on?'block':'none';r.style.background=p>0?'conic-gradient(#ffd36a '+(p*360)+'deg,transparent 0)':'transparent';r.style.borderColor=on?'#ffd36a':'#fff9';r.style.transform=on?'scale(1.2)':'scale(1)'}
function lkSkyDraw(){if(LK.t<.02)return;gl.disable(gl.DEPTH_TEST);const fa=U.uFog;gl.uniform1f(U.uFog,0);gl.uniform3fv(U.uAmb,[0,0,0]);gl.uniform3fv(U.uSunC,[0,0,0]);bind(lkSky());draw(BALL,M.chain(M.T(camPos[0],camPos[1],camPos[2]),M.S(55,55,55)),{m:2,c:[1,1,1],e:1});
 if(night){const t=performance.now()/1000;LK.ss=LK.ss&&t-LK.ss.t0<1?LK.ss:(Math.random()<.004?{t0:t,a:Math.random()*6.283,e:.5+Math.random()*.6,r:Math.random()*2-1}:null);if(LK.ss){const q=LK.ss,k=t-q.t0,az=q.a+k*.35*q.r,el=q.e-k*.25,P0=[camPos[0]+Math.cos(az)*Math.cos(el)*50,camPos[1]+Math.sin(el)*50,camPos[2]+Math.sin(az)*Math.cos(el)*50];gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(P0[0],P0[1],P0[2]),M.RY(yaw),M.RZ(-.7),M.S(3,.2,1)),{m:5,c:[1,1,1],a:1-k});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}}
 gl.enable(gl.DEPTH_TEST)}
/* ---- bunny hops, ramps, stunt lines ---- */
const WEDGE=mesh((()=>{const s=Math.SQRT1_2,v=[];const f=(p,n)=>p.forEach(q=>v.push(q[0],q[1],q[2],n[0],n[1],n[2],q[3],q[4]));f([[-.5,0,0,0,0],[.5,0,0,1,0],[.5,1,1,1,1],[-.5,1,1,0,1]],[0,s,-s]);f([[-.5,0,1,0,0],[.5,0,1,1,0],[.5,1,1,1,1],[-.5,1,1,0,1]],[0,0,1]);f([[.5,0,0,0,0],[.5,0,1,1,0],[.5,1,1,1,1]],[1,0,0]);f([[-.5,0,0,0,0],[-.5,0,1,1,0],[-.5,1,1,1,1]],[-1,0,0]);f([[-.5,0,0,0,0],[.5,0,0,1,0],[.5,0,1,1,1],[-.5,0,1,0,1]],[0,-1,0]);return v})(),[0,1,2,0,2,3,4,5,6,7,8,9,10,11,12,12,13,14,15,16,15,17,15,16].slice(0,6).concat([4,5,6,4,6,7]).concat([8,9,10]).concat([11,12,13]).concat([14,15,16,14,16,17]));
const BK={lines:[],score:0,best:0,air:0,t0:0,got:new Set(),boost:0,combo:0};
P.hy=0;P.vy=0;P.air=0;P.boost=0;P.spin=0;
try{BK.best=+localStorage.getItem('pp3d_air')||0;BK.score=+localStorage.getItem('pp3d_stunt')||0}catch(e){}
function bkInit(){BK.lines=[];const L=D.w>=18?12:9;let found=null;for(let z=Math.floor(D.h*.28);z<D.h-1&&!found;z+=.5){for(let x0=1.2;x0+L<D.w-1&&!found;x0+=.8){let ok=1;for(let x=x0-.5;x<=x0+L&&ok;x+=.4)for(let dz=-.7;dz<=.7;dz+=.7)if(blocked(x,z+dz))ok=0;if(ok)found={x0,z}}}
 if(!found)return;const {x0,z}=found,sp=9.3,vy=3+.25*sp,xl=x0+3+1.6,rs=[.18,.42,.64].map(t=>[xl+sp*t,z,vy*t-7*t*t]);
 BK.lines.push({id:SC+':line1',z,x0,ramp:{x:x0+3,z,len:1.6,w:1.5,h:.62},pads:[[x0+.8,z],[x0+1.9,z]],rings:rs.map(r=>({x:r[0],z:r[1],y:Math.max(.5,r[2]),got:0}))})}
function bkGround(x,z){let h=0;BK.lines.forEach(l=>{const r=l.ramp,u=x-r.x;if(u>=0&&u<=r.len&&Math.abs(z-r.z)<=r.w/2)h=Math.max(h,r.h*(u/r.len))});return h}
function bkStep(dt){bikesStep(dt);bikeBtn();if(P.gb){if(P.ride||!BIKES.includes(P.gb))P.gb=null;else if(Math.hypot(P.gb.x-P.x,P.gb.z-P.z)<1.6){P.gb=null;P.tx=null;P.wp=null;grabBike();bikeBtn()}else if(P.tx==null)P.gb=null}if(P.ride&&!BK.tip){BK.tip=1;let seen=0;try{seen=localStorage.getItem('pp3d_tip2')}catch(e){}if(!seen){labToast('🚲 Tap HOP to bunny hop. Find the 🏁 Stunt Line: ride over the arrows, hit the ramp, fly through the rings.');try{localStorage.setItem('pp3d_tip2','1')}catch(e){}}}if(P.boost>0)P.boost-=dt;if(!P.ride){P.hy=0;P.air=0;P.vy=0;return}
 const gy=bkGround(P.x,P.z),spd=P.skid?P.v:6.2*(P.boost>0?1.5:1);
 if(!P.air){if(window.keys&&keys[' ']&&!P._sp){P.air=1;P.vy=4.4;P.hop=1;BK.t0=performance.now()/1000;BK.got=new Set();try{blip&&blip()}catch(e){}}P._sp=!!(window.keys&&keys[' ']);
  if(!P.air){const prev=P.pgy||0;P.hy=gy;if(prev>.2&&gy<prev-.05&&(P.moving||P.v>1)){P.air=1;P.vy=3+.25*(P.boost>0?9.3:6.2)+.4*prev;P.hop=0;BK.t0=performance.now()/1000;BK.got=new Set()}P.pgy=gy}}
 else{P.vy-=14*dt;P.hy+=P.vy*dt;P.spin+=dt*(P.hop?3:11);BK.lines.forEach(l=>l.rings.forEach((r,i)=>{if(!BK.got.has(l.id+i)&&Math.hypot(P.x-r.x,P.z-r.z)<.55&&Math.abs(P.hy-r.y)<.6){BK.got.add(l.id+i);r.got=performance.now();BK.combo++;P.boost=1.2;labToast('⭕ Ring '+BK.got.size+'/3')}}));
  if(P.hy<=bkGround(P.x,P.z)&&P.vy<0){const air=performance.now()/1000-BK.t0;P.air=0;P.hy=bkGround(P.x,P.z);P.pgy=P.hy;P.vy=0;const rg=[...BK.got].length;P.spin=0;
   for(let i=0;i<5;i++)DUST.push({x:P.x+(Math.random()-.5)*.3,z:P.z+(Math.random()-.5)*.3,t:0});
   if(air>.45||rg){const k0=[...BK.got][0]||'',ln=BK.lines.find(l=>k0.indexOf(l.id)===0),pts=Math.round(air*10)*(1+rg)*((ln&&ln.mult)||1);BK.score+=pts;if(air>BK.best){BK.best=air;try{localStorage.setItem('pp3d_air',BK.best)}catch(e){}}try{localStorage.setItem('pp3d_stunt',BK.score)}catch(e){}
    labToast((rg===3?'🏆 PERFECT LINE! ':rg?'⭕ ':'🦘 ')+(air*1).toFixed(1)+'s air · +'+pts+(rg===3?' · bonus!':'')+' · total '+BK.score);if(rg===3){PM({t:'found',id:(ln||BK.lines[0]).id,n:'Stunt Line',m:'Perfect line. The pigeons applauded.'});BK.score+=50}}
   bkHud()}}
 if(P.air===0)P.spin=0;DUST.forEach(d=>d.t+=0)}
function bkHud(){let c=document.getElementById('ss');if(!c){c=document.createElement('div');c.id='ss';c.style.cssText='position:fixed;left:10px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:5;background:#0f2620ee;color:#ffd77a;border:1px solid #ffffff30;border-radius:12px;padding:6px 10px;font:700 12px system-ui;pointer-events:none';document.body.appendChild(c)}c.style.display=P.ride?'block':'none';c.textContent='🏆 Stunts '+BK.score+' · best air '+BK.best.toFixed(1)+'s'}
function bkDraw(t,L){bind(WHITE);const th=L.T;BK.lines.forEach(l=>{const r=l.ramp,ec=th.scifi?[.2,.95,1]:th.neon?[1,.3,.8]:[1,.75,.3];
  draw(WEDGE,M.chain(M.T(r.x,0,r.z),M.RY(1.5708),M.S(r.w,r.h,r.len)),{c:[.55,.38,.24],s:.15});
  draw(BOX,M.chain(M.T(r.x+r.len,r.h*.5,r.z),M.S(.05,r.h,r.w)),{c:ec,e:1.3});
  l.pads.forEach((p,i)=>{draw(BOX,M.chain(M.T(p[0],.02,p[1]),M.S(.9,.03,.9)),{c:[.1,.3,.4],e:.4});for(let k=0;k<3;k++)draw(PYR,M.chain(M.T(p[0]-.25+k*.25,.04,p[1]),M.RY(1.5708),M.S(.22,.04,.28)),{c:ec,e:1.5});gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(GQ,M.chain(M.T(p[0]-1,.03,p[1]-1),M.S(2,1,2)),{m:4,c:ec,a:.35+.15*Math.sin(t*5+i)});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)});
  l.rings.forEach((rg,i)=>{const got=BK.got.has(l.id+i),k=got?(performance.now()-rg.got)/1000:9,a=k<.5?1-k*2:(got?0:1);if(a<=0.02)return;for(let q=0;q<14;q++){const ang=q/14*6.283+t*.8,y=rg.y+Math.cos(ang)*.55*(1+k*1.4),zz=rg.z+Math.sin(ang)*.55*(1+k*1.4);draw(BALL,M.chain(M.T(rg.x,y,zz),M.S(.06,.06,.06)),{c:[1,.85,.3],e:1.8*a});}gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(rg.x,rg.y-.8,rg.z),M.RY(yaw),M.S(1.6,1.6,1)),{m:5,c:[1,.8,.3],a:.2*a});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)});
  const lb=lbTex('🏁 STUNT LINE · ride in fast, hit the ramp');gl.depthMask(false);bind(lb.t);draw(BQ,M.chain(M.T(l.x0-.2,1.5,l.z),M.RY(yaw),M.S(2.6,.65,1)),{m:2,e:.0});gl.depthMask(true);bind(WHITE)})}
/* ---- toss bikes aside, grab any bike ---- */
const BIKES=[],BCOL=[[.2,.55,.9],[.95,.7,.15],[.2,.7,.4],[.8,.3,.8],[.93,.25,.45],[.95,.45,.12],[.3,.85,.85],[.6,.9,.25]];
function clack(v){const a=audio();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();o.type='square';o.frequency.setValueAtTime(900+Math.random()*500,t);o.frequency.exponentialRampToValueAtTime(260,t+.08);f.type='bandpass';f.frequency.value=1800;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12*v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(f);f.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.14)}
function blip(){const a=audio();if(!a)return;const t=a.currentTime;[660,990].forEach((fq,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=fq;g.gain.setValueAtTime(.0001,t+i*.07);g.gain.exponentialRampToValueAtTime(.12,t+i*.07+.01);g.gain.exponentialRampToValueAtTime(.0001,t+i*.07+.25);o.connect(g);g.connect(a.destination);o.start(t+i*.07);o.stop(t+i*.07+.3)})}
function bikeLoose(x,z,up){return{x,z,a:Math.random()*6.283,col:BCOL[Math.floor(Math.random()*BCOL.length)],y:0,vy:0,vx:0,vz:0,roll:up?.12:(Math.random()<.5?-1:1)*(1.3+Math.random()*.25),pitch:0,pv:0,rv:0,av:0,fly:0,rest:1,n:0}}
function bikesInit(){BIKES.length=0;if(SC==='bikepark'){for(let i=0;i<8;i++){const b=bikeLoose(3+i*3,35.2,true);b.a=0;b.col=BCOL[i%BCOL.length];BIKES.push(b)}return}let tries=0;const want=D.w*D.h>300?11:8;while(BIKES.length<want&&tries++<400){const x=1+Math.random()*(D.w-2),z=1+Math.random()*(D.h-2);if(blocked(x,z))continue;if(BIKES.some(b=>Math.hypot(b.x-x,b.z-z)<2.2))continue;BIKES.push(bikeLoose(x,z,Math.random()<.4))}
 for(let k=0,n=0;n<2&&k<60;k++){const x=P.x+(Math.random()-.5)*4,z=P.z-1+Math.random()*-3;if(!blocked(x,z)&&Math.hypot(x-P.x,z-P.z)>1.2){BIKES.push(bikeLoose(x,z,true));n++}}}
function tossBike(){const sp=P.moving?(P.ride?6.2*(P.boost>0?1.5:1):0):0,fx=Math.sin(P.face),fz=Math.cos(P.face),b=bikeLoose(P.x+fx*.2,P.z+fz*.2,0);b.col=P.bcol||b.col;b.y=.35+(P.hy||0);b.vx=fx*(sp*.9+2.4)+(Math.random()-.5)*1.6;b.vz=fz*(sp*.9+2.4)+(Math.random()-.5)*1.6;b.vy=3.2+Math.random()*1.6;b.rv=(Math.random()-.5)*14;b.pv=(Math.random()-.5)*9;b.av=(Math.random()-.5)*5;b.roll=0;b.fly=1;b.rest=0;BIKES.push(b);if(BIKES.length>16)BIKES.shift();P.ride=0;P.hy=0;P.air=0;clack(.6);labToast('🤾 Yeet!')}
function grabBike(){P.rs=0;let j=-1,bd=1.9;BIKES.forEach((b,i)=>{const d=Math.hypot(b.x-P.x,b.z-P.z);if(d<bd){bd=d;j=i}});if(j<0)return false;P.bcol=BIKES[j].col;BIKES.splice(j,1);P.ride=1;P.face=P.face;blip();return true}
function bikesStep(dt){BIKES.forEach(b=>{if(b.rest)return;b.vy-=16*dt;b.y+=b.vy*dt;b.roll+=b.rv*dt;b.pitch+=b.pv*dt;b.a+=b.av*dt;const nx=b.x+b.vx*dt,nz=b.z+b.vz*dt;if(!blocked(nx,b.z))b.x=nx;else b.vx*=-.4;if(!blocked(b.x,nz))b.z=nz;else b.vz*=-.4;
  if(b.y<=.17){b.y=.17;if(b.vy<-1.2){b.vy*=-.42;b.vx*=.7;b.vz*=.7;b.rv*=.6;b.pv*=.6;b.n++;clack(Math.min(1,-b.vy/6+.3));for(let i=0;i<3;i++)DUST.push({x:b.x+(Math.random()-.5)*.3,z:b.z+(Math.random()-.5)*.3,t:0})}else{b.vy=0;b.vx*=1-Math.min(1,dt*4);b.vz*=1-Math.min(1,dt*4);b.rv*=1-Math.min(1,dt*3);b.pv*=1-Math.min(1,dt*3);if(Math.hypot(b.vx,b.vz)<.25){b.rest=1;b.fly=0;b.pitch=0;let r=b.roll%6.283;if(r>3.14159)r-=6.283;if(r<-3.14159)r+=6.283;b.roll=(r<0?-1:1)*(1.3+Math.random()*.2);b.y=0}}}})}
function tapMarker(){if(P.tx==null||INT)return;let fx=P.tx,fz=P.tz;if(P.wp&&P.wp.length){const l=P.wp[P.wp.length-1];fx=l[0];fz=l[1]}const t=performance.now()/1000,pu=1+.18*Math.sin(t*6);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);bind(WHITE);draw(GQ,M.chain(M.T(fx-.55*pu,.05,fz-.55*pu),M.S(1.1*pu,1,1.1*pu)),{m:5,c:[1,.85,.35],a:.6});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}
function bikeDrawAll(){BIKES.forEach(b=>{const near=b.rest&&Math.hypot(b.x-P.x,b.z-P.z)<1.9&&!P.ride;if(near){gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(b.x,.7,b.z),M.RY(yaw),M.S(1.5,1.5,1)),{m:5,c:[1,.9,.4],a:.35+.15*Math.sin(performance.now()/200)});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}
 drawBike(b.x,b.z,b.a,0,b.col,b.roll,b.rest&&Math.abs(b.roll)>1?.14:b.y,b.pitch)})}
function bikeBtn(){const rb=document.getElementById('rb');if(!rb)return;const near=BIKES.some(b=>b.rest&&Math.hypot(b.x-P.x,b.z-P.z)<1.9);const txt=P.ride?'🤾 Toss bike':(near?'🚲 Grab bike':'🚲 Find a bike');if(rb.textContent!==txt)rb.textContent=txt;rb.style.opacity=(P.ride||near)?1:.6}

let MAPB=null;
function mapTexCanvas(){const c=document.createElement('canvas');c.width=256;c.height=192;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,192);g.addColorStop(0,'#ecdcae');g.addColorStop(1,'#d3b97c');x.fillStyle=g;x.fillRect(0,0,256,192);x.strokeStyle='#5b3b1f';x.lineWidth=6;x.strokeRect(3,3,250,186);x.strokeStyle='#6ab0d0';x.globalAlpha=.6;x.lineWidth=10;x.beginPath();x.moveTo(250,40);x.bezierCurveTo(210,80,240,120,190,140);x.stroke();x.globalAlpha=1;
 const N={town:[40,150],hike:[90,155],bay:[40,100],port:[70,60],fair:[140,40],sov:[215,25],shack:[160,120]};x.strokeStyle='#7a5a30';x.lineWidth=4;[['town','bay'],['bay','port'],['port','fair'],['fair','sov'],['town','hike'],['bay','shack'],['shack','sov']].forEach(e=>{x.beginPath();x.moveTo(...N[e[0]]);x.lineTo(...N[e[1]]);x.stroke()});
 Object.keys(N).forEach(k=>{const p=N[k],here=(k===SC||(k==='shack'&&SC==='shackin'));x.fillStyle=here?'#ff3b7a':'#f7ecc6';x.strokeStyle='#8a5a1a';x.lineWidth=here?4:2.5;x.beginPath();x.arc(p[0],p[1],here?13:10,0,7);x.fill();x.stroke()});x.font='700 18px system-ui';x.fillStyle='#4a2a10';x.textAlign='center';x.fillText('WORLD MAP',128,22);return x.canvas}
function mapBoardInit(){if(!EMB)return;const st=[[2.2,0],[-2.2,0],[0,-2.2],[2.6,-1.6],[-2.6,-1.6],[0,2],[3,1.5]];for(const o of st){const x=P.x+o[0],z=P.z+o[1];if(!blocked(x,z)&&!blocked(x,z+.5)){MAPB={x,z};break}}if(!MAPB)return;MAPB.tex=texCanvas(mapTexCanvas());D.poi.push({id:'worldmap',n:'World map',x:MAPB.x-.7,y:MAPB.z-.5,w:1.4,h:.5,sp:1,tex:null})}
function mapBoardDraw(t){if(!MAPB)return;bind(WHITE);[-.6,.6].forEach(q=>draw(CYL,M.chain(M.T(MAPB.x+q,0,MAPB.z),M.S(.04,.9,.04)),{c:[.4,.26,.14]}));gl.depthMask(false);bind(MAPB.tex);draw(BQ,M.chain(M.T(MAPB.x,.35,MAPB.z+.04),M.RY(yaw),M.S(1.5,1.12,1)),{m:2,c:[1,1,1],e:.15});gl.depthMask(true);gl.depthMask(false);bind(WHITE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(GQ,M.chain(M.T(MAPB.x-1,.03,MAPB.z-1),M.S(2,1,2)),{m:4,c:[1,.85,.5],a:.25+.1*Math.sin(t*2)});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}
function gotoPoi(id){const p=D.poi.find(q=>q.id===id);if(!p){PM({t:'arrived',id});return}let x=p.x+p.w/2,z=p.y+p.h+.7;for(let r=0;r<3&&blocked(x,z);r+=.3){z+=.3}fadeFx(()=>{P.x=x;P.z=z;P.face=Math.PI;P.tx=null;P.ride=0;P.hy=0;cx=P.x;cz=P.z;setTimeout(()=>PM({t:'arrived',id}),420)})}
/* ---- the Shack: swamp outside, jam room inside ---- */
function shWalls(t,L){bind(WHITE);const W=D.w,H=D.h,wc=[.42,.28,.18],tr=[.26,.16,.1];
 draw(BOX,M.chain(M.T(W/2,1.4,-.12),M.S(W+.6,2.8,.24)),{c:wc,s:.1});draw(BOX,M.chain(M.T(W/2,.25,.02),M.S(W,.5,.06)),{c:tr});draw(BOX,M.chain(M.T(W/2,2.82,-.05),M.S(W+.7,.12,.4)),{c:tr});
 draw(BOX,M.chain(M.T(-.12,1,H/2),M.S(.24,2,H+.4)),{c:wc});draw(BOX,M.chain(M.T(W+.12,.5,H/2),M.S(.24,1,H+.4)),{c:wc});draw(BOX,M.chain(M.T(W+.12,1.04,H/2),M.S(.34,.08,H+.5)),{c:tr});
 draw(BOX,M.chain(M.T((6.1)/2,.3,H+.1),M.S(6.1,.6,.2)),{c:wc});draw(BOX,M.chain(M.T(W-(W-7.9)/2,.3,H+.1),M.S(W-7.9,.6,.2)),{c:wc});
 // posters, neon, records on the back wall
 [[1.5,'#e8135f'],[3.4,'#2d8f4e'],[5.6,'#e3b23c'],[8.2,'#6a5acd'],[10.4,'#e8135f'],[13.4,'#2d8f4e']].forEach((q,i)=>{const c=hex(q[1]);draw(BOX,M.chain(M.T(q[0],1.6,.03),M.S(.8,1.05,.04)),{c:mul3(c,.9),e:.25});draw(BOX,M.chain(M.T(q[0],1.6,.05),M.S(.6,.12,.04)),{c:[1,.95,.85],e:.5})});
 const f=.7+.3*Math.sin(t*3);bind(WHITE);draw(BOX,M.chain(M.T(8.9,2.2,.05),M.S(1.6,.34,.05)),{c:[1,.3,.5],e:1.4*f});gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(8.9,1.9,.2),M.RY(yaw),M.S(3,1,1)),{m:5,c:[1,.3,.5],a:.35*f});
 // string lights across the room
 for(let r=0;r<2;r++){const z=2.4+r*5.6;for(let k=0;k<=14;k++){const u=k/14,x=.4+u*(W-.8),y=2.15-Math.sin(Math.PI*u)*.3,c=[[1,.5,.6],[1,.85,.4],[.5,.9,1],[.7,.6,1]][k%4];draw(BQ,M.chain(M.T(x,y-.12,z),M.RY(yaw),M.S(.3,.3,1)),{m:5,c,a:.55+.2*Math.sin(t*2+k)})}}
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);for(let r=0;r<2;r++){const z=2.4+r*5.6;for(let k=0;k<=14;k++){const u=k/14,x=.4+u*(W-.8),y=2.15-Math.sin(Math.PI*u)*.3;draw(BALL,M.chain(M.T(x,y,z),M.S(.04,.04,.04)),{c:[[1,.5,.6],[1,.85,.4],[.5,.9,1],[.7,.6,1]][k%4],e:1.6})}}}
function furn(p,t){const x=p.x+p.w/2,z=p.y+p.h/2,w=p.w,h=p.h,id=p.id;bind(WHITE);
 const B=(a,b,c,d,e,f,col,o)=>draw(BOX,M.chain(M.T(a,b,c),M.S(d,e,f)),Object.assign({c:col},o||{})),Y=(a,b,c,r,hh,col,o)=>draw(CYL,M.chain(M.T(a,b,c),M.S(r,hh,r)),Object.assign({c:col},o||{})),O=(a,b,c,r,col,o)=>draw(BALL,M.chain(M.T(a,b,c),M.S(r,r,r)),Object.assign({c:col},o||{}));
 const pool=(a,c,s,col,al)=>{gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(GQ,M.chain(M.T(a-s/2,.03,c-s/2),M.S(s,1,s)),{m:4,c:col,a:al});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)};
 const hc=(k)=>{const h=(t*.15+k)%1;return[.5+.5*Math.sin(h*6.283),.5+.5*Math.sin(h*6.283+2.1),.5+.5*Math.sin(h*6.283+4.2)]};
 if(id==='pokertable'){const R=Math.min(w,h)*.38;Y(x,0,z,R*.22,.62,[.2,.12,.08]);draw(CYL,M.chain(M.T(x,.6,z),M.S(R*1.18,.14,R*1.0)),{c:[.32,.18,.1],s:.4});draw(CYL,M.chain(M.T(x,.72,z),M.S(R*1.02,.05,R*.84)),{c:[.05,.45,.28],s:.1});for(let c=0;c<5;c++)B(x-.55+c*.28,.76,z-.05,.22,.012,.32,[.98,.97,.92],{s:.3});for(let q=0;q<7;q++){const a=q/7*6.283;Y(x+Math.cos(a)*R*1.45,0,z+Math.sin(a)*R*1.2,.2,.42,[.3,.2,.14]);O(x+Math.cos(a)*R*1.45,.46,z+Math.sin(a)*R*1.2,.23,[.7,.15,.2],{s:.3})}[[.9,.2],[1.05,.2],[1.2,.2]].forEach((c,i)=>Y(x+c[0]-.4,.74,z+.35,.07,.05+i*.035,[[.9,.2,.2],[.2,.5,.95],[.95,.8,.2]][i],{s:.4}));pool(x,z,w*1.8,[1,.8,.45],.22);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(x,1.8,z),M.RY(yaw),M.S(1.6,1.6,1)),{m:5,c:[1,.85,.5],a:.3});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}
 else if(id==='foos'){B(x,.55,z,w*.9,.16,h*.62,[.12,.45,.2],{s:.2});B(x,.72,z,w*.9+.12,.1,h*.62+.12,[.36,.22,.12]);for(let r=0;r<4;r++){const rx=x-w*.34+r*w*.22;B(rx,.8,z,.04,.04,h*.9,[.75,.75,.8],{s:.9});for(let k=-1;k<=1;k++)B(rx,.78,z+k*h*.2,.1,.12,.08,r%2?[.9,.2,.25]:[.25,.5,.95])}[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>B(x+q[0]*w*.4,.25,z+q[1]*h*.27,.1,.5,.1,[.3,.2,.14]));O(x+Math.sin(t*2)*w*.3,.78,z+Math.cos(t*3)*h*.1,.04,[1,1,1],{e:.6})}
 else if(id==='drums'){B(x,.07,z,w*.95,.14,h*.95,[.32,.2,.14],{s:.3});B(x,.15,z,w*.8,.02,h*.8,[.5,.1,.15]);draw(CYL,M.chain(M.T(x,.45,z-.25),M.RX(1.5708),M.S(.45,.4,.45)),{c:[.85,.1,.15],s:.7});draw(CYL,M.chain(M.T(x-.65,.65,z+.15),M.S(.28,.12,.28)),{c:[.9,.9,.92],s:.6});draw(CYL,M.chain(M.T(x+.15,.9,z+.3),M.S(.26,.12,.26)),{c:[.9,.15,.2],s:.6});draw(CYL,M.chain(M.T(x+.65,.8,z+.25),M.S(.3,.13,.3)),{c:[.9,.15,.2],s:.6});[[-.95,.4,1.05],[.95,.3,1.2]].forEach(q=>{Y(x+q[0],.15,z+q[1]-.7,.02,1,[.6,.6,.65],{s:.9});Y(x+q[0],1.1,z+q[1]-.7,.32,.02,[.95,.8,.3],{s:.95,e:.3})});Y(x,.15,z+.9,.18,.4,[.2,.2,.24]);const k=hc(0);pool(x,z,w*1.5,k,.35)}
 else if(id==='rig'){[[-1,.55],[0,.55],[1,.55]].forEach((q,i)=>{B(x+q[0]*.95,.4,z-.5,.8,.8,.5,[.1,.1,.12],{s:.3});B(x+q[0]*.95,.4,z-.24,.62,.62,.04,[.2,.2,.24]);O(x+q[0]*.95,.4,z-.2,.15,[.12,.12,.14]);B(x+q[0]*.95,.82,z-.5,.5,.04,.06,[.9,.2,.2],{e:.9})});[[x-.6,[.9,.15,.2]],[x+.55,[.2,.5,.95]]].forEach((g,i)=>{B(g[0],.55,z+.4,.34,.52,.07,g[1],{s:.7});B(g[0],1.1,z+.4,.07,.66,.05,[.4,.28,.16])});Y(x,0,z+.85,.025,1.2,[.5,.5,.55],{s:.9});O(x,1.25,z+.85,.07,[.2,.2,.24]);const k=hc(.5);pool(x,z,w*1.5,k,.35)}
 else if(id==='bar'){B(x,.5,z+.1,w,1,.8,[.3,.18,.1],{s:.3});B(x,1.02,z+.1,w+.15,.1,.95,[.55,.34,.18],{s:.8});B(x,1.25,z-.7,w,1.4,.2,[.22,.14,.09]);for(let r=0;r<2;r++)for(let i=0;i<9;i++)Y(x-w*.45+i*w*.11,.9+r*.55+.3,z-.55,.06,.3,[[.2,.6,.3],[.7,.3,.15],[.2,.4,.8],[.7,.7,.2]][(i+r)%4],{s:.8,e:.15});for(let i=0;i<6;i++){Y(x-w*.4+i*w*.16,0,z+.95,.17,.55,[.3,.3,.35],{s:.5});O(x-w*.4+i*w*.16,.6,z+.95,.19,[.75,.2,.25],{s:.3})}pool(x,z+.2,w*1.2,[1,.65,.3],.25)}
 else if(id==='exit_in'){B(x,.7,z+.2,w*.7,1.4,.12,[.3,.2,.14]);B(x,.7,z+.27,w*.5,1.2,.04,[.1,.07,.05]);B(x,.02,z+.55,w*.8,.04,.7,[.5,.15,.2],{e:.1});pool(x,z+.6,2.6,[1,.85,.5],.25)}
 else if(id==='g:arm'){Y(x,0,z,.4,.65,[.3,.18,.1]);B(x,.67,z,.9,.06,.5,[.45,.28,.16],{s:.6});[-1,1].forEach(q=>{Y(x+q*.62,0,z+.02,.17,.4,[.3,.3,.35]);B(x+q*.18,.72,z,.08,.06,.1,[.9,.7,.5])})}
 else{B(x,.3,z,w*.8,.6,h*.8,[.45,.3,.2],{s:.3})}}
function swampFx(t,L){if(!L.T.swamp||L.w==='rain'||L.w==='storm'||L.w==='snow')return;gl.depthMask(false);bind(WHITE);for(let i=0;i<9;i++){const x=cx-9+i*2.4+Math.sin(t*.12+i)*1.6,z=cz-6+rnd(i,2)*12,a=.1+.05*Math.sin(t*.4+i);draw(BQ,M.chain(M.T(x,.05,z),M.RY(yaw),M.S(4.5,1.2,1)),{m:5,c:[.7,.85,.78],a})}
 for(let i=0;i<7;i++){const x=1+rnd(i,3)*(D.w-2),z=2+rnd(i,4)*(D.h-4),ph=t*.9+i;if(L.sea==='winter')continue;gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(x,.35+Math.sin(ph)*.1,z),M.RY(yaw),M.S(.5,.5,1)),{m:5,c:[.7,1,.6],a:.25+.15*Math.sin(ph*2)});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}gl.depthMask(true)}

const INTRO={bikepark:['Bike Park','Three lines. Pick your poison.','#ffd36a','system-ui,sans-serif'],town:['Poker Town','Where every hand turns into gossip.','#ff9db5','Georgia,serif'],bay:['Neon Bay','The city that never sleeps. It just changes shifts.','#46f0ff','system-ui,sans-serif'],sov:['Sovereign City','The tables are gold. The rules are chrome.','#ffd36a','system-ui,sans-serif'],shack:['The Swamp Shack','Nobody found the Shack. The Shack found you.','#b8e6a0','Georgia,serif'],shackin:['Inside the Shack','The jam never stops. The bar never closes.','#ffb35c','Georgia,serif']};
function introCard(){const q=INTRO[SC];if(!q)return;let d=document.getElementById('ic');if(!d){d=document.createElement('div');d.id='ic';document.body.appendChild(d)}d.style.cssText='position:fixed;left:0;right:0;top:34%;text-align:center;z-index:8;pointer-events:none;opacity:0;transition:opacity .8s,transform 1.4s;transform:translateY(10px);text-shadow:0 3px 18px #000c';d.innerHTML='<div style="font:700 34px '+q[3]+';color:'+q[2]+';letter-spacing:.04em">'+q[0]+'</div><div style="font:500 14px system-ui;color:#f5ebd0;margin-top:6px;padding:0 24px">'+q[1]+'</div>';requestAnimationFrame(()=>{d.style.opacity=1;d.style.transform='none'});setTimeout(()=>{d.style.opacity=0},3600)}
/* ---- Bike Park ---- */
const LANES=[{x:5.5,k:'green',n:'GREEN',m:1,c:'#3ddc84',j:[{h:.45,len:1.4},{h:.5,len:1.5}]},{x:14,k:'blue',n:'BLUE',m:2,c:'#4aa8ff',j:[{h:.62,len:1.6},{h:.7,len:1.8}]},{x:22.5,k:'black',n:'BLACK',m:4,c:'#2b2b33',j:[{h:1.4,len:3.2,w:2},{h:.8,len:2}]}];
function makePark(){const W=28,H=40,MG=6,K=32,c=document.createElement('canvas');c.width=(W+2*MG)*K;c.height=(H+2*MG)*K;const x=c.getContext('2d');x.scale(K,K);x.translate(MG,MG);
 let sd=5;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 x.fillStyle='#3f8f4a';x.fillRect(-MG,-MG,W+2*MG,H+2*MG);for(let i=0;i<2600;i++){const gx=-MG+r()*(W+2*MG),gy=-MG+r()*(H+2*MG);x.fillStyle=['#4a9c52','#37833f','#58aa5c','#80c070'][i%4];x.fillRect(gx,gy,.09+r()*.12,.18+r()*.2)}
 for(let i=0;i<120;i++){x.fillStyle=['#fff','#ffd54a','#ff7aa8','#9bdcff'][i%4];x.beginPath();x.arc(r()*W,r()*H,.06,0,7);x.fill()}
 // plaza
 x.fillStyle='#8f8a96';x.fillRect(0,33.5,W,6.5);for(let i=0;i<W;i++)for(let j=0;j<7;j++){if((i+j)%2){x.fillStyle='#9d98a4';x.fillRect(i,33.5+j,1,1)}}
 LANES.forEach(L=>{x.fillStyle='#b07a45';x.fillRect(L.x-2.1,4,4.2,30);for(let i=0;i<260;i++){x.fillStyle=['#a06c3c','#c08a55','#966235'][i%3];x.fillRect(L.x-2.1+r()*4.1,4+r()*29.8,.08+r()*.1,.05+r()*.07)}
  x.fillStyle=L.c;x.fillRect(L.x-2.2,4,.18,30);x.fillRect(L.x+2.02,4,.18,30);for(let z=7;z<31;z+=3.2){x.fillStyle='#ffffff55';x.beginPath();x.moveTo(L.x,z);x.lineTo(L.x+.32,z+.5);x.lineTo(L.x+.1,z+.5);x.lineTo(L.x+.1,z+.9);x.lineTo(L.x-.1,z+.9);x.lineTo(L.x-.1,z+.5);x.lineTo(L.x-.32,z+.5);x.closePath();x.fill()}
  for(let q=0;q<8;q++)for(let w=0;w<2;w++){x.fillStyle=(q+w)%2?'#fff':'#111';x.fillRect(L.x-2.1+q*.525,31.4+w*.3,.525,.3);x.fillRect(L.x-2.1+q*.525,5.4+w*.3,.525,.3)}});
 // dirt connectors
 x.fillStyle='#a06c3c';x.fillRect(2,33.5,24,1);
 return{w:W,h:H,mg:MG,ground:c.toDataURL('image/png'),poi:[{id:'toTown',n:'Back to Poker Town',x:11.5,y:37.2,w:5,h:1.2,sp:1,c:'#555',r:'#888',tex:null}],props:[],trees:Array.from({length:22},(_,i)=>[i%2?26.6:.2,2+Math.floor(i/2)*3.4,0]),lamps:[].concat(...LANES.map(L=>[[L.x-2.4,34.2],[L.x+2.4,34.2],[L.x-2.4,20],[L.x+2.4,20],[L.x-2.4,6],[L.x+2.4,6]])),npcs:[['Mo','🥳',1.6,12],['Dee','😎',1.8,20],['Kit','🙌',26.2,15],['Jax','😮',26,26],['Boo','🤠',9.8,7],['Ana','🎉',18,7],['Sol','😄',3.2,36.3],['Rex','🤩',24.5,36.5]].map(q=>({n:q[0],e:q[1],x:q[2],y:q[3]})),px:14,py:36.2,sc:'bikepark'}}
function parkLines(){const out=[];LANES.forEach(L=>{const ln={id:'bikepark:'+L.k,name:L.n,mult:L.m,ramps:[],pads:[[L.x,33],[L.x,31.8]],rings:[],sign:{x:L.x,z:35.3},col:L.c};let z=29.5;
  L.j.forEach((j,ji)=>{const sp=9.3,vy=3+.25*sp+.4*j.h,Ez=z-j.len;ln.ramps.push({x:L.x,z:z,dx:0,dz:-1,len:j.len,w:j.w||1.7,h:j.h,launch:1});const T=(vy+Math.sqrt(vy*vy+28*j.h))/14,Dl=sp*T;[.25,.5,.75].forEach(f=>{const t=T*f;ln.rings.push({x:L.x,z:Ez-sp*t,y:Math.max(.5,j.h+vy*t-7*t*t),got:0})});const lz=Ez-Dl-1.2;ln.ramps.push({x:L.x,z:lz,dx:0,dz:1,len:2.2,w:j.w||1.7,h:.5,launch:0});z=lz-3.5});out.push(ln)});return out}
function bkGround(x,z){let h=0;BK.lines.forEach(l=>{const rs=l.ramps||[l.ramp];rs.forEach(r=>{const dx=r.dx==null?1:r.dx,dz=r.dz==null?0:r.dz,u=(x-r.x)*dx+(z-r.z)*dz,v=-(x-r.x)*dz+(z-r.z)*dx;if(u>=0&&u<=r.len&&Math.abs(v)<=r.w/2)h=Math.max(h,r.h*(u/r.len))})});return h}
function bkDraw(t,L){bind(WHITE);const th=L.T;BK.lines.forEach(l=>{const ec=l.col?hex(l.col):th.scifi?[.2,.95,1]:th.neon?[1,.3,.8]:[1,.75,.3],rs=l.ramps||[Object.assign({dx:1,dz:0,launch:1},l.ramp)];
  rs.forEach(r=>{const dx=r.dx==null?1:r.dx,dz=r.dz==null?0:r.dz,a=Math.atan2(dx,dz);draw(WEDGE,M.chain(M.T(r.x,0,r.z),M.RY(a),M.S(r.w,r.h,r.len)),{c:r.launch?[.66,.5,.34]:[.58,.46,.32],s:.1});if(r.launch)draw(BOX,M.chain(M.T(r.x+dx*r.len,r.h*.5,r.z+dz*r.len),M.RY(a),M.S(r.w,r.h,.06)),{c:ec,e:1.3});draw(BOX,M.chain(M.T(r.x+dx*r.len*.5-dz*(r.w/2),r.h*.3,r.z+dz*r.len*.5+dx*(r.w/2)),M.RY(a),M.S(.06,.12,r.len)),{c:ec,e:.8});draw(BOX,M.chain(M.T(r.x+dx*r.len*.5+dz*(r.w/2),r.h*.3,r.z+dz*r.len*.5-dx*(r.w/2)),M.RY(a),M.S(.06,.12,r.len)),{c:ec,e:.8})});
  l.pads.forEach((p,i)=>{draw(BOX,M.chain(M.T(p[0],.02,p[1]),M.S(.9,.03,.9)),{c:[.1,.3,.4],e:.4});for(let k=0;k<3;k++)draw(PYR,M.chain(M.T(p[0]-.25+k*.25,.04,p[1]),M.RY(l.ramps?3.1416:1.5708),M.S(.22,.04,.28)),{c:ec,e:1.5});gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(GQ,M.chain(M.T(p[0]-1,.03,p[1]-1),M.S(2,1,2)),{m:4,c:ec,a:.35+.15*Math.sin(t*5+i)});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)});
  l.rings.forEach((rg,i)=>{const got=BK.got.has(l.id+i),k=got?(performance.now()-rg.got)/1000:9,a=k<.5?1-k*2:(got?0:1);if(a<=0.02)return;const vert=l.ramps?1:0;for(let q=0;q<14;q++){const ang=q/14*6.283+t*.8,y=rg.y+Math.cos(ang)*.55*(1+k*1.4),o=Math.sin(ang)*.55*(1+k*1.4);draw(BALL,M.chain(M.T(rg.x+(vert?o:0),y,rg.z+(vert?0:o)),M.S(.06,.06,.06)),{c:[1,.85,.3],e:1.8*a})}gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(rg.x,rg.y-.8,rg.z),M.RY(yaw),M.S(1.6,1.6,1)),{m:5,c:[1,.8,.3],a:.2*a});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)});
  const sg=l.sign||{x:l.x0-.2,z:l.z},lb=lbTex(l.name?l.name+'  ×'+l.mult:'🏁 STUNT LINE · ride in fast, hit the ramp');gl.depthMask(false);bind(lb.t);draw(BQ,M.chain(M.T(sg.x,1.5,sg.z),M.RY(yaw),M.S(2.6,.65,1)),{m:2,e:.0});gl.depthMask(true);bind(WHITE)})}
let GATE=null;function gateInit(){if(SC!=='town'||D.px==null)return;const ok=(x,z)=>{for(let dx=-1.2;dx<=1.2;dx+=.6)for(let dz=-.6;dz<=1.2;dz+=.6)if(blocked(x+dx,z+dz))return false;return true};for(let r=3;r<=14&&!GATE;r+=1)for(let a=0;a<16;a++){const an=a/16*6.283,x=D.px+Math.cos(an)*r,z=D.py+Math.sin(an)*r;if(ok(x,z)){GATE={x,z};break}}if(!GATE)return;D.poi.push({id:'bikepark',n:'Bike Park',x:GATE.x-.8,y:GATE.z-.4,w:1.6,h:.6,sp:1,tex:null})}
function parkDraw(t,L){if(SC==='town'&&GATE){bind(WHITE);[-.9,.9].forEach(q=>draw(CYL,M.chain(M.T(GATE.x+q,0,GATE.z),M.S(.09,2.1,.09)),{c:[.95,.9,.8],s:.6}));draw(BOX,M.chain(M.T(GATE.x,2.1,GATE.z),M.S(2.1,.34,.12)),{c:[.25,.8,.5],e:.6});for(let k=0;k<7;k++)draw(BOX,M.chain(M.T(GATE.x-.9+k*.3,2.1,GATE.z+.07),M.S(.15,.17,.02)),{c:k%2?[1,1,1]:[.05,.05,.05],e:.4});gl.depthMask(false);const lb=lbTex('🚵 BIKE PARK');bind(lb.t);draw(BQ,M.chain(M.T(GATE.x,2.6,GATE.z),M.RY(yaw),M.S(1.9,.45,1)),{m:2});bind(WHITE);gl.depthMask(true)}if(SC!=='bikepark')return;bind(WHITE);
 LANES.forEach(Ln=>{[5.9,33.7].forEach((z,zi)=>{[-2.2,2.2].forEach(q=>draw(CYL,M.chain(M.T(Ln.x+q,0,z),M.S(.09,1.9,.09)),{c:[.9,.9,.95],s:.6}));const c=hex(Ln.c);draw(BOX,M.chain(M.T(Ln.x,1.9,z),M.S(4.7,.4,.12)),{c:c,e:.5});for(let k=0;k<9;k++)draw(BOX,M.chain(M.T(Ln.x-2.1+k*.52,1.9,z+.07),M.S(.26,.2,.02)),{c:k%2?[1,1,1]:[.05,.05,.05],e:.4});
  gl.depthMask(false);const lb=lbTex(zi?'START':'FINISH');bind(lb.t);draw(BQ,M.chain(M.T(Ln.x,2.4,z),M.RY(yaw),M.S(1.6,.4,1)),{m:2});bind(WHITE);gl.depthMask(true)})});
 for(let i=0;i<10;i++){const x=1.2+i*2.7,z=36.8;draw(BOX,M.chain(M.T(x,.25,z+1.2),M.S(.9,.5,.5)),{c:[.85,.7,.35],s:.1})}
 [[9.5,26],[19,22],[9.5,12],[19,10]].forEach(q=>{for(let k=0;k<3;k++)draw(CYL,M.chain(M.T(q[0],k*.22,q[1]),M.S(.28,.2,.28)),{c:[.06,.06,.08],s:.3})});
 gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);for(let i=0;i<60;i++){const ph=t*.5+rnd(i,1)*6,x=1+rnd(i,2)*26,z=3+((rnd(i,3)*40+t*.8*(.5+rnd(i,4)))%38),y=.3+rnd(i,5)*2.4+Math.sin(ph)*.2;draw(BQ,M.chain(M.T(x,y,z),M.RY(yaw),M.S(.1,.1,1)),{m:5,c:[[1,.5,.7],[1,.85,.3],[.4,.9,1],[.7,1,.5]][i%4],a:.7})}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}

/* ---- post: bloom + grade + fxaa-lite ---- */
/* ---- sun shadow map ---- */
var SH={on:true,ok:false,S:1024};
(function(){try{
const T=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,T);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SH.S,SH.S,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,a[0],a[1]));
const F=gl.createFramebuffer(),R=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,F);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T,0);gl.bindRenderbuffer(gl.RENDERBUFFER,R);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,SH.S,SH.S);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,R);
SH.ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;SH.F=F;SH.T=T;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(U.uSM,2)}catch(e){SH.ok=false;console.error('shadow off',e)}})();
const ortho=(h,n,f)=>new Float32Array([1/h,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);

let SUNV=[.5,.7,.4];
{const _p=render;render=function(now){
 const ok=SH.on&&SH.ok&&quality!==1&&!INT&&!(THEME[SC]&&THEME[SC].interior);SH.fc=(SH.fc||0)+1;
 if(ok&&SH.fc%2===0&&window.__LVP){gl.useProgram(pr);gl.uniform1f(U.uSh,2);gl.uniformMatrix4fv(U.uLVP,false,window.__LVP)}
 else if(ok){const sv=[cx,cz,LK.t],sn=Math.hypot(...SUNV),s=SUNV.map(v=>v/sn),R=17;
  const c=[Math.round(cx*8)/8,0,Math.round(cz*8)/8];
  window.__LVP=M.mul(ortho(R,.5,80),M.look([c[0]+s[0]*40,s[1]*40,c[2]+s[2]*40],c,[0,1,0]));
  const fb0=gl.getParameter(gl.FRAMEBUFFER_BINDING);gl.useProgram(pr);gl.bindFramebuffer(gl.FRAMEBUFFER,SH.F);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,WHITE);gl.activeTexture(gl.TEXTURE0);window.__SHP=1;gl.uniform1f(U.uSh,1);gl.uniformMatrix4fv(U.uLVP,false,window.__LVP);
  try{_p(now)}catch(e){console.error('shp',e)}
  window.__SHP=0;cx=sv[0];cz=sv[1];LK.t=sv[2];gl.bindFramebuffer(gl.FRAMEBUFFER,fb0);gl.viewport(0,0,W,H);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,SH.T);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(U.uSh,2);gl.uniformMatrix4fv(U.uLVP,false,window.__LVP)}
 else{gl.useProgram(pr);gl.uniform1f(U.uSh,0)}
 _p(now)}}

const POST={on:true,ok:false,w:0,h:0};
(function(){try{
const vs=`attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const mk=(fs)=>{const g=gl.createProgram();gl.attachShader(g,sh(gl.VERTEX_SHADER,vs));gl.attachShader(g,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(g);if(!gl.getProgramParameter(g,gl.LINK_STATUS))throw gl.getProgramInfoLog(g);g.u=n=>gl.getUniformLocation(g,n);g.a=gl.getAttribLocation(g,'p');return g};
const hdr='precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 px;';
const P1=mk(hdr+`uniform float th;void main(){vec3 c=texture2D(t,u).rgb;float l=dot(c,vec3(.3,.59,.11));float k=smoothstep(th,th+.28,l);gl_FragColor=vec4(c*k,1.);}`);
const P2=mk(hdr+`uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;vec2 o=d*px;c+=(texture2D(t,u+o*1.38).rgb+texture2D(t,u-o*1.38).rgb)*.316;c+=(texture2D(t,u+o*3.23).rgb+texture2D(t,u-o*3.23).rgb)*.07;c+=(texture2D(t,u+o*5.1).rgb+texture2D(t,u-o*5.1).rgb)*.03;gl_FragColor=vec4(c,1.);}`);
const P3=mk(hdr+`uniform sampler2D b;uniform float bk,vg,nt,tm,wm;
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec3 c=texture2D(t,u).rgb;
 vec3 n=texture2D(t,u+vec2(0.,px.y)).rgb,s=texture2D(t,u-vec2(0.,px.y)).rgb,e=texture2D(t,u+vec2(px.x,0.)).rgb,w=texture2D(t,u-vec2(px.x,0.)).rgb;
 float lc=lu(c),mn=min(lc,min(min(lu(n),lu(s)),min(lu(e),lu(w)))),mx=max(lc,max(max(lu(n),lu(s)),max(lu(e),lu(w))));
 float ed=smoothstep(.05,.22,mx-mn);c=mix(c,(c*2.+n+s+e+w)/6.,ed*.8);
 vec3 bl=texture2D(b,u).rgb;c=c*wm+bl*bk;c=pow(c,vec3(wm>1.1?.9:1.));
 float l=lu(c);
 c=mix(vec3(l),c,1.12);
 c=mix(c*vec3(.92,.98,1.1),c*vec3(1.08,1.0,.9),smoothstep(.15,.7,l));
 c=clamp(c,0.,1.);c=c*c*(3.-2.*c)*.35+c*.65;
 vec2 q=u-.5;float v=1.-dot(q,q)*vg;c*=clamp(v,0.,1.);
 float gr=fract(sin(dot(u*vec2(1280.,720.)+tm,vec2(12.9898,78.233)))*43758.5453);c+=(gr-.5)*.018;
 gl_FragColor=vec4(c,1.);}`);
const tgt=(w,h,depth)=>{const T=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,T);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const F=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,F);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T,0);let R=null;if(depth){R=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,R);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,R)}return{T,F,R,w,h}};
const QB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,QB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
let S0=null,B1=null,B2=null;
const pass=(g,dst,w,h,binds,set)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.F:null);gl.viewport(0,0,w,h);gl.useProgram(g);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindBuffer(gl.ARRAY_BUFFER,QB);gl.enableVertexAttribArray(g.a);gl.vertexAttribPointer(g.a,2,gl.FLOAT,false,0,0);binds.forEach((tx,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx)});set&&set(g);gl.drawArrays(gl.TRIANGLES,0,3)};
POST.begin=function(){if(!POST.on||!POST.ok||quality===1)return false;if(!S0||S0.w!==W||S0.h!==H){S0=tgt(W,H,true);const bw=Math.max(8,W>>2),bh=Math.max(8,H>>2);B1=tgt(bw,bh,false);B2=tgt(bw,bh,false)}gl.bindFramebuffer(gl.FRAMEBUFFER,S0.F);gl.viewport(0,0,W,H);return true};
POST.end=function(L,t){const bw=B1.w,bh=B1.h,nt=(typeof night!=='undefined'&&night)?1:0;
 pass(P1,B1,bw,bh,[S0.T],g=>{gl.uniform1i(g.u('t'),0);gl.uniform2f(g.u('px'),1/W,1/H);gl.uniform1f(g.u('th'),nt?.55:.82)});
 pass(P2,B2,bw,bh,[B1.T],g=>{gl.uniform1i(g.u('t'),0);gl.uniform2f(g.u('px'),1/bw,1/bh);gl.uniform2f(g.u('d'),1,0)});
 pass(P2,B1,bw,bh,[B2.T],g=>{gl.uniform1i(g.u('t'),0);gl.uniform2f(g.u('px'),1/bw,1/bh);gl.uniform2f(g.u('d'),0,1)});
 pass(P2,B2,bw,bh,[B1.T],g=>{gl.uniform1i(g.u('t'),0);gl.uniform2f(g.u('px'),1/bw,1/bh);gl.uniform2f(g.u('d'),2.2,0)});
 pass(P2,B1,bw,bh,[B2.T],g=>{gl.uniform1i(g.u('t'),0);gl.uniform2f(g.u('px'),1/bw,1/bh);gl.uniform2f(g.u('d'),0,2.2)});
 pass(P3,null,W,H,[S0.T,B1.T],g=>{gl.uniform1i(g.u('t'),0);gl.uniform1i(g.u('b'),1);gl.uniform2f(g.u('px'),1/W,1/H);gl.uniform1f(g.u('bk'),nt?.75:.45);gl.uniform1f(g.u('wm'),nt?1.18:1.0);gl.uniform1f(g.u('vg'),1.1);gl.uniform1f(g.u('tm'),(t*37)%100);});
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,null);gl.disableVertexAttribArray(P1.a);['aP','aN','aU'].forEach(n=>gl.enableVertexAttribArray(A[n]));gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.activeTexture(gl.TEXTURE0)};
POST.ok=true}catch(e){console.error('post off',e);POST.ok=false}})();
{const _r=render;render=function(now){const on=POST.begin&&POST.begin();_r(now);if(on){try{POST.end(null,now/1000)}catch(e){console.error('post err',e);POST.ok=false;gl.bindFramebuffer(gl.FRAMEBUFFER,null)}}}}

/* ---- your home: grows with the stage, and it is where you host ---- */
const HP3={x:10.4,y:22.4,w:4.6,h:4.2};let HS=+(new URLSearchParams(location.search).get('hs')||0);
addEventListener('message',e=>{const d=e.data||{};if(d.t==='home'){HS=+d.s||0;homeInit()}});
let HSOL=null;
function homeInit(){if(SC!=='town'||!D)return;if(HSOL){const i=solids.indexOf(HSOL);if(i>=0)solids.splice(i,1);HSOL=null}
 if(HS>=1){const a=HS===1?[HP3.x+1.5,HP3.y+1.2,1.6,1.4]:HS===2?[HP3.x+.7,HP3.y+.6,3.2,2.5]:HS===3?[HP3.x+.5,HP3.y+.5,3.6,2.7]:[HP3.x+.1,HP3.y+.3,4.4,3];HSOL=a;solids.push(a)}
 if(!D.poi.some(p=>p.id==='homeplot'))D.poi.push({id:'homeplot',n:HS?'Your Home':'Your plot',x:HP3.x+HP3.w/2-.8,y:HP3.y+HP3.h-.7,w:1.6,h:.6,sp:1,tex:null});
 else{const p=D.poi.find(p=>p.id==='homeplot');p.n=HS?'Your Home':'Your plot'}}
function homeDraw3(t,L){if(SC!=='town'||!D)return;const S=HS,ox=HP3.x,oz=HP3.y,mx=ox+HP3.w/2,mz=oz+HP3.h/2,nt=night;bind(WHITE);
 const B=(x,y,z,w,h,d,c,o)=>draw(BOX,M.chain(M.T(x,y,z),M.S(w,h,d)),Object.assign({c},o||{}));
 const win=(x,y,z,w,h)=>B(x,y,z,w,h,.04,nt?[1,.8,.45]:[.55,.7,.82],{e:nt?.9:.05});
 const glow=(x,y,z,r,c,a)=>{gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(x,y,z),M.RY(yaw),M.S(r,r,1)),{m:5,c,a});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)};
 // grass patch + path
 B(mx,.012,mz,HP3.w,.02,HP3.h,[.3,.5,.26]);B(mx,.02,oz+HP3.h-.6,.9,.02,1.4,[.62,.52,.4]);
 if(S===0){[[ox+.3,oz+.4],[ox+HP3.w-.3,oz+.4],[ox+.3,oz+HP3.h-.3],[ox+HP3.w-.3,oz+HP3.h-.3]].forEach(q=>B(q[0],.25,q[1],.08,.5,.08,[.5,.36,.22]));
  B(mx,.35,mz+.3,.07,.7,.07,[.5,.36,.22]);gl.depthMask(false);const lb=lbTex('🏡 FOR SALE');bind(lb.t);draw(BQ,M.chain(M.T(mx,1.05,mz+.3),M.RY(yaw),M.S(1.5,.38,1)),{m:2});bind(WHITE);gl.depthMask(true);return}
 if(S===1){draw(PYR,M.chain(M.T(mx-.2,0,mz-.3),M.S(.95,1.05,.9)),{c:[.78,.62,.38],s:.1});B(mx-.2,.35,mz+.18,.32,.7,.04,[.18,.14,.12]);
  const fx=mx+1.4,fz=mz+.6;for(let i=0;i<8;i++){const a=i/8*6.283;draw(BALL,M.chain(M.T(fx+Math.cos(a)*.28,.07,fz+Math.sin(a)*.28),M.S(.08,.06,.08)),{c:[.45,.43,.42]})}
  const f=1+Math.sin(t*11)*.12+Math.sin(t*17)*.08;draw(CONE,M.chain(M.T(fx,.08,fz),M.S(.13*f,.38*f,.13*f)),{c:[1,.6,.15],e:1.8});draw(CONE,M.chain(M.T(fx,.08,fz),M.S(.07,.22*f,.07)),{c:[1,.9,.4],e:2});glow(fx,.35,fz,2.2,[1,.6,.25],nt?.3:.06);
  [[-.5,.2],[.4,.7],[.3,-.55]].forEach(q=>draw(CYL,M.chain(M.T(fx+q[0],0,fz+q[1]),M.S(.12,.2,.12)),{c:[.4,.26,.15]}));return}
 const dw=S===2?3.2:S===3?3.6:4.4,dd=S===2?2.5:S===3?2.7:3,hh=S===2?1.4:S===3?2.5:2.8,x0=mx-dw/2,z0=oz+.55,wc=S===2?[.6,.42,.26]:S===3?[.42,.5,.62]:[.78,.7,.56],rc=S===2?[.62,.2,.16]:S===3?[.24,.28,.36]:[.2,.55,.5];
 B(mx,.05,z0+dd/2,dw+.5,.1,dd+.5,[.5,.46,.42]);B(mx,hh/2+.1,z0+dd/2,dw,hh,dd,wc,{s:.05});
 draw(PYR,M.chain(M.T(mx,hh+.1,z0+dd/2),M.S((dw+.5)/2,.8+dd*.12,(dd+.5)/2)),{c:rc,s:.2});
 B(mx,.5,z0+dd+.02,.5,.9,.06,[.28,.18,.12]);
 const ny=S===2?1:2;for(let k=0;k<ny;k++)for(const sx of(S===2?[-1,1]:[-1.3,1.3])){win(mx+sx*dw*.28,.75+k*1.15,z0+dd+.03,.5,.5)}
 if(S>=3&&S<4){B(mx,1.55,z0+dd+.35,dw*.6,.08,.7,[.5,.46,.42]);for(const sx of[-1,1])B(mx+sx*dw*.28,1.3,z0+dd+.7,.05,.5,.05,[.3,.3,.34])}
 if(S===4){for(const sx of[-1.7,-.6,.6,1.7])draw(CYL,M.chain(M.T(mx+sx,0,z0+dd+.5),M.S(.1,hh*.8,.1)),{c:[.82,.78,.7],s:.4});B(mx,hh*.8,z0+dd+.5,dw*.9,.1,.5,[.75,.7,.62]);
  B(mx,hh+.9,z0+dd/2,1.4,1.4,1.4,wc);draw(PYR,M.chain(M.T(mx,hh+1.6,z0+dd/2),M.S(1.0,.9,1.0)),{c:rc,s:.3});win(mx,hh+.9,z0+dd/2+.72,.4,.5);
  [[ox+.5,oz+HP3.h-.7],[ox+HP3.w-.5,oz+HP3.h-.7]].forEach(q=>{draw(CYL,M.chain(M.T(q[0],0,q[1]),M.S(.16,.5,.16)),{c:[.68,.68,.7]});draw(BALL,M.chain(M.T(q[0],.75,q[1]),M.S(.2,.25,.2)),{c:[.7,.7,.74],s:.3})});
  for(let i=0;i<6;i++){const hx=ox+.3+i*.78;B(hx,.2,oz+HP3.h-.1,.55,.4,.25,[.2,.45,.22])}}
 // chimney + smoke
 const cxm=mx+dw*.3;B(cxm,hh+.7,z0+dd*.4,.28,.7,.28,[.4,.36,.34]);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);for(let i=0;i<5;i++){const q=(t*.25+i/5)%1;draw(BQ,M.chain(M.T(cxm+Math.sin(q*5+i)*.15+q*.5,hh+1.1+q*1.5,z0+dd*.4),M.RY(yaw),M.S(.2+q*.6,.2+q*.6,1)),{m:5,c:[.85,.85,.88],a:.4*(1-q)})}gl.depthMask(true);
 // porch lantern
 const lx=mx+.55,lz=z0+dd+.15;draw(BALL,M.chain(M.T(lx,1.05,lz),M.S(.07,.09,.07)),{c:[1,.85,.5],e:nt?1.2:.1});if(nt)glow(lx,1.05,lz,1.0,[1,.8,.45],.3)}

let SAY=null;const BUB=new Map();
function bubTex(text){let b=BUB.get(text);if(b)return b;const c=document.createElement('canvas'),x=c.getContext('2d');c.width=512;const f='600 26px system-ui,sans-serif';x.font=f;const words=text.split(' '),ln=[];let cur='';words.forEach(w=>{const q=cur?cur+' '+w:w;if(x.measureText(q).width>440&&cur){ln.push(cur);cur=w}else cur=q});ln.push(cur);const h=ln.length*34+36;c.height=p2(h+16);x.font=f;x.fillStyle='#fffaf0';x.strokeStyle='#2a1f2e';x.lineWidth=4;const r=18;x.beginPath();x.moveTo(r,2);x.lineTo(510-r,2);x.quadraticCurveTo(510,2,510,r);x.lineTo(510,h-r);x.quadraticCurveTo(510,h,510-r,h);x.lineTo(280,h);x.lineTo(256,h+14);x.lineTo(240,h);x.lineTo(r,h);x.quadraticCurveTo(2,h,2,h-r);x.lineTo(2,r);x.quadraticCurveTo(2,2,r,2);x.fill();x.stroke();x.fillStyle='#120a14';x.textAlign='center';x.textBaseline='middle';ln.forEach((l,i)=>x.fillText(l,256,22+i*34+10));b={t:texCanvas(c),a:c.height/512};BUB.set(text,b);return b}
addEventListener('message',e=>{const d=e.data||{};if(d.t==='say'){SAY={n:d.n,text:String(d.text||'').slice(0,160),until:performance.now()+Math.min(6500,2200+String(d.text||'').length*55)}}});
function sayDraw(t){if(!SAY)return;if(performance.now()>SAY.until){SAY=null;return}const n=SAY.n==='You'?P:npcs.find(q=>q.n===SAY.n);if(!n)return;const b=bubTex(SAY.text),w=2.4;gl.depthMask(false);gl.disable(gl.DEPTH_TEST);bind(b.t);draw(BQ,M.chain(M.T(n.x,1.55,n.y||n.z),M.RY(yaw),M.S(w,w*b.a,1)),{m:2,e:.9});gl.enable(gl.DEPTH_TEST);gl.depthMask(true);bind(WHITE)}

function loop(now){requestAnimationFrame(loop);if(window.PAUSE){last=now;return}if(window.__lf&&now-window.__lf<15)return;window.__lf=now;
 if(D&&!window.__fx){window.__fx=1;if(blocked(P.x,P.z)){let ok=0;for(let r=.3;r<5&&!ok;r+=.3)for(let k=0;k<16&&!ok;k++){const x=P.x+Math.cos(k*.3927)*r,z=P.z+Math.sin(k*.3927)*r;if(!blocked(x,z)){P.x=x;P.z=z;cx=x;cz=z;ok=1}}}}const dt=Math.min(.05,(now-last)/1000||.016);last=now;window.__dt=dt;step(dt);try{render(now)}catch(e){document.getElementById('fps').textContent='err '+e;return}
 fa.push(dt*1000);if(fa.length>90)fa.shift();if(quality===2&&!window.__q&&fa.length>=30&&now>2000&&fa.reduce((a,b)=>a+b)/fa.length>19){quality=1;window.__q=1;try{size()}catch(e){}}if(now-nt>500){nt=now;const s=[...fa].sort((a,b)=>a-b);document.getElementById('fps').textContent=(fa.reduce((a,b)=>a+b)/fa.length).toFixed(1)+' ms · p95 '+s[Math.floor(s.length*.95)].toFixed(1)}}

/* v64: cut GL call overhead — dedupe redundant state calls and cull off-screen draws */
(function(){const g=gl;if(g.__fast)return;g.__fast=1;
 let ab=null,eb=null;const ob=g.bindBuffer.bind(g);g.bindBuffer=function(t,b){if(t===g.ARRAY_BUFFER){if(b===ab)return;ab=b}else if(t===g.ELEMENT_ARRAY_BUFFER){if(b===eb)return;eb=b}ob(t,b)};
 const ap=[],ovp=g.vertexAttribPointer.bind(g);g.vertexAttribPointer=function(i,s,t,n,st,of){const k=ap[i];if(k&&k[0]===ab&&k[1]===s&&k[2]===t&&k[3]===n&&k[4]===st&&k[5]===of)return;ap[i]=[ab,s,t,n,st,of];ovp(i,s,t,n,st,of)};
 const uc=new Map(),o1f=g.uniform1f.bind(g),o1i=g.uniform1i.bind(g),o3=g.uniform3fv.bind(g);
 g.uniform1f=function(l,v){if(uc.get(l)===v)return;uc.set(l,v);o1f(l,v)};
 g.uniform1i=function(l,v){if(uc.get(l)===v)return;uc.set(l,v);o1i(l,v)};
 g.uniform3fv=function(l,v){const c=uc.get(l);if(c&&c[0]===v[0]&&c[1]===v[1]&&c[2]===v[2])return;uc.set(l,[v[0],v[1],v[2]]);o3(l,v)};
 const oup=g.useProgram.bind(g);g.useProgram=function(p){oup(p)};
})();
var _drawOrig=draw;
draw=function(me,model,o){if(!window.__SHP&&VP){const sx=Math.hypot(model[0],model[1],model[2]),sy=Math.hypot(model[4],model[5],model[6]),sz=Math.hypot(model[8],model[9],model[10]),rr=Math.max(sx,sy,sz);
 if(rr<7){const r=rr*1.3+.35,x=model[12],y=model[13]+(YOFF||0),z=model[14],w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];
  if(w<-r)return;const cx_=VP[0]*x+VP[4]*y+VP[8]*z+VP[12],cy_=VP[1]*x+VP[5]*y+VP[9]*z+VP[13],mx=r*Math.hypot(VP[0],VP[4],VP[8]),my=r*Math.hypot(VP[1],VP[5],VP[9]);
  if(cx_<-w-mx||cx_>w+mx||cy_<-w-my||cy_>w+my)return}}
 return _drawOrig(me,model,o)};
