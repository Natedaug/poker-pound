// late_split.js IN.js LATE.json OUTDIR -> writes OUTDIR/core.js and OUTDIR/<group>.js, prints {groups:[{name,world,blocks}]}.
// A "block" is the source from one top-level header comment line (/* ---------- ... */ at the start of a line, between
// top-level statements) up to the next such header. Each late.json entry is the start of one header line and must match
// exactly one block (exit 3 otherwise); the entries must be in source order (exit 4 otherwise).
const fs=require('fs'),path=require('path');
const acorn=require(require.resolve('acorn',{paths:['/opt/npm-tools/node_modules',__dirname]}));
const [,,inp,cfg,out]=process.argv;
const src=fs.readFileSync(inp,'utf8'),late=JSON.parse(fs.readFileSync(cfg,'utf8'));
const comments=[];
acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true,onComment:(blk,text,s,e)=>comments.push({blk,s,e})});
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true});
const top=ast.body.map(n=>[n.start,n.end]);
const inTop=p=>top.some(([a,b])=>p>=a&&p<b);          // comment sits inside a statement -> not a block header
const heads=[];
for(const c of comments){
  if(!c.blk||inTop(c.s))continue;
  if(c.s>0&&src[c.s-1]!=='\n')continue;
  const line=src.slice(c.s,src.indexOf('\n',c.s)<0?src.length:src.indexOf('\n',c.s));
  if(!/^\/\* ?(-{5,}|={5,})/.test(line))continue;
  heads.push({s:c.s,line});
}
const blocks=heads.map((h,i)=>({s:h.s,e:i+1<heads.length?heads[i+1].s:src.length,line:h.line}));
// strip the comment delimiters so entries can start at "----------"
const key=l=>l.replace(/^\/\* ?/,'');
const find=h=>{const m=blocks.filter(b=>key(b.line).startsWith(h));if(m.length!==1){console.error('late.json entry matches '+m.length+' blocks: '+h);process.exit(3)}return m[0]};
const picked=new Set();const last={0:-1,1:-1};
const res={groups:[]};
for(const g of late.groups){
  const bs=g.blocks.map(find);
  for(const b of bs){const w=g.world?1:0;if(b.s<last[w]||picked.has(b)){console.error('late.json order/duplicate problem at: '+b.line.slice(0,80));process.exit(4)}last[w]=b.s;picked.add(b)}
  fs.mkdirSync(path.join(out),{recursive:true});
  fs.writeFileSync(path.join(out,g.name+'.js'),bs.map(b=>src.slice(b.s,b.e)).join(''));
  res.groups.push({name:g.name,world:!!g.world,blocks:g.blocks});
}
let core='',pos=0;
for(const b of [...picked].sort((a,b)=>a.s-b.s)){core+=src.slice(pos,b.s);pos=b.e}
core+=src.slice(pos);
fs.writeFileSync(path.join(out,'core.js'),core);
process.stdout.write(JSON.stringify(res));
