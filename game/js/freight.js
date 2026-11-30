'use strict';
window.Freight = (() => {
  const jobs = [
    {id:'tea', cargo:'청무차 첫물', client:'네레이드 차 농원', to:'라이라', days:2, fee:6000, art:'luxTea', note:'라이라 찻집의 개장에 맞춰 첫 수확분을 실어 주세요.'},
    {id:'clock', cargo:'선실시계 부품', client:'탈로스 시계 골목', to:'베이라', days:3, fee:10400, art:'luxClock', note:'도크가 다시 열리는 날, 수리한 시계추를 객선마다 달기로 했습니다.'},
    {id:'scent', cargo:'빙화 향료 원액', client:'에이르 조향소', to:'오리온', days:5, fee:19700, art:'luxScent', note:'봉인한 원액을 오리온 향료상의 겨울 시향회로 보내 주세요.'}
  ];
  const commissions=[
    {id:'relay',cargo:'관문 중계기',client:'섹터 07 항만 연맹',to:'탈로스',days:5,fee:32000,art:'chip',note:'낡은 관문 중계기를 교체합니다. 조선소에 새 모듈을 인도하세요.'},
    {id:'archive',cargo:'순회전 대여 유물',client:'구항 기록관',to:'라이라',days:7,fee:51000,art:'luxTideglass',note:'기록관이 대여한 항해 유물을 라이라 순회전에 전달하세요. 대여품은 기록관에서 준비합니다.'},
    {id:'beacon',cargo:'외곽 항로 등대',client:'변경 항로 조합',to:'에이르',days:9,fee:78000,art:'luxClock',note:'외곽 등대의 마지막 조립체를 운송하세요. 인도하면 다음 순회 운송이 시작됩니다.'}
  ];
  function qualified(s){
    return s.sectorVeteran===true||s.sectorDeliveries>0||GameData.rivals.filter(r=>!r.galaxy).every(r=>s.mergers.some(m=>m.id===r.id))||
      s.planets.filter(p=>p.owner==='player').length>=6||Object.values(s.tech).every(n=>n===3)||
      HandoverScript.missions.every(m=>Handover.has(s,m.id))||
      (s.leisure.owned.length>=50&&Expansion.collection(s).relics>=50);
  }
  const nextCommission=s=>qualified(s)?commissions[(s.sectorDeliveries||0)%commissions.length]:null;
  const find=id=>jobs.find(job=>job.id===id)||commissions.find(job=>job.id===id);
  function veteranPanel(s){
    const job=nextCommission(s);
    if(!job)return '';
    const count=s.sectorDeliveries||0;
    const market=MarketCycle.live(s)?MarketCycle.label(s):'변동 시장 적용 검토';
    return UI.panel('완주 기업 특별 운송','<div class="padded">'+UI.kv('현재 의뢰',job.cargo+' → '+job.to)+
      UI.kv('인도 시 운임',UI.money(job.fee))+'<p class="hint">기존 회사 실적으로 열린 순회 의뢰입니다. 누적 인도 '+count+'건 · 3건을 마치면 다음 순회를 시작합니다.</p>'+
      '<button class="btn primary" data-nav="freight">특별 운송 계약 보기</button> '+UI.btn(market,'marketPhase','',false,false)+'</div>');
  }
  const duration = (job, warp) => Math.max(1, job.days - warp);
  function valid(order, day, state) {
    if (order === null) return true;
    const job = order && find(order.id);
    return !!job && (!commissions.includes(job)||!state||job===nextCommission(state)) && Number.isSafeInteger(order.start) && order.start >= 1 && order.start <= day &&
      Number.isInteger(order.warp) && order.warp >= 0 && order.warp <= 3 &&
      due(order) >= day;
  }
  function due(order) {
    return order.start + duration(find(order.id), order.warp) - 1;
  }
  function accept(s, id) {
    const job = find(id);
    if (!job || (commissions.includes(job)&&job!==nextCommission(s)) || s.freight || Commerce.freeShips(s)<1) throw Error('현재 수주할 수 없는 계약입니다.');
    s.freight = {id, start:s.day, warp:s.tech.warp};
    Economy.note(s,'fleet','운송 계약 수주 · '+job.cargo,job.client+' → '+job.to+' · D'+due(s.freight)+' 마감');
  }
  function payment(s) {
    return s.freight && due(s.freight) === s.day ? find(s.freight.id).fee : 0;
  }
  function complete(s) {
    const job = find(s.freight.id);
    Economy.note(s,'finance','계약 운임 입금 · '+job.cargo,job.to+' 인도 · +'+job.fee.toLocaleString('ko-KR')+' CR');
    if(commissions.includes(job))s.sectorDeliveries=(s.sectorDeliveries||0)+1;
    if(s.story)s.story.deliveries++;
    s.freight = null;
  }
  function board(s) {
    const U = UI, order = s.freight;
    const fleet = Economy.fleet(s);
    let status = U.kv('정기편 운항', Commerce.freeShips(s)+' / '+fleet+'척');
    if (order) {
      const job = find(order.id);
      status += U.kv('운송 중',job.cargo+' → '+job.to) +
        U.kv('도착 및 입금',U.date(due(order))+' 결산 · '+U.money(job.fee));
    }
    const special=nextCommission(s);
    const cards = (special?[special,...jobs]:jobs).map(job => {
      const active = order && order.id === job.id;
      const days = duration(job,active ? order.warp : s.tech.warp);
      return '<article class="tile"><div class="tile-art">'+PixelArt.thumb(job.art,48)+'</div><h3>'+(job===special?'특별 운송 · ':'')+job.cargo+'</h3><p class="desc">'+job.note+'</p>'+
        U.kv('의뢰인',job.client)+U.kv('인도처',job.to)+U.kv('운송 기간',days+'회 결산')+U.kv('계약 운임',U.money(job.fee))+
        U.btn(active?'운송 중':order?'배선 대기':'계약 수주','freightAccept',job.id,!!order||Commerce.freeShips(s)<1)+'</article>';
    });
    return '<p class="screen-intro">계약을 맡으면 정기편 화물선 한 척을 배정합니다. 워프 연구는 운송 기간을 줄이며, 인도일 결산 때 운임 전액이 들어오고 배가 복귀합니다.</p><section class="panel wide-panel"><div class="panel-head"><h2><i class="stripe"></i>배선 현황</h2></div><div class="finance-bars">'+status+'</div></section><div class="cards">'+cards.join('')+'</div>';
  }
  return {accept,valid,payment,complete,board,qualified,veteranPanel,nextCommission};
})();
