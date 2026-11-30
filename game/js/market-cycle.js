'use strict';
window.MarketCycle=(()=>{
  const phases=[
    {id:'calm',name:'평온',detail:'기본 시세 · 기본 유지비와 습격률'},
    {id:'tight',name:'긴축',detail:'함대·행성 유지비와 이자 +15% · 현물 급매 및 경매 할인 위탁'},
    {id:'conflict',name:'분쟁',detail:'지정 항로 습격 +10%p · 군수품 소비지 매도가 +18% · 방어 현상금 250 CR'}
  ];
  const live=(s,day=s?.day)=>s?.marketRules==='cycle'&&day>=(s.cycleSince??1);
  const phase=(s,day=s.day)=>phases[live(s,day)?Math.floor((Math.max(1,day)-1)/30)%3:0];
  const left=day=>30-(day-1)%30;
  const tight=s=>phase(s).id==='tight';
  const defense=s=>live(s)?Math.min(3,Math.floor(s.markets.filter(r=>r.acquired).length/2)):0;
  const premium=s=>[0,5,12,20][defense(s)];
  const defenseFee=(s,r)=>r.price*premium(s); // 100 issued shares times the percentage of market cap.
  function rivalPort(s,id){
    const owner=s.planets.find(p=>p.id===id)?.owner;
    return s.markets.some(r=>!r.acquired&&r.id===owner);
  }
  const military=(s,g,place,day)=>phase(s,day).id==='conflict'&&g.hub===place&&['gear','sensor','essence'].includes(g.id);
  // Independent keyed roll: reading a quote or opening a dialog never advances the simulation RNG.
  function roll(s,key){
    let hash=(s.seed^Math.imul(s.day,2654435761))>>>0;
    for(const c of key)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
    hash=Math.imul(hash^(hash>>>16),2246822507)>>>0;
    return ((hash^(hash>>>13))>>>0)/4294967296;
  }
  function label(s){
    if(s.marketRules==='cycle'&&!live(s))return '평온 · D'+s.cycleSince+' 편입';
    return live(s)?phase(s).name+' · '+left(s.day)+'일 남음':'평온 · 고정 시장';
  }
  function enroll(s){
    if(s.marketRules!=='classic')throw Error('변동 시장 편입이 이미 설정됐습니다.');
    s.cycleSince=s.day+left(s.day);
    s.marketRules='cycle';
    Economy.note(s,'event','변동 시장 편입 예약','D'+s.cycleSince+' 첫 적용');
  }
  function activateToday(s){
    if(live(s))throw Error('이미 변동 시장입니다.');
    s.cycleSince=s.day;s.marketRules='cycle';
    Economy.note(s,'event','변동 시장 적용','D'+s.day+' · '+phase(s).name+' · 오늘부터 적용');
  }
  function defenseLabel(s){return '독점 경계 '+defense(s)+'단계 · 시가총액 할증 +'+premium(s)+'%';}
  return {activateToday,enroll,live,phase,left,tight,defense,premium,defenseFee,rivalPort,military,roll,label,defenseLabel};
})();
