'use strict';
window.NewsCatalog=(()=>{
  const templates=[];
  function add(group,target,id,name,phase,stages,options) {
    templates.push({group,target,id,name,phase,stages,options});
  }
  const stage=(name,days,effects)=>({name,days,effects});
  function bulletin(group,target,id,name,phase,days,effects) {
    add(group,target,id,name,phase,[stage(name,days,effects)]);
  }
  const market=(...args)=>bulletin('market','port',...args);
  market('shortage','공동창고 재고 바닥','tight',4,{price:28});
  market('bumper','예상 밖의 대량 출하','calm',5,{price:-22});
  market('strike','하역조 교대 파업','tight',4,{price:16,raid:5});
  market('quarantine','검역소 전량 검사','conflict',6,{price:14,raid:-5});
  market('patrol','초계 함대 전개','conflict',5,{raid:-14});
  market('pirates','외항 약탈선 집결','conflict',3,{raid:18});
  market('fair','성간 산업 박람회','calm',7,{price:21,raid:-4});
  market('auctionStock','보세창고 압류품 공매','tight',3,{price:-25});
  market('beacons','민간 등대 재점등','calm',6,{raid:-9});
  market('convoy','피난선단 긴급 보급','conflict',4,{price:24,raid:8});
  market('harvest','생산조 야간 증편','calm',5,{price:-17});
  market('fog','이온 안개 항로 폐쇄 경보','conflict',3,{raid:12,price:10});
  const firm=(...args)=>bulletin('corporate','firm',...args);
  firm('earnings','분기 수주 실적 상향','calm',5,{valuation:24});
  firm('accident','설비 사고 공시','conflict',4,{valuation:-23,dividend:-25});
  firm('dividend','특별 현금 배당','calm',3,{dividend:65});
  firm('rights','유상증자 청약 압박','tight',6,{valuation:-28});
  firm('retained','이익 유보 결의','tight',5,{dividend:-50,valuation:12});
  firm('tender','장기 납품 계약 수주','calm',6,{valuation:20,dividend:18});
  bulletin('corporate','foundation','sponsor','경매 재단 긴급 후원','tight',6,{budget:30});
  bulletin('corporate','foundation','appraisal','위탁품 감정가 상향','calm',5,{appraisal:20});
  // Costs are paid now. The success award posts at settlement; a failed
  // undertaking loses its cost and grants neither reputation nor local effects.
  const option=(name,cost,rep,odds,award,effects={})=>({name,cost,rep,odds,award,effects});
  const decline=option('관여하지 않는다',0,0,100,0);
  function decision(id,name,phase,message,a,b) {
    add('decision','port',id,name,phase,[stage(message,4,{})],[a,b,decline]);
  }
  decision('distress','조난선의 마지막 전파','conflict','부서진 중계기 너머로 생존 신호와 표류 화물의 좌표가 번갈아 들어옵니다.',
    option('구조정을 임차한다',1200,4,100,0,{raid:-6}),option('인양권을 매입한다',2100,-1,62,5600));
  decision('mercs','민간 호송대의 빈 선석','conflict','호송대는 전 항로를 지킬 장기 계약과 한 차례의 돌파 작전을 제안했습니다.',
    option('안전 회랑을 확보한다',1900,1,100,0,{raid:-18}),option('위험 화물을 호송한다',1400,2,65,3900));
  decision('cargo','취소된 대량 주문','tight','수입상이 잔금을 치르지 못했습니다. 부두에 쌓인 상자는 오늘 새 주인을 찾습니다.',
    option('소매조합에 분산 공급한다',800,2,100,450,{price:-14}),option('전량 재판매를 보증한다',3200,0,72,5800));
  decision('prototype','연구소의 시제품 선적','calm','시험 부품 한 상자가 도착했습니다. 검증 자료를 공개하거나 독점권에 투자할 수 있습니다.',
    option('공개 시험을 지원한다',1550,3,100,400,{price:9}),option('독점 납품권에 투자한다',2800,1,53,8500));
  decision('tip','브로커의 봉인 송장','tight','브로커가 다음 출고 명세를 들고 왔습니다. 출처를 검증하는 데에도 비용이 듭니다.',
    option('조합과 교차 검증한다',700,2,100,350),option('송장의 원본을 산다',1750,-2,48,6100));
  decision('clinic','진료선의 결항 통보','conflict','진료선이 수리를 기다립니다. 상인과 환자들이 같은 귀환편을 기다리고 있습니다.',
    option('환자 수송을 지원한다',1350,5,100,0),option('약품 납기를 보증한다',1700,2,77,3400,{price:-8}));
  decision('salvage','표류 화물의 소유권','tight','봉인이 떨어진 상자를 두고 화주와 보험사가 서로 다른 인수증을 내밉니다.',
    option('화주 확인 비용을 댄다',650,3,100,200),option('보험사의 청산권을 산다',2400,-2,60,6700));
  decision('ferry','축제 마지막 귀환편','calm','축제가 끝난 부두에 좌석이 모자랍니다. 조합은 전세선과 할증 운임 중 하나를 요청합니다.',
    option('전세선을 공동 부담한다',1000,3,100,250,{raid:-5}),option('할증 운임을 보증한다',1300,-1,83,2900,{price:10}));
  function chain(id,name,phase,steps){add('chain','port',id,name,phase,steps);}
  chain('mine','광산 복구','tight',[stage('광산 승강기 파손',2,{price:8}),stage('비축분 소진 · 공급난',3,{price:32}),stage('복구 물량 일괄 출하',4,{price:-19})]);
  chain('blockade','관문 봉쇄','conflict',[stage('외항 검문 예고',3,{raid:5}),stage('상선 우회 대기열',2,{raid:17,price:14}),stage('호위 회랑 개방',5,{raid:-15})]);
  chain('expo','순회 박람회','calm',[stage('전시관 설치 발주',4,{price:10}),stage('개장일 현장 주문',3,{price:27}),stage('철수 재고 방출',3,{price:-21})]);
  chain('leak','창고 봉인 파손','tight',[stage('냉장창고 격리',2,{price:17}),stage('대체 물량 도착',4,{price:-12})]);
  return {templates,byId:Object.fromEntries(templates.map(t=>[t.id,t]))};
})();
