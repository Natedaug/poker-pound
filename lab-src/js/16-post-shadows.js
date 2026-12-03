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

