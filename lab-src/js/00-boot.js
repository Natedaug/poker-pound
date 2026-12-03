const cv=document.getElementById('cv');let gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});
const hint=document.getElementById('hint');
if(!gl){document.body.innerHTML='<p style="padding:20px">WebGL is not available here.</p>';PM({t:'nogl'})}
