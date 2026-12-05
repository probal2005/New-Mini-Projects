import { calendar, booking, invoice, pos, org, social } from './phase-six-dashboards.js';

const main = document.querySelector('[data-project]');
const project = main.dataset.project;
const forms = Object.fromEntries([...main.querySelectorAll('form[data-form]')].map((form) => [form.dataset.form,form]));
const get = (id) => document.getElementById(id);
const output = main.querySelector('output');
const say = (message) => { output.textContent = message; };
const key = 'mini-projects:v1:' + project;
const read = (fallback) => JSON.parse(localStorage.getItem(key)) ?? structuredClone(fallback);
const save = (data) => localStorage.setItem(key,JSON.stringify(data));
const money = (cents) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
const action = (name,callback) => main.querySelector('[data-action="' + name + '"]')?.addEventListener('click',() => run(callback));
function run(callback) {
  try {
    const result = callback();
    if (typeof result === 'string') say(result);
  } catch (error) { say(error.message); }
}
function element(tag,text,className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(label,callback) {
  const node = element('button',label,'secondary');
  node.type = 'button';
  node.addEventListener('click',() => run(callback));
  return node;
}
function anchor(label,href) {
  const node = element('a',label);
  node.href = href;
  return node;
}
function items(id,entries,render) {
  get(id).replaceChildren(...(entries.length ? entries.map((entry) => {
    const node = element('li');
    const content = render(entry);
    node.append(...(Array.isArray(content) ? content : [content]));
    return node;
  }) : [element('li','No records yet.')]));
}
function download(name,content,type) {
  const url = URL.createObjectURL(new Blob([content],{type}));
  const link = anchor('',url);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}
const dateKey = (date) => [date.getFullYear(),date.getMonth()+1,date.getDate()].map((part) => String(part).padStart(2,'0')).join('-');
const clearText = (value) => {
  const text = String(value ?? '').trim();
  if (!text) throw new Error('Enter a value before continuing.');
  return text;
};
const api = { main,forms,get,say,read,save,action,element,button,anchor,items,download,dateKey,clearText,money };

function upload() {
  let files = [];
  let urls = [];
  const selected = (list) => {
    urls.forEach((url) => URL.revokeObjectURL(url));
    urls = [];
    files = [...list].slice(0,100);
    items('records',files,(file) => {
      const detail = element('span',file.name + ' · ' + new Intl.NumberFormat().format(file.size) + ' bytes');
      if (!/^image\/(jpeg|png|gif|webp)$/.test(file.type)) return detail;
      const image = element('img');
      const url = URL.createObjectURL(file);
      urls.push(url); image.src = url; image.alt = 'Preview of ' + file.name; image.className = 'upload-preview';
      return [detail,image];
    });
    say(files.length ? files.length + ' files selected locally.' : 'Selection cleared.');
  };
  const input = get('uploads');
  const target = get('drop-zone');
  input.addEventListener('change',() => selected(input.files));
  target.addEventListener('dragover',(event) => { event.preventDefault(); target.classList.add('dragging'); });
  target.addEventListener('dragleave',() => target.classList.remove('dragging'));
  target.addEventListener('drop',(event) => {
    event.preventDefault(); target.classList.remove('dragging'); input.value = ''; selected(event.dataTransfer.files);
  });
  action('clear',() => { input.value = ''; selected([]); });
  return {};
}

function faq() {
  const entries = [...main.querySelectorAll('details')];
  for (const section of entries) section.addEventListener('toggle',() => {
    if (section.open) for (const other of entries) if (other !== section) other.open = false;
  });
  return {};
}

function event() {
  const wish = main.querySelector('[data-action=wishlist]');
  const render = () => {
    const saved = read(false);
    wish.textContent = saved ? 'Remove from wishlist' : 'Add to wishlist';
    wish.setAttribute('aria-pressed',String(saved));
  };
  action('wishlist',() => { const value = !read(false); save(value); render(); return value ? 'Added to wishlist.' : 'Removed from wishlist.'; });
  action('calendar',() => {
    const stamp = new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
    const events = [17,18,19].flatMap((day) => ['BEGIN:VEVENT','UID:design-summit-202702'+day+'@new-mini-projects.vercel.app',
      'DTSTAMP:'+stamp,'DTSTART:202702'+day+'T090000Z','DTEND:202702'+day+'T170000Z','SUMMARY:International Design Summit (demo)','END:VEVENT']);
    download('design-summit.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mini Projects//Design Summit//EN',...events,'END:VCALENDAR',''].join('\r\n'),'text/calendar');
    return 'Calendar invitation downloaded.';
  });
  return {render};
}

