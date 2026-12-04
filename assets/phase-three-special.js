import { decrypt as decryptFernet } from './fernet.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const base64 = (array) => {
  let text = '';
  for (let i = 0; i < array.length; i += 8192) text += String.fromCharCode(...array.subarray(i,i+8192));
  return btoa(text);
};
const bytes = (text) => Uint8Array.from(atob(text),(character) => character.charCodeAt(0));
const random = (size) => crypto.getRandomValues(new Uint8Array(size));

async function derive(password, salt) {
  const base = await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,
    {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}

async function encrypt(key, salt, records) {
  const iv = random(12);
  const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(JSON.stringify(records)));
  return { version:1,salt:base64(salt),iv:base64(iv),data:base64(new Uint8Array(encrypted)) };
}

export function createVault({main,forms,read,store,say,items,control,uid,text}) {
  let secretKey, salt, snapshot;
  let records = [];
  const unlock = forms.unlock;
  const content = document.querySelector('#vault-content');
  const refresh = () => {
    if (secretKey && JSON.stringify(read(null)) !== snapshot) {
      lock();
      say('Vault changed in another tab. Unlock again.');
    }
    if (!secretKey) return;
    items('records',records,(row) => row.account,(row,item) => [
      control('Reveal password', () => {
        const prior = item.querySelector('pre');
        if (prior) { prior.remove(); return; }
        const revealed = document.createElement('pre');
        revealed.textContent = row.password;
        revealed.style.whiteSpace = 'pre-wrap';
        item.append(revealed);
      }),
      control('Remove', () => save(records.filter((entry) => entry.id !== row.id))),
    ]);
  };
  function lock() {
    secretKey = null; salt = null; snapshot = null; records = [];
    content.hidden = true; unlock.hidden = false; unlock.reset(); forms.add.reset(); forms.legacy.reset();
    document.querySelector('#records').replaceChildren();
  }
  async function save(next) {
    const key = secretKey;
    const original = snapshot;
    if (!key) throw new Error('Unlock the vault first.');
    const envelope = await encrypt(key,salt,next);
    if (key !== secretKey || JSON.stringify(read(null)) !== original) throw new Error('Vault changed. Unlock again before saving.');
    store(envelope);
    snapshot = JSON.stringify(envelope);
    records = next;
    refresh();
    return 'Vault saved in this browser.';
  }
  main.querySelector('[data-action=lock]').addEventListener('click', () => { lock(); say('Vault locked.'); });
  return {
    render:refresh,
    async unlock(data) {
      const password = data.master;
      if (!password || password.length < 12) throw new Error('Use at least 12 characters.');
      const saved = read(null);
      const original = JSON.stringify(saved);
      const attemptSalt = saved ? bytes(saved.salt) : random(16);
      const key = await derive(password,attemptSalt);
      let decoded = [];
      if (saved) {
        try {
          if (saved.version !== 1) throw new Error('Unsupported vault format.');
          const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(saved.iv)},key,bytes(saved.data));
          decoded = JSON.parse(decoder.decode(plain));
          if (!Array.isArray(decoded)) throw new Error('Invalid vault records.');
        } catch { throw new Error('Incorrect master password or unreadable vault.'); }
      }
      const envelope = saved ?? await encrypt(key,attemptSalt,decoded);
      if (JSON.stringify(read(null)) !== original) throw new Error('Vault changed in another tab. Try again.');
      if (!saved) store(envelope);
      snapshot = JSON.stringify(envelope); secretKey = key; salt = attemptSalt; records = decoded;
      unlock.reset(); unlock.hidden = true; content.hidden = false; refresh();
      return saved ? 'Vault unlocked.' : 'Encrypted vault created.';
    },
    async add(data) {
      const message = await save([...records, { id:uid(),account:text(data.name),password:data.password }]);
      forms.add.reset();
      return message;
    },
    async legacy(data) {
      const initialKey = secretKey;
      if (!initialKey) throw new Error('Unlock the vault first.');
      if (data.keyfile.size > 256 || data.recordsfile.size > 250000) throw new Error('The legacy files are too large.');
      const key = (await data.keyfile.text()).trim();
      const lines = (await data.recordsfile.text()).split(/\r?\n/).filter((line) => line.trim());
      if (!lines.length || lines.length > 500) throw new Error('Select a file containing one to 500 legacy records.');
      const imported = [];
      for (const line of lines) {
        const separator = line.lastIndexOf('|');
        if (separator < 1) throw new Error('Expected legacy Account|Fernet token rows.');
        const account = text(line.slice(0,separator));
        const password = await decryptFernet(key,line.slice(separator+1).trim());
        imported.push({id:uid(),account,password});
      }
      if (initialKey !== secretKey) throw new Error('Vault locked during import. Unlock it and try again.');
      await save([...records,...imported]);
      forms.legacy.reset();
      return 'Imported ' + imported.length + ' legacy records into the encrypted vault.';
    },
  };
}

