// Décor exclusif à l'atelier. Une graine fixe garde le même ciel sur le portrait exporté.
export function paint(c,w,h,aura,close){
  let seed=93;
  const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const x=w/2,y=h*.464,r=Math.min(w*.427,h*.302);
  const circle=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2)};
  const line=(x,y,a,b)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
  const diamond=(x,y,s)=>{
    c.beginPath();c.moveTo(x,y-1.42*s);c.lineTo(x+s*.34,y-s*.32);c.lineTo(x+s,y);c.lineTo(x+s*.34,y+s*.32);c.lineTo(x,y+1.42*s);c.lineTo(x-s*.34,y+s*.32);c.lineTo(x-s,y);c.lineTo(x-s*.34,y-s*.32);c.closePath();c.fill();
  };
  const fog=(cx,cy,rad,tint,alpha)=>{
    c.save();c.globalAlpha=alpha;
    const g=c.createRadialGradient(cx,cy,0,cx,cy,rad);
    g.addColorStop(0,tint);g.addColorStop(1,tint+'00');c.fillStyle=g;c.fillRect(cx-rad,cy-rad,rad*2,rad*2);c.restore();
  };
  const sky=c.createLinearGradient(0,0,0,h);
  ['#071619','#102e32','#284b4a','#102d30','#061416'].forEach((t,i)=>sky.addColorStop([0,.35,.62,.795,1][i],t));
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  fog(x,y,h*.55,'#44908c',.43);
  if(aura)fog(x,y,r*1.36,'#'+aura,.27);
  // Faisceaux à travers la brume.
  for(let i=0;i<27;i++){
    const left=rnd()*w;
    const ray=c.createLinearGradient(left,0,left-h*.37,h*.8);
    ray.addColorStop(0,'#9cf2de00');ray.addColorStop(.27,'#a5f3df09');ray.addColorStop(1,'#a5f3df00');
    c.beginPath();c.moveTo(left,0);c.lineTo(left+4+rnd()*22,0);c.lineTo(left-.32*h,h*.8);c.lineTo(left-.54*h,h*.8);c.fillStyle=ray;c.fill();
  }
  // Crêtes et lisières de pins au loin.
  for(let j=0;j<5;j++){
    const ground=h*(.499+j*.076),slope=.22-j*.026;
    c.fillStyle=['#254746','#1a3d40','#103336','#0a282c','#081f23'][j];
    c.beginPath();c.moveTo(-1,h);
    for(let i=0;i<=100;i++){
      const t=i/100;
      const here=ground+h*(.05*Math.sin(t*13+j*1.7)+.022*Math.sin(t*24+j)-Math.abs(.5-t)*slope+rnd()*.015);
      c.lineTo(t*w,here);
      if(j>1 && Math.abs(t-.5)>.15){
        const size=h*(.01+rnd()*.045)*(j-1)*Math.abs(2*t-1);
        const tree=t*w;
        for(let k=0;k<4;k++){
          c.lineTo(tree-(4-k)*size*.055,here-size*k*.21);
          c.lineTo(tree,here-size*(k*.21+.37));
          c.lineTo(tree+(4-k)*size*.055,here-size*k*.21);
        }
        c.lineTo(tree,here);
      }
    }
    c.lineTo(w+1,h);c.fill();
  }
  const land=c.createLinearGradient(0,h*.71,0,h);
  land.addColorStop(0,'#07191b00');land.addColorStop(.41,'#092125');land.addColorStop(1,'#061417');
  c.fillStyle=land;c.fillRect(0,h*.68,w,h*.32);
  fog(x,h*.68,w*.46,'#6cc8b0',.28);
  // Astrolabe de l'atelier.
  c.save();c.translate(x,y);
  c.strokeStyle='#f0ce8380';c.lineWidth=1;
  for(const f of [.939,.987,1.012]){
    circle(0,0,r*f);c.stroke();
  }
  for(let k=0;k<120;k++){
    c.rotate(Math.PI/60);
    const big=k%10===0;
    c.strokeStyle=big?'#ffe5a3b0':'#e1c28465';
    line(0,-r*.983,0,-r*(big?.907:.966));
    if(big){
      c.fillStyle='#efd08cda';diamond(0,-r*1.012,k%30?3:6);
      c.beginPath();c.moveTo(-r*.044,-r*1.011);c.lineTo(0,-r*1.068);c.lineTo(r*.044,-r*1.011);c.stroke();
    }
  }
  c.restore();
  for(let i=0;i<195;i++){
    const sx=rnd()*w,sy=rnd()*h*.83;
    c.fillStyle=i%3?'#e6d8a2':'#c2fff9';c.globalAlpha=.16+rnd()*.68;
    if(i%14===0)diamond(sx,sy,1+rnd()*2.8);
    else {circle(sx,sy,.38+rnd()*1.03);c.fill()}
  }
  c.globalAlpha=1;
  if(!close){
    c.save();c.translate(x,h*.792);c.scale(1,.204);
    const p=Math.min(w*.40,h*.281);
    fog(0,0,p*1.5,aura?'#'+aura:'#91efd4',aura?.36:.21);
    for(let i=0;i<4;i++){
      c.strokeStyle=['#b3e6ce5a','#ffd98bbd','#fce8a942','#edd0987d'][i];
      c.lineWidth=i===1?2:1.3;circle(0,0,p*[.68,.84,.88,1][i]);c.stroke();
    }
    c.fillStyle='#ffe2a0';
    for(let i=0;i<24;i++){c.rotate(Math.PI/12);diamond(0,p*.94,i%3?2.4:5)}
    fog(0,0,p*.76,'#010c10',.88);
    c.restore();
  }
  const fade=c.createLinearGradient(0,0,w,0);
  for(const [at,v] of [[0,.8],[.13,.29],[.44,0],[.56,0],[.87,.29],[1,.8]])fade.addColorStop(at,'rgba(5,18,21,'+v+')');
  c.fillStyle=fade;c.fillRect(0,0,w,h);
}
