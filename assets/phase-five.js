import { numberList, BinarySearchTree, Heap, LinkedList, HashDictionary, brackets, createHuffman, quickSort, cheapestPath, BoundedQueue } from './phase-five-algorithms.js';

const main = document.querySelector('[data-project]');
const project = main.dataset.project;
const forms = Object.fromEntries([...main.querySelectorAll('form[data-form]')].map((form) => [form.dataset.form,form]));
const output = main.querySelector('output');
const key = 'mini-projects:v1:' + project;
const element = (id) => document.getElementById(id);
const say = (message) => { output.textContent = message; };
const money = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const format = new Intl.NumberFormat('en-US',{maximumFractionDigits:10});
const read = (fallback) => {
  const saved = localStorage.getItem(key);
  return saved === null ? structuredClone(fallback) : JSON.parse(saved);
};
const save = (data) => localStorage.setItem(key,JSON.stringify(data));

function required(value, message = 'Enter a value.') {
  const clean = String(value ?? '').trim();
  if (!clean) throw new Error(message);
  return clean;
}

function action(name,handler) {
  const button = main.querySelector('[data-action="' + name + '"]');
  button?.addEventListener('click',async () => {
    button.disabled = true;
    try {
      const message = await handler();
      if (message !== undefined) say(message);
    } catch (error) { say(error.message); }
    finally { button.disabled = false; }
  });
}

function control(label,handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = label;
  button.addEventListener('click',() => {
    try { say(handler()); }
    catch (error) { say(error.message); }
  });
  return button;
}

function rows(values,describe = (item) => String(item), controls = () => []) {
  const list = element('records');
  list.replaceChildren(...(values.length ? values : [null]).map((value) => {
    const item = document.createElement('li');
    item.textContent = value === null ? 'No records yet.' : describe(value);
    if (value !== null) {
      const buttons = controls(value);
      if (buttons.length) {
        const group = document.createElement('div');
        group.className = 'actions';
        group.append(...buttons);
        item.append(group);
      }
    }
    return item;
  }));
}

function complex() {
  return {
    main(values) {
      const ar = Number(values.ar);
      const ai = Number(values.ai);
      const br = Number(values.br);
      const bi = Number(values.bi);
      const scale = Math.max(Math.abs(br),Math.abs(bi));
      let real;
      let imaginary;
      switch (values.operation) {
        case 'add': real = ar + br; imaginary = ai + bi; break;
        case 'subtract': real = ar - br; imaginary = ai - bi; break;
        case 'multiply': real = ar * br - ai * bi; imaginary = ar * bi + ai * br; break;
        case 'divide': {
          if (scale === 0) throw new Error('Cannot divide by zero.');
          const x = br / scale;
          const y = bi / scale;
          const norm = x*x + y*y;
          real = ((ar/scale) * x + (ai/scale) * y) / norm;
          imaginary = ((ai/scale) * x - (ar/scale) * y) / norm;
          break;
        }
      }
      if (!Number.isFinite(real) || !Number.isFinite(imaginary)) throw new Error('Result out of range.');
      return format.format(real || 0) + (imaginary < 0 ? ' − ' : ' + ') + format.format(Math.abs(imaginary)) + 'i';
    },
  };
}

const instances = {
  'binary-search-tree':() => new BinarySearchTree(),
  'min-heap':() => new Heap((first,second) => first < second),
  'max-heap':() => new Heap((first,second) => first > second),
  stack:() => [],
  'doubly-linked-list':() => new LinkedList(),
  dictionary:() => new HashDictionary(),
  'bracket-checker':() => null,
};
const operations = {
  'binary-search-tree':['Insert','Search','Remove','Clear'],
  'min-heap':['Insert','Peek','Remove Root','Clear'],
  'max-heap':['Insert','Peek','Remove Root','Clear'],
  stack:['Push','Peek','Pop','Search','Clear'],
  'doubly-linked-list':['Insert First','Insert Last','Insert At','Remove First','Remove Last','Remove At','Remove Value','Search','Clear'],
  dictionary:['Set','Get','Remove','Clear'],
  'bracket-checker':['Check'],
};

