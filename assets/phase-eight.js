import {buildMotion} from './phase-eight-motion.js';

const main=document.querySelector('[data-project]');
const project=main.dataset.project;
const get=id=>document.getElementById(id);
const field=name=>main.querySelector('[name="'+name+'"]');
const status=main.querySelector('output');
const say=message=>{status.textContent=message;};
const storage='mini-projects:v1:'+project;
const read=fallback=>JSON.parse(localStorage.getItem(storage))??structuredClone(fallback);
const save=value=>localStorage.setItem(storage,JSON.stringify(value));
const form=main.querySelector('form[data-form]');
function execute(callback) {
  try {
    const result=callback();
    if(result instanceof Promise)result.then(value=>{if(typeof value==='string')say(value);}).catch(error=>say(error.message));
    else if(typeof result==='string')say(result);
  } catch(error){say(error.message);}
}
function action(name,callback){main.querySelector('[data-action="'+name+'"]')?.addEventListener('click',()=>execute(callback));}
function node(tag,text){const element=document.createElement(tag);if(text!==undefined)element.textContent=text;return element;}
function button(label,callback){
  const element=node('button',label);element.type='button';element.className='secondary';
  element.addEventListener('click',()=>execute(callback));return element;
}
function download(filename,data) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=node('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function copy(text) {
  if(!navigator.clipboard)throw new Error('Clipboard access is unavailable in this browser.');
  await navigator.clipboard.writeText(text);return 'Copied to clipboard.';
}
function title(input,message='Enter a value.'){
  const value=String(input??'').trim();
  if(!value)throw new Error(message);
  return value;
}

