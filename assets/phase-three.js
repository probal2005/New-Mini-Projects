const main = document.querySelector('[data-project]');
const project = main.dataset.project;
const output = main.querySelector('output');
const forms = Object.fromEntries([...main.querySelectorAll('form')].map((form) => [form.dataset.form, form]));
const storageKey = 'mini-projects:v1:' + project;
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const formatMoney = (cents) => money.format(cents / 100);
const say = (message) => { output.textContent = message; };
const element = (id) => document.getElementById(id);
const uid = () => crypto.randomUUID();

function today() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

function read(defaultValue) {
  const raw = localStorage.getItem(storageKey);
  return raw === null ? structuredClone(defaultValue) : JSON.parse(raw);
}

function store(value) {
  localStorage.setItem(storageKey, JSON.stringify(value));
}

function text(input, message = 'This field cannot be blank.') {
  const value = String(input ?? '').trim();
  if (!value) throw new Error(message);
  return value;
}

function isoDate(input) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) throw new Error('Enter a valid date.');
  const date = new Date(input + 'T00:00:00Z');
  if (Number.isNaN(+date) || date.toISOString().slice(0, 10) !== input) throw new Error('Enter a valid date.');
  return input;
}

function amount(input) {
  const number = Number(input);
  const cents = Math.round(number * 100);
  if (String(input).trim() === '' || !Number.isSafeInteger(cents) || cents < 0 || Math.abs(number * 100 - cents) > 0.00001) {
    throw new Error('Enter a valid amount with at most two decimal places.');
  }
  return cents;
}

function items(id, values, describe, actions = () => []) {
  const list = element(id);
  const rows = values.map((value) => {
    const item = document.createElement('li');
    const line = document.createElement('div');
    line.textContent = describe(value);
    item.append(line);
    const controls = actions(value, item);
    if (controls.length) {
      const group = document.createElement('div');
      group.className = 'actions';
      group.append(...controls);
      item.append(group);
    }
    return item;
  });
  if (!rows.length) {
    const empty = document.createElement('li');
    empty.textContent = 'No records yet.';
    rows.push(empty);
  }
  list.replaceChildren(...rows);
}

function control(label, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = label;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try { await handler(); }
    catch (error) { say(error.message); }
    finally { button.disabled = false; }
  });
  return button;
}

function fillSelect(select, entries, title, key = (entry) => entry.id) {
  const selected = select.value;
  select.replaceChildren(...entries.map((entry) => new Option(title(entry), key(entry))));
  if (entries.some((entry) => key(entry) === selected)) select.value = selected;
}

function meter(item, label, value, maximum) {
  const gauge = document.createElement('meter');
  gauge.min = 0;
  gauge.max = Math.max(1, maximum);
  gauge.value = value;
  gauge.setAttribute('aria-label', label);
  item.append(gauge);
}

function download(name, contents, type) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function transfer({ name, decode = JSON.parse, encode = (data) => JSON.stringify(data, null, 2), type = 'application/json', current, accept }) {
  element('legacy').addEventListener('change', async (event) => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    try {
      if (file.size > 1_000_000) throw new Error('Select a file below 1 MB.');
      accept(decode(await file.text()));
      say('Import complete.');
    } catch (error) { say('Could not import file: ' + error.message); }
    finally { input.value = ''; }
  });
  main.querySelector('[data-action=export]').addEventListener('click', () => {
    try { download(name, encode(current()), type); }
    catch (error) { say(error.message); }
  });
}

