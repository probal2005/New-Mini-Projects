const main = document.querySelector('[data-project]');
const project = main.dataset.project;
const forms = Object.fromEntries([...main.querySelectorAll('form')].map((form) => [form.dataset.form, form]));
const output = main.querySelector('output');
const storageKey = 'mini-projects:v1:' + project;
const element = (id) => document.getElementById(id);
const say = (message) => { output.textContent = message; };
const read = (fallback) => {
  const saved = localStorage.getItem(storageKey);
  return saved === null ? structuredClone(fallback) : JSON.parse(saved);
};
const save = (data) => localStorage.setItem(storageKey, JSON.stringify(data));
const money = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' });
const format = new Intl.NumberFormat('en-US', { maximumFractionDigits:8 });

function nonempty(value, message = 'Enter a value.') {
  const text = String(value ?? '').trim();
  if (!text) throw new Error(message);
  return text;
}

function link(value) {
  let url;
  try { url = new URL(nonempty(value)); }
  catch { throw new Error('Enter a complete HTTP(S) URL.'); }
  if (!['http:','https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Only HTTP(S) links without embedded credentials are supported.');
  }
  return url;
}

function action(name, handler) {
  main.querySelector('[data-action="' + name + '"]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const message = await handler();
      if (message !== undefined) say(message);
    } catch (error) { say(error.message); }
    finally { button.disabled = false; }
  });
}

function control(name, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = name;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const message = await handler();
      if (message !== undefined) say(message);
    } catch (error) { say(error.message); }
    finally { button.disabled = false; }
  });
  return button;
}

function anchor(url, title) {
  const node = document.createElement('a');
  node.href = link(url).href;
  node.textContent = title;
  node.target = '_blank';
  node.rel = 'noopener noreferrer';
  return node;
}

function rows(values, render = (value) => value) {
  const list = element('records');
  if (!list) return;
  list.replaceChildren(...(values.length ? values : [null]).map((value) => {
    const item = document.createElement('li');
    const content = value === null ? 'No records yet.' : render(value);
    item.append(...(Array.isArray(content) ? content : [content]));
    return item;
  }));
}

function download(name, data, type) {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data],{type}));
  const node = document.createElement('a');
  node.href = url;
  node.download = name;
  node.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}

