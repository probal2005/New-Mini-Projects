const tool = document.querySelector('[data-tool]').dataset.tool;
const form = document.querySelector('form');
const output = document.querySelector('output');
const raw = (key) => form.elements.namedItem(key).value;
const value = (key) => raw(key).trim();
const report = (text) => { output.textContent = text; };
const format = new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 });
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const count = (key) => form.elements.namedItem(key).valueAsNumber;
const button = (key) => document.querySelector('[data-command="' + key + '"]');

function list() {
  const tokens = value('numbers').split(/[\s,]+/);
  if (tokens.length > 200 || tokens.some((token) => !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(token) || Math.abs(Number(token)) > 1e100)) {
    throw new Error('Enter up to 200 finite decimal numbers (magnitude ≤ 1e100).');
  }
  return tokens.map(Number);
}

function average(values) {
  return values.reduce((sum, n) => sum + n / values.length, 0);
}

const wordDigits = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const morseLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,?';
const morseCodes = '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.. ----- .---- ..--- ...-- ....- ..... -.... --... ---.. ----. .-.-.- --..-- ..--..'.split(' ');
const toMorse = new Map([...morseLetters].map((character, index) => [character, morseCodes[index]]));
const fromMorse = new Map(morseCodes.map((code, index) => [code, morseLetters[index]]));
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+?';

function randomIndex(limit) {
  const cutoff = Math.floor(0x100000000 / limit) * limit;
  const buffer = new Uint32Array(1);
  do { crypto.getRandomValues(buffer); } while (buffer[0] >= cutoff);
  return buffer[0] % limit;
}

function sorting(values, method) {
  let comparisons = 0;
  const greater = (a, b) => { comparisons++; return a > b; };
  const swap = (a, b) => { [values[a], values[b]] = [values[b], values[a]]; };
  if (method === 'bubble') {
    for (let end = values.length - 1; end > 0; end--) {
      let changed = false;
      for (let j = 0; j < end; j++) {
        if (greater(values[j], values[j + 1])) { swap(j, j + 1); changed = true; }
      }
      if (!changed) break;
    }
  } else if (method === 'insertion') {
    for (let i = 1; i < values.length; i++) {
      const item = values[i];
      let j = i;
      while (j > 0 && greater(values[j - 1], item)) { values[j] = values[j - 1]; j--; }
      values[j] = item;
    }
  } else {
    for (let i = 0; i < values.length - 1; i++) {
      let smallest = i;
      for (let j = i + 1; j < values.length; j++) if (greater(values[smallest], values[j])) smallest = j;
      if (smallest !== i) swap(i, smallest);
    }
  }
  return values.join(', ') + '\nComparisons: ' + comparisons;
}

let balance = 100000;
const donorRecords = [];
const inventory = new Map([['A+',10],['A-',5],['B+',8],['B-',3],['O+',15],['O-',2],['AB+',6],['AB-',1]]);

function showInventory() {
  const listItems = (records) => records.map((record) => {
    const item = document.createElement('li');
    item.textContent = record;
    return item;
  });
  document.querySelector('#inventory').replaceChildren(...listItems([...inventory].map(([group, units]) => group + ' · ' + units + ' units')));
  document.querySelector('#donors').replaceChildren(...listItems(donorRecords));
}

