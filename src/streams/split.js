import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { parseArgs } from 'node:util';
import readline from 'node:readline';

const writeChunk = (fileName, lines) => {
  return pipeline(Readable.from(lines.join('\n')), createWriteStream(fileName));
};

const split = async () => {
  // Write your code here
  // Read source.txt using Readable Stream
  // Split into chunk_1.txt, chunk_2.txt, etc.
  // Each chunk max N lines (--lines CLI argument, default: 10)
  try {
    const { values } = parseArgs({
      options: { lines: { type: 'string' } },
      strict: false,
    });

    const maxLines = Number(values.lines);

    const rl = readline.createInterface({
      input: createReadStream('source.txt'),
      crlfDelay: Infinity,
    });

    let buffer = [];
    let chunkNo = 0;

    const flush = async () => {
      if (!buffer.length) return;

      await writeChunk(`chunck_${++chunkNo}.txt`, buffer);

      buffer = [];
    };

    for await (const line of rl) {
      buffer.push(line);
      if (buffer.length === maxLines) await flush();
    }

    await flush();
  } catch (error) {
    throw new Error('FS operation failed', { cause: error });
  }
};

await split();
