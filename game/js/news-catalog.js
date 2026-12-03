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
  // 36 additional authored situations. Existing template IDs and saved draws stay intact.
  for(const [id,name,phase,days,effects] of [
    ['solarflare','태양 플레어로 차폐재 주문 급증','conflict',4,{price:29,raid:7}],
    ['seedbank','종자은행 비축분 방출','tight',5,{price:-24}],
    ['railrepair','궤도 화물철도 복구','calm',6,{price:-12,raid:-8}],
    ['coolant','냉각수 오염으로 출항 지연','tight',4,{price:18}],
    ['minersreturn','심층 채굴대 귀환','calm',5,{price:-26}],
    ['telescope','대형 망원경 증설 발주','calm',6,{price:24}],
    ['smuggler','위조 항법표 유통','conflict',3,{raid:16,price:7}],
    ['harborseal','항구 봉인 일제 교체','tight',4,{price:13,raid:-7}],
    ['pilgrims','항성 축제 순례선 집결','calm',5,{price:22}],
    ['reservoir','생태 저수조 긴급 비축','tight',4,{price:25}],
    ['navalreturn','초계대 귀환 후 경계 공백','conflict',3,{raid:19}],
    ['dockclearance','폐선거 정리 물자 매각','tight',3,{price:-29}]
  ])market(id,name,phase,days,effects);
  for(const [id,name,phase,days,effects] of [
    ['patentdeal','경쟁사 간 특허 교차 사용','calm',6,{valuation:16,dividend:12}],
    ['audit','외부 감사의 부실채권 경고','tight',5,{valuation:-19,dividend:-22}],
    ['buyback','경영진 자사주 매입 공시','calm',4,{valuation:27}],
    ['convoyloss','대형 수송단 보험 손실','conflict',4,{valuation:-26,dividend:-30}],
    ['newyard','신규 선거의 첫 진수','calm',6,{valuation:18,dividend:24}],
    ['bondroll','회사채 차환 금리 급등','tight',5,{valuation:-15,dividend:-35}],
    ['publicorder','관문 당국의 장기 발주','conflict',6,{valuation:21,dividend:16}],
    ['splitboard','이사회 배당 동결 결정','tight',4,{valuation:-10,dividend:-60}]
  ])firm(id,name,phase,days,effects);
  decision('refugee','관문 밖 임시 거주선','conflict','거주선에 난방재가 부족합니다. 조합은 기부와 긴급 조달 계약을 함께 제시합니다.',option('난방재 공동 구매를 돕는다',900,4,100,200,{raid:-5}),option('긴급 조달권을 인수한다',2300,1,73,5200));
  decision('clockwork','시간 표준국의 고장','calm','부두 시계가 서로 다릅니다. 공개 보정과 독점 항법 서비스가 경쟁합니다.',option('표준시를 공개 복원한다',1100,3,100,300,{raid:-9}),option('유료 항법망을 개설한다',2600,-1,67,6300));
  decision('fossil','채굴 중 발견한 생명 흔적','tight','작업자가 광맥에서 유기물 흔적을 찾았습니다. 연구소와 수집상이 입찰을 기다립니다.',option('연구소에 표본을 전달한다',850,4,100,350),option('수집상에 발견권을 판다',2000,-3,58,6800));
  decision('debris','폐궤도 잔해 청소 요청','conflict','옛 통신위성 잔해가 부두에 접근합니다. 청소 비용을 누가 낼지 논쟁이 이어집니다.',option('공동 청소 비용을 낸다',1400,3,100,0,{raid:-20}),option('회수 금속을 담보로 수주한다',1800,0,76,4100,{price:-8}));
  decision('artist','귀환하지 못한 공연단','calm','공연단의 장비가 압류됐습니다. 후원 공연 또는 유료 독점 중계를 선택할 수 있습니다.',option('장비 보증금을 대신 낸다',1200,4,100,500),option('독점 중계권을 산다',3000,-1,64,7200));
  decision('escrow','연락이 끊긴 무역 대리인','tight','에스크로의 송장에는 다른 서명이 있습니다. 감사와 채권 매입 중 하나가 필요합니다.',option('송장 감사를 의뢰한다',600,2,100,250),option('할인 채권을 인수한다',3100,-2,51,8800));
  decision('observatory','관측소의 마지막 전력','conflict','관측소는 전력 없이 접근 천체를 볼 수 없습니다. 안전 자료와 상용 자료가 쌓입니다.',option('긴급 발전기를 보낸다',1500,5,100,0,{raid:-16}),option('상용 관측권을 인수한다',2400,1,71,5300));
  decision('nursery','발아실 긴급 이식','calm','항구의 발아실이 포화됐습니다. 공공 정원과 수출 농장이 공간을 제안합니다.',option('공공 정원으로 이식한다',750,3,100,150,{price:-9}),option('수출 농장의 납기를 보증한다',1700,1,81,3500));
  chain('reactor','항성로 교체 공사','tight',[stage('구형 항성로 가동 중단',2,{price:18}),stage('부품 긴급 수입',3,{price:30}),stage('신형 항성로 정상 가동',5,{price:-20,raid:-5})]);
  chain('election','자치항 선거','calm',[stage('선거 물자 확보',3,{price:12}),stage('개표일 통행 제한',2,{raid:10}),stage('새 의회의 항로 개방',5,{raid:-12,price:-8})]);
  chain('plague','배양장 병해','tight',[stage('첫 감염 격리',2,{price:15}),stage('출하 금지',3,{price:34}),stage('저항성 품종 공급',4,{price:-23})]);
  chain('pulse','펄서 항로 교정','conflict',[stage('펄스 간격 이상',3,{raid:12}),stage('항법표 전면 폐기',2,{raid:23}),stage('새 좌표 방송',5,{raid:-18})]);
  chain('salvagefleet','옛 선단의 귀환','calm',[stage('표류선단 발견',3,{price:10}),stage('인양 보험 조사',3,{price:18,raid:5}),stage('회수품 경매 방출',4,{price:-27})]);
  chain('cartel','공급 조합의 가격 담합','tight',[stage('납품 단가 인상',3,{price:17}),stage('공동 출하 거부',3,{price:33}),stage('신규 생산자 진입',4,{price:-22})]);
  chain('migration','은하 이주 행렬','conflict',[stage('이주선 집결',3,{price:14}),stage('보급품 소진',3,{price:28,raid:9}),stage('정착항 공동 출하',5,{price:-15,raid:-7})]);
  chain('regatta','관문 개통 기념 경주','calm',[stage('경주정 정비 발주',3,{price:16}),stage('개막과 관광 수요',3,{price:26}),stage('폐막 재고 정산',3,{price:-18})]);
  return {templates,byId:Object.fromEntries(templates.map(t=>[t.id,t]))};
})();
