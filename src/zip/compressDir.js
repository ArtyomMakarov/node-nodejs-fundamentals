import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createBrotliCompress } from 'node:zlib';
import { mkdir, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Archive format, per file:
// [4 bytes: path length][path (utf8, relative, '/' separated)][8 bytes: file size][file bytes]
async function* packFiles(root, files) {
  for (const relPath of files) {
    const fullPath = path.join(root, relPath);
    const { size } = await stat(fullPath);

    const name = Buffer.from(relPath.split(path.sep).join('/'));
    const header = Buffer.alloc(4 + name.length + 8);
    header.writeUInt32BE(name.length, 0);
    name.copy(header, 4);
    header.writeBigUInt64BE(BigInt(size), 4 + name.length);

    yield header;
    yield* createReadStream(fullPath);
  }
}

const compressDir = async () => {
  // Write your code here
  // Read all files from workspace/toCompress/
  // Compress entire directory structure into archive.br
  // Save to workspace/compressed/
  // Use Streams API

  try {
    const workspace = fileURLToPath(new URL('./workspace', import.meta.url));
    const sourceDir = path.join(workspace, 'toCompress');
    const targetDir = path.join(workspace, 'compressed');

    const entries = await readdir(sourceDir, { withFileTypes: true, recursive: true });
    const files = entries
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(entry.parentPath, entry.name));

    await mkdir(targetDir, { recursive: true });

    await pipeline(
      packFiles(sourceDir, files),
      createBrotliCompress(),
      createWriteStream(path.join(targetDir, 'archive.br')),
    );
  } catch (error) {
    throw new Error('FS operation failed', { cause: error });
  }
};

await compressDir();