const photos = {
  Landscapes: [
    ['Mountain ridges','1464822759023-fed622ff2c3b'],
    ['Forest canopy','1518531933037-91b2f5f229cc'],
    ['Earth from orbit','1451187580459-43490279c0fa'],
  ],
  City: [
    ['City street','1503899036084-c55cdd92da26'],
    ['Architecture','1493976040374-85c8e12f0c0e'],
    ['City view','1480796927426-f609979314bd'],
  ],
};
function gallery(radial) {
  const stage=get('gallery'),modal=get('photo-modal');
  const source=(photo,width)=>'https://images.unsplash.com/photo-'+photo[1]+'?auto=format&fit=crop&w='+width+'&q=76';
  let album=radial?'Landscapes':'City',position=0,drag,playing;
  function render(){
    const current=photos[album],active=current[position];
    const offsets=radial?[0]:[-1,0,1];
    get('slides').replaceChildren(...offsets.map(offset=>{
      const picked=current[(position+offset+current.length)%current.length];
      const image=node('img');image.src=source(picked,offset?380:880);image.alt=offset?'':picked[0];
      if(!offset)image.className='active';
      image.draggable=false;
      return image;
    }));
    get('slide-meta').replaceChildren(node('h2',active[0]),node('p','Photo '+(position+1)+' of '+current.length));
    get('dots').replaceChildren(...current.map((photo,index)=>{
      const control=button(String(index+1),()=>{position=index;render();});
      control.setAttribute('aria-label','Show '+photo[0]);
      control.setAttribute('aria-current',String(index===position));
      return control;
    }));
    if(modal.open)showFull();
  }
  function showFull(){
    const picked=photos[album][position];
    get('full-photo').src=source(picked,1200);get('full-photo').alt=picked[0];
    get('photo-source').href=source(picked,1200);
  }
  function step(direction){const size=photos[album].length;position=(position+size+direction)%size;render();}
  action('previous',()=>step(-1));action('next',()=>step(1));
  action('open',()=>{showFull();modal.showModal();});
  action('close',()=>modal.close());
  for(const element of [stage,modal])element.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();step(event.key==='ArrowLeft'?-1:1);
  });
  stage.addEventListener('pointerdown',event=>{drag=event.clientX;});
  stage.addEventListener('pointerup',event=>{
    if(drag===undefined)return;
    const shift=event.clientX-drag;drag=undefined;
    if(Math.abs(shift)>38)step(shift<0?1:-1);
  });
  stage.addEventListener('pointercancel',()=>{drag=undefined;});
  field('album')?.addEventListener('change',event=>{album=event.target.value;position=0;render();});
  action('auto',()=>{
    const control=main.querySelector('[data-action=auto]');
    if(playing){clearInterval(playing);playing=undefined;control.textContent='Start slideshow';return 'Slideshow stopped.';}
    playing=setInterval(()=>step(1),3500);control.textContent='Stop slideshow';return 'Slideshow started.';
  });
  return {render};
}
function theme(){
  function show(value){
    get('theme-sample').dataset.theme=value;
    document.body.dataset.themeDemo=value;
    for(const name of ['black','twilight','light'])main.querySelector('[data-action='+name+']').setAttribute('aria-pressed',String(name===value));
  }
  for(const name of ['black','twilight','light'])action(name,()=>{save(name);show(name);return 'Theme selected: '+name+'.';});
  return {render:()=>show(read('black'))};
}
function board(){
  const colors={Mint:'#8af1db',Rose:'#ff9daf',Amber:'#ffd285',Violet:'#b9a3ff'};
  const dots=get('dot-board');
  let painted=0;
  function render(){
    const cells=[];
    for(let y=0;y<11;y++)for(let x=0;x<11;x++){
      if(Math.hypot(x-5,y-5)>5.25){cells.push(node('span'));continue;}
      const cell=button('',()=>{
        if(!cell.dataset.color)painted++;
        cell.dataset.color=field('color').value;
        cell.style.backgroundColor=colors[cell.dataset.color];
        cell.setAttribute('aria-label','Dot '+(y+1)+', '+(x+1)+' · '+cell.dataset.color);
        return painted+' dot(s) painted.';
      });
      cell.setAttribute('aria-label','Dot '+(y+1)+', '+(x+1));cells.push(cell);
    }
    dots.replaceChildren(...cells);
  }
  action('clear',()=>{painted=0;render();return 'Board cleared.';});
  return {render};
}
function clock(){
  const canvas=get('stage'),c=canvas.getContext('2d');
  const {width:w,height:h}=canvas,x=w/2,y=h/2;
  let guides=false,seconds=true,hour12=false;
  function ring(r,fraction,color,width=3){
    c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*fraction);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function hand(fraction,length,color,width){
    const angle=Math.PI*2*fraction-Math.PI/2;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(angle)*length,y+Math.sin(angle)*length);
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();
  }
  function render(){
    const zone=field('zone').value;
    const timeZone=zone==='Local time'?undefined:zone;
    const now=new Date();
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en',{timeZone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',day:'2-digit',month:'2-digit',weekday:'short'}).formatToParts(now).map(part=>[part.type,part.value]));
    const hour=Number(parts.hour),min=Number(parts.minute),sec=Number(parts.second);
    const clockText=new Intl.DateTimeFormat('en',{timeZone,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12}).format(now);
    get('time').textContent=clockText;
    get('date').textContent=new Intl.DateTimeFormat('en',{timeZone,dateStyle:'full'}).format(now)+' · '+zone;
    const gradient=c.createLinearGradient(0,0,w,h);gradient.addColorStop(0,'#1d4150');gradient.addColorStop(1,'#101524');
    c.fillStyle=gradient;c.fillRect(0,0,w,h);
    if(project==='digital'){
      const values=[[(hour%24)/24,122,'#8ee6d0'],[min/60,102,'#c3a8f7'],[sec/60,82,'#ffd388']];
      for(const [fraction,r,color] of values){ring(r,1,'#476074',5);ring(r,fraction,color,6);}
      c.fillStyle='#effbff';c.font='32px system-ui';c.textAlign='center';c.fillText(clockText,x,y+10);
      return;
    }
    ring(125,1,'#6c8b9b');
    c.font='16px system-ui';c.fillStyle='#d9e6ec';c.textAlign='center';
    for(let i=1;i<=12;i++){
      const a=i*Math.PI/6-Math.PI/2;
      c.fillText(String(i),x+Math.cos(a)*103,y+Math.sin(a)*103+5);
      if(guides)hand(i/12,92,'#819caf44',1);
    }
    hand((hour%12+min/60)/12,59,'#d8e9ee',6);
    hand((min+sec/60)/60,84,'#8ee6d0',4);
    if(project==='clock'||seconds)hand(sec/60,94,'#ffba91',2);
    if(project==='modern'){
      if(seconds)ring(146,sec/60,'#ffba91',3);
      c.fillStyle='#e8dbb3';c.font='14px system-ui';
      c.fillText(parts.weekday+' · '+parts.day+'/'+parts.month,x,y+155);
    }
  }
  field('zone').addEventListener('change',render);
  action('guides',()=>{guides=!guides;render();return guides?'Guides on.':'Guides off.';});
  action('seconds',()=>{seconds=!seconds;render();return seconds?'Seconds ring on.':'Seconds ring off.';});
  action('format',()=>{hour12=!hour12;render();return hour12?'12-hour format.':'24-hour format.';});
  setInterval(render,1000);
  return {render};
}

