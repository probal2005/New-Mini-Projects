export function numberList(input, limit = 250) {
  const tokens = input.trim().split(/[\s,]+/);
  if (tokens.length > limit || tokens.some((token) => !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(token) || Math.abs(Number(token)) > 1e12)) {
    throw new Error('Enter valid numbers, at most ' + limit + ', between −1 trillion and 1 trillion.');
  }
  return tokens.map(Number);
}

export class BinarySearchTree {
  root = null;
  insert(value) {
    let node = this.root;
    if (!node) { this.root = {value,left:null,right:null}; return true; }
    while (node) {
      if (value === node.value) return false;
      const side = value < node.value ? 'left' : 'right';
      if (!node[side]) { node[side] = {value,left:null,right:null}; return true; }
      node = node[side];
    }
  }
  has(value) {
    let node = this.root;
    while (node && node.value !== value) node = node[value < node.value ? 'left' : 'right'];
    return Boolean(node);
  }
  remove(value) {
    const remove = (node,key) => {
      if (!node) return null;
      if (key < node.value) node.left = remove(node.left,key);
      else if (key > node.value) node.right = remove(node.right,key);
      else {
        if (!node.left) return node.right;
        if (!node.right) return node.left;
        let successor = node.right;
        while (successor.left) successor = successor.left;
        node.value = successor.value;
        node.right = remove(node.right,successor.value);
      }
      return node;
    };
    this.root = remove(this.root,value);
  }
  traverse(order = 'in') {
    const result = [];
    function visit(node) {
      if (!node) return;
      if (order === 'pre') result.push(node.value);
      visit(node.left);
      if (order === 'in') result.push(node.value);
      visit(node.right);
      if (order === 'post') result.push(node.value);
    }
    visit(this.root);
    return result;
  }
}

export class Heap {
  data = [];
  constructor(before) { this.before = before; }
  push(value) {
    const data = this.data;
    data.push(value);
    let index = data.length - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (!this.before(data[index],data[parent])) break;
      [data[index],data[parent]] = [data[parent],data[index]];
      index = parent;
    }
  }
  pop() {
    const data = this.data;
    const root = data[0];
    const last = data.pop();
    if (!data.length) return root;
    data[0] = last;
    let i = 0;
    while (i * 2 + 1 < data.length) {
      let child = i * 2 + 1;
      if (child + 1 < data.length && this.before(data[child + 1],data[child])) child++;
      if (!this.before(data[child],data[i])) break;
      [data[i],data[child]] = [data[child],data[i]];
      i = child;
    }
    return root;
  }
}

export class LinkedList {
  #head = null;
  #tail = null;
  length = 0;
  #at(index) {
    let node = this.#head;
    for (let i = 0; node && i < index; i++) node = node.next;
    return node;
  }
  insert(index,value) {
    if (!Number.isInteger(index) || index < 0 || index > this.length) throw new Error('Choose a valid insertion index.');
    const next = this.#at(index);
    const previous = next ? next.previous : this.#tail;
    const node = {value,next,previous};
    if (previous) previous.next = node;
    else this.#head = node;
    if (next) next.previous = node;
    else this.#tail = node;
    this.length++;
  }
  remove(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.length) throw new Error('Choose an existing index.');
    const node = this.#at(index);
    if (node.previous) node.previous.next = node.next;
    else this.#head = node.next;
    if (node.next) node.next.previous = node.previous;
    else this.#tail = node.previous;
    this.length--;
    return node.value;
  }
  get values() {
    const values = [];
    for (let node = this.#head; node; node = node.next) values.push(node.value);
    return values;
  }
}

export class HashDictionary {
  buckets = Array.from({length:23},() => []);
  bucket(key) {
    const hash = [...key].reduce((value,character) => (Math.imul(value,31) + character.codePointAt(0)) >>> 0,0);
    return this.buckets[hash % this.buckets.length];
  }
  get(key) { return this.bucket(key).find((item) => item[0] === key)?.[1]; }
  set(key,value) {
    const bucket = this.bucket(key);
    const entry = bucket.find((item) => item[0] === key);
    if (entry) entry[1] = value;
    else bucket.push([key,value]);
  }
  delete(key) {
    const bucket = this.bucket(key);
    const index = bucket.findIndex((item) => item[0] === key);
    if (index >= 0) bucket.splice(index,1);
    return index >= 0;
  }
}