async function json(url) {
  const response = await fetch(url,{signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw new Error('Provider returned HTTP ' + response.status + '. Try again later.');
  return response.json();
}

function shortener(history) {
  let latest = '';
  const render = () => {
    if (history) rows(read([]),(item) => [anchor(item.short,item.short),document.createElement('br'),item.original]);
  };
  action('copy', async () => {
    if (!latest || !navigator.clipboard) throw new Error('Copy the link manually if clipboard access is unavailable.');
    await navigator.clipboard.writeText(latest);
    return 'Short link copied.';
  });
  action('clear', () => {
    save([]); render();
    return 'History cleared.';
  });
  return {
    render,
    async main(data) {
      const original = link(data.url).href;
      say('Creating short link…');
      const params = new URLSearchParams({format:'json',url:original});
      const response = await json('https://is.gd/create.php?' + params);
      if (!response.shorturl) throw new Error(response.errormessage || 'The shortener did not return a link.');
      const short = link(response.shorturl);
      if (short.hostname !== 'is.gd' || short.protocol !== 'https:') throw new Error('The provider returned an unexpected URL.');
      latest = short.href;
      element('short-link').href = latest;
      element('short-link').textContent = latest;
      element('url-result').hidden = false;
      if (history) {
        save([{original,short:latest},...read([]).filter((item) => item.short !== latest)].slice(0,100));
        render();
      }
      return 'Short link ready.';
    },
  };
}

const schedule = {
  Monday:[['Basic Syntax','10:00–11:00','Knowledge','Angel Georgiev'],['Basic Syntax Exercise','12:00–14:00','Experience','Mario Zahariev'],['Practical','14:00','LAB','Ivaylo Kenov']],
  Tuesday:[['Data Types','09:00–10:00','Code Ground','Angel Georgiev'],['Data Types Exercise','10:00–12:00','Tech','Mario Zahariev'],['HTTP Basics','14:00','Knowledge','Ivaylo Kenov']],
  Wednesday:[['Lists Basics','08:00–10:00','Tech Lab','Angel Georgiev'],['Lists Basics Exercise','11:00–13:00','Lists Basics','Mario Zahariev'],['HTML & CSS Basics','13:00–14:00','Pixel','Ivaylo Kenov']],
  Thursday:[['Functions','08:00–10:00','Tech Lab','Angel Georgiev'],['Functions Exercise','12:00–14:00','Pixel','Mario Zahariev'],['Practical','14:00','LAB','Ivaylo Kenov']],
  Friday:[['Objects and Classes','10:00–11:00','Graphics Room','Mario Zahariev'],['Practical','14:00','LAB','Ivaylo Kenov']],
};
function timetable() {
  const show = (day) => {
    rows(schedule[day] ?? [],(entry) => entry.join(' · '));
    return 'Showing ' + day + '.';
  };
  forms.main.elements.day.addEventListener('change',() => say(show(forms.main.elements.day.value)));
  return {render:() => show(forms.main.elements.day.value),main:(data) => show(data.day)};
}

const locale = { en:'en-US',bn:'bn-BD',es:'es-ES',fr:'fr-FR',de:'de-DE',hi:'hi-IN',mr:'mr-IN',zh:'zh-CN',ja:'ja-JP',ko:'ko-KR',it:'it-IT',pt:'pt-PT',ru:'ru-RU' };
let currentUtterance;
function speak(text, language, rate) {
  if (!globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance) throw new Error('This browser does not support speech playback.');
  const synth = speechSynthesis;
  synth.cancel();
  const voices = synth.getVoices();
  const preferred = voices.find((voice) => voice.lang.toLowerCase() === language.toLowerCase()) ??
    voices.find((voice) => voice.lang.toLowerCase().split('-')[0] === language.toLowerCase().split('-')[0]);
  if (voices.length && !preferred) throw new Error('Install a voice for this language or choose a different language.');
  const utterance = new SpeechSynthesisUtterance(text);
  currentUtterance = utterance;
  utterance.lang = language;
  utterance.rate = rate;
  if (preferred) utterance.voice = preferred;
  utterance.onend = () => { if (currentUtterance === utterance) say('Playback finished.'); };
  utterance.onerror = (event) => {
    if (currentUtterance === utterance && !['canceled','interrupted'].includes(event.error)) say('Speech playback unavailable: ' + event.error + '.');
  };
  synth.speak(utterance);
  return 'Speech queued.';
}

function speechControls() {
  action('stop',() => { currentUtterance = null; globalThis.speechSynthesis?.cancel(); return 'Playback stopped.'; });
  // Some browsers populate the voice list asynchronously on the first request.
  globalThis.speechSynthesis?.getVoices();
}

function tts() {
  speechControls();
  return { main:(data) => speak(nonempty(data.message,'Enter text to read.'),locale[data.lang] ?? 'en-US',Number(data.speed)) };
}

function news() {
  speechControls();
  let headlines = [];
  action('read',() => {
    if (!headlines.length) throw new Error('Refresh headlines first.');
    return speak(headlines.map((item,index) => (index+1) + '. ' + item.title).join('. '),'en-US',1);
  });
  return {
    async main() {
      say('Fetching front-page news…');
      const data = await json('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=4');
      const hits = Array.isArray(data.hits) ? data.hits : [];
      headlines = hits.filter((item) => typeof item.title === 'string' && /^\d+$/.test(item.objectID)).slice(0,4);
      rows(headlines,(item) => anchor('https://news.ycombinator.com/item?id=' + item.objectID,item.title));
      return headlines.length ? headlines.length + ' headlines ready to read.' : 'The provider returned no headlines.';
    },
  };
}

function screenCapture() {
  let filename = 'screenshot.png';
  const canvas = element('capture-preview');
  action('save',() => {
    if (canvas.hidden) throw new Error('Capture a screenshot first.');
    canvas.toBlob((blob) => { if (blob) download(filename,blob); },'image/png');
  });
  return {
    async main(data) {
      if (!navigator.mediaDevices?.getDisplayMedia) throw new Error('Screen sharing is unavailable in this browser.');
      let stream;
      try {
        stream = await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
      } catch (error) {
        if (['NotAllowedError','AbortError'].includes(error.name)) return 'Screen capture canceled or permission denied.';
        throw error;
      }
      const video = document.createElement('video');
      try {
        video.muted = true;
        video.playsInline = true;
        video.srcObject = stream;
        await video.play();
        if (!video.videoWidth || !video.videoHeight) throw new Error('No frame was available to capture.');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video,0,0);
        filename = (nonempty(data.filename).replace(/\.png$/i,'').replace(/[^\p{L}\p{N}._ -]/gu,'_') || 'screenshot') + '.png';
        canvas.hidden = false;
        return 'Screenshot captured. Download the PNG when ready.';
      } finally {
        stream.getTracks().forEach((track) => track.stop());
        video.srcObject = null;
      }
    },
  };
}

function organizer() {
  return {
    async main() {
      const files = [...forms.main.elements.files.files].filter((file) => /\.jpe?g$/i.test(file.name));
      if (!files.length) throw new Error('Select at least one JPEG file.');
      if (files.length > 100 || files.reduce((sum,file) => sum + file.size,0) > 50_000_000) {
        throw new Error('Choose at most 100 JPEGs and 50 MB total.');
      }
      const {jpegZip} = await import('./phase-one-dependencies.js');
      const archive = await jpegZip(files);
      download('organized-images.zip',archive);
      return 'Organized ' + files.length + (files.length === 1 ? ' JPEG.' : ' JPEGs.');
    },
  };
}

function translator() {
  return {
    async main(data) {
      const message = nonempty(data.message,'Enter text to translate.');
      if (new TextEncoder().encode(message).length > 500) throw new Error('MyMemory accepts up to 500 UTF-8 bytes per request.');
      if (data.source === data.target) return message;
      say('Translating…');
      const query = new URLSearchParams({q:message,langpair:data.source + '|' + data.target});
      const result = await json('https://api.mymemory.translated.net/get?' + query);
      if (Number(result.responseStatus) !== 200 || !result.responseData?.translatedText) {
        throw new Error(result.responseDetails || 'Translation was unavailable.');
      }
      return result.responseData.translatedText;
    },
  };
}

function voiceHome() {
  const defaultStates = {light:'off',fan:'off',tv:'off'};
  const render = () => rows(Object.entries(read(defaultStates)),([name,state]) => name.toUpperCase() + ' · ' + state);
  const interpret = (input) => {
    const command = nonempty(input).toLowerCase().replace(/[^a-z\s]/g,'').trim().replace(/\btelevision\b/g,'tv');
    const match = command.match(/^(?:please\s+)?(?:(turn|switch)\s+(on|off)\s+(?:the\s+)?(light|fan|tv)|(turn|switch)\s+(?:the\s+)?(light|fan|tv)\s+(on|off)|status(?:\s+of)?(?:\s+the)?\s+(light|fan|tv))$/);
    if (!match) throw new Error('Try “turn on the light”, “switch fan off”, or “status tv”.');
    const states = read(defaultStates);
    const name = match[3] ?? match[5] ?? match[7];
    const choice = match[2] ?? match[6];
    if (choice) { states[name] = choice; save(states); render(); }
    return name.toUpperCase() + ' is ' + states[name] + '.';
  };
  action('listen',() => {
    const Recognition = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
    if (!Recognition) throw new Error('Speech recognition is unavailable. Type the command instead.');
    const recognition = new Recognition();
    recognition.lang = 'en-US';
    return new Promise((resolve) => {
      recognition.onresult = (event) => {
        try { resolve(interpret(event.results[0][0].transcript)); }
        catch (error) { resolve(error.message); }
      };
      recognition.onerror = () => resolve('Microphone or speech service unavailable. Type the command instead.');
      recognition.onend = () => resolve('No command detected. Try typing it.');
      recognition.start();
      say('Listening…');
    });
  });
  action('export',() => download('appliances.json',JSON.stringify(read(defaultStates),null,2),'application/json'));
  element('home-file').addEventListener('change',async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size > 5000) throw new Error('Choose an appliance JSON file under 5 KB.');
      const parsed = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid appliance data.');
      const states = read(defaultStates);
      for (const name of Object.keys(defaultStates)) {
        if (!Object.hasOwn(parsed,name)) continue;
        if (!['on','off'].includes(parsed[name])) throw new Error('Appliances must be on or off.');
        states[name] = parsed[name];
      }
      save(states); render(); say('Appliance states imported.');
    } catch (error) { say(error.message); }
    finally { event.target.value = ''; }
  });
  return { render,main:(data) => interpret(data.command) };
}