const size = 6;
function randomSequence(seed) {
  return () => {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function examples(seed, perClass) {
  const sample = randomSequence(seed);
  const result = [];
  for (let index = 0; index < perClass * 2; index++) {
    const target = index % 2;
    const position = 1 + Math.floor(sample() * 4);
    const pixels = Array.from({ length:size * size },(_,i) => {
      const axis = target ? i % size : Math.floor(i / size);
      return axis === position ? 0.85 + sample() * 0.15 : sample() * 0.16;
    });
    result.push({pixels,target});
  }
  return result;
}

function createModel() {
  const sample = randomSequence(83);
  return {
    kernels:Array.from({length:4},() => Array.from({length:9},() => sample() * 0.6 - 0.3)),
    weights:Array.from({length:4},() => sample() - 0.5),
    bias:0,
  };
}

function evaluate(model,pixels) {
  const features = model.kernels.map((kernel) => {
    let peak = 0;
    let patch = null;
    for (let row = 0; row < size-2; row++) {
      for (let col = 0; col < size-2; col++) {
        const window = kernel.map((_,i) => pixels[(row + Math.floor(i/3)) * size + col + i%3]);
        const score = window.reduce((total,pixel,i) => total + pixel * kernel[i],0);
        if (score > peak) { peak = score; patch = window; }
      }
    }
    return {peak,patch};
  });
  const logit = features.reduce((sum,feature,i) => sum + feature.peak * model.weights[i],model.bias);
  return {features, probability:1/(1+Math.exp(-logit))};
}

function step(model, pixels, target) {
  const {features,probability} = evaluate(model,pixels);
  const update = (probability - target) * 0.045;
  for (const [index,{peak,patch}] of features.entries()) {
    const weight = model.weights[index];
    model.weights[index] -= update * peak;
    if (patch) {
      for (let i = 0; i < 9; i++) model.kernels[index][i] -= update * weight * patch[i];
    }
  }
  model.bias -= update;
}

export function createCnn({main,say}) {
  let model;
  const pixels = document.querySelector('#pixels');
  const drawing = Array(size*size).fill(0);
  for (let i = 0; i < drawing.length; i++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label','Pixel ' + (i+1));
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click',() => {
      drawing[i] = 1 - drawing[i];
      button.setAttribute('aria-pressed',String(Boolean(drawing[i])));
    });
    pixels.append(button);
  }
  main.querySelector('[data-action=clear]').addEventListener('click',() => {
    drawing.fill(0);
    for (const button of pixels.children) button.setAttribute('aria-pressed','false');
    say('Drawing cleared.');
  });
  main.querySelector('[data-action=predict]').addEventListener('click',() => {
    if (!model) { say('Train the model first.'); return; }
    if (!drawing.includes(1)) { say('Draw a bar first.'); return; }
    const {probability} = evaluate(model,drawing);
    say((probability >= 0.5 ? 'Vertical' : 'Horizontal') + ' · ' + Math.round(Math.max(probability,1-probability)*100) + '% confidence');
  });
  return {
    async main(data) {
      const epochs = Number(data.epochs);
      const candidate = createModel();
      const training = examples(44,20);
      const test = examples(117,12);
      for (let epoch = 0; epoch < epochs; epoch++) {
        for (const {pixels,target} of training) step(candidate,pixels,target);
        if (epoch % 5 === 0) {
          say('Training epoch ' + (epoch+1) + ' of ' + epochs + '…');
          await new Promise((resolve) => setTimeout(resolve,0));
        }
      }
      const hits = test.filter(({pixels,target}) => Number(evaluate(candidate,pixels).probability >= 0.5) === target).length;
      model = candidate;
      return 'Trained on ' + training.length + ' samples for ' + epochs + ' epochs. Held-out accuracy: ' + Math.round(hits/test.length*100) + '%.';
    },
  };
}
