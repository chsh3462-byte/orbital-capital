'use strict';
// Permanent IDs: new catalogs append to the v1.5 definitions; never renumber old saves.
(() => {
  const regions=[
    {id:'aurora',name:'오로라',day:200,stars:['아르카','헤스티아','카덴자','베일'],color:'#f3c787',threat:4,
      ports:['아르카 항','해돋이 조선소','헤스티아 온실','온천 위성','카덴자 주조항','청동 고리','베일 관측항','길잡이 정거장'],
      firms:[['AUR','오로라 태양조선','항성광 정비',12500,2],['VER','베르단트 생명공업','생태 보급망',9700,1],['CAD','카덴자 합금조합','정밀 합금 규격',14300,0]],
      goods:['태양돛 직물','코로나 집광판','발광 효모','온천 미네랄','기억 합금','적동 촉매','오로라 잉크','항성항법 수정','수경 배양액','곡광 프리즘','광압 베어링','방사선 효소']},
    {id:'umbra',name:'움브라',day:260,stars:['모르스','녹턴','에코','검은 등대'],color:'#bba7ed',threat:9,
      ports:['모르스 광산','그늘의 선거','녹턴 저장항','침묵의 부두','에코 중계항','잔향 공방','암흑 관측소','검은 등대 항'],
      firms:[['UMB','움브라 심층채굴','심층 원료 계약',18200,1],['ECH','에코 신호금융','항성 결제 청산',21300,0],['NOC','녹턴 장갑운송','잔해 회수 협약',16700,2]],
      goods:['암흑 규사','중력 앵커','심층 니켈','야광 균사','잔향 공진기','펄서 신호판','진공 윤활유','블랙아이스','중성자 세라믹','음향 메모리','차광 섬유','무광 연료봉']},
    {id:'elysium',name:'엘리시움',day:320,stars:['이오네','칼리오페','에덴','아스트레아'],color:'#85ddc6',threat:14,
      ports:['이오네 도서항','백야 궁정','칼리오페 악기항','공명 정거장','에덴 종자항','생명의 환초','아스트레아 천문항','새벽의 귀환항'],
      firms:[['ION','이오네 지식재단','공개 연구망',24800,0],['EDN','에덴 성간유통','귀환선 공급망',22600,2],['AST','아스트레아 관측보험','관측 호송 협정',28500,1]],
      goods:['기억 진주','천구 기록필름','공명 목재','성운 현사','진공 종자','산호 배양석','백야 향료','생체 겔','천문 표준시계','항성 지도석','귀환 신호탄','초전도 편조선']}
  ];
  const planets=[],rivals=[],goods=[],stars=[],items=[],ships={};
  const positions=[[.16,.22],[.37,.17],[.68,.19],[.85,.36],[.78,.70],[.57,.83],[.24,.79],[.12,.53]];
  const sprites=['planetAmber','planetRust','planetMoss','planetBlue','planetPurple','planetRing','planetPearl','planetIce'];
  for(const [ri,r] of regions.entries()){
    r.stars.forEach((name,i)=>stars.push({id:r.id+'-star-'+i,name,galaxy:r.id,x:[.27,.76,.67,.18][i],y:[.25,.29,.74,.65][i],color:r.color}));
    r.firms.forEach(([id,name,specialty,price,count],i)=>rivals.push({id,name,en:id+' Consortium',specialty,price,ships:count,galaxy:r.id,unlockDay:r.day,horizon:true,color:r.color,icon:['sun','layers','shield'][i],weight:19+ri*4+i,volatility:.045+i*.016}));
    r.ports.forEach((name,i)=>planets.push({id:r.id+'-'+i,name,galaxy:r.id,star:r.id+'-star-'+Math.floor(i/2),unlockDay:r.day,horizon:true,code:r.id.slice(0,3).toUpperCase()+'-0'+(i+1),sprite:sprites[i],owner:i%3===0?r.firms[i/3][0]:null,price:90000+ri*55000+i*12000,x:positions[i][0],y:positions[i][1]}));
    r.goods.forEach((name,i)=>goods.push({id:r.id+'-goods-'+i,name,deep:true,unlockDay:r.day,origin:r.id+'-'+(i%8),hub:i<8?r.id+'-'+((i+3)%8):['nereid','sable','opal','lyra'][i-8],base:560+ri*350+i*85,art:['chip','luxTideglass','luxWeave','luxSeed'][i%4],use:r.name+' '+r.stars[Math.floor(i%8/2)]+' 항성계의 '+['조선·정비','에너지·관측','식량·생태','공방·문화'][i%4]+' 특산물. 생산항 매입과 지정 소비항 납품을 비교하세요.'}));
  }
  const shipNames=['새벽 우편','바람의 도서관','태양나비','초승달 테라스','회전 정원','망각의 항로','유리 돛대','먼빛 객실','조용한 여행자','여섯 별의 산책','골든 리프','겨울의 귀환','별빛 온실','폐항의 전령','흑진주 유람','한낮의 혜성','분광의 날개','백야의 거실','붉은 등대','마지막 궤도','밤의 모형극장','해시계 순항선','아침의 수집가','세 개의 달','푸른 눈금','파도의 악장','경계의 꽃','제비의 약속','헤스티아의 꿈','장미 항로','그림자 기행','망원경 살롱','구름의 저택','이오네의 서재','천구의 연회','귀환의 종','에덴의 뜰','아스트레아 왕관','영원의 만조','은하를 걷는 집'];
  const artNames=['첫 교대의 아침','빛을 접는 사람','수면 아래의 항구','온천에 내린 별','광산의 푸른 그림자','세공사의 손','남겨진 창문','북쪽 정류장','태양의 작은 정원','별을 실은 나무','항해사의 식탁','늦은 귀향','백야의 초상','항구의 붉은 비','빛바랜 발사대','떠나는 연주자','투명한 공장','침묵의 지도','검은 등대의 밤','해무의 노래','광산 끝의 꽃','무중력 정물','서고의 문','바람 없는 깃발','두 사람의 궤도','이오네의 오후','유리의 기억','울림의 광장','철로 된 숲','거울 속의 배','귀환객의 외투','파란 환초','마지막 천문학자','정비사의 휴일','별을 기다리는 의자','세 번째 노을','우편함의 우주','닫히지 않는 문','모든 항구의 불빛','해가 없는 정오'];
  const relicNames=['불타지 않는 나침반','아르카 첫 관측판','귀환자의 작은 종','별고리 인장','진공 속의 씨앗','느린 시계추','관문의 열쇠편','기억의 렌즈','잊힌 공방 명패','첫 항해의 봉인','밤을 담은 병','헤스티아 종자함','중력의 음차','닫힌 천구도','광산왕의 약속','에코 기록석','눈을 감은 태양','모르스의 계수기','표류자의 좌표판','녹턴의 왕관','조수 없는 물시계','침묵의 악보','검은 등대 심장','별길 나선반','두 번째 지평선','빛의 압력계','사라진 별의 지도','칼리오페 조율쇠','고요한 구체','에덴의 뿌리','원점으로 가는 바늘','이오네 원본 장부','동면자의 편지','영원의 측량자','아스트레아 관측안','관문 건설자의 인장','귀환 신호의 원형','마지막 발아실','은하 이전의 돌','모든 별의 약속'];
  const forms=[['foil','sail','dome','twinhull','clipper','rotunda','keel'],['panel','textile'],['lens','ampoule','tablet','seal','dial','fork','gate']];
  [shipNames,artNames,relicNames].forEach((names,kind)=>names.forEach((name,i)=>{
    const region=regions[Math.min(2,Math.floor(i/14))],form=forms[kind][i%forms[kind].length],id='horizon-'+['ship','art','relic'][kind]+'-'+i;
    const grade=1+Math.floor(i/10),price=Math.round(([38000,12000,58000][kind]*(1+i%10*.31))*[1,3,11,43][grade-1]/1000)*1000;
    items.push({id,art:'ex-'+id,kind:['소형 비행선','회화','아티팩트'][kind],name,price,origin:region.name+' · '+region.stars[i%4]+' 항성계',story:region.ports[i%8]+'에서 전해 온 '+name+'. '+['선실의 항로판에는 첫 출항 때의 별자리가 새겨져 있습니다.','작가는 부두의 교대 기록을 색과 결로 옮기고 뒷면에 제작 일자를 남겼습니다.','봉인된 표면에 남은 좌표는 관문이 열리기 전의 관측 기록과 일치합니다.'][kind],form,variant:i%6,horizonIndex:kind*40+i});
    if(kind===0)ships[id]=[grade,['광압 범선','관측 유람선','원정 살롱선'][i%3],77+grade*8+i%7];
  }));
  const content={regions,planets,rivals,goods,stars,items,ships};
  if(typeof window!=='undefined')window.HorizonContent=content;
  if(typeof module!=='undefined')module.exports=content;
})();