function weatherDescription(code) {
  if (code === 0) return 'Clear';
  if (code <= 3) return ['Mainly clear','Partly cloudy','Overcast'][code-1];
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  if (code >= 95) return 'Thunderstorms';
  return 'Conditions unavailable';
}

function weather() {
  const getWeather = async (city,unit) => {
    say('Loading current conditions…');
    const query = new URLSearchParams({
      latitude:String(city.latitude),longitude:String(city.longitude),current:'temperature_2m,weather_code,relative_humidity_2m',
      temperature_unit:unit === 'f' ? 'fahrenheit' : 'celsius',timezone:'auto',
    });
    const data = await json('https://api.open-meteo.com/v1/forecast?' + query);
    if (!Number.isFinite(data.current?.temperature_2m) || !Number.isFinite(data.current.weather_code)) throw new Error('Current weather is unavailable for this city.');
    return city.name + ', ' + city.country + '\n' + data.current.temperature_2m + ' ' + data.current_units.temperature_2m +
      ' · ' + weatherDescription(data.current.weather_code) + '\nHumidity: ' + data.current.relative_humidity_2m + '%\nOpen-Meteo observation: ' +
      data.current.time + ' (' + data.timezone + ')';
  };
  return {
    async main(data) {
      const city = nonempty(data.city);
      if (city.length < 2) throw new Error('Enter at least two characters.');
      say('Finding matching cities…');
      const response = await json('https://geocoding-api.open-meteo.com/v1/search?' + new URLSearchParams({name:city,count:'5',language:'en',format:'json'}));
      const cities = (response.results ?? []).filter((item) => Number.isFinite(item.latitude) && Number.isFinite(item.longitude));
      rows(cities,(item) => [
        [item.name,item.admin1,item.country].filter(Boolean).join(', '),
        document.createTextNode(' '),
        control('View weather',() => getWeather(item,forms.main.elements.unit.value)),
      ]);
      if (!cities.length) return 'No matching cities.';
      return getWeather(cities[0],data.unit);
    },
  };
}