const storyTemplates = [
  [['Adjective', 'Job', 'Animal'], ([a,b,c]) => 'At a ' + a + ' space station, a ' + b + ' hired a ' + c + ' to navigate to breakfast.'],
  [['Name', 'Object', 'Place'], ([a,b,c]) => a + ' brought a ' + b + ' to school and accidentally opened a door to ' + c + '.'],
  [['Food', 'Sound', 'Profession'], ([a,b,c]) => 'At midnight the ' + a + ' made a ' + b + ' sound, so we called a ' + c + '.'],
  [['Place', 'Activity', 'Adjective'], ([a,b,c]) => 'We spent a week in ' + a + ', ' + b + ' on the beach. By Friday even the clouds looked ' + c + '.'],
  [['Creature', 'Object', 'Verb'], ([a,b,c]) => 'In the forest, a ' + a + ' found a ' + b + ' that could ' + c + ' whenever it rained.'],
  [['Profession', 'Place', 'Object'], ([a,b,c]) => 'I dreamed I worked as a ' + a + ' in ' + b + ', where everybody carried a ' + c + ' to meetings.'],
  [['Color', 'Animal', 'Verb'], ([a,b,c]) => 'Our teacher turned into a ' + a + ' ' + b + ' and taught the class how to ' + c + '.'],
  [['Noun', 'Action ending in -ing', 'Sound'], ([a,b,c]) => 'The cars of tomorrow run on ' + a + ', go ' + b + ' through town, and say “' + c + '” at every stop.'],
  [['Animal', 'Verb', 'Game'], ([a,b,c]) => 'My pet ' + a + ' learned to ' + b + ' and immediately challenged the neighbors to ' + c + '.'],
  [['Name', 'Place', 'Adjective'], ([a,b,c]) => 'An alien named ' + a + ' landed in ' + b + ' and asked for the most ' + c + ' taco on Earth.'],
];

function displayStoryFields() {
  const [labels] = storyTemplates[Number(value('story'))];
  document.querySelector('#story-fields').replaceChildren(...labels.map((title, index) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    label.textContent = title;
    input.name = 'word' + index;
    input.required = true;
    input.maxLength = 100;
    label.append(input);
    return label;
  }));
  report('');
}

const svgNamespace = 'http://www.w3.org/2000/svg';
function svgNode(type, attributes, text) {
  const node = document.createElementNS(svgNamespace, type);
  for (const [key, val] of Object.entries(attributes)) node.setAttribute(key, val);
  if (text) node.textContent = text;
  return node;
}

function plot() {
  const lines = value('data').split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length || lines.length > 3000) throw new Error('Enter 1–3,000 points, one X,Y pair per line.');
  const points = lines.map((line, index) => {
    const pair = line.split(',');
    if (pair.length !== 2 || pair.some((part) => !part.trim() || !Number.isFinite(Number(part)) || Math.abs(Number(part)) > 1e15)) {
      throw new Error('Invalid X,Y pair on line ' + (index + 1) + '.');
    }
    return pair.map(Number);
  });
  const bounds = (axis) => {
    const values = points.map((point) => point[axis]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    return min === max ? [min - 1, max + 1] : [min, max];
  };
  const [xmin, xmax] = bounds(0);
  const [ymin, ymax] = bounds(1);
  const xy = points.map(([x, y]) => [
    70 + (x - xmin) * 570 / (xmax - xmin), 280 - (y - ymin) * 260 / (ymax - ymin),
  ]);
  const axes = svgNode('path', { d: 'M70 20V280H640', fill: 'none', stroke: '#95a2b1' });
  const line = svgNode('polyline', { points: xy.join(' '), fill: 'none', stroke: '#b3f2e2', 'stroke-width': 3 });
  const marker = svgNode('circle', { cx: xy[0][0], cy: xy[0][1], r: 4, fill: '#b3f2e2' });
  document.querySelector('#plot').replaceChildren(axes, line, marker,
    svgNode('text', { x: 70, y: 305 }, format.format(xmin)),
    svgNode('text', { x: 640, y: 305, 'text-anchor': 'end' }, format.format(xmax)),
    svgNode('text', { x: 64, y: 20, 'text-anchor': 'end' }, format.format(ymax)),
    svgNode('text', { x: 64, y: 280, 'text-anchor': 'end' }, format.format(ymin)));
  return 'Plotted ' + points.length + (points.length === 1 ? ' point.' : ' points.');
}

