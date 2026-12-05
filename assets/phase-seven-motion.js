const palette = { Ember:'#ffa873', Ice:'#9beef1', Violet:'#c9a4ff' };

function background(context,width,height,top='#18233a',bottom='#09101d') {
  const gradient = context.createLinearGradient(0,0,0,height);
  gradient.addColorStop(0,top); gradient.addColorStop(1,bottom);
  context.fillStyle=gradient; context.fillRect(0,0,width,height);
}
function circle(context,x,y,r,color) {
  context.beginPath(); context.arc(x,y,r,0,Math.PI*2);
  context.fillStyle=color; context.fill();
}
function text(context,value,x,y,color='#deeaf5') {
  context.font='15px system-ui'; context.fillStyle=color; context.fillText(value,x,y);
}
function sky(context,w,h) {
  background(context,w,h);
  for (let i=0;i<36;i++) circle(context,(i*181+13)%w,(i*71+23)%(h*.78),1+(i%3)*.35,'#8bacc291');
  circle(context,w*.8,h*.24,36,'#e3e9c1');
}

const scenes = {
  heart(ctx,w,h,t) {
    background(ctx,w,h,'#2e193a','#100e22');
    const size=7.5+Math.sin(t*4)*.6;
    for (let i=0;i<100;i++) {
      const a=i*Math.PI*2/100;
      const x=16*Math.sin(a)**3;
      const y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);
      circle(ctx,w/2+x*size,h/2-y*size,2.6+(1+Math.sin(t*5+a*4))*.95,i%4===0?'#ffd0da':'#ff799b');
    }
  },
  bat(ctx,w,h,t) {
    sky(ctx,w,h);
    const x=w/2+Math.sin(t*1.3)*w*.22;
    const y=h/2+Math.sin(t*3)*16;
    const lift=Math.floor(t*6)%2?2:5;
    ctx.fillStyle='#141026';
    const blocks=[[-1,-1,3,4],[-1,-2,1,1],[1,-2,1,1],[-7,-lift,2,3],[-5,-lift+1,2,3],[-3,-lift+2,2,3],[2,-lift+2,2,3],[4,-lift+1,2,3],[6,-lift,2,3]];
    for(const [a,b,c,d] of blocks) ctx.fillRect(x+a*9,y+b*9,c*9,d*9);
    ctx.fillStyle='#ffc380'; ctx.fillRect(x-6,y,4,4); ctx.fillRect(x+8,y,4,4);
  },
  telemetry(ctx,w,h,t,state) {
    background(ctx,w,h,'#142130','#08131d');
    const color=palette[state.palette];
    ctx.strokeStyle='#2f4956';
    for (let x=20;x<w;x+=32) { ctx.beginPath();ctx.moveTo(x,30);ctx.lineTo(x,h-32);ctx.stroke(); }
    for (let y=30;y<h-25;y+=32) { ctx.beginPath();ctx.moveTo(20,y);ctx.lineTo(w-20,y);ctx.stroke(); }
    ctx.beginPath();
    for (let x=20;x<w-20;x++) {
      const wave=Math.sin(x*.045-t*4)*25+Math.sin(x*.17-t*7)*8;
      const burst=Math.max(0,Math.cos(x*.033-t*3))**14*48;
      const y=h/2+wave-burst;
      if(x===20)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();
    text(ctx,'SIMULATED SIGNAL',26,24,color);
  },
  bicycle(ctx,w,h,t) {
    background(ctx,w,h,'#18313d','#0d1527');
    ctx.fillStyle='#2c5260';
    for(let i=0;i<15;i++)ctx.fillRect((i*74-t*160%74)-35,h*.76,32,4);
    drawBike(ctx,w/2,h*.73,'#83f3ce','Road',t*5,.82);
    text(ctx,'LOADING DEMO',w/2-57,h*.9);
  },
  cake(ctx,w,h,t,state) {
    background(ctx,w,h,'#33213e','#141225');
    const center=w/2;
    for (const [i,width] of [230,184,134].entries()) {
      const y=250-i*46;
      ctx.fillStyle=['#b995e1','#dfa6c1','#ffd4b1'][i];
      ctx.fillRect(center-width/2,y-35,width,44);
      ctx.fillStyle='#fff1e5';
      ctx.fillRect(center-width/2,y-37,width,9);
    }
    for(const offset of [-44,0,44]) {
      ctx.fillStyle='#9be5dd';ctx.fillRect(center+offset-4,104,8,21);
      if(state.lit) {
        circle(ctx,center+offset+Math.sin(t*16+offset)*2,96,7+Math.sin(t*8+offset),'#ffb864');
        circle(ctx,center+offset,98,3.8,'#fff2c4');
      }
    }
  },
  garden(ctx,w,h,t,state) {
    sky(ctx,w,h);
    ctx.fillStyle='#153622';ctx.fillRect(0,h*.85,w,h*.15);
    for(let i=0;i<6+state.flowers;i++) {
      const x=(58+i*97)%(w-44)+22;
      const y=h*.85;
      const growth=Math.min(1,.33+t*.58+(i%3)*.06);
      const top=y-(64+(i*23)%100)*growth;
      const sway=Math.sin(t*1.6+i)*9*growth;
      ctx.strokeStyle='#79a985';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(x,y+5);ctx.quadraticCurveTo(x+14,(y+top)/2,x+sway,top);ctx.stroke();
      const r=10*growth;
      for(let j=0;j<5;j++) {
        const a=j*Math.PI*.4;circle(ctx,x+sway+Math.cos(a)*r,top+Math.sin(a)*r,r*.64,['#d9a9f9','#91efe0','#ffa7c3'][i%3]);
      }
      circle(ctx,x+sway,top,r*.5,'#ffda81');
    }
  },
};