const examples=[
  {title:'Summarize a project',app:'Work',prompt:'Summarize the current project status, open risks, and the next three actions.',tags:['summary']},
  {title:'Compare monthly totals',app:'Excel',prompt:'Explain changes in monthly totals and point out any unusually high or low values.',tags:['analysis']},
  {title:'Draft a meeting follow-up',app:'Outlook',prompt:'Write a short follow-up email with decisions, owners, and dates.',tags:['email']},
];
const contexts=['Work','Word','Excel','PowerPoint','Outlook','Teams'];
function prompts(){
  const search=field('search'),context=field('app');
  const collect=()=>read(examples);
  function render(){
    const needle=search.value.trim().toLowerCase();
    const found=collect().filter(row=>(context.value==='All'||row.app===context.value)&&[row.title,row.prompt,...row.tags].some(value=>value.toLowerCase().includes(needle)));
    get('prompts').replaceChildren(...(found.length?found.map(row=>{
      const entry=node('li'),details=node('details');
      details.append(node('summary',row.title),node('p',row.prompt));
      entry.append(node('small',[row.app,...row.tags].join(' · ')),details,button('Copy prompt',()=>copy(row.prompt)));
      if(row.source){
        const a=node('a','Source');a.href=row.source;a.rel='noopener noreferrer';a.target='_blank';entry.append(' ',a);
      }
      return entry;
    }):[node('li','No matching prompts.')]));
  }
  function clean(data){
    const entry={
      title:title(data.title).slice(0,120),app:data.app?.startsWith('Work')?'Work':data.app,
      prompt:title(data.prompt??data.full??data.short).slice(0,3000),
      tags:(Array.isArray(data.tags)?data.tags:String(data.tags??'').split(',')).map(tag=>String(tag).trim().slice(0,35)).filter(Boolean).slice(0,12),
    };
    if(!contexts.includes(entry.app))throw new Error('Use a supported app or context.');
    if(data.source){
      const source=new URL(data.source);
      if(!['https:','http:'].includes(source.protocol)||source.username||source.password)throw new Error('Invalid source URL.');
      entry.source=source.href;
    }
    return entry;
  }
  search.addEventListener('input',render);context.addEventListener('change',render);
  action('clear',()=>{search.value='';context.value='All';render();return 'Filters cleared.';});
  action('export',()=>download('copilot-prompts.json',collect()));
  get('import').addEventListener('change',async(event)=>{
    const file=event.target.files[0];if(!file)return;
    try{
      if(file.size>500000)throw new Error('Choose a JSON file under 500 KB.');
      const entries=JSON.parse(await file.text());
      if(!Array.isArray(entries)||entries.length>250)throw new Error('Expected up to 250 prompt records.');
      const result=entries.map(clean),existing=collect();
      const combined=new Map([...existing,...result].map(row=>[JSON.stringify([row.title,row.app,row.prompt]),row]));
      save([...combined.values()]);render();say(result.length+' prompts imported.');
    }catch(error){say(error.message);}
    finally{event.target.value='';}
  });
  return {render,main(data){
    const item=clean({...data,app:data.context});
    save([...collect(),item]);form.reset();search.value='';context.value='All';render();return 'Prompt saved.';
  }};
}

function creepy(){
  const frame=get('creepy'),eyes=[...frame.querySelectorAll('span')];
  frame.addEventListener('pointermove',event=>{
    for(const eye of eyes){
      const r=eye.getBoundingClientRect(),dx=event.clientX-r.left-r.width/2,dy=event.clientY-r.top-r.height/2;
      const distance=Math.max(1,Math.hypot(dx,dy));
      eye.style.setProperty('--x',dx/distance*8+'px');eye.style.setProperty('--y',dy/distance*8+'px');
    }
  });
  frame.addEventListener('pointerleave',()=>eyes.forEach(eye=>{eye.style.removeProperty('--x');eye.style.removeProperty('--y');}));
  action('hello',()=> 'The eyes saw that click.');
  return {};
}
const reflections=[
  'A short pause can make the next decision clearer.',
  'Make a little room for the work you want to finish.',
  'A question asked early can save an hour later.',
  'Finish one small thing before starting another.',
  'A first draft gives you something to improve.',
  'Give your attention a place to rest.',
];
function quotes(){
  let index=Math.floor(Date.now()/86400000)%reflections.length,interval;
  function render(){get('quote').textContent=reflections[index];get('quote-source').textContent='Mini Projects · Daily reflection';}
  function next(){index=(index+1)%reflections.length;render();}
  action('next',next);
  action('copy',()=>copy(reflections[index]));
  action('auto',()=>{
    if(interval){clearInterval(interval);interval=undefined;return 'Auto-rotate off.';}
    interval=setInterval(next,6500);return 'Auto-rotate on.';
  });
  return {render};
}

const setups={carousel:()=>gallery(true),cover:()=>gallery(false),theme,board,digital:clock,clock,modern:clock,prompts,creepy,quotes};
const handlers=setups[project]?setups[project]():buildMotion({project,main,get,action,say});
handlers.render?.();
if(form){
  form.addEventListener('submit',event=>{event.preventDefault();execute(()=>handlers.main(Object.fromEntries(new FormData(form))));});
  form.querySelector('button:not([type])').disabled=false;
}