function feature() {
  let started = null;
  let projectName;
  let interval;
  const elapsed = () => started === null ? 0 : Math.max(0,Date.now()-started);
  const duration = (ms) => [Math.floor(ms/60000),Math.floor(ms/1000)%60].map((n) => String(n).padStart(2,'0')).join(':');
  const paint = () => { get('time-value').textContent = duration(elapsed()); };
  const render = () => items('records',read([]),(row) => row.name + ' · ' + duration(row.ms));
  action('stop',() => {
    if (started === null) throw new Error('Start a timer first.');
    const ms = elapsed();
    save([{name:projectName,ms},...read([])].slice(0,100));
    started = null; clearInterval(interval); paint(); render();
    return 'Logged ' + duration(ms) + ' for ' + projectName + '.';
  });
  action('reset',() => { started = null; clearInterval(interval); paint(); return 'Timer reset.'; });
  return {render,main(data) {
    if (started !== null) throw new Error('Stop the current timer before starting another.');
    projectName = clearText(data.project); started = Date.now();
    interval = setInterval(paint,250); paint(); return 'Tracking ' + projectName + '.';
  }};
}

const photos = [
  ['Mountain ridges','1464822759023-fed622ff2c3b'],
  ['Forest canopy','1518531933037-91b2f5f229cc'],
  ['Grassland at sunset','1500530855697-b586d89ba3ee'],
  ['View of Earth from orbit','1451187580459-43490279c0fa'],
];
function imageUrl(photo,width) {
  return 'https://images.unsplash.com/photo-' + photo[1] + '?auto=format&fit=crop&w=' + width + '&q=78';
}
function photo(id,index) {
  const data = photos[index];
  const image = get(id);
  image.alt = data[0];
  image.src = imageUrl(data,1000);
  get(id+'-credit').replaceChildren(document.createTextNode(data[0]+' · '),anchor('Photo source (Unsplash)',imageUrl(data,1000)));
}

function hero() {
  function apply(data) {
    if (get('hero-photo').dataset.scene !== data.scene) {
      photo('hero-photo',Number(data.scene));
      get('hero-photo').dataset.scene = data.scene;
    }
    const image = get('hero-photo');
    image.style.borderRadius = Number(data.radius)*.5 + '%';
    image.style.filter = {natural:'none',mono:'grayscale(1)',warm:'sepia(.35) saturate(1.3)'}[data.effect];
  }
  const live = () => apply(Object.fromEntries(new FormData(forms.main)));
  forms.main.addEventListener('input',live);
  return {render:live,main(data) { apply(data); return 'Preview updated.'; }};
}

function gallery() {
  const modal = get('photo-modal');
  let index = 0;
  const show = () => photo('large-photo',index);
  get('gallery').replaceChildren(...photos.map((data,i) => {
    const control = button(data[0],() => { index=i; show(); modal.showModal(); });
    const image = element('img'); image.src = imageUrl(data,440); image.alt = '';
    control.prepend(image);
    return control;
  }));
  action('close',() => modal.close());
  action('previous',() => { index=(index+photos.length-1)%photos.length; show(); });
  action('next',() => { index=(index+1)%photos.length; show(); });
  modal.addEventListener('keydown',(event) => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault(); index=(index+(event.key==='ArrowLeft' ? photos.length-1 : 1))%photos.length; show();
  });
  return {};
}

function smart() {
  const controls = get('smart-controls');
  const defaults = {lights:true,temp:22,energy:2.4};
  let unlocked = false;
  const render = () => {
    const state = read(defaults);
    controls.hidden = !unlocked;
    forms.unlock.hidden = unlocked;
    get('home-state').textContent = 'Lights: ' + (state.lights ? 'On' : 'Off') + ' · Thermostat: ' + state.temp + ' °C · Sample solar output: ' + state.energy + ' kW';
  };
  const update = (operation) => {
    if (!unlocked) throw new Error('Unlock the dashboard first.');
    const state = read(defaults); operation(state); save(state); render();
  };
  action('lights',() => update((state) => { state.lights = !state.lights; }));
  action('cooler',() => update((state) => { state.temp = Math.max(16,state.temp-1); }));
  action('warmer',() => update((state) => { state.temp = Math.min(30,state.temp+1); }));
  action('night',() => { update((state) => { state.lights=false; state.temp=19; }); return 'Goodnight scene applied.'; });
  action('lock',() => { unlocked=false; render(); return 'Dashboard locked.'; });
  return {render,unlock(data) {
    forms.unlock.reset();
    if (data.pin !== '1234') throw new Error('Incorrect demo PIN.');
    unlocked=true; render(); return 'Dashboard unlocked.';
  }};
}

function lamp() {
  let lit = false;
  action('lamp',() => {
    lit = !lit;
    get('lamp').classList.toggle('lit',lit);
    get('lamp-form').hidden = !lit;
    main.querySelector('[data-action=lamp]').textContent = lit ? 'Turn lamp off' : 'Turn lamp on';
    if (!lit) { forms.main.reset(); say(''); }
  });
  return {main(data) {
    if (!lit || data.username.trim().toLowerCase() !== 'demo' || data.password !== 'lamp1234') throw new Error('Use the sample credentials shown on the page.');
    forms.main.reset(); return 'Signed in to the local lamp demo.';
  }};
}