function drawBike(ctx,x,y,color,wheels,rotation=0,scale=1) {
  const thickness={Urban:5,Road:3,Trail:9,Touring:6}[wheels] ?? 5;
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  for(const offset of [-88,88]) {
    ctx.strokeStyle='#c7d7e5';ctx.lineWidth=thickness;
    ctx.beginPath();ctx.arc(offset,-43,42,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#71849a';ctx.lineWidth=1;
    for(let i=0;i<8;i++) {
      const angle=i*Math.PI*.25+rotation;
      ctx.beginPath();ctx.moveTo(offset,-43);ctx.lineTo(offset+Math.cos(angle)*39,-43+Math.sin(angle)*39);ctx.stroke();
    }
  }
  ctx.strokeStyle=color;ctx.lineWidth=6;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(-88,-43);ctx.lineTo(-27,-110);ctx.lineTo(1,-44);ctx.lineTo(-88,-43);ctx.moveTo(-27,-110);ctx.lineTo(54,-103);ctx.lineTo(1,-44);ctx.moveTo(88,-43);ctx.lineTo(52,-109);ctx.lineTo(67,-120);ctx.stroke();
  ctx.strokeStyle='#d2dce9';ctx.beginPath();ctx.moveTo(-43,-116);ctx.lineTo(-19,-116);ctx.stroke();
  ctx.restore();
}

export function bikePreview(canvas,configuration) {
  const context=canvas.getContext('2d');
  const {width,height}=canvas;
  background(context,width,height,'#234250','#0d1929');
  drawBike(context,width/2,height*.8,{Mint:'#8cf3cc',Amber:'#ffbd80',Violet:'#ccaaff'}[configuration.color],configuration.wheels,0,1.6);
}

export function animation({main,project,get,action,say,save}) {
  const canvas=get('stage');
  const ctx=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state={lit:true,flowers:0,palette:'Ember'};
  let time=reduced ? 1 : 0;
  let last=0;
  let frame;
  let speed=1;
  let playing=false;
  function render() {
    scenes[project](ctx,canvas.width,canvas.height,time,state);
    if(project==='bicycle')get('load-progress').value=Math.min(100,Math.round(time*20));
  }
  function pause() {
    playing=false;
    cancelAnimationFrame(frame);
    last=0;
  }
  function animate(now) {
    if(!playing)return;
    if(last)time+=Math.min(.1,(now-last)/1000)*speed;
    last=now;
    render();
    if(project==='bicycle'&&time>=5){pause();say('Demo load complete.');return;}
    frame=requestAnimationFrame(animate);
  }
  function play() {
    if(playing)return;
    if(project==='bicycle'&&time>=5)time=0;
    playing=true;frame=requestAnimationFrame(animate);
  }
  action('play',()=>{ play(); return 'Animation playing.'; });
  action('pause',()=>{ pause();return 'Animation paused.'; });
  action('replay',()=>{ pause();time=0;render();play();return 'Animation restarted.'; });
  main.querySelector('[name=speed]')?.addEventListener('input',(event)=>{speed=Number(event.target.value)||1;});
  main.querySelector('[name=palette]')?.addEventListener('change',(event)=>{state.palette=event.target.value;render();});
  if(project==='telemetry') {
    const sample='Fictional readings: Sample index 48 / 100 · Pulse demo 72 BPM';
    get('telemetry-reading').textContent=sample;
    action('copy',async()=>{await navigator.clipboard.writeText(sample);return 'Illustrative readings copied.';});
  }
  action('light',()=>{state.lit=true;render();return 'Candles lit.';});
  action('blow',()=>{state.lit=false;render();return 'Candles out. Make a wish!';});
  action('plant',()=>{state.flowers=Math.min(18,state.flowers+1);render();return state.flowers+' additional flowers.';});
  action('clear',()=>{state.flowers=0;render();return 'Added flowers cleared.';});
  render();
  if(!reduced)play();
  return {main(data) {
    const name=data.name.trim();
    if(!name)throw new Error('Enter a name.');
    get('greeting').textContent='Happy birthday, '+name+'!';
    return 'Greeting updated.';
  }};
}