function structures() {
  const active = new Map();
  const form = forms.main;
  const current = () => form.elements.mode.value;
  const load = (mode) => {
    if (!active.has(mode)) active.set(mode,instances[mode]());
    return active.get(mode);
  };
  const render = () => {
    const data = load(current());
    if (data instanceof BinarySearchTree) {
      rows(['In-order: ' + data.traverse().join(', '),'Pre-order: ' + data.traverse('pre').join(', '),'Post-order: ' + data.traverse('post').join(', ')]);
    } else if (data instanceof Heap) rows(data.data,(value) => String(value));
    else if (data instanceof LinkedList) rows(data.values);
    else if (data instanceof HashDictionary) rows(data.buckets.flat(),([name,meaning]) => name + ' → ' + meaning);
    else rows(data ?? []);
  };
  function refresh() {
    const mode = current();
    form.elements.operation.replaceChildren(...operations[mode].map((op) => new Option(op,op)));
    form.elements.meaning.closest('label').hidden = mode !== 'dictionary';
    form.elements.position.closest('label').hidden = mode !== 'doubly-linked-list';
    render();
  }
  form.elements.mode.addEventListener('change',refresh);
  return {
    render:refresh,
    main(data) {
      const mode = data.mode;
      const op = data.operation;
      const structure = load(mode);
      let message;
      if (op === 'Clear') { active.set(mode,instances[mode]()); render(); return 'Structure cleared.'; }
      if (mode === 'bracket-checker') return brackets(required(data.value,'Enter text containing brackets.'));
      if (structure instanceof BinarySearchTree) {
        const value = numberList(required(data.value),1)[0];
        if (op === 'Insert') {
          if (structure.traverse().length >= 250) throw new Error('This lab holds at most 250 tree nodes.');
          message = structure.insert(value) ? 'Inserted ' + value + '.' : 'Value already in the tree.';
        } else if (op === 'Search') message = structure.has(value) ? 'Value found.' : 'Value not found.';
        else {
          if (!structure.has(value)) throw new Error('Value not found.');
          structure.remove(value); message = 'Removed ' + value + '.';
        }
      } else if (structure instanceof Heap) {
        if (op === 'Insert') { structure.push(numberList(required(data.value),1)[0]); message = 'Inserted.'; }
        else {
          if (!structure.data.length) throw new Error('Heap is empty.');
          message = op === 'Peek' ? 'Root: ' + structure.data[0] : 'Removed root: ' + structure.pop();
        }
      } else if (Array.isArray(structure)) {
        if (op === 'Push') { structure.push(required(data.value)); message = 'Pushed.'; }
        else if (op === 'Search') message = structure.includes(required(data.value)) ? 'Value found.' : 'Value not found.';
        else {
          if (!structure.length) throw new Error('Stack is empty.');
          message = op === 'Peek' ? 'Top: ' + structure.at(-1) : 'Popped: ' + structure.pop();
        }
      } else if (structure instanceof LinkedList) {
        const positions = { 'Insert First':0,'Insert Last':structure.length,'Remove First':0,'Remove Last':structure.length-1 };
        const position = () => positions[op] ?? Number(required(data.position,'Enter a zero-based position.'));
        if (op.startsWith('Insert')) {
          structure.insert(position(),required(data.value)); message = 'Inserted.';
        } else if (op === 'Remove Value' || op === 'Search') {
          const found = structure.values.indexOf(required(data.value));
          if (found < 0) throw new Error('Value not found.');
          message = op === 'Search' ? 'Found at index ' + found + '.' : 'Removed: ' + structure.remove(found);
        } else message = 'Removed: ' + structure.remove(position());
      } else {
        const name = required(data.value,'Enter a dictionary key.');
        if (op === 'Set') { structure.set(name,required(data.meaning,'Enter a meaning.')); message = 'Entry saved.'; }
        else if (op === 'Get') message = structure.get(name) ?? 'Key not found.';
        else message = structure.delete(name) ? 'Entry removed.' : 'Key not found.';
      }
      render();
      return message;
    },
  };
}

