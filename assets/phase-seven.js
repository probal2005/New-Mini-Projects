import { animation, bikePreview } from './phase-seven-motion.js';

const main=document.querySelector('[data-project]');
const project=main.dataset.project;
const forms=Object.fromEntries([...main.querySelectorAll('form[data-form]')].map(form=>[form.dataset.form,form]));
const get=id=>document.getElementById(id);
const field=name=>main.querySelector('[name="'+name+'"]');
const status=main.querySelector('output');
const say=message=>{status.textContent=message;};
const storage='mini-projects:v1:'+project;
const read=fallback=>JSON.parse(localStorage.getItem(storage))??structuredClone(fallback);
const save=data=>localStorage.setItem(storage,JSON.stringify(data));
const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const money=cents=>currency.format(cents/100);
function run(callback) {
  Promise.resolve().then(callback).then(message=>{if(typeof message==='string')say(message);}).catch(error=>say(error.message));
}
function action(name,callback) {
  main.querySelector('[data-action="'+name+'"]')?.addEventListener('click',()=>run(callback));
}
function node(tag,text) {
  const element=document.createElement(tag);
  if(text!==undefined)element.textContent=text;
  return element;
}
function button(label,callback) {
  const element=node('button',label);
  element.type='button';element.className='secondary';
  element.addEventListener('click',()=>run(callback));
  return element;
}
function rows(values,render,id='records') {
  get(id).replaceChildren(...(values.length?values.map(value=>{
    const item=node('li');
    const content=render(value);
    item.append(...(Array.isArray(content)?content:[content])); return item;
  }):[node('li','No records yet.')]));
}
function nonempty(value) {
  const text=String(value??'').trim();
  if(!text)throw new Error('Enter a value.');
  return text;
}
function link(text,href) {
  const anchor=node('a',text);anchor.href=href;return anchor;
}
function meter(value,max,label) {
  const gauge=node('meter');
  gauge.className='metric-meter';gauge.min=0;gauge.max=Math.max(max,1);gauge.value=value;
  gauge.setAttribute('aria-label',label);return gauge;
}

function swiper() {
  const slides=[
    ['Shoes','1669671943625-e20799ee5f42'],
    ['Lotion','1670832215724-cce6d9ee619c'],
    ['Christmas','1670509684960-101c061c9c5c'],
    ['Vanagon','1670825372656-af0361b7425a'],
    ['Explore','1671967097680-f5938c6aea1a'],
  ];
  const panel=get('slide');
  let current=0;
  let x;
  function render() {
    const [title,id]=slides[current];
    const src='https://images.unsplash.com/photo-'+id+'?auto=format&fit=crop&w=960&q=78';
    get('slide-image').src=src;get('slide-image').alt=title+' collection';
    get('slide-title').textContent=title;
    get('slide-position').textContent='Slide '+(current+1)+' of '+slides.length;
    get('slide-source').href=src;
  }
  function step(n){current=(current+n+slides.length)%slides.length;render();}
  action('previous',()=>step(-1));action('next',()=>step(1));
  panel.addEventListener('keydown',(event)=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();step(event.key==='ArrowLeft'?-1:1);
  });
  panel.addEventListener('pointerdown',event=>{x=event.clientX;});
  panel.addEventListener('pointerup',event=>{
    if(x===undefined)return;
    const delta=event.clientX-x;x=undefined;
    if(Math.abs(delta)>35)step(delta>0?-1:1);
  });
  panel.addEventListener('pointercancel',()=>{x=undefined;});
  panel.querySelector('img').draggable=false;
  return {render};
}

function metrics() {
  const month=field('month');
  const now=new Date();
  month.value=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
  function render() {
    const data=read([]).sort((a,b)=>b.month.localeCompare(a.month));
    rows(data,item=>[
      node('strong',item.month+' · Net '+money(item.income-item.expense)),
      node('div','Income '+money(item.income)+' · Expenses '+money(item.expense)+' · Savings '+money(item.savings)),
      node('div',item.steps+' steps · '+item.exercise+' min exercise · '+item.calories+' calories'),
      node('div',item.visitors+' visitors · '+item.views+' page views'),
      meter(item.savings,Math.max(item.income,item.savings),'Savings compared with income'),
      button('Remove month',()=>{save(read([]).filter(row=>row.month!==item.month));render();return 'Month removed.';}),
    ]);
  }
  return {render,main(data) {
    const {month}=data;
    if(!/^\d{4}-\d{2}$/.test(month))throw new Error('Choose a month.');
    const next={month};
    for(const name of ['income','expense','savings'])next[name]=Math.round(Number(data[name])*100);
    for(const name of ['steps','exercise','calories','visitors','views'])next[name]=Number(data[name]);
    save([...read([]).filter(item=>item.month!==month),next]);render();
    return 'Monthly metrics saved.';
  }};
}

