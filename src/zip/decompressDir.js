import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline, finished } from 'node:stream/promises';
import { createBrotliDecompress } from 'node:zlib';
import { mkdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { once } from 'node:events';

const decompressDir = async () => {
  // Write your code here
  // Read archive.br from workspace/compressed/
  // Decompress and extract to workspace/decompressed/
  // Use Streams API
  try {
    const workspace = fileURLToPath(new URL('./workspace', import.meta.url));
    const archivePath = path.join(workspace, 'compressed', 'archive.br');
    const targetDir = path.join(workspace, 'decompressed');

    await access(archivePath);
    await mkdir(targetDir, { recursive: true });

    await pipeline(createReadStream(archivePath), createBrotliDecompress(), async (source) => {
      const iterator = source[Symbol.asyncIterator]();
      let buffer = Buffer.alloc(0);

      // up to `max` bytes (at least 1), or null when the stream has ended
      const readUpTo = async (max) => {
        if (buffer.length === 0) {
          const { value, done } = await iterator.next();
          if (done) return null;
          buffer = value;
        }
        const part = buffer.subarray(0, max);
        buffer = buffer.subarray(part.length);
        return part;
      };

      // exactly `n` bytes (null if the stream ended before the first byte)
      const readExact = async (n) => {
        const parts = [];
        let got = 0;
        while (got < n) {
          const part = await readUpTo(n - got);
          if (!part) {
            if (got === 0) return null;
            throw new Error('Unexpected end of archive');
          }
          parts.push(part);
          got += part.length;
        }
        return Buffer.concat(parts);
      };

      while (true) {
        const nameLenBuf = await readExact(4);
        if (!nameLenBuf) break; // no more files

        const nameLen = nameLenBuf.readUInt32BE(0);
        const relPath = (await readExact(nameLen)).toString();
        const size = Number((await readExact(8)).readBigUInt64BE(0));

        const target = path.join(targetDir, relPath);
        if (!target.startsWith(targetDir + path.sep)) {
          throw new Error('Unsafe path in archive'); // blocks ../ tricks
        }

        await mkdir(path.dirname(target), { recursive: true });

        const out = createWriteStream(target);
        let remaining = size;
        while (remaining > 0) {
          const part = await readUpTo(remaining);
          if (!part) throw new Error('Unexpected end of archive');
          remaining -= part.length;
          if (!out.write(part)) await once(out, 'drain'); // respect backpressure
        }
        out.end();
        await finished(out);
      }
    });
  } catch (error) {
    throw new Error('FS operation failed', { cause: error });
  }
};

await decompressDir();
