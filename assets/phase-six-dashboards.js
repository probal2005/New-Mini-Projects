const titleDate = new Intl.DateTimeFormat('en',{ month:'long',year:'numeric' });
const shortDate = new Intl.DateTimeFormat('en',{ weekday:'short',month:'short',day:'numeric' });

export function calendar({forms,get,read,save,dateKey,element,button,items,action,clearText}) {
  let selected = new Date();
  let month = new Date(selected.getFullYear(),selected.getMonth(),1);
  const filter = document.querySelector('[name=filter]');
  const renderItems = () => {
    const day = dateKey(selected);
    get('calendar-day').textContent = 'Selected: ' + shortDate.format(selected);
    const list = read([]).filter((item) => item.day === day && (filter.value === 'All' ||
      (filter.value === 'Active' && !item.done) || (filter.value === 'Done' && item.done) || filter.value === item.category));
    items('records',list,(item) => [
      item.title+' · '+item.category+' · '+(item.done ? 'Done' : 'Active'),
      button(item.done ? 'Reopen' : 'Complete',() => { save(read([]).map((row) => row.id === item.id ? {...row,done:!row.done} : row)); render(); }),
      button('Remove',() => { save(read([]).filter((row) => row.id !== item.id)); render(); }),
    ]);
  };
  function render() {
    const target = get('calendar-grid');
    const year = month.getFullYear();
    const index = month.getMonth();
    const dates = read([]);
    get('month-title').textContent = titleDate.format(month);
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((name) => element('span',name));
    const offset = (month.getDay()+6)%7;
    const padding = Array.from({length:offset},() => element('span'));
    const numbers = Array.from({length:new Date(year,index+1,0).getDate()},(_,i) => {
      const date = new Date(year,index,i+1);
      const key = dateKey(date);
      const control = button(String(i+1),() => { selected=date; render(); get('calendar-grid').querySelector('[aria-pressed=true]').focus(); });
      control.setAttribute('aria-label',shortDate.format(date));
      control.setAttribute('aria-pressed',String(key === dateKey(selected)));
      if (dates.some((record) => record.day === key)) control.classList.add('has-item');
      return control;
    });
    target.replaceChildren(...days,...padding,...numbers);
    renderItems();
  }
  for (const [name,delta] of [['previous',-1],['next',1]]) action(name,() => {
    month = new Date(month.getFullYear(),month.getMonth()+delta,1); selected=month; render();
  });
  action('today',() => { selected=new Date(); month=new Date(selected.getFullYear(),selected.getMonth(),1); render(); });
  filter.addEventListener('change',renderItems);
  return {render,main(data) {
    save([...read([]),{id:crypto.randomUUID(),day:dateKey(selected),category:data.category,title:clearText(data.title),done:false}]);
    forms.main.reset(); render();
    return 'Calendar item added.';
  }};
}

