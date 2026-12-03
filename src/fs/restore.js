import { readFile, mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const restore = async () => {
  try {
    const snapshot = JSON.parse(await readFile('snapshot.json', 'utf8'));
    const projectFolder = fileURLToPath(new URL('./workspace_restored', import.meta.url));

    await mkdir(projectFolder);

    const dirs = snapshot.entries.filter((entry) => entry.type === 'directory');
    const files = snapshot.entries.filter((entry) => entry.type === 'file');

    await Promise.all(
      dirs.map(async (entry) => {
        const fullPath = path.join(projectFolder, entry.path);
        await mkdir(fullPath, { recursive: true });
      }),
    );

    await Promise.all(
      files.map(async (entry) => {
        const fullPath = path.join(projectFolder, entry.path);
        await writeFile(fullPath, Buffer.from(entry.content, 'base64'));
      }),
    );

    console.log('Restoration completed successfully.');
  } catch {
    throw new Error('FS operation failed');
  }
};

await restore();