let sound;
let alarmTimer;
let targetTime;
async function playSound() {
  sound ??= new AudioContext();
  await sound.resume();
  const start = sound.currentTime;
  for (const [index, frequency] of [523, 659, 784].entries()) {
    const oscillator = sound.createOscillator();
    const gain = sound.createGain();
    const onset = start + index * 0.16;
    oscillator.frequency.value = frequency;
    oscillator.connect(gain).connect(sound.destination);
    gain.gain.setValueAtTime(0.001, onset);
    gain.gain.exponentialRampToValueAtTime(0.2, onset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, onset + 0.24);
    oscillator.start(onset);
    oscillator.stop(onset + 0.25);
  }
}

function tickAlarm() {
  if (Date.now() >= targetTime) {
    clearInterval(alarmTimer);
    report('Time to wake up!');
    if (tool === 'alarm-sound') playSound().catch(() => report('Time to wake up! Browser blocked the sound.'));
  }
}

const actions = {
  stories() {
    const [labels, render] = storyTemplates[Number(value('story'))];
    const words = labels.map((_, i) => value('word' + i));
    if (words.some((word) => !word)) throw new Error('Fill in every story prompt.');
    return render(words);
  },
  statistics() {
    const numbers = list().sort((a, b) => a - b);
    const center = average(numbers);
    const middle = Math.floor(numbers.length / 2);
    const median = numbers.length % 2 ? numbers[middle] : average(numbers.slice(middle - 1, middle + 1));
    const frequencies = new Map();
    for (const n of numbers) frequencies.set(n, (frequencies.get(n) ?? 0) + 1);
    const highest = Math.max(...frequencies.values());
    const modes = [...frequencies].filter(([, frequency]) => frequency === highest).map(([n]) => format.format(n));
    const variance = numbers.reduce((sum, n) => sum + (n - center) ** 2, 0) / (numbers.length - 1);
    const deviation = numbers.length > 1 ? format.format(Math.sqrt(variance)) : 'needs at least two numbers';
    return 'Count: ' + numbers.length + '\nMean: ' + format.format(center) + '\nMedian: ' + format.format(median) +
      '\nMode: ' + modes.join(', ') + '\nSample standard deviation: ' + deviation;
  },
  morse() {
    const encode = value('direction') === 'encode';
    const tokens = encode ? [...value('message').toUpperCase().replace(/\s+/g, ' ')] : value('message').split(/\s+/);
    const table = encode ? toMorse : fromMorse;
    const gap = encode ? ' ' : '/';
    if (!tokens.length || tokens.some((token) => token !== gap && !table.has(token))) throw new Error('Message contains an unsupported symbol.');
    return tokens.map((token) => token === gap ? (encode ? '/' : ' ') : table.get(token)).join(encode ? ' ' : '');
  },
  'digit-words'() {
    const digits = value('digits');
    if (!/^[+-]?\d+$/.test(digits)) throw new Error('Enter a whole number.');
    return [...digits].map((digit) => digit === '-' ? 'Minus' : digit === '+' ? 'Plus' : wordDigits[Number(digit)]).join(' ');
  },
  strength() {
    const password = raw('password');
    const rules = [
      [password.length >= 8, 'Use at least 8 characters.'], [/[A-Z]/.test(password), 'Add an uppercase letter.'],
      [/[a-z]/.test(password), 'Add a lowercase letter.'], [/\d/.test(password), 'Add a digit.'],
      [/[^\p{L}\p{N}\s]/u.test(password), 'Add punctuation or a symbol.'],
    ];
    const missing = rules.filter(([passed]) => !passed).map(([, tip]) => tip);
    return 'Rule score: ' + (5 - missing.length) + '/5 · ' +
      ['Very strong', 'Strong', 'Medium', 'Weak', 'Very weak', 'Very weak'][missing.length] +
      (missing.length ? '\n' + missing.join('\n') : '');
  },
  power() {
    const base = value('base');
    const exponent = count('exponent');
    if (!/^[+-]?\d+$/.test(base)) throw new Error('Enter a whole-number base.');
    const result = BigInt(base) ** BigInt(Math.abs(exponent));
    if (exponent < 0 && result === 0n) throw new Error('Zero cannot have a negative exponent.');
    return exponent >= 0 || result === 1n || result === -1n ? String(result) :
      (result < 0n ? '-1 / ' + -result : '1 / ' + result);
  },
  plot,
  async qr() {
    const data = value('data');
    if (!data || !value('filename')) throw new Error('Enter QR content and a filename.');
    const { qrMatrix } = await import('./phase-one-dependencies.js');
    const matrix = qrMatrix(data);
    const canvas = document.querySelector('canvas');
    const cell = 5;
    canvas.width = canvas.height = (matrix.length + 8) * cell;
    const context = canvas.getContext('2d');
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'black';
    matrix.forEach((row, y) => row.forEach((on, x) => {
      if (on) context.fillRect((x + 4) * cell, (y + 4) * cell, cell, cell);
    }));
    canvas.hidden = false;
    button('save-qr').hidden = false;
    return 'QR code ready.';
  },
  'password-fixed'() {
    const pool = [...alphabet];
    return Array.from({ length: 16 }, () => pool.splice(randomIndex(pool.length), 1)[0]).join('');
  },
  'password-length'() {
    return Array.from({ length: count('length') }, () => alphabet[randomIndex(alphabet.length)]).join('');
  },
  sorting() { return sorting(list(), value('algorithm')); },
  minmax() {
    const numbers = list();
    return 'Minimum: ' + format.format(Math.min(...numbers)) + '\nMaximum: ' + format.format(Math.max(...numbers)) +
      '\nMean: ' + format.format(average(numbers));
  },
  vowels() { return raw('message').replace(/[aeiou]/gi, () => raw('replacement')); },
  luhn() {
    const digits = value('digits').replace(/[ -]/g, '');
    if (!/^\d{13,19}$/.test(digits) || /^0+$/.test(digits)) throw new Error('Use 13–19 digits from a sample number.');
    const network = /^4/.test(digits) ? 'Visa' : /^(3[47])/.test(digits) ? 'American Express' :
      /^(5[1-5])/.test(digits) || (+digits.slice(0, 4) >= 2221 && +digits.slice(0, 4) <= 2720) ? 'Mastercard' : 'Unknown network';
    const sum = [...digits].reverse().reduce((total, digit, index) => {
      const n = Number(digit) * (index % 2 + 1);
      return total + (n > 9 ? n - 9 : n);
    }, 0);
    return 'Prefix: ' + network + '\nLength: ' + digits.length + '\nCheck digit: ' + digits.at(-1) +
      '\nLuhn checksum: ' + (sum % 10 ? 'Fail' : 'Pass');
  },
  async alarm() {
    if (tool === 'alarm-sound') {
      sound ??= new AudioContext();
      await sound.resume();
    }
    const [hours, minutes, seconds = 0] = value('time').split(':').map(Number);
    const now = new Date();
    const next = new Date(now);
    next.setHours(hours, minutes, seconds, 0);
    const currentMinute = tool === 'alarm' && hours === now.getHours() && minutes === now.getMinutes();
    if (next < now && !currentMinute) next.setDate(next.getDate() + 1);
    targetTime = +next;
    clearInterval(alarmTimer);
    alarmTimer = setInterval(tickAlarm, 250);
    return 'Alarm set for ' + next.toLocaleString() + '.';
  },
  atm() {
    const action = value('action');
    if (action !== 'balance') {
      const cents = Math.round(count('amount') * 100);
      if (!form.elements.amount.checkValidity() || !Number.isSafeInteger(cents) || cents <= 0) throw new Error('Enter a positive amount with up to two decimal places.');
      if (action === 'withdraw' && cents > balance) throw new Error('Insufficient funds.');
      balance += action === 'deposit' ? cents : -cents;
    }
    return 'Balance: ' + currency.format(balance / 100);
  },
  blood() {
    const name = value('name');
    const contact = value('contact');
    const group = value('group');
    if (!name || !contact) throw new Error('Enter a fictional name and contact.');
    donorRecords.push([name, group, count('age') + ' years', contact].join(' · '));
    inventory.set(group, inventory.get(group) + 1);
    showInventory();
    form.reset();
    return 'Fictional donor added.';
  },
};
actions['qr-quick'] = actions.qr;
actions['alarm-sound'] = actions.alarm;

