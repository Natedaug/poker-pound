"""ct113 (loadlight, responsiveness): open panels first, fill them on the next frame.
Tapping the Collection tab used to build the whole shop/Collection DOM inside the tap handler (130-500 ms at 4x CPU) before the panel showed.
Now the panel opens at once and drawShop() runs after the next paint (requestAnimationFrame + setTimeout 0), so the tap gives visible feedback in one frame. Same content, same result.
Text patch with asserts (no behaviour change otherwise). Runs before pct112. Script-relative paths only."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
old="if(t==='coll'){drawShop();$('shoppanel').style.display='flex';sync();return}"
new="if(t==='coll'){$('shoppanel').style.display='flex';sync();requestAnimationFrame(()=>setTimeout(()=>{try{drawShop()}catch(e){console.error(e)}},0));return}"
assert t.count(old)==1,'ct113: tab handler not found'
open(F,'w',encoding='utf-8').write(t.replace(old,new))
print('ct113: Collection tab opens first, fills next frame')