function employees() {
  const render = () => rows(read([]),([first,last]) => first + ' ' + last);
  return {
    render,
    main(data) {
      const list = read([]);
      list.push([required(data.first),required(data.last)]);
      save(list); render(); forms.main.reset();
      return 'Employee count: ' + list.length;
    },
  };
}

function huffman() {
  let model;
  return {
    main(data) {
      model = createHuffman(data.message);
      forms.decode.elements.bits.value = model.encoded;
      rows([...model.codes],([character,encoding]) => JSON.stringify(character) + ' · ' + model.frequencies.get(character) + ' occurrence(s) · ' + encoding);
      return 'Encoded: ' + model.encoded.length + ' bits\n' + model.encoded;
    },
    decode(data) {
      if (!model) throw new Error('Encode a message first to build the codebook.');
      return model.decode(data.bits.replace(/\s/g,''));
    },
  };
}

class CommissionEmployee {
  constructor(name,id,sales,rate) { Object.assign(this,{name,id,sales,rate}); }
  earnings() { return this.sales * this.rate / 100; }
}
class SalariedCommissionEmployee extends CommissionEmployee {
  constructor(name,id,sales,rate,base) { super(name,id,sales,rate); this.base = base; }
  earnings() { return this.base + super.earnings(); }
}

function commission() {
  return {
    main(data) {
      const args = [required(data.name),required(data.id),Number(data.sales),Number(data.rate)];
      const straight = new CommissionEmployee(...args);
      const salaried = new SalariedCommissionEmployee(...args,Number(data.base));
      return straight.name + ' (' + straight.id + ')\nCommission only: ' + money.format(straight.earnings()) +
        '\nBase plus commission: ' + money.format(salaried.earnings());
    },
  };
}

function movies() {
  const render = () => rows(read([]),(movie) => movie.title + ' · Rating ' + movie.rating + '/10 · ' +
    money.format(movie.price) + ' · ' + (movie.rented ? 'Rented' : 'Available'),(movie) => [
    control(movie.rented ? 'Return' : 'Rent',() => {
      const list = read([]);
      const row = list.find((item) => item.id === movie.id);
      if (!row) throw new Error('Movie no longer exists.');
      row.rented = !row.rented;
      save(list); render();
      return (row.rented ? 'Rented: ' : 'Returned: ') + row.title;
    }),
  ]);
  return {
    render,
    main(data) {
      const list = read([]);
      list.push({id:crypto.randomUUID(),title:required(data.title),rating:Number(data.rating),price:Number(data.price),rented:false});
      save(list); render(); forms.main.reset();
      return 'Movie added.';
    },
  };
}

function dialogs() {
  action('show',() => element('practice-dialog').showModal());
  return {main:(data) => 'Response: ' + required(data.message) + '\nSelected: ' + forms.main.elements.choice.selectedOptions[0].text};
}

function rectangle() {
  action('seasons',() => 'Winter · Spring · Summer · Fall');
  return {
    main(data) {
      const length = Number(data.length);
      const width = Number(data.width);
      return 'Area: ' + format.format(length * width) + '\nPerimeter: ' + format.format(2 * (length + width));
    },
  };
}

