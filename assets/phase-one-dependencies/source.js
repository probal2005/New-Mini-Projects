import { secp256k1 } from '@noble/curves/secp256k1.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { ripemd160 } from '@noble/hashes/legacy.js';
import { strToU8, zipSync } from 'fflate';
import qrcode from 'qrcode-generator';

const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

function base58check(payload) {
  const bytes = Uint8Array.from([...payload, ...sha256(sha256(payload)).slice(0, 4)]);
  let integer = bytes.reduce((acc, byte) => acc * 256n + BigInt(byte), 0n);
  let result = '';
  while (integer > 0n) {
    result = alphabet[Number(integer % 58n)] + result;
    integer /= 58n;
  }
  for (const byte of bytes) {
    if (byte !== 0) break;
    result = '1' + result;
  }
  return result;
}

export function wallet(testnet) {
  const secret = secp256k1.utils.randomSecretKey();
  const publicKey = secp256k1.getPublicKey(secret);
  const address = base58check(Uint8Array.from([testnet ? 0x6f : 0, ...ripemd160(sha256(publicKey))]));
  const wif = base58check(Uint8Array.from([testnet ? 0xef : 0x80, ...secret, 1]));
  return 'Address: ' + address + '\nPrivate key (WIF): ' + wif;
}

const xmlHead = '<?xml version="1.0" encoding="UTF-8"?>';
const relationships = 'http://schemas.openxmlformats.org/package/2006/relationships';
const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const sheetNamespace = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const escape = (text) => text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function column(index) {
  let result = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    result = String.fromCharCode(65 + (n - 1) % 26) + result;
  }
  return result;
}

export function workbook(text) {
  const rows = text.split(/\r?\n/).map((line, i) => {
    const cells = line.split('\t').map((cell, j) =>
      '<c r="' + column(j) + (i + 1) + '" t="inlineStr"><is><t xml:space="preserve">' +
      escape(cell) + '</t></is></c>');
    return '<row r="' + (i + 1) + '">' + cells.join('') + '</row>';
  });
  const files = {
    '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels': '<Relationships xmlns="' + relationships + '"><Relationship Id="rId1" Type="' + office +
      '/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml': '<workbook xmlns="' + sheetNamespace + '" xmlns:r="' + office +
      '"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<Relationships xmlns="' + relationships + '"><Relationship Id="rId1" Type="' + office +
      '/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml': '<worksheet xmlns="' + sheetNamespace + '"><sheetData>' + rows.join('') + '</sheetData></worksheet>',
  };
  const archive = zipSync(Object.fromEntries(Object.entries(files).map(([path, content]) => [path, strToU8(xmlHead + content)])));
  return new Blob([archive], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export function qrMatrix(text) {
  qrcode.stringToBytes = (input) => [...new TextEncoder().encode(input)];
  const code = qrcode(0, 'M');
  code.addData(text, 'Byte');
  code.make();
  const size = code.getModuleCount();
  return Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => code.isDark(y, x)));
}

export async function jpegZip(files) {
  const contents = {};
  const used = new Set();
  for (const file of files) {
    const safeName = file.name.replace(/[^\p{L}\p{N}_. -]/gu, '_').replace(/^\.+/, '');
    const extension = safeName.match(/\.jpe?g$/i)?.[0] ?? '.jpg';
    const base = safeName.slice(0, -extension.length) || 'image';
    let name = base + extension;
    let suffix = 2;
    while (used.has(name.toLowerCase())) name = base + '-' + suffix++ + extension;
    used.add(name.toLowerCase());
    contents['organized_images/' + name] = new Uint8Array(await file.arrayBuffer());
  }
  return new Blob([zipSync(contents, {level:0})], {type:'application/zip'});
}
