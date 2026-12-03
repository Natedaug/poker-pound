// late_match.js FILE START... -> JSON array: for each UTF-16 start offset, the end offset (exclusive) of the block statement
// ({...}) that begins there, or -1 if none does. Used by pct_lighter2.py. Needs acorn (/opt/npm-tools).
const fs=require('fs');
const acorn=require(require.resolve('acorn',{paths:['/opt/npm-tools/node_modules',__dirname]}));
const walk=require(require.resolve('acorn-walk',{paths:['/opt/npm-tools/node_modules',__dirname]}));
const html=fs.readFileSync(process.argv[2],'utf8');
// the file is the whole page: parse its largest inline <script> and map offsets (page offsets in, page offsets out)
let best=null;for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){const o=m.index+8;if(!best||m[1].length>best.t.length)best={o,t:m[1]}}
const src=best.t,OFF=best.o;
const want=process.argv.slice(3).map(Number);
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true});
const ends=new Map();
walk.full(ast,n=>{if(n.type==='BlockStatement'&&!ends.has(n.start))ends.set(n.start,n.end)});
process.stdout.write(JSON.stringify(want.map(p=>ends.has(p-OFF)?ends.get(p-OFF)+OFF:-1)));