class Invoice {
  constructor(part,description,quantity,price) { Object.assign(this,{part,description,quantity,price}); }
  payment() { return this.quantity * this.price; }
}
class EngineeringSalary {
  constructor(code,name,salary,experience) { Object.assign(this,{code,name,salary,experience}); }
  payment() { return this.experience > 2 ? this.salary * 1.5 : this.salary; }
}
function payments() {
  return {
    invoice(data) {
      const invoice = new Invoice(required(data.part),required(data.description),Number(data.quantity),Number(data.price));
      return invoice.part + ' · ' + invoice.description + '\nAmount due: ' + money.format(invoice.payment());
    },
    salary(data) {
      const staff = new EngineeringSalary(required(data.code),required(data.name),Number(data.salary),Number(data.experience));
      return staff.name + ' (' + staff.code + ')\nTotal salary: ' + money.format(staff.payment());
    },
  };
}

function queue() {
  let current = new BoundedQueue(5);
  const render = () => rows(current.values,(value) => value);
  return {
    render,
    setup(data) {
      const capacity = Number(data.capacity);
      if (current.size > capacity) throw new Error('Remove items first; the new capacity is below the current size.');
      const next = new BoundedQueue(capacity);
      for (const value of current.values) next.enqueue(value);
      current = next; render();
      return 'Capacity: ' + capacity + '.';
    },
    main(data) {
      let message;
      if (data.operation === 'enqueue') { current.enqueue(required(data.value)); message = 'Enqueued.'; }
      else if (data.operation === 'clear') { current = new BoundedQueue(current.capacity); message = 'Queue cleared.'; }
      else {
        if (!current.size) throw new Error('Queue is empty.');
        message = data.operation === 'peek' ? 'Front: ' + current.peek() : 'Dequeued: ' + current.dequeue();
      }
      render();
      return message + ' Size: ' + current.size + '/' + current.capacity + '.';
    },
  };
}

function quicksort() {
  return {
    main(data) {
      const {values,steps} = quickSort(numberList(data.numbers));
      rows(steps);
      return 'Sorted: ' + values.join(', ');
    },
  };
}

function roadmap() {
  const describe = (row) => row.building + ' ' + row.street + ' · ' + row.city + ' · ' + row.zip;
  const render = () => rows(read([]),describe);
  return {
    render,
    main(data) {
      const building = required(data.building);
      const zip = required(data.zip);
      const list = read([]);
      const index = list.findIndex((row) => row.building === building && row.zip === zip);
      if (data.operation === 'find') {
        if (index < 0) throw new Error('Address not found.');
        return describe(list[index]);
      }
      if (data.operation === 'remove') {
        if (index < 0) throw new Error('Address not found.');
        list.splice(index,1); save(list); render();
        return 'Address removed.';
      }
      const row = {building,zip,street:required(data.street,'Enter a street.'),city:required(data.city,'Enter a city.')};
      if (index < 0) list.push(row);
      else list[index] = row;
      save(list); render();
      return 'Address saved.';
    },
  };
}

function shortest() {
  return {
    main(data) {
      const matrix = data.grid.trim().split(/\r?\n/).map((line) => numberList(line,20));
      if (matrix.length > 20 || matrix.some((row) => row.length !== matrix[0].length)) throw new Error('Use a rectangular grid of up to 20 by 20 cells.');
      const {cost,path} = cheapestPath(matrix);
      const grid = element('path-grid');
      const selected = new Set(path.map((point) => point.join(',')));
      grid.style.gridTemplateColumns = 'repeat(' + matrix[0].length + ',minmax(2.1rem,1fr))';
      grid.replaceChildren(...matrix.flatMap((row,i) => row.map((value,j) => {
        const cell = document.createElement('span');
        cell.textContent = value;
        if (selected.has(i + ',' + j)) cell.className = 'path-cell';
        return cell;
      })));
      return 'Minimum cost: ' + format.format(cost) + '\nRoute (row, column): ' + path.map(([row,col]) => '(' + (row+1) + ', ' + (col+1) + ')').join(' → ');
    },
  };
}

function strings() {
  return {
    main(data) {
      const characters = [...data.source];
      const start = Number(data.start);
      const count = Number(data.count);
      if (start > characters.length || start + count > characters.length) throw new Error('The slice exceeds the text length.');
      const slice = characters.slice(start,start + count).join('');
      const combined = data.prefix + slice;
      return 'Slice: ' + slice + '\nCombined: ' + combined + '\nEqual to comparison: ' + (combined === data.compare ? 'Yes' : 'No');
    },
  };
}

