'use strict';
// This boot script precedes the game modules so a slow asset load cannot delay skipping.
window.StudioIntro=(()=>{
  const root=document.getElementById('studio-intro');
  let timer;
  function finish(){
    if(document.body.dataset.screen!=='intro')return;
    clearTimeout(timer);
    document.body.dataset.screen='title';
    document.getElementById('game-title').focus({preventScroll:true});
    document.dispatchEvent(new Event('studio-title'));
  }
  function replay(){
    clearTimeout(timer);
    document.body.dataset.screen='intro';root.focus({preventScroll:true});
    timer=setTimeout(finish,matchMedia('(prefers-reduced-motion: reduce)').matches?700:2350);
  }
  root.addEventListener('click',finish);
  document.querySelector('[data-act="introReplay"]').addEventListener('click',replay);
  document.addEventListener('keydown',e=>{
    if(document.body.dataset.screen==='intro'&&[' ','Enter','Escape'].includes(e.key)){
      e.preventDefault();e.stopPropagation();finish();
    }
  });
  replay();
  return {replay};
})();
