const tool = document.querySelector('[data-tool]')?.dataset.tool;
const form = document.querySelector('form');
const output = document.querySelector('output');
const value = (id) => document.getElementById(id).value;
const number = (id) => document.getElementById(id).valueAsNumber;
const format = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

const calculators = {
  bmi() {
    const metric = value('units') === 'metric';
    const kilograms = number('weight') * (metric ? 1 : 0.45359237);
    const meters = number('height') * (metric ? 0.01 : 0.0254);
    const bmi = kilograms / meters ** 2;
    const categories = [
      [18.5, 'Underweight'],
      [25, 'Healthy weight'],
      [30, 'Overweight'],
      [35, 'Obesity class 1'],
      [40, 'Obesity class 2'],
      [Infinity, 'Obesity class 3'],
    ];
    const category = categories.find(([limit]) => bmi < limit)?.[1] ?? 'Out of range';
    return `BMI: ${format.format(bmi)}\nAdult category: ${category}`;
  },
  binary() {
    const binary = value('direction') === 'binary';
    const digits = value('digits').trim();
    if (!(binary ? /^[01]+$/ : /^\d+$/).test(digits)) {
      return binary ? 'Enter binary digits (0 or 1).' : 'Enter a nonnegative whole number.';
    }
    return (binary ? BigInt(`0b${digits}`) : BigInt(digits)).toString(binary ? 10 : 2);
  },
  loan() {
    const principal = number('principal');
    const months = number('months');
    const rate = number('interest') / 1200;
    const payment = rate === 0 ? principal / months : principal * rate / -Math.expm1(-months * Math.log1p(rate));
    const schedule = document.getElementById('schedule');
    const rows = document.createDocumentFragment();
    let balance = principal;
    for (let month = 1; month <= months; month += 1) {
      const interest = balance * rate;
      const principalPaid = month === months ? balance : Math.min(balance, payment - interest);
      balance -= principalPaid;
      const row = document.createElement('tr');
      for (const amount of [month, principalPaid, interest, balance]) {
        row.insertCell().textContent = format.format(amount);
      }
      rows.append(row);
    }
    schedule.querySelector('tbody').replaceChildren(rows);
    schedule.hidden = false;
    return `Monthly payment: ${format.format(payment)}\nTotal repayment: ${format.format(payment * months)}\nTotal interest: ${format.format(payment * months - principal)}`;
  },
  palindrome() {
    const cleaned = [...value('text').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')];
    if (!cleaned.length) return 'Enter at least one letter or number.';
    const reverse = [...cleaned].reverse().join('');
    return reverse === cleaned.join('') ? 'This is a palindrome.' : 'This is not a palindrome.';
  },
  words() {
    const input = value('text');
    const words = new Intl.Segmenter(undefined, { granularity: 'word' });
    const characters = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    const wordCount = [...words.segment(input)].filter((part) => part.isWordLike).length;
    return `Words: ${format.format(wordCount)}\nCharacters: ${format.format([...characters.segment(input)].length)}`;
  },
};

if (calculators[tool]) {
  const update = () => { output.textContent = calculators[tool](); };
  form.addEventListener('submit', (event) => { event.preventDefault(); update(); });
  if (tool === 'words') {
    form.addEventListener('input', update);
    update();
  }
}

if (tool === 'stopwatch') {
  const start = document.getElementById('start');
  const pause = document.getElementById('pause');
  let accumulated = 0;
  let startedAt = null;
  let animation;

  function display(now = performance.now()) {
    const milliseconds = accumulated + (startedAt === null ? 0 : now - startedAt);
    const total = Math.floor(Math.max(0, milliseconds) / 10);
    const parts = [Math.floor(total / 6000), Math.floor(total / 100) % 60, total % 100]
      .map((part) => String(part).padStart(2, '0'));
    output.textContent = `${parts[0]}:${parts[1]}.${parts[2]}`;
    if (startedAt !== null) animation = requestAnimationFrame(display);
  }

  function stop() {
    cancelAnimationFrame(animation);
    startedAt = null;
    start.disabled = false;
    pause.disabled = true;
  }

  start.addEventListener('click', () => {
    startedAt = performance.now();
    start.disabled = true;
    pause.disabled = false;
    animation = requestAnimationFrame(display);
  });
  pause.addEventListener('click', () => {
    accumulated += performance.now() - startedAt;
    stop();
    display();
  });
  document.getElementById('reset').addEventListener('click', () => {
    stop();
    accumulated = 0;
    display();
  });
}
