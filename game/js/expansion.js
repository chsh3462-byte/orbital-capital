'use strict';
window.Expansion=(()=>{
  // Derived benefits: acquisition and ownership remain the sole source of truth.
  const passives={
    HEL:{name:'통합 물류망',desc:'정기편 운송 매출 +10%',trade:.10},
    NVA:{name:'투자 운용실',desc:'미합병 기업 배당 +15%',dividend:.15},
    AXM:{name:'공동 연구 특허',desc:'유료 연구비 −12%',research:.12},
    TOW:{name:'공동 선거 정비',desc:'전체 화물선 유지비 −15%',fleet:.15},
    POL:{name:'저온 공동 매입',desc:'찻잎·빙화 정유 매입가 −2%',goods:['tea','essence'],discount:.02},
    LUX:{name:'광학 공급 계약',desc:'광학유리·유리 등심 매입가 −2%',goods:['glass','wick'],discount:.02},
    SEL:{name:'염광 적재 규격',desc:'결정염 매입가 −2% · 지정 항로 적재량 +4상자',goods:['salt'],discount:.02,capacity:4},
    VGT:{name:'관문 운항망',desc:'정기편 매출 +16%',trade:.16},
    PAX:{name:'은하 결제망',desc:'미합병 회사 배당 +20%',dividend:.20},
    NIX:{name:'극저온 공정',desc:'유료 연구비 −16%',research:.16},
    ARC:{name:'변경 호송 협약',desc:'경호 일급 −20% · 습격 방어 +6%p (최대 97%)',escort:.20,defense:6}
  };
  const presets={
    free:{name:'자유 경영',cash:100000,fleet:1,desc:'100,000 CR · 화물선 1척 · 기존 항구 실습'},
    debt:{name:'부채 구조조정',cash:45000,fleet:1,debt:120000,desc:'45,000 CR · 화물선 1척 · 부채 120,000 CR, 일 이자 0.15% (올림). 부분 상환 가능'},
    frontier:{name:'고위험 변경 운송',cash:65000,fleet:1,desc:'65,000 CR · 전문 운송사 · 4급 미라→세린 항로 · 2급 경호 1팀. 지정 운송 매출 +25%, 습격 확률 +12%p'},
    broker:{name:'금융·경매 브로커',cash:160000,fleet:0,desc:'160,000 CR · 화물선 없음 · 배당 +20% · 경매 낙찰 환급 +3%p. AI 연구나 M&A로 운송업 진출 가능'}
  };
  const active=s=>GameData.rivals.filter(d=>s.markets.some(r=>r.id===d.id&&r.acquired)).map(d=>({id:d.id,...passives[d.id]}));
  const bonus=(s,key)=>active(s).reduce((n,p)=>n+(p[key]||0),0);
  const preset=s=>s.management?.preset||'free';
  const buyDiscount=(s,id)=>active(s).reduce((n,p)=>n+(p.goods?.includes(id)?p.discount:0),0);
  function collection(s){
    const owned=[...new Set(s.leisure.owned)].map(Leisure.get).filter(Boolean);
    const count=kind=>owned.filter(i=>Leisure.source(i)===kind).length;
    const ships=count('hangar'),art=count('market'),relics=count('auction');
    const topGrade=owned.some(i=>Registry.ships[i.id]?.[0]===4);
    const prestigious=owned.some(i=>Leisure.source(i)==='auction'&&i.price>=1000000);
    const rep=Math.min(18,Math.floor(ships/5)+Math.floor(art/5)+Math.floor(relics/5)+(topGrade?2:0));
    const rebate=Math.min(.08,Math.floor(relics/5)*.01+(prestigious ? .02 : 0));
    const dock=s.leisure.displays.dock;
    const grade=owned.some(i=>i.id===dock)?Registry.ships[dock]?.[0]||0:0;
    const cruise=grade?Math.round([0,120,260,480,800][grade]*(1+Math.min(.5,Math.floor(ships/5)*.05))):0;
    return {ships,art,relics,total:owned.length,rep,rebate,cruise,topGrade,prestigious};
  }
  const auctionRebate=s=>Math.min(.10,collection(s).rebate+(preset(s)==='broker'?.03:0));
  function worth(s){
    // Cost basis for fixed assets/ships and cargo in flight; local bid for stock.
    return Handover.worth(s)+Economy.fleet(s)*27500-(s.management?.debt||0);
  }
  function migrate(s){
    if(s.management===undefined)s.management={preset:'free',startDay:Math.min(11,s.day),debt:0,initialWorth:null,legacy:true};
    if(s.runArchive===undefined)s.runArchive=[];
  }
  function initialize(s,id){
    if(!Object.hasOwn(presets,id))throw Error('지원하지 않는 경영 프리셋입니다.');
    const p=presets[id];
    s.management={preset:id,startDay:s.day,debt:p.debt||0,initialWorth:null,legacy:false};
    const adjustment=p.cash-s.cash;s.cash=p.cash;
    for(const row of s.history)row.cash+=adjustment;
    if(id!=='free'){
      s.story.baseFleet=p.fleet;s.story.scene='completed';s.dockPage='done';
      // Skip the lessons; handbook milestones still require their normal claims.
    }
    if(id==='frontier'){
      s.exchange.carrier=true;Escort.hire(s,2);
      Commerce.schedule(s,'mira','serein',[{good:'wick',qty:20}],4,2);
    }
    if(id==='broker')Freeport.invite(s);
    s.management.initialWorth=worth(s);s.management.auctionIncome=0;s.runArchive=[];
    Economy.note(s,'system',p.name+' 시작',p.desc);
  }
  function interest(s){return s.management?.debt?(MarketCycle.tight(s)?Math.ceil(s.management.debt*345/200000):Math.ceil(s.management.debt*.0015)):0;}
  function repay(s,n){
    if(!Number.isSafeInteger(n)||n<1||n>(s.management?.debt||0))throw Error('부채 잔액 이내의 정수 상환액을 입력하세요.');
    Economy.charge(s,n);s.management.debt-=n;
    Economy.note(s,'finance','구조조정 부채 상환',n.toLocaleString('ko-KR')+' CR');
  }
  function score(s){
    const m=s.management||{preset:'free',startDay:Math.min(11,s.day),initialWorth:null,legacy:true};
    const days=Math.max(0,s.day-m.startDay),netWorth=worth(s),c=collection(s);
    return {companyCount:s.markets.length,difficulty:s.difficulty||'standard',marketRules:s.marketRules||'classic',preset:m.preset,day:s.day,days,netWorth,perDay:days?Math.round(netWorth/days):null,
      growthPerDay:days&&m.initialWorth!==null?Math.round((netWorth-m.initialWorth)/days):null,
      cash:s.cash,mergers:active(s).length,collected:c.total,legacy:m.legacy};
  }
  function valid(s){
    const m=s.management,n=v=>Number.isSafeInteger(v)&&v>=0;
    const row=r=>r&&(r.difficulty===undefined||Object.hasOwn(GameData.difficulties,r.difficulty))&&Object.hasOwn(presets,r.preset)&&(r.marketRules===undefined||['classic','cycle'].includes(r.marketRules))&&n(r.day)&&n(r.days)&&Number.isSafeInteger(r.netWorth)&&n(r.cash)
      &&(r.companyCount===undefined||r.companyCount===GameData.available(GameData.rivals,r.day).length)&&n(r.mergers)&&r.mergers<=(r.companyCount??8)&&n(r.collected)&&r.collected<=150&&typeof r.legacy==='boolean'
      &&[r.perDay,r.growthPerDay].every(v=>v===null||Number.isSafeInteger(v));
    return m&&Object.hasOwn(presets,m.preset)&&n(m.startDay)&&m.startDay>=1&&m.startDay<=s.day&&n(m.debt)
      &&(m.initialWorth===null||Number.isSafeInteger(m.initialWorth))&&typeof m.legacy==='boolean'&&(m.auctionIncome===undefined||n(m.auctionIncome))
      &&Array.isArray(s.runArchive)&&s.runArchive.length<=20&&s.runArchive.every(row)
      &&(s.story?.baseFleet!==0||m.preset==='broker');
  }
  function benefitsView(s){
    const U=UI,c=collection(s),p=active(s);
    return U.panel('영구 경영 특전', '<div class="padded">'+U.kv('경영 프리셋',presets[preset(s)].name)+U.kv('경영 난도',GameData.difficulty(s).name)+
      (p.length?p.map(p=>U.kv(p.id+' · '+p.name,p.desc)).join(''):'<p class="hint">인수 통합 비용 18% 정산 완료 시 기업별 특전이 활성화됩니다.</p>')+
      U.kv('수집 단계 평판','+'+c.rep+' (최대 18)')+U.kv('경매 낙찰 협상 환급',Math.round(auctionRebate(s)*100)+'%')+
      U.kv('전시 비행선 유람 수익',U.money(c.cruise)+' / 일')+
      '<details><summary>수집 효과 기준</summary><p class="hint">각 전시장 5점마다 평판 +1, 대항해급 보유 +2. 아티팩트 5점마다 환급 +1%p, 100만 CR 이상 유물 보유 +2%p (수집 최대 8%, 브로커 포함 최대 10%). 낙찰 후 환급하며 입찰 예치금은 전액 필요합니다. 전용 계류장 비행선은 선급별 일 120 / 260 / 480 / 800 CR, 5척마다 +5% (최대 +50%). 결산 때 한 번 지급합니다.</p></details></div>');
  }
  function scoreView(s){
    const U=UI,r=score(s),rate=v=>v===null?'—':U.money(v),rows=[['현재',r],...(s.runArchive||[]).map((r,i)=>['이전 '+(i+1),r])];
    const summary='<div class="score-metrics">'+[['순자산 / 경과일',rate(r.perDay)],['경과일',r.days+'일'+(r.legacy?' · 추정':'')],['완료 M&A',r.mergers+' / '+(r.companyCount??8)],['소장품 수집률',(r.collected/150*100).toFixed(1)+'% · '+r.collected+'/150']].map(([label,value])=>'<div><span>'+label+'</span><strong>'+value+'</strong></div>').join('')+'</div>';
    return U.panel('경영 성적표',summary+U.table(['기록 / 프리셋','경과일','보유 현금','순자산','순자산 / 일','순증가 / 일','완료 M&A','수집률'],rows.map(([label,r])=>[
      label+' · '+presets[r.preset].name+' · '+GameData.difficulty(r).name+' · '+(r.marketRules==='cycle'?'변동':'고정'),r.days+'일'+(r.legacy?' (추정)':''),U.money(r.cash),U.money(r.netWorth),rate(r.perDay),rate(r.growthPerDay),r.mergers+' / '+(r.companyCount??8),r.collected+' / 150 · '+(r.collected/150*100).toFixed(1)+'%']))+
      '<p class="padded hint">순자산 = 현금 + 주식 시가 + 행성·시설 원가 + 화물선 척당 27,500 CR + 재고 현지 매도가 + 운송 중 화물 원가 + 소장품 도록가 + 경매 예치금 − 미지급 운영비 − 대출·구조조정 부채. 최초 10일 예시 장부는 경과일에서 제외합니다. 0일은 일당 지표를 표시하지 않습니다. 구버전의 시작 순자산은 알 수 없어 순증가/일은 표시하지 않습니다. 이전 회사 기록은 이 저장에 최근 20개까지 보관됩니다.</p>');
  }
  function debtView(s){
    const debt=s.management?.debt||0;
    return debt?UI.panel('구조조정 부채','<div class="padded">'+UI.kv('상환 잔액',UI.money(debt))+UI.kv('다음 결산 이자',UI.money(interest(s)))+
      '<label class="field">부분 상환액 <input id="debt-payment" type="number" min="1" max="'+Math.min(debt,s.cash)+'" step="1" value="'+Math.min(debt,s.cash,10000)+'"></label>'+UI.btn('부채 상환','repayDebt','',!s.cash)+'</div>'):'';
  }
  function presetsView(replace){
    return '<p class="hint">9개 행성과 8개 상장사에서 출발합니다. 달력 D200에 베스퍼·프리즘 은하가 개방됩니다. 전문 스타트는 실습을 완료한 상태로 시작합니다.'+(replace?' 시작 확정 시 현재 회사의 자동 저장을 교체하고 성적표를 이전 기록에 보관합니다. 수동 저장은 유지됩니다.':'')+'</p><div class="cards">'+Object.entries(presets).map(([id,p])=>'<article class="tile"><h3>'+p.name+'</h3><p>'+p.desc+'</p>'+UI.btn('이 프리셋 선택','selectPreset',id)+'</article>').join('')+'</div>';
  }
  return {passives,presets,active,bonus,preset,buyDiscount,collection,auctionRebate,worth,migrate,initialize,interest,repay,score,valid,benefitsView,scoreView,debtView,presetsView};
})();