function mars() {
  const scene = get('landing-scene');
  const play = () => { scene.classList.remove('paused'); scene.classList.add('playing'); };
  action('play',() => { play(); return 'Landing animation playing.'; });
  action('pause',() => {
    if (!scene.classList.contains('playing')) return 'Start the landing animation first.';
    scene.classList.add('paused'); return 'Landing animation paused.';
  });
  action('replay',() => {
    scene.classList.remove('playing','paused');
    void scene.offsetWidth;
    play();
    return 'Landing animation restarted.';
  });
  scene.querySelector('.lander').addEventListener('animationend',() => say('Lander touched down.'));
  return {};
}

function parking() {
  const entries = [
    {name:'Library Garage',area:'Central district',price:'Paid',open:12,rate:'$3/hour'},
    {name:'Riverwalk Lot',area:'Waterfront',price:'Free',open:8,rate:'Free'},
    {name:'Market Street',area:'Old town',price:'Paid',open:0,rate:'$2/hour'},
    {name:'Station Lot',area:'Transit hub',price:'Free',open:0,rate:'Free'},
    {name:'North Plaza',area:'North district',price:'Paid',open:4,rate:'$2.50/hour'},
  ];
  const search = get('parking-search');
  const price = main.querySelector('[name=price]');
  const status = main.querySelector('[name=status]');
  const render = () => {
    const query = search.value.toLowerCase().trim();
    const found = entries.filter((row) => (row.name+' '+row.area).toLowerCase().includes(query) &&
      (price.value === 'All prices' || row.price === price.value) &&
      (status.value === 'All spaces' || status.value === (row.open ? 'Available' : 'Full')));
    items('records',found,(row) => row.name+' · '+row.area+' · '+row.rate+' · '+(row.open ? row.open+' spaces available' : 'Full'));
    say(found.length ? found.length + ' sample locations shown.' : 'No matching parking locations.');
  };
  search.addEventListener('input',render);
  price.addEventListener('change',render); status.addEventListener('change',render);
  return {render};
}

function portfolio(retro) {
  const content = get('portfolio-section');
  const sections = {
    about:() => [element('h2','About Probal Dhali'),element('p','Explore my collection of browser tools, interactive demos, and programming exercises.')],
    skills:() => [element('h2','Skills demonstrated'),element('p','JavaScript, responsive CSS, browser data storage, and interactive algorithms.')],
    projects:() => [element('h2','Selected projects'),anchor('Huffman Coding Lab','../Huffman/index.html'),anchor('Editable Invoice Studio','../editable-and-printable-invoice/index.html'),anchor('Data Structure Lab','../Data-Structure/index.html')],
    guestbook:() => [element('h2','Guestbook'),element('p','Leave feedback through GitHub Issues.'),anchor('Open project issues','https://github.com/probal2005/New-Mini-Projects/issues')],
    contact:() => [element('h2','Contact'),anchor('Probal Dhali on GitHub','https://github.com/probal2005')],
  };
  function render(name='about') { content.replaceChildren(...sections[name]()); }
  for (const name of Object.keys(sections)) action(name,() => render(name));
  if (retro) action('download',() => download('probal-dhali-portfolio.txt','Probal Dhali\nMini Projects portfolio\nhttps://new-mini-projects.vercel.app/\nhttps://github.com/probal2005\n','text/plain'));
  return {render};
}

function rube() {
  const form = forms.main;
  const stages = [...get('chain').children];
  function progress(completed=false) {
    const fields = form.elements;
    const name = Boolean(fields.name.value.trim());
    const email = name && fields.email.value !== '' && fields.email.validity.valid;
    const states = [name,email,email && fields.agree.checked,completed];
    stages.forEach((node,index) => node.classList.toggle('complete',states[index]));
  }
  form.addEventListener('input',() => progress());
  return {main(data) {
    clearText(data.name); progress(true); return 'Chain completed. This demo stays in your browser.';
  }};
}
const setups = {
  upload, calendar:() => calendar(api), camp:() => booking(api,false), faq, invoice:() => invoice(api), event, feature, hero,
  hotel:() => booking(api,true), gallery, smart, lamp, mars, pos:() => pos(api), org:() => org(api), parking,
  retro:() => portfolio(true), rube, portfolio:() => portfolio(false), social:() => social(api),
};

const handlers = setups[project]();
handlers.render?.();
for (const [name,form] of Object.entries(forms)) {
  const button = form.querySelector('button:not([type])');
  form.addEventListener('submit',(event) => {
    event.preventDefault();
    run(() => handlers[name](Object.fromEntries(new FormData(form))));
  });
  button.disabled = false;
}
