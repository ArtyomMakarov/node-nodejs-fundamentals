import { readdir, readFile, stat, writeFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const snapshot = async () => {
  const workspacePath = path.join(__dirname, 'workspace');
  const snapshotFileContent = { rootPath: workspacePath, entries: [] };

  try {
    const entries = await readdir(workspacePath, { withFileTypes: true, recursive: true });

    const results = await Promise.all(
      entries.map(async (entry) => {
        const fullPath = path.join(entry.parentPath, entry.name);
        const relativePath = path.relative(workspacePath, fullPath);

        if (entry.isDirectory()) {
          return { path: relativePath, type: 'directory' };
        } else if (entry.isFile()) {
          const { size } = await stat(fullPath);
          const content = await readFile(fullPath, 'Base64');

          return { path: relativePath, type: 'file', size, content };
        } else {
          return null;
        }
      }),
    );

    snapshotFileContent.entries = results.filter(Boolean);

    await writeFile(
      path.join(__dirname, 'snapshot.json'),
      JSON.stringify(snapshotFileContent, null, 2),
    );

    console.log(`Snapshot saved: ${snapshotFileContent.entries.length} entries`);
  } catch {
    throw new Error('FS operation failed');
  }
};

await snapshot();
