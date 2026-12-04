const project = document.querySelector('[data-project]').dataset.project;
const form = document.querySelector('form');
const output = document.querySelector('output');
const field = (name) => form.elements.namedItem(name);
const value = (name) => field(name).value.trim();
const number = (name) => field(name).valueAsNumber;
const formatted = new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 });
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const show = (text) => { output.textContent = text; };

function download(blob, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function range() {
  const start = number('start');
  const end = number('end');
  if (end < start || end - start > 10000) {
    throw new Error('Choose an inclusive range from 1 to 10,001 integers.');
  }
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

function firstDivisor(n) {
  if (n > 2 && n % 2 === 0) return 2;
  for (let candidate = 3; candidate * candidate <= n; candidate += 2) {
    if (n % candidate === 0) return candidate;
  }
  return null;
}

function arithmetic(a, operator, b) {
  if (operator === '/' && b === 0) throw new Error('Cannot divide by zero.');
  const result = { '+': () => a + b, '-': () => a - b, '*': () => a * b, '/': () => a / b }[operator]();
  if (!Number.isFinite(result)) throw new Error('Result is out of range.');
  return result;
}

function expressionResult(expression) {
  const cleaned = expression.replace(/\s+/g, '');
  const tokens = cleaned.match(/\d+(?:\.\d*)?|\.\d+|[()+*/-]/g) ?? [];
  if (tokens.join('') !== cleaned || !tokens.length) throw new Error('Enter a valid arithmetic expression.');
  let cursor = 0;
  function factor() {
    const token = tokens[cursor++];
    if (token === '+' || token === '-') return (token === '-' ? -1 : 1) * factor();
    if (token === '(') {
      const result = sum();
      if (tokens[cursor++] === ')') return result;
    } else if (token !== undefined && /^\d|^\./.test(token)) {
      return Number(token);
    }
    throw new Error('Enter a valid arithmetic expression.');
  }
  function product() {
    let result = factor();
    while (tokens[cursor] === '*' || tokens[cursor] === '/') result = arithmetic(result, tokens[cursor++], factor());
    return result;
  }
  function sum() {
    let result = product();
    while (tokens[cursor] === '+' || tokens[cursor] === '-') result = arithmetic(result, tokens[cursor++], product());
    return result;
  }
  const result = sum();
  if (cursor !== tokens.length || !Number.isFinite(result)) throw new Error('Enter a valid arithmetic expression.');
  return result;
}

class Car {
  constructor(make, model, year, speed) {
    Object.assign(this, { make, model, year, speed });
  }
  honk() { return 'Beep beep!'; }
  accelerate(amount) { this.speed += amount; }
}

const replies = {
  hello: 'Hello! What would you like to know?',
  'how are you': 'Ready to help!',
  'your name': 'I am the Mini Projects Chatbot.',
  'good morning': 'Good morning! What are you working on?',
  'good night': 'Good night and rest well.',
  'jai jinendra': 'Jai Jinendra!',
  namaste: 'Namaste!',
  'motivate me': 'Pick one small step you can finish today.',
  'study tip': 'After studying, close your notes and recall the main ideas.',
  quote: 'A little practice every day goes a long way.',
  'thank you': 'Happy to help.',
  help: 'Try time, date, hello, study tip, quote, or bye.',
  bye: 'Goodbye! Send another message whenever you want to restart.',
};

const headlines = {
  space: [['Moon gardeners', 'Orbital chefs'], ['discover', 'hold a parade for'], ['a singing comet', 'a runaway satellite']],
  politics: [['The town council', 'A fictional mayor'], ['votes to protect', 'proposes a holiday for'], ['the last umbrella', 'an unusually patient pigeon']],
  sports: [['A rookie team', 'Two rival mascots'], ['challenge', 'train with'], ['roller-skating referees', 'a team of penguins']],
  tech: [['Robot librarians', 'A tiny startup'], ['build', 'unveil'], ['a keyboard that naps', 'a dishwasher for spreadsheets']],
  myths: [['An absent-minded ghost', 'Three forest sprites'], ['open a cafe for', 'deliver letters to'], ['homesick dragons', 'disguised unicorns']],
};

const previewColors = {
  black: '#15171a', red: '#ff697d', green: '#70e0ad', yellow: '#ffd96a',
  blue: '#84aaff', magenta: '#e69cf8', cyan: '#7be8ef', white: '#f5f6fb',
};

const actions = {
  chat() {
    const message = value('message').toLowerCase();
    if (message === 'time') return new Date().toLocaleTimeString();
    if (message === 'date') return new Date().toLocaleDateString();
    return Object.hasOwn(replies, message) ? replies[message] : 'I did not recognize that. Try help.';
  },
  prime() {
    if (value('mode') === 'range') {
      const primes = range().filter((n) => n >= 2 && firstDivisor(n) === null);
      return primes.join(', ') || 'No prime numbers in this range.';
    }
    const n = number('start');
    if (n < 2) return n + ' is not prime.';
    const factor = firstDivisor(n);
    return factor ? n + ' = ' + factor + ' × ' + n / factor : n + ' is prime.';
  },
  'bmi-metric'() {
    const bmi = number('weight') / number('height') ** 2;
    const category = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy weight' : bmi < 30 ? 'Overweight' : 'Obesity';
    return 'BMI: ' + bmi.toFixed(2) + '\nAdult category: ' + category;
  },
  calc() { return String(expressionResult(value('expression'))); },
  caesar() {
    const shift = number('shift') * (value('direction') === 'decode' ? -1 : 1);
    return field('message').value.replace(/[A-Za-z]/g, (letter) => {
      const code = letter.charCodeAt(0);
      const start = code < 91 ? 65 : 97;
      return String.fromCharCode(start + ((code - start + shift) % 26 + 26) % 26);
    });
  },
  car() {
    const car = new Car(value('make'), value('model'), number('year'), number('speed'));
    car.accelerate(number('increase'));
    return car.year + ' ' + car.make + ' ' + car.model + '\n' + car.honk() + '\nSpeed: ' + formatted.format(car.speed);
  },
  color() {
    output.style.color = previewColors[value('fg')];
    output.style.backgroundColor = previewColors[value('bg')];
    output.style.opacity = value('intensity') === 'dim' ? '0.65' : '1';
    output.style.fontWeight = value('intensity') === 'bright' ? '750' : '400';
    return value('message');
  },
  headline() { return 'Fictional headline\n' + headlines[value('genre')].map(pick).join(' ') + '.'; },
  factorial() {
    const end = BigInt(number('n'));
    let product = 1n;
    for (let i = 2n; i <= end; i++) product *= i;
    return end + '! = ' + product;
  },
  fibonacci() {
    let current = 0n;
    let next = 1n;
    const terms = Array.from({ length: number('n') }, () => {
      const term = current;
      [current, next] = [next, current + next];
      return term;
    });
    return terms.join(', ');
  },
  parity() {
    const mode = value('mode');
    const n = number('start');
    if (mode === 'single') return n + ' is ' + (n % 2 === 0 ? 'even.' : 'odd.');
    const numbers = range().filter((item) => (item % 2 === 0) === (mode === 'even'));
    return numbers.join(', ') || 'No ' + mode + ' numbers in this range.';
  },
  'basic-calc'() { return String(arithmetic(number('a'), value('operation'), number('b'))); },
  distance() {
    const miles = value('unit') === 'mi';
    return formatted.format(miles ? number('n') * 1.609344 : number('n') / 1.609344) + (miles ? ' km' : ' mi');
  },
  quantity() {
    const count = number('n');
    return formatted.format(count / 12) + ' dozen\n' + formatted.format(count / 20) + ' score';
  },
  temperature() {
    const n = number('n');
    const celsius = { C: n, F: (n - 32) * 5 / 9, K: n - 273.15, R: n * 5 / 4 }[value('unit')];
    if (celsius < -273.150000001) throw new Error('Temperature must be at or above absolute zero.');
    return [[celsius, '°C'], [celsius * 9 / 5 + 32, '°F'], [Math.max(0, celsius + 273.15), 'K'], [celsius * 4 / 5, '°Ré']]
      .map(([result, unit]) => formatted.format(result) + ' ' + unit).join('\n');
  },
  mad() {
    return 'One ' + value('adjective') + ' morning, ' + value('person') +
      ' invited the neighborhood ' + value('plural') + ' to breakfast. Everyone brought a gift, but the favorite was a ' +
      value('noun') + ' wrapped in yesterday’s newspaper.';
  },
  async bitcoin() {
    const { wallet } = await import('./phase-one-dependencies.js');
    return await wallet(value('network') === 'test');
  },
  async sheet() {
    const { workbook } = await import('./phase-one-dependencies.js');
    download(workbook(field('table').value), 'example.xlsx');
    return 'Workbook downloaded.';
  },
  async fernet() {
    const { encrypt, decrypt, makeKey } = await import('./fernet.js');
    const encrypting = value('operation') === 'encrypt';
    if (encrypting && field('message').value.length > 16000) throw new Error('Plaintext is limited to 16,000 characters.');
    if (encrypting && !value('key')) field('key').value = makeKey();
    return encrypting ? encrypt(value('key'), field('message').value) : decrypt(value('key'), value('message'));
  },
};

if (project === 'calc') {
  form.querySelector('.keypad').addEventListener('click', (event) => {
    const key = event.target.closest('[data-key]')?.dataset.key;
    if (!key) return;
    const input = field('expression');
    if (key === 'Clear') { input.value = ''; show(''); }
    else if (key === '⌫') input.value = input.value.slice(0, -1);
    else if (input.value.length < input.maxLength) input.value += key;
  });
}

if (project === 'prime' || project === 'parity') {
  const update = () => {
    const single = value('mode') === 'single';
    field('end').disabled = single;
    field('end').closest('label').hidden = single;
  };
  field('mode').addEventListener('change', update);
  update();
}

if (project === 'fernet') {
  document.querySelector('#new-key').addEventListener('click', async () => {
    try {
      const { makeKey } = await import('./fernet.js');
      field('key').value = makeKey();
      show('Key generated.');
    } catch (error) { show(error.message); }
  });
}

if (project === 'board') {
  const board = document.querySelector('#board');
  const context = board.getContext('2d');
  let active = null;
  let previous;
  const point = (event) => {
    const rect = board.getBoundingClientRect();
    return [(event.clientX - rect.left) * board.width / rect.width, (event.clientY - rect.top) * board.height / rect.height];
  };
  const draw = (event) => {
    const next = point(event);
    const size = Number(value('size'));
    context.strokeStyle = value('brush');
    context.fillStyle = value('brush');
    context.lineWidth = size;
    context.lineCap = 'round';
    context.beginPath();
    if (previous) {
      context.moveTo(...previous);
      context.lineTo(...next);
      context.stroke();
    } else {
      context.arc(...next, size / 2, 0, Math.PI * 2);
      context.fill();
    }
    previous = next;
  };
  const clear = () => {
    context.fillStyle = 'white';
    context.fillRect(0, 0, board.width, board.height);
  };
  clear();
  board.addEventListener('pointerdown', (event) => {
    if (active !== null || event.button !== 0) return;
    active = event.pointerId;
    previous = null;
    board.setPointerCapture(active);
    draw(event);
  });
  board.addEventListener('pointermove', (event) => {
    if (event.pointerId === active) draw(event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    board.addEventListener(type, (event) => { if (event.pointerId === active) active = null; });
  }
  document.querySelector('#clear-board').addEventListener('click', clear);
  document.querySelector('#save-board').addEventListener('click', () => board.toBlob((blob) => {
    if (blob) download(blob, 'whiteboard.png');
  }));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const action = actions[project];
  if (!action) return;
  const button = form.querySelector('button:not([type])');
  button.disabled = true;
  try {
    show(await action());
  } catch (error) {
    show(error.message);
  } finally {
    button.disabled = false;
  }
});