function launcher() {
  const show = (list) => rows(list,(url) => anchor(url,url));
  return {
    render() { show(forms.main.elements.urls.value.split(/\r?\n/).filter(Boolean)); },
    main(data) {
      const urls = [...new Set(nonempty(data.urls).split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => link(line).href))];
      if (urls.length > 25) throw new Error('Enter at most 25 websites.');
      show(urls);
      return urls.length + ' links ready. Open any link in a new tab.';
    },
  };
}

function scrape() {
  let headlines = [];
  action('json',() => {
    if (!headlines.length) throw new Error('Extract some headlines first.');
    download('headlines.json',JSON.stringify(headlines,null,2),'application/json');
  });
  action('csv',() => {
    if (!headlines.length) throw new Error('Extract some headlines first.');
    const escape = (cell) => '"' + (/^[=+\-@\t\r]/.test(cell) ? "'" + cell : cell).replaceAll('"','""') + '"';
    download('news_data.csv','headline\r\n' + headlines.map(escape).join('\r\n'),'text/csv');
  });
  return {
    async main(data) {
      const file = data.file;
      if (file?.size > 1_000_000) throw new Error('Choose an HTML file under 1 MB.');
      const source = nonempty(file?.size ? await file.text() : data.html,'Paste HTML or choose an HTML file.');
      const inert = document.createElement('template');
      inert.innerHTML = source;
      headlines = [...new Set([...inert.content.querySelectorAll('h3')]
        .map((heading) => heading.textContent.replace(/\s+/g,' ').trim()).filter((title) => title.length >= 10))].slice(0,1000);
      rows(headlines);
      return headlines.length + ' headlines extracted.';
    },
  };
}

