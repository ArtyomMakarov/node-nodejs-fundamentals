import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';

const calculateHash = async (filePath) => {
  const hash = createHash('sha256');

  await pipeline(createReadStream(filePath), hash);

  return hash.digest('hex');
};

const verify = async () => {
  let checksums;

  try {
    const file = await readFile('./checksums.json', 'utf-8');

    checksums = JSON.parse(file);
  } catch {
    throw new Error('FS operation failed');
  }

  for (const [filename, expectedHash] of Object.entries(checksums)) {
    let isValid;

    try {
      const actualHash = await calculateHash(filename);

      isValid = actualHash === expectedHash.toLowerCase();
    } catch {
      isValid = false;
    }

    console.log(`${filename} — ${isValid ? 'OK' : 'FAIL'}`);
  }
};

await verify();
