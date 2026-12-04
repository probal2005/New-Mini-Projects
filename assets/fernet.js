const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

function join(...parts) {
  const bytes = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.length;
  }
  return bytes;
}

function encode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_');
}

function decode(text) {
  if (!/^[A-Za-z0-9_-]+={0,2}$/.test(text)) throw new Error('Invalid Fernet encoding.');
  return Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (character) => character.charCodeAt(0));
}

async function keys(encoded) {
  if (!globalThis.crypto?.subtle) throw new Error('Open this tool on localhost or over HTTPS.');
  const raw = decode(encoded);
  if (raw.length !== 32) throw new Error('Enter a valid 32-byte Fernet key.');
  return Promise.all([
    crypto.subtle.importKey('raw', raw.slice(0, 16), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']),
    crypto.subtle.importKey('raw', raw.slice(16), 'AES-CBC', false, ['encrypt', 'decrypt']),
  ]);
}

export function makeKey() {
  return encode(crypto.getRandomValues(new Uint8Array(32)));
}

export async function encrypt(encoded, text) {
  const [signing, cipher] = await keys(encoded);
  const iv = crypto.getRandomValues(new Uint8Array(16));
  const header = new Uint8Array(9);
  header[0] = 0x80;
  new DataView(header.buffer).setBigUint64(1, BigInt(Math.floor(Date.now() / 1000)));
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, cipher, encoder.encode(text)));
  const signed = join(header, iv, encrypted);
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', signing, signed));
  return encode(join(signed, signature));
}

export async function decrypt(encoded, token) {
  const [signing, cipher] = await keys(encoded);
  const bytes = decode(token);
  const signed = bytes.slice(0, -32);
  if (bytes[0] !== 0x80 || bytes.length < 73 || !await crypto.subtle.verify('HMAC', signing, bytes.slice(-32), signed)) {
    throw new Error('Invalid token or incorrect key.');
  }
  try {
    const plaintext = await crypto.subtle.decrypt({ name: 'AES-CBC', iv: signed.slice(9, 25) }, cipher, signed.slice(25));
    return decoder.decode(plaintext);
  } catch {
    throw new Error('The token does not contain valid UTF-8 text.');
  }
}