function wifi() {
  async function diagnose(file) {
    const connection = navigator.connection ?? navigator.mozConnection ?? navigator.webkitConnection;
    const result = [
      'Browser: ' + (navigator.onLine ? 'online' : 'offline'),
      'Connection type: ' + (connection?.type ?? 'not exposed by browser'),
      'Estimated effective type: ' + (connection?.effectiveType ?? 'unavailable'),
      'Estimated downlink: ' + (Number.isFinite(connection?.downlink) ? connection.downlink + ' Mbps' : 'unavailable'),
      'Estimated round-trip time: ' + (Number.isFinite(connection?.rtt) ? connection.rtt + ' ms' : 'unavailable'),
    ];
    if (file?.size) {
      if (file.size > 250000) throw new Error('Choose a profile report under 250 KB.');
      const report = await file.text();
      const names = [...new Set([...report.matchAll(/^\s*(?:All User Profile|Current User Profile|SSID(?:\s+name)?(?:\s+\d+)?)\s*:\s*([^\r\n]+)$/gim)]
        .map((match) => match[1].trim().slice(0,100)))].slice(0,100);
      rows(names);
      result.push(names.length + ' profile names found in the selected report.');
    }
    return result.join('\n');
  }
  return {render:async () => say(await diagnose()),main:(data) => diagnose(data.report)};
}

function seats() {
  const seatList = Array.from({length:10},(_,index) => ({number:index+1,cabin:index < 5 ? 'first' : 'economy'}));
  const cabinName = (cabin) => cabin === 'first' ? 'First class' : 'Economy';
  const render = () => rows(seatList,(seat) => {
    const booked = read([]).includes(seat.number);
    return 'Seat ' + seat.number + ' · ' + cabinName(seat.cabin) + ' · ' + (booked ? 'Reserved' : 'Available');
  });
  action('reset',() => { save([]); render(); return 'Flight reset.'; });
  return {
    render,
    main(data) {
      const booked = read([]);
      const available = seatList.filter((seat) => !booked.includes(seat.number));
      if (!available.length) throw new Error('This flight is fully booked.');
      const seat = available.find((item) => item.cabin === data.cabin) ?? (data.fallback ? available[0] : undefined);
      if (!seat) throw new Error(cabinName(data.cabin) + ' is fully booked. Try the other cabin.');
      save([...booked,seat.number]); render();
      return cabinName(seat.cabin) + ' · Seat ' + seat.number + ' reserved.';
    },
  };
}

function arrayOperations() {
  let employees = [];
  const render = () => rows(employees,(row) => row.name + ' (' + row.id + ') · Earnings ' + money.format(row.total));
  return {
    render,
    main(data) {
      const tokens = nonempty(data.values).split(/[\s,]+/);
      if (tokens.length > 200 || tokens.some((token) => !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(token) || Math.abs(Number(token)) > 1e12)) {
        throw new Error('Enter up to 200 decimal values with magnitude ≤ 1e12.');
      }
      const values = tokens.map(Number);
      const sum = values.reduce((total,value) => total + value,0);
      return 'Values: ' + values.join(', ') + '\nSum: ' + format.format(sum) + '\nAverage: ' + format.format(sum / values.length) +
        '\nMaximum: ' + format.format(Math.max(...values)) + '\nMinimum: ' + format.format(Math.min(...values));
    },
    commission(data) {
      const name = nonempty(data.employee);
      const id = nonempty(data.id);
      const total = Number(data.base) + Number(data.sales) * Number(data.rate) / 100;
      employees = [...employees.filter((row) => row.id !== id),{name,id,total}]; render();
      return 'Commission earnings calculated.';
    },
  };
}

function arrayList() {
  const render = () => rows(read([]),(value) => value);
  return {
    render,
    main(data) {
      const list = read([]);
      const operation = data.operation;
      const index = Number(data.index);
      if (operation === 'find') {
        const found = list.indexOf(nonempty(data.value));
        return found < 0 ? 'Value not found.' : 'Found at index ' + found + '.';
      }
      if (operation === 'add' || operation === 'insert') {
        const value = nonempty(data.value);
        if (list.length >= 1000) throw new Error('List limit is 1,000 entries.');
        if (operation === 'add') list.push(value);
        else {
          if (data.index === '' || !Number.isInteger(index) || index < 0 || index > list.length) throw new Error('Enter an insertion index from 0 to ' + list.length + '.');
          list.splice(index,0,value);
        }
      }
      if (operation === 'remove') {
        if (data.index === '' || !Number.isInteger(index) || index < 0 || index >= list.length) throw new Error('Enter an existing list index.');
        list.splice(index,1);
      }
      if (operation === 'clear') list.length = 0;
      save(list); render();
      return 'List size: ' + list.length + '.';
    },
  };
}