class Base { describe() { return 'Base behavior'; } }
class N extends Base {}
class NB extends Base {}
function inheritance() {
  return {
    main(data) {
      const types = {base:Base,n:N,nb:NB};
      const instance = new types[data.class]();
      let sum = 0;
      const totals = Array.from({length:Number(data.end)},(_,index) => sum += (index + 1)**2);
      return instance.constructor.name + ' → ' + instance.describe() + '\nRunning totals: ' + totals.join(', ') + '\nFinal sum: ' + sum;
    },
  };
}

function prompt() {
  let result;
  action('copy',async () => {
    if (!result) throw new Error('Build a prompt first.');
    if (!navigator.clipboard) throw new Error('Clipboard access is unavailable; select and copy the result.');
    await navigator.clipboard.writeText(result);
    return result;
  });
  return {
    main(data) {
      const fields = ['theme','medium','camera','shot','lighting','setting','quality','mood'];
      const tags = fields.filter((name) => data[name]).map((name) => forms.main.elements[name].selectedOptions[0].text);
      const ratio = data.ratio.trim();
      if (ratio && !/^[1-9]\d{0,3}:[1-9]\d{0,3}$/.test(ratio)) throw new Error('Use an aspect ratio like 16:9.');
      result = [required(data.subject),...tags,ratio && 'Aspect ratio ' + ratio,data.avoid.trim() && 'Avoid: ' + data.avoid.trim()].filter(Boolean).join(', ');
      return result;
    },
  };
}

const encoder = new TextEncoder();
async function demoDigest(password,salt) {
  const material = await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
  const digest = await crypto.subtle.deriveBits({name:'PBKDF2',salt:Uint8Array.from(salt),iterations:600000,hash:'SHA-256'},material,256);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2,'0')).join('');
}

function auth(registration) {
  const form = registration ? forms.login : forms.main;
  const signout = main.querySelector('[data-action=signout]');
  const controls = registration ? [element('auth-forms'),main.querySelector('.auth-tabs')] : [form,main.querySelector('[data-action=fill-demo]')];
  const signedIn = (state) => {
    controls.forEach((control) => { control.hidden = state; });
    signout.hidden = !state;
  };
  signedIn(false);
  const toggle = (create) => {
    form.hidden = create;
    element('register-panel').hidden = !create;
    const active = create ? element('register-panel') : form;
    active.classList.remove('auth-enter');
    requestAnimationFrame(() => active.classList.add('auth-enter'));
    main.querySelector('[data-action=login-mode]').setAttribute('aria-pressed',String(!create));
    main.querySelector('[data-action=register-mode]').setAttribute('aria-pressed',String(create));
  };
  if (registration) {
    action('login-mode',() => { toggle(false); say(''); });
    action('register-mode',() => { toggle(true); say(''); });
    toggle(false);
  } else {
    action('fill-demo',() => {
      form.elements.user.value = 'demo'; form.elements.password.value = 'glass123';
      form.elements.user.focus();
      return 'Sample credentials filled.';
    });
  }
  const attempt = async (data) => {
    const user = required(data.user).toLowerCase();
    if (registration) {
      const account = read([]).find((item) => item.user === user);
      if (!account || await demoDigest(data.password,account.salt) !== account.digest) throw new Error('Demo username or password is incorrect.');
    } else if (user !== 'demo' || data.password !== 'glass123') throw new Error('Use the sample username and password shown above.');
    form.reset(); signedIn(true);
    return 'Signed in as ' + user + ' in this demo.';
  };
  action('signout',() => {
    form.reset(); signedIn(false);
    if (registration) { forms.register.reset(); toggle(false); }
    return 'Signed out of the demo.';
  });
  return {
    main:attempt,login:attempt,
    async register(data) {
      const user = required(data.user).toLowerCase();
      if (!/^[a-z0-9_.-]{2,40}$/.test(user)) throw new Error('Choose a 2–40 character demo username using letters, digits, dots, underscores, or hyphens.');
      if (read([]).some((account) => account.user === user)) throw new Error('That demo username already exists.');
      const salt = [...crypto.getRandomValues(new Uint8Array(16))];
      const digest = await demoDigest(data.password,salt);
      const accounts = read([]);
      if (accounts.some((account) => account.user === user)) throw new Error('That demo username already exists.');
      save([...accounts,{user,salt,digest}]);
      forms.register.reset(); form.elements.user.value = user; toggle(false);
      return 'Demo account created. Sign in with your sample password.';
    },
  };
}

