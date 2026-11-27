import { fileURLToPath } from 'node:url';
import { readdir, readFile, writeFile } from 'fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

const merge = async () => {
  // Write your code here
  // Default: read all .txt files from workspace/parts in alphabetical order
  // Optional: support --files filename1,filename2,... to merge specific files in provided order
  // Concatenate content and write to workspace/merged.txt

  try {
    const projectFolder = fileURLToPath(new URL('./workspace/parts', import.meta.url));

    const entries = await readdir(projectFolder, { withFileTypes: true });

    const fileNames = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);

    const { values } = parseArgs({ options: { files: { type: 'string' } }, strict: false });

    const files = values.files
      ? values.files
          .split(',')
          .map((file) => file.trim())
          .filter(Boolean)
      : [];

    if (!files.every((file) => fileNames.includes(file))) {
      throw new Error('FS operation failed');
    }

    const concatenatedFiles =
      files.length > 0
        ? files
        : fileNames
            .filter((name) => path.extname(name) === '.txt')
            .sort((a, b) => a.localeCompare(b));

    if (!concatenatedFiles.length) {
      throw new Error('FS operation failed');
    }

    let result = '';

    for (const entry of concatenatedFiles) {
      const fileContent = await readFile(path.join(projectFolder, entry), 'utf8');
      result += fileContent;
    }

    await writeFile(path.join(projectFolder, '../merged.txt'), result, 'utf8');

    console.log('Merge completed successfully.');
  } catch (error) {
    throw new Error('FS operation failed', { cause: error });
  }
};

await merge();
