import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const getPattern = () => {
  const index = process.argv.indexOf('--pattern');
  return index !== -1 ? (process.argv[index + 1] ?? '') : '';
};

class TransformStream extends Transform {
  constructor(options = {}) {
    super(options);
  }

  pushIfMatches(line) {
    if (this.regexp.test(line)) {
      this.push(`${line}\n`);
    }
  }

  _transform(chunk, enc, callback) {
    this.push(chunk.toString().includes(getPattern()) ? chunk.toString() : '');

    callback();
  }

  _flush(callback) {
    callback();
  }
}

const filter = async () => {
  await pipeline(process.stdin, new TransformStream(getPattern()), process.stdout);
};

filter();