function bank() {
  const balance = (value) => {
    const amount = Number(value);
    const cents = Math.round(amount * 100);
    if (String(value).trim() === '' || !Number.isSafeInteger(cents) || cents < 0 || Math.abs(cents - amount * 100) > 1e-5) throw new Error('Enter a valid amount in dollars and cents.');
    return cents;
  };
  const describe = (row) => row.account + ' · ' + row.name + ' · ' + money.format(row.cents / 100);
  const render = () => rows(read([]),describe);
  return {
    render,
    create(data) {
      const items = read([]);
      if (items.some((row) => row.account === data.account)) throw new Error('Demo account number already exists.');
      items.push({ account:data.account,name:nonempty(data.name),cents:balance(data.balance) });
      save(items); render(); forms.create.reset();
      return 'Demo account added.';
    },
    main(data) {
      const items = read([]);
      const index = items.findIndex((row) => row.account === data.account);
      if (index < 0) throw new Error('Demo account not found.');
      const row = items[index];
      if (data.operation === 'search') return describe(row);
      if (data.operation === 'remove') {
        items.splice(index,1); save(items); render();
        return 'Demo account removed.';
      }
      const cents = balance(data.amount);
      if (!cents || cents > 100000000) throw new Error('Enter an amount above zero and at most $1,000,000.');
      if (data.operation === 'withdraw' && row.cents < cents) throw new Error('Insufficient funds.');
      row.cents += data.operation === 'deposit' ? cents : -cents;
      save(items); render();
      return describe(row);
    },
  };
}

function cleaner() {
  let grid = [];
  let columns = 0;
  let moves = 0;
  const container = element('clean-grid');
  const render = () => {
    container.style.gridTemplateColumns = 'repeat(' + Math.max(1,columns) + ', minmax(0, 1fr))';
    const cells = grid.map((cell,index) => {
      const node = document.createElement('span');
      const dirty = cell !== 1;
      node.className = dirty ? 'dirty' : 'clean';
      node.textContent = cell;
      node.setAttribute('aria-label','Cell ' + (index+1) + ', ' + (dirty ? 'dirty' : 'clean'));
      return node;
    });
    container.replaceChildren(...cells);
  };
  const status = () => 'Cleaning steps: ' + moves + ' · Dirty cells remaining: ' + grid.filter((cell) => cell !== 1).length;
  function clean(all) {
    if (!grid.length) throw new Error('Generate a grid first.');
    for (let row = 0; row < grid.length / columns; row++) {
      for (let col = 0; col < columns; col++) {
        const index = row * columns + (row % 2 ? columns - 1 - col : col);
        if (grid[index] === 1) continue;
        grid[index] = 1; moves++;
        if (!all) { render(); return status(); }
      }
    }
    render(); return status();
  }
  action('step',() => clean(false));
  action('all',() => clean(true));
  return {
    render,
    main(data) {
      columns = Number(data.columns);
      grid = Array.from({length:Number(data.rows)*columns},() => Math.floor(Math.random()*3));
      moves = 0; render();
      return status();
    },
  };
}

const setups = {
  short:() => shortener(false), history:() => shortener(true),
  timetable, news, capture:screenCapture, organize:organizer, tts, 'tts-slow':tts, translate:translator,
  'voice-home':voiceHome, weather, launcher, scrape, wifi, seats, 'array-operations':arrayOperations,
  'array-list':arrayList, bank, cleaner,
  'array-fill':() => ({
    main:(data) => Array(Number(data.length)).fill(Number(data.value)).join(', '),
    product:(data) => 'Product: ' + Number(data.first) * Number(data.second),
  }),
};

try {
  const handlers = setups[project]();
  await handlers.render?.();
  for (const [name,form] of Object.entries(forms)) {
    const submit = form.querySelector('button:not([type])');
    form.addEventListener('submit',async (event) => {
      event.preventDefault();
      submit.disabled = true;
      try {
        const result = await handlers[name](Object.fromEntries(new FormData(form)));
        if (result !== undefined) say(result);
      } catch (error) { say(error.name === 'TimeoutError' ? 'The provider timed out. Try again.' : error.message); }
      finally { submit.disabled = false; }
    });
    submit.disabled = false;
  }
} catch (error) { say('Could not initialize: ' + error.message); }
