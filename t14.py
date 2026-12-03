from playwright.sync_api import sync_playwright
from base import page
HIDE="(()=>{let e=$('wnext');while(e&&e!==document.body){if(getComputedStyle(e).position==='fixed'){e.style.display='none';break}e=e.parentElement}})()"
with sync_playwright() as p:
  b,pg,errs=page(p,390,820,tabs=True)
  pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(900);pg.evaluate(HIDE);pg.clock.run_for(600)
  print(pg.evaluate("$('storycard').innerText.replace(/\\n/g,' | ')"))
  pg.evaluate("$('storycard').querySelector('.go').click()");pg.clock.run_for(800)
  print('cut',pg.evaluate("[$('twpanel').style.display,$('twpt').textContent,PROG.story.intro]"));pg.screenshot(path='st_cut.png')
  pg.evaluate("document.querySelector('#twpbody button').click()");pg.clock.run_for(600)
  print(pg.evaluate("$('storycard').innerText.replace(/\\n/g,' | ')"));pg.screenshot(path='st_card.png')
  pg.evaluate("[...document.querySelectorAll('#storycard .ob button')][0].click()");pg.clock.run_for(300);pg.screenshot(path='st_chat.png')
  for n in ['Wildman','Sady','Dennis','Ronnie']:pg.evaluate("menuChat('%s')"%n)
  pg.clock.run_for(3000)
  print(pg.evaluate("[PROG.met.Wildman,PROG.met.Sady,PROG.story.ch,$('storycard').innerText.slice(0,120).replace(/\\n/g,' | ')]"),errs)
  print(pg.evaluate("[JSON.stringify(PROG.met),$('twpanel').style.display,TW.cut,STORY[PROG.story.ch-1].obj().map(o=>o.d).join(),getComputedStyle($('menu')).display,TW.open,!!MP]"))
  pg.evaluate('cmHide()');pg.screenshot(path='st_after.png');pg.evaluate("document.querySelector('#twpbody button').click()");pg.clock.run_for(300);pg.screenshot(path='st_after2.png');print(pg.evaluate("(()=>{const r=$('twpanel').getBoundingClientRect(),s=getComputedStyle($('twpanel'));return [r.top,r.height,s.zIndex,s.position,s.display,getComputedStyle($('menu')).zIndex,$('twpbody').innerText.slice(0,80)]})()"))
  b.close()