if (tool === 'stories') {
  form.elements.story.addEventListener('change', displayStoryFields);
  button('random-story').addEventListener('click', () => {
    form.elements.story.value = String((Number(value('story')) + 1 + randomIndex(storyTemplates.length - 1)) % storyTemplates.length);
    displayStoryFields();
  });
  displayStoryFields();
}
if (tool === 'blood') showInventory();

if (tool === 'alarm' || tool === 'alarm-sound') {
  button('cancel').addEventListener('click', () => { clearInterval(alarmTimer); report('Alarm canceled.'); });
  button('sound')?.addEventListener('click', () => playSound().catch(() => report('Sound is unavailable in this browser.')));
}

if (tool === 'qr' || tool === 'qr-quick') {
  document.querySelector('[data-command="save-qr"]').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = value('filename').replace(/\.png$/i, '').replace(/[^\p{L}\p{N}_. -]/gu, '_') + '.png';
    link.href = document.querySelector('canvas').toDataURL('image/png');
    link.click();
  });
}

if (tool === 'rps') {
  const moves = ['rock', 'paper', 'scissors'];
  const score = [0, 0, 0];
  moves.forEach((move, index) => button(move).addEventListener('click', () => {
    const opponent = randomIndex(moves.length);
    const outcome = (index - opponent + moves.length) % moves.length;
    score[outcome]++;
    report('You: ' + move + ' · Computer: ' + moves[opponent] + '\n' + ['Tie!', 'You win!', 'Computer wins.'][outcome] +
      '\nWins: ' + score[1] + ' · Losses: ' + score[2] + ' · Ties: ' + score[0]);
  }));
  button('reset-score').addEventListener('click', () => { score.fill(0); report('Score reset.'); });
}

