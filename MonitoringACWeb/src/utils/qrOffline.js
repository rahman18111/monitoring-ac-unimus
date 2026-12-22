/**
 * 100% Offline Standalone QR Code Generator (Pure JavaScript)
 * Tidak memerlukan koneksi internet, tidak membutuhkan library eksternal.
 * Menghasilkan matriks boolean 2D dan fungsi render SVG / Canvas data URL.
 */

// Format Information Masks
const QR_MASKS = [
  (r, c) => (r + c) % 2 === 0,
  (r, c) => r % 2 === 0,
  (r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

// GF(256) Log & Exp Tables for Reed-Solomon Error Correction
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_EXP[i + 255] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 256) x ^= 0x11d; // polynomial x^8 + x^4 + x^3 + x^2 + 1
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function polyMul(p, q) {
  const res = new Uint8Array(p.length + q.length - 1);
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      res[i + j] ^= gfMul(p[i], q[j]);
    }
  }
  return res;
}

function rsGeneratorPoly(nsym) {
  let g = new Uint8Array([1]);
  for (let i = 0; i < nsym; i++) {
    g = polyMul(g, new Uint8Array([1, GF_EXP[i]]));
  }
  return g;
}

function rsEncode(msg, nsym) {
  const gen = rsGeneratorPoly(nsym);
  const res = new Uint8Array(msg.length + nsym);
  res.set(msg);
  for (let i = 0; i < msg.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(msg.length);
}

// Version capacities (Version 1 to 5, Byte mode, Medium ECC)
const VERSION_INFO = [
  null,
  { size: 21, dataCodewords: 16, ecCodewords: 10, totalBytes: 14, align: [] },
  { size: 25, dataCodewords: 28, ecCodewords: 16, totalBytes: 26, align: [6, 18] },
  { size: 29, dataCodewords: 44, ecCodewords: 26, totalBytes: 42, align: [6, 22] },
  { size: 33, dataCodewords: 64, ecCodewords: 36, totalBytes: 62, align: [6, 26] },
  { size: 37, dataCodewords: 86, ecCodewords: 48, totalBytes: 84, align: [6, 30] },
];

export function generateQRCodeMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  let ver = 1;
  while (ver <= 5 && bytes.length > VERSION_INFO[ver].totalBytes) {
    ver++;
  }
  if (ver > 5) ver = 5;

  const info = VERSION_INFO[ver];
  const size = info.size;
  const matrix = Array.from({ length: size }, () => Array(size).fill(null));
  const reserved = Array.from({ length: size }, () => Array(size).fill(false));

  // Finder Patterns
  function addFinder(r, c) {
    for (let i = -1; i <= 7; i++) {
      for (let j = -1; j <= 7; j++) {
        const row = r + i;
        const col = c + j;
        if (row >= 0 && row < size && col >= 0 && col < size) {
          reserved[row][col] = true;
          if (i === -1 || i === 7 || j === -1 || j === 7) {
            matrix[row][col] = 0;
          } else if (i === 0 || i === 6 || j === 0 || j === 6) {
            matrix[row][col] = 1;
          } else if (i >= 2 && i <= 4 && j >= 2 && j <= 4) {
            matrix[row][col] = 1;
          } else {
            matrix[row][col] = 0;
          }
        }
      }
    }
  }

  addFinder(0, 0);
  addFinder(0, size - 7);
  addFinder(size - 7, 0);

  // Alignment Patterns (wajib untuk Version 2..5 agar kamera dapat memindai)
  if (info.align.length > 0) {
    const coords = info.align;
    for (const rCenter of coords) {
      for (const cCenter of coords) {
        const overlapsFinder =
          (rCenter <= 8 && cCenter <= 8) ||
          (rCenter <= 8 && cCenter >= size - 8) ||
          (rCenter >= size - 8 && cCenter <= 8);
        if (overlapsFinder) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const rr = rCenter + dr;
            const cc = cCenter + dc;
            reserved[rr][cc] = true;
            if (Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0)) {
              matrix[rr][cc] = 1;
            } else {
              matrix[rr][cc] = 0;
            }
          }
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (!reserved[6][i]) {
      matrix[6][i] = i % 2 === 0 ? 1 : 0;
      reserved[6][i] = true;
    }
    if (!reserved[i][6]) {
      matrix[i][6] = i % 2 === 0 ? 1 : 0;
      reserved[i][6] = true;
    }
  }

  // Dark module
  matrix[size - 8][8] = 1;
  reserved[size - 8][8] = true;

  // Reserve format info areas
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    if (!reserved[8][size - 1 - i]) reserved[8][size - 1 - i] = true;
    if (!reserved[size - 1 - i][8]) reserved[size - 1 - i][8] = true;
  }

  // Encode Data Bits (Byte Mode = 0100)
  const bitBuf = [];
  function putBits(val, len) {
    for (let i = len - 1; i >= 0; i--) {
      bitBuf.push((val >>> i) & 1);
    }
  }

  putBits(0b0100, 4); // Byte mode indicator
  putBits(bytes.length, 8); // Character count indicator
  for (let b of bytes) {
    putBits(b, 8);
  }

  // Terminator
  const maxBits = info.dataCodewords * 8;
  const termLen = Math.min(4, maxBits - bitBuf.length);
  for (let i = 0; i < termLen; i++) bitBuf.push(0);

  // Pad to multiple of 8
  while (bitBuf.length % 8 !== 0) bitBuf.push(0);

  // Pad bytes (0xEC, 0x11)
  const dataCodewords = [];
  for (let i = 0; i < bitBuf.length; i += 8) {
    let byteVal = 0;
    for (let j = 0; j < 8; j++) byteVal = (byteVal << 1) | bitBuf[i + j];
    dataCodewords.push(byteVal);
  }

  let pad = 0;
  while (dataCodewords.length < info.dataCodewords) {
    dataCodewords.push(pad % 2 === 0 ? 0xec : 0x11);
    pad++;
  }

  // Reed-Solomon EC
  const ec = rsEncode(new Uint8Array(dataCodewords), info.ecCodewords);
  const fullPayload = [...dataCodewords, ...Array.from(ec)];

  // All bits
  const finalBits = [];
  for (let b of fullPayload) {
    for (let i = 7; i >= 0; i--) {
      finalBits.push((b >>> i) & 1);
    }
  }

  // Place codewords in matrix
  let bitIndex = 0;
  let dir = -1; // upwards
  let r = size - 1;
  let c = size - 1;

  while (c > 0) {
    if (c === 6) c--; // Skip vertical timing column
    for (let step = 0; step < size; step++) {
      const row = r;
      for (let colOffset = 0; colOffset < 2; colOffset++) {
        const col = c - colOffset;
        if (!reserved[row][col]) {
          const bit = bitIndex < finalBits.length ? finalBits[bitIndex++] : 0;
          // Apply mask 0 ( (r+c)%2 === 0 )
          const mask = QR_MASKS[0](row, col);
          matrix[row][col] = mask ? bit ^ 1 : bit;
        }
      }
      r += dir;
    }
    dir = -dir;
    r += dir;
    c -= 2;
  }

  // Format Info for Mask 0, ECC Level M: 0b101010000010010
  const formatBits = [1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0];
  // Write format info around top-left, top-right, bottom-left finders
  const formatLocs1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
  ];
  for (let i = 0; i < 15; i++) {
    matrix[formatLocs1[i][0]][formatLocs1[i][1]] = formatBits[i];
  }

  const formatLocs2 = [
    [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8],
    [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
  ];
  for (let i = 0; i < 15; i++) {
    matrix[formatLocs2[i][0]][formatLocs2[i][1]] = formatBits[i];
  }

  return matrix;
}