function csvRows(source) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted && char === '"' && source[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(cell); cell = ''; }
    else if ((char === '\r' || char === '\n') && !quoted) {
      if (char === '\r' && source[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += char;
  }
  if (quoted) throw new Error('Unclosed CSV quote.');
  if (row.length || cell) rows.push([...row, cell]);
  return rows;
}

function expenseCsv(records) {
  const quote = (val) => {
    let content = String(val);
    if (/^[=+\-@\t\r]/.test(content)) content = "'" + content;
    return '"' + content.replaceAll('"', '""') + '"';
  };
  return 'Date,Category,Amount,Description\r\n' + records.map((entry) =>
    [entry.date, entry.category, (entry.cents / 100).toFixed(2), entry.description].map(quote).join(',')).join('\r\n');
}

function scores(content) {
  const weights = new Map([
    ['great',2],['love',2],['happy',2],['wonderful',2],['excellent',2],['excited',2],['good',1],['calm',1],['grateful',2],['joy',2],['enjoy',1],
    ['bad',-1],['sad',-2],['hate',-2],['awful',-2],['terrible',-2],['angry',-2],['worried',-1],['unhappy',-2],['stress',-1],['upset',-1],
  ]);
  let total = 0;
  let count = 0;
  let negation = 0;
  for (const word of content.toLowerCase().match(/[a-z']+/g) ?? []) {
    if (['not','never',"don't","didn't","isn't"].includes(word)) { negation = 3; continue; }
    if (weights.has(word)) { total += weights.get(word) * (negation ? -1 : 1); count++; }
    negation = Math.max(0, negation - 1);
  }
  return count ? total / (count * 2) : 0;
}

function todo(dated) {
  const render = () => items('records', read([]).sort((a,b) => (a.date ?? '').localeCompare(b.date ?? '')),
    (task) => task.title + (dated ? ' · ' + task.date : '') + ' · ' +
      (task.done ? 'Completed' : dated ? (task.date < today() ? 'Overdue' : 'Upcoming') : 'Pending'), (task) => [
    control(task.done ? 'Reopen' : 'Complete', () => {
      store(read([]).map((item) => item.id === task.id ? { ...item, done: !item.done } : item)); render();
    }),
    control('Remove', () => { store(read([]).filter((item) => item.id !== task.id)); render(); }),
  ]);
  if (dated) forms.main.elements.date.value = today();
  return {
    render,
    main(data) {
      store([...read([]), { id: uid(), title: text(data.title), date: dated ? isoDate(data.date) : '', done: false }]);
      forms.main.elements.title.value = '';
      render();
      return 'Task added.';
    },
  };
}

function contactRecords(student) {
  let editing;
  const render = () => {
    const query = element('search-contacts')?.value.trim().toLowerCase() ?? '';
    const records = read([]).filter((row) => [row.name, row.phone].some((value) => value?.toLowerCase().includes(query)));
    items('records', records,
      (row) => student ? row.id + ' · ' + row.name + ' · Age ' + row.age + ' · Grade ' + row.grade : row.name + ' · ' + row.phone,
      (row) => [
        control('Edit', () => {
          editing = row.id;
          for (const field of student ? ['id','name','age','grade'] : ['name','phone']) forms.main.elements[field].value = row[field];
          forms.main.elements.name.focus();
        }),
        control('Remove', () => {
          if (editing === row.id) { editing = undefined; forms.main.reset(); }
          store(read([]).filter((item) => item.id !== row.id)); render();
        }),
      ]);
  };
  element('search-contacts')?.addEventListener('input', render);
  return {
    render,
    main(data) {
      const name = text(data.name);
      const id = student ? text(data.id) : editing ?? uid();
      const records = read([]);
      if (student && id !== editing && records.some((row) => row.id === id)) throw new Error('Student ID already exists.');
      const row = student ? { id, name, age: Number(data.age), grade: text(data.grade) } : { id, name, phone: text(data.phone) };
      store([...records.filter((item) => item.id !== (editing ?? id)), row]);
      editing = undefined;
      forms.main.reset(); render();
      return 'Record saved.';
    },
  };
}

const quiz = [
  ['What is the capital of France?', ['Paris', 'Rome', 'Madrid'], 0],
  ['Who wrote Hamlet?', ['William Shakespeare', 'Charles Dickens', 'Ernest Hemingway'], 0],
  ['What is the largest mammal?', ['Elephant', 'Blue whale', 'Giraffe'], 1],
];
const yesNo = [
  ['Is 2 + 3 equal to 5?', true], ['Is the Sun a planet?', false], ['Is water H₂O?', true],
  ['Is 10 greater than 20?', false], ['Is Python a programming language?', true], ['Does a triangle have four sides?', false],
  ['Is the sky usually blue during the day?', true], ['Is 5 × 5 equal to 25?', true],
  ['Can humans breathe underwater without equipment?', false], ['Is ice hot?', false],
].map(([question, yes]) => [question, ['Yes','No'], yes ? 0 : 1]);

function makeQuiz(questions) {
  for (const [index, [prompt, options]] of questions.entries()) {
    const set = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = (index + 1) + '. ' + prompt;
    set.append(legend);
    for (const [option, labelText] of options.entries()) {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      Object.assign(radio, { type:'radio', name:'answer' + index, value:String(option), required:true });
      label.append(radio, document.createTextNode(labelText));
      set.append(label);
    }
    element('questions').append(set);
  }
  return {
    main(data) {
      const answers = questions.map(([,options,correct], index) => ({
        correct: Number(data['answer' + index]) === correct, answer: options[correct],
      }));
      const correct = answers.filter((answer) => answer.correct).length;
      const mistakes = answers.flatMap((answer, index) => answer.correct ? [] : [(index + 1) + '. ' + answer.answer]);
      return correct + '/' + questions.length + ' correct · ' + Math.round(correct / questions.length * 100) + '%' +
        (mistakes.length ? '\nReview:\n' + mistakes.join('\n') : '');
    },
  };
}

function grocery() {
  const empty = { products: [], customers: [], sales: [] };
  let editing;
  const render = () => {
    const state = read(empty);
    fillSelect(forms.sale.elements.product, state.products, (row) => row.name + ' (' + row.quantity + ' in stock)');
    fillSelect(forms.sale.elements.customer, state.customers, (row) => row.name);
    items('products', state.products, (row) => row.name + ' · ' + formatMoney(row.price) + ' · ' + row.quantity + ' in stock', (row) => [
      control('Edit product', () => {
        editing = row.id;
        forms.product.elements.name.value = row.name;
        forms.product.elements.price.value = (row.price / 100).toFixed(2);
        forms.product.elements.quantity.value = row.quantity;
        forms.product.elements.name.focus();
      }),
    ]);
    items('customers', state.customers, (row) => row.name + ' · ' + row.email);
    items('sales', state.sales, (row) => row.customer + ' · ' + row.product + ' × ' + row.quantity + ' · ' + formatMoney(row.total));
  };
  return {
    render,
    product(data) {
      const state = read(empty);
      const product = { id:editing ?? uid(), name:text(data.name), price:amount(data.price), quantity:Number(data.quantity) };
      const index = state.products.findIndex((row) => row.id === editing);
      if (index < 0) state.products.push(product);
      else state.products[index] = product;
      store(state); editing = undefined; forms.product.reset(); render();
      return 'Product saved.';
    },
    customer(data) {
      const state = read(empty);
      state.customers.push({ id:uid(), name:text(data.name), email:text(data.email) });
      store(state); forms.customer.reset(); render();
      return 'Customer added.';
    },
    sale(data) {
      const state = read(empty);
      const product = state.products.find((row) => row.id === data.product);
      const customer = state.customers.find((row) => row.id === data.customer);
      const quantity = Number(data.quantity);
      if (!product || !customer) throw new Error('Add a product and a customer first.');
      if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > product.quantity) throw new Error('Insufficient stock or invalid quantity.');
      product.quantity -= quantity;
      state.sales.push({ product:product.name, customer:customer.name, quantity, total:product.price * quantity });
      store(state); render();
      return 'Sale recorded.';
    },
  };
}

function habits() {
  forms.mark.elements.date.value = today();
  const render = () => {
    const rows = read([]);
    fillSelect(forms.mark.elements.habit, rows, (row) => row.name);
    items('records', rows, (row) => row.name + ' · ' + row.dates.length + ' completions', (row, item) => {
      const week = Array.from({ length:7 }, (_, index) => {
        const day = new Date(today() + 'T00:00:00Z');
        day.setUTCDate(day.getUTCDate() - 6 + index);
        return day.toISOString().slice(0,10);
      });
      const line = document.createElement('div');
      line.className = 'habit-week';
      for (const date of week) {
        const cell = document.createElement('span');
        cell.className = row.dates.includes(date) ? 'complete' : '';
        cell.textContent = date.slice(8);
        cell.setAttribute('aria-label', date + (row.dates.includes(date) ? ' complete' : ' missed'));
        line.append(cell);
      }
      item.append(line);
      return [control('Remove', () => { store(read([]).filter((habit) => habit.id !== row.id)); render(); })];
    });
  };
  transfer({
    name:'habits.json',
    current:() => Object.fromEntries(read([]).map((row) => [row.name, Object.fromEntries(row.dates.map((day) => [day,true]))])),
    accept(data) {
      if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error('Expected a habit object.');
      const merged = new Map(read([]).map((row) => [row.name,row]));
      for (const [name, history] of Object.entries(data)) {
        const title = text(name);
        if (!history || Array.isArray(history) || typeof history !== 'object') throw new Error('Invalid habit history.');
        const existing = merged.get(title) ?? { id:uid(), name:title, dates:[] };
        existing.dates = [...new Set([...existing.dates,...Object.entries(history).filter(([,done]) => done === true).map(([date]) => isoDate(date))])];
        merged.set(title,existing);
      }
      store([...merged.values()]); render();
    },
  });
  return {
    render,
    create(data) {
      const rows = read([]);
      const name = text(data.name);
      if (rows.some((row) => row.name.toLowerCase() === name.toLowerCase())) throw new Error('Habit already exists.');
      store([...rows,{ id:uid(), name, dates:[] }]); forms.create.reset(); render();
      return 'Habit added.';
    },
    mark(data) {
      const rows = read([]);
      const habit = rows.find((row) => row.id === data.habit);
      if (!habit) throw new Error('Select a habit.');
      const day = isoDate(data.date);
      if (day > today()) throw new Error('Choose today or a past date.');
      if (!habit.dates.includes(day)) habit.dates.push(day);
      store(rows); render();
      return 'Completion saved.';
    },
  };
}

function hotel() {
  const example = [{room:101,type:'Single',rate:10000},{room:102,type:'Double',rate:15000},{room:103,type:'Suite',rate:25000}];
  const render = () => items('records', read(example), (row) => 'Room ' + row.room + ' · ' + row.type + ' · ' + formatMoney(row.rate) +
    '/night · ' + (row.guest ? row.guest + ' (' + row.in + '–' + row.out + ')' : 'Available'), (row) => row.guest ? [
      control('Check out', () => {
        store(read(example).map((item) => item.room === row.room ? {room:item.room,type:item.type,rate:item.rate} : item));
        render(); say('Guest checked out.');
      }),
    ] : []);
  return {
    render,
    main(data) {
      const rows = read(example);
      const room = rows.find((row) => row.type === data.room && !row.guest);
      if (!room) throw new Error('No matching room is available.');
      const arrival = isoDate(data.in);
      const departure = isoDate(data.out);
      if (departure <= arrival) throw new Error('Check-out date must be after check-in.');
      Object.assign(room, { guest:text(data.name), in:arrival, out:departure });
      store(rows); forms.main.reset(); render();
      return 'Checked into room ' + room.room + '.';
    },
  };
}

function expenses() {
  forms.main.elements.date.value = today();
  const render = () => {
    const rows = read([]);
    const grouped = new Map();
    for (const row of rows) grouped.set(row.category, (grouped.get(row.category) ?? 0) + row.cents);
    const totals = [...grouped].sort((a,b) => b[1] - a[1]);
    items('records', rows, (row) => row.date + ' · ' + row.category + ' · ' + formatMoney(row.cents) +
      (row.description ? '\n' + row.description : ''), (row) => [
      control('Remove', () => { store(read([]).filter((entry) => entry.id !== row.id)); render(); }),
    ]);
    items('totals', totals, ([category, cents]) => category + ' · ' + formatMoney(cents), ([category,cents],item) => {
      meter(item,category,cents,totals[0][1]); return [];
    });
  };
  const record = (date, category, value, description) => {
    const cents = amount(value);
    if (!cents) throw new Error('Enter an expense greater than zero.');
    return { id:uid(), date:isoDate(date), category:text(category), cents, description:String(description ?? '').trim() };
  };
  transfer({ name:'expenses.csv', type:'text/csv', decode:csvRows, encode:expenseCsv, current:() => read([]),
    accept(rows) {
      if (rows.shift()?.join(',').replace(/^\ufeff/, '').toLowerCase() !== 'date,category,amount,description') {
        throw new Error('Expected Date, Category, Amount, and Description columns.');
      }
      const entries = rows.map((row) => {
        if (row.length !== 4) throw new Error('Each row must have four columns.');
        return record(...row);
      });
      store([...read([]), ...entries]); render();
    },
  });
  return {
    render,
    main(data) {
      store([...read([]),record(data.date,data.category,data.amount,data.description)]);
      forms.main.reset(); forms.main.elements.date.value = today(); render();
      return 'Expense added.';
    },
  };
}

function journal() {
  const render = () => {
    const rows = read([]);
    element('average').textContent = rows.length ?
      'Average estimated sentiment: ' + (rows.reduce((sum,row) => sum + row.sentiment,0) / rows.length).toFixed(2) : '';
    items('records', rows, (row) => row.date + ' · Sentiment ' + row.sentiment.toFixed(2) + '\n' + row.content, (row) => [
      control('Remove', () => { store(read([]).filter((entry) => entry.id !== row.id)); render(); }),
    ]);
  };
  transfer({
    name:'journal_entries.json', current:() => read([]).map(({date,content,sentiment}) => ({date,content,sentiment})),
    accept(data) {
      if (!Array.isArray(data)) throw new Error('Expected a list of journal entries.');
      const records = data.map((row) => {
        const date = text(row.date);
        const content = text(row.content);
        const sentiment = typeof row.sentiment === 'number' && Math.abs(row.sentiment) <= 1 ? row.sentiment : scores(content);
        return { id:uid(), date, content, sentiment };
      });
      store([...read([]), ...records]); render();
    },
  });
  return {
    render,
    main(data) {
      const content = text(data.content);
      store([...read([]), { id:uid(), date:new Date().toISOString(), content, sentiment:scores(content) }]);
      forms.main.reset(); render();
      return 'Entry saved in this browser.';
    },
  };
}

function portfolio() {
  const prices = { AAPL:18000, TSLA:25000, GOOGL:15000, AMZN:20000 };
  const render = () => {
    const rows = read([]);
    element('portfolio-total').textContent = 'Total simulated value: ' + formatMoney(rows.reduce((total,row) => total + prices[row.symbol] * row.shares,0));
    items('records',rows,(row) => row.symbol + ' · ' + row.shares + ' shares · ' + formatMoney(prices[row.symbol] * row.shares), (row) => [
      control('Remove position', () => { store(read([]).filter((item) => row.symbol !== item.symbol)); render(); }),
    ]);
  };
  return {
    render,
    main(data) {
      const rows = read([]);
      if (!Object.hasOwn(prices,data.symbol)) throw new Error('Select a company.');
      const position = rows.find((row) => row.symbol === data.symbol);
      if (position) position.shares += Number(data.shares);
      else rows.push({symbol:data.symbol,shares:Number(data.shares)});
      store(rows); render();
      return 'Shares added.';
    },
  };
}

function plant() {
  const initial = (name) => ({id:uid(),name,water:5,sun:5,health:5,growth:0,care:new Date().toISOString()});
  function care(id, type) {
    const rows = read([]);
    const row = rows.find((item) => item.id === id);
    if (!row) return;
    const days = Math.max(0, Math.floor((Date.now() - Date.parse(row.care)) / 86400000));
    row.water = Math.max(0,row.water - days);
    row.sun = Math.max(0,row.sun - days);
    row[type] = Math.min(10,row[type] + 3);
    if (row.water < 3 || row.sun < 3) row.health = Math.max(0,row.health - 1);
    else if (row.water > 7 && row.sun > 7) row.health = Math.min(10,row.health + 1);
    if (row.health > 7) row.growth++;
    row.care = new Date().toISOString();
    store(rows); render();
  }
  const render = () => items('records', read([]), (row) =>
    row.name + ' · Water ' + row.water + '/10 · Sun ' + row.sun + '/10 · Health ' + row.health + '/10 · Growth ' + row.growth,
    (row) => [control('Water', () => care(row.id,'water')), control('Give sunlight', () => care(row.id,'sun'))]);
  transfer({
    name:'plants.json',
    current:() => Object.fromEntries(read([]).map((row) => [row.name,{name:row.name,water_level:row.water,sunlight_level:row.sun,health:row.health,growth:row.growth,last_care_date:row.care}])),
    accept(data) {
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Expected a plant object.');
      const entries = new Map(read([]).map((row) => [row.name,row]));
      for (const [key,row] of Object.entries(data)) {
        const name = text(row.name ?? key);
        const numbers = [row.water_level,row.sunlight_level,row.health,row.growth];
        if (numbers.some((value,index) => !Number.isSafeInteger(value) || value < 0 || (index < 3 && value > 10))) throw new Error('Invalid plant levels.');
        const parsed = new Date(row.last_care_date.replace(' ','T'));
        if (!Number.isFinite(+parsed)) throw new Error('Invalid last care date.');
        entries.set(name,{id:entries.get(name)?.id ?? uid(),name,water:numbers[0],sun:numbers[1],health:numbers[2],growth:numbers[3],care:parsed.toISOString()});
      }
      store([...entries.values()]); render();
    },
  });
  return {
    render,
    main(data) {
      const name = text(data.name);
      const rows = read([]);
      if (rows.some((row) => row.name.toLowerCase() === name.toLowerCase())) throw new Error('Plant already exists.');
      store([...rows,initial(name)]); forms.main.reset(); render();
      return 'Plant added.';
    },
  };
}

function recipes() {
  const library = [
    ['Pancakes',['flour','milk','egg','sugar','baking powder'],'Whisk the batter, pour small rounds into a hot skillet and cook each side until golden.'],
    ['Omelette',['egg','milk','salt','pepper'],'Beat the eggs and milk, season, then cook gently in a skillet and fold.'],
    ['Salad',['lettuce','tomato','cucumber','olive oil','salt'],'Chop the vegetables and toss with olive oil and salt.'],
  ];
  const normalize = (item) => text(item).toLowerCase().replace(/^eggs$/, 'egg');
  const render = () => {
    const available = read([]);
    forms.main.elements.ingredients.value = available.join(', ');
    items('records', library.filter(([, ingredients]) => ingredients.every((item) => available.includes(item))), ([name, ingredients, steps]) => name + '\n' + ingredients.join(', ') + '\n' + steps);
  };
  transfer({
    name:'ingredients.json', current:() => read([]),
    accept(data) {
      if (!Array.isArray(data) || data.some((item) => typeof item !== 'string')) throw new Error('Expected a list of ingredients.');
      store([...new Set(data.map(normalize))]); render();
    },
  });
  return {
    render,
    main(data) {
      const available = [...new Set(data.ingredients.split(/[,\n]/).filter((item) => item.trim()).map(normalize))];
      store(available); render();
      const count = library.filter(([, list]) => list.every((item) => available.includes(item))).length;
      return count ? count + (count === 1 ? ' recipe matches.' : ' recipes match.') : 'No complete recipe matches these ingredients.';
    },
  };
}

function countdown() {
  let remaining = 0;
  let until = 0;
  let timer;
  const update = () => {
    const seconds = Math.ceil((until ? Math.max(0,until - Date.now()) : remaining) / 1000);
    element('timer').textContent = String(Math.floor(seconds / 60)).padStart(2,'0') + ':' + String(seconds % 60).padStart(2,'0');
    if (until && !seconds) {
      until = 0; remaining = 0; clearInterval(timer); say('Time is up!');
    }
  };
  main.querySelector('[data-action=pause]').addEventListener('click', () => {
    if (!until) return;
    remaining = Math.max(0,until - Date.now()); until = 0; clearInterval(timer); update();
    say('Paused. Start to resume.');
  });
  main.querySelector('[data-action=reset]').addEventListener('click', () => {
    until = 0; remaining = 0; clearInterval(timer); update(); say('Timer reset.');
  });
  forms.main.elements.seconds.addEventListener('input', () => {
    clearInterval(timer); until = 0; remaining = 0; update(); say('');
  });
  return {
    main(data) {
      if (until) return 'Countdown already running.';
      remaining ||= Number(data.seconds) * 1000;
      if (!remaining) return 'Time is up!';
      until = Date.now() + remaining;
      clearInterval(timer);
      timer = setInterval(update,100);
      update();
      return 'Counting down.';
    },
  };
}

async function getJson(url) {
  const response = await fetch(url,{ signal:AbortSignal.timeout(8000), cache:'no-store' });
  if (!response.ok) throw new Error('The provider returned HTTP ' + response.status + '. Try again later.');
  return response.json();
}

function markets(usdt) {
  return {
    async main() {
      say('Fetching the latest quote…');
      const data = usdt
        ? await getJson('https://api.kraken.com/0/public/Ticker?pair=XBTUSDT')
        : await getJson('https://api.coinbase.com/v2/prices/BTC-USD/spot');
      const value = Number(usdt ? Object.values(data.result ?? {})[0]?.c?.[0] : data.data?.amount);
      if (!Number.isFinite(value) || value <= 0) throw new Error('The provider did not return a usable quote.');
      return (usdt ? 'BTC/USDT: ' + value.toLocaleString('en-US',{maximumFractionDigits:4}) + ' USDT' : 'BTC/USD: ' + money.format(value)) +
        '\nSource: ' + (usdt ? 'Kraken' : 'Coinbase') + ' · Retrieved ' + new Date().toLocaleString();
    },
  };
}

function dns() {
  return {
    async main(data) {
      const input = text(data.hostname);
      let url;
      try { url = new URL(input.includes('://') ? input : 'https://' + input); }
      catch { throw new Error('Enter a valid web address or hostname.'); }
      const name = url.hostname.replace(/\.$/,'');
      if (!['http:','https:'].includes(url.protocol) || url.username || url.password ||
          !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(name)) {
        throw new Error('Enter a public web hostname.');
      }
      say('Querying public DNS…');
      const answers = await Promise.allSettled(['A','AAAA'].map((type) =>
        getJson('https://dns.google/resolve?' + new URLSearchParams({ name, type }))));
      const responses = answers.filter((answer) => answer.status === 'fulfilled').map((answer) => answer.value);
      if (!responses.length) throw new Error('Public DNS is temporarily unavailable.');
      if (responses.every((response) => response.Status !== 0)) throw new Error('No public DNS answer for ' + name + '.');
      const records = responses.flatMap((response) => response.Answer ?? []).filter(({type}) => type === 1 || type === 28);
      const addresses = [...new Set(records.map(({data}) => data))];
      return 'Hostname: ' + name + '\n' + (addresses.length ? addresses.join('\n') : 'No IPv4 or IPv6 address records found.') +
        (responses.length < 2 ? '\nOne record type could not be checked.' : '');
    },
  };
}

const setups = {
  countdown, grocery, habits, hotel, expenses, journal, portfolio, plant, recipes, dns,
  contacts:() => contactRecords(false), students:() => contactRecords(true),
  todo:() => todo(false), scheduler:() => todo(true),
  quiz:() => makeQuiz(quiz), 'quiz-yes':() => makeQuiz(yesNo),
  'btc-usd':() => markets(false), 'btc-usdt':() => markets(true),
  async vault() {
    const { createVault } = await import('./phase-three-special.js');
    return createVault({main,forms,read,store,say,items,control,uid,text});
  },
  async cnn() {
    const { createCnn } = await import('./phase-three-special.js');
    return createCnn({main,say});
  },
};

try {
  const handlers = await setups[project]();
  handlers.render?.();
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey) {
      try { handlers.render?.(); }
      catch (error) { say(error.message); }
    }
  });
  for (const [name, form] of Object.entries(forms)) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submit = form.querySelector('button:not([type])');
      submit.disabled = true;
      try {
        const message = await handlers[name](Object.fromEntries(new FormData(form)));
        if (message !== undefined) say(message);
      } catch (error) { say(error.message || 'Could not complete the operation.'); }
      finally { submit.disabled = false; }
    });
    form.querySelector('button:not([type])').disabled = false;
  }
} catch (error) {
  say('Could not initialize: ' + error.message);
}