function event() {
  const luxe=project==='luxe';
  const date=new Date(luxe?'2027-10-15T18:00:00Z':'2027-03-15T09:30:00Z');
  const target=get('countdown');
  const label=document.createElement('p');
  label.textContent='Demo event start: '+new Intl.DateTimeFormat('en',{dateStyle:'long',timeStyle:'short',timeZone:'UTC'}).format(date)+' UTC';
  target.before(label);
  let timer;
  function render() {
    const left=Math.max(0,Math.floor((+date-Date.now())/1000));
    const parts=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60];
    target.textContent=left?parts[0]+'d '+parts.slice(1).map(n=>String(n).padStart(2,'0')).join(':'):'Demo event has started.';
    if(!left)clearInterval(timer);
  }
  timer=setInterval(render,1000);
  return {render,main(data) {
    const name=nonempty(data.name);
    const email=data.email.trim().toLowerCase();
    const registrations=read([]);
    if(registrations.some(row=>row.email===email))throw new Error('This email is already registered in this browser.');
    save([...registrations,{name,email}]);forms.main.reset();
    return 'Demo registration saved in this browser.';
  }};
}

const stories=[
  ['Technology','Laptop requests one more software update','The keyboard declined to comment until it finished restarting.'],
  ['Culture','Book club agrees to read the book next month','Progress was made on selecting a biscuit.'],
  ['Opinion','Meetings are the best place to schedule more meetings','Our editorial desk held a planning meeting to discuss it.'],
  ['Technology','Smart toaster launches a productivity dashboard','Its first milestone is breakfast.'],
];
function news() {
  const render=()=>rows(stories.filter(([category])=>field('section').value==='All'||category===field('section').value),([category,title,body])=>[
    node('small',category+' · Satire'),node('h3',title),node('p',body),
  ]);
  field('section').addEventListener('change',render);
  return {render,main(data) {
    const email=data.email.trim().toLowerCase();
    const subscribers=read([]);
    if(subscribers.includes(email))return 'This demo subscription is already saved.';
    save([...subscribers,email]);forms.main.reset();
    return 'Local demo subscription saved. No email is sent.';
  }};
}

function seats() {
  const grid=get('seat-grid');
  const labels=Array.from({length:24},(_,i)=>Math.floor(i/4)+1+'ABCD'[i%4]);
  const initial=['1B','3A','4D'];
  const selected=new Set();
  const seatPrice=seat=>seat.startsWith('1')?4200:1800;
  function render() {
    const previouslyFocused=document.activeElement?.dataset.seat;
    const occupied=read(initial);
    const controls=labels.map(seat=>{
      const item=button(seat,()=>{
        if(selected.has(seat))selected.delete(seat);else selected.add(seat);
        render();
      });
      item.disabled=occupied.includes(seat);
      item.dataset.seat=seat;
      item.setAttribute('aria-label','Seat '+seat+' · '+(item.disabled?'Unavailable':money(seatPrice(seat))));
      item.setAttribute('aria-pressed',String(selected.has(seat)));
      return item;
    });
    grid.replaceChildren(...controls);
    controls.find(item=>item.dataset.seat===previouslyFocused)?.focus();
    get('seat-total').textContent=(selected.size?[...selected].join(', '):'No seats selected')+' · Total '+money([...selected].reduce((sum,seat)=>sum+seatPrice(seat),0));
  }
  action('confirm',()=>{
    if(!selected.size)throw new Error('Select at least one available seat.');
    const occupied=read(initial);
    if([...selected].some(seat=>occupied.includes(seat)))throw new Error('A selected seat is no longer available.');
    const result=[...selected].join(', ');
    save([...occupied,...selected]);selected.clear();render();return 'Demo reservation confirmed: '+result+'.';
  });
  action('clear',()=>{selected.clear();render();return 'Selection cleared.';});
  return {render};
}

function satire() {
  const figures={
    'This week':[14,8,98,3],
    'This month':[52,31,97,13],
    'This quarter':[147,87,96,40],
  };
  const labels=['Tickets deferred','Cups of coffee','Server health (%)','Meetings rescheduled'];
  function show(){
    rows(figures[field('period').value].map((value,i)=>({value,label:labels[i]})),({value,label})=>[
      node('div',label+' · '+value),meter(value,Math.max(100,value),label),
    ]);
  }
  field('period').addEventListener('change',show);
  return {render:show};
}

