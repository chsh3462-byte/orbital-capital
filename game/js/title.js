'use strict';
window.TitleScreen=(()=>{
  const names={auto:'자동 저장',manual:'수동 저장'};
  async function readSlots(read){
    return Promise.all(Object.keys(names).map(async id=>{
      try{
        const saved=await read(id);
        return {id,saved,status:saved?'ready':'empty'};
      }catch{return {id,saved:null,status:'error'};}
    }));
  }
  function describe(slot){
    if(slot.status==='error')return '읽기 오류';
    if(!slot.saved)return '비어 있음';
    const s=slot.saved;
    return 'D'+s.day+' · '+Expansion.presets[Expansion.preset(s)].name+' · '+GameData.difficulty(s).name+' · '+UI.money(s.cash);
  }
  function showSlots(slots,profile){
    const ready=slots.find(slot=>slot.saved);
    const host=document.getElementById('title-slots');
    host.replaceChildren();
    for(const slot of slots){
      const row=document.createElement('label'),radio=document.createElement('input'),info=document.createElement('small');
      row.className='title-slot';radio.type='radio';radio.name='resume-slot';radio.value=slot.id;
      radio.disabled=!slot.saved;radio.checked=slot===ready;info.textContent=describe(slot)+(slot.saved&&Freight.qualified(slot.saved)?' · 특별 운송 개방':'');
      row.append(radio,document.createTextNode(names[slot.id]),info);host.append(row);
    }
    document.getElementById('title-profile').textContent=profile;
    const resume=document.querySelector('[data-act="titleContinue"]'),start=document.querySelector('#title-screen [data-act="newCompany"]');
    resume.disabled=!ready;resume.classList.toggle('primary',!!ready);start.disabled=false;start.classList.toggle('primary',!ready);
    document.querySelectorAll('.title-foot button').forEach(b=>b.disabled=false);
  }
  function scene(canvas){
    // Draw at a fixed pixel resolution. The orbital plane is tilted in screen space.
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    const pixels=ctx.createImageData(w,h),out=pixels.data;
    const radius=112,cos=.953,sin=.303;
    const bands=[[52,49,89],[88,80,132],[105,109,160],[148,138,176],[184,159,184],[193,175,187],[150,137,172]];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const dx=x-465,dy=y-211,nx=dx/radius,ny=dy/radius,d=nx*nx+ny*ny;
      const grain=((Math.imul(x+13,73856093)^Math.imul(y+37,19349663))>>>0)%997;
      const u=dx*cos-dy*sin,v=dy*cos+dx*sin,ring=Math.hypot(u,v/.28)/radius;
      let color=null;
      if(d<=1){
        const z=Math.sqrt(1-d);
        const lat=ny*.86+nx*.19+z*.24;
        const swirl=.038*Math.sin(nx*8+lat*9)+.018*Math.sin(23*lat-nx*13);
        const wave=.5+.26*Math.sin((lat+swirl)*34)+.15*Math.sin((lat+swirl)*74)+.08*Math.sin((lat+swirl)*137);
        const band=bands[Math.max(0,Math.min(bands.length-1,Math.floor(wave*bands.length)))];
        const sun=Math.max(0,(-nx*.55-ny*.62+z*.41));
        const light=.26+.79*Math.floor((sun+(grain/997-.5)*.04)*14)/14;
        const rim=Math.pow(1-z,5)*sun;
        color=band.map((c,i)=>c*light+rim*[63,82,91][i]);
      }else if(grain>993){
        const b=30+grain%6*18;color=[b,b+10,b+24];
      }
      if(ring>1.23&&ring<1.94&&(v>0||d>1)){
        const dust=Math.sin(ring*185)*.18+Math.sin(ring*71)*.17+grain/997*.12;
        const gap=(ring>1.59&&ring<1.64)||(ring>1.81&&ring<1.83);
        if(!gap){const l=(.75+dust)*(v>0?1:.72);color=[174*l,149*l,163*l];}
      }
      if(color){const i=(y*w+x)*4;out[i]=color[0];out[i+1]=color[1];out[i+2]=color[2];out[i+3]=255;}
    }
    ctx.putImageData(pixels,0,0);
  }
  return {readSlots,describe,showSlots,scene};
})();
