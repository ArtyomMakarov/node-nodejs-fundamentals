import { readFile } from 'node:fs/promises';
import os from 'node:os';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

const kWayMerge = (arrays) => {
  const pointers = new Array(arrays.length).fill(0);
  const result = [];

  while (true) {
    let minIdx = -1;

    for (let i = 0; i < arrays.length; i++) {
      if (pointers[i] >= arrays[i].length) continue; // this array is used up
      if (minIdx === -1 || arrays[i][pointers[i]] < arrays[minIdx][pointers[minIdx]]) {
        minIdx = i;
      }
    }

    if (minIdx === -1) break; // all arrays are used up
    result.push(arrays[minIdx][pointers[minIdx]++]);
  }

  return result;
};

const sortInWorker = (chunk) =>
  new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.js', import.meta.url));

    worker.once('message', (sorted) => {
      resolve(sorted);
      worker.terminate();
    });
    worker.once('error', reject);

    worker.postMessage(chunk);
  });

const main = async () => {
  const dataPath = fileURLToPath(new URL('./data.json', import.meta.url));
  const { arr } = JSON.parse(await readFile(dataPath, 'utf8'));
  const cpuNumber = os.availableParallelism();
  const chunks = [];

  for (let i = 0; i < arr.length; i += cpuNumber) {
    chunks.push(arr.slice(i, i + cpuNumber));
  }

  const sortedChunks = await Promise.all(chunks.map(sortInWorker));

  console.log(kWayMerge(sortedChunks));
};

await main();