function teacher() {
  const defaults={students:[],assignments:[]};
  const filter=field('filter');
  function render() {
    const data=read(defaults);
    const students=data.students.filter(row=>filter.value==='All'||filter.value===(row.present?'Present':'Absent'));
    rows(students,row=>[
      node('div',row.name+' · '+(row.present?'Present':'Absent')+' · Score '+row.score+'/100'),
      button(row.present?'Mark absent':'Mark present',()=>{
        const next=read(defaults);
        next.students=next.students.map(item=>item.id===row.id?{...item,present:!item.present}:item);
        save(next);render();
      }),
    ]);
    rows(data.assignments,row=>[
      node('div',row.title+' · Due '+row.date),
      button('Remove assignment',()=>{const next=read(defaults);next.assignments=next.assignments.filter(item=>item.id!==row.id);save(next);render();}),
    ],'assignments');
  }
  filter.addEventListener('change',render);
  return {render,main(data) {
    const next=read(defaults);
    next.students.push({id:crypto.randomUUID(),name:nonempty(data.name),score:Number(data.score),present:true});
    save(next);forms.main.reset();render();return 'Student added.';
  },assignment(data) {
    const next=read(defaults);
    next.assignments.push({id:crypto.randomUUID(),title:nonempty(data.title),date:data.date});
    save(next);forms.assignment.reset();render();return 'Assignment added.';
  }};
}

function tech() {
  const panels={
    cooling:['Cooling concept','The illustration explores how surrounding water could exchange heat with sealed racks.'],
    security:['Security concept','The demo separates enclosure monitoring from access controls. It does not operate real equipment.'],
    deployment:['Deployment concept','The sample plan moves from a shore-side test to a controlled offshore pilot.'],
  };
  function show(name){
    get('tech-view').dataset.mode=name;
    get('tech-detail').replaceChildren(node('h2',panels[name][0]),node('p',panels[name][1]));
    for(const key of Object.keys(panels))main.querySelector('[data-action='+key+']').setAttribute('aria-pressed',String(key===name));
  }
  for(const name of Object.keys(panels))action(name,()=>show(name));
  return {render:()=>show('cooling')};
}

function portfolio() {
  const content=get('portfolio-content');
  const views={
    overview:()=>[node('h2','Probal Dhali'),node('p','A portfolio of responsive browser tools, design demos, and coding experiments.')],
    projects:()=>[node('h2','Project archive'),link('Photo Gallery','../image-gallery/index.html'),link('Data Structure Lab','../Data-Structure/index.html'),link('HTML Headline Extractor','../web_scraping/index.html')],
    contact:()=>[node('h2','Contact'),link('Probal Dhali on GitHub','https://github.com/probal2005')],
  };
  for(const name of Object.keys(views))action(name,()=>content.replaceChildren(...views[name]()));
  for(const color of ['cyan','matrix','amber'])action(color,()=>{content.dataset.palette=color;return 'Palette: '+color+'.';});
  return {render:()=>content.replaceChildren(...views.overview())};
}

function liquid() {
  const views={
    home:['Home','Welcome to the navigation demo.'],
    call:['Call','This is a sample call tab. No call is placed.'],
    list:['List','A local list of sample items.'],
  };
  const names=Object.keys(views);
  function render(name='home') {
    const [title,description]=views[name];
    get('liquid-content').replaceChildren(node('h2',title),node('p',description));
    for(const item of names)main.querySelector('[data-action='+item+']').setAttribute('aria-pressed',String(item===name));
    main.querySelector('.liquid-tabs').style.setProperty('--selected',String(names.indexOf(name)));
  }
  for(const name of names)action(name,()=>render(name));
  return {render};
}

function lock() {
  const mark=get('lock-mark');
  action('lock',()=>{
    mark.classList.remove('unlocked');forms.main.hidden=false;forms.main.reset();
    return 'Demo locked.';
  });
  return {main(data) {
    forms.main.reset();
    if(data.password!=='glass7')throw new Error('Incorrect demo passcode.');
    mark.classList.add('unlocked');forms.main.hidden=true;
    return 'Demo unlocked.';
  }};
}

function bike() {
  const price={Urban:58000,Road:65000,Trail:72000,Touring:68000};
  const update=()=>bikePreview(get('bike-preview'),Object.fromEntries(new FormData(forms.main)));
  forms.main.addEventListener('change',update);
  const render=()=>{
    update();
    rows(read([]),item=>[
      node('div',item.color+' frame · '+item.wheels+' wheels · '+money(price[item.wheels])),
      button('Remove configuration',()=>{save(read([]).filter(row=>row.id!==item.id));render();}),
    ]);
  };
  return {render,main(data) {
    save([...read([]),{id:crypto.randomUUID(),color:data.color,wheels:data.wheels}]);render();
    return 'Configuration added to the demo cart.';
  }};
}

const setups={swiper,metrics,luxe:event,apex:event,news,seats,satire,teacher,tech,portfolio,y2k:portfolio,liquid,lock,bike};
const handlers=setups[project]?setups[project]():animation({main,project,get,action,say});
handlers.render?.();
for(const [name,form] of Object.entries(forms)) {
  form.addEventListener('submit',event=>{event.preventDefault();run(()=>handlers[name](Object.fromEntries(new FormData(form))));});
  form.querySelector('button:not([type])').disabled=false;
}
