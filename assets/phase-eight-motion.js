const colors=['#8af1db','#ff92b2','#ffd482','#b7a1ff','#8eb9ff'];
const random=(low,high)=>low+Math.random()*(high-low);
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
function dot(c,x,y,r,color) {
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function line(c,x,y,a,b,color,width=1) {
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function fill(c,w,h,top='#1e3449',bottom='#0b1220') {
  const gradient=c.createLinearGradient(0,0,w,h);
  gradient.addColorStop(0,top);gradient.addColorStop(1,bottom);
  c.fillStyle=gradient;c.fillRect(0,0,w,h);
}
function polygon(c,points,color) {
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.closePath();c.fillStyle=color;c.fill();
}
function butterfly(c,x,y,r,phase,color) {
  c.save();c.translate(x,y);c.rotate(Math.sin(phase)*.3);
  const spread=r*(.32+.68*Math.abs(Math.sin(phase*3)));
  c.fillStyle=color;
  for(const direction of [-1,1]){
    c.beginPath();c.ellipse(direction*spread*.62,-r*.27,spread,r*.57,direction*-.44,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(direction*spread*.49,r*.35,spread*.68,r*.40,direction*.4,0,Math.PI*2);c.fill();
  }
  line(c,0,-r*.9,0,r*.72,'#141725',2);
  line(c,0,-r*.85,-r*.25,-r*1.13,'#141725');
  line(c,0,-r*.85,r*.25,-r*1.13,'#141725');
  c.restore();
}

function butterflies(c,w,h,t,state,mode) {
  fill(c,w,h,mode==='background'?'#25265a':'#183a4c','#101322');
  for(let i=0;i<(mode==='background'?state.density:10);i++){
    const x=(i*83+t*(20+i%7)*state.speed)%(w+50)-25;
    const y=h*.18+((i*68)%(h*.7))+Math.sin(t*1.9+i)*19;
    const color=state.palette==='Rose'?'#ffa9c4':state.palette==='Violet'?'#c7aaff':colors[i%colors.length];
    butterfly(c,x,y,8+i%7,t*state.speed+i,color);
  }
}
function festive(c,w,h,t,state,mode) {
  fill(c,w,h,'#14313d','#091623');
  const center=w/2;
  if(mode==='festive'){
    for(let i=0;i<5;i++){
      const y=45+i*37;
      polygon(c,[[center,y],[center-(36+i*22),y+92],[center+(36+i*22),y+92]],i%2?'#1b6854':'#245c50');
    }
  }
  for(let i=0;i<115;i++){
    const f=i/114;
    const angle=i*.49+t*.75;
    const x=center+Math.sin(angle)*f*135;
    const y=60+f*225;
    dot(c,x,y,mode==='tree'?2.5:3,(state.lights&&Math.sin(angle*2+t)>-.1)?colors[i%colors.length]:'#31514b');
  }
  dot(c,center,44,9,'#ffdc81');
  c.fillStyle='#795043';c.fillRect(center-13,286,26,22);
  if(state.snow)for(let i=0;i<42;i++)dot(c,(i*131)%w,(i*43+t*(11+i%9))%h,1+i%3*.24,'#d8f1fa99');
}
function crystal(c,w,h,t,state) {
  fill(c,w,h,'#301b3c','#101326');
  const center=[w/2,h*.52];
  const rotate=.74+.26*Math.cos(t*1.4*state.speed);
  const points=Array.from({length:52},(_,i)=>{
    const a=i*2*Math.PI/52;
    return [center[0]+16*Math.sin(a)**3*8*rotate,center[1]-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*8];
  });
  for(let i=0;i<points.length;i++){
    const tone=48+15*Math.sin(i*.7+t*2);
    polygon(c,[center,points[i],points[(i+1)%points.length]],'hsl('+(315+i%5*8)+' 71% '+tone+'%)');
  }
  for(let i=0;i<17;i++)dot(c,(i*143)%w,(i*51)%h,1+Math.abs(Math.sin(t*2+i))*2,'#f5d6ecaa');
}
function loader(c,w,h,t,mode,progress) {
  fill(c,w,h,'#192e46','#0d1828');
  const x=w/2,y=h/2;
  if(mode==='loader'){
    for(let i=0;i<10;i++){
      const angle=i*.25+t*3;
      dot(c,x+Math.cos(angle)*62,y+Math.sin(angle)*62,2+i*.38,'rgba(147,221,249,'+(.25+i*.07)+')');
    }
  } else {
    for(let i=0;i<3;i++){
      const radius=47+i*21;
      c.beginPath();c.arc(x,y,radius,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);
      c.lineWidth=6;c.strokeStyle=colors[i];c.stroke();
    }
  }
  c.fillStyle='#e2ecf7';c.font='22px system-ui';c.textAlign='center';
  c.fillText(Math.round(progress*100)+'%',x,y+7);c.textAlign='start';
}
function glass(canvas,c,action,say) {
  const hits=[];
  const {width:w,height:h}=canvas;
  function render(){
    fill(c,w,h,'#316378','#122737');
    for(let edge=10;edge<51;edge+=10){c.strokeStyle='#6ed8e325';c.strokeRect(edge,edge,w-2*edge,h-2*edge);}
    for(const {x,y,branches} of hits){
      dot(c,x,y,4,'#f1fcff');
      for(const [angle,distance] of branches){
        let a=x,b=y;
        for(let i=1;i<=5;i++){
          const n=x+Math.cos(angle+i%2*.09)*distance*i/5;
          const m=y+Math.sin(angle+i%2*.09)*distance*i/5;
          line(c,a,b,n,m,'#effcffc0',i===1?1.8:1);
          if(i===2||i===4)line(c,n,m,n+Math.cos(angle+.8)*distance*.21,m+Math.sin(angle+.8)*distance*.21,'#8ceaf1');
          a=n;b=m;
        }
      }
    }
  }
  function impact(x,y){
    if(hits.length>=24)hits.shift();
    hits.push({x,y,branches:Array.from({length:9},(_,i)=>[i*Math.PI*2/9+random(-.18,.18),random(45,170)])});
    render();say(hits.length+' simulated impact(s).');
  }
  canvas.addEventListener('click',event=>{
    const bounds=canvas.getBoundingClientRect();
    impact((event.clientX-bounds.left)*w/bounds.width,(event.clientY-bounds.top)*h/bounds.height);
  });
  action('impact',()=>impact(random(w*.24,w*.76),random(h*.25,h*.75)));
  action('clear',()=>{hits.length=0;render();return 'Glass cleared.';});
  render();return {};
}

function avalanche(w,h) {
  let bodies=[];
  let gravity=true;
  function spawn(){
    for(let i=0;i<10&&bodies.length<95;i++)bodies.push({x:random(30,w-30),y:random(28,88),vx:random(-80,80),vy:random(-30,20),r:random(8,17),color:colors[i%colors.length]});
  }
  function step(dt){
    for(const body of bodies){
      if(gravity)body.vy+=260*dt;
      body.x+=body.vx*dt;body.y+=body.vy*dt;
      if(body.x<body.r||body.x>w-body.r){body.vx*=-.87;body.x=clamp(body.x,body.r,w-body.r);}
      if(body.y<body.r||body.y>h-body.r){body.vy*=-.77;body.y=clamp(body.y,body.r,h-body.r);}
    }
    for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
      const a=bodies[i],b=bodies[j];
      const x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)||.001;
      if(d>=a.r+b.r)continue;
      const nx=x/d,ny=y/d,overlap=(a.r+b.r-d)/2;
      a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
      const push=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
      if(push>0){a.vx-=push*nx*.9;a.vy-=push*ny*.9;b.vx+=push*nx*.9;b.vy+=push*ny*.9;}
    }
  }
  function render(c){fill(c,w,h,'#253955','#0f1527');for(const b of bodies)dot(c,b.x,b.y,b.r,b.color);}
  function explode(){
    for(const b of bodies){
      const angle=Math.atan2(b.y-h/2,b.x-w/2);
      b.vx+=Math.cos(angle)*320;b.vy+=Math.sin(angle)*320-60;
    }
  }
  function reset(){bodies=[];gravity=true;spawn();}
  reset();
  return {step,render,reset,spawn,explode,gravity(){gravity=!gravity;return gravity;}};
}

function creatures(w,h,countText) {
  const types=['Drifter','Seeker','Sprinter'];
  let agents=[],food=[],acc=0;
  const controls={food:5,metabolism:1,mutation:3,viscosity:2,species:'Drifter'};
  function seed(x=w/2,y=h/2,number=8){
    const kind=types.indexOf(controls.species);
    for(let i=0;i<number&&agents.length<105;i++)agents.push({
      x:clamp(x+random(-30,30),10,w-10),y:clamp(y+random(-30,30),10,h-10),
      angle:random(0,Math.PI*2),energy:random(60,86),kind,age:0,
    });
  }
  function reset(){agents=[];food=[];acc=0;seed(w*.35,h*.45);for(let i=0;i<40;i++)food.push([random(7,w-7),random(7,h-7)]);}
  function step(dt) {
    acc+=dt*controls.food;
    while(acc>=1&&food.length<150){food.push([random(7,w-7),random(7,h-7)]);acc--;}
    if(food.length>=150)acc=0;
    const births=[];
    const speed=[36,48,82];
    for(const a of agents){
      a.age+=dt;a.energy-=dt*(2+a.kind)*controls.metabolism;
      if(a.kind!==0&&food.length){
        const closest=food.reduce((best,f)=>Math.hypot(f[0]-a.x,f[1]-a.y)<Math.hypot(best[0]-a.x,best[1]-a.y)?f:best);
        const target=Math.atan2(closest[1]-a.y,closest[0]-a.x);
        a.angle+=Math.atan2(Math.sin(target-a.angle),Math.cos(target-a.angle))*Math.min(1,dt*4);
      }else a.angle+=random(-1.5,1.5)*dt;
      const stride=dt*speed[a.kind]/(1+controls.viscosity*.1);
      a.x+=Math.cos(a.angle)*stride;a.y+=Math.sin(a.angle)*stride;
      if(a.x<7||a.x>w-7){a.angle=Math.PI-a.angle;a.x=clamp(a.x,7,w-7);}
      if(a.y<7||a.y>h-7){a.angle=-a.angle;a.y=clamp(a.y,7,h-7);}
      const found=food.findIndex(([x,y])=>(x-a.x)**2+(y-a.y)**2<95);
      if(found>=0){food.splice(found,1);a.energy+=22;}
      if(a.energy>120&&a.age>3&&agents.length+births.length<105){
        a.energy*=.55;
        births.push({...a,age:0,kind:Math.random()<controls.mutation*.035?(a.kind+1)%3:a.kind});
      }
    }
    agents=agents.filter(a=>a.energy>0).concat(births);
  }
  function render(c){
    fill(c,w,h,'#143d3e','#10182a');
    for(const [x,y] of food)dot(c,x,y,2.8,'#f8d584');
    for(const a of agents){
      dot(c,a.x,a.y,5.8+a.kind*.65,colors[a.kind]);
      line(c,a.x,a.y,a.x+Math.cos(a.angle)*10,a.y+Math.sin(a.angle)*10,colors[a.kind],2);
    }
    const text=(agents.length?agents.length+' creatures':'Extinct')+' · '+food.length+' food tokens';
    if(countText.textContent!==text)countText.textContent=text;
  }
  reset();return {step,render,reset,seed,controls};
}

export function buildMotion({project,main,get,action,say}) {
  const canvas=get('stage'),c=canvas.getContext('2d');
  const {width:w,height:h}=canvas;
  if(project==='glass')return glass(canvas,c,action,say);
  const state={speed:1,density:22,palette:'Mint',lights:true,snow:project==='tree',duration:project==='deadline'?20:5,days:7};
  const physics=project==='avalanche'?avalanche(w,h):project==='creatures'?creatures(w,h,get('population')):null;
  const timed=project==='loader'||project==='deadline';
  let time=0,last=0,frame,playing=false;
  function render(){
    if(physics)physics.render(c);
    else if(project==='butterflies'||project==='background')butterflies(c,w,h,time,state,project);
    else if(project==='festive'||project==='tree')festive(c,w,h,time,state,project);
    else if(project==='crystal')crystal(c,w,h,time,state);
    else{
      const progress=Math.min(1,time/state.duration);
      loader(c,w,h,time,project,progress);
      get('progress').value=progress*100;
      if(project==='deadline')get('remaining').textContent=Math.ceil(state.days*(1-progress))+' simulated day(s) left';
    }
  }
  function pause(){playing=false;last=0;cancelAnimationFrame(frame);}
  function tick(now){
    if(!playing)return;
    const dt=last?Math.min(.05,(now-last)/1000):0;
    time+=dt;last=now;
    physics?.step(dt);render();
    if(timed&&time>=state.duration){pause();say(project==='deadline'?'Demo deadline reached.':'Demo loading complete.');return;}
    frame=requestAnimationFrame(tick);
  }
  function play(){if(playing)return;if(timed&&time>=state.duration)time=0;playing=true;frame=requestAnimationFrame(tick);}
  function replay(){pause();time=0;physics?.reset();render();play();}
  action('play',()=>{play();return 'Animation playing.';});
  action('pause',()=>{pause();return 'Animation paused.';});
  action('replay',()=>{replay();return 'Animation restarted.';});
  for(const name of ['speed','density','palette']){
    main.querySelector('[name='+name+']')?.addEventListener('input',event=>{
      state[name]=name==='palette'?event.target.value:Number(event.target.value);render();
    });
  }
  action('lights',()=>{state.lights=!state.lights;render();return state.lights?'Bulbs on.':'Bulbs dimmed.';});
  action('snow',()=>{state.snow=!state.snow;render();return state.snow?'Snow on.':'Snow off.';});
  if(project==='avalanche'){
    action('spawn',()=>{physics.spawn();render();return 'Color discs added.';});
    action('gravity',()=>physics.gravity()?'Gravity on.':'Zero gravity on.');
    action('explode',()=>{physics.explode();play();return 'Color burst started.';});
  }
  if(project==='creatures'){
    action('seed',()=>{physics.seed();render();return 'Creatures seeded.';});
    action('reset',()=>{pause();physics.reset();render();return 'Ecosystem reset.';});
    for(const [name,value] of Object.entries(physics.controls))main.querySelector('[name='+name+']').addEventListener('input',event=>{
      physics.controls[name]=typeof value==='number'?Number(event.target.value):event.target.value;
    });
    canvas.addEventListener('click',event=>{
      const b=canvas.getBoundingClientRect();physics.seed((event.clientX-b.left)*w/b.width,(event.clientY-b.top)*h/b.height,4);render();
    });
  }
  render();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play();
  return {main(data){state.days=Number(data.days);state.duration=Number(data.duration);replay();return 'Deadline simulation restarted.';}};
}
