import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

class TransformStream extends Transform {
  lineNumber = 0;

  constructor(options = {}) {
    super(options);
  }

  _transform(chunk, enc, callback) {
    this.push(`${++this.lineNumber} | ${chunk.toString()}\n`);

    callback();
  }

  _flush(callback) {
    callback();
  }
}

const lineNumberer = async () => {
  await pipeline(process.stdin, new TransformStream(), process.stdout);
};

lineNumberer();
