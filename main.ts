import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_BYTES = 1048576;
const MAX_DIMENSION = 1024;
const PNG_SIGNATURE = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function buildCrcTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) >>> 0 : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
}

const CRC_TABLE = buildCrcTable();

function crc32(data: Uint8Array, start: number, end: number): number {
  let crc = 0xffffffff;
  for (let i = start; i < end; i += 1) {
    crc = CRC_TABLE[(crc ^ data[i]!) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function verifyPngBuffer(buf: Uint8Array): { width: number; height: number; chunks: number } {
  if (buf.byteLength === 0 || buf.byteLength > MAX_BYTES) {
    throw new Error(`PNG byte length ${buf.byteLength} exceeds allowed range 1..${MAX_BYTES}`);
  }
  if (buf.byteLength < 33) {
    throw new Error('PNG buffer is too short to contain required chunks');
  }
  for (let i = 0; i < PNG_SIGNATURE.length; i += 1) {
    if (buf[i] !== PNG_SIGNATURE[i]) {
      throw new Error('Input artifact does not start with a valid PNG signature');
    }
  }

  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let offset = 8;
  let width = 0;
  let height = 0;
  let chunks = 0;
  let sawIend = false;

  while (offset < buf.byteLength) {
    if (offset + 12 > buf.byteLength) {
      throw new Error(`Truncated PNG chunk header at offset ${offset}`);
    }
    const length = view.getUint32(offset, false);
    const typeStart = offset + 4;
    const dataStart = offset + 8;
    const crcOffset = dataStart + length;
    if (crcOffset + 4 > buf.byteLength) {
      throw new Error(`Truncated PNG chunk body at offset ${offset}`);
    }
    const type = String.fromCharCode(
      buf[typeStart]!,
      buf[typeStart + 1]!,
      buf[typeStart + 2]!,
      buf[typeStart + 3]!,
    );
    const expectedCrc = view.getUint32(crcOffset, false);
    const actualCrc = crc32(buf, typeStart, crcOffset);
    if (expectedCrc !== actualCrc) {
      throw new Error(`CRC mismatch in PNG chunk ${type} at offset ${offset}`);
    }
    if (chunks === 0) {
      if (type !== 'IHDR' || length !== 13) {
        throw new Error('First PNG chunk must be a 13-byte IHDR');
      }
      width = view.getUint32(dataStart, false);
      height = view.getUint32(dataStart + 4, false);
      const bitDepth = buf[dataStart + 8]!;
      const colorType = buf[dataStart + 9]!;
      if (width < 1 || width > MAX_DIMENSION || height < 1 || height > MAX_DIMENSION) {
        throw new Error(`PNG dimensions ${width}x${height} exceed ${MAX_DIMENSION}x${MAX_DIMENSION}`);
      }
      if (![1, 2, 4, 8, 16].includes(bitDepth) || ![0, 2, 3, 4, 6].includes(colorType)) {
        throw new Error(`Unsupported PNG IHDR format: bitDepth=${bitDepth}, colorType=${colorType}`);
      }
    }
    chunks += 1;
    offset = crcOffset + 4;
    if (type === 'IEND') {
      sawIend = true;
      break;
    }
  }

  if (!sawIend || offset !== buf.byteLength) {
    throw new Error('PNG must terminate cleanly with an IEND chunk and no trailing bytes');
  }

  return { width, height, chunks };
}

function main(): void {
  const rootDir = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(rootDir, 'entry.png');
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  const targetPath = join(outputDir, 'entry.png');

  const payload = readFileSync(sourcePath);
  verifyPngBuffer(payload);
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(targetPath, payload);
}

main();
