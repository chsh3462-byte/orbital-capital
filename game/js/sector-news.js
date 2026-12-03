'use strict';
window.SectorNews=(()=>{
  const {templates,byId}=NewsCatalog;
  const cap=3, cooldown=4, historyLimit=30;
  const labels={market:'시장·항로',corporate:'기업·경매',decision:'운영 결단',chain:'연쇄 사건'};
  const measures={price:'현물 시세',raid:'도착 항로 습격률',valuation:'주가 회귀 기준',dividend:'주당 배당',budget:'새 위탁 입찰 예산',appraisal:'새 위탁 권장 시작가'};
  const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
  const waiting=e=>!!byId[e.template].options&&e.choice===null;
  function roll(book) {
    book.seed=(Math.imul(book.seed,1664525)+1013904223)>>>0;
    return book.seed/4294967296;
  }
  function weight(t,phase){return t.phase===phase?3:1;}
  function targetName(e) {
    const type=byId[e.template].target;
    if(type==='port')return Commerce.port(e.target).name+' · '+Commerce.byId(e.good).name;
    if(type==='firm')return GameData.rivals.find(r=>r.id===e.target).name+' ('+e.target+')';
    return Freeport.buyers[e.target];
  }
  const targetKey=(t,id)=>t.target+'/'+id;
  function addLog(s,e,text) {
    const detail=targetName(e)+' · '+text;
    s.news.log.unshift({day:s.day,name:byId[e.template].name,detail});
    if(s.news.log.length>historyLimit)s.news.log.pop();
    Economy.note(s,'event',byId[e.template].name,detail);
  }
  function effects(e) {
    const t=byId[e.template];
    if(t.options)return e.won?t.options[e.choice].effects:{};
    return t.stages[e.stage].effects;
  }
  function describe(values) {
    return Object.entries(values).map(([key,n])=>measures[key]+' '+(n>0?'+':'')+n+(key==='raid'?'%p':'%')).join(' · ');
  }
  function modifier(s,key,target,good,day=s?.day) {
    if(!s?.news)return 0;
    if(key==='price'&&day<s.day){
      const close=s.news.closes.find(row=>row.day===day);
      return close?.prices.find(p=>p.target===target&&p.good===good)?.value||0;
    }
    let total=0;
    for(const e of s.news.active){
      if(day<e.since||day>=e.until||e.target!==target||(key==='price'&&e.good!==good))continue;
      total+=effects(e)[key]||0;
    }
    return total;
  }
  function targets(s,t) {
    if(t.target==='firm')return s.markets.filter(r=>!r.acquired).map(r=>r.id);
    if(t.target==='foundation')return Freeport.buyers.map((_,i)=>i);
    return s.planets.map(p=>p.id);
  }
  function available(s,t) {
    const b=s.news;
    return targets(s,t).filter(id=>{
      const key=targetKey(t,id);
      return !b.active.some(e=>targetKey(byId[e.template],e.target)===key)&&!Object.hasOwn(b.cool,key);
    });
  }
  function release(s,e,reason) {
    const b=s.news;
    addLog(s,e,reason);
    b.cool[targetKey(byId[e.template],e.target)]=s.day+cooldown;
    b.active.splice(b.active.indexOf(e),1);
  }
  function issue(s) {
    const b=s.news;
    if(b.active.length>=cap)return;
    const phase=MarketCycle.phase(s).id;
    const pool=templates.filter(t=>!b.active.some(e=>e.template===t.id||(t.options&&waiting(e)))&&available(s,t).length);
    if(!pool.length)return;
    let pick=roll(b)*pool.reduce((sum,t)=>sum+weight(t,phase),0);
    const t=pool.find(t=>(pick-=weight(t,phase))<0)||pool.at(-1);
    const candidates=available(s,t);
    const target=candidates[Math.floor(roll(b)*candidates.length)];
    let good=null;
    if(t.target==='port'){
      const goods=Commerce.availableGoods(s),local=goods.filter(g=>g.origin===target||g.hub===target);
      const list=local.length&&roll(b)<.55?local:goods;
      good=list[Math.floor(roll(b)*list.length)].id;
    }
    const e={id:++b.serial,template:t.id,target,good,stage:0,since:s.day,until:s.day+t.stages[0].days};
    if(t.options)Object.assign(e,{choice:null,won:null,draw:Math.floor(100*roll(b))});
    b.active.push(e);
    addLog(s,e,(t.options?'결단 요청':t.stages[0].name)+' · D'+(e.until-1)+' 결산까지'+(describe(effects(e))?' · '+describe(effects(e)):''));
  }
  function enable(s,seed=window.crypto?.getRandomValues(new Uint32Array(1))[0]??((s.seed^Math.imul(s.day,1597334677))>>>0)) {
    if(s.news)throw Error('이미 섹터 뉴스를 수신하고 있습니다.');
    s.news={seed,closes:[],serial:0,next:s.day+2,active:[],cool:{},log:[],paid:0,award:0};
    issue(s);
  }
  function decide(s,id,index) {
    const b=s.news,e=b?.active.find(e=>e.id===id);
    if(!e||!waiting(e)||s.day>=e.until)throw Error('이미 처리되었거나 마감된 요청입니다.');
    const t=byId[e.template];
    if(!int(index,0,t.options.length-1))throw Error('제시된 대응을 선택하세요.');
    const o=t.options[index];
    Economy.charge(s,o.cost);
    b.paid+=o.cost;e.choice=index;e.won=e.draw<o.odds;
    if(e.won){b.award+=o.award;s.rep=Math.min(100,Math.max(0,s.rep+o.rep));}
    const result=o.name+' · '+(e.won?'성사':'실패')+' · 지출 '+money(o.cost)+' / 당일 결산 '+money(e.won?o.award:0)+' / 평판 '+(e.won?o.rep:0);
    if(Object.keys(effects(e)).length)addLog(s,e,result+' · '+describe(effects(e)));
    else release(s,e,result);
  }
  function closeDay(s) {
    const b=s.news;if(!b)return;
    const prices=b.active.filter(e=>effects(e).price).map(e=>({target:e.target,good:e.good,value:effects(e).price}));
    b.closes.unshift({day:s.day,prices});if(b.closes.length>6)b.closes.pop();
    b.paid=0;b.award=0;
  }
  function advance(s) {
    const b=s.news;if(!b)return;
    for(const key of Object.keys(b.cool))if(b.cool[key]<=s.day)delete b.cool[key];
    for(const e of [...b.active]){
      if(s.day<e.until)continue;
      const t=byId[e.template],next=t.stages[e.stage+1];
      if(next){
        e.stage++;e.since=s.day;e.until=s.day+next.days;
        addLog(s,e,'후속 · '+next.name+' · '+describe(next.effects));
      }else release(s,e,waiting(e)?'마감 · 미개입 처리 (지출·보상 없음)':'영향 종료');
    }
    if(s.day>=b.next){issue(s);b.next=s.day+2;}
  }
  function retireFirm(s,id){
    const e=s.news?.active.find(e=>byId[e.template].target==='firm'&&e.target===id);
    if(e)release(s,e,'합병에 따른 상장 종료');
  }
  function valid(s) {
    const b=s.news;if(b===undefined)return true;
    if(!b||!int(b.seed,0,4294967295)||!int(b.next,s.day+1,s.day+2)||!int(b.serial,1,Number.MAX_SAFE_INTEGER)||
      ![b.paid,b.award].every(n=>int(n,0,Number.MAX_SAFE_INTEGER))||!Array.isArray(b.active)||b.active.length>cap||
      !b.cool||typeof b.cool!=='object'||Array.isArray(b.cool)||!Array.isArray(b.log)||b.log.length>historyLimit)return false;
    if(!Array.isArray(b.closes)||b.closes.length>6||!b.closes.every((row,i)=>row&&row.day===s.day-1-i&&Array.isArray(row.prices)&&row.prices.length<=cap&&row.prices.every(p=>p&&Commerce.port(p.target)&&Commerce.byId(p.good)&&int(p.value,-100,100))))return false;
    const allowed=new Set([...s.planets.map(p=>'port/'+p.id),...s.markets.map(r=>'firm/'+r.id),...Freeport.buyers.map((_,i)=>'foundation/'+i)]);
    if(!Object.entries(b.cool).every(([k,v])=>allowed.has(k)&&int(v,s.day+1,s.day+cooldown)))return false;
    const keys=new Set(),ids=new Set(),types=new Set();
    for(const e of b.active){
      if(!e||!Object.hasOwn(byId,e.template))return false;
      const t=byId[e.template],key=targetKey(t,e.target);
      if(!targets(s,t).includes(e.target)||keys.has(key)||Object.hasOwn(b.cool,key)||ids.has(e.id)||types.has(t.id)||
        !int(e.id,1,b.serial)||!int(e.stage,0,t.stages.length-1)||!int(e.since,1,s.day)||
        e.until!==e.since+t.stages[e.stage].days||e.until<=s.day)return false;
      if(t.target==='port'?!Commerce.availableGoods(s).some(g=>g.id===e.good):e.good!==null)return false;
      if(t.options&&(!int(e.draw,0,99)||(e.choice===null?e.won!==null:
        !int(e.choice,0,t.options.length-1)||e.won!==(e.draw<t.options[e.choice].odds))))return false;
      keys.add(key);ids.add(e.id);types.add(t.id);
    }
    return b.active.filter(waiting).length<=1&&b.log.every(l=>l&&int(l.day,1,s.day)&&[l.name,l.detail].every(v=>typeof v==='string'&&v.length<512));
  }
  const money=n=>n.toLocaleString('ko-KR')+' CR';
  function badge(s) {
    if(!s.news)return '섹터 뉴스 · 수신 설정';
    const a=s.news.active,lead=a.find(waiting)||a.at(-1);
    return lead?(waiting(lead)?'결단 요청':'섹터 뉴스')+' · '+byId[lead.template].name+' · '+a.length+'건':'섹터 뉴스 · 다음 수신 D'+s.news.next;
  }
  function view(s) {
    if(!s.news)return '<p>현물 시세와 항로, 상장사와 경매에 영향을 주는 뉴스를 이 회사에 적용합니다. 수신 즉시 첫 사건이 도착합니다.</p>'+UI.btn('이 회사에서 섹터 뉴스 수신','enableNews');
    const cards=s.news.active.slice().sort((a,b)=>Number(waiting(b))-Number(waiting(a))).map(e=>{
      const t=byId[e.template],st=t.stages[e.stage];
      let html='<article class="news-card"><small>'+labels[t.group]+' · '+targetName(e)+'</small><h3>'+t.name+'</h3>'+UI.kv('남은 기간',(e.until-s.day)+'일 · D'+(e.until-1)+' 결산까지');
      if(t.options||t.group==='chain')html+='<p>'+(t.group==='chain'?(e.stage+1)+'/'+t.stages.length+' · ':'')+st.name+'</p>';
      if(waiting(e)){
        html+=t.options.map((o,i)=>'<button class="list-choice" data-act="newsChoice" data-id="'+e.id+'/'+i+'" '+(o.cost>s.cash?'disabled':'')+'><span>'+o.name+'<small>지출 '+UI.money(o.cost)+' · 성공 '+o.odds+'% · 성사 시 결산 +'+UI.money(o.award)+' / 평판 '+o.rep+(describe(o.effects)?' · '+describe(o.effects):'')+'</small></span></button>').join('');
        html+='<small>실패하면 지출만 남습니다. 마감까지 미응답 시 비용 없이 미개입 처리합니다.</small>';
      }else html+='<p>'+(t.options?t.options[e.choice].name+' · ':'')+describe(effects(e))+'</p>';
      return html+'</article>';
    });
    const legacy=s.event&&GameData.events.find(e=>e.id===s.event.id);
    const sector=legacy?'<article class="news-card"><small>은하 전역 · 기존 경제 이벤트</small><h3>'+legacy.name+'</h3><p>'+legacy.desc+' · '+s.event.left+'일 남음</p></article>':'';
    return '<p class="hint">'+MarketCycle.phase(s).name+' 국면 · 다음 편성 D'+s.news.next+' · 뉴스 동시 최대 3건</p>'+cards.join('')+sector+
      '<h3>최근 사건</h3>'+UI.table(['날짜','사건','영향·처리'],s.news.log.map(l=>['D'+l.day,UI.esc(l.name),UI.esc(l.detail)]));
  }
  return {enable,closeDay,advance,decide,retireFirm,modifier,valid,badge,view,weight,waiting};
})();