if (tool === 'plot') {
  const field = form.elements.data;
  const watch = button('watch');
  let refresh;
  function renderPlot() {
    try { report(plot()); }
    catch (error) { document.querySelector('#plot').replaceChildren(); report(error.message); }
  }
  async function readFile(file) {
    if (file.size > 120000) throw new Error('Choose a file no larger than 120 KB.');
    field.value = await file.text();
    renderPlot();
  }
  field.addEventListener('input', renderPlot);
  document.querySelector('#data-file').addEventListener('change', async (event) => {
    clearInterval(refresh);
    refresh = undefined;
    watch.textContent = 'Watch local file';
    try { if (event.target.files.length) await readFile(event.target.files[0]); }
    catch (error) { report(error.message); }
  });
  if (typeof window.showOpenFilePicker === 'function') {
    watch.hidden = false;
    watch.addEventListener('click', async () => {
      if (refresh !== undefined) {
        clearInterval(refresh);
        refresh = undefined;
        watch.textContent = 'Watch local file';
        return;
      }
      try {
        const [handle] = await window.showOpenFilePicker();
        const refreshFile = async () => {
          try { await readFile(await handle.getFile()); }
          catch (error) { report(error.message); }
        };
        await refreshFile();
        refresh = setInterval(refreshFile, 1000);
        watch.textContent = 'Stop watching';
      } catch (error) { if (error.name !== 'AbortError') report(error.message); }
    });
  }
  renderPlot();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!actions[tool]) return;
  const submit = form.querySelector('button:not([type])');
  if (submit) submit.disabled = true;
  try { report(await actions[tool]()); }
  catch (error) { report(error.message || 'Could not complete the operation.'); }
  finally { if (submit) submit.disabled = false; }
});