const bookPages = [
  { title:'Probal Dhali', body:'A portfolio of browser tools and small coding experiments.', links:[['Project catalog','../index.html']] },
  { title:'Everyday tools', body:'Calculators and utilities that run directly in the browser.', links:[['Loan EMI Calculator','../Loan%20EMI%20Calculator/index.html'],['Digital Whiteboard','../Digital%20White%20Board/index.html']] },
  { title:'Learning labs', body:'Explore data structures, compression, and algorithms by entering your own examples.', links:[['Data Structure Lab','../Data-Structure/index.html'],['Huffman Coding Lab','../Huffman/index.html']] },
  { title:'Interactive projects', body:'Try a small convolutional network or build an image prompt.', links:[['Train a Tiny CNN','../convolutional_neural_network_CNN_algorithm_exampe/index.html'],['AI Image Prompt Builder','../ai-prompt-helper/index.html']] },
  { title:'Contact & source', body:'Find my profile and the source for this collection on GitHub.', links:[['Probal Dhali on GitHub','https://github.com/probal2005'],['New Mini Projects repository','https://github.com/probal2005/New-Mini-Projects']] },
];
function book() {
  let index = 0;
  const page = element('book-page');
  function render(animate = false) {
    const {title,body,links} = bookPages[index];
    const heading = document.createElement('h2');
    heading.textContent = title;
    const paragraph = document.createElement('p');
    paragraph.textContent = body;
    page.replaceChildren(heading,paragraph,...links.map(([label,url]) => {
      const anchor = document.createElement('a');
      anchor.href = url; anchor.textContent = label;
      return anchor;
    }));
    element('book-position').textContent = 'Page ' + (index+1) + ' of ' + bookPages.length;
    main.querySelector('[data-action=previous]').disabled = index === 0;
    main.querySelector('[data-action=next]').disabled = index === bookPages.length - 1;
    if (animate) {
      page.classList.remove('page-turn');
      requestAnimationFrame(() => page.classList.add('page-turn'));
    }
  }
  for (const [name,delta] of [['previous',-1],['next',1]]) {
    main.querySelector('[data-action="' + name + '"]').addEventListener('click',() => {
      index = Math.max(0,Math.min(bookPages.length-1,index+delta));
      render(true);
    });
  }
  return {render};
}

const setups = {
  complex, structures, employees, huffman, commission, movies, dialogs, rectangle, payments,
  queue, 'quick-sort':quicksort, roadmap, shortest, strings, inheritance, missing:() => ({}), prompt,
  register:() => auth(true), login:() => auth(false), book,
};

try {
  const handlers = setups[project]();
  handlers.render?.();
  for (const [name,form] of Object.entries(forms)) {
    const button = form.querySelector('button:not([type])');
    form.addEventListener('submit',async (event) => {
      event.preventDefault();
      button.disabled = true;
      try {
        const message = await handlers[name](Object.fromEntries(new FormData(form)));
        if (message !== undefined) say(message);
      } catch (error) { say(error.message); }
      finally { button.disabled = false; }
    });
    button.disabled = false;
  }
} catch (error) { say('Could not initialize: ' + error.message); }
