import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { readdir } from 'node:fs/promises';
import path from 'node:path';

const findByExt = async () => {
  // Write your code here
  // Recursively find all files with specific extension
  // Parse --ext CLI argument (default: .txt)

  try {
    const projectFolder = fileURLToPath(new URL('./workspace', import.meta.url));
    const { values } = parseArgs({ options: { ext: { type: 'string' } }, strict: false });
    const ext = values.ext || '.txt';

    const entries = await readdir(projectFolder, { withFileTypes: true, recursive: true });
    const filteredEntries = entries.filter((entry) => entry.isFile() && entry.name.endsWith(ext));

    if (!filteredEntries.length) {
      console.log(`No files with extension ${ext} found\n`);
      return;
    }

    const sortedEntries = filteredEntries
      .map((entry) => path.relative(projectFolder, path.join(entry.parentPath, entry.name)))
      .sort((a, b) => a.localeCompare(b));

    sortedEntries.forEach((entry) => {
      console.log(`${entry}\n`);
    });
  } catch (error) {
    throw new Error('FS operation failed', { cause: error });
  }
};

await findByExt();
