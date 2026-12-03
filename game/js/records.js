'use strict';
window.Records=(()=>{
  // Dates are the local release dates in Korea. Commit references identify milestones
  // within a release, including deployment work that did not change its version.
  const history=[
    {version:'1.4.0',date:'2026-12-03',title:'항만 긴급 통신',updates:['항만의 요청에 첫 지시를 보내면 다음 날 답신이 옵니다. 선지출, 평판, 정기편과 시설 매출을 보고 최종 조건을 정하세요.','냉장 창고, 외항 예인, 금형 공방, D200 관문 배선실이 각기 다른 4개 결말을 보냅니다.'],development:[['후속 회신과 정산','응답 경로와 마감일을 기존 슬롯에 보존합니다. 일일·분기 재무제표에서 통신 지출과 입금을 확인할 수 있습니다.']]},
    {version:'1.3.0',date:'2026-11-30',title:'200일의 은하 관문',
      updates:['D200에 베스퍼·프리즘, 6개 행성, 9개 신규 품목과 항성간 상장사 3곳이 열립니다. 관제실 지도에서 은하를 전환하세요.','은하 간 자동 운항은 한 번 더 결산하고 선적 때 관문료를 냅니다. 전문 운송사는 항성간 면허로 통행료를 낮추고 매각 수익을 올릴 수 있습니다.','새 회사에서 위기 경영·극한 봉쇄를 선택하거나 국면 배지에서 기존 회사의 난도를 올릴 수 있습니다.'],
      development:[['기존 회사 편입','D199 결산과 D200 이후 저장 읽기가 같은 관문 개통 코드를 사용합니다. 항구·주식·진행 중 운송은 저장 버전 1로 이어집니다.']]},
    {version:'1.2.1',date:'2026-11-30',title:'완주 기업 특별 운송',
      updates:['완주 세이브로 이어하면 관제실에 특별 운송 계약이 열립니다. 세 의뢰를 차례로 인도하고 같은 회사로 다시 순회할 수 있습니다.','고정 시장이나 편입 대기 중인 회사도 오늘부터 변동 시장을 적용할 수 있습니다.'],
      development:[['기존 회사 복원','예전 4장 도달 기록과 현재의 합병·거점·연구·수집·수첩 실적을 읽어 자격을 판정합니다. 특별 운임은 인도일에 한 번 결산합니다.']]},
    {version:'1.2.0',date:'2026-11-30',title:'Nullbit Studio와 시작 화면',
      updates:['픽셀 스캔과 시안 도트로 Nullbit Studio 인트로를 구성했습니다. 클릭·Space·Enter·Esc로 건너뛰고 시작 화면에서 다시 볼 수 있습니다.','자동·수동 슬롯과 계정 상태를 확인한 뒤 이어하기 또는 새 회사를 선택합니다. 기존 회사 교체는 프리셋과 시장 규칙을 선택한 뒤 확정합니다.','시작 화면과 관제실이 같은 업데이트 기록과 개발 일지를 엽니다.'],
      development:[['부팅과 결산 분리','인트로와 시작 메뉴에서는 날짜와 자동 저장이 멈춥니다. 저장된 회사를 선택한 뒤 도크 인계나 관제실을 엽니다.'],['슬롯 보호','세이브 version 1과 계정별 슬롯 경로를 유지합니다. 손상된 슬롯을 별도로 표시하고 회사 교체 전 저장 대상을 확인합니다.']]},
    {version:'1.1.0',date:'2026-11-30',title:'시장 반격과 경제 국면',
      updates:['30일 국면, 통합 완료 기업 수에 반응하는 시장 방어 태세, 직전 낙찰을 기억하는 재단 연합을 추가했습니다. 날짜 옆 국면 배지에서 적용 수치와 편입 일정을 확인하세요.'],
      development:[['세이브와 회계','고정 시장의 90일 기준선과 자동·수동 슬롯을 유지합니다. 30일 국면 전환과 90일 재무제표 결산은 독립적으로 진행합니다.'],['경매','위탁할 때 연합·예산·급매 시작가를 확정합니다. 저장하거나 경매석을 다시 열어도 재추첨하지 않습니다.']]},
    {version:'1.0.0',date:'2026-11-28',title:'경영 특전과 도전 프리셋',
      updates:['8개 상장사 합병 특전, 세 가지 도전 스타트, 150종 수집 보너스와 전시 비행선 유람 매출, 경영 성적표와 이전 회사 기록을 추가했습니다.'],
      development:[['기존 회사 호환','저장 version 1과 슬롯을 유지하며 합병·소장품에서 특전을 계산합니다. 기존 회사에는 경과일 추정과 시작 순자산 미상 표시를 적용합니다.'],['결산과 밸런스','통합 비용 18% 유지. 구조조정 부채 일 이자 0.15%, 경매 협상 환급 최대 10%, 습격 방어 최대 97%.']]},
    {version:'0.9.0',date:'2026-11-27',title:'자유 경영과 운영 난이도 조정',
      updates:['시작 현금을 100,000 CR로 조정하고, 항구의 튜토리얼 뒤에는 아홉 행성과 여덟 상장사를 자유롭게 운영하도록 변경했습니다.'],
      development:[['장기 운영','시설 수입과 건설비, 유지비, 상위 연구비 및 인수 통합 비용을 재조정했습니다. 이전 회사 자산과 첫 실습 진행도를 이어받습니다.']] },
    {version:'0.8.0',date:'2026-11-27',title:'섹터 07 운항 허가',
      updates:['부두 관리자와 첫 운송을 접수하고 신규 취임 자금 200,000 CR를 인계받습니다. 처음 197,500 CR, 다섯 실습에 500 CR씩 지급합니다.'],
      development:[['챕터 진행과 AURA 통신','순자산·거점·연구·지분에 따라 시장을 확장하고, 새로 열린 기능을 AURA가 하나씩 설명합니다.']] },
    {version:'0.7.2',date:'2026-11-26',title:'AURA 동행 안내',
      updates:['AURA가 관제실과 주문창에 남아 첫 운송부터 주식 매수까지 안내합니다.'],
      development:[['상황별 표정','선적 대기, 수량 오류, 실습 완료에 맞춰 표정과 대사를 연결했습니다. 안내를 접어도 AURA는 옆에 남습니다.']]},
    {version:'0.7.1',date:'2026-11-26',title:'변방의 생존자 · 네레이드 야간 창구',
      updates:['도착 방송, 접수원, 선장 이안, 비서 AURA가 등장하는 픽셀 대화극과 첫 운송장을 추가했습니다.'],
      development:[['기존 회사에서도 만나는 첫날','대화 위치를 회사별로 저장합니다. 상단 취임 이야기에서 실습 보상을 건드리지 않고 다시 볼 수 있습니다.']]},
    {version:'0.7.0',date:'2026-11-26',title:'대표 취임과 AURA 인계',
      updates:['새 회사는 수송선 한 척으로 출범합니다. 전임 대표의 녹음과 AURA의 다섯 실습, 정식 CEO 인가와 후속 목표를 추가했습니다.'],
      development:[['인계 진행 저장','실제 출항·배속·장부 열람·주식 매수에 보상을 연결하고, 단계와 수령 내역을 로컬 세이브 및 JSON 백업에 포함했습니다.']]},
    {version:'0.6.0',date:'2026-11-25',title:'계정과 자금 랭킹',
      updates:['운영 지원에서 회원가입·로그인·로그아웃을 이용하고, 현재 보유 현금을 서버 랭킹에 등록할 수 있습니다.'],
      development:[['계정별 저장과 서버 순위','기존 게스트 슬롯을 보존하고 계정별 슬롯을 추가했습니다. SQLite 파일에 계정과 최근 등록액을 보관하고 동점은 공동 순위로 계산합니다.']]},
    {version:'0.5.1',date:'2026-11-25',title:'게임 기록 열람',
      updates:['경영 관제실의 전체 기록에서 회사 운영 기록, 버전별 업데이트, 개발 기록을 전환할 수 있습니다.'],
      development:[['기록 보관','버전 이력을 게임 파일에 포함했습니다. 기존 세이브를 열거나 Windows에서 오프라인으로 실행해도 같은 이력을 읽을 수 있습니다.']]},
    {version:'0.5.0',date:'2026-11-25',title:'경매석과 변경 항로',
      updates:['아티팩트 경매에서 시작가를 정하고 수집가 세 명과 호가를 주고받습니다.','현물 거래 조건 51종과 소장품 인수 조건 21종을 추가했습니다. 거래마다 상황에 맞는 네 가지가 나옵니다.','운송정 4등급과 경호 인력 3등급을 도입했습니다. 미라·세린·칼릭스와 상장사 세 곳이 합류해 행성이 9곳, 상장사가 8곳이 됐습니다.'],
      development:[['경매 예치금과 운항 위험','기존 봉인 입찰의 예치금을 새 경매의 최고 호가로 옮겼습니다. NPC가 추월하면 즉시 반환하고, 습격으로 화물을 잃으면 남은 물량의 매출과 선적 원가를 장부에 반영합니다.','a230d26']]},
    {version:'0.4.0',date:'2026-11-24',title:'자유항 소장품 150종',
      updates:['비행선 8척을 50척으로, 교역 회랑 진열품 16점을 50점으로, 비밀 경매 아티팩트 8점을 50점으로 늘렸습니다.','가격순 정렬, 선급 필터, 비밀 위탁 도록을 추가했습니다. 백금 조수궁의 판매가는 1,800만 CR입니다.'],
      development:[['소장품과 경매 세이브 확장','신규 소장품 118종에 네 프레임 픽셀 시트를 제작했습니다. 이전 도록을 완성한 세이브에서도 다음 위탁품이 열리도록 경매 진행 상태를 이전했습니다.','ef5395e']]},
    {version:'0.3.0',date:'2026-11-24',title:'행성 현물 거래와 운송 회사',
      updates:['여섯 행성에 특산품과 현물 시세를 도입했습니다. 출발지·도착지·품목별 수량을 정하면 취소할 때까지 반복 운항합니다.','운송사 TOW·POL을 상장했습니다. 직원 모집 스타일과 실무·정확성·일급 기준을 정해 자동 채용할 수 있게 했습니다.'],
      development:[['재고 원가와 항로 복원','선적 시 현지 재고부터 쓰고 모자란 수량만 매입합니다. 저장한 화물의 원가를 도착일까지 보관해 매각 시점에 정산하고, 운항 중 취소한 배는 마지막 화물을 인도한 뒤 복귀하게 했습니다.','0422241']]},
    {version:'0.2.0',date:'2026-11-24',title:'항만 운송 계약',
      updates:['정기편에서 화물선 한 척을 빼서 청무차 첫물, 선실시계 부품, 빙화 향료 원액 중 한 건의 배송을 맡길 수 있게 됐습니다.','워프 연구가 신규 계약의 운송 기간을 줄입니다. 계약 운임은 인도일의 일일·분기 장부에서 확인할 수 있습니다.'],
      development:[['웹 배포 복구','웹 배포 과정에서 업로드 직후 게임 파일을 찾지 못한 문제를 해결하기 위해 파일 준비와 공개 배포를 별도 작업으로 나눴습니다.','eeb0d65'],['계약 정산','계약을 맡을 때 워프 레벨과 출발일을 저장해 운송 중 연구를 마쳐도 약속한 도착일을 지키고 운임을 한 번만 지급하도록 했습니다.','8f61905']]},
    {version:'0.1.0',date:'2026-11-23',title:'첫 공개 버전',
      updates:['첫 근무 인계 튜토리얼과 함께 함대 연구, 광고, 행성 개발, 주식 투자와 인수합병을 공개했습니다.','자유항에는 전용 비행선 8척, 회랑 진열품 16점, 아티팩트 8점과 고전 카지노 게임 4종이 있었습니다. 구매한 물건은 개인 라운지에 전시할 수 있었습니다.'],
      development:[['브라우저판 공개','GitHub Pages에서 설치 없이 바로 실행할 수 있게 했습니다. 브라우저판은 같은 기기의 로컬 저장소에서 진행을 복원합니다.','19dc600'],['Windows 첫 배포','픽셀 스프라이트 기반의 성계 지도와 경제 시뮬레이션을 Electron으로 패키징했습니다. Windows판은 자동·수동 슬롯을 로컬 JSON 파일에 저장합니다.','bc52ed7']]}
  ];
  const sections={operations:'운영 기록',updates:'업데이트 기록',development:'개발 일지'};
  function view(state,section,playing=true){
    if(!Object.hasOwn(sections,section))section=playing?'operations':'updates';
    if(!playing&&section==='operations')section='updates';
    const controls='<div class="record-controls" role="group" aria-label="기록 종류">'+Object.entries(sections).filter(([id])=>playing||id!=='operations').map(([id,name])=>
      '<button class="tab '+(section===id?'active':'')+'" data-act="recordSection" data-id="'+id+'" aria-pressed="'+(section===id)+'">'+name+'</button>').join('')+'</div>';
    const liveLog=section==='development'&&!window.desktopSaves?'<p class="padded"><a href="https://github.com/chsh3462-byte/orbital-capital/blob/main/DEVLOG.md" target="_blank" rel="noopener noreferrer">GitHub 개발 진행 로그 ↗</a></p>':'';
    if(section==='operations')return controls+Expansion.scoreView(state)+Expansion.debtView(state)+UI.logs(state.logs);
    return controls+liveLog+history.map((r,i)=>{
      const body=section==='updates'?'<ul>'+r.updates.map(note=>'<li>'+note+'</li>').join('')+'</ul>':
        r.development.map(([title,note,commit])=>'<section><h4>'+title+(commit?' <code>'+commit+'</code>':'')+'</h4><p>'+note+'</p></section>').join('');
      return '<details class="release-record" '+(i===0?'open':'')+'><summary><span>v'+r.version+' · '+r.title+'</span><time datetime="'+r.date+'">'+r.date+'</time></summary><div>'+body+'</div></details>';
    }).join('');
  }
  return {view};
})();