export function booking({main,forms,get,read,save,dateKey,button,items,action,clearText},hotel) {
  const now = new Date();
  const today = dateKey(now);
  const selected = new Set();
  let lights = true;
  const days = Array.from({length:7},(_,index) => new Date(now.getFullYear(),now.getMonth(),now.getDate()+index));
  if (hotel) {
    const fields = forms.main.elements;
    fields.checkin.min = today; fields.checkin.value = today;
    fields.checkout.min = today; fields.checkout.value = dateKey(new Date(now.getFullYear(),now.getMonth(),now.getDate()+1));
    action('lights',() => {
      lights = !lights;
      get('suite').classList.toggle('dark-suite',!lights);
      main.querySelector('[data-action=lights]').textContent = lights ? 'Turn lights off' : 'Turn lights on';
      return lights ? 'Room lights on.' : 'Room lights off.';
    });
  }
  function render() {
    if (!hotel) {
      get('camp-days').replaceChildren(...days.map((date) => {
        const key = dateKey(date);
        const control = button(shortDate.format(date),() => {
          if (selected.has(key)) selected.delete(key);
          else selected.add(key);
          control.setAttribute('aria-pressed',String(selected.has(key)));
        });
        control.setAttribute('aria-pressed',String(selected.has(key)));
        return control;
      }));
    }
    items('records',read([]),(row) => [
      hotel ? row.checkin + ' to ' + row.checkout + ' · ' + row.guests + ' guest(s)' :
        row.name + ' · ' + row.days.join(', ') + ' · ' + row.guests + ' camper(s)',
      button('Cancel booking',() => { save(read([]).filter((entry) => entry.id !== row.id)); render(); return 'Demo booking canceled.'; }),
    ]);
  }
  return {render,main(data) {
    const bookings = read([]);
    const row = {id:crypto.randomUUID(),guests:Number(data.guests)};
    if (hotel) {
      if (data.checkin < today || data.checkout <= data.checkin) throw new Error('Choose a check-out date after a valid check-in date.');
      if (bookings.some((entry) => entry.checkin < data.checkout && data.checkin < entry.checkout)) throw new Error('This demo suite is already reserved for those dates.');
      Object.assign(row,{checkin:data.checkin,checkout:data.checkout});
    } else {
      if (!selected.size) throw new Error('Select at least one camp day.');
      row.name = clearText(data.name); row.days = [...selected].sort();
      if (row.days.some((day) => bookings.filter((entry) => entry.days.includes(day)).reduce((total,item) => total+item.guests,0)+row.guests > 12)) {
        throw new Error('One selected day would exceed the local demo capacity of 12.');
      }
    }
    save([...bookings,row]);
    selected.clear();
    render();
    return hotel ? 'Demo reservation confirmed.' : 'Demo camp booking saved.';
  }};
}

export function invoice({get,action,element,button,money,dateKey}) {
  const body = get('invoice-table').tBodies[0];
  let imageUrl;
  document.querySelector('[name=date]').value = dateKey(new Date());
  function recalculate() {
    let sum = 0;
    for (const row of body.rows) {
      const inputs = row.querySelectorAll('input');
      const quantity = inputs[1].valueAsNumber;
      const price = inputs[2].valueAsNumber;
      const total = Number.isFinite(quantity) && Number.isFinite(price) && inputs[1].validity.valid && inputs[2].validity.valid ?
        quantity*Math.round(price*100) : 0;
      row.cells[3].textContent = money(total); sum += total;
    }
    get('invoice-total').textContent = 'Invoice total: ' + money(sum);
  }
  function add() {
    const row = body.insertRow();
    for (const [label,type,value,max,step] of [['Description','text','',null,null],['Quantity','number','1','10000','1'],['Unit price','number','0','100000','.01']]) {
      const input = element('input');
      input.type=type; input.value=value; input.required=true;
      input.setAttribute('aria-label',label);
      if (max) { input.min='0'; input.max=max; input.step=step; }
      else input.maxLength=120;
      row.insertCell().append(input);
    }
    row.insertCell();
    const cell = row.insertCell();
    cell.className = 'no-print';
    cell.append(button('Remove',() => { row.remove(); recalculate(); }));
    recalculate();
  }
  body.addEventListener('input',recalculate);
  action('add',add);
  action('print',() => {
    if (!body.rows.length) throw new Error('Add an invoice line before printing.');
    for (const input of body.querySelectorAll('input')) if (!input.reportValidity()) return;
    window.print();
  });
  get('logo').addEventListener('change',(event) => {
    const file = event.target.files[0];
    if (!file || !/^image\/(png|jpeg|webp|gif)$/.test(file.type) || file.size>3_000_000) {
      event.target.value=''; return;
    }
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = URL.createObjectURL(file);
    get('invoice-logo').src=imageUrl; get('invoice-logo').hidden=false;
  });
  return {render:add};
}

