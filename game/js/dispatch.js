'use strict';
window.PortDispatch = (() => {
  // Each reply belongs to one opening decision. Figures are settlement CR,
  // reputation points, regular freight percent and facility revenue percent.
  const end = (label, report, income, rep, trade=0, facility=0,perk=null) => ({label,report,income,rep,trade,facility,perk});
  const perks={tea:'네레이드 찻잎 매입에 농원 직계약 제안',escort:'지정 항로 방어 성공률 +15%p (최대 97%)',patent:'유료 연구비 20% 할인',gate:'은하 간 선적 관문료 면제'};
  const path = (label, cost, lead, reply, endings) => ({label,cost,lead,reply,endings});
  const cases = {
    cold: {title:'냉장고가 멎은 밤', sender:'네레이드 야간 하역반',
      message:'“벽 온도계가 벌써 6도입니다. 찻잎은 새벽 경매에 내고 약품은 병원선에 넘겨야 하는데, 예비 전지는 한 칸만 살릴 수 있어요.”',
      paths:[
        path('찻잎 창고의 전지를 교체한다',1600,'농원에서 새벽 경매를 맡아 줄 회사를 찾습니다.',
          '농원장 · “향은 살렸습니다. 객선 식당이 전량을 사겠답니다. 그런데 우리 이름으로 출하를 계속할 길도 생겼어요.”',[
            end('객선에 전량 넘긴다','객선 주방이 밤새 들어온 상자에 인수 도장을 찍었습니다.',4000,-1),
            end('농원에 정기편 선석을 내준다','농원 이름을 찍은 첫 상자가 정기편에 실렸습니다.',500,2,16,0,'tea')]),
        path('병원선의 약품을 먼저 옮긴다',800,'병원선이 감사 송신과 함께 보급 명세를 보내옵니다.',
          '병원선 약제사 · “한 병도 상하지 않았어요. 남은 냉장함을 돌려드릴까요, 아니면 이 항구를 다음 보급지로 올릴까요?”',[
            end('냉장함을 회수해 임대한다','민간 약국이 냉장함을 임차하고 보증금을 보냈습니다.',1800,1),
            end('거점에 공동 보급소를 연다','병원선 기항표에 자사 거점이 올랐습니다. 냉장 화물칸 일부는 의약품 몫입니다.',0,4,-10,32)])]},
    tow: {title:'예인선의 두 번째 신호',sender:'외항 예인선 목련호',
      message:'“객선은 자력으로 버티고 있습니다. 떨어져 나온 화물 바지선은 항로로 떠밀리는 중이고요. 먼저 어느 쪽에 줄을 걸까요?”',
      paths:[
        path('바지선을 먼저 붙잡는다',2100,'보험사가 인양 화물의 처리권을 제안합니다.',
          '손해사정인 · “봉인은 멀쩡합니다. 지금 권리를 넘기면 현금으로, 실화주를 찾아 주면 다음 정기편 물량으로 갚겠습니다.”',[
            end('보험사에 인양권을 양도한다','무인 바지선의 인양 명세가 확정됐습니다.',5000,-2),
            end('실화주에게 화물을 돌려준다','화주들이 같은 선사로 다음 출고를 예약했습니다.',700,2,12,0,'escort')]),
        path('객선을 안전 부표까지 예인한다',1100,'승객 대표와 터미널이 각각 보답을 제안합니다.',
          '객선 사무장 · “아이들도 모두 내렸습니다. 승객들이 모은 사례금을 전달할까요? 터미널은 선석을 함께 쓰자고 합니다.”',[
            end('승객 사례금을 받는다','사무장이 선장 서명이 든 사례 봉투를 건넸습니다.',2450,1),
            end('터미널에 환승 선석을 마련한다','환승객이 거점을 찾기 시작했습니다. 정기편 일부가 연결편을 맡습니다.',0,3,-12,40)])]},
    mold: {title:'도면에서 사라진 이름',sender:'탈로스 교대 공방',
      message:'“새 금형을 쓰면 납기가 절반이 됩니다. 그런데 발명자 칸이 비어 있어요. 아침 조가 오기 전에 시험할지, 작업자를 찾을지 정해 주세요.”',
      paths:[
        path('시험 생산 한 회를 매입한다',1900,'검사관이 시험품을 들고 판독 결과를 회신합니다.',
          '검사관 · “강도는 합격입니다. 오늘 시제품을 팔 수도 있고, 멈춰 있던 생산대에 금형을 남겨 둘 수도 있습니다.”',[
            end('시제품의 독점 납품권을 판다','첫 생산분을 받은 상사가 납품권 대금을 보냈습니다.',4400,-1),
            end('자사 거점의 생산대를 개조한다','시험을 끝낸 금형이 자사 시설의 교대 생산에 들어갔습니다.',250,1,0,36)]),
        path('야간조의 발명 기록을 복원한다',900,'도면을 그린 견습공이 원본 장부를 가져옵니다.',
          '견습공 · “여기 제 이니셜이 있어요. 공방에 사용권을 팔까요, 아니면 저희가 만든 부품을 대표님 배로 나를까요?”',[
            end('발명자 명의로 사용권을 중개한다','장부에 이름이 돌아왔습니다. 공방이 중개료를 보냈습니다.',1050,2,0,0,'patent'),
            end('작업자 조합과 운송 계약을 맺는다','교대가 끝날 때마다 부품 상자가 자사 선석에 모입니다.',0,3,28)])]},
    gate: {title:'관문 너머의 빈 귀환편',sender:'프리즘 관문 배선실',
      message:'“오팔에서 빈 배가 돌아옵니다. 베스퍼의 광학 화물과 고향행 대기자 명단이 같은 선석에 올라왔어요. 어느 쪽 자리를 잡을까요?”',
      paths:[
        path('광학 화물의 전용 선석을 산다',5200,'오팔 거래소가 화물 인수 조건을 회신합니다.',
          '오팔 감정사 · “렌즈는 전부 온전합니다. 한 연구소가 일괄 인수를 원하고, 작은 관측소들은 정기 배송을 기다립니다.”',[
            end('연구소의 일괄 인수를 승인한다','연구소가 렌즈를 인수했고 외곽 관측소 예약은 풀렸습니다.',10300,-3),
            end('외곽 관측소에 나누어 보낸다','관측소들이 다음 정기편까지 공동 예약했습니다.',1900,3,20,0,'gate')]),
        path('귀향 대기자에게 좌석을 배정한다',2600,'귀환객 조합에서 남은 수송비의 용도를 묻습니다.',
          '귀환객 대표 · “마지막 가족도 탔습니다. 모아 둔 운임을 드릴까요? 우리 기술자들은 거점의 설비를 손볼 수도 있어요.”',[
            end('조합과 귀환 운임을 정산한다','대기 명단의 마지막 줄에 도착 도장이 찍혔습니다.',5100,2),
            end('귀환 기술자들과 거점 정비를 시작한다','기술자들이 부두 설비를 복구합니다. 자사 정기편이 부품을 공급합니다.',0,4,-15,55)])]}
  };
  const newCases=[
    ['beacon','등대지기의 미납 장부','베일 관측항','등대가 전력 요금을 내지 못했습니다. 구조 신호와 광고 계약이 같은 수신기에 들어옵니다.','렌즈를 수리한다','광고주의 독점 시간을 판다','안전 신호를 무료 공개한다','미납 전력 계약을 인수한다','연체 채권을 재판매한다','항만과 공동 전력망을 연다','escort'],
    ['orchard','온실의 마지막 수확','헤스티아 온실','난방이 끊긴 온실에 마지막 열매가 남았습니다. 식당과 종자은행이 각각 연락했습니다.','수확 작업을 지원한다','귀빈 식당에 전량 넘긴다','항만 식당에 나눠 공급한다','종자 보관실을 복구한다','특허 종자 사용권을 판다','농원과 장기 운송을 맺는다','tea'],
    ['clock','두 개의 출항 시각','카덴자 배선실','공식 시계와 선주의 시계가 다릅니다. 한 번의 선적 지연이 위약금 분쟁으로 번졌습니다.','항법 시계를 교정한다','민간 보정료를 받는다','교정표를 공개한다','계약서 원본을 조사한다','위약 채권을 중개한다','조합에 표준 계약서를 제공한다','patent'],
    ['museum','빈 액자 속 인수증','오로라 미술관','기증자가 그림의 운송비를 잊었습니다. 수장고에서 원본 인수증이 발견됐습니다.','수장고 조사비를 낸다','기증자에게 보관료를 청구한다','미술관에 자료를 돌려준다','순회 전시를 보증한다','독점 표값을 정산한다','항만 공동 전시를 연다',null],
    ['blackbox','잔해 속 마지막 목소리','움브라 인양조','파손된 선단의 기록장치를 찾았습니다. 보험사는 화물 목록만, 가족들은 마지막 목소리를 원합니다.','기록장치를 복원한다','보험사에 증거를 양도한다','가족에게 녹음을 전달한다','잔해 회수를 보증한다','금속 매각금을 받는다','안전 항로 표지를 설치한다','escort'],
    ['union','광산 교대의 빈 의자','모르스 광산조합','야간조가 임금 미지급으로 멈췄습니다. 광맥은 살아 있지만 새 교대는 들어오지 않습니다.','교대 임금을 선지급한다','출하 채권으로 회수한다','조합과 공동 선적한다','소유주의 채무를 조사한다','담보 설비를 중개한다','기술자 공동 정비소를 연다','patent'],
    ['archive','별이 지워진 지도','이오네 도서항','새 항성표의 한 구역이 비어 있습니다. 개인 소장가와 공공 관측소가 원판을 찾습니다.','원판 복원비를 낸다','소장가에 전용 판본을 판다','관측소에 무료 제공한다','탐사대의 귀환편을 예약한다','탐사 기록 중개료를 받는다','귀환선에 공동 선석을 연다','gate'],
    ['garden','귀환선의 작은 숲','에덴 종자항','귀환선 화물칸에서 묘목이 자랍니다. 검역관은 압류를, 승무원은 고향의 숲을 말합니다.','독립 검역을 의뢰한다','민간 정원에 이식권을 판다','승무원에게 묘목을 돌려준다','격리 온실을 임차한다','희귀 묘목의 임대료를 받는다','항만 공동 정원을 개방한다',null]
  ];
  for(const [i,[id,title,sender,message,a,a0,a1,b,b0,b1,perk]] of newCases.entries()){
    const day=i<4?200:i<6?260:320;
    cases[id]={title,sender,message,day,paths:[
      path(a,1800+i*230,'담당자가 현장을 확인하고 다음 날 결과를 보내기로 했습니다.',sender+' · “처리는 끝났습니다. 대금을 받을지 공동 계약으로 이어갈지 결정해 주세요.”',[
        end(a0,title+'의 일회 계약을 정산했습니다. 다음 요청에는 새로운 조건이 적용됩니다.',4500+i*550,-2),
        end(a1,sender+'가 공동 선적과 안전 자료를 개방했습니다.',600+i*80,3,12,0,perk)]),
      path(b,1100+i*170,'원본 기록과 현장 확인을 함께 진행합니다.',sender+' · “협의가 끝났습니다. 단기 정산과 거점 협력 중 선택할 수 있습니다.”',[
        end(b0,b0+' 조건의 정산서가 도착했습니다.',2800+i*400,0),
        end(b1,b1+' 협약에 서명했습니다. 정기편 일부를 협력 사업에 배정합니다.',0,4,-8,18,perk)])]};
  }
  const integer = Number.isSafeInteger;
  function valid(s) {
    const d=s.dispatch;
    if(d===undefined)return true;
    if(!d||!Object.hasOwn(cases,d.id)||!integer(d.opened)||d.opened<1||d.opened>s.day||
      (d.opened<(cases[d.id].day||(d.id==='gate'?GameData.gateDay:1))))return false;
    if(d.recent!==undefined&&(!Array.isArray(d.recent)||d.recent.length>3||new Set(d.recent).size!==d.recent.length||!d.recent.every(id=>Object.hasOwn(cases,id))))return false;
    const closed=d.closed!==undefined;
    if(closed&&(!integer(d.closed)||d.closed<d.opened||d.closed>s.day))return false;
    if(d.path===null)return closed&&d.closed===d.opened&&d.ending===undefined;
    if(![0,1].includes(d.path))return false;
    if(!closed)return d.ending===undefined&&s.day<=d.opened+3;
    if(d.ending===undefined)return d.closed===d.opened+4;
    return [0,1].includes(d.ending)&&d.closed>d.opened&&d.closed<=d.opened+3;
  }
  function offer(s) {
    const prior=s.dispatch;
    if(prior&&(prior.closed===undefined||s.day<prior.closed+6))return null;
    const picks=[];
    const extra=newCases.map(c=>c[0]).filter(id=>s.day>=cases[id].day);
    if(extra.length&&prior){const all=[...extra,'gate','cold','mold','tow'],offset=Math.floor(s.day/6)%all.length;picks.push(...all.slice(offset),...all.slice(0,offset));}
    if(s.day>=GameData.gateDay)picks.push('gate');
    if(s.freight||s.event?.id==='risk'||s.exchange.routes.length)picks.push('tow');
    if(s.event?.id==='breakthrough')picks.push('mold');
    if(s.event?.id==='boom'||MarketCycle.tight(s))picks.push('cold');
    const rotation=['cold','mold','tow'],n=Math.floor(s.day/4)%3;
    picks.push(rotation[n],rotation[(n+1)%3],rotation[(n+2)%3]);
    const recent=prior?[prior.id,...(prior.recent||[])]:[];
    return picks.find(id=>!recent.includes(id))||recent.slice().reverse().find(id=>picks.includes(id));
  }
  function outcome(s) {
    const d=s.dispatch;
    return d?.ending===undefined?null:cases[d.id].paths[d.path].endings[d.ending];
  }
  function active(s) {
    const result=outcome(s);
    return result&&s.day<s.dispatch.closed+4?result:null;
  }
  function choose(s,key) {
    const [id,stage,index]=key.split('/'),d=s.dispatch,i=Number(index);
    if(!Object.hasOwn(cases,id))throw Error('통신이 종료되었습니다.');
    const c=cases[id];
    if(stage==='open'&&offer(s)===id){
      const recent=d?[d.id,...(d.recent||[]).filter(last=>last!==d.id)].slice(0,3):[];
      if(index==='pass'){
        s.dispatch={id,opened:s.day,recent,path:null,closed:s.day};
        Economy.note(s,'event',c.title+' · 수임 사양','다른 선사에 요청을 넘겼습니다.');return;
      }
      if(!['0','1'].includes(index))throw Error('제시된 대응을 선택하세요.');
      const p=c.paths[i];
      Economy.charge(s,p.cost);
      s.dispatch={id,opened:s.day,recent,path:i};
      Economy.note(s,'event',c.title+' · '+p.label,'지출 '+money(p.cost)+' · D'+(s.day+1)+' 후속 회신');return;
    }
    if(stage!=='reply'||!d||d.id!==id||d.closed!==undefined||s.day<=d.opened||
      s.day>d.opened+3||!['0','1'].includes(index))throw Error('지금 응답할 수 없는 통신입니다.');
    const result=c.paths[d.path].endings[i];
    d.closed=s.day;d.ending=i;
    s.rep=Math.max(0,Math.min(100,s.rep+result.rep));
    Economy.note(s,'event',c.title+' · '+result.label,result.report+' '+terms(result));
  }
  function advance(s) {
    const d=s.dispatch;
    if(!d||d.closed!==undefined)return;
    if(s.day===d.opened+1)Economy.note(s,'event',cases[d.id].title+' · 후속 회신 도착',cases[d.id].paths[d.path].reply);
    if(s.day===d.opened+4){
      d.closed=s.day;
      Economy.note(s,'event',cases[d.id].title+' · 회신 기한 만료','항만이 남은 일감을 회수했습니다. 선지출은 정산됐습니다.');
    }
  }
  function accounts(s) {
    const d=s.dispatch;
    return {cost:d?.opened===s.day&&d.path!==null?cases[d.id].paths[d.path].cost:0,
      income:d?.closed===s.day?(outcome(s)?.income||0):0};
  }
  const money=n=>n.toLocaleString('ko-KR')+' CR';
  const sign=n=>(n>0?'+':'')+n;
  function terms(r) {
    const items=['당일 결산 '+money(r.income),'평판 '+sign(r.rep)];
    if(r.perk)items.push('4일간 '+perks[r.perk]);
    if(r.trade)items.push('4일간 정기편 매출 '+sign(r.trade)+'%');
    if(r.facility)items.push('4일간 시설 매출 '+sign(r.facility)+'%');
    return items.join(' · ');
  }
  function status(s) {
    const id=offer(s),d=s.dispatch;
    if(id)return '수신 · '+cases[id].title;
    if(d.closed===undefined)return (s.day===d.opened?'회신 대기 · ':'답신 도착 · ')+cases[d.id].title;
    return '처리 기록 · '+cases[d.id].title;
  }
  function view(s) {
    const id=offer(s),d=s.dispatch,c=cases[id||d.id];
    if(id){
      return UI.kv('발신',c.sender)+'<p>'+c.message+'</p>'+c.paths.map((p,i)=>
        '<button class="list-choice" data-act="dispatchChoice" data-id="'+id+'/open/'+i+'" '+(s.cash<p.cost?'disabled':'')+'><span>'+p.label+'<small>'+p.lead+'</small></span><b>'+money(p.cost)+'</b></button>').join('')+
        '<p class="hint">지금 지출하고 다음 날 답신을 받습니다. 답신은 도착일 포함 3일 동안 유효합니다. 기한이 지나면 선지출만 남습니다.</p>'+UI.btn('다른 선사에 넘긴다','dispatchChoice',id+'/open/pass',false,false);
    }
    const p=c.paths[d.path],r=outcome(s);
    if(d.closed!==undefined)return '<p>'+(r?r.report:d.path===null?'다른 선사가 요청을 인계받았습니다.':'회신 기한이 지나 항만이 요청을 회수했습니다.')+'</p>'+
      (r?UI.kv('결정',r.label)+'<p>'+terms(r)+'</p>'+(r.perk||r.trade||r.facility?UI.kv('계약 효과 잔여',Math.max(0,d.closed+4-s.day)+'회 결산'):''):'')+UI.kv('다음 수신','D'+(d.closed+6)+'부터');
    const header=UI.kv('보낸 지시',p.label)+UI.kv('선지출',money(p.cost));
    if(s.day===d.opened)return header+'<p>'+p.lead+'</p>'+UI.kv('회신 예정','D'+(d.opened+1));
    return header+'<p>'+p.reply+'</p>'+UI.kv('응답 마감','D'+(d.opened+3)+' 결산 전')+p.endings.map((result,i)=>
      '<button class="list-choice" data-act="dispatchChoice" data-id="'+d.id+'/reply/'+i+'"><span>'+result.label+'<small>'+terms(result)+'</small></span></button>').join('');
  }
  return {cases,valid,offer,active,choose,advance,accounts,status,view};
})();
