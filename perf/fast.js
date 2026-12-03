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
const _drawOrig=draw;
draw=function(me,model,o){if(!window.__SHP&&VP){const sx=Math.hypot(model[0],model[1],model[2]),sy=Math.hypot(model[4],model[5],model[6]),sz=Math.hypot(model[8],model[9],model[10]),rr=Math.max(sx,sy,sz);
 if(rr<7){const r=rr*1.3+.35,x=model[12],y=model[13]+(YOFF||0),z=model[14],w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];
  if(w<-r)return;const cx_=VP[0]*x+VP[4]*y+VP[8]*z+VP[12],cy_=VP[1]*x+VP[5]*y+VP[9]*z+VP[13],mx=r*Math.hypot(VP[0],VP[4],VP[8]),my=r*Math.hypot(VP[1],VP[5],VP[9]);
  if(cx_<-w-mx||cx_>w+mx||cy_<-w-my||cy_>w+my)return}}
 return _drawOrig(me,model,o)};
