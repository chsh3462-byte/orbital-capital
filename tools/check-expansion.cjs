'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const runtime=vm.createContext({});runtime.window=runtime;
const modules=['horizon-content','market-cycle','data','dock-story','handover-script','handover','roulette','collection','registry','salon','freeport','leisure','expansion','staff','escort','bargains','commerce','freight','dispatch','news-catalog','sector-news','economy','storage'];
for(const file of modules)vm.runInContext(fs.readFileSync(path.join(__dirname,'../game/js',file+'.js'),'utf8'),runtime,{filename:file+'.js'});
const {Economy:E,Expansion:X,Commerce:C,Escort:G,Freeport:F,Leisure:L,LocalSave:S}=runtime;
const clone=s=>S.validate(JSON.parse(JSON.stringify(s)));
const day=s=>{let row;while(!row)row=E.step(s);return row;};
function acquire(s,id){s.cash=10000000;E.merge(s,id,true);return s;}

for(const id of Object.keys(X.presets)){
  const s=E.newGame(id),p=X.presets[id];
  assert.equal(s.cash,p.cash);assert.equal(E.fleet(s),p.fleet);assert.equal(s.management.debt,p.debt||0);
  assert.equal(X.score(s).days,0);assert.equal(X.score(s).perDay,null);assert.equal(X.score(s).growthPerDay,null);
  assert.equal(s.planets.length,9);assert.equal(s.markets.length,8);clone(s);
  const resumed=clone(s);for(let i=0;i<90;i++){day(s);day(resumed);}
  assert.equal(JSON.stringify(s),JSON.stringify(resumed));assert.equal(X.score(s).days,90);clone(s);
  console.log('PASS: '+id+' start, 90-day deterministic replay, save, fleet='+E.fleet(s)+', cash='+s.cash+', debt='+s.management.debt);
}
assert.throws(()=>E.newGame('unknown'));
{
  const s=E.newGame('debt'),before=s.cash,debt=s.management.debt;
  const row=day(s);assert.equal(row.interest,180);assert.equal(s.management.debt,debt+180);
  assert.equal(s.cash,before+row.net+row.interest);assert.equal(row.net,row.revenue-row.cost);
  const w=X.worth(s);X.repay(s,10000);assert.equal(s.management.debt,debt+180-10000);assert.equal(X.worth(s),w);
  const intact=JSON.stringify(s);assert.throws(()=>X.repay(s,1.5));assert.throws(()=>X.repay(s,999999));assert.equal(JSON.stringify(s),intact);
  s.cash=200000;X.repay(s,s.management.debt);assert.equal(day(s).interest,0);clone(s);
}
{
  const s=E.newGame('broker');assert.equal(C.freeShips(s),0);assert.throws(()=>C.schedule(s,'nereid','lyra',[{good:'tea',qty:1}]));
  E.trade(s,'HEL',10,true);assert.equal(E.forecast(s).dividend,Math.floor(10*s.markets[0].price*.002*1.2));
  E.research(s,'ai');assert.equal(C.freeShips(s),1);clone(s);
  const t=E.newGame('frontier');assert.equal(t.exchange.routes[0].grade,4);assert.equal(G.risk(4,t),54);assert.equal(G.payroll(t),260);
  const normal=clone(t);normal.management.preset='free';C.departures(t);C.departures(normal);
  C.departures(t);C.departures(normal);assert.equal(t.exchange.sales,Math.round(normal.exchange.sales*1.25));
}
for(const id of Object.keys(X.passives)){
  const s=E.newGame();if(runtime.GameData.rivals.find(r=>r.id===id).galaxy){s.day=runtime.GameData.unlockDay(runtime.GameData.rivals.find(r=>r.id===id).galaxy);runtime.GameData.openGate(s);}const r=s.markets.find(r=>r.id===id);s.cash=10000000;
  E.trade(s,id,100,true);assert.equal(X.active(s).length,0);
  const cost=E.mergerCost(r,false);assert.equal(cost,r.price*18);
  const cash=s.cash;s.cash=cost-1;assert.throws(()=>E.merge(s,id,false));assert.equal(X.active(s).length,0);
  s.cash=cash;E.merge(s,id,false);assert.equal(s.cash,cash-cost);assert.equal(X.active(s)[0].id,id);
  assert.throws(()=>E.merge(s,id,true));const c=clone(s);assert.equal(X.active(c).length,1);
  assert.equal(JSON.stringify(c),JSON.stringify(clone(c)));
}
{
  const s=E.newGame();s.markets[0].shares=10;const base=E.forecast(s);acquire(s,'NVA');
  assert.equal(E.forecast(s).dividend,Math.floor(10*s.markets[0].price*.002*1.15));
  const cost=E.researchCost(s,'ai');acquire(s,'AXM');assert.equal(E.researchCost(s,'ai'),Math.ceil(cost*.88));
  acquire(s,'TOW');assert.equal(E.forecast(s).fleetCost,Math.round(E.fleet(s)*480*.85));
  const max=C.capacity(s);acquire(s,'SEL');assert.equal(C.capacity(s),max+4);
  G.hire(s,3);acquire(s,'ARC');assert.equal(G.payroll(s),368);assert.equal(G.chance(3,s),97);
  const without=clone(s);without.markets.find(r=>r.id==='ARC').acquired=false;
  const route={grade:4,guard:0,to:'serein'};
  assert.equal(G.encounter(s,route,(()=>{const a=[0,.20];return()=>a.shift()??0;})()),0);
  assert.ok(G.encounter(without,route,(()=>{const a=[0,.20,0];return()=>a.shift();})())>0);
  acquire(s,'POL');acquire(s,'LUX');
  for(const good of ['tea','essence','glass','wick','salt']){
    const old=E.newGame(),q=C.quote(s,'nereid',good),original=C.quote(old,'nereid',good);
    assert.ok(q.ask<original.ask);assert.equal(q.bid,original.bid);assert.ok(q.ask>q.bid);
    const cash=s.cash;C.trade(s,'nereid',good,2,true);assert.equal(cash-s.cash,q.ask*2);
    const offers=runtime.Bargains.offers(s,'nereid',good,3,true),oldOffers=runtime.Bargains.offers(old,'nereid',good,3,true);
    assert.ok(offers.every((o,i)=>o.total<=oldOffers[i].total));
  }
  const h=E.newGame(),trade=E.forecast(h).trade;acquire(h,'HEL');assert.equal(E.forecast(h).trade,Math.round(trade*1.1));
  assert.ok(base.dividend>0);
  for(let d=1;d<=60;d++){
    s.day=d;
    for(const good of ['tea','essence','glass','wick','salt'])for(const place of ['nereid','mira','serein']){
      const q=C.quote(s,place,good),offers=runtime.Bargains.offers(s,place,good,20,true);
      assert.ok(offers.every(o=>o.price>Math.round(q.bid*1.03)),'discounted same-port negotiation must retain a spread');
    }
  }
}
{
  const s=E.newGame(),ships=L.catalog.filter(i=>L.source(i)==='hangar'),art=L.catalog.filter(i=>L.source(i)==='market'),relics=L.catalog.filter(i=>L.source(i)==='auction');
  s.leisure.owned=art.slice(0,4).map(i=>i.id);assert.equal(X.collection(s).rep,0);
  s.leisure.owned.push(art[4].id);assert.equal(X.collection(s).rep,1);
  s.leisure.owned.push(...ships.slice(0,5).map(i=>i.id));
  s.leisure.owned.push(...relics.slice(0,5).map(i=>i.id));assert.ok(X.collection(s).rep>=3);assert.equal(X.collection(s).rebate,.01);
  const premium=relics.find(i=>i.price>=1000000);s.leisure.owned.push(premium.id);assert.equal(X.collection(s).rebate,.03);
  assert.equal(X.collection(s).cruise,0);L.display(s,ships[0].id);
  const c=X.collection(s),before=s.cash,rep=s.rep;assert.ok(c.cruise>0);
  const row=day(s);assert.equal(row.cruise,c.cruise);assert.equal(s.cash,before+row.net);assert.equal(s.rep,rep);
  const funds=s.cash;for(let i=0;i<10;i++)L.display(s,ships[0].id);assert.equal(s.cash,funds);assert.equal(X.collection(s).cruise,c.cruise);
  assert.equal(X.collection(clone(s)).rep,c.rep);
  s.leisure.owned=L.catalog.map(i=>i.id);assert.equal(X.collection(s).rep,18);assert.equal(X.collection(s).rebate,.08);assert.equal(X.score(s).collected,270);
  s.management.preset='broker';assert.equal(X.auctionRebate(s),.10);clone(s);
}
{
  const s=E.newGame('broker');s.cash=1000000;const lot=s.leisure.auction.lot;
  F.start(s,lot.id,Math.ceil(L.get(lot.id).price/2000)*1000);F.bid(s,lot.id,1000000);
  const cash=s.cash;F.round(s,lot.id);F.round(s,lot.id);
  assert.equal(s.cash,cash+30000);assert.equal(s.management.auctionIncome,30000);
  assert.ok(s.leisure.owned.includes(lot.id));assert.throws(()=>F.round(s,lot.id));
  const replay=clone(s),before=replay.cash,row=day(replay);
  assert.equal(row.auctionIncome,30000);assert.equal(replay.cash,before+row.net-30000);assert.equal(day(replay).auctionIncome,0);
  clone(replay);
}
{
  const s=E.newGame();assert.equal(X.worth(s),199500);s.story.debt=1000;s.exchange.arrears=2000;
  s.management.debt=3000;assert.equal(X.worth(s),193500);
  const before=X.worth(s);C.trade(s,'nereid','tea',3,true);const q=C.quote(s,'nereid','tea');
  assert.equal(X.worth(s),before-3*(q.ask-q.bid));
  const old=E.newGame();acquire(old,'TOW');L.purchase(old,'courier','hangar');L.display(old,'courier');
  delete old.management;delete old.runArchive;
  const original={cash:old.cash,day:old.day,mergers:JSON.stringify(old.mergers),owned:JSON.stringify(old.leisure.owned)};
  const loaded=clone(old);assert.equal(loaded.cash,original.cash);assert.equal(loaded.day,original.day);
  assert.equal(JSON.stringify(loaded.mergers),original.mergers);assert.equal(JSON.stringify(loaded.leisure.owned),original.owned);
  assert.equal(X.score(loaded).growthPerDay,null);assert.equal(X.score(loaded).legacy,true);
  assert.equal(JSON.stringify(clone(loaded)),JSON.stringify(loaded));
  const next=E.newGame('debt');next.runArchive=[X.score(loaded),X.score(s)];clone(next);
  for(const mutation of [s=>s.management.preset='fake',s=>s.management.debt=-1,s=>s.management.auctionIncome=NaN,s=>s.management.startDay=s.day+1,s=>s.story.baseFleet=0,s=>s.runArchive=[{cash:1}]]){
    const bad=clone(E.newGame());mutation(bad);assert.throws(()=>S.validate(bad));
  }
}
runtime.PixelArt={thumb:()=>''};
for(const file of ['exchange-ui','ui','records'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../game/js',file+'.js'),'utf8'),runtime);
for(const id of Object.keys(X.presets)){
  const s=E.newGame(id);assert.match(runtime.Records.view(s,'operations'),/경영 성적표/);
  assert.match(runtime.UI.finance(s,'day'),/유람 매출/);assert.match(runtime.UI.finance(s,'quarter'),/구조조정 이자/);
  assert.match(X.benefitsView(s),/경영 프리셋/);assert.match(X.presetsView(true),/자동 저장/);
  for(const r of s.markets)assert.match(runtime.UI.stockDetail(s,r.id),/영구 특전/);
}
console.log('PASS: all 20 acquisition gates/effects, interest/repayment, collection thresholds/caps, exhibition settlement, auction refund once, worth, legacy migration, archive validation and UI rendering.');