const menu = [
  {id:1,name:'Grilled sandwich',cents:899,category:'Main course'},
  {id:2,name:'Garden bowl',cents:1099,category:'Main course'},
  {id:3,name:'Iced coffee',cents:399,category:'Drinks'},
  {id:4,name:'Sparkling lemonade',cents:350,category:'Drinks'},
  {id:5,name:'Lemon cake',cents:550,category:'Desserts'},
  {id:6,name:'Chocolate sundae',cents:650,category:'Desserts'},
];
export function pos({main,get,items,button,money,action}) {
  const order = new Map();
  const select = main.querySelector('[name=category]');
  const current = () => menu.filter((item) => order.has(item.id));
  const total = () => current().reduce((sum,item) => sum+item.cents*order.get(item.id),0);
  function change(item,delta) {
    const count = (order.get(item.id) ?? 0)+delta;
    if (count>99) throw new Error('Maximum quantity is 99.');
    if (count<1) order.delete(item.id);
    else order.set(item.id,count);
    renderCart();
  }
  function renderMenu() {
    items('menu',menu.filter((item) => select.value==='All items' || item.category===select.value),(item) =>
      [item.name+' · '+money(item.cents),button('Add '+item.name,() => change(item,1))]);
  }
  function renderCart() {
    items('cart',current(),(item) => [
      item.name+' × '+order.get(item.id)+' · '+money(item.cents*order.get(item.id)),
      button('Add one '+item.name,() => change(item,1)),button('Remove one '+item.name,() => change(item,-1)),
    ]);
    get('order-total').textContent='Total: '+money(total());
  }
  select.addEventListener('change',renderMenu);
  action('clear',() => { order.clear(); renderCart(); return 'Order cleared.'; });
  action('checkout',() => {
    if (!order.size) throw new Error('Add a menu item first.');
    get('receipt-text').textContent=[...current().map((item) => item.name+' × '+order.get(item.id)+' · '+money(item.cents*order.get(item.id))),'Total: '+money(total())].join('\n');
    get('receipt').hidden=false; order.clear(); renderCart();
    return 'Demo order completed.';
  });
  action('print',() => window.print());
  return {render() { renderMenu(); renderCart(); }};
}

const team = [
  {id:'1',name:'Taylor Morgan',role:'Director'},
  {id:'2',name:'Avery Park',role:'Design lead',parent:'1'},
  {id:'3',name:'Jordan Liu',role:'Engineering lead',parent:'1'},
  {id:'4',name:'Riley Shah',role:'Product designer',parent:'2'},
  {id:'5',name:'Morgan Reed',role:'Developer',parent:'3'},
];
export function org({get,read,save,element,button}) {
  const search = get('org-search');
  function render() {
    const leave = new Set(read([]));
    const query = search.value.trim().toLowerCase();
    const active = team.filter((person) => (person.name+' '+person.role).toLowerCase().includes(query));
    function member(person,includeChildren) {
      const node = element('li');
      node.append(element('strong',person.name),element('span',person.role+' · '+(leave.has(person.id) ? 'On leave' : 'Available')),
        button(leave.has(person.id) ? 'Mark available' : 'Mark on leave',() => {
          const current = new Set(read([]));
          if (current.has(person.id)) current.delete(person.id);
          else current.add(person.id);
          save([...current]); render();
        }));
      const children = team.filter((entry) => entry.parent===person.id);
      if (includeChildren && children.length) {
        const branch=element('ul'); branch.append(...children.map((child) => member(child,true))); node.append(branch);
      }
      return node;
    }
    const root = element('ul',undefined,'org-branch');
    root.append(...(query ? active.map((entry) => member(entry,false)) : [member(team[0],true)]));
    if (!active.length) root.append(element('li','No matching team members.'));
    get('org-tree').replaceChildren(root);
  }
  search.addEventListener('input',render);
  return {render};
}

export function social({forms,read,save,items,button,clearText}) {
  const render = () => items('records',read([]).sort((a,b) => a.date.localeCompare(b.date)),(entry) => [
    entry.platform+' · '+entry.date.replace('T',' ')+'\n'+entry.content,
    button('Remove post',() => { save(read([]).filter((row) => row.id!==entry.id)); render(); }),
  ]);
  return {render,main(data) {
    if (!Number.isFinite(Date.parse(data.date))) throw new Error('Choose a valid publication time.');
    save([...read([]),{id:crypto.randomUUID(),platform:data.platform,date:data.date,content:clearText(data.content)}]);
    forms.main.reset(); render();
    return 'Sample post added to the local planner.';
  }};
}
