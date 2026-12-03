'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),w=vm.createContext({});w.window=w;
const html=fs.readFileSync(path.join(root,'game/index.html'),'utf8');
for(const [,file] of html.matchAll(/<script src="js\/([\w-]+)\.js[^"]*"><\/script>/g)){
  if(!['app','accounts'].includes(file))vm.runInContext(fs.readFileSync(path.join(root,'game/js',file+'.js'),'utf8'),w,{filename:file});
}
const {SectorNews:N,NewsCatalog:C,Economy:E,LocalSave:S,Commerce:M,Escort:G,Freeport:F}=w;
const day=s=>{let row;while(!row)row=E.step(s);return row;};
const saved=s=>JSON.stringify(s);
const restore=s=>S.validate(JSON.parse(s));
const counts=Object.fromEntries(['market','corporate','decision','chain'].map(g=>[g,C.templates.filter(t=>t.group===g).length]));
assert.deepEqual(counts,{market:24,corporate:16,decision:16,chain:12});
assert.equal(new Set(C.templates.map(t=>t.id)).size,68);
for(const t of C.templates){
  assert.equal(N.weight(t,t.phase),3);assert.equal(N.weight(t,'other'),1);
  if(t.group==='market')assert.ok(t.stages[0].days>=3&&t.stages[0].days<=7);
  if(t.group==='chain')assert.ok(t.stages.slice(0,-1).every(st=>st.days>=2&&st.days<=4));
}
const examples=new Map(),bindings=new Set(),chainEnds=new Set(),baseTargets={port:new Set(),good:new Set(),firm:new Set(),foundation:new Set()};
const targetKey=e=>C.byId[e.template].target+'/'+e.target;
let peak=0;
for(let run=1;run<=24;run++){
  const s=E.newGame('free','cycle');
  N.enable(s,Math.imul(run,2654435761)>>>0);
  for(let i=0;i<135;i++){
    const b=s.news,active=b.active;
    assert.ok(N.valid(s));assert.ok(active.length<=3);peak=Math.max(peak,active.length);
    assert.equal(new Set(active.map(targetKey)).size,active.length);
    assert.ok(active.filter(N.waiting).length<=1);assert.ok(b.log.length<=30);
    for(const e of active){
      const t=C.byId[e.template];
      bindings.add([e.template,e.target,e.good].join('/'));baseTargets[t.target].add(e.target);
      if(e.good)baseTargets.good.add(e.good);
      if(!examples.has(t.id)&&e.stage===0)examples.set(t.id,{state:saved(s),id:e.id});
      if(t.group==='chain'&&e.stage===t.stages.length-1)chainEnds.add(t.id);
    }
    const previous=active.map(e=>({...e})),cool={...b.cool};
    day(s);
    for(const e of b.active){
      const before=previous.find(old=>old.id===e.id);
      if(!before){assert.ok(!cool[targetKey(e)]||cool[targetKey(e)]<=s.day);continue;}
      if(C.byId[e.template].group==='chain'&&before.until===s.day){
        assert.equal(e.stage,before.stage+1);assert.equal(e.since,s.day);
        assert.equal(e.target,before.target);assert.equal(e.good,before.good);
      }else assert.equal(e.stage,before.stage);
    }
  }
}
assert.equal(examples.size,68);assert.equal(peak,3);assert.equal(chainEnds.size,12);assert.ok(bindings.size>=300);
assert.deepEqual(Object.values(baseTargets).map(s=>s.size),[9,9,8,3]);
const example=id=>{const sample=examples.get(id),s=restore(sample.state);return [s,s.news.active.find(e=>e.id===sample.id)];};
for(const t of C.templates.filter(t=>t.options)){
  for(const [i,o] of t.options.entries()){
    for(const draw of o.odds===100?[99]:[0,99]){
      const [s,e]=example(t.id);e.draw=draw;
      if(o.cost){const poor=restore(saved(s));poor.cash=0;const raw=saved(poor);assert.throws(()=>N.decide(poor,e.id,i));assert.equal(saved(poor),raw);}
      const original=saved(s),copy=restore(original),oldRep=s.rep,oldCash=s.cash,won=draw<o.odds;
      N.decide(s,e.id,i);N.decide(copy,e.id,i);
      assert.equal(saved(s),saved(copy));assert.equal(s.cash,oldCash-o.cost);
      assert.equal(s.rep,Math.min(100,Math.max(0,oldRep+(won?o.rep:0))));assert.throws(()=>N.decide(s,e.id,i));
      const reloaded=restore(saved(s)),baseline=restore(original);
      const row=day(s);day(reloaded);day(baseline);assert.equal(saved(s),saved(reloaded));
      assert.equal(row.dispatchIncome||0,won?o.award:0);assert.equal(row.dispatchCost||0,o.cost);
      assert.equal(s.cash-baseline.cash,(won?o.award:0)-o.cost);
      assert.equal(day(s).dispatchIncome||0,0);
    }
  }
  const [s,e]=example(t.id);while(s.day<e.until)day(s);
  assert.ok(s.news.log.some(l=>l.name===t.name&&l.detail.includes('미개입')));
  assert.throws(()=>N.decide(s,e.id,0));assert.equal(s.news.cool[targetKey(e)],s.day+4);
}
{
  const [s,e]=example('shortage'),old=restore(saved(s));delete old.news;
  const price=M.quote(s,e.target,e.good);assert.ok(price.bid>M.quote(old,e.target,e.good).bid);
  while(s.day<e.until){const close=M.quote(s,e.target,e.good).bid;day(s);assert.equal(M.quote(s,e.target,e.good,s.day-1).bid,close);}
  const [patrol,p]=example('patrol'),plain=restore(saved(patrol));delete plain.news;
  assert.equal(G.risk(4,patrol,p.target),G.risk(4,plain,p.target)-14);
  const [div,d]=example('dividend'),stock=div.markets.find(r=>r.id===d.target);stock.shares=30;
  const ref=restore(saved(div));delete ref.news;
  assert.ok(E.dividendFor(div,stock)>E.dividendFor(ref,stock));
  div.cash=1e9;E.merge(div,d.target,true);assert.ok(!div.news.active.some(a=>a.id===d.id));restore(saved(div));
  const [earn,f]=example('earnings'),normal=restore(saved(earn));delete normal.news;
  E.step(earn);E.step(normal);
  assert.ok(earn.markets.find(r=>r.id===f.target).price>normal.markets.find(r=>r.id===f.target).price);
  for(const id of ['appraisal','sponsor']){
    const [s,e]=example(id),plain=restore(saved(s));delete plain.news;
    const lot=F.nextLot(s,null),base=F.nextLot(plain,null);
    if(id==='sponsor')assert.ok(lot.quotes[e.target]>base.quotes[e.target]);else assert.ok(lot.start>base.start);
    const locked=JSON.stringify(lot);N.advance(s);assert.equal(JSON.stringify(lot),locked);
  }
}
{
  const [s,e]=example('mine');const resumed=restore(saved(s));
  for(let i=0;i<25;i++){day(s);day(resumed);}
  assert.equal(saved(s),saved(resumed));
  const bad=example('mine')[0];bad.news.active[0].target='missing';assert.throws(()=>restore(saved(bad)));
  const retired=E.newGame();for(const r of retired.markets)r.acquired=true;
  N.enable(retired,55);for(let i=0;i<90;i++){day(retired);assert.ok(retired.news.active.every(e=>C.byId[e.template].target!=='firm'));}
  const legacy=restore(fs.readFileSync(path.join(__dirname,'fixtures/v10-in-transit.json'),'utf8'));
  assert.equal(legacy.news,undefined);N.enable(legacy,42);restore(saved(legacy));assert.ok(legacy.exchange.routes[0].cargo);
}
console.log('PASS 68 templates, '+bindings.size+' distinct pre-gate bindings in '+(24*135)+' days, 9 ports/9 goods/8 firms/3 foundations, all 12 chains, cap '+peak+', cooldown and expiry.');
console.log('PASS paid decisions, failure/default, single settlement, historical quotes, route risk, stock/dividend, auction, merger retirement and deterministic slot replay.');
