(() => {
  const canvas = document.querySelector('#scroll-story');
  const c = canvas.getContext('2d');
  if (!c) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.max(0, Math.min(1,x));
  const navy = '#101f36', steel = '#405773', silver = '#a1bdd3', pale = '#d7edf8';
  const skin = '#ffbf94', hair = '#18263b', coat = '#126397';
  const pieces = [];
  let frame, last = 0, clock = 0, previous = 0, wave = 0;
  const box = (x,y,w,h,r,color,edge,weight=1.5) => {
    c.fillStyle=color;
    c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke()}
  };
  function dot(x,y,r,color) {
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function line(color,width,...coords) {
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    c.stroke();
  }
  function gradient(y, h, a, b) {
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  // A scroll threshold releases each piece. Gravity keeps acting if scrolling stops.
  function part(at,x,y,offset,angle,paint) {
    pieces.push({at,x,y,offset,angle,paint,t:0});
  }
  part(.012,77,151,-12,-.23,()=>{
    box(43,148,68,8,4,steel,navy,2);
    box(45,146,64,6,3,gradient(146,6,pale,silver),navy);
    line('#f5fdff',1.4,50,148,104,148);
  });
  part(.064,77,140,22,.32,()=>{
    box(66,128,22,19,2,gradient(128,18,steel,silver),navy,2);
    line(pale,1.4,69,136,69,144);
    line(navy,2,61,146,93,146);
  });
  part(.12,77,126,12,.18,()=>{
    box(14,119,126,14,6,steel,navy,2.5);
    box(16,120,122,10,4,gradient(120,10,silver,'#607b97'));
    dot(129,126,2,'#52ffd7');
    line(navy,2,69,126,85,126);
  });
  part(.173,19,91,-10,-.5,()=>{
    box(14,54,10,69,4,steel,navy,2.5);
    line(silver,1.8,16.5,60,16.5,119);
  });
  part(.225,135,91,16,.42,()=>{
    box(130,54,10,69,4,steel,navy,2.5);
    line(silver,1.6,137,60,137,119);
  });
  part(.28,77,87,-9,-.17,()=>{
    box(20,55,114,67,3,navy);
    box(23,58,108,61,2,gradient(58,61,'#158de3','#064994'));
    c.save(); c.beginPath();c.roundRect(23,58,108,61,2);c.clip();
    c.fillStyle='#b5efff22';c.beginPath();c.moveTo(23,58);c.lineTo(78,58);
    c.lineTo(37,119);c.lineTo(23,119);c.fill();
    if(!wave && !motion.matches){
      for(let i=0;i<6;i++){
        let left=31+(i%3===1?8:0);
        const w=[43,34,48,24,40,21][i];
        const len=clamp((clock*4.5)%9-i)*w;
        if(len>0)line(i%2?'#9be9fe':'#d9f9ff',2.8,left,69+i*8,left+len,69+i*8);
      }
    }else{
      // A still expression replaces the moving code during the greeting.
      for(const x of [60,94]){
        dot(x,83,5,navy);dot(x+1.5,81.5,1.5,'#fff');
      }
      c.beginPath();c.moveTo(64,97);c.quadraticCurveTo(77,112,90,97);
      c.strokeStyle=navy;c.lineWidth=3.4;c.stroke();
    }
    c.restore();
  });
  part(.34,77,53,17,.18,()=>{
    box(14,47,126,10,5,gradient(47,10,steel,navy),navy,2);
    line(silver,1.6,20,49,134,49);
    dot(77,53,2.1,'#0b1626');dot(77,53,.9,'#79d7ff');
  });
  // Leave a short interval with the complete monitor on its own.
  part(.445,98,45,16,.32,()=>{
    box(85,43,43,4,2,silver,navy,1.5);
    line('#f1fcff',1,91,44,119,44);
  });
  part(.51,124,34,-14,-.32,()=>{
    line(navy,5.8,118,44,126,22);
    line('#288ac5',3,118,43,126,22);
    line('#aff4ff',1,118,41,124,24);
  });
  // Once the developer starts landing, finish the figure even if scrolling pauses.
  const developerAt = .65;
  part(developerAt,38,39,-12,-.35,()=>{
    line(navy,10,56,41,33,39,17,32);
    line(steel,6,56,41,33,39,17,32);
    line(navy,11,54,42,32,42,12,43);
    line('#2d465e',6.4,54,42,32,42,12,43);
    line(navy,7,9,38,13,44); line(pale,2.2,6,39,10,46);
    line(navy,7,15,27,17,34); line(pale,2,12,27,14,34);
  });
  part(developerAt,67,37,14,.32,()=>{
    line(navy,16,54,40,73,35);
    line(coat,12,54,40,73,35);
    line('#43b1db',2.2,54,35,68,31);
    line(navy,7,74,35,80,29);line(skin,4.5,74,35,80,29);
    line(navy,6,72,36,77,43,86,31);line(coat,3.5,72,36,77,43,86,31);
    dot(86,31,2.6,skin);
  });
  part(developerAt,84,24,-17,-.35,()=>{
    dot(83,21,12,hair);
    box(77,15,18,18,8,skin,navy);
    c.beginPath();c.moveTo(73,24);c.quadraticCurveTo(70,7,84,8);
    c.quadraticCurveTo(95,7,97,17);c.lineTo(87,15);c.lineTo(80,23);
    c.lineTo(78,26);c.closePath();c.fillStyle=hair;c.fill();
    dot(78,24,2.7,skin);
    line(navy,1.8,81,21,87,22);
    box(87,20,9,6,2,'#d2f1f8',navy,1.7);dot(93,23,1.3,navy);
    line('#99503f',1,90,29,92,28);
  });
  part(developerAt,90,40,18,.4,()=>{
    const tap=motion.matches?0:Math.sin(16*clock);
    line(navy,7,70,35,85,43,99,40+tap);
    line('#2184b5',4,70,35,85,43,99,40+tap);
    line(skin,4,99,40+tap,104,41+tap);
    line(skin,1.8,104,40+tap,107,41+tap*1.5);
  });
  part(.94,149,100,16,.26,()=>{
    const swing=motion.matches?0:Math.sin(clock*5.2);
    const wrist=154+swing*2;
    line(navy,8,139,107,149,103,wrist,85);
    line(silver,4,139,107,149,103,wrist,85);
    dot(149,103,4.5,navy);dot(149,103,2.5,pale);
    c.save();c.translate(wrist,86);c.rotate(.1+swing*.42);
    for(const [color,width] of [[navy,6.8],[pale,3.5]]){
      for(const [x,y,a,b] of [[-6,-4,-10,-11],[-4,-7,-6,-18],[0,-8,0,-20],[4,-7,5,-17],[6,-4,9,-13]])
        line(color,width,x,y,a,b);
      box(-8,-10,16,13,6,color,color,width===6.8?3:0.5);
    }
    box(-6,0,12,5,2,'#57caff',navy,1.6);c.restore();
  });

  function render() {
    const scale=canvas.width/176;
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,canvas.width,canvas.height);
    c.setTransform(scale,0,0,scale,0,canvas.height-166*scale);
    c.lineCap='round';c.lineJoin='round';
    for(const piece of pieces){
      const {t,x,y,offset,angle,paint}=piece;
      if(!t)continue;
      const fall=t<.8?1-(t/.8)**2:0;
      const bounce=t>.8?Math.sin((t-.8)*5*Math.PI)*2:0;
      c.save();
      c.globalAlpha=clamp(t*5);
      c.translate(x+offset*fall,y-(y+44)*fall-bounce);
      c.rotate(angle*fall);
      c.translate(-x,-y);
      paint();c.restore();
    }
  }
  function animate(now) {
    frame=0;
    if(document.hidden)return;
    const extent=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const progress=clamp(scrollY/extent);
    canvas.hidden=progress<=0;
    if(canvas.hidden){for(const piece of pieces)piece.t=0;last=0;return}
    const density=Math.min(devicePixelRatio||1,3);
    const w=Math.round(canvas.clientWidth*density),h=Math.round(canvas.clientHeight*density);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const dt=last?Math.min(.06,(now-last)/1000):.016;
    last=now;clock+=dt;
    let moving=false;
    // Stagger consecutive drops even when the user jumps straight to Contact.
    pieces.forEach((piece,i)=>{
      const active=progress>=piece.at;
      const ready=!i||pieces[i-1].t>=.34;
      if(motion.matches)piece.t=active?1:0;
      else if(active && ready)piece.t=clamp(piece.t+dt/.46);
      else if(!active)piece.t=clamp(piece.t-dt/.26);
      if(piece.t!==(active?1:0))moving=true;
    });
    wave=pieces[pieces.length-1].t;
    render();
    if(!motion.matches && (moving||pieces[5].t>0))schedule();
  }
  function schedule(){
    if(!frame && !document.hidden)frame=requestAnimationFrame(animate);
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('pageshow',schedule);
  document.addEventListener('andi:language',schedule);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0;last=0}
    else schedule();
  });
  motion.addEventListener('change',schedule);
  new ResizeObserver(schedule).observe(document.body);
  schedule();
})();
