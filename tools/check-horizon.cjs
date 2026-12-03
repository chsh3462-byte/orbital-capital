'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
function runtime(read){
  const w=vm.createContext({});w.window=w;
  const html=read('game/index.html');
  for(const [,file] of html.matchAll(/<script src="js\/([\w-]+)\.js[^\"]*"><\/script>/g))if(!['app','accounts'].includes(file))vm.runInContext(read('game/js/'+file+'.js'),w,{filename:file});
  return w;
}
const w=runtime(p=>fs.readFileSync(path.join(root,p),'utf8'));
const {Economy:E,Commerce:C,Expansion:X,GameData:D,LocalSave:S,Escort:G,Leisure:L,Freeport:F,PortDispatch:P}=w;
const clone=s=>S.validate(JSON.parse(JSON.stringify(s)));
const day=s=>{let r;while(!r)r=E.step(s);return r;};
const through=(s,n)=>{while(s.day<n)day(s);};
assert.equal(Object.keys(D.galaxies).length,6);assert.equal(D.planets.length,39);assert.equal(D.rivals.length,20);assert.equal(C.goods.length,54);assert.equal(w.HorizonContent.stars.length,12);
assert.equal(L.catalog.length,270);assert.equal(w.NewsCatalog.templates.length,68);assert.equal(Object.keys(P.cases).length,12);
for(const list of [D.planets,D.rivals,C.goods,L.catalog,w.HorizonContent.stars])assert.equal(new Set(list.map(x=>x.id)).size,list.length);
for(const g of C.goods){assert.ok(C.port(g.origin));assert.ok(C.port(g.hub));assert.ok((g.unlockDay||200)>=D.unlockDay(C.port(g.hub).galaxy||'astra'));}
const sprites=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(path.join(root,'game/assets/sprites.js'),'utf8'),sprites);
const hashes=new Set();for(const i of w.HorizonContent.items){const f=path.join(root,'game',sprites.window.SPRITES[i.art].src);hashes.add(crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'));}assert.equal(hashes.size,120);
{
  let s=E.newGame();s.cash=2e8;
  for(const [n,ports,firms,goods] of [[199,9,8,9],[200,23,14,30],[259,23,14,30],[260,31,17,42],[319,31,17,42],[320,39,20,54]]){
    through(s,n);assert.equal(s.planets.length,ports);assert.equal(s.markets.length,firms);assert.equal(C.availableGoods(s).length,goods);
    assert.equal(JSON.stringify(clone(s)),JSON.stringify(s));const before=JSON.stringify(s);D.openGate(s);assert.equal(JSON.stringify(s),before);
    if(n>=200)assert.ok(s.news);
    for(const g of C.availableGoods(s)){
      const q=C.quote(s,g.origin,g.id);assert.ok(q.ask>q.bid&&q.bid>0);
      assert.equal(w.Bargains.offers(s,g.origin,g.id,10,true).length,4);
    }
  }
  const a=clone(s),b=clone(s);through(a,730);for(let n=0;n<410;n++){day(b);Object.assign(b,clone(b));}assert.equal(JSON.stringify(a),JSON.stringify(b));
  for(const r of D.rivals){s.cash=1e10;E.merge(s,r.id,true);}assert.equal(X.active(s).length,20);assert.equal(E.weights(s).player,100);clone(s);
  const bad=clone(s);bad.planets.pop();assert.throws(()=>clone(bad));const duplicate=clone(s);duplicate.horizonUnlocked.push('aurora');assert.throws(()=>clone(duplicate));
}
console.log('PASS six galaxy boundaries, 54 goods, all 20 mergers, 730-day save replay and damaged-save rejection.');
{
  // Captured from d2bee4e with all 150 pieces, a paid in-flight shipment and one merger.
  for(const n of [199,205,330]){
    const s=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/v15-d'+n+'.json'),'utf8'));
    const raw=JSON.stringify(s),m=clone(s),again=clone(JSON.parse(raw));
    assert.equal(JSON.stringify(m),JSON.stringify(again));assert.equal(m.cash,s.cash);assert.equal(m.seed,s.seed);
    for(const key of ['exchange','tech','mergers','history','runArchive'])assert.equal(JSON.stringify(m[key]),JSON.stringify(s[key]));
    for(const key of ['owned','displays'])assert.equal(JSON.stringify(m.leisure[key]),JSON.stringify(s.leisure[key]));
    for(const p of s.planets)assert.equal(JSON.stringify(m.planets.find(x=>x.id===p.id)),JSON.stringify(p));
    for(const r of s.markets)assert.equal(JSON.stringify(m.markets.find(x=>x.id===r.id)),JSON.stringify(r));
    assert.ok(m.leisure.auction.lot);assert.ok(!m.leisure.owned.includes(m.leisure.auction.lot.id));
    assert.ok(X.scoreView(m).includes('/ 150'));assert.equal(X.score(m).collectionCount,270);
    const replay=clone(m);day(m);day(replay);assert.equal(JSON.stringify(m),JSON.stringify(replay));
  }
}
console.log('PASS actual v1.5 source saves: cash, ownership, route cargo, auction restart, 150-item records and RNG retained.');
{
  const seen=new Set();let s=E.newGame();s.day=320;D.openGate(s);s.cash=1e8;
  for(let i=0;i<300&&seen.size<12;i++){
    const id=P.offer(s);if(!id){day(s);continue;}seen.add(id);
    for(const a of [0,1])for(const b of [0,1]){
      const test=clone(s),before=test.cash;P.choose(test,id+'/open/'+a);assert.equal(test.cash,before-P.cases[id].paths[a].cost);
      const fee=P.cases[id].paths[a].cost;assert.equal(day(test).dispatchCost,fee);P.choose(test,id+'/reply/'+b);
      const income=P.cases[id].paths[a].endings[b].income,copy=clone(test);assert.equal(day(test).dispatchIncome||0,income);day(copy);assert.equal(JSON.stringify(copy),JSON.stringify(test));
      assert.equal(day(test).dispatchIncome||0,0);assert.throws(()=>P.choose(test,id+'/reply/'+b));
    }
    P.choose(s,id+'/open/pass');through(s,s.day+6);
  }
  assert.equal(seen.size,12);
}
console.log('PASS natural dispatch rotation reaches all 12 cases and all 48 endings settle once.');
{
  const s=E.newGame();s.cash=14000;const base=clone(s);X.relief(s);assert.throws(()=>X.relief(s));assert.equal(day(s).dispatchIncome||0,0);day(base);day(s);day(base);
  const copy=clone(s);assert.equal(day(s).dispatchIncome,6000);day(copy);day(base);assert.equal(JSON.stringify(s),JSON.stringify(copy));assert.equal(s.cash-base.cash,6000);assert.equal(day(s).dispatchIncome||0,0);
  through(s,23);s.cash=0;s.exchange.arrears=10000;X.relief(s);through(s,26);assert.ok(s.exchange.arrears<10000);clone(s);
  const large=E.newGame();assert.throws(()=>X.relief(large));
  const min=[25,25,14,5],max=[50,50,28,10];
  for(let guard=0;guard<4;guard++)for(const [roll,expected] of [[0,min[guard]],[.999,max[guard]]]){
    const draws=[0,.999,roll];assert.equal(G.encounter(s,{grade:4,guard,to:'serein'},()=>draws.shift()),expected);
  }
  const start=E.newGame();assert.equal(E.researchCost(start,'warp'),12025);assert.equal(E.researchCost(start,'cargo'),14300);
  const plain=E.forecast(start).trade;start.tech.warp=3;start.tech.cargo=3;assert.ok(Math.abs(E.forecast(start).trade/plain-1.43*1.46)<.005);
  for(const region of w.HorizonContent.regions)assert.equal(G.risk(4,start,region.id+'-0')-G.risk(4,start,'mira'),region.threat);
  // Expected losses include roster wages over a two-settlement trip. Expensive cargo makes higher tiers pay.
  const expense=(guard,value)=>[0,120,260,460][guard]*2+.42*(1-G.chance(guard,start)/100)*value*.375*[1,1,.55,.20][guard];
  assert.ok(expense(1,5000)<expense(3,5000));assert.ok(expense(3,100000)<expense(2,100000));assert.ok(expense(2,30000)<expense(1,30000));
}
console.log('PASS rescue cooldown/arrears/single settlement, research curve and low/mid/high-value escort economics.');
