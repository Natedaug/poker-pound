from playwright.sync_api import sync_playwright
from base import page
M="""window.__c=[];sb={from(){return {select(){return this},order(){return this},limit(){return this},eq(){return this},in(){return this},gt(){return this},then(r){return Promise.resolve({data:[]}).then(r)}}},auth:{},channel(){return {on(){return this},subscribe(){return this},track(){}}}};
const BD={week:'2026-11-02',entrants:3,rows:[{rk:1,id:'u2',username:'Ana',avatar:'🦊',place:1,field:45,hands:61},{rk:2,id:'u1',username:'Me',avatar:'🙂',place:4,field:45,hands:50}],mine:%s};
rpc=async(f,a)=>{__c.push([f,JSON.stringify(a||{})]);if(f==='tourney_board'){return a&&a.wk?{week:a.wk,entrants:5,rows:[],mine:{rk:2,place:3,field:45,hands:40,claimed:false,done:true}}:BD}if(f==='tourney_claim')return {rank:2,amount:25000,bankroll:30000};if(f==='tourney_enter')return true;return null};
ACC={id:'u1',username:'Me',avatar:'🙂',color:'#123456',bankroll:5000};"""
with sync_playwright() as p:
  for tag,mine in [('none','null'),('done',"{rk:2,place:4,field:45,hands:50,claimed:false,done:true}")]:
    b,pg,errs=page(p,390,820)
    pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(500)
    pg.evaluate(M%mine);pg.evaluate("$('blb').click()");pg.clock.run_for(600)
    pg.evaluate("$('lbt-wk').click()");pg.clock.run_for(800);pg.screenshot(path='wk_%s.png'%tag)
    print(tag,pg.evaluate("[$('lbt-wk').classList.contains('on'),$('lblist').innerText.slice(0,300)]"))
    if tag=='done':
      pg.evaluate("$('wkclaim').click()");pg.clock.run_for(400);print(pg.evaluate("[ACC.bankroll,__c.map(x=>x[0]).join()]"))
    if tag=='none':
      pg.evaluate("$('wkgo').click()");pg.clock.run_for(1500)
      print(pg.evaluate("[!!MP,MP&&MP.tour&&[MP.tour.name,MP.tour.wk,MP.tour.field,START]]"),pg.evaluate("__c.map(x=>x[0]).join()"))
    print(errs);b.close()
with sync_playwright() as p:
    b,pg,errs=page(p,390,820)
    pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(500)
    pg.evaluate(M%'null');pg.evaluate("wkPlay()");pg.clock.run_for(1500)
    pg.evaluate("P[ME].place=7;showTourEnd()");pg.clock.run_for(300)
    print('fin',pg.evaluate("__c.filter(x=>x[0]==='tourney_finish')"),errs)
    pg.evaluate("exitTable()");pg.clock.run_for(300);print(pg.evaluate("__c.filter(x=>x[0]==='tourney_finish').length"))
    b.close()