export function brackets(source) {
  const expected = { '(':')','[':']','{':'}' };
  const stack = [];
  for (const [index,char] of [...source].entries()) {
    if (Object.hasOwn(expected,char)) stack.push(expected[char]);
    else if (Object.values(expected).includes(char) && stack.pop() !== char) return 'Mismatched bracket at character ' + (index+1) + '.';
  }
  return stack.length ? 'Missing closing bracket: ' + stack.at(-1) : 'Brackets are balanced.';
}

export function createHuffman(source) {
  const frequencies = new Map();
  for (const character of source) frequencies.set(character,(frequencies.get(character) ?? 0) + 1);
  if (!frequencies.size) throw new Error('Enter text to encode.');
  const queue = [...frequencies].map(([character,weight],index) => ({character,weight,index}));
  let index = queue.length;
  while (queue.length > 1) {
    queue.sort((a,b) => a.weight - b.weight || a.index - b.index);
    const [left,right] = queue.splice(0,2);
    queue.push({weight:left.weight + right.weight,left,right,index:index++});
  }
  const root = queue[0];
  const codes = new Map();
  function visit(node,code) {
    if (node.character !== undefined) { codes.set(node.character,code || '0'); return; }
    visit(node.left,code+'0');
    visit(node.right,code+'1');
  }
  visit(root,'');
  return {
    codes,frequencies,
    encoded:[...source].map((character) => codes.get(character)).join(''),
    decode(bits) {
      if (!/^[01]+$/.test(bits)) throw new Error('Enter a sequence of zero and one bits.');
      if (root.character !== undefined) {
        if (/1/.test(bits)) throw new Error('The codebook uses 0 for its only symbol.');
        return root.character.repeat(bits.length);
      }
      const result = [];
      let node = root;
      for (const bit of bits) {
        node = bit === '0' ? node.left : node.right;
        if (node.character !== undefined) { result.push(node.character); node = root; }
      }
      if (node !== root) throw new Error('The final code is incomplete.');
      return result.join('');
    },
  };
}

export function quickSort(values) {
  const steps = [];
  const pending = [[0,values.length - 1]];
  while (pending.length) {
    const [start,end] = pending.pop();
    if (start >= end) continue;
    const pivot = values[Math.floor((start + end)/2)];
    let left = start;
    let current = start;
    let right = end;
    const swap = (a,b) => { [values[a],values[b]] = [values[b],values[a]]; };
    while (current <= right) {
      if (values[current] < pivot) swap(left++,current++);
      else if (values[current] > pivot) swap(current,right--);
      else current++;
    }
    steps.push('Indices ' + start + '–' + end + ' · Pivot ' + pivot + ' · ' + values.slice(start,end+1).join(', '));
    pending.push([start,left - 1],[right + 1,end]);
  }
  return {values,steps};
}

export function cheapestPath(costs) {
  const rows = costs.length;
  const columns = costs[0].length;
  const totals = Array.from({length:rows},() => Array(columns).fill(Infinity));
  const parent = Array.from({length:rows},() => Array(columns).fill(null));
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      if (!row && !col) { totals[row][col] = costs[row][col]; continue; }
      const left = col ? totals[row][col-1] : Infinity;
      const top = row ? totals[row-1][col] : Infinity;
      parent[row][col] = left <= top ? [row,col-1] : [row-1,col];
      totals[row][col] = costs[row][col] + Math.min(left,top);
    }
  }
  const path = [];
  for (let point = [rows-1,columns-1]; point; point = parent[point[0]][point[1]]) path.push(point);
  return {cost:totals[rows-1][columns-1],path:path.reverse()};
}

export class BoundedQueue {
  #data;
  #front = 0;
  #length = 0;
  constructor(capacity) { this.#data = Array(capacity); }
  get capacity() { return this.#data.length; }
  get size() { return this.#length; }
  get values() { return Array.from({length:this.size},(_,index) => this.#data[(this.#front+index) % this.capacity]); }
  enqueue(value) {
    if (this.size === this.capacity) throw new Error('Queue is full.');
    this.#data[(this.#front + this.size) % this.capacity] = value;
    this.#length++;
  }
  peek() { return this.size ? this.#data[this.#front] : undefined; }
  dequeue() {
    const value = this.peek();
    if (!this.size) return undefined;
    this.#data[this.#front] = undefined;
    this.#front = (this.#front + 1) % this.capacity;
    this.#length--;
    return value;
  }
}
