'use strict';
window.GameData = (() => {
  const planets = [
    {id:'nereid',name:'네레이드',code:'NER-02',sprite:'planetTeal',owner:'player',price:42000,x:.23,y:.32},
    {id:'veyra',name:'베이라',code:'VEY-04',sprite:'planetRust',owner:'HEL',price:55000,x:.72,y:.21},
    {id:'lyra',name:'라이라',code:'LYR-07',sprite:'planetRing',owner:null,price:38000,x:.79,y:.65},
    {id:'orion',name:'오리온',code:'ORI-03',sprite:'planetPurple',owner:'NVA',price:64000,x:.31,y:.77},
    {id:'thalos',name:'탈로스',code:'THA-06',sprite:'planetBlue',owner:'AXM',price:49000,x:.12,y:.59},
    {id:'eir',name:'에이르',code:'EIR-09',sprite:'planetIce',owner:null,price:26000,x:.58,y:.85},
    {id:'mira',name:'미라',code:'MIR-11',sprite:'planetAmber',owner:'LUX',price:61000,x:.46,y:.18},
    {id:'serein',name:'세린',code:'SER-12',sprite:'planetPearl',owner:'SEL',price:59000,x:.89,y:.39},
    {id:'calyx',name:'칼릭스',code:'CAL-13',sprite:'planetMoss',owner:null,price:46000,x:.43,y:.61}
  ];
  const rivals = [
    {id:'HEL',volatility:.068,name:'헬리오스 물류',en:'Helios Logistics',color:'#ffae68',icon:'sun',price:1620,weight:32},
    {id:'NVA',volatility:.068,name:'노바 다이내믹스',en:'Nova Dynamics',color:'#b491ff',icon:'nova',price:2380,weight:28},
    {id:'AXM',volatility:.029,name:'액시엄 테크',en:'Axiom Tech',color:'#63b3ff',icon:'layers',price:1940,weight:22},
    {id:'TOW',volatility:.019,name:'자오선 예항',en:'Meridian Towing',color:'#a9ccaa',icon:'route',price:980,weight:9,ships:1,specialty:'항만 예인 · 연안 화물선 1척'},
    {id:'POL',volatility:.036,name:'극광 냉장해운',en:'Polar Cold Freight',color:'#92c8ff',icon:'box',price:1380,weight:12,ships:2,specialty:'저온 특산물 운송 · 냉장 화물선 2척'},
    {id:'LUX',volatility:.036,name:'미라 등광유리',en:'Mira Beacon Glass',color:'#e7c380',icon:'sun',price:1730,weight:12,specialty:'미라 조명유리 공단'},
    {id:'SEL',volatility:.019,name:'세린 염광조합',en:'Serein Salterns',color:'#abceda',icon:'layers',price:1180,weight:10,specialty:'세린 결정염 생산 기지'},
    {id:'ARC',volatility:.029,name:'변경 호송해운',en:'Arc Convoy',color:'#9cd7ab',icon:'shield',price:2130,weight:14,ships:2,specialty:'변경 항로 운송 · 화물선 2척'}
  ];
  planets.push(
    {id:'sable',name:'사블',galaxy:'vesper',code:'VES-01',sprite:'planetRust',owner:'VGT',price:92000,x:.24,y:.30},
    {id:'lumen',name:'루멘',galaxy:'vesper',code:'VES-02',sprite:'planetAmber',owner:null,price:116000,x:.76,y:.39},
    {id:'brine',name:'브린',galaxy:'vesper',code:'VES-03',sprite:'planetBlue',owner:null,price:78000,x:.36,y:.76},
    {id:'opal',name:'오팔',galaxy:'prism',code:'PRI-01',sprite:'planetPearl',owner:'PAX',price:148000,x:.30,y:.25},
    {id:'rill',name:'릴',galaxy:'prism',code:'PRI-02',sprite:'planetMoss',owner:null,price:96000,x:.72,y:.69},
    {id:'nix',name:'닉스',galaxy:'prism',code:'PRI-03',sprite:'planetIce',owner:'NIX',price:134000,x:.18,y:.63}
  );
  rivals.push(
    {id:'VGT',galaxy:'vesper',name:'베스퍼 관문운수',en:'Vesper Gate Transit',volatility:.062,color:'#e2ac74',icon:'route',price:8600,weight:19,ships:2,specialty:'사블 관문 · 항성간 화물선 2척'},
    {id:'PAX',galaxy:'prism',name:'프리즘 광학거래소',en:'Prism Optics Exchange',volatility:.085,color:'#c8aceb',icon:'layers',price:11200,weight:22,specialty:'오팔 분광 공업단지 · 증권 배당'},
    {id:'NIX',galaxy:'prism',name:'닉스 저온연구',en:'Nix Cryogenics',volatility:.055,color:'#91cddd',icon:'chip',price:7900,weight:17,specialty:'닉스 저온 실험항 · 연구비 절감'}
  );
  planets.push(...HorizonContent.planets);rivals.push(...HorizonContent.rivals);
  const gateDay=200;
  const galaxies={astra:'아스트라',vesper:'베스퍼',prism:'프리즘',...Object.fromEntries(HorizonContent.regions.map(r=>[r.id,r.name]))};
  const unlockDay=id=>HorizonContent.regions.find(r=>r.id===id)?.day||(id==='astra'?1:gateDay);
  const available=(defs,day)=>defs.filter(x=>day>=(x.unlockDay||(x.galaxy?gateDay:1)));
  const planetState=p=>({id:p.id,owner:p.owner,buildings:p.owner?['spaceport']:[]});
  const marketState=r=>({id:r.id,price:r.price,prev:r.price,history:[r.price],shares:0,basis:0,acquired:false,weight:r.weight});
  function openGate(s){
    if(s.day<gateDay)return;
    if(s.deepSpace===undefined){
      if(s.planets.some(p=>planets.find(d=>d.id===p.id)?.galaxy)||s.markets.some(r=>rivals.find(d=>d.id===r.id)?.galaxy))throw Error('관문 기록이 불완전합니다.');
      s.planets.push(...planets.filter(p=>p.galaxy&&!p.horizon).map(planetState));
      s.markets.push(...rivals.filter(r=>r.galaxy&&!r.horizon).map(marketState));
      s.deepSpace=1;
      Economy.note(s,'event','은하 관문 개통','베스퍼·프리즘 6개 항구 및 항성간 회사 3곳 거래 개시');
    }
    if(s.horizonUnlocked===undefined)s.horizonUnlocked=[];
    if(!Array.isArray(s.horizonUnlocked))throw Error('개척 기록이 불완전합니다.');
    for(const region of HorizonContent.regions){
      if(s.day<region.day||s.horizonUnlocked.includes(region.id))continue;
      const ports=planets.filter(p=>p.galaxy===region.id),firms=rivals.filter(r=>r.galaxy===region.id);
      if(ports.some(p=>s.planets.some(x=>x.id===p.id))||firms.some(r=>s.markets.some(x=>x.id===r.id)))throw Error('개척 기록이 불완전합니다.');
      s.planets.push(...ports.map(planetState));s.markets.push(...firms.map(marketState));s.horizonUnlocked.push(region.id);
      Economy.note(s,'event',region.name+' 은하 개통','항성계 4곳 · 항구 8곳 · 경쟁사 3곳 · 교역품 12종. 관제실 은하 탭에서 진입하세요.');
    }
    if(!s.news){SectorNews.enable(s,(s.seed^Math.imul(s.day,1597334677))>>>0);Economy.note(s,'event','은하 뉴스망 자동 연결','관문 개통으로 섹터 뉴스가 활성화됩니다. 관제실의 섹터 뉴스에서 대응하세요.');}
  }
  const difficulties={
    standard:{name:'기존 난도',upkeep:100,risk:0,research:100},
    crisis:{name:'위기 경영',upkeep:125,risk:8,research:115},
    siege:{name:'극한 봉쇄',upkeep:160,risk:18,research:135}
  };
  const difficulty=s=>difficulties[s?.difficulty||'standard'];
  const techs = [
    {id:'warp',name:'워프 추진기',desc:'정기편 매출 누적 +22 / 35 / 43%',cost:18500,icon:'rocket'},
    {id:'cargo',name:'양자 화물칸',desc:'정기편 매출 누적 +22 / 36 / 46% · 레벨당 지정 화물 +4상자',cost:22000,icon:'box'},
    {id:'core',name:'자동 정제 코어',desc:'레벨당 시설 매출 +25%',cost:24000,icon:'cpu'},
    {id:'ai',name:'AI 항법',desc:'레벨당 자동 운항선 1척 추가',cost:27500,icon:'network'},
    {id:'shield',name:'위상 방어막',desc:'레벨당 운항 사고 손실 25% 경감',cost:15000,icon:'shield'}
  ];
  const campaigns = [
    {id:'holo',name:'홀로넷 배너',cost:8500,days:8,boost:.20,rep:4,icon:'ad'},
    {id:'radio',name:'아공간 라디오',cost:14500,days:12,boost:.26,rep:7,icon:'stock'},
    {id:'expo',name:'은하 박람회',cost:26000,days:16,boost:.33,rep:10,icon:'credits'}
  ];
  const facilities = [
    {id:'spaceport',name:'우주 공항',cost:30000,income:1200},
    {id:'refinery',name:'궤도 정제소',cost:46000,income:1750},
    {id:'resort',name:'성간 리조트',cost:72000,income:2250},
    {id:'lab',name:'양자 연구소',cost:110000,income:2950}
  ];
  const events = [
    {id:'boom',name:'물류 호황',desc:'운송 매출 +35%',days:4,mult:1.35},
    {id:'breakthrough',name:'신기술 발표',desc:'시설 매출 +30%',days:5,mult:1.3},
    {id:'risk',name:'소행성대 운항 경보',desc:'운송 매출의 40% 손실 · 방어막으로 경감',days:3,mult:.4}
  ];
  return {galaxies,unlockDay,gateDay,available,planetState,marketState,openGate,difficulties,difficulty,planets,rivals,techs,campaigns,facilities,events};
})();
