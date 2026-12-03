'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const w=vm.createContext({});w.window=w;
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'game/index.html'),'utf8');
for(const match of html.matchAll(/<script src="js\/([^"?]+)(?:\?[^"]*)?"><\/script>/g)){
  if(['app.js','accounts.js'].includes(match[1]))continue;
  vm.runInContext(fs.readFileSync(path.join(root,'game/js',match[1]),'utf8'),w,{filename:match[1]});
}
const {MarketCycle:M,Economy:E,Commerce:C,Freeport:F,Expansion:X,LocalSave:S,Escort:G,Bargains:B,Leisure:L}=w;
const fresh=(preset='free')=>E.newGame(preset,'cycle');
const clone=s=>S.validate(JSON.parse(JSON.stringify(s)));
function advance(s){let row;while(!row)row=E.step(s);return row;}
function through(s,day){while(s.day<day)advance(s);}
{
  const P=w.PortDispatch, reports=new Set();
  for(const [id,event] of [['cold','boom'],['tow','risk'],['mold','breakthrough'],['gate',null]]){
    for(const path of [0,1])for(const ending of [0,1]){
      let s=E.newGame();
      if(event)s.event={id:event,left:1};
      if(id==='gate'){s.day=200;w.GameData.openGate(s);}
      assert.equal(P.offer(s),id);
      const before=s.cash,original=clone(s),start=id+'/open/'+path,reply=id+'/reply/'+ending;
      const broke=clone(s);broke.cash=0;assert.throws(()=>P.choose(broke,start));assert.equal(broke.dispatch,undefined);
      P.choose(s,start);
      const fee=before-s.cash;assert.ok(fee>0);
      assert.throws(()=>P.choose(s,start));assert.throws(()=>P.choose(s,reply));
      s=clone(s);assert.equal(advance(s).dispatchCost,fee);advance(original);assert.equal(s.cash,original.cash-fee);
      const alt=clone(s);P.choose(s,reply);P.choose(alt,reply);assert.equal(JSON.stringify(alt),JSON.stringify(s));
      assert.throws(()=>P.choose(s,reply));s=clone(s);
      const result=P.active(s);reports.add(result.report);
      assert.equal(s.rep,Math.max(0,Math.min(100,original.rep+result.rep)));
      const base=E.forecast(original),actual=E.forecast(s);
      assert.ok(Math.abs(actual.trade-base.trade*(1+result.trade/100))<=1);
      assert.ok(Math.abs(actual.facility-base.facility*(1+result.facility/100))<=1);
      if(result.perk==='tea')assert.ok(B.offers(s,'nereid','tea',10,true).some(o=>o.context==='grower'));
      if(result.perk==='escort')assert.equal(G.chance(0,s)-G.chance(0,original),15);
      if(result.perk==='patent')assert.equal(E.researchCost(s,'warp'),Math.ceil(E.researchCost(original,'warp')*.8));
      if(result.perk==='gate')assert.equal(C.gateFee({from:'sable',to:'opal'},s),0);
      assert.equal(advance(s).dispatchIncome||0,result.income);
      for(let day=1;day<4;day++){assert.ok(P.active(s));assert.equal(advance(s).dispatchIncome,undefined);}
      assert.equal(P.active(s),null);assert.equal(P.offer(s),null);
      through(s,s.dispatch.closed+6);assert.notEqual(P.offer(s),id);clone(s);
    }
  }
  assert.equal(reports.size,16);
  const s=E.newGame(),id=P.offer(s);P.choose(s,id+'/open/1');through(s,s.day+4);
  assert.equal(s.dispatch.closed,s.day);assert.throws(()=>P.choose(s,id+'/reply/0'));clone(s);
  through(s,s.day+6);const funds=s.cash;P.choose(s,P.offer(s)+'/open/pass');assert.equal(s.cash,funds);
  assert.equal(P.accounts(s).cost,0);clone(s);
  const bad=clone(s);bad.dispatch.id='bogus';assert.throws(()=>clone(bad));
  console.log('PASS all 16 port dispatch endings, four operating perks, expiry, decline, cooldown, single settlement and save replay.');
}
{
  const freight=w.Freight;
  const locked=E.newGame();assert.equal(freight.qualified(locked),false);
  assert.throws(()=>freight.accept(locked,'relay'));
  const archived=clone({...locked,campaign:{level:4}});
  assert.equal(freight.qualified(clone(archived)),true);
  const preDock={...archived};delete preDock.story;delete preDock.dockPage;
  assert.equal(clone(preDock).dockPage,'done');
  let s=E.newGame();s.cash=1e9;s.story.scene='completed';s.dockPage='done';
  for(const r of s.markets)E.merge(s,r.id,true);
  s.leisure.owned=L.catalog.map(i=>i.id);s.leisure.auction={invited:true,lot:null,history:[]};
  s.day=72;delete s.marketRules;delete s.cycleSince;
  s=clone(s);assert.equal(freight.nextCommission(s).id,'relay');
  const assets=JSON.stringify([s.cash,s.planets,s.mergers,s.leisure.owned,s.history]);
  M.activateToday(s);s=clone(s);
  assert.equal(M.phase(s).id,'conflict');assert.equal(M.phase(s,71).id,'calm');
  assert.equal(JSON.stringify([s.cash,s.planets,s.mergers,s.leisure.owned,s.history]),assets);
  assert.throws(()=>M.activateToday(s));
  assert.throws(()=>freight.accept(s,'beacon'));
  for(const [id,fee] of [['relay',32000],['archive',51000],['beacon',78000]]){
    freight.accept(s,id);s=clone(s);let paid=0;
    while(s.freight)paid+=advance(s).contract;
    assert.equal(paid,fee);assert.equal(advance(s).contract,0);s=clone(s);
  }
  assert.equal(s.sectorDeliveries,3);assert.equal(freight.nextCommission(s).id,'relay');
  const pending=E.newGame();pending.day=50;M.enroll(pending);M.activateToday(pending);
  assert.equal(M.phase(clone(pending)).id,'tight');
  console.log('PASS veteran D72 save, original chapter 4, same-day markets, three paid commissions and next circuit.');
}
{
  const D=w.GameData,s=E.newGame();
  s.day=199;
  const old=clone(s);old.day=240;
  assert.equal(C.availableGoods(s).length,9);
  assert.throws(()=>C.trade(s,'sable','coil',1,true));
  assert.throws(()=>C.schedule(s,'nereid','brine',[{good:'tea',qty:1}]));
  assert.throws(()=>E.trade(s,'VGT',1,true));
  assert.throws(()=>E.buyLand(s,'rill'));
  assert.throws(()=>C.charter(s));
  advance(s);assert.equal(s.day,200);
  assert.equal(s.planets.length,23);assert.equal(s.markets.length,14);assert.equal(C.availableGoods(s).length,30);
  const migrated=clone(old);
  assert.equal(migrated.cash,old.cash);assert.equal(migrated.planets.length,23);assert.equal(migrated.markets.length,14);
  assert.equal(JSON.stringify(clone(migrated)),JSON.stringify(migrated));
  const damaged=clone(s);damaged.planets.pop();assert.throws(()=>clone(damaged));
  s.cash=1e8;
  E.trade(s,'VGT',3,true);const fleet=E.fleet(s);
  E.merge(s,'VGT',true);assert.equal(E.fleet(s),fleet+2);
  assert.equal(s.planets.find(p=>p.id==='sable').owner,'player');
  E.buyLand(s,'rill');E.build(s,'rill','spaceport');
  C.schedule(s,'sable','opal',[{good:'coil',qty:1}]);
  const r=s.exchange.routes[0],funds=s.cash,cost=C.quote(s,'sable','coil').ask+500;
  C.departures(s);assert.equal(funds-s.cash,cost);assert.equal(r.cargo.cost,cost);
  const resumed=clone(s);C.departures(resumed);assert.equal(resumed.exchange.routes[0].trips,0);
  C.departures(resumed);assert.equal(resumed.exchange.routes[0].trips,1);
  C.register(s);const before=s.cash;C.charter(s);assert.equal(before-s.cash,90000);assert.throws(()=>C.charter(s));
  assert.equal(C.gateFee(r,clone(s)),200);assert.equal(C.salesFactor(r,s),1.10);
  assert.equal(C.gateFee({from:'sable',to:'brine'},s),0);
  for(const level of ['crisis','siege']){
    const normal=E.newGame(),hard=E.newGame('free','classic',level),d=D.difficulties[level];
    assert.equal(E.forecast(hard).fleetCost,Math.round(E.forecast(normal).fleetCost*d.upkeep/100));
    assert.equal(G.risk(1,hard)-G.risk(1,normal),d.risk);
    assert.equal(E.researchCost(hard,'warp'),Math.ceil(E.researchCost(normal,'warp')*d.research/100));
    E.raiseDifficulty(normal,level);assert.equal(clone(normal).difficulty,level);
    assert.throws(()=>E.raiseDifficulty(normal,'standard'));
  }
  console.log('PASS D199 gate lock, D200 opening, D240 migration, new markets and ownership, gate cost/transit, charter and two difficulty levels.');
}
function settleLot(s){
  const lot=s.leisure.auction.lot;
  for(let n=0;n<300&&s.leisure.auction.lot===lot;n++)F.round(s,lot.id);
  assert.notEqual(s.leisure.auction.lot,lot);
}
{
  const s=S.validate(JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/v10-in-transit.json'),'utf8')));
  assert.equal(s.marketRules,'classic');assert.equal(s.cycleSince,1);assert.equal(s.security.bounty,0);
  assert.ok(s.exchange.routes[0].cargo);assert.equal(s.leisure.auction.lot.alliance,null);
  through(s,102);
  // v1.6 deliberately changes escort wages and recovery. Pin the new continuation
  // while retaining the untouched v1.0 fixture and verifying save/load replay.
  const extras=new Set(['marketRules','cycleSince','bounty','alliance','fatigue','distress']);
  const original=JSON.stringify(s,(k,v)=>extras.has(k)?undefined:v);
  assert.equal(crypto.createHash('sha256').update(original).digest('hex'),'1fcb540876c3e9629634e153a0914b405fafdbc30098165d28989dd9700fa9f0');
  M.enroll(s);assert.equal(s.cycleSince,121);assert.equal(M.live(s),false);assert.throws(()=>M.enroll(s));
  through(s,121);assert.equal(M.phase(s).id,'tight');assert.equal(M.phase(s,120).id,'calm');
  const bad=clone(s);bad.marketRules='random';assert.throws(()=>clone(bad));
  console.log('PASS v1.0 in-flight save: 90-day continuation matches v1.6 escort balance digest; delayed enrollment survives load.');
}
{
  for(const [route,expected] of [[false,58612],[true,66506]]){
    const s=E.newGame('free','classic'),start=s.cash;
    if(route)C.schedule(s,'nereid','lyra',[{good:'tea',qty:10}]);
    through(s,s.day+90);assert.equal(s.cash-start,expected);
  }
  const s=fresh('debt'),ref=E.newGame('debt','classic');
  through(s,30);through(ref,30);
  assert.equal(M.left(s.day),1);assert.equal(M.phase(s).id,'calm');
  const last=advance(s),base=advance(ref);assert.equal(last.net,base.net);assert.equal(s.seed,ref.seed);
  assert.equal(s.day,31);assert.equal(M.phase(s).id,'tight');assert.equal(M.left(s.day),30);
  assert.equal(s.logs.filter(l=>l.day===31&&l.title.includes('은하 경제 국면')).length,1);
  const f=E.forecast(s),normal=E.forecast(ref);
  assert.equal(f.fleetCost,Math.round(normal.fleetCost*1.15));assert.equal(f.landCost,Math.round(normal.landCost*1.15));
  assert.equal(X.interest(s),Math.ceil(s.management.debt*.001725));
  s.story.debt=20000;const oldCash=s.cash,oldDebt=s.management.debt,row=advance(s);
  assert.equal(s.story.debt,20023);assert.equal(s.management.debt,oldDebt+row.interest);
  assert.equal(s.cash,oldCash+row.net+row.interest);
  let bargains=0,distressed=0;
  for(let n=1;n<=120;n++){
    s.dealSerial=n;s.seed=n;
    const offers=B.offers(s,'nereid','tea',10,true);
    assert.equal(new Set(offers.map(o=>o.id)).size,4);
    if(offers.some(o=>o.context==='liquidation'))bargains++;
    const lot=F.nextLot(s,null);
    if(lot.distress){distressed++;assert.equal(lot.start,Math.ceil(L.get(lot.id).price*.65/1000)*1000);}
  }
  assert.ok(bargains>30&&bargains<90);assert.ok(distressed>30&&distressed<90);
  through(s,61);ref.day=61;assert.equal(M.phase(s).id,'conflict');
  assert.equal(G.risk(4,s)-G.risk(4,ref),10);
  for(const good of C.availableGoods(s)){
    for(const port of [good.origin,good.hub]){
      const q=C.quote(s,port,good.id),plain=C.quote(ref,port,good.id);
      const boosted=['gear','sensor','essence'].includes(good.id)&&port===good.hub;
      assert.equal(q.bid,boosted?Math.round(plain.bid*1.18):plain.bid);
      assert.ok(q.ask>q.bid);
    }
  }
  G.encounter(s,{grade:2,guard:2,to:'eir'},()=>0);
  assert.equal(E.forecast(s).bounty,250);
  const resumed=clone(s),cash=s.cash,bountyRow=advance(s);advance(resumed);
  assert.equal(s.cash,cash+bountyRow.net+bountyRow.interest);
  assert.equal(bountyRow.bounty,250);assert.equal(E.forecast(s).bounty,0);
  assert.equal(JSON.stringify(s),JSON.stringify(resumed));
  through(s,91);assert.equal(M.phase(s).id,'calm');assert.equal(s.quarters.at(-1).bounty,250);
  console.log('PASS opening/90-day anchors, D31/D61/D91, rates, supply offers, reserve prices, bids, single bounty and quarter.');
}
{
  const s=fresh();s.cash=1e9;
  // Keep HEL and its planet available to exercise competitor-owned market pricing at stage 3.
  for(const id of ['TOW','POL','ARC','LUX','SEL','AXM','NVA','HEL']){
    const r=s.markets.find(x=>x.id===id),count=s.mergers.length;
    const percent=[0,0,5,5,12,12,20,20][count];
    assert.equal(M.premium(s),percent);
    const remaining=s.planets.find(p=>M.rivalPort(s,p.id));
    if(remaining){
      const standard=clone(s);standard.marketRules='classic';
      const before=C.quote(standard,remaining.id,'tea'),after=C.quote(s,remaining.id,'tea');
      assert.equal(after.bid,before.bid);
      if(count>=6)assert.ok(after.ask>before.ask);else assert.equal(after.ask,before.ask);
      let poor=0;
      for(let n=0;n<100;n++){
        s.dealSerial=n;
        if(B.offers(s,remaining.id,'tea',10,false).some(o=>o.context==='defense'))poor++;
        assert.ok(!B.offers(s,'nereid','tea',10,false).some(o=>o.context==='defense'));
      }
      if(count>=4)assert.ok(poor>10&&poor<50);else assert.equal(poor,0);
    }
    const friendly=count%2===1;
    if(friendly)E.trade(s,id,50,true);
    const want=Math.ceil((100-r.shares)*r.price*(friendly?1:1.30))+r.price*(18+percent);
    assert.equal(E.mergerCost(r,!friendly,s),want);
    const under=clone(s);under.cash=want-1;assert.throws(()=>E.merge(under,id,!friendly));assert.equal(under.mergers.length,count);
    const cash=s.cash;E.merge(s,id,!friendly);assert.equal(cash-s.cash,want);
  }
  console.log('PASS all 8 actual M&A settlements, tiers 0/1/2/3, rival-only negotiation pressure and tier-3 asks.');
}
{
  const s=fresh('broker');s.cash=1e9;
  const a=s.leisure.auction,first=a.lot;
  F.start(s,first.id,first.start);F.bid(s,first.id,Math.max(...first.quotes)+1000);
  // Find a reproducible company seed where the actual next listing forms an alliance.
  const probe=clone(s);probe.leisure.owned.push(first.id);
  probe.leisure.auction.history=[{day:s.day,id:first.id,winner:'player',amount:first.current,bid:first.current}];
  let formed=0,chosen;
  for(let seed=1;seed<=120;seed++){
    probe.seed=seed;
    if(F.nextLot(probe,first.id).alliance!==null){formed++;chosen=seed;}
  }
  assert.ok(formed>30&&formed<90);s.seed=chosen;
  settleLot(s);assert.equal(a.history[0].winner,'player');
  const lot=a.lot,pair=lot.alliance,partner=(pair+1)%3,third=(pair+2)%3,price=L.get(lot.id).price;
  assert.notEqual(pair,null);F.start(s,lot.id,lot.start);
  const high=Math.max(...lot.quotes,Math.ceil(price*1.5/1000)*1000)+1000;
  F.bid(s,lot.id,high);
  const capped=clone(s),max=lot.quotes[pair]+lot.quotes[partner];
  F.round(capped,lot.id);F.bid(capped,lot.id,max+1000);settleLot(capped);
  assert.equal(capped.leisure.auction.history[0].winner,'player');
  const funding=s.cash;F.round(s,lot.id);
  assert.match(lot.leader,/ \+ /);assert.equal(s.cash,funding+high);
  const step=Math.max(1000,Math.round(lot.start*.02/1000)*1000);
  const min=high+Math.max(1000,Math.ceil(lot.start*.035/1000)*1000);
  assert.equal(lot.current,Math.min(lot.quotes[pair]+lot.quotes[partner],min+(pair+partner+1)*step));
  const resumed=clone(s);settleLot(s);settleLot(resumed);
  assert.equal(JSON.stringify(resumed),JSON.stringify(s));
  assert.equal(a.history[0].winner,lot.leader);assert.equal(a.lot.fatigue,pair);
  const ref=clone(s);ref.leisure.auction.history=[];const normal=F.nextLot(ref,lot.id);
  for(const i of [pair,partner])assert.equal(a.lot.quotes[i],Math.floor(normal.quotes[i]*.55/1000)*1000);
  assert.equal(a.lot.quotes[third],normal.quotes[third]);
  F.start(s,a.lot.id,a.lot.start);settleLot(s);assert.equal(a.lot.fatigue,null);assert.equal(a.lot.alliance,null);
  console.log('PASS real player win → probabilistic coalition → joint cap/raise, escrow refund → 1-lot fatigue → recovery, including round-trip saves.');
}
